const mod = require('../dist/vercel');
const bootstrap = mod && mod.default ? mod.default : mod;

module.exports = async function (req, res) {
  // Short-circuit favicon requests to avoid bootstrapping the app for static asset
  if (req.url === '/favicon.ico' || req.url === '/favicon.png') {
    res.statusCode = 204;
    return res.end();
  }

  try {
    const handler = await bootstrap();
    return handler(req, res);
  } catch (err) {
    console.error('Serverless bootstrap error:', err && err.stack ? err.stack : err);
    res.statusCode = 500;
    res.end('Internal Server Error');
  }
};
