import { getApps, initializeApp, type App } from 'firebase-admin/app';

let isFirebaseInitialized = false;
let adminApp: App | null = null;

export const initFirebase = () => {
  if (isFirebaseInitialized) return true;

  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (!projectId) {
    console.warn('FIREBASE_PROJECT_ID is not set. Firebase token verification is unavailable.');
    return false;
  }

  try {
    const existingApps = getApps();
    adminApp = existingApps[0] ?? initializeApp({ projectId });
    isFirebaseInitialized = true;
    console.log('✅ Firebase Admin initialized successfully.');
    return true;
  } catch (error) {
    const details =
      error && typeof error === 'object'
        ? {
            name: 'name' in error ? String(error.name) : 'Error',
            code: 'code' in error ? String(error.code) : undefined,
          }
        : { name: 'UnknownError' };
    console.error('Firebase Admin initialization failed:', details);
    return false;
  }
};

export const getFirebaseAdmin = () => {
  if (!isFirebaseInitialized) {
    initFirebase();
  }
  return isFirebaseInitialized ? adminApp : null;
};
