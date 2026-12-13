import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { loadConfig } from './config/env.js';
import { errorHandler } from './middleware/error.middleware.js';
import { notFound } from './middleware/notFound.middleware.js';
import { createApiRouter } from './routes/index.js';
import { createAiAssistant } from './utils/aiAssistant.js';

// Builds the Express app without starting it, so tests can call it directly.
// server.js is the file that starts listening on a port.
// "ai" can be passed in by tests to replace the real Claude client.
export function createApp(config = loadConfig(), { ai } = {}) {
  const app = express();
  app.locals.config = config;
  app.locals.ai = ai ?? createAiAssistant({ apiKey: config.anthropicApiKey, model: config.aiModel });

  // Behind Render's proxy, the real client address is in X-Forwarded-For. Trusting that header
  // lets the login rate limit apply to each visitor, not to the proxy.
  app.set('trust proxy', config.nodeEnv === 'production' ? 1 : false);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: config.clientUrl, // only the frontend's exact address may call the API from a browser
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      exposedHeaders: ['Content-Disposition'], // lets the browser read the download file name
      maxAge: 600,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', createApiRouter(config));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
