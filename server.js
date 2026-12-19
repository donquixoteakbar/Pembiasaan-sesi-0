const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

// Prevent serving server/config files directly
const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/.env',
  '/.env.example'
]);

app.use((req, res, next) => {
  const reqPath = decodeURIComponent(req.path || '/').toLowerCase();
  if (BLOCKED_FILES.has(reqPath) || reqPath.startsWith('/.github/') || reqPath.startsWith('/.git/')) {
    return res.status(404).send('Not Found');
  }
  next();
});

// Serve static assets from repository root
app.use(express.static(ROOT_DIR, {
  dotfiles: 'ignore',
  extensions: ['html'],
  index: 'index.html',
  setHeaders: (res, filePath) => {
    const base = path.basename(filePath).toLowerCase();
    if (base === 'sw.js' || base.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// Fallback to index.html for unknown routes
app.use((req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Jurnal Hafalan Al-Qur'an Pro running at http://${HOST}:${PORT}`);
});
