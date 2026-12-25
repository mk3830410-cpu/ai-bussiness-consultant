import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { initializeApp as initAdminApp, getApps as getAdminApps, cert } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

const require = createRequire(import.meta.url);
const {
  validateAnalyzeRequest,
  validateAdvisorRequest,
  runStrategyAnalysis,
  streamAdvisorReply,
  generateLogoSvg,
} = require('./server/aiService.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Load Firebase config for token verification (projectId needs no IAM role)
let firebaseConfig: { projectId?: string; firestoreDatabaseId?: string } = {};
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
} catch {
  firebaseConfig = {};
}

const projectId = process.env.FIREBASE_PROJECT_ID || firebaseConfig.projectId;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY
  ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  : undefined;

let adminAuth: ReturnType<typeof getAdminAuth> | null = null;
let adminDb: ReturnType<typeof getAdminFirestore> | null = null;
let hasServerFirestoreAccess = false;

try {
  let app;
  if (getAdminApps().length > 0) {
    app = getAdminApps()[0];
  } else if (projectId && clientEmail && privateKey) {
    app = initAdminApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    hasServerFirestoreAccess = true;
  } else if (projectId) {
    // Token verification works with projectId alone; no IAM required
    app = initAdminApp({ projectId });
  }
  if (app) {
    adminAuth = getAdminAuth(app);
    if (hasServerFirestoreAccess) {
      const dbId = firebaseConfig.firestoreDatabaseId;
      adminDb = dbId && dbId !== '(default)' ? getAdminFirestore(app, dbId) : getAdminFirestore(app);
    }
  }
} catch (err) {
  console.warn('[StratIQ Server] Firebase Admin initialization warning:', (err as Error)?.message);
}

// Lightweight per-user in-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();
function enforceRateLimit(key: string, maxRequests: number, windowMs: number) {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    const err = new Error('Too many AI requests. Please wait a minute before trying again.') as Error & { statusCode?: number };
    err.statusCode = 429;
    throw err;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

async function verifyBearerToken(req: express.Request): Promise<{ uid: string; email?: string }> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Please sign in to run live AI analysis.') as Error & { statusCode?: number };
    err.statusCode = 401;
    throw err;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    const err = new Error('Missing authentication token.') as Error & { statusCode?: number };
    err.statusCode = 401;
    throw err;
  }
  if (!adminAuth) {
    const err = new Error('Authentication verification is unavailable on this server.') as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    const err = new Error('Your session has expired. Please sign in again.') as Error & { statusCode?: number };
    err.statusCode = 401;
    throw err;
  }
}

async function loadEntitlementContext(uid: string) {
  if (!adminDb) return null;
  const currentPeriod = getCurrentMonthKey();
  const [userDoc, usageDoc] = await Promise.all([
    adminDb.collection('users').doc(uid).get(),
    adminDb.collection('users').doc(uid).collection('usage').doc('current').get(),
  ]);
  const userData = userDoc.exists ? userDoc.data() : null;
  const subscription = userData?.subscription || {
    plan: userData?.subscriptionPlan || 'starter',
    status: userData?.subscriptionPlan === 'pro' ? 'active' : 'inactive',
  };
  const isPro = subscription?.plan === 'pro' && subscription?.status === 'active';
  const isTeam = (subscription?.plan === 'team' || subscription?.plan === 'enterprise') && subscription?.status === 'active';
  const isPaidActive = isPro || isTeam;

  let usage = usageDoc.exists ? usageDoc.data() : null;
  if (!usage || usage.periodMonth !== currentPeriod) {
    usage = {
      periodMonth: currentPeriod,
      analysesCount: 0,
      advisorMessagesCount: 0,
      lastUpdated: Date.now(),
    };
  }
  return { subscription, isPaidActive, usage, currentPeriod };
}

async function incrementUsage(uid: string, field: 'analysesCount' | 'advisorMessagesCount', currentUsage: any, currentPeriod: string) {
  if (!adminDb) return null;
  const updated = {
    periodMonth: currentPeriod,
    analysesCount: (currentUsage?.analysesCount || 0) + (field === 'analysesCount' ? 1 : 0),
    advisorMessagesCount: (currentUsage?.advisorMessagesCount || 0) + (field === 'advisorMessagesCount' ? 1 : 0),
    lastUpdated: Date.now(),
  };
  await adminDb.collection('users').doc(uid).collection('usage').doc('current').set(updated, { merge: true });
  return updated;
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '16mb' }));

app.get('/api/ai/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    firestoreEntitlementsActive: hasServerFirestoreAccess,
  });
});

app.post('/api/ai/analyze', async (req, res, next) => {
  try {
    const user = await verifyBearerToken(req);
    enforceRateLimit(`analyze:${user.uid}`, 10, 60_000);
    const { mode, inputText, image } = validateAnalyzeRequest(req.body);

    const ctx = await loadEntitlementContext(user.uid);
    if (ctx) {
      if (!ctx.isPaidActive && (mode === 'deep' || mode === 'visual')) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN_FEATURE',
          requiredPlan: 'pro',
          message: `${mode === 'deep' ? 'Deep Dive Strategies' : 'Visual Spark Analysis'} require an active Founder Pro plan.`,
        });
      }
      if (!ctx.isPaidActive && (ctx.usage.analysesCount || 0) >= 3) {
        return res.status(403).json({
          success: false,
          code: 'LIMIT_REACHED',
          requiredPlan: 'pro',
          limit: 3,
          currentUsage: ctx.usage.analysesCount,
          message: 'Your Starter plan limit has been reached (3 analyses per month). Upgrade to Founder Pro for unlimited analyses.',
        });
      }
    }

    const result = await runStrategyAnalysis({ mode, inputText, image });
    const updatedUsage = ctx
      ? await incrementUsage(user.uid, 'analysesCount', ctx.usage, ctx.currentPeriod)
      : null;

    return res.status(200).json({
      success: true,
      result,
      usage: updatedUsage,
      remaining: ctx ? (ctx.isPaidActive ? 'unlimited' : Math.max(0, 3 - (updatedUsage?.analysesCount || 0))) : undefined,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/ai/advisor', async (req, res) => {
  let streamStarted = false;
  try {
    const user = await verifyBearerToken(req);
    enforceRateLimit(`advisor:${user.uid}`, 20, 60_000);
    const { question, businessContext, chatHistory } = validateAdvisorRequest(req.body);

    const ctx = await loadEntitlementContext(user.uid);
    if (ctx && !ctx.isPaidActive && (ctx.usage.advisorMessagesCount || 0) >= 5) {
      return res.status(403).json({
        success: false,
        code: 'LIMIT_REACHED',
        requiredPlan: 'pro',
        limit: 5,
        currentUsage: ctx.usage.advisorMessagesCount,
        message: 'You have reached your 5 free AI Advisor questions for this month. Upgrade to Founder Pro for unlimited priority access.',
      });
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    streamStarted = true;

    const fullText = await streamAdvisorReply({
      question,
      businessContext,
      chatHistory,
      onDelta: (delta: string) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text: delta })}\n\n`);
        }
      },
    });

    const updatedUsage = ctx
      ? await incrementUsage(user.uid, 'advisorMessagesCount', ctx.usage, ctx.currentPeriod)
      : null;

    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          content: fullText,
          usage: updatedUsage,
          remaining: ctx ? (ctx.isPaidActive ? 'unlimited' : Math.max(0, 5 - (updatedUsage?.advisorMessagesCount || 0))) : undefined,
        })}\n\n`
      );
      res.end();
    }
  } catch (err: any) {
    const statusCode = err?.statusCode || 500;
    const message = err?.message || 'AI Advisor request failed.';
    if (streamStarted && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'error', statusCode, message })}\n\n`);
      res.end();
    } else if (!res.headersSent) {
      res.status(statusCode).json({ success: false, message });
    }
  }
});

app.post('/api/ai/logo', async (req, res, next) => {
  try {
    await verifyBearerToken(req);
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.slice(0, 80) : 'StratIQ Venture';
    const colorHex = typeof req.body?.colorHex === 'string' ? req.body.colorHex : undefined;
    const imageBase64 = generateLogoSvg({ companyName, colorHex });
    res.json({ success: true, imageBase64, mimeType: 'image/svg+xml' });
  } catch (err) {
    next(err);
  }
});

// Error handler for API routes
app.use('/api', (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const statusCode = err?.statusCode || 500;
  const message = err?.message || 'Internal Server Error';
  res.status(statusCode).json({ success: false, code: err?.code, message });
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
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[StratIQ Full-Stack] Listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('[StratIQ Full-Stack] Failed to start server:', err);
  process.exit(1);
});
