import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'out');
const distDir = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(outDir)) {
  console.error('Error: Next.js static export directory "out" was not generated.');
  process.exit(1);
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.cpSync(outDir, distDir, { recursive: true });
console.log('Static build copied cleanly from out/ to dist/.');
