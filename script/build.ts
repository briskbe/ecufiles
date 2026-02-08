import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile, writeFile, readdir, stat } from "fs/promises";
import { brotliCompressSync, constants } from "zlib";
import path from "path";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "esm",
    outfile: "dist/index.mjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
    banner: {
      js: `import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import { dirname } from 'path'; const require = createRequire(import.meta.url); const __filename = fileURLToPath(import.meta.url); const __dirname = dirname(__filename);`,
    },
  });

  // Create a CJS wrapper that imports the ESM module using dynamic import
  const cjsWrapper = `#!/usr/bin/env node
const path = require('path');
const modulePath = path.join(__dirname, 'index.mjs');
import(modulePath).catch(err => {
  console.error('Failed to load ESM module:', err);
  process.exit(1);
});
`;
  await writeFile("dist/index.cjs", cjsWrapper);
  console.log("Created CJS wrapper at dist/index.cjs");

  console.log("Making CSS non-render-blocking...");
  const htmlPath = path.join("dist", "public", "index.html");
  let html = await readFile(htmlPath, "utf-8");
  const cssLinkMatch = html.match(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/);
  if (cssLinkMatch) {
    const cssHref = cssLinkMatch[1];
    const criticalCSS = `<style>:root{--background:0 0% 13.7%;--foreground:0 0% 100%;--card:0 0% 17%;--card-foreground:0 0% 100%;--primary:46 100% 50%;--primary-foreground:0 0% 0%;--secondary:0 0% 25%;--secondary-foreground:0 0% 100%;--muted:0 0% 20%;--muted-foreground:0 0% 65%;--border:0 0% 25%;--input:0 0% 20%;--ring:46 100% 50%;--radius:0.5rem;--font-sans:'Inter',sans-serif;--font-display:'Rajdhani',sans-serif}*,::before,::after{box-sizing:border-box;border-width:0;border-style:solid}html{line-height:1.5;-webkit-text-size-adjust:100%;font-family:var(--font-sans)}body{margin:0;line-height:inherit;background-color:hsl(var(--background));color:hsl(var(--foreground))}#root{min-height:100vh}</style>`;
    let replacement = `${criticalCSS}\n    <link rel="preload" href="${cssHref}" as="style" crossorigin onload="this.onload=null;this.rel='stylesheet'">\n    <noscript><link rel="stylesheet" crossorigin href="${cssHref}"></noscript>`;

    const assetsDir = path.join("dist", "public", "assets");
    const assetFiles = await readdir(assetsDir).catch(() => [] as string[]);
    const preloadChunks = [
      'landing-', 'LandingLayout-', 'landing-button-', 'usePageMeta-', 'SEOHead-', 'useQuery-', 'utils-',
      'zap-', 'star-', 'globe-', 'chevron-left-', 'search-', 'car-', 'truck-',
      'quote-', 'external-link-', 'mail-', 'phone-', 'message-circle-', 'car-logos-',
    ];
    const modulePreloads: string[] = [];
    for (const chunk of preloadChunks) {
      const match = assetFiles.find(f => f.startsWith(chunk) && f.endsWith('.js'));
      if (match) {
        modulePreloads.push(`<link rel="modulepreload" href="/assets/${match}">`);
      }
    }
    if (modulePreloads.length > 0) {
      replacement += '\n    ' + modulePreloads.join('\n    ');
    }

    html = html.replace(cssLinkMatch[0], replacement);
    await writeFile(htmlPath, html);
    console.log(`CSS non-render-blocking + ${modulePreloads.length} modulepreload hints added`);
  }

  console.log("Pre-compressing assets with Brotli...");
  const brExtensions = ['.js', '.css', '.json', '.svg', '.xml'];
  let brCount = 0;
  async function compressDir(dir: string) {
    const entries = await readdir(dir).catch(() => []);
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const s = await stat(fullPath);
      if (s.isDirectory()) {
        await compressDir(fullPath);
      } else if (brExtensions.some(ext => entry.endsWith(ext)) && s.size > 1024) {
        const content = await readFile(fullPath);
        const compressed = brotliCompressSync(content, {
          params: { [constants.BROTLI_PARAM_QUALITY]: 11 }
        });
        await writeFile(fullPath + '.br', compressed);
        brCount++;
      }
    }
  }
  await compressDir("dist/public");
  console.log(`Brotli compressed ${brCount} static assets`);
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
