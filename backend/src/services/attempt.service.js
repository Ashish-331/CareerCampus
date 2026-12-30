const crypto = require('crypto');
const prisma = require('../config/prisma');
const llmService = require('./llm.service');
const { AppError } = require('../middlewares/validate.middleware');
const { resolvePersonalityFromBreakdown } = require('../config/personalities');

const CATEGORY_KEYWORDS = {
  'logic-discovery': [
    'science', 'doctor', 'medical', 'medicine', 'math', 'puzzle', 'research',
    'history', 'study', 'logic', 'brain', 'nature', 'fact', 'investigate',
    'professor', 'learn', 'biology', 'chemistry', 'physics', 'detective', 'vet'
  ],
  'creative-expression': [
    'art', 'draw', 'paint', 'painter', 'music', 'song', 'sing', 'story',
    'write', 'poem', 'film', 'photo', 'design', 'cook', 'bake', 'baker',
    'drama', 'stage', 'dance', 'sketch', 'pottery', 'chef'
  ],
  'people-community': [
    'people', 'help', 'teach', 'teacher', 'nurse', 'care', 'friend', 'listen',
    'community', 'volunteer', 'mentor', 'counsel', 'hospital', 'family',
    'team', 'kind', 'empathy', 'support', 'elder'
  ],
  'craft-building': [
    'fix', 'build', 'tool', 'hand', 'clean', 'cleaner', 'sweep', 'sweeper',
    'repair', 'garden', 'farm', 'farmer', 'wood', 'carpenter', 'plumber',
    'electrician', 'mechanic', 'cook', 'craft', 'machine', 'maintain', 'plant'
  ],
  'sports-outdoors': [
    'cricket', 'football', 'sport', 'sports', 'play', 'run', 'running',
    'match', 'athlete', 'coach', 'field', 'swim', 'trek', 'outdoor',
    'fitness', 'gym', 'game', 'badminton', 'hockey', 'race', 'active'
  ],
  'organizing-enterprise': [
    'plan', 'lead', 'event', 'business', 'shop', 'money', 'budget',
    'organize', 'captain', 'manage', 'trade', 'law', 'lawyer', 'club',
    'sell', 'coordinate', 'pilot', 'leader', 'treasurer'
  ]
};

const NEGATION_WORDS = new Set(['not', 'no', 'never', 'hate', 'dislike', 'avoid', 'dont', "don't", "can't", 'cant']);

// Student-facing projection omits `value` and `target_category_id`
const STUDENT_QUESTION_INCLUDE = {
  categories: {
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      archetype_name: true,
      skeleton_key: true
    }
  },
  options: {
    orderBy: { id: 'asc' },
    select: {
      id: true,
      option_text: true
    }
  }
};

function seededOrder(attemptId, questionId, options) {
  if (!Array.isArray(options) || options.length <= 1) return options;
  const decorated = options.map((opt) => {
    const hash = crypto
      .createHash('sha256')
      .update(`${attemptId}:${questionId}:${opt.id}`)
      .digest()
      .readUInt32BE(0);
    return { opt, hash };
  });
  decorated.sort((a, b) => a.hash - b.hash);
  return decorated.map((d) => d.opt);
}

function presentQuestionsForAttempt(questions, attemptId) {
  return questions.map((q) => ({
    ...q,
    options: seededOrder(attemptId, q.id, q.options)
  }));
}

async function getAppSetting(key, fallback) {
  const row = await prisma.app_settings.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

function tokenizeWords(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function scoreStage1Signals(responses, categories) {
  const scores = new Map(categories.map((c) => [c.id, 0]));
  const slugToId = new Map(categories.map((c) => [c.slug, c.id]));

  for (const r of responses) {
    if (r.options) {
      const catId = r.options.target_category_id || r.questions.category_id;
      scores.set(catId, (scores.get(catId) ?? 0) + r.options.value * 2);
    }
    if (r.answer_text) {
      const tokens = tokenizeWords(r.answer_text);
      for (const [slug, words] of Object.entries(CATEGORY_KEYWORDS)) {
        const catId = slugToId.get(slug);
        if (!catId) continue;
        let promptCategoryHits = 0;
        for (let i = 0; i < tokens.length; i += 1) {
          const tok = tokens[i];
          if (!words.includes(tok)) continue;
          const prevWindow = tokens.slice(Math.max(0, i - 3), i);
          if (prevWindow.some((pw) => NEGATION_WORDS.has(pw))) continue;
          promptCategoryHits += 1;
        }
        // Cap per-prompt text signal at +2 per category to prevent verbosity bias
        if (promptCategoryHits > 0) {
          scores.set(catId, (scores.get(catId) ?? 0) + 2);
        }
      }
    }
  }
  return scores;
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function listAttempts(uid) {
  return prisma.attempts.findMany({
    where: { user_id: uid },
    orderBy: { started_at: 'desc' },
    select: {
      id: true,
      started_at: true,
      submitted_at: true,
      status: true,
      current_stage: true,
      share_token: true,
      ai_report: true,
      report_scores: {
        include: { categories: { select: { id: true, name: true, slug: true } } }
      },
      _count: { select: { responses: true } }
    }
  });
}

async function start(uid) {
  const stage1Questions = await prisma.questions.findMany({
    where: { is_active: true, stage: 1 },
    orderBy: [{ order_index: 'asc' }, { id: 'asc' }],
    include: STUDENT_QUESTION_INCLUDE
  });

  if (stage1Questions.length === 0) {
    throw new AppError(404, 'No evaluation questions found', 'NO_QUESTIONS');
  }

  const stage1Ids = stage1Questions.map((q) => q.id);

  const newAttempt = await prisma.attempts.create({
    data: {
      user_id: uid,
      current_stage: 1,
      selected_question_ids: stage1Ids
    },
    select: { id: true, current_stage: true }
  });

  return {
    attemptId: newAttempt.id,
    stage: 1,
    questions: presentQuestionsForAttempt(stage1Questions, newAttempt.id)
  };
}

async function getAttempt(attemptId, uid) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    include: {
      responses: {
        select: {
          question_id: true,
          option_id: true,
          answer_text: true
        }
      }
    }
  });

  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== uid) throw new AppError(403, 'Access denied', 'FORBIDDEN');

  let assignedQuestions = [];
  if (attempt.selected_question_ids.length > 0) {
    const rows = await prisma.questions.findMany({
      where: { id: { in: attempt.selected_question_ids } },
      include: STUDENT_QUESTION_INCLUDE
    });
    const byId = new Map(rows.map((q) => [q.id, q]));
    assignedQuestions = attempt.selected_question_ids.map((id) => byId.get(id)).filter(Boolean);
  }

  return {
    attemptId: attempt.id,
    status: attempt.status,
    currentStage: attempt.current_stage,
    startedAt: attempt.started_at,
    submittedAt: attempt.submitted_at,
    questions: presentQuestionsForAttempt(assignedQuestions, attempt.id),
    responses: attempt.responses,
    aiReport: attempt.ai_report
  };
}

async function response(attemptId, userAnswer, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true, status: true, selected_question_ids: true }
  });

  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  if (attempt.status !== 'started') {
    throw new AppError(409, 'This evaluation has already been submitted', 'ALREADY_SUBMITTED');
  }

  // Deduplicate by questionId (last entry wins)
  const deduped = new Map();
  for (const item of userAnswer) {
    deduped.set(Number(item.questionId), item);
  }
  const answersList = Array.from(deduped.values());
  const assignedSet = new Set(attempt.selected_question_ids || []);

  // Verify every submitted questionId belongs to this attempt
  const questionIds = answersList.map((e) => Number(e.questionId));
  for (const qId of questionIds) {
    if (!assignedSet.has(qId)) {
      throw new AppError(400, `Question ${qId} is not assigned to this attempt`, 'INVALID_QUESTION');
    }
  }

  // Verify every optionId actually belongs to its questionId
  const dbQuestions = await prisma.questions.findMany({
    where: { id: { in: questionIds } },
    select: {
      id: true,
      question_type: true,
      options: { select: { id: true } }
    }
  });
  const questionMap = new Map(dbQuestions.map((q) => [q.id, q]));

  for (const item of answersList) {
    const qId = Number(item.questionId);
    const qRecord = questionMap.get(qId);
    if (!qRecord) {
      throw new AppError(400, `Question ${qId} does not exist`, 'INVALID_QUESTION');
    }
    if (item.optionId != null) {
      const validOptIds = new Set(qRecord.options.map((o) => o.id));
      if (!validOptIds.has(Number(item.optionId))) {
        throw new AppError(400, `Option ${item.optionId} does not belong to question ${qId}`, 'INVALID_OPTION');
      }
    }
  }

  return prisma.$transaction(async (tx) => {
    for (const item of answersList) {
      const qId = Number(item.questionId);
      const optionId = item.optionId != null ? Number(item.optionId) : null;
      const answerText = item.answerText != null ? String(item.answerText).trim() : null;

      await tx.responses.upsert({
        where: {
          attempt_id_question_id: { attempt_id: attemptId, question_id: qId }
        },
        update: { option_id: optionId, answer_text: answerText },
        create: {
          attempt_id: attemptId,
          question_id: qId,
          option_id: optionId,
          answer_text: answerText
        }
      });
    }
    return { savedCount: answersList.length };
  });
}

async function advanceStage(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    include: {
      users: { select: { age_band: true } },
      responses: {
        include: {
          questions: { select: { id: true, category_id: true, question_text: true, question_type: true, stage: true } },
          options: { select: { id: true, option_text: true, value: true, target_category_id: true } }
        }
      }
    }
  });

  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  if (attempt.status !== 'started') {
    throw new AppError(409, 'Attempt is already submitted', 'ALREADY_SUBMITTED');
  }

  // Ensure all currently assigned questions have non-empty responses before advancing
  const answeredIds = new Set(
    attempt.responses
      .filter((r) => r.option_id != null || (r.answer_text && r.answer_text.trim().length > 0))
      .map((r) => r.question_id)
  );
  const missingCount = (attempt.selected_question_ids || []).filter((id) => !answeredIds.has(id)).length;
  if (missingCount > 0) {
    throw new AppError(400, `Please complete all ${missingCount} remaining prompts in this stage before continuing.`, 'INCOMPLETE_STAGE');
  }

  const categories = await prisma.categories.findMany({ orderBy: { id: 'asc' } });
  const settings = await getAppSetting('landing_content', {});
  const llmSettings = await getAppSetting('llm_config', {});
  const alreadySelected = new Set(attempt.selected_question_ids || []);

  // Stage 1 -> Stage 2: Select equal balanced quotas per category (18 total across 6 categories)
  // while ordering/prioritizing pool selection cleanly without biasing category granularity
  if (attempt.current_stage === 1) {
    const stage2Target = Number(settings?.stage2Count) || 18;
    const signalScores = scoreStage1Signals(attempt.responses, categories);
    // Shuffle first so ties break randomly rather than favoring lower category IDs
    const sortedCats = shuffleArray(categories).sort(
      (a, b) => (signalScores.get(b.id) ?? 0) - (signalScores.get(a.id) ?? 0)
    );

    // Only draw moderated/approved Stage 2 questions (`is_active: true, stage: 2`)
    const poolQuestions = await prisma.questions.findMany({
      where: {
        is_active: true,
        stage: 2,
        id: { notIn: Array.from(alreadySelected) }
      },
      include: STUDENT_QUESTION_INCLUDE
    });

    const chosen = [];
    const perCatQuota = Math.max(1, Math.floor(stage2Target / Math.max(1, sortedCats.length)));
    let remainder = stage2Target % Math.max(1, sortedCats.length);

    for (const cat of sortedCats) {
      const candidates = shuffleArray(poolQuestions.filter((p) => p.category_id === cat.id));
      const quota = perCatQuota + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
      for (const item of candidates.slice(0, quota)) {
        chosen.push(item);
        alreadySelected.add(item.id);
      }
    }

    if (chosen.length < stage2Target) {
      const leftovers = shuffleArray(poolQuestions.filter((p) => !alreadySelected.has(p.id)));
      for (const item of leftovers.slice(0, stage2Target - chosen.length)) {
        chosen.push(item);
        alreadySelected.add(item.id);
      }
    }

    const updatedIds = [...attempt.selected_question_ids, ...chosen.map((q) => q.id)];

    const guard = await prisma.attempts.updateMany({
      where: { id: attemptId, status: 'started', current_stage: 1 },
      data: { current_stage: 2, selected_question_ids: updatedIds }
    });
    if (guard.count === 0) {
      throw new AppError(409, 'Stage already advanced', 'STAGE_CONFLICT');
    }

    return {
      attemptId,
      stage: 2,
      addedQuestions: presentQuestionsForAttempt(chosen, attemptId),
      totalAssigned: updatedIds.length
    };
  }

  // Stage 2 -> Stage 3: Generate bespoke LLM follow-ups (saved unapproved for Admin Queue) + pool fallback
  if (attempt.current_stage === 2) {
    const minTotal = 30;
    const configuredStage3 = Number(settings?.stage3Count) || 4;
    const neededFor30 = Math.max(0, minTotal - attempt.selected_question_ids.length);
    const stage3Target = Math.max(configuredStage3, neededFor30);

    const catScores = new Map(categories.map((c) => [c.id, { score: 0, max: 0 }]));
    const assignedMcqs = await prisma.questions.findMany({
      where: { id: { in: attempt.selected_question_ids }, question_type: 'mcq' },
      include: { options: { select: { value: true, target_category_id: true } } }
    });

    for (const q of assignedMcqs) {
      for (const c of categories) {
        const bestForCat = q.options
          .filter((o) => (o.target_category_id || q.category_id) === c.id)
          .reduce((m, o) => Math.max(m, o.value), 0);
        if (bestForCat > 0) {
          const entry = catScores.get(c.id);
          entry.max += bestForCat;
        }
      }
    }

    for (const r of attempt.responses) {
      if (!r.options) continue;
      const creditedCat = r.options.target_category_id || r.questions.category_id;
      const entry = catScores.get(creditedCat);
      if (entry) entry.score += r.options.value;
    }

    const categorySummary = categories.map((c) => {
      const s = catScores.get(c.id) || { score: 0, max: 0 };
      return {
        slug: c.slug,
        name: c.name,
        score: s.score,
        maxScore: s.max,
        pct: s.max > 0 ? Math.round((s.score / s.max) * 100) : 0
      };
    });

    const stage1Transcript = attempt.responses
      .filter((r) => r.questions.stage === 1)
      .map((r) => ({
        question: r.questions.question_text,
        answer: r.answer_text || r.options?.option_text || ''
      }));

    const stage2Transcript = attempt.responses
      .filter((r) => r.questions.stage === 2)
      .map((r) => ({
        question: r.questions.question_text,
        choice: r.options?.option_text || ''
      }));

    let createdQuestions = [];
    if (settings?.dynamicEnabled !== false) {
      const existingRows = await prisma.questions.findMany({ select: { question_text: true } });
      const llmResult = await llmService.generateAdaptiveQuestions({
        ageBand: attempt.users?.age_band || 'high_school',
        stage1Transcript,
        stage2Transcript,
        categoryScores: categorySummary,
        categories,
        existingQuestionTexts: existingRows.map((e) => e.question_text),
        adaptivePrompt: llmSettings?.adaptiveQuestionPrompt,
        count: stage3Target,
        modelOverride: llmSettings?.model
      });

      // Persist LLM-generated questions inside a transaction as `is_active: false` (pending Admin approval)
      if (llmResult.questions.length > 0) {
        createdQuestions = await prisma.$transaction(async (tx) => {
          const inserted = [];
          for (const gen of llmResult.questions) {
            const savedQ = await tx.questions.create({
              data: {
                category_id: gen.categoryId,
                question_text: gen.question_text,
                question_type: 'mcq',
                stage: 3,
                is_dynamic: true,
                origin: 'llm',
                is_active: false, // Reviewed in Admin Studio before entering global Stage-2 pool
                generated_for_attempt_id: attemptId,
                trigger_category_id: gen.categoryId,
                order_index: 999,
                options: {
                  create: gen.options.map((opt) => ({
                    option_text: opt.option_text,
                    value: opt.value
                  }))
                }
              },
              include: STUDENT_QUESTION_INCLUDE
            });
            inserted.push(savedQ);
            alreadySelected.add(savedQ.id);
          }
          return inserted;
        });
      }
    }

    if (createdQuestions.length < stage3Target) {
      const topCatIds = [...categorySummary]
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 2)
        .map((cs) => categories.find((c) => c.slug === cs.slug)?.id)
        .filter(Boolean);

      const poolStage3 = await prisma.questions.findMany({
        where: {
          is_active: true,
          id: { notIn: Array.from(alreadySelected) },
          stage: { in: [3, 2] }
        },
        orderBy: [{ stage: 'desc' }, { id: 'asc' }],
        include: STUDENT_QUESTION_INCLUDE
      });

      const prioritized = [
        ...shuffleArray(poolStage3.filter((q) => topCatIds.includes(q.category_id))),
        ...shuffleArray(poolStage3.filter((q) => !topCatIds.includes(q.category_id)))
      ];

      const needed = stage3Target - createdQuestions.length;
      for (const item of prioritized.slice(0, needed)) {
        createdQuestions.push(item);
        alreadySelected.add(item.id);
      }
    }

    const updatedIds = [...attempt.selected_question_ids, ...createdQuestions.map((q) => q.id)];

    const guard = await prisma.attempts.updateMany({
      where: { id: attemptId, status: 'started', current_stage: 2 },
      data: { current_stage: 3, selected_question_ids: updatedIds }
    });
    if (guard.count === 0) {
      throw new AppError(409, 'Stage already advanced', 'STAGE_CONFLICT');
    }

    return {
      attemptId,
      stage: 3,
      addedQuestions: presentQuestionsForAttempt(createdQuestions, attemptId),
      totalAssigned: updatedIds.length
    };
  }

  return {
    attemptId,
    stage: attempt.current_stage,
    addedQuestions: [],
    totalAssigned: attempt.selected_question_ids.length
  };
}

async function buildReportPayload(attemptId) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    include: {
      users: { select: { name: true, email: true, age_band: true } },
      report_scores: {
        include: {
          categories: {
            select: { id: true, name: true, slug: true, description: true, archetype_name: true, skeleton_key: true }
          }
        }
      },
      responses: {
        select: { question_id: true }
      }
    }
  });

  if (!attempt) throw new AppError(404, 'Report not found', 'NO_ATTEMPT');

  const categories = await prisma.categories.findMany({ orderBy: { id: 'asc' } });
  const assignedIds = attempt.selected_question_ids || [];

  const assignedMcqs = await prisma.questions.findMany({
    where: {
      question_type: 'mcq',
      ...(assignedIds.length > 0 ? { id: { in: assignedIds } } : { is_active: true })
    },
    include: { options: { select: { value: true, target_category_id: true } } }
  });

  const scoreMap = new Map(attempt.report_scores.map((rs) => [rs.category_id, rs.score]));

  const breakdown = categories.map((cat) => {
    let maxScore = 0;
    let questionCount = 0;
    for (const q of assignedMcqs) {
      const bestForCat = q.options
        .filter((o) => (o.target_category_id || q.category_id) === cat.id)
        .reduce((m, o) => Math.max(m, o.value), 0);
      if (bestForCat > 0) {
        maxScore += bestForCat;
        questionCount += 1;
      }
    }
    const rawScore = scoreMap.get(cat.id) ?? 0;
    const percentage = maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;

    return {
      categoryId: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      archetypeName: cat.archetype_name,
      skeletonKey: cat.skeleton_key || 'investigator',
      score: rawScore,
      maxScore,
      percentage,
      questionCount
    };
  });

  const ranked = [...breakdown].sort((a, b) => b.percentage - a.percentage);
  const peakPct = ranked[0]?.percentage ?? 0;
  const secondCatId = ranked[1]?.categoryId;
  for (const cat of breakdown) {
    const isPeak = ranked[0] && cat.categoryId === ranked[0].categoryId;
    const isSecond = secondCatId && cat.categoryId === secondCatId;
    if (isPeak || cat.percentage >= 65 || (peakPct >= 35 && peakPct - cat.percentage <= 8)) {
      cat.band = 'Signature Strength';
    } else if (isSecond || cat.percentage >= 42 || (peakPct >= 30 && peakPct - cat.percentage <= 18)) {
      cat.band = 'Active Companion';
    } else {
      cat.band = 'Emerging Spark';
    }
  }

  const topCat = ranked[0] || null;
  const secondCat = ranked[1] || topCat;
  const topSpread = topCat && ranked[ranked.length - 1] ? topCat.percentage - ranked[ranked.length - 1].percentage : 0;
  const balanceIndex = Math.max(0, Math.min(100, 100 - topSpread));
  const profilePattern =
    topSpread >= 35 ? 'Focused Specialist' : topSpread >= 18 ? 'Dual-Core Blend' : 'Versatile Multi-Potentialite';
  const resolvedPersonality = resolvePersonalityFromBreakdown(ranked);

  return {
    attemptId: attempt.id,
    studentName: attempt.users?.name || 'Student',
    ageBand: attempt.users?.age_band || 'high_school',
    status: attempt.status,
    startedAt: attempt.started_at,
    submittedAt: attempt.submitted_at,
    shareToken: attempt.share_token,
    checklistDone: attempt.checklist_done || [],
    categories: breakdown,
    psychometricProfile: {
      primaryCategory: topCat?.slug || 'logic-discovery',
      secondaryCategory: secondCat?.slug || 'people-community',
      primaryPct: topCat?.percentage ?? 0,
      secondaryPct: secondCat?.percentage ?? 0,
      profilePattern,
      balanceIndex,
      personalityKey: resolvedPersonality.personalityKey,
      personalityKind: resolvedPersonality.kind,
      archetypeTitle: resolvedPersonality.title,
      mascotAsset: resolvedPersonality.mascotAsset,
      synergySummary: resolvedPersonality.synergySummary,
      blendLabel:
        topCat && secondCat && topCat.slug !== secondCat.slug
          ? `${topCat.name} + ${secondCat.name}`
          : topCat?.name || 'Balanced Profile'
    },
    aiReport: attempt.ai_report,
    answeredCount: attempt.responses.length
  };
}

async function submit(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    include: {
      users: { select: { name: true, age_band: true } },
      responses: {
        include: {
          questions: {
            select: { id: true, category_id: true, question_text: true, question_type: true, stage: true }
          },
          options: { select: { value: true, option_text: true, target_category_id: true } }
        }
      }
    }
  });

  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');

  if (attempt.status === 'submitted' && attempt.ai_report) {
    return buildReportPayload(attemptId);
  }

  if (attempt.status === 'submitting') {
    throw new AppError(409, 'Your career report is currently being generated.', 'SUBMITTING');
  }

  if (attempt.current_stage < 3) {
    throw new AppError(400, 'Please complete all three stages before submitting.', 'INCOMPLETE_STAGES');
  }

  // Atomic transitional lock so concurrent submits cannot duplicate LLM calls
  if (attempt.status === 'started') {
    const lock = await prisma.attempts.updateMany({
      where: { id: attemptId, status: 'started' },
      data: { status: 'submitting' }
    });
    if (lock.count === 0) {
      throw new AppError(409, 'Submission already in progress', 'SUBMITTING');
    }
  }

  try {
    const totals = new Map();
    for (const r of attempt.responses) {
      if (!r.options) continue;
      const catId = r.options.target_category_id || r.questions.category_id;
      totals.set(catId, (totals.get(catId) ?? 0) + r.options.value);
    }

    const scoreRows = Array.from(totals.entries()).map(([category_id, score]) => ({
      attempt_id: attemptId,
      category_id,
      score
    }));

    await prisma.$transaction(async (tx) => {
      await tx.report_scores.deleteMany({ where: { attempt_id: attemptId } });
      if (scoreRows.length > 0) {
        await tx.report_scores.createMany({ data: scoreRows });
      }
    });

    const payload = await buildReportPayload(attemptId);
    const llmSettings = await getAppSetting('llm_config', {});
    const qaTranscript = attempt.responses.map((r) => ({
      stage: r.questions.stage,
      questionType: r.questions.question_type,
      question: r.questions.question_text,
      answerText: r.answer_text || null,
      selectedOption: r.options?.option_text || null
    }));

    const aiReport = await llmService.generateCareerReport({
      userName: attempt.users?.name || 'Student',
      ageBand: attempt.users?.age_band || 'high_school',
      categoryBreakdown: payload.categories.map((c) => ({
        ...c,
        archetype_name: c.archetypeName,
        skeleton_key: c.skeletonKey
      })),
      qaTranscript,
      systemPrompt: llmSettings?.systemPrompt,
      modelOverride: llmSettings?.model
    });

    await prisma.attempts.update({
      where: { id: attemptId },
      data: { status: 'submitted', submitted_at: new Date(), ai_report: aiReport }
    });

    return {
      ...payload,
      status: 'submitted',
      aiReport
    };
  } catch (err) {
    // Roll back transitional state on failure so student can retry cleanly
    await prisma.attempts.updateMany({
      where: { id: attemptId, status: 'submitting' },
      data: { status: 'started' }
    });
    throw err;
  }
}

async function getReport(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true }
  });
  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  return buildReportPayload(attemptId);
}

async function deleteAttempt(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true }
  });
  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  await prisma.attempts.delete({ where: { id: attemptId } });
  return { deletedId: attemptId };
}

async function toggleChecklist(attemptId, userID, checklistDone) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true }
  });
  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  const updated = await prisma.attempts.update({
    where: { id: attemptId },
    data: { checklist_done: checklistDone },
    select: { checklist_done: true }
  });
  return updated.checklist_done;
}

async function createShareToken(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true, status: true, share_token: true }
  });
  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  if (attempt.status !== 'submitted') {
    throw new AppError(400, 'Submit the evaluation before sharing', 'NOT_SUBMITTED');
  }
  if (attempt.share_token) return attempt.share_token;
  const token = crypto.randomBytes(18).toString('hex');
  await prisma.attempts.update({
    where: { id: attemptId },
    data: { share_token: token }
  });
  return token;
}

async function revokeShareToken(attemptId, userID) {
  const attempt = await prisma.attempts.findUnique({
    where: { id: attemptId },
    select: { user_id: true }
  });
  if (!attempt) throw new AppError(404, 'Attempt not found', 'NO_ATTEMPT');
  if (attempt.user_id !== userID) throw new AppError(403, 'Access denied', 'FORBIDDEN');
  await prisma.attempts.update({
    where: { id: attemptId },
    data: { share_token: null }
  });
  return { revoked: true };
}

async function getSharedReport(token) {
  const attempt = await prisma.attempts.findUnique({
    where: { share_token: token },
    select: { id: true, status: true }
  });
  if (!attempt || attempt.status !== 'submitted') {
    throw new AppError(404, 'Shared report link is invalid or expired', 'NOT_FOUND');
  }
  return buildReportPayload(attempt.id);
}

module.exports = {
  listAttempts,
  start,
  getAttempt,
  response,
  advanceStage,
  submit,
  getReport,
  deleteAttempt,
  toggleChecklist,
  createShareToken,
  revokeShareToken,
  getSharedReport
};
