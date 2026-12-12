import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

type ApiHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

function localServerlessApi(): Plugin {
  let handlerPromise: Promise<ApiHandler> | undefined;

  return {
    name: 'local-serverless-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const isApiRequest = /^\/api(?:\/|$)/.test(req.url || '');
        const isHealthRequest = /^\/health(?:\?|$)/.test(req.url || '');
        if (!isApiRequest && !isHealthRequest) {
          next();
          return;
        }

        handlerPromise ??= server
          .ssrLoadModule('/api/index.ts')
          .then((module) => module.default as ApiHandler);

        void handlerPromise
          .then((handler) => handler(req, res))
          .catch((error: unknown) => {
            handlerPromise = undefined;
            next(error);
          });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname);
  const env = loadEnv(mode, envDir, ['VITE_', 'DISABLE_HMR']);
  const disableHmr = env.DISABLE_HMR === 'true';

  return {
    envDir,
    plugins: [localServerlessApi(), react(), tailwindcss()],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: !disableHmr,

      // Disable file watching when DISABLE_HMR is true.
      watch: disableHmr ? null : {},
    },

    preview: {},
  };
});
