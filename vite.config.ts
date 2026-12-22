import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fetchKolWithApify } from './api/fetch-kol.js';

function localApiPlugin() {
  return {
    name: 'sekata-local-fetch-kol',
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (
            req: import('http').IncomingMessage,
            res: import('http').ServerResponse,
          ) => void,
        ) => void;
      };
    }) {
      server.middlewares.use('/api/fetch-kol', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', async () => {
          const env = loadEnv('development', process.cwd(), '');
          try {
            const body = JSON.parse(raw || '{}');
            const { status, payload } = await fetchKolWithApify(body, {
              ...process.env,
              ...env,
            });
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify(payload));
          } catch (err) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error:
                  err instanceof Error
                    ? err.message
                    : 'Gagal mengambil data live dari Apify.',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
