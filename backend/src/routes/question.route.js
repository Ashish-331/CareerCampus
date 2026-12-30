const express = require('express');
const questionController = require('../controllers/question.controller');
const authenticateToken = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticateToken, questionController.getQuestions);

module.exports = router;
