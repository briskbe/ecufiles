import express, { type Express, type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import path from "path";

// Valid route patterns for the SPA (must match client/src/App.tsx routes)
// These are regex patterns that match valid frontend routes
// Use [^/]+ for dynamic segments to accept any ID (numeric, string, UUID, etc.)
const VALID_ROUTE_PATTERNS: RegExp[] = [
  // Root
  /^\/$/,
  
  // Auth routes
  /^\/auth$/,
  /^\/forgot-password$/,
  /^\/reset-password$/,
  
  // Public pages
  /^\/pricing$/,
  /^\/news$/,
  /^\/news\/[^/]+$/,
  /^\/subscriptions$/,
  /^\/contact$/,
  /^\/about$/,
  /^\/payment-methods$/,
  /^\/reseller$/,
  /^\/tuner-websites$/,
  /^\/fileservice-platform$/,
  /^\/terms$/,
  /^\/privacy$/,
  
  // Chiptuning files routes (multilingual) - allow any path segments
  /^\/chiptuning-files(\/[^/]+){0,4}$/,
  /^\/de\/chiptuning-dateien(\/[^/]+){0,4}$/,
  /^\/nl\/chiptuning-bestanden(\/[^/]+){0,4}$/,
  /^\/fr\/fichiers-de-reglage(\/[^/]+){0,4}$/,
  /^\/tr\/cip-tuning-dosyalari(\/[^/]+){0,4}$/,
  /^\/bs\/chiptuning-datoteke(\/[^/]+){0,4}$/,
  /^\/sr\/chiptuning-datoteke(\/[^/]+){0,4}$/,
  
  // Dashboard routes (protected, but still valid)
  /^\/dashboard$/,
  /^\/dashboard\/subscriptions$/,
  /^\/files$/,
  /^\/files\/new$/,
  /^\/files\/[^/]+$/,  // Any ID
  /^\/credits$/,
  /^\/orders$/,
  /^\/orders\/[^/]+$/,  // Any ID
  /^\/tickets$/,
  /^\/tickets\/new$/,
  /^\/tickets\/[^/]+$/,  // Any ID
  /^\/profile$/,
  /^\/billing$/,
  /^\/database$/,
  /^\/dtc-database$/,
  /^\/tools\/iframe$/,
  /^\/tools\/api$/,
  /^\/account$/,
  /^\/payment-status$/,
  /^\/subscription-success$/,
  
  // Admin routes
  /^\/admin$/,
  /^\/admin\/companies$/,
  /^\/admin\/companies\/[^/]+$/,  // Any ID
  /^\/admin\/orders$/,
  /^\/admin\/orders\/[^/]+$/,  // Any ID
  /^\/admin\/opening-hours$/,
  /^\/admin\/file-services$/,
  /^\/admin\/file-services\/[^/]+$/,  // Any ID
  /^\/admin\/updates$/,
  /^\/admin\/memos$/,
  /^\/admin\/credit-prices$/,
  /^\/admin\/evc-credits$/,
  /^\/admin\/tuning-groups$/,
  /^\/admin\/tuning-options$/,
  /^\/admin\/tickets$/,
  /^\/admin\/tickets\/[^/]+$/,  // Any ID
  /^\/admin\/email-templates$/,
  /^\/admin\/sent-mails$/,
  /^\/admin\/invoices$/,
  /^\/admin\/subscriptions$/,
  /^\/admin\/iframes$/,
  /^\/admin\/profile$/,
  /^\/admin\/billing$/,
  /^\/admin\/seo$/,
  /^\/admin\/mailerlite$/,
  /^\/admin\/dtc-database$/,
  /^\/admin\/admin-accounts$/,
  /^\/admin\/online-activity$/,
  /^\/admin\/analytics$/,
  /^\/admin\/news-articles$/,
  /^\/admin\/news-articles\/new$/,
  /^\/admin\/news-articles\/[^/]+$/,  // Any ID
  /^\/admin\/news-articles\/[^/]+\/edit$/,  // Any ID with edit
];

function isValidRoute(pathname: string): boolean {
  // Remove trailing slash for consistency (except for root)
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');
  return VALID_ROUTE_PATTERNS.some(pattern => pattern.test(normalizedPath));
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  const brotliContentTypes: Record<string, string> = {
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.xml': 'application/xml',
  };

  app.use((req: Request, res: Response, next: NextFunction) => {
    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (typeof acceptEncoding !== 'string' || !acceptEncoding.includes('br')) {
      return next();
    }
    const ext = path.extname(req.path);
    if (!brotliContentTypes[ext]) {
      return next();
    }
    const resolvedPath = path.resolve(distPath, '.' + req.path);
    if (!resolvedPath.startsWith(distPath)) {
      return next();
    }
    const brPath = resolvedPath + '.br';
    try {
      const s = fs.statSync(brPath);
      if (!s.isFile()) return next();
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Content-Type', brotliContentTypes[ext]);
      res.setHeader('Content-Length', s.size);
      res.setHeader('Vary', 'Accept-Encoding');
      if (resolvedPath.match(/\.[a-f0-9]{8,}\./)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      return res.sendFile(brPath);
    } catch {
      return next();
    }
  });

  // Serve static files with aggressive caching for hashed assets
  app.use(express.static(distPath, {
    maxAge: '1y',
    immutable: true,
    etag: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
      else if (filePath.match(/\.[a-f0-9]{8,}\.(js|css|woff2?|ttf|eot|svg|png|jpg|jpeg|webp|avif)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      else if (filePath.match(/\.(woff2?|ttf|eot)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      else if (filePath.match(/\.(webp|png|jpg|jpeg|avif|svg)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=2592000');
      }
      else if (filePath.endsWith('.json')) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
      }
    }
  }));

  // SPA fallback with proper 404 handling
  app.use("*", (req: Request, res) => {
    const pathname = req.originalUrl.split('?')[0]; // Remove query string
    
    // Check if this is a valid SPA route
    if (isValidRoute(pathname)) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.resolve(distPath, "index.html"));
    } else {
      // Return 404 for unknown routes to avoid soft 404 issues with Google
      res.status(404);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.resolve(distPath, "index.html"));
    }
  });
}
