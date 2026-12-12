import { getApps, initializeApp, type App } from 'firebase-admin/app';

let adminApp: App | null = null;

export const initFirebase = () => {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();

  if (!projectId) {
    console.warn('FIREBASE_PROJECT_ID is not set. Firebase token verification is unavailable.');
    return false;
  }

  try {
    const existingApps = getApps();
    const projectApp = existingApps.find((app) => app.options.projectId === projectId);

    if (projectApp) {
      adminApp = projectApp;
      return true;
    }

    if (existingApps.length > 0) {
      console.error('Firebase Admin is already initialized for a different project.');
      return false;
    }

    adminApp = initializeApp({ projectId });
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
  if (adminApp) return adminApp;
  return initFirebase() ? adminApp : null;
};
