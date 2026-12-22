#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const repositoryRoot = path.resolve(__dirname, '../..');
const appRoot = path.join(repositoryRoot, 'app');
const deploymentRoot = path.join(__dirname, 'app');
const assetFiles = [
  'styles.css',
  'readability-responsive.css',
  'account.css',
  'brand-accent.css',
  'i18n.js',
  'account-copy.js',
  'supabase-config.js',
  'event-links.js',
  'backend.js',
  'app.js',
  'time-zones.js',
  'progress.js',
  'icon.svg',
];

function readAppFile(name) {
  return fs.readFileSync(path.join(appRoot, name), 'utf8');
}

function makeDirectPage(name) {
  let html = readAppFile(name);
  for (const file of assetFiles) {
    html = html
      .replaceAll(`href="/${file}"`, `href="/api/serve?file=${file}"`)
      .replaceAll(`src="/${file}"`, `src="/api/serve?file=${file}"`);
  }
  return html;
}

const bundledAssets = {
  'index.html': readAppFile('index.html'),
  'progress.html': readAppFile('progress.html'),
};
for (const file of assetFiles) bundledAssets[file] = readAppFile(file);

const compressedBundle = zlib.brotliCompressSync(Buffer.from(JSON.stringify(bundledAssets)), {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
}).toString('base64');
const handler = `const{brotliDecompressSync}=require('node:zlib');const bundled=JSON.parse(brotliDecompressSync(Buffer.from('${compressedBundle}','base64')).toString('utf8'));const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml; charset=utf-8'};module.exports=(req,res)=>{if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end();const query=req.query||{};const file=Array.isArray(query.file)?query.file[0]:query.file;if(typeof file!=='string'||!Object.prototype.hasOwnProperty.call(bundled,file))return res.status(404).setHeader('Content-Type','text/plain; charset=utf-8').end('Not found');const ext=file.split('.').pop();res.setHeader('Content-Type',types[ext]||'application/octet-stream');res.setHeader('Cache-Control','public, max-age=0, must-revalidate');res.setHeader('X-Content-Type-Options','nosniff');return req.method==='HEAD'?res.status(200).end():res.status(200).send(bundled[file]);};\n`;

fs.mkdirSync(path.join(deploymentRoot, 'api'), { recursive: true });
fs.writeFileSync(path.join(deploymentRoot, 'api', 'serve.js'), handler);
fs.writeFileSync(path.join(deploymentRoot, 'index.html'), makeDirectPage('index.html'));
fs.writeFileSync(path.join(deploymentRoot, 'progress.html'), makeDirectPage('progress.html'));

console.log(`Built direct-upload package with ${Object.keys(bundledAssets).length} Brotli assets.`);
console.log(`Handler: ${path.relative(repositoryRoot, path.join(deploymentRoot, 'api', 'serve.js'))} (${Buffer.byteLength(handler)} bytes)`);
