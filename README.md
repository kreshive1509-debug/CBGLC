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

Set the Vercel project Root Directory to `frontend/`. Vercel builds the Vite output and deploys `api/index.ts`, `api/[...path].ts`, and the health function. These entry points import the shared cached Express handler from `server/handler.ts`; they do not import one another. The Vercel rewrites route `/api` and `/health` to their functions, keep `/api/*` out of the SPA fallback, and send other application routes to `index.html`. The former root-level Render configuration and standalone server are not part of this deployment.

Configure production and preview variables from `frontend/.env.example` in Vercel's server-side environment settings. Do not upload `.env` or place private values in `VITE_` variables. Only the Firebase web-app configuration is intentionally public.

## Environment and integrations

`frontend/.env` is the one local environment file and is Git-ignored. `frontend/.env.example` lists the application variables needed for local setup. The frontend exposes only the Firebase `VITE_` configuration and the development-only auth simulation flag; server-side secrets must never use a `VITE_` prefix.

MongoDB Atlas remains the existing database and schema. Mongoose connection promises are cached for warm serverless invocations; no data migration is performed.

Firebase Client uses the existing Firebase Web App configuration. Firebase Admin uses the project ID and server-side credentials/ambient credentials as available; the existing Firebase user accounts and token flow are unchanged. Simulation is off by default and is permitted only with explicit frontend and server opt-ins on localhost in development.

ImgBB uploads use `POST /api/upload/image` with multipart field `image`. The server validates supported image types and signatures, enforces the 3 MB limit, and uses the server-only `IMGBB_API_KEY`. The uploaded URL is returned for saving through the existing record CRUD operation; no image schema or collection is added.

### Environment variable and credential inventory

| Variables | Code reference | Purpose and production recommendation |
|---|---|---|
| `MONGODB_URI` | `frontend/server/config/db.ts` | **Required.** Server-only URI for the existing MongoDB database. |
| `FIREBASE_PROJECT_ID` | `frontend/server/config/firebase.ts`; `frontend/server/middlewares/authMiddleware.ts` | **Required** for Firebase Admin initialization and ID-token verification. |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | `frontend/src/context/AdminAuthContext.tsx` | **Required** public Firebase Web App configuration for browser sign-in. These values are bundled into the frontend; do not put private credentials here. |
| `IMGBB_API_KEY` | `frontend/server/utils/imageUpload.ts` | Optional integration; required to upload images. Server-side secret only. |
| `SMTP_HOST`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `COLLEGE_EMAIL` | `frontend/server/controllers/contactController.ts`; `frontend/server/controllers/admission.controller.ts` | Optional email integration; all four are needed to send notifications. Keep credentials server-side. |
| `SMTP_PORT` | Same SMTP controllers | Optional; defaults to `587`. |
| `APP_URL` | `frontend/server/server.ts` | Set to the deployed frontend origin when it is not already covered by the built-in CORS origins. |
| `FRONTEND_URL`, `CORS_ORIGIN` | `frontend/server/server.ts` | Optional additional allowed CORS origins; `CORS_ORIGIN` accepts comma-separated origins. |
| `NODE_ENV` | `frontend/server/server.ts`; `frontend/server/middlewares/authMiddleware.ts` | Vercel supplies deployment mode. Use `development` locally; do not override Vercel's production value. |
| `DISABLE_HMR` | `frontend/vite.config.ts` | Optional local Vite setting; development only. |
| `ENABLE_AUTH_SIMULATION`, `VITE_ENABLE_AUTH_SIMULATION` | `frontend/server/middlewares/authMiddleware.ts`; `frontend/src/context/AdminAuthContext.tsx` | Development-only opt-ins. Keep unset/false in production; simulation is also restricted to localhost. |
| `GOOGLE_APPLICATION_CREDENTIALS` | Google Auth Application Default Credentials resolution used by `frontend/server/utils/googleSheets.ts` | Optional for Google Sheets when enabled in MongoDB Settings. It must identify credentials accessible to the runtime; a local file path alone is not a portable Vercel credential setup. Never commit a service-account JSON file. |
| `VERCEL_DEPLOY_HOOK_URL` | `frontend/server/utils/vercelDeployment.ts`; called by content/settings mutation controllers | Optional server-side hook secret. Set it only if those mutations should trigger a Vercel deployment; without it, data saves continue but no deployment is triggered. |
| `VERCEL_DEPLOY_TIMEOUT_MS` | Same deployment utility | Optional hook timeout; defaults to `10000` ms and matters only when a hook URL is configured. |
| `VISITOR_TIMEZONE` | `frontend/server/utils/visitor.ts` | Optional visitor-metric timezone; defaults to `Asia/Kolkata`. |
| `VISITOR_HASH_SECRET` | Same visitor utility | Optional in code, but set explicitly in production for stable, private visitor hashes. |
| `JWT_SECRET` | Same visitor utility | Optional legacy fallback for `VISITOR_HASH_SECRET`; this application does not currently use it for JWT signing. Prefer `VISITOR_HASH_SECRET`. |
| `VERCEL` | `frontend/server/utils/rateLimitKey.ts` | Vercel platform-provided flag used to select the forwarded-client-IP fallback. Do not configure manually. |
| Vite `MODE`, `DEV`, `PROD` | `frontend/src/context/AdminAuthContext.tsx`; `frontend/src/utils/http.ts` | Vite-provided build/runtime metadata, not user-configured environment variables. |

`frontend/.env.example` intentionally omits unused names. The prior local environment also contained `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, `GOOGLE_SCRIPT_WEBAPP_URL`, `SESSION_SECRET`, `GEMINI_API_KEY`, `GOOGLE_MAPS_API_KEY`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`; none is read by current application source. Remove these from deployment settings only after confirming no external tooling depends on them. `FIREBASE_PRIVATE_KEY` and `FIREBASE_CLIENT_EMAIL` are also not read by this source.

Set variables separately in Vercel Project Settings > Environment Variables for the environments where they are needed. Set `APP_URL` to the exact frontend origin when required, configure public Firebase values for Production and Preview, and keep MongoDB, ImgBB, SMTP, Google credentials, and deployment-hook values server-side. Do not upload `.env` to Vercel or copy secrets into `VITE_` variables. Google Sheets additionally requires a spreadsheet ID and enable flag in the existing MongoDB Settings record.

No scheduled-task implementation or Vercel `crons` configuration was found, so there is currently no task requiring migration to Vercel Cron Jobs. The Vercel configuration contains function duration and rewrite settings only.

## Migration verification notes

The existing route tree contains 81 API route declarations before the ImgBB endpoint; the catch-all handler mounts the same tree, with the upload endpoint added. Local verification has covered server startup, database-backed public reads, login form readiness, and unauthorized/invalid-token rejection. Destructive CRUD, successful admin sign-in, and live ImgBB/SMTP/Sheets operations require the respective account credentials and should be manually verified before production approval.
