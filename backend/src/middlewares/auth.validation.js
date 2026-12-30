const { z } = require('zod');
const { validateBody } = require('./validate.middleware');

const AGE_BANDS = ['middle_school', 'high_school', 'college_early_career'];

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  email: z.string().trim().toLowerCase().email('Valid email is required').max(255),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  age_band: z.enum(AGE_BANDS).optional()
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z.string().min(1, 'Password is required').max(128)
});

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  age_band: z.enum(AGE_BANDS).optional()
});

module.exports = {
  AGE_BANDS,
  validateRegister: validateBody(registerSchema),
  validateLogin: validateBody(loginSchema),
  validateProfileUpdate: validateBody(profileSchema)
};
