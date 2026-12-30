const prisma = require('../config/prisma');
const llmService = require('./llm.service');
const { AppError } = require('../middlewares/validate.middleware');

async function getPublicSettings() {
  const row = await prisma.app_settings.findUnique({ where: { key: 'landing_content' } });
  return row?.value || {};
}

async function getAdminOverview() {
  const [categories, questions, settingsRows, attemptCount, userCount] = await Promise.all([
    prisma.categories.findMany({
      orderBy: { id: 'asc' },
      include: { _count: { select: { questions: true } } }
    }),
    prisma.questions.findMany({
      orderBy: [{ stage: 'asc' }, { order_index: 'asc' }, { id: 'asc' }],
      include: {
        categories: { select: { id: true, name: true, slug: true } },
        options: {
          orderBy: { id: 'asc' },
          include: { target_category: { select: { id: true, name: true } } }
        }
      }
    }),
    prisma.app_settings.findMany(),
    prisma.attempts.count(),
    prisma.users.count({ where: { role: 'user' } })
  ]);

  const settings = {};
  for (const row of settingsRows) {
    settings[row.key] = row.value;
  }

  return {
    stats: {
      totalCategories: categories.length,
      totalQuestions: questions.length,
      pendingLlmQuestions: questions.filter((q) => q.origin === 'llm' && !q.is_active).length,
      llmGeneratedQuestions: questions.filter((q) => q.origin === 'llm').length,
      totalAttempts: attemptCount,
      totalStudents: userCount
    },
    categories,
    questions,
    settings
  };
}

async function createCategory(data) {
  const slug =
    data.slug ||
    data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  return prisma.categories.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      archetype_name: data.archetype_name || null,
      skeleton_key: data.skeleton_key || 'investigator'
    }
  });
}

async function updateCategory(id, data) {
  return prisma.categories.update({
    where: { id },
    data: {
      name: data.name,
      description: data.description,
      archetype_name: data.archetype_name,
      skeleton_key: data.skeleton_key
    }
  });
}

async function deleteCategory(id) {
  const questionCount = await prisma.questions.count({ where: { category_id: id } });
  if (questionCount > 0) {
    throw new AppError(
      409,
      `This category still contains ${questionCount} question(s). Move or delete those questions first.`,
      'CATEGORY_IN_USE'
    );
  }
  return prisma.categories.delete({ where: { id } });
}

async function createQuestion(data) {
  return prisma.questions.create({
    data: {
      category_id: Number(data.category_id),
      question_text: data.question_text,
      question_type: data.question_type || 'mcq',
      stage: Number(data.stage) || 2,
      is_dynamic: Boolean(data.is_dynamic),
      origin: 'admin',
      is_active: data.is_active !== false,
      hint_chips: Array.isArray(data.hint_chips) ? data.hint_chips : [],
      order_index: Number(data.order_index) || 0,
      options:
        (data.question_type || 'mcq') === 'mcq' && Array.isArray(data.options)
          ? {
              create: data.options.map((o) => ({
                option_text: o.option_text,
                value: Number(o.value),
                target_category_id: o.target_category_id ? Number(o.target_category_id) : null
              }))
            }
          : undefined
    },
    include: {
      categories: { select: { id: true, name: true } },
      options: { orderBy: { id: 'asc' } }
    }
  });
}

async function updateQuestion(id, data) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.questions.findUnique({
      where: { id },
      include: { options: { orderBy: { id: 'asc' } } }
    });
    if (!existing) {
      throw new AppError(404, 'Question not found', 'NOT_FOUND');
    }

    await tx.questions.update({
      where: { id },
      data: {
        category_id: data.category_id != null ? Number(data.category_id) : undefined,
        question_text: data.question_text,
        question_type: data.question_type,
        stage: data.stage != null ? Number(data.stage) : undefined,
        is_dynamic: data.is_dynamic,
        is_active: data.is_active,
        hint_chips: Array.isArray(data.hint_chips) ? data.hint_chips : undefined
      }
    });

    // Update options in place by id/position so historical student `responses` are never cascade-deleted
    if (Array.isArray(data.options)) {
      const existingById = new Map(existing.options.map((o) => [o.id, o]));
      for (let i = 0; i < data.options.length; i += 1) {
        const incoming = data.options[i];
        const targetId = incoming.id ? Number(incoming.id) : existing.options[i]?.id;
        if (targetId && existingById.has(targetId)) {
          await tx.options.update({
            where: { id: targetId },
            data: {
              option_text: incoming.option_text,
              value: Number(incoming.value),
              target_category_id: incoming.target_category_id
                ? Number(incoming.target_category_id)
                : null
            }
          });
        } else {
          await tx.options.create({
            data: {
              question_id: id,
              option_text: incoming.option_text,
              value: Number(incoming.value),
              target_category_id: incoming.target_category_id
                ? Number(incoming.target_category_id)
                : null
            }
          });
        }
      }
    }

    return tx.questions.findUnique({
      where: { id },
      include: { categories: { select: { id: true, name: true } }, options: { orderBy: { id: 'asc' } } }
    });
  });
}

async function approveLlmQuestion(id) {
  return prisma.questions.update({
    where: { id },
    data: { is_active: true, stage: 2 },
    include: { categories: { select: { id: true, name: true } }, options: { orderBy: { id: 'asc' } } }
  });
}

async function deleteQuestion(id) {
  return prisma.questions.delete({ where: { id } });
}

async function updateSettings(payload) {
  const ALLOWED_KEYS = ['landing_content', 'llm_config'];
  const results = {};
  for (const key of ALLOWED_KEYS) {
    if (payload[key] !== undefined) {
      const saved = await prisma.app_settings.upsert({
        where: { key },
        update: { value: payload[key] },
        create: { key, value: payload[key] }
      });
      results[key] = saved.value;
    }
  }
  return results;
}

async function testLlm(modelOverride) {
  return llmService.testLlmConnection(modelOverride);
}

module.exports = {
  getPublicSettings,
  getAdminOverview,
  createCategory,
  updateCategory,
  deleteCategory,
  createQuestion,
  updateQuestion,
  approveLlmQuestion,
  deleteQuestion,
  updateSettings,
  testLlm
};
