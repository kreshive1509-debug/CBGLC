import type { Express, Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server/server';

export const config = {
  api: {
    bodyParser: false,
  },
};

let appPromise: Promise<Express> | null = null;

export const getExpressApp = () => {
  if (!appPromise) {
    appPromise = createApp();
  }
  return appPromise;
};

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await getExpressApp();
  return app(req as Request, res as Response);
}
