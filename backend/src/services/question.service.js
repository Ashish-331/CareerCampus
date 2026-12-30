const prisma = require('../config/prisma');

async function getQuestions() {
  const questions = await prisma.questions.findMany({
    where: { is_active: true },
    orderBy: [{ stage: 'asc' }, { order_index: 'asc' }, { id: 'asc' }],
    include: {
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
    }
  });
  if (questions.length === 0) {
    throw new Error('No questions found');
  }
  return questions;
}

module.exports = { getQuestions };
