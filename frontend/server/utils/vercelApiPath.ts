import type { IncomingMessage } from 'node:http';

const ORIGINAL_API_PATH_PARAMETER = '__cbgl_original_api_path';

export const restoreRewrittenApiPath = (request: Pick<IncomingMessage, 'url'>) => {
  if (!request.url) return;

  const rewrittenUrl = new URL(request.url, 'http://vercel.local');
  const originalPath = rewrittenUrl.searchParams.get(ORIGINAL_API_PATH_PARAMETER);
  if (!originalPath || (originalPath !== '/api' && !originalPath.startsWith('/api/'))) return;

  rewrittenUrl.searchParams.delete(ORIGINAL_API_PATH_PARAMETER);
  request.url = `${originalPath}${rewrittenUrl.search}`;
};
