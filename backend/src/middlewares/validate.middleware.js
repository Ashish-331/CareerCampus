const { z } = require('zod');

class AppError extends Error {
  constructor(statusCode, message, code = 'APP_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const positiveIdSchema = z.object({
  id: z.coerce.number().int().positive('Invalid ID parameter')
});

const attemptIdParamSchema = z.object({
  attemptId: z.coerce.number().int().positive('Invalid attemptId parameter')
});

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues || [];
      return res.status(400).json({
        success: false,
        message: issues[0]?.message || 'Validation failed',
        errors: issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
      });
    }
    req.body = parsed.data;
    next();
  };
}

function validateParams(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      const issues = parsed.error.issues || [];
      return res.status(400).json({
        success: false,
        message: issues[0]?.message || 'Invalid URL parameter'
      });
    }
    req.params = { ...req.params, ...parsed.data };
    next();
  };
}

function rateLimit({ windowMs = 60_000, max = 30, message = 'Too many requests, please try again shortly.' } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = `${req.ip || 'unknown'}:${req.baseUrl || ''}`;
    const now = Date.now();
    const record = hits.get(key);
    if (!record || record.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({ success: false, message });
    }
    return next();
  };
}

function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code
    });
  }

  // Prisma known errors
  if (err?.code === 'P2002') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique value already exists.'
    });
  }
  if (err?.code === 'P2003') {
    return res.status(409).json({
      success: false,
      message: 'This record is referenced by existing data and cannot be removed.'
    });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Requested record was not found.'
    });
  }

  console.error('Unhandled API error:', err);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.'
  });
}

module.exports = {
  AppError,
  positiveIdSchema,
  attemptIdParamSchema,
  validateBody,
  validateParams,
  rateLimit,
  errorHandler
};
