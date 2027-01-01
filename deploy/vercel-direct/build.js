#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const repositoryRoot = path.resolve(__dirname, '../..');
const appRoot = path.join(repositoryRoot, 'app');
const deploymentRoot = path.join(__dirname, 'app');
const pageFiles = fs.readdirSync(appRoot)
  .filter((name) => name.endsWith('.html'))
  .sort();
const assetExtensions = new Set([
  '.css', '.gif', '.ico', '.jpeg', '.jpg', '.js', '.json', '.otf', '.png',
  '.svg', '.ttf', '.txt', '.webmanifest', '.webp', '.woff', '.woff2',
]);
const textAssetExtensions = new Set(['.css', '.js', '.json', '.svg', '.txt', '.webmanifest']);

function listFiles(root, current = root) {
  return fs.readdirSync(current, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) return listFiles(root, fullPath);
    if (!entry.isFile()) return [];
    return [path.relative(root, fullPath).split(path.sep).join('/')];
  });
}

const assetFiles = listFiles(appRoot)
  .filter((name) => assetExtensions.has(path.extname(name).toLowerCase()))
  .sort();
const assetFileSet = new Set(assetFiles);
const assetTypes = {
  css: 'text/css; charset=utf-8',
  gif: 'image/gif',
  ico: 'image/x-icon',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  otf: 'font/otf',
  png: 'image/png',
  svg: 'image/svg+xml',
  ttf: 'font/ttf',
  txt: 'text/plain; charset=utf-8',
  webmanifest: 'application/manifest+json; charset=utf-8',
  webp: 'image/webp',
  woff: 'font/woff',
  woff2: 'font/woff2',
};

function readAppFile(name) {
  return fs.readFileSync(path.join(appRoot, name), 'utf8');
}

function encodeAssetPath(name) {
  return name.split('/').map(encodeURIComponent).join('/');
}

function rewriteHtmlAssets(html) {
  return html.replace(/\b(src|href)=(['"])\/([^'"]+)\2/gi, (match, attribute, quote, reference) => {
    const [requestedPath, ...suffixParts] = reference.split(/(?=[?#])/);
    const assetPath = requestedPath.replace(/^\/+/, '');
    if (!assetFileSet.has(assetPath)) return match;
    const suffix = suffixParts.join('');
    const query = suffix.startsWith('?') ? `&${suffix.slice(1)}` : suffix;
    return `${attribute}=${quote}/api/serve?file=${encodeAssetPath(assetPath)}${query}${quote}`;
  });
}

function rewriteCssAssets(css, cssPath) {
  return css.replace(/url\(\s*(?:(['"])(.*?)\1|([^)]*?))\s*\)/gi, (match, quote, quotedUrl, unquotedUrl) => {
    const reference = (quotedUrl ?? unquotedUrl ?? '').trim();
    if (!reference || /^(?:data:|https?:|\/\/|#)/i.test(reference)) return match;
    const [requestedPath, ...suffixParts] = reference.split(/(?=[?#])/);
    const assetPath = requestedPath.startsWith('/')
      ? path.posix.normalize(requestedPath.slice(1))
      : path.posix.normalize(path.posix.join(path.posix.dirname(cssPath), requestedPath));
    if (assetPath === '..' || assetPath.startsWith('../') || path.posix.isAbsolute(assetPath)) {
      throw new Error(`CSS asset path escapes app/: ${cssPath} → ${reference}`);
    }
    if (!assetFileSet.has(assetPath)) {
      throw new Error(`CSS references an asset that is not in the direct-upload bundle: ${cssPath} → ${reference}`);
    }
    const suffix = suffixParts.join('');
    const query = suffix.startsWith('?') ? `&${suffix.slice(1)}` : suffix;
    return `url("/api/serve?file=${encodeAssetPath(assetPath)}${query}")`;
  });
}

function rewriteManifestAssets(source) {
  const manifest = JSON.parse(source);
  if (Array.isArray(manifest.icons)) {
    manifest.icons = manifest.icons.map((icon) => {
      if (!icon || typeof icon.src !== 'string' || !icon.src.startsWith('/')) return icon;
      const assetPath = icon.src.slice(1);
      if (!assetFileSet.has(assetPath)) return icon;
      return { ...icon, src: `/api/serve?file=${encodeAssetPath(assetPath)}` };
    });
  }
  return JSON.stringify(manifest, null, 2);
}

function prepareAsset(name) {
  const extension = path.extname(name).toLowerCase();
  if (!textAssetExtensions.has(extension)) {
    return { encoding: 'base64', data: fs.readFileSync(path.join(appRoot, name)).toString('base64') };
  }
  const source = readAppFile(name);
  return {
    encoding: 'utf8',
    data: extension === '.css'
      ? rewriteCssAssets(source, name)
      : extension === '.webmanifest'
        ? rewriteManifestAssets(source)
        : source,
  };
}

function makeDirectPage(name) {
  return rewriteHtmlAssets(readAppFile(name));
}

const bundledAssets = Object.fromEntries(assetFiles.map((file) => [file, prepareAsset(file)]));
const compressedBundle = zlib.brotliCompressSync(Buffer.from(JSON.stringify(bundledAssets)), {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
}).toString('base64');
const handler = `const{brotliDecompressSync}=require('node:zlib');const bundled=JSON.parse(brotliDecompressSync(Buffer.from('${compressedBundle}','base64')).toString('utf8'));const types=${JSON.stringify(assetTypes)};module.exports=(req,res)=>{if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end();const query=req.query||{};const file=Array.isArray(query.file)?query.file[0]:query.file;if(typeof file!=='string'||!Object.prototype.hasOwnProperty.call(bundled,file))return res.status(404).setHeader('Content-Type','text/plain; charset=utf-8').end('Not found');const ext=file.split('.').pop().toLowerCase();res.setHeader('Content-Type',types[ext]||'application/octet-stream');res.setHeader('Cache-Control','public, max-age=0, must-revalidate');const asset=bundled[file];const body=asset.encoding==='base64'?Buffer.from(asset.data,'base64'):asset.data;res.setHeader('X-Content-Type-Options','nosniff');return req.method==='HEAD'?res.status(200).end():res.status(200).send(body);};\n`;

fs.mkdirSync(path.join(deploymentRoot, 'api'), { recursive: true });
fs.writeFileSync(path.join(deploymentRoot, 'api', 'serve.js'), handler);
fs.writeFileSync(path.join(deploymentRoot, 'vercel.json'), readAppFile('vercel.json'));
for (const page of pageFiles) {
  fs.writeFileSync(path.join(deploymentRoot, page), makeDirectPage(page));
}

console.log(`Built direct-upload package with ${pageFiles.length} pages and ${assetFiles.length} Brotli assets.`);
console.log(`Handler: ${path.relative(repositoryRoot, path.join(deploymentRoot, 'api', 'serve.js'))} (${Buffer.byteLength(handler)} bytes)`);
