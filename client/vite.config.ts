import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { readFile } from 'node:fs/promises';
import path from 'path';

const flexmotionAssetsDirectory = path.resolve(
  __dirname,
  '../FtcDashboard/src/main/assets/flexmotion',
);

export default defineConfig({
  base: '/dash/',
  plugins: [
    react(),
    svgr(),
    {
      name: 'serve-flexmotion-visualizer',
      configureServer(server) {
        server.middlewares.use('/flexmotion', async (req, res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            return next();
          }

          const relativePath =
            req.url?.split('?')[0].replace(/^\/+/, '') ?? '';
          if (
            !relativePath ||
            relativePath.includes('..') ||
            relativePath.includes('\\')
          ) {
            return next();
          }

          const contentType = {
            '.html': 'text/html; charset=utf-8',
            '.js': 'text/javascript; charset=utf-8',
            '.png': 'image/png',
          }[path.extname(relativePath)];
          if (!contentType) {
            return next();
          }

          try {
            const asset = await readFile(
              path.resolve(flexmotionAssetsDirectory, relativePath),
            );
            res.setHeader('Content-Type', contentType);
            if (req.method === 'HEAD') {
              return res.end();
            }
            res.end(asset);
          } catch (error) {
            next(error);
          }
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
