import path from 'path';
import dotenv from 'dotenv';
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { connectDB } from "./config/db.js";
import { initFirebase } from "./config/firebase.js";
import apiRoutes from "./routes/apiRoutes.js";
import { getRateLimitKey } from "./utils/rateLimitKey.js";

if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.resolve(process.cwd(), '.env') });
}

const logRequestDetails = (req: express.Request, _res: express.Response, next: express.NextFunction) => {
  console.log(`[request] Origin=${req.headers.origin || 'none'} Method=${req.method} Path=${req.originalUrl}`);
  next();
};

export async function createApp(): Promise<express.Express> {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';

  const defaultOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://cbglc.vercel.app',
  ];
  const allowedOrigins = new Set(
    [...defaultOrigins, process.env.FRONTEND_URL, process.env.APP_URL, process.env.CORS_ORIGIN]
      .flatMap((value) => (value ? value.split(',') : []))
      .map((value) => value.trim())
      .filter(Boolean)
  );

  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (!isProduction || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS policy`));
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Visitor-Id'],
    exposedHeaders: ['Content-Length'],
    credentials: true,
    optionsSuccessStatus: 204,
  };

  app.set('trust proxy', 1);
  await connectDB();
  initFirebase();

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));
  app.use(logRequestDetails);
  app.use(helmet({
    contentSecurityPolicy: isProduction ? {
      directives: {
        defaultSrc: ["'self'"], baseUri: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"],
        scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'], imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', 'https://*.googleapis.com'],
        frameSrc: ["'self'", 'https://www.google.com'], upgradeInsecureRequests: [],
      },
    } : false,
  }));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ service: 'cbgl-api', status: 'ok' });
  });

  app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    keyGenerator: getRateLimitKey,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === 'OPTIONS',
    message: { error: 'Too many requests, please try again later.' },
  }));
  app.use('/api', apiRoutes);
  app.use('/api', (req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.method} ${req.originalUrl} not found`
    });
  });

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[server] Unhandled error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  });
  return app;
}
