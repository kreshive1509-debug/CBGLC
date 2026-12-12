import { Request, Response, NextFunction } from 'express';
import { getFirebaseAdmin } from '../config/firebase.js';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export const verifyFirebaseToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization header' });
      return;
    }

    const token = authHeader.split('Bearer ')[1];

    const admin = getFirebaseAdmin();
    const hasFirebaseConfig = !!process.env.FIREBASE_PROJECT_ID;
    const isLocalDevelopment =
      process.env.NODE_ENV === 'development' &&
      process.env.ENABLE_AUTH_SIMULATION === 'true' &&
      ['localhost', '127.0.0.1', '::1'].includes(req.hostname);

    if (token === 'mock_admin_token') {
      if (!admin && !hasFirebaseConfig && isLocalDevelopment) {
        req.user = {
          uid: 'simulated_admin_uid',
          email: 'admin@cbglawcollege.edu.in',
          email_verified: true,
          name: 'Simulated Admin'
        };
        next();
        return;
      }
      res.status(401).json({ error: 'Unauthorized: Simulation token is not allowed' });
      return;
    }

    if (!admin) {
      res.status(503).json({ error: 'Authentication service is unavailable' });
      return;
    }

    try {
      const { getAuth } = await import('firebase-admin/auth');
      const decodedToken = await getAuth(admin).verifyIdToken(token);
      req.user = decodedToken;
      next();
    } catch (authError: unknown) {
      const code =
        authError && typeof authError === 'object' && 'code' in authError
          ? String(authError.code)
          : 'unknown';
      console.error('Firebase token verification failed', { code });
      res.status(401).json({ error: 'Unauthorized: Invalid Firebase ID Token' });
    }
  } catch (error: any) {
    console.error('Auth middleware error');
    res.status(500).json({ error: 'Internal Server Error in Auth Middleware' });
  }
};
