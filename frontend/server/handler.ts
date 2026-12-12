import type { Express, Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './server.js';
import { restoreRewrittenApiPath } from './utils/vercelApiPath.js';

let appPromise: Promise<Express> | null = null;

export const getExpressApp = () => {
  if (!appPromise) {
    appPromise = createApp().catch((error: unknown) => {
      appPromise = null;
      throw error;
    });
  }
  return appPromise;
};

export const handleRequest = async (req: IncomingMessage, res: ServerResponse) => {
  restoreRewrittenApiPath(req);
  const app = await getExpressApp();
  app(req as Request, res as Response);
};

export const handleHealthRequest = async (req: IncomingMessage, res: ServerResponse) => {
  req.url = '/health';
  return handleRequest(req, res);
};
