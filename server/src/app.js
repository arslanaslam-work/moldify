// Builds and configures the Express app (no listening here — see server.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/env.js';
import { UPLOAD_DIR } from './config/upload.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import { sanitizeBody } from './middleware/sanitize.middleware.js';

const app = express();

// Behind Render/Vercel proxies: lets rate limiting see the real client IP
app.set('trust proxy', 1);

// ---- Security & parsing ----
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        // React sets inline style attributes; storefront fonts come from Google Fonts
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
  })
);
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(sanitizeBody);

// ---- Logging (development only) ----
if (config.isDev) app.use(morgan('dev'));

// ---- Static files (local image uploads) ----
app.use('/uploads', express.static(UPLOAD_DIR));

// ---- API routes ----
app.use('/api', apiRoutes);
app.use('/api', notFound); // unknown /api routes are JSON 404s, never the web page

// ---- The React app (production: one service serves the site and the API) ----
// Built by `npm run build` in /client. Every non-API page returns index.html so
// React Router can handle URLs like /store/crumb-and-co/cart on refresh.
const CLIENT_DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (fs.existsSync(path.join(CLIENT_DIST, 'index.html'))) {
  app.use(
    express.static(CLIENT_DIST, {
      index: false,
      setHeaders: (res, file) => {
        // Vite file names contain a content hash, so they can be cached for a year
        if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => res.json({ message: 'Moldify API is running. See /api/health' }));
}

// ---- Errors (must be last) ----
app.use(notFound);
app.use(errorHandler);

export default app;
