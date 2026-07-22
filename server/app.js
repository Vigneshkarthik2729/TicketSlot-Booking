const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

const clientOrigins = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowAllOrigins = clientOrigins.includes('*');

// Allow browser clients on another origin to read API responses
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Non-browser / same-origin tools (no Origin header)
      if (!origin || allowAllOrigins || clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many auth attempts. Try again later.',
    data: null,
  },
});

const walletLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many wallet requests. Try again later.',
    data: null,
  },
});

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TokenBook API',
    data: { docs: '/health', api: '/api' },
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'OK',
    data: { uptime: process.uptime() },
  });
});

app.use('/api/auth', authLimiter);
app.use('/api/admin/login', authLimiter);
app.use('/api/wallet', walletLimiter);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
