/**
 * Servidor local para Dra. Yuleisi Zambrano - Odonto Oral
 * Uso: node server.js
 * Luego abre: http://localhost:3000
 */
const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = __dirname;

const MIME = {
  '.html' : 'text/html; charset=utf-8',
  '.css'  : 'text/css',
  '.js'   : 'application/javascript',
  '.json' : 'application/json',
  '.png'  : 'image/png',
  '.jpg'  : 'image/jpeg',
  '.jpeg' : 'image/jpeg',
  '.webp' : 'image/webp',
  '.svg'  : 'image/svg+xml',
  '.ico'  : 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff' : 'font/woff',
  '.ttf'  : 'font/ttf',
  '.txt'  : 'text/plain',
};

const server = http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') url = '/index.html';
  // Si termina en / buscar index.html dentro
  if (url.endsWith('/')) url += 'index.html';

  const file = path.join(ROOT, url);

  // Seguridad: no salir del ROOT
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      // Intentar con .html
      fs.readFile(file + '.html', (err2, data2) => {
        if (err2) { res.writeHead(404); res.end('404 – No encontrado: ' + url); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control':'no-cache' });
        res.end(data2);
      });
      return;
    }
    const ext  = path.extname(file).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type'  : mime,
      'Cache-Control' : 'no-cache',
      'Access-Control-Allow-Origin' : '*',
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║   🦷  ODONTO ORAL – Servidor local   ║');
  console.log('╠══════════════════════════════════════╣');
  console.log(`║  Sitio web  → http://localhost:${PORT}   ║`);
  console.log(`║  Agenda PWA → http://localhost:${PORT}/agenda/ ║`);
  console.log('╠══════════════════════════════════════╣');
  console.log('║  Ctrl+C para detener el servidor     ║');
  console.log('╚══════════════════════════════════════╝\n');
});
