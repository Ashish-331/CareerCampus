const express = require('express');
const { z } = require('zod');
const authenticateToken = require('../middlewares/auth.middleware');
const {
  attemptIdParamSchema,
  validateBody,
  validateParams,
  rateLimit
} = require('../middlewares/validate.middleware');
const attemptController = require('../controllers/attempt.controller');

const router = express.Router();
const llmLimiter = rateLimit({ windowMs: 60_000, max: 15, message: 'Please wait a moment before generating again.' });

const answersPayloadSchema = z.object({
  answers: z
    .array(
      z
        .object({
          questionId: z.coerce.number().int().positive(),
          optionId: z.coerce.number().int().positive().nullable().optional(),
          answerText: z.string().max(400).nullable().optional()
        })
        .refine((item) => item.optionId != null || item.answerText != null, {
          message: 'Each answer must provide optionId or answerText'
        })
    )
    .min(1, 'At least one answer is required')
    .max(60)
});

const checklistPayloadSchema = z.object({
  checklistDone: z.array(z.string().max(300)).max(20)
});

router.get('/', authenticateToken, attemptController.list);
router.post('/start', authenticateToken, attemptController.start);

router.get('/:attemptId', authenticateToken, validateParams(attemptIdParamSchema), attemptController.getOne);
router.delete('/:attemptId', authenticateToken, validateParams(attemptIdParamSchema), attemptController.remove);
router.post(
  '/:attemptId/responses',
  authenticateToken,
  validateParams(attemptIdParamSchema),
  validateBody(answersPayloadSchema),
  attemptController.responses
);
router.post(
  '/:attemptId/advance',
  authenticateToken,
  llmLimiter,
  validateParams(attemptIdParamSchema),
  attemptController.advance
);
router.post(
  '/:attemptId/submit',
  authenticateToken,
  llmLimiter,
  validateParams(attemptIdParamSchema),
  attemptController.submit
);
router.get('/:attemptId/report', authenticateToken, validateParams(attemptIdParamSchema), attemptController.report);
router.patch(
  '/:attemptId/checklist',
  authenticateToken,
  validateParams(attemptIdParamSchema),
  validateBody(checklistPayloadSchema),
  attemptController.updateChecklist
);
router.post('/:attemptId/share', authenticateToken, validateParams(attemptIdParamSchema), attemptController.share);
router.delete('/:attemptId/share', authenticateToken, validateParams(attemptIdParamSchema), attemptController.unshare);

module.exports = router;
