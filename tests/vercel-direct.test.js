const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const repositoryRoot = path.resolve(__dirname, '..');
const appRoot = path.join(repositoryRoot, 'app');
const directRoot = path.join(repositoryRoot, 'deploy/vercel-direct/app');
const serveAssets = require('../deploy/vercel-direct/app/api/serve.js');
const assetExtensions = new Set([
  '.css', '.gif', '.ico', '.jpeg', '.jpg', '.js', '.json', '.otf', '.png',
  '.svg', '.ttf', '.txt', '.webmanifest', '.webp', '.woff', '.woff2',
]);

function listFiles(root, current = root) {
  return fs.readdirSync(current, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) return listFiles(root, fullPath);
    if (!entry.isFile()) return [];
    return [path.relative(root, fullPath).split(path.sep).join('/')];
  });
}

function expectedDirectAsset(file) {
  const source = fs.readFileSync(path.join(appRoot, file));
  if (file !== 'site.webmanifest') return source;
  const manifest = JSON.parse(source.toString('utf8'));
  manifest.icons = manifest.icons.map((icon) => {
    if (typeof icon.src !== 'string' || !icon.src.startsWith('/')) return icon;
    return { ...icon, src: `/api/serve?file=${icon.src.slice(1)}` };
  });
  return Buffer.from(JSON.stringify(manifest, null, 2));
}

function requestAsset(method, file) {
  const response = {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    end(body) {
      if (body !== undefined) this.body = body;
      return this;
    },
  };
  serveAssets({ method, query: { file } }, response);
  return response;
}

test('direct-upload package includes the same short-share route rewrites as the standard app', () => {
  const sourceRoutes = JSON.parse(fs.readFileSync(path.join(appRoot, 'vercel.json'), 'utf8'));
  const directRoutes = JSON.parse(fs.readFileSync(path.join(directRoot, 'vercel.json'), 'utf8'));
  assert.deepEqual(directRoutes, sourceRoutes);
  assert.deepEqual(directRoutes.rewrites, [
    { source: '/a/:shareId', destination: '/share.html' },
    { source: '/c/:shareId', destination: '/share.html' },
    { source: '/s/:shareToken', destination: '/share.html' },
  ]);
});

test('direct-upload package includes every source HTML route and rewrites its local assets', () => {
  const pageFiles = fs.readdirSync(appRoot).filter((name) => name.endsWith('.html')).sort();
  const assetFiles = new Set(listFiles(appRoot)
    .filter((name) => assetExtensions.has(path.extname(name).toLowerCase())));
  assert.ok(pageFiles.length >= 5, 'expected the main, progress, friends, connect, and share routes');

  for (const page of pageFiles) {
    const source = fs.readFileSync(path.join(appRoot, page), 'utf8');
    const directPath = path.join(directRoot, page);
    assert.ok(fs.existsSync(directPath), `missing direct-upload route ${page}`);
    const direct = fs.readFileSync(directPath, 'utf8');
    const refs = [...source.matchAll(/\b(src|href)=(['"])\/([^'"?#]+)(?:\?[^'"]*)?\2/gi)];
    for (const [, attribute, quote, reference] of refs) {
      if (!assetFiles.has(reference)) continue;
      const rewritten = `${attribute}=${quote}/api/serve?file=${reference}${quote}`;
      assert.ok(direct.includes(rewritten), `${page} does not route ${reference} through the asset handler`);
      const result = requestAsset('GET', reference);
      assert.equal(result.statusCode, 200, `asset handler cannot serve ${reference}`);
      assert.deepEqual(Buffer.from(result.body), expectedDirectAsset(reference), `stale bundled asset ${reference}`);
      if (reference === 'site.webmanifest') {
        assert.equal(result.headers['content-type'], 'application/manifest+json; charset=utf-8');
      }
    }
  }
});

test('direct-upload asset handler serves all allowlisted source assets and rejects unknown files', () => {
  const assetFiles = listFiles(appRoot)
    .filter((name) => assetExtensions.has(path.extname(name).toLowerCase()));
  assert.ok(assetFiles.length > 20, 'expected the current app JavaScript, styles, and icon assets');
  for (const file of assetFiles) {
    const response = requestAsset('GET', file);
    assert.equal(response.statusCode, 200, `asset handler omitted ${file}`);
    assert.deepEqual(Buffer.from(response.body), expectedDirectAsset(file), `stale bundled asset ${file}`);
  }
  assert.equal(requestAsset('GET', 'missing.js').statusCode, 404);
  assert.equal(requestAsset('POST', 'app.js').statusCode, 405);
  assert.equal(requestAsset('HEAD', 'app.js').statusCode, 200);
  assert.equal(requestAsset('GET', '../app.js').statusCode, 404);
});
