import { ipKeyGenerator } from 'express-rate-limit';

interface RateLimitRequest {
  ip?: string;
  socket?: {
    remoteAddress?: string;
  };
  headers: Record<string, string | string[] | undefined>;
}

export const getRateLimitKey = (request: RateLimitRequest): string => {
  const forwardedFor = request.headers['x-forwarded-for'];
  const forwardedAddress = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)
    ?.split(',')
    .map((address) => address.trim())
    .filter(Boolean)
    .at(-1);
  const address = request.ip || request.socket?.remoteAddress ||
    (process.env.VERCEL ? forwardedAddress : undefined);

  return address ? ipKeyGenerator(address) : 'unknown';
};
