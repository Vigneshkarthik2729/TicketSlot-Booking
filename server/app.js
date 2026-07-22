const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

const clientOrigins = (
  process.env.CLIENT_ORIGIN ||
  'http://localhost:5173,http://127.0.0.1:5173,*'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowAllOrigins = clientOrigins.includes('*');

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowAllOrigins) return true;
  if (clientOrigins.includes(origin)) return true;
  // Preview + production Vercel apps
  try {
    const host = new URL(origin).hostname;
    if (host.endsWith('.vercel.app')) return true;
  } catch {
    return false;
  }
  return false;
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      // Deny without throwing — throwing often strips CORS headers → "Failed to fetch"
      return callback(null, false);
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
  max: 100,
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
  max: 60,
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
    data: { health: '/health', api: '/api' },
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
