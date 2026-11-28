const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const app = path.join(__dirname, '..', 'app');
const port = Number(process.env.SANTAS_PREVIEW_PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2',
};

http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const file = pathname === '/' || pathname === '/index.html' ? '/Santas-List-illustrated.html' : pathname;
  if (!/^\/(?:[a-z][a-z0-9-]*\/)*[a-z0-9][a-z0-9.-]*$/i.test(file) || !types[path.extname(file)]) {
    response.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(app, file), (error, contents) => {
    if (error) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-store' }).end(contents);
  });
}).listen(port, '127.0.0.1', () => process.stdout.write(`Santa’s List at http://127.0.0.1:${port}/\n`));
