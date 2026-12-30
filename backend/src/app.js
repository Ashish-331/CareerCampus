require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authroutes = require('./routes/auth.route');
const quesRoutes = require('./routes/question.route');
const attemptRoutes = require('./routes/attempt.routes');
const adminRoutes = require('./routes/admin.routes');
const adminController = require('./controllers/admin.controller');
const attemptController = require('./controllers/attempt.controller');
const { errorHandler } = require('./middlewares/validate.middleware');

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    }
  })
);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '256kb' }));

app.get('/', (req, res) => {
  res.json({ message: 'Student Evaluation API Running' });
});

app.get('/api/v1/settings/public', adminController.publicSettings);
app.get('/api/v1/reports/shared/:token', attemptController.sharedReport);
app.use('/api/v1/auth', authroutes);
app.use('/questions', quesRoutes);
app.use('/api/v1/attempts', attemptRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use(errorHandler);

module.exports = app;
