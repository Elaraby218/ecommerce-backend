// Try multiple possible paths for the compiled vercel module
let bootstrap;
try {
  // Path 1: Standard local build structure
  const mod = require('../dist/src/vercel');
  bootstrap = mod && mod.default ? mod.default : mod;
} catch (e1) {
  try {
    // Path 2: Alternative build structure
    const mod = require('../dist/vercel');
    bootstrap = mod && mod.default ? mod.default : mod;
  } catch (e2) {
    try {
      // Path 3: Direct src path (for some build configs)
      const mod = require('./vercel');
      bootstrap = mod && mod.default ? mod.default : mod;
    } catch (e3) {
      console.error('Failed to load vercel module. Tried paths:', [
        '../dist/src/vercel',
        '../dist/vercel', 
        './vercel'
      ]);
      console.error('Errors:', { e1: e1.message, e2: e2.message, e3: e3.message });
      throw new Error('Cannot find compiled vercel module');
    }
  }
}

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
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ 
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'production' ? 'Server initialization failed' : err.message
    }));
  }
};
