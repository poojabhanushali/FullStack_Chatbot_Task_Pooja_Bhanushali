import cors from 'cors';
import dotenv from 'dotenv';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './src/routes/auth.ts';
import chatRoutes from './src/routes/chat.ts';
import dashboardRoutes from './src/routes/dashboard.ts';
import enquiriesRoutes from './src/routes/enquiries.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env['NODE_ENV'] === 'production';
const port = Number.parseInt(process.env['PORT'] ?? '3000', 10);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers (keep frameguard & CSP relaxed for iframe preview & Vite dev client)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: false,
  }),
);

// Strict origin policy supporting same-origin requests and configured APP_URL
const allowedOrigins = new Set<string>();
if (process.env['APP_URL']) {
  try {
    allowedOrigins.add(new URL(process.env['APP_URL']).origin);
  } catch {
    // Ignore malformed APP_URL
  }
}
if (!isProduction) {
  allowedOrigins.add('http://localhost:3000');
  allowedOrigins.add('http://127.0.0.1:3000');
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(express.json({ limit: '100kb' }));

// Rate limiters for sensitive and write endpoints
const enquiryWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this address. Please try again in a few minutes.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many authentication attempts. Please try again shortly.',
  },
});

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many assistant messages sent. Please pause briefly and retry.',
  },
});

// Lightweight API liveness endpoint (does not probe DB at startup)
app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok' });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/enquiries', (req, res, next) => {
  if (req.method === 'POST') {
    return enquiryWriteLimiter(req, res, next);
  }
  return next();
}, enquiriesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatLimiter, chatRoutes);

// Catch unknown /api routes with clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found.',
  });
});

// Global API error handler — never leak stack traces or internal DB details
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      success: false,
      error: 'Invalid JSON request payload.',
    });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'An unexpected server error occurred. Please try again later.',
  });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`DroneTV server running at http://0.0.0.0:${port}`);
  });
}

void startServer();
