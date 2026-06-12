#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const BANNED_PATTERNS = [
  /from\s+['"]globe\.gl['"]/,
  /import\s*\(\s*['"]globe\.gl['"]\s*\)/,
  /GlobeGL\s*\(\s*\)\s*\(/,
  /Globe\s*\(\s*\)\s*\(/,
  /removeChild\s*\(/,
  /appendChild\s*\(/,
  /innerHTML\s*=\s*['"`]/,
];

const BANNED_NAMES = ['removeChild', 'appendChild', 'innerHTML'];

const EXCLUDED_DIRS = [
  'node_modules',
  '.next',
  'out',
  '.git',
  'dist',
  'build',
  '.vercel',
];

let foundBanned = false;

function checkFile(filePath) {
  if (!filePath.match(/\.(ts|tsx|js|jsx|mjs)$/)) {
    return;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');

    // Check for banned patterns
    BANNED_PATTERNS.forEach((pattern, idx) => {
      if (pattern.test(content)) {
        const lines = content.split('\n');
        lines.forEach((line, lineNum) => {
          if (pattern.test(line)) {
            console.error(
              `❌ BANNED PATTERN in ${path.relative(projectRoot, filePath)}:${lineNum + 1}`
            );
            console.error(`   Pattern: ${pattern}`);
            console.error(`   Line: ${line.trim()}`);
            foundBanned = true;
          }
        });
      }
    });
  } catch (err) {
    // Skip binary files
  }
}

function walkDir(dir) {
  if (EXCLUDED_DIRS.some((exclude) => dir.includes(exclude))) {
    return;
  }

  try {
    const files = fs.readdirSync(dir);
    files.forEach((file) => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        walkDir(filePath);
      } else {
        checkFile(filePath);
      }
    });
  } catch (err) {
    // Skip permission errors
  }
}

console.log('🔍 Checking for banned globe.gl runtime patterns...\n');
walkDir(projectRoot);

if (foundBanned) {
  console.error(
    '\n❌ BANNED GLOBE RUNTIME PATTERN FOUND: imperative globe.gl / DOM lifecycle usage is not allowed.'
  );
  console.error('   Use react-globe.gl as a React component instead.');
  console.error('   See GLOBE_RUNTIME_RULES.md for details.\n');
  process.exit(1);
} else {
  console.log('✅ No banned patterns detected.\n');
  console.log('Allowed usage:');
  console.log('  ✓ import "react-globe.gl"');
  console.log('  ✓ Use <Globe ref={ref} ... /> as React component');
  console.log('  ✓ Safe ref methods: pointOfView(), controls()\n');
  process.exit(0);
}
