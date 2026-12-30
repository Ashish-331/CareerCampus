const express = require('express');
const { z } = require('zod');
const { authenticateToken, requireAdmin } = require('../middlewares/auth.middleware');
const { positiveIdSchema, validateBody, validateParams } = require('../middlewares/validate.middleware');
const adminController = require('../controllers/admin.controller');

const router = express.Router();

const categoryCreateSchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(100),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  archetype_name: z.string().trim().max(120).nullable().optional(),
  skeleton_key: z
    .enum([
      'investigator',
      'maker',
      'guide',
      'builder',
      'performer',
      'organizer',
      'dossier',
      'folio',
      'brief',
      'blueprint'
    ])
    .optional()
});

const categoryUpdateSchema = categoryCreateSchema.partial();

const optionInputSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  option_text: z.string().trim().min(1).max(255),
  value: z.coerce.number().int().min(1).max(4),
  target_category_id: z.coerce.number().int().positive().nullable().optional()
});

const questionCreateSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  question_text: z.string().trim().min(5, 'Question prompt is required').max(600),
  question_type: z.enum(['mcq', 'fill_blank']).default('mcq'),
  stage: z.coerce.number().int().min(1).max(3).default(2),
  is_dynamic: z.boolean().optional(),
  is_active: z.boolean().optional(),
  hint_chips: z.array(z.string().trim().min(1).max(80)).max(8).optional(),
  order_index: z.coerce.number().int().min(0).optional(),
  options: z.array(optionInputSchema).max(6).optional()
});

const questionUpdateSchema = questionCreateSchema.partial();

const settingsUpdateSchema = z.object({
  landing_content: z
    .object({
      heroTitle: z.string().max(200).optional(),
      heroSubtitle: z.string().max(600).optional(),
      aboutTitle: z.string().max(200).optional(),
      aboutBody: z.string().max(1000).optional(),
      guidanceNote: z.string().max(500).optional(),
      stage1Count: z.coerce.number().int().min(4).max(20).optional(),
      stage2Count: z.coerce.number().int().min(6).max(48).optional(),
      stage3Count: z.coerce.number().int().min(2).max(12).optional(),
      dynamicEnabled: z.boolean().optional()
    })
    .optional(),
  llm_config: z
    .object({
      systemPrompt: z.string().max(3000).optional(),
      adaptiveQuestionPrompt: z.string().max(2000).optional(),
      model: z.string().max(120).optional()
    })
    .optional()
});

router.use(authenticateToken, requireAdmin);

router.get('/overview', adminController.overview);
router.post('/categories', validateBody(categoryCreateSchema), adminController.createCategory);
router.put(
  '/categories/:id',
  validateParams(positiveIdSchema),
  validateBody(categoryUpdateSchema),
  adminController.updateCategory
);
router.delete('/categories/:id', validateParams(positiveIdSchema), adminController.deleteCategory);

router.post('/questions', validateBody(questionCreateSchema), adminController.createQuestion);
router.put(
  '/questions/:id',
  validateParams(positiveIdSchema),
  validateBody(questionUpdateSchema),
  adminController.updateQuestion
);
router.post('/questions/:id/approve', validateParams(positiveIdSchema), adminController.approveQuestion);
router.delete('/questions/:id', validateParams(positiveIdSchema), adminController.deleteQuestion);

router.put('/settings', validateBody(settingsUpdateSchema), adminController.updateSettings);
router.post('/test-llm', adminController.testLlm);

module.exports = router;
