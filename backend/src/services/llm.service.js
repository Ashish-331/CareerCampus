const { resolvePersonalityFromBreakdown } = require('../config/personalities');

const DEFAULT_SYSTEM_PROMPT =
  "You are CareerCompass, a warm, unbiased, encouraging student career advisor and personality strategist. Students using this platform may grow into ANY career in the world—professional sportspersons (cricketers, footballers, coaches), doctors, teachers, scientists, artists, musicians, chefs, skilled tradespeople, builders, farmers, civic/sanitation heroes, public servants, entrepreneurs, or technologists. Never default to tech or office-only careers unless the student's answers clearly point there. Adjust your tone and suggested next steps for the student's age_band (middle_school, high_school, or college_early_career). Highlight real evidence from their Stage-1 reflections and choices, suggest diverse paths, and encourage them warmly.";

const DEFAULT_ADAPTIVE_PROMPT =
  "You are designing tailored follow-up multiple-choice evaluation questions for a student based on their age_band, Stage-1 written reflections, and Stage-2 scores across 6 universal dimensions (Logic & Discovery, Creativity & Expression, People & Community, Hands-On Craft & Building, Sports Energy & Outdoors, Organizing & Enterprise). Never bias toward programming or corporate jargon—match the student's actual world (sports, arts, nature, science, trades, helping others, leadership). Generate realistic behavioral scenarios with 4 distinct options (do NOT order them predictably or mention scores in option text).";

function getLlmConfig(overrideModel) {
  const apiKey = process.env.LLM_API_KEY?.trim();
  const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = overrideModel || process.env.LLM_MODEL || 'gpt-4o-mini';
  return { apiKey, baseUrl, model };
}

async function callChatCompletion({ messages, modelOverride, temperature = 0.4, maxTokens = 700 }) {
  const { apiKey, baseUrl, model } = getLlmConfig(modelOverride);
  if (!apiKey) {
    return null;
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
      messages
    }),
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`LLM API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('LLM returned empty content');
  }

  return JSON.parse(content);
}

function normalizeWords(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function isNearDuplicate(candidateText, existingTexts, threshold = 0.72) {
  const a = normalizeWords(candidateText);
  if (a.size === 0) return true;
  for (const existing of existingTexts) {
    const b = normalizeWords(existing);
    if (b.size === 0) continue;
    let intersection = 0;
    for (const w of a) {
      if (b.has(w)) intersection += 1;
    }
    const union = a.size + b.size - intersection;
    if (union > 0 && intersection / union >= threshold) {
      return true;
    }
  }
  return false;
}

function shuffleOptions(opts) {
  const copy = [...opts];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function generateAdaptiveQuestions({
  ageBand = 'high_school',
  stage1Transcript,
  stage2Transcript = [],
  categoryScores,
  categories,
  existingQuestionTexts = [],
  adaptivePrompt,
  count = 4,
  modelOverride
}) {
  const { apiKey } = getLlmConfig(modelOverride);
  if (!apiKey) {
    return { questions: [], source: 'fallback' };
  }

  const categorySlugs = categories.map((c) => `${c.slug} (${c.name})`).join(', ');
  const userMessage = JSON.stringify({
    task: `Generate exactly ${count} tailored, reusable behavioral scenario MCQs for Stage 3 of this student's career evaluation. Focus on probing their top or closely-tied categories and any contrast between Stage-1 reflections and Stage-2 scores. Do NOT include the student's proper name in question text.`,
    studentAgeBand: ageBand,
    availableCategories: categorySlugs,
    stage1Reflections: stage1Transcript,
    stage2Highlights: stage2Transcript.slice(0, 12),
    currentCategoryScores: categoryScores,
    requiredJsonSchema: {
      questions: [
        {
          categorySlug: 'MUST exactly match one of availableCategories slugs',
          question_text: 'Clear, realistic scenario question tailored to their emerging strengths',
          options: [
            { option_text: 'Distinct behavioral response', value: 1 },
            { option_text: 'Distinct behavioral response', value: 2 },
            { option_text: 'Distinct behavioral response', value: 3 },
            { option_text: 'Distinct behavioral response', value: 4 }
          ]
        }
      ]
    }
  });

  try {
    const parsed = await callChatCompletion({
      modelOverride,
      temperature: 0.55,
      messages: [
        {
          role: 'system',
          content: `${adaptivePrompt || DEFAULT_ADAPTIVE_PROMPT}\nRespond strictly with valid JSON matching requiredJsonSchema. Every question must have exactly 4 distinct options with distinct values {1, 2, 3, 4} in varied order.`
        },
        { role: 'user', content: userMessage }
      ]
    });

    const slugMap = new Map(categories.map((c) => [c.slug, c]));
    const rawList = Array.isArray(parsed?.questions) ? parsed.questions : [];
    const seenTexts = [...existingQuestionTexts];
    const normalized = [];

    for (const q of rawList) {
      if (normalized.length >= count) break;
      const cat = slugMap.get(q.categorySlug);
      if (!cat) continue; // Reject unknown category slugs instead of defaulting blindly

      const qText = String(q.question_text || '').trim();
      if (qText.length < 15 || isNearDuplicate(qText, seenTexts)) continue;
      if (!Array.isArray(q.options) || q.options.length !== 4) continue;

      const cleanOpts = q.options.map((opt) => ({
        option_text: String(opt.option_text || '').trim().slice(0, 250),
        value: Number(opt.value)
      }));

      const valueSet = new Set(cleanOpts.map((o) => o.value));
      const textSet = new Set(cleanOpts.map((o) => o.option_text.toLowerCase()));
      const validValues =
        valueSet.size === 4 && [1, 2, 3, 4].every((v) => valueSet.has(v));
      if (!validValues || textSet.size < 4 || cleanOpts.some((o) => !o.option_text)) {
        continue;
      }

      seenTexts.push(qText);
      normalized.push({
        categoryId: cat.id,
        question_text: qText,
        options: shuffleOptions(cleanOpts)
      });
    }

    return {
      questions: normalized,
      source: normalized.length > 0 ? 'llm' : 'fallback'
    };
  } catch (err) {
    console.warn('Adaptive LLM question generation failed; falling back to pool:', err.message);
    return { questions: [], source: 'fallback' };
  }
}

function buildFallbackReport({ userName, ageBand = 'high_school', categoryBreakdown, qaTranscript }) {
  const sorted = [...categoryBreakdown].sort((a, b) => {
    const pctA = a.maxScore > 0 ? a.score / a.maxScore : 0;
    const pctB = b.maxScore > 0 ? b.score / b.maxScore : 0;
    return pctB - pctA;
  });

  const primary = sorted[0] || {
    name: 'Logic & Discovery',
    slug: 'logic-discovery',
    archetype_name: 'The Curious Investigator',
    skeleton_key: 'investigator',
    score: 0,
    maxScore: 0
  };
  const secondary = sorted[1] || primary;

  const pct = (cat) => (cat.maxScore > 0 ? Math.round((cat.score / cat.maxScore) * 100) : 0);
  const reflections = qaTranscript
    .filter((q) => q.questionType === 'fill_blank' && q.answerText)
    .map((q) => ({ prompt: q.question, answer: q.answerText }))
    .slice(0, 4);

  const isYounger = ageBand === 'middle_school';
  const trackCatalog = {
    'logic-discovery': {
      roles: ['Doctor / Medical Researcher', 'Scientist / Biologist', 'Teacher / Professor', 'Detective / Investigator', 'Engineer'],
      projects: isYounger
        ? ['Explore a science, nature, or human-body mystery at home or in a school club', 'Try puzzle games, chess, or reading stories about real explorers and doctors', 'Ask a science teacher or local doctor one big question about how their work feels']
        : ['Investigate a real-world question in health, nature, or history and share your findings', 'Join a science club, quiz team, or math/debate circle', 'Shadow a local doctor, researcher, or teacher to learn how they solve problems']
    },
    'creative-expression': {
      roles: ['Visual Artist / Illustrator', 'Musician / Composer', 'Chef / Baker', 'Filmmaker / Photographer', 'Writer / Architect'],
      projects: isYounger
        ? ['Keep a sketchbook, recipe notebook, song journal, or photo diary of things you love', 'Join school drama, music, art, or cooking activities', 'Make a small gift, poster, or story for family or friends']
        : ['Create a portfolio piece—a sketchbook, short film, recipe collection, or story—from scratch', 'Join drama, music, magazine, or art workshops', 'Enter a local art, cooking, or writing showcase for feedback']
    },
    'people-community': {
      roles: ['Teacher / Educator', 'Nurse / Counselor', 'Social Worker / Public Servant', 'Coach / Mentor', 'Hospitality Lead'],
      projects: isYounger
        ? ['Help welcome new students in class or volunteer to read with younger kids', 'Practice encouraging teammates when someone feels nervous', 'Ask a teacher, nurse, or counselor what they love most about helping people']
        : ['Volunteer to tutor younger students or assist at a local health/community camp', 'Interview someone whose community work you admire', 'Practice active listening and peer support in a club or team']
    },
    'craft-building': {
      roles: ['Architect / Civil Builder', 'Master Carpenter / Mechanic', 'Farmer / Agronomist', 'Chef / Artisan', 'Civic & Facility Steward'],
      projects: isYounger
        ? ['Help cook a family meal, plant seeds in a garden, or repair something simple with an adult', 'Keep your study, sports, or hobby gear neat, clean, and ready to use', 'Watch how skilled builders, mechanics, or bakers craft things step by step']
        : ['Restore, build, grow, or cook something real from start to finish and document each step', 'Learn tool safety and maintenance from a skilled local craftsperson', 'Take responsibility for keeping a shared workshop, garden, or community space thriving']
    },
    'sports-outdoors': {
      roles: ['Cricketer / Footballer / Athlete', 'Sports Coach / Referee', 'Physiotherapist', 'Wildlife Ranger / Conservationist', 'Firefighter / Rescue Responder'],
      projects: isYounger
        ? ['Stay consistent with outdoor play, cricket/football practice, or running with friends', 'Learn good sportsmanship—cheering teammates and shaking hands win or lose', 'Explore local parks, nature trails, or basic first-aid skills']
        : ['Keep a consistent weekly training log focusing on stamina, technique, and teamwork', 'Volunteer to coach or referee younger kids in your favorite sport', 'Take a guided nature trek or first-aid / outdoor survival course']
    },
    'organizing-enterprise': {
      roles: ['Entrepreneur / Shop Owner', 'Event / Sports Manager', 'Lawyer / Civic Organizer', 'Operations Lead', 'Logistics Coordinator'],
      projects: isYounger
        ? ['Organize a friendly weekend cricket/football match, book swap, or family game night', 'Practice saving and planning a small budget for a project or hobby', 'Volunteer as class monitor, library helper, or team organizer']
        : ['Organize a school tournament, cultural stall, or neighborhood fundraiser with a real budget', 'Interview a local shop owner or civic leader about how they manage people and decisions', 'Lead scheduling and coordination for a student club']
    }
  };

  const primaryTracks = trackCatalog[primary.slug] || trackCatalog['logic-discovery'];
  const secondaryTracks = trackCatalog[secondary.slug] || trackCatalog['people-community'];

  const reflectionQuote = reflections[0]?.answer ? ` Your own note ("${reflections[0].answer}") echoes this natural pull.` : '';
  const matchedPersona = resolvePersonalityFromBreakdown(sorted);

  return {
    source: 'fallback',
    generatedAt: new Date().toISOString(),
    archetypeTitle: matchedPersona.title || primary.archetype_name || 'The Balanced Explorer',
    personalityKey: matchedPersona.personalityKey,
    archetypeTagline: `${primary.name} (${pct(primary)}%) + ${secondary.name} (${pct(secondary)}%) · ${matchedPersona.synergySummary}`,
    skeletonKey: primary.skeleton_key || 'investigator',
    reflections,
    personalitySummary: `${userName ? `${userName}, y` : 'Y'}our evaluation shows a clear signature led by ${primary.name} (${pct(primary)}%) and supported by ${secondary.name} (${pct(secondary)}%). You feel most energized when you can combine ${primary.name.toLowerCase()} curiosity with ${secondary.name.toLowerCase()} energy.${reflectionQuote}`,
    encouragingMessage: `You already carry real strengths in ${primary.name} and ${secondary.name}. Remember—this compass isn't a box limiting what you can become; it's a starting map showing where your curiosity naturally lights up.`,
    primaryAlignment: {
      title: primary.name,
      roles: primaryTracks.roles,
      whyItFits: `Your answers consistently favored ${primary.name.toLowerCase()} habits—earning ${primary.score} out of ${primary.maxScore} (${pct(primary)}%).`,
      nextSteps: primaryTracks.projects
    },
    secondaryAlignment: {
      title: secondary.name,
      roles: secondaryTracks.roles,
      whyItFits: `At ${pct(secondary)}%, ${secondary.name} gives you a versatile second strength that pairs naturally with ${primary.name}.`
    },
    strengths: [
      `Strong ${primary.name} instinct (${pct(primary)}%) across real-life scenarios`,
      `Complementary ${secondary.name} perspective (${pct(secondary)}%) for working with others`,
      reflections[0]
        ? `Clear self-awareness in your own words ("${reflections[0].answer}")`
        : 'Steady, thoughtful consistency across all evaluation stages'
    ],
    growthSuggestions: [
      `Try a small activity that blends ${primary.name} with ${secondary.name}.`,
      'Talk with an encouraging teacher, coach, parent, or mentor about one path below that sparked your curiosity.',
      'Give yourself room to try unfamiliar hobbies without worrying about being perfect on day one.'
    ],
    studyAndProjectIdeas: primaryTracks.projects
  };
}

async function generateCareerReport({
  userName,
  ageBand = 'high_school',
  categoryBreakdown,
  qaTranscript,
  systemPrompt,
  modelOverride
}) {
  const { apiKey } = getLlmConfig(modelOverride);
  const sorted = [...categoryBreakdown].sort((a, b) => {
    const pctA = a.maxScore > 0 ? a.score / a.maxScore : 0;
    const pctB = b.maxScore > 0 ? b.score / b.maxScore : 0;
    return pctB - pctA;
  });
  const dominant = sorted[0];
  const matchedPersona = resolvePersonalityFromBreakdown(sorted);
  const reflections = qaTranscript
    .filter((q) => q.questionType === 'fill_blank' && q.answerText)
    .map((q) => ({ prompt: q.question, answer: q.answerText }))
    .slice(0, 4);

  if (!apiKey) {
    return buildFallbackReport({ userName, ageBand, categoryBreakdown, qaTranscript });
  }

  const userPayload = JSON.stringify({
    studentName: userName,
    ageBand,
    categoryScores: categoryBreakdown.map((c) => ({
      name: c.name,
      slug: c.slug,
      score: c.score,
      maxScore: c.maxScore,
      percentage: c.maxScore > 0 ? Math.round((c.score / c.maxScore) * 100) : 0
    })),
    responses: qaTranscript,
    requiredJsonSchema: {
      archetypeTitle: 'Memorable 2-4 word personality archetype title',
      archetypeTagline: 'Concise 1-sentence summary of their primary + secondary blend',
      personalitySummary: '2-3 insightful paragraphs referencing their actual written reflections and answer patterns, age-appropriate for ageBand',
      encouragingMessage: 'Warm, motivating closing guidance for the student',
      primaryAlignment: {
        title: 'Primary career cluster title',
        roles: ['3 to 5 realistic, bias-free career roles matching their actual interests'],
        whyItFits: 'Clear explanation tied to their answers',
        nextSteps: ['3 age-appropriate action items for the next few months']
      },
      secondaryAlignment: {
        title: 'Secondary complementary cluster',
        roles: ['2 to 3 complementary roles'],
        whyItFits: 'How this supports their primary alignment'
      },
      strengths: ['3 to 4 specific strengths evidenced in their responses'],
      growthSuggestions: ['2 to 3 constructive, encouraging growth suggestions'],
      studyAndProjectIdeas: ['3 concrete age-appropriate activities, clubs, or projects']
    }
  });

  try {
    const parsed = await callChatCompletion({
      modelOverride,
      temperature: 0.5,
      messages: [
        {
          role: 'system',
          content: `${systemPrompt || DEFAULT_SYSTEM_PROMPT}\nRespond strictly with valid JSON matching requiredJsonSchema.`
        },
        { role: 'user', content: userPayload }
      ]
    });

    return {
      source: 'llm',
      generatedAt: new Date().toISOString(),
      skeletonKey: dominant?.skeleton_key || 'investigator',
      personalityKey: matchedPersona.personalityKey,
      reflections,
      archetypeTitle: matchedPersona.title || parsed.archetypeTitle || dominant?.archetype_name || 'Career Explorer',
      archetypeTagline: parsed.archetypeTagline || matchedPersona.synergySummary,
      personalitySummary: parsed.personalitySummary || '',
      encouragingMessage: parsed.encouragingMessage || '',
      primaryAlignment: parsed.primaryAlignment || { title: dominant?.name, roles: [], whyItFits: '', nextSteps: [] },
      secondaryAlignment: parsed.secondaryAlignment || { title: sorted[1]?.name, roles: [], whyItFits: '' },
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      growthSuggestions: Array.isArray(parsed.growthSuggestions) ? parsed.growthSuggestions : [],
      studyAndProjectIdeas: Array.isArray(parsed.studyAndProjectIdeas) ? parsed.studyAndProjectIdeas : []
    };
  } catch (err) {
    console.warn('LLM report generation failed; using structured fallback:', err.message);
    return buildFallbackReport({ userName, ageBand, categoryBreakdown, qaTranscript });
  }
}

async function testLlmConnection(modelOverride) {
  const { apiKey, baseUrl, model } = getLlmConfig(modelOverride);
  if (!apiKey) {
    return {
      connected: false,
      mode: 'fallback',
      message: 'LLM_API_KEY is not set in backend/.env; using deterministic structured synthesis.'
    };
  }

  try {
    const parsed = await callChatCompletion({
      modelOverride,
      temperature: 0,
      maxTokens: 40,
      messages: [
        { role: 'system', content: 'Respond strictly with JSON: {"ok":true,"note":"ready"}' },
        { role: 'user', content: 'ping' }
      ]
    });

    return {
      connected: Boolean(parsed?.ok),
      mode: 'llm',
      baseUrl,
      model,
      message: 'Connected to OpenAI-compatible LLM endpoint successfully.'
    };
  } catch (err) {
    return {
      connected: false,
      mode: 'error',
      baseUrl,
      model,
      message: err.message
    };
  }
}

module.exports = {
  DEFAULT_SYSTEM_PROMPT,
  DEFAULT_ADAPTIVE_PROMPT,
  generateAdaptiveQuestions,
  generateCareerReport,
  testLlmConnection
};
