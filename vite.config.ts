import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function safarApiMiddlewarePlugin(): Plugin {
  return {
    name: 'safar-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          next();
          return;
        }
        try {
          const mod = await server.ssrLoadModule('/server/apiRouter.ts');
          const handled = await mod.dispatchRailwayApi(req, res);
          if (!handled) next();
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Local API middleware failure',
            })
          );
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          next();
          return;
        }
        try {
          const { createServer: createViteServer } = await import('vite');
          // Lazy compile server router once in preview mode if needed
          const g = globalThis as { __safarPreviewDispatch?: (r: unknown, s: unknown) => Promise<boolean> };
          if (!g.__safarPreviewDispatch) {
            const loader = await createViteServer({
              server: { middlewareMode: true },
              appType: 'custom',
              optimizeDeps: { noDiscovery: true },
            });
            const mod = await loader.ssrLoadModule('/server/apiRouter.ts');
            g.__safarPreviewDispatch = mod.dispatchRailwayApi;
          }
          const handled = await g.__safarPreviewDispatch!(req, res);
          if (!handled) next();
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Preview API failure',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), safarApiMiddlewarePlugin()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  preview: {
    port: 4173,
    host: '127.0.0.1',
  },
});
