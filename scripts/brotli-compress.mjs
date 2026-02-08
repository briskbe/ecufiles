import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { brotliCompressSync, constants } from 'zlib';

const DIST_DIR = join(process.cwd(), 'dist', 'public');
const EXTENSIONS = ['.js', '.css', '.html', '.json', '.svg', '.xml'];

function compressDir(dir) {
  if (!existsSync(dir)) return;
  let count = 0;
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      count += compressDir(fullPath);
    } else if (EXTENSIONS.some(ext => entry.endsWith(ext))) {
      const content = readFileSync(fullPath);
      const compressed = brotliCompressSync(content, {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: 11,
        }
      });
      writeFileSync(fullPath + '.br', compressed);
      const savings = ((1 - compressed.length / content.length) * 100).toFixed(1);
      if (content.length > 1000) {
        console.log(`  ${entry}: ${(content.length/1024).toFixed(1)}KB -> ${(compressed.length/1024).toFixed(1)}KB (${savings}% smaller)`);
      }
      count++;
    }
  }
  return count;
}

console.log('Pre-compressing static assets with Brotli...');
const count = compressDir(DIST_DIR);
console.log(`Compressed ${count} files with Brotli`);
