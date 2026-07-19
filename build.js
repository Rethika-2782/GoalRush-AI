'use strict';
/**
 * GoalRush AI — Build Script
 * Bundles and optimizes frontend assets into the /dist folder.
 */

const fs = require('fs');
const path = require('path');

const DIST_DIR = path.join(__dirname, 'dist');

// Helper to copy file and strip comments/whitespace slightly
function copyAndOptimize(srcPath, destPath, type) {
  try {
    let content = fs.readFileSync(srcPath, 'utf8');

    if (type === 'css') {
      // Basic CSS minification (strip comments and consecutive whitespace)
      content = content
        .replace(/\/\*[\s\S]*?\*\//g, '') // Strip block comments
        .replace(/\s+/g, ' ') // Collapse multiple spaces
        .replace(/\s*([\{\}:;,])\s*/g, '$1') // Collapse spacing around punctuation
        .trim();
    } else if (type === 'js') {
      // Basic JS minification (strip comments but preserve block strings)
      content = content
        .replace(/\/\*\*[\s\S]*?\*\//g, '') // Strip JSDoc
        .replace(/\n\s*\/\/.*$/gm, '') // Strip single-line comments
        .trim();
    }

    fs.writeFileSync(destPath, content, 'utf8');
    console.log(`[Build] Optimized and copied: ${path.basename(srcPath)} -> dist/`);
  } catch (err) {
    console.error(`[Build] Error copying ${srcPath}:`, err.message);
    process.exit(1);
  }
}

function build() {
  console.log('[Build] Starting GoalRush AI production build...');

  // Clean existing dist
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    console.log('[Build] Cleaned old dist/ folder.');
  }

  // Create folder structures
  fs.mkdirSync(DIST_DIR);
  fs.mkdirSync(path.join(DIST_DIR, 'js'));
  fs.mkdirSync(path.join(DIST_DIR, 'css'));
  console.log('[Build] Created dist/ folders.');

  // Copy and optimize static files
  copyAndOptimize(path.join(__dirname, 'css', 'styles.css'), path.join(DIST_DIR, 'css', 'styles.css'), 'css');
  copyAndOptimize(path.join(__dirname, 'js', 'data.js'), path.join(DIST_DIR, 'js', 'data.js'), 'js');
  copyAndOptimize(path.join(__dirname, 'js', 'logic.js'), path.join(DIST_DIR, 'js', 'logic.js'), 'js');
  copyAndOptimize(path.join(__dirname, 'js', 'app.js'), path.join(DIST_DIR, 'js', 'app.js'), 'js');

  // Copy index.html directly
  const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), htmlContent, 'utf8');
  console.log('[Build] Copied index.html -> dist/index.html');

  console.log('✨ [Build] Production build completed successfully in /dist! ✨');
}

build();
