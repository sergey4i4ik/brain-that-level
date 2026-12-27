import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const REPLAYS = fileURLToPath(new URL('./src/replays/', import.meta.url));
const MAX_REPLAY = 1_000_000;

/** Dev server: /__replay/<level> gives a level's recording (GET) and saves one (POST), never over an old one. */
const replays: Plugin = {
  name: 'replays',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__replay', async (req, res) => {
      const end = (status: number, body?: string) => {
        res.statusCode = status;
        res.setHeader('Cache-Control', 'no-store');
        res.end(body);
      };
      const level = /^\/([a-z0-9-]+)$/.exec(req.url ?? '')?.[1];
      if (!level) return end(400);
      const file = `${REPLAYS}${level}.json`;
      // 204, not 404: the browser would log every new level as an error.
      if (req.method === 'GET') {
        const saved = await readFile(file, 'utf8').catch(() => undefined);
        return saved === undefined ? end(204) : end(200, saved);
      }
      if (req.method !== 'POST') return end(405);
      try {
        let body = '';
        for await (const part of req) {
          body += part;
          if (body.length > MAX_REPLAY) return end(413);
        }
        const { seed, steps, presses } = JSON.parse(body);
        if (!Number.isInteger(seed) || !Number.isInteger(steps) || !Array.isArray(presses)) return end(400);
        await mkdir(REPLAYS, { recursive: true });
        await writeFile(file, JSON.stringify({ seed, steps, presses }) + '\n', { flag: 'wx' });
        end(201);
      } catch (e) {
        end((e as NodeJS.ErrnoException).code === 'EEXIST' ? 409 : e instanceof SyntaxError ? 400 : 500);
      }
    });
  },
};

/** Only in the testers' build (npm run build:testers): search engines are asked to leave the site out. */
const hiddenFromSearch: Plugin = {
  name: 'hidden-from-search',
  apply: (_, { command, mode }) => command === 'build' && mode === 'testers',
  config: () => ({ build: { outDir: 'dist-testers' } }),
  transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' }],
};

export default defineConfig({
  // Relative paths: on itch.io the game lies in a subfolder.
  base: './',
  plugins: [replays, hiddenFromSearch],
  server: {
    host: true, // доступ с телефона по локальной сети
    // NO_RELOAD=1: страница не перезагружается сама при изменениях, только по F5.
    hmr: process.env.NO_RELOAD ? false : undefined,
  },
  build: {
    chunkSizeWarningLimit: 2000, // Phaser весит ~1.5 МБ, это нормально
  },
});
