#!/usr/bin/env node
/**
 * CZ Tuning — Netlify Build Script
 * Generates /content/products/_index.json and /content/services/_index.json
 * so the frontend can enumerate CMS-managed files without a server.
 */

const fs = require('fs');
const path = require('path');

function buildIndex(dir, outputFile) {
  const fullDir = path.join(__dirname, dir);
  if (!fs.existsSync(fullDir)) {
    fs.mkdirSync(fullDir, { recursive: true });
    fs.writeFileSync(path.join(fullDir, '_index.json'), '[]');
    return;
  }
  const files = fs.readdirSync(fullDir)
    .filter(f => f.endsWith('.json') && !f.startsWith('_'));
  fs.writeFileSync(path.join(fullDir, '_index.json'), JSON.stringify(files, null, 2));
  console.log(`✓ ${dir} index: ${files.length} files`);
}

buildIndex('content/products', 'content/products/_index.json');
buildIndex('content/services', 'content/services/_index.json');

console.log('✓ Build complete');
