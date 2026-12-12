import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleHealthRequest } from '../server/handler';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleHealthRequest(req, res);
}
