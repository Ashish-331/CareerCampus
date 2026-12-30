const questionService = require('../services/question.service');

async function getQuestions(req, res, next) {
  try {
    const questions = await questionService.getQuestions();
    res.status(200).json(questions);
  } catch (err) {
    next(err);
  }
}

module.exports = { getQuestions };
