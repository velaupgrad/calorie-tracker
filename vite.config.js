import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'nutrilens-data.json');

function localDataSyncPlugin() {
  return {
    name: 'nutrilens-local-data-sync',
    configureServer(server) {
      server.middlewares.use('/api/data', (req, res, next) => {
        if (req.method === 'GET') {
          try {
            if (!fs.existsSync(DATA_FILE)) {
              res.statusCode = 404;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false }));
              return;
            }
            const raw = fs.readFileSync(DATA_FILE, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(raw);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: err.message }));
          }
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body || '{}');
              const safeEntries = Array.isArray(parsed.entries)
                ? parsed.entries.map(({ thumbnail, ...rest }) => rest)
                : [];
              const safeSettings = parsed.settings
                ? {
                    calorieGoal: parsed.settings.calorieGoal ?? 2000,
                    proteinGoal: parsed.settings.proteinGoal ?? 150,
                    carbsGoal: parsed.settings.carbsGoal ?? 200,
                    fatGoal: parsed.settings.fatGoal ?? 67,
                  }
                : { calorieGoal: 2000, proteinGoal: 150, carbsGoal: 200, fatGoal: 67 };

              fs.mkdirSync(DATA_DIR, { recursive: true });
              fs.writeFileSync(
                DATA_FILE,
                JSON.stringify(
                  {
                    updatedAt: new Date().toISOString(),
                    settings: safeSettings,
                    entries: safeEntries,
                  },
                  null,
                  2
                ),
                'utf-8'
              );
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true, count: safeEntries.length }));
            } catch (err) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: err.message }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localDataSyncPlugin()],
});
