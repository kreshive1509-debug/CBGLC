import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response } from 'express';
import { getExpressApp } from './index';

export { config } from './index';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  req.url = '/health';
  return (await getExpressApp())(req as Request, res as Response);
}
