'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const requiredFiles = ['index.html', 'manifest.json', 'service-worker.js'];

for (const file of requiredFiles) {
  const fullPath = path.join(root, file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Required Pages file is missing or empty: ${file}`);
  }

  const stats = fs.statSync(fullPath);
  if (!stats.isFile() || stats.size === 0) {
    throw new Error(`Required Pages file is missing or empty: ${file}`);
  }
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!/<html\b/i.test(html)) {
  throw new Error('index.html does not contain an HTML root element.');
}

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
  throw new Error('manifest.json must define at least one app icon.');
}

for (const icon of manifest.icons) {
  const src = icon && icon.src;
  if (typeof src !== 'string' || src.startsWith('/') || src.split(/[\\/]/).includes('..')) {
    throw new Error(`Invalid relative icon path in manifest.json: ${src}`);
  }

  const iconPath = path.resolve(root, src);
  if (!iconPath.startsWith(`${root}${path.sep}`) || !fs.existsSync(iconPath)) {
    throw new Error(`Manifest icon is missing or empty: ${src}`);
  }

  const stats = fs.statSync(iconPath);
  if (!stats.isFile() || stats.size === 0) {
    throw new Error(`Manifest icon is missing or empty: ${src}`);
  }
}

console.log('Pages source files are valid.');
