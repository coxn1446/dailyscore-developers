const http = require('http');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT || 4173);
const root = __dirname;
const indexHtml = path.join(root, 'index.html');
const favicon = path.join(root, 'favicon-32x32.png');

const send = (res, status, body, type) => {
  res.writeHead(status, {
    'content-type': type,
    'cache-control': 'no-store',
  });
  res.end(body);
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${port}`);
  if (url.pathname === '/favicon-32x32.png') {
    send(res, 200, fs.readFileSync(favicon), 'image/png');
    return;
  }
  if (url.pathname === '/' || url.pathname === '/oauth/callback') {
    send(res, 200, fs.readFileSync(indexHtml), 'text/html; charset=utf-8');
    return;
  }
  send(res, 404, 'Not found', 'text/plain; charset=utf-8');
});

server.listen(port, () => {
  console.log(`Partner test site listening on http://localhost:${port}`);
});
