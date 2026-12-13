// Serves the built site and forwards /api/* to the FastAPI backend.
// API_URL is read at startup, so changing it on App Service needs a restart, not a rebuild.
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

const port = process.env.PORT || 8080;
const apiUrl = process.env.API_URL?.trim();
const app = express();
app.disable('x-powered-by');

if (apiUrl) {
  // Mounting on /api strips that prefix: /api/auth/token reaches FastAPI as /auth/token.
  app.use('/api', createProxyMiddleware({
    target: apiUrl,
    changeOrigin: true,
    proxyTimeout: 60_000,
    on: {
      error(error, req, res) {
        console.error('Backend request failed:', error.message);
        if (res.headersSent) return res.destroy();
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ detail: 'The backend is unavailable. Try again shortly.' }));
      },
    },
  }));
} else {
  console.error('API_URL is not set, so tasks will not work. Set it to the address of the FastAPI backend.');
  app.use('/api', (req, res) => res.status(503).json({ detail: 'The backend address is not configured.' }));
}

const dist = fileURLToPath(new URL('./dist', import.meta.url));
app.use(express.static(dist));
// The account pages are part of the same site. Keep in step with src/router.js.
app.get(['/login', '/signup'], (req, res) => res.sendFile('index.html', { root: dist }));

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Listening on port ${port}`);
});
