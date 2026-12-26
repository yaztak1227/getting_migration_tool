const fs = require('fs');
const path = require('path');

const { proxyMigration, jsonError, githubTagFeed } = require(
  fs.existsSync(path.join(__dirname, 'migration-proxy.cjs')) ? './migration-proxy.cjs' : '../migration-proxy.cjs'
);

const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

exports.handler = async (event) => {
  const method = String(event?.requestContext?.http?.method || event?.httpMethod || 'GET').toUpperCase();
  const rawPath = decodeURIComponent(event?.rawPath || event?.path || '/');

  if (rawPath === '/api/versions' && method === 'GET') {
    return githubTagFeed();
  }

  if (rawPath === '/api/migration' && method === 'POST') {
    return handleMigrationProxy(event);
  }

  if (method !== 'GET' && method !== 'HEAD') {
    return textResponse(405, 'Method Not Allowed');
  }

  return serveStaticFile(rawPath, method === 'HEAD');
};

const SITE_DIR = resolveSiteDirectory();

function handleMigrationProxy(event) {
  try {
    return proxyMigration(parseJsonBody(event), process.env.REMOTE_API_URL || undefined);
  } catch {
    return jsonError(400, 'Invalid request body');
  }
}

function serveStaticFile(rawPath, headOnly) {
  const safePath = resolveStaticPath(rawPath);
  const resolvedPath = path.resolve(SITE_DIR, `.${safePath}`);

  if (!resolvedPath.startsWith(SITE_DIR)) {
    return textResponse(403, 'Forbidden');
  }

  try {
    const data = fs.readFileSync(resolvedPath);
    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';
    const isBinary = !contentType.startsWith('text/') && !contentType.includes('javascript') && !contentType.includes('json') && !contentType.includes('svg');

    return {
      statusCode: 200,
      headers: {
        'content-type': contentType,
        'cache-control': ext === '.html' ? 'no-store' : 'public, max-age=300',
      },
      isBase64Encoded: isBinary,
      body: headOnly ? '' : isBinary ? data.toString('base64') : data.toString('utf8'),
    };
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return textResponse(404, 'Not Found');
    }
    return textResponse(500, 'Internal Server Error');
  }
}

function resolveStaticPath(rawPath) {
  if (rawPath === '/' || rawPath === '/ranking' || (rawPath.startsWith('/ranking/') && !path.extname(rawPath))) {
    return '/index.html';
  }

  if (rawPath.startsWith('/ranking/')) {
    const parts = rawPath.split('/').filter(Boolean);
    const assetStart = parts.findIndex((part) =>
      ['app.js', 'heatmap.js', 'kingdom-blocks.js', 'styles.css', 'locales', 'assets'].includes(part)
    );

    if (assetStart >= 0) {
      return `/${parts.slice(assetStart).join('/')}`;
    }

    return '/index.html';
  }

  return rawPath;
}

function resolveSiteDirectory() {
  const candidates = [
    path.join(__dirname, 'site'),
    path.resolve(__dirname, '..'),
    path.resolve(__dirname, '../..'),
    path.resolve(__dirname, '../../..'),
  ];

  return (
    candidates.find((candidate) => fs.existsSync(path.join(candidate, 'index.html'))) ||
    path.join(__dirname, 'site')
  );
}

function parseJsonBody(event) {
  const rawBody = event && typeof event.body === 'string' ? event.body : '';

  if (!rawBody) {
    return {};
  }

  const decoded = event.isBase64Encoded ? Buffer.from(rawBody, 'base64').toString('utf8') : rawBody;
  try {
    return JSON.parse(decoded);
  } catch (error) {
    throw new Error('Invalid JSON body');
  }
}

function textResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
    body,
  };
}
