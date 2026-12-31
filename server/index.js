const path = require('path');
const express = require('express');

const app = express();
const port = Number(process.env.PORT || 8081);
const apiTarget = process.env.DAILY_SCORE_API_URL || 'https://thedailyscore.site';
const buildDir = path.join(__dirname, '..', 'build');

app.set('trust proxy', 1);

const proxyRequest = async (req, res) => {
  const target = new URL(req.originalUrl, apiTarget);
  const headers = { ...req.headers, host: target.host };
  const forwardedHost = req.headers['x-forwarded-host'] || req.headers.host;
  if (forwardedHost) headers['x-forwarded-host'] = forwardedHost;
  headers['x-forwarded-proto'] = req.headers['x-forwarded-proto'] || req.protocol;
  const forwardedPort = String(forwardedHost || '').includes(':')
    ? String(forwardedHost).split(':').pop()
    : (req.protocol === 'https' ? '443' : '80');
  headers['x-forwarded-port'] = req.headers['x-forwarded-port'] || forwardedPort;
  delete headers['content-length'];

  const init = { method: req.method, headers, redirect: 'manual' };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    init.body = Buffer.concat(chunks);
  }

  const upstream = await fetch(target, init);
  res.status(upstream.status);
  upstream.headers.forEach((value, key) => {
    if (key === 'transfer-encoding') return;
    res.setHeader(key, value);
  });
  const body = Buffer.from(await upstream.arrayBuffer());
  res.send(body);
};

app.use('/api', (req, res, next) => {
  proxyRequest(req, res).catch(next);
});
app.use('/uploads', (req, res, next) => {
  proxyRequest(req, res).catch(next);
});
app.use(express.static(buildDir));
app.get('/*path', (_req, res) => {
  res.sendFile(path.join(buildDir, 'index.html'));
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Developers site listening on ${port}`);
  });
}

module.exports = app;
