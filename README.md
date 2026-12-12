# Chandra Bhanu Gupta Law College

The application is a single Vite project rooted in `frontend/`. Its Vercel functions serve the existing Express routes and MongoDB models from the same deployment.

## Structure

```text
frontend/
├── api/       Vercel function entry points
├── server/    Express routes, controllers, models, middleware, and integrations
├── src/       React application
├── public/
├── scripts/
├── .env
└── vercel.json
```

## Local development

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/`. The Vite development middleware invokes the same handler exported by `api/index.ts`; pages and `/api/*` requests use one process, one port, and same-origin URLs. There is no separate API server or API port.

## Build, type checks, and tests

```bash
npm run build
npm run lint
npm test
```

`npm run lint` checks the React/Vite project and the server-side TypeScript project. The server-side test suite runs with `npm test`.

## Vercel

Set the Vercel project Root Directory to `frontend/`. Vercel builds the Vite output and deploys `api/index.ts` plus the API catch-all function. The Vercel rewrites preserve `/api/*` function routing and send other application routes to the SPA. The former root-level Render configuration and standalone server are not part of this deployment.

Configure production and preview variables from `frontend/.env.example` in Vercel's server-side environment settings. Do not upload `.env` or place private values in `VITE_` variables. Only the Firebase web-app configuration is intentionally public.

## Environment and integrations

`frontend/.env` is the one local environment file and is Git-ignored. `frontend/.env.example` documents each variable, its purpose, source, requirement, and exposure level. The frontend reads only `VITE_` variables; the serverless functions read private configuration from `process.env`.

MongoDB Atlas remains the existing database and schema. Mongoose connection promises are cached for warm serverless invocations; no data migration is performed.

Firebase Client uses the existing Firebase Web App configuration. Firebase Admin uses the project ID and server-side credentials/ambient credentials as available; the existing Firebase user accounts and token flow are unchanged. Simulation is off by default and is permitted only with explicit frontend and server opt-ins on localhost in development.

ImgBB uploads use `POST /api/upload/image` with multipart field `image`. The server validates supported image types and signatures, enforces the 3 MB limit, and uses the server-only `IMGBB_API_KEY`. The uploaded URL is returned for saving through the existing record CRUD operation; no image schema or collection is added.

### Environment variable and credential inventory

| Integration | Variables used by this source | Where to obtain / configure | Notes |
|---|---|---|---|
| MongoDB Atlas | `MONGODB_URI` | Atlas > Database > Connect > Drivers | Required server-side secret. Include the existing database name in the URI; there is no separate database-name variable. |
| Firebase Client | `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Existing Firebase project > Project settings > General > Web app | Public browser configuration only. No `VITE_FIREBASE_MEASUREMENT_ID` is read by the current app. |
| Firebase Admin | `FIREBASE_PROJECT_ID` | Same existing Firebase project settings | Required for ID-token verification. Current code does not read `FIREBASE_PRIVATE_KEY` or `FIREBASE_CLIENT_EMAIL`; do not add them to frontend variables. |
| ImgBB | `IMGBB_API_KEY` | Existing ImgBB account > API page | Required server-side secret for uploads. |
| SMTP / Nodemailer | `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `COLLEGE_EMAIL` | Email provider's SMTP settings | The implementation uses `SMTP_EMAIL` as both auth user and sender, and `SMTP_PASSWORD` for the password. It does not use `SMTP_USER`, `SMTP_PASS`, or `SMTP_FROM`. Port defaults to 587. |
| Google Sheets | `GOOGLE_APPLICATION_CREDENTIALS` (ambient ADC/file path) | Google Cloud Console > IAM & Admin > Service Accounts | The sheet ID and enabled flag are stored in the existing MongoDB Settings record. The current source uses Google Auth ADC; `GOOGLE_SCRIPT_WEBAPP_URL` is a legacy variable and is not read. A credential file must not be committed. |
| Vercel deployment hooks | `VERCEL_DEPLOY_HOOK_URL`, `VERCEL_DEPLOY_TIMEOUT_MS` | Vercel project > Settings > Git > Deploy Hooks | Hook URL is an optional server-side secret; timeout defaults to 10000 ms. |
| Other / legacy values | `APP_URL`, `FRONTEND_URL`, `CORS_ORIGIN`, `NODE_ENV`, `DISABLE_HMR`, `VISITOR_TIMEZONE`, `VISITOR_HASH_SECRET`, `JWT_SECRET`, `ENABLE_AUTH_SIMULATION`, `VITE_ENABLE_AUTH_SIMULATION` | Site origin / local runtime settings | `APP_URL` controls production CORS. Simulation remains disabled unless explicitly enabled in localhost development on both sides. |
| Unused legacy values | `SESSION_SECRET`, `GEMINI_API_KEY`, `GOOGLE_MAPS_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Their respective providers, if reintroduced | These names existed in the prior local environment but have no references in current source; they are not required for this app. Maps currently use static links/embeds and need no Maps API key. |

Set variables separately in Vercel Project Settings > Environment Variables for each environment where they are needed. Configure the `VITE_FIREBASE_*` public values in Production and Preview; keep all MongoDB, ImgBB, SMTP, Google service-account, and deploy-hook credentials server-side. Set `APP_URL` to the exact frontend origin in each deployment. Do not upload `.env` to Vercel or copy secrets into `VITE_` variables. Google Sheets additionally requires a spreadsheet ID and enable flag in the existing admin Settings record; the current local record has not enabled that integration.

## Migration verification notes

The existing route tree contains 81 API route declarations before the ImgBB endpoint; the catch-all handler mounts the same tree, with the upload endpoint added. Local verification has covered server startup, database-backed public reads, login form readiness, and unauthorized/invalid-token rejection. Destructive CRUD, successful admin sign-in, and live ImgBB/SMTP/Sheets operations require the respective account credentials and should be manually verified before production approval.
