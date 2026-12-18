#!/usr/bin/env node
/**
 * Simple Static File Server
 * Serves static files for whykusanagi.xyz portfolio
 */

import http from 'http';
import { SECURITY_HEADERS } from '../worker/headers.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.join(__dirname, '..');

const PORT = process.env.STATIC_PORT || 8000;
// Loopback by default: 0.0.0.0 served the whole repo to anyone on the same network.
const HOST = process.env.HOST || '127.0.0.1';

// MIME types
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain'
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

/**
 * True when `candidate` is inside `root`.
 *
 * A bare startsWith() is not enough: without the trailing separator,
 * `<root>-secrets/x` passes the prefix test while living outside the root.
 */
export function isInsideRoot(candidate, root) {
  const resolved = path.resolve(candidate);
  const base = path.resolve(root);
  return resolved === base || resolved.startsWith(base + path.sep);
}

function serveError(code, res) {
  fs.readFile(path.join(ROOT_DIR, 'errors', `${code}.html`), (err, data) => {
    res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(err ? http.STATUS_CODES[code] : data);
  });
}

export function isPreviewFile(relativePath, separator = path.sep) {
  const relative = relativePath.split(separator).join('/');
  // Match only public preview files, including on case-insensitive volumes.
  return /^(?:index\.html$|README\.md$|(?:examples|errors|src|dist|docs)\/)/.test(relative) &&
    !relative.split('/').some(part => part.startsWith('.')) &&
    !/^docs\/(?:plans|planning|governance|specs|rfcs)(?:\/|$)/i.test(relative) &&
    !/^docs\/(?:capabilities|llm_providers|personality|routing|implementation_notes|implementation_validation)\.md$/i.test(relative) &&
    /\.(?:html|css|js|json|png|mp3|jpe?g|gif|svg|webm|mp4|webp|ico|txt|md)$/i.test(relative);
}

function serveFile(filePath, res) {
  const name = filePath.endsWith('/') || !filePath ? filePath + 'index.html' : filePath;
  const fullPath = path.resolve(ROOT_DIR, name);
  if (!isInsideRoot(fullPath, ROOT_DIR) || !isPreviewFile(path.relative(ROOT_DIR, fullPath))) {
    return serveError(404, res);
  }
  // A symlink under a public directory must not expose another file.
  fs.realpath(fullPath, (err, real) => {
    if (err || real !== fullPath) return serveError(404, res);
    fs.stat(real, (error, stats) => {
      if (error || !stats.isFile()) return serveError(404, res);
      serveFileContent(real, res);
    });
  });
}

function serveFileContent(filePath, res) {
  const mimeType = getMimeType(filePath);
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      serveError(500, res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': mimeType,
      // Dev server: never cache — stale example pages masked a fixed bug (2026-07-04)
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
  // Request targets and Host are untrusted, even in local previews.
  let filePath;
  try {
    filePath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (filePath.includes('\0')) throw new URIError();
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  // Serve the root landing page at / so relative navigation resolves from
  // the same location as its canonical navbar and live site.
  if (filePath === '/') {
    filePath = '/index.html';
  }

  // Remove leading slash
  filePath = filePath.substring(1);

  serveFile(filePath, res);
});

// Only listen when run directly, so the helpers above stay importable by tests.
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  server.listen(PORT, HOST, () => {
    console.log(`Static file server running on http://${HOST}:${server.address().port}`);
  });
}

