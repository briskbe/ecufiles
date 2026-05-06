import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { storage } from "./storage";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { Pool } from "pg";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import fs from "fs";
import zlib from "zlib";
import { promisify } from "util";
import JSZip from "jszip";
import rateLimit from "express-rate-limit";
import crypto from "crypto";
import sanitizeHtml from "sanitize-html";

function sanitizeInput(input: string): string {
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} });
}

function sanitizeFilename(filename: string): string {
  return path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
}

function validateId(id: string): number | null {
  const parsed = parseInt(id, 10);
  if (isNaN(parsed) || parsed <= 0 || !Number.isFinite(parsed)) return null;
  return parsed;
}

const gzip = promisify(zlib.gzip);

// Helper function to create a ZIP archive with no compression (STORE mode)
// This preserves the exact original file bytes
async function createZipArchive(fileBuffer: Buffer, filename: string): Promise<Buffer> {
  const zip = new JSZip();
  zip.file(filename, fileBuffer, { compression: "STORE" }); // STORE = no compression
  return await zip.generateAsync({ type: "nodebuffer", compression: "STORE" });
}
import PDFDocument from "pdfkit";
import { createMollieClient } from "@mollie/api-client";
import OpenAI from "openai";
import { GoogleGenAI, Modality } from "@google/genai";
import { z } from "zod";

// OpenAI integration for AI-powered features
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// Gemini integration for image generation (using Replit AI Integrations)
const geminiAI = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY || "",
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL || "",
  },
});
import { insertCompanySchema, loginSchema, identifyUserSchema, completeMigrationSchema, insertFileOrderSchema, insertSystemUpdateSchema, insertMemoSchema, insertCreditPackageSchema, insertTuningGroupSchema, insertTuningOptionSchema, insertSupportTicketSchema, insertEmailTemplateSchema, type IdentifyUserResult } from "@shared/schema";
import { sendEmail, replaceVariables, wrapEmailContent } from "./gmail";
import type { Company, EmailType } from "@shared/schema";
import { generateInvoicePdf, generateInvoicePdfBuffer } from "./invoice-pdf";
import type { EmailAttachment } from "./gmail";
import * as evcApi from "./evc-api";
import { dynoApi } from "./dyno-api";
import { objectStorageService, ObjectNotFoundError, ObjectStorageNotConfiguredError } from "./objectStorage";
import { mailerliteService } from "./mailerlite";

import { Socket } from "socket.io";

const adminSocketClients = new Set<Socket>();
const customerSocketClients = new Map<number, Set<Socket>>();

let io: SocketIOServer | null = null;

// =====================
// VALENTINE'S DAY PROMOTION - February 2026
// Valid for 48 hours from February 14, 2026
// Buy 5 credits, get 2 FREE (receive 7 credits)
// =====================
const DOUBLE_CREDITS_PROMO = {
  enabled: true,
  startDate: new Date('2026-02-14T00:00:00+01:00'),
  endDate: new Date('2026-02-15T23:59:59+01:00'),
  multiplier: 1,
  bonusCredits: 2,
  triggerCredits: 5,
  name: "Valentine's Day Special",
};

function isDoubleCreditsPromoActive(): boolean {
  if (!DOUBLE_CREDITS_PROMO.enabled) return false;
  const now = new Date();
  return now >= DOUBLE_CREDITS_PROMO.startDate && now <= DOUBLE_CREDITS_PROMO.endDate;
}

function getPromoCredits(baseCredits: number): { finalCredits: number; bonusCredits: number; isPromoActive: boolean } {
  const isPromoActive = isDoubleCreditsPromoActive();
  if (isPromoActive) {
    if (DOUBLE_CREDITS_PROMO.triggerCredits && DOUBLE_CREDITS_PROMO.bonusCredits) {
      const timesTriggered = Math.floor(baseCredits / DOUBLE_CREDITS_PROMO.triggerCredits);
      const bonusCredits = timesTriggered * DOUBLE_CREDITS_PROMO.bonusCredits;
      return {
        finalCredits: baseCredits + bonusCredits,
        bonusCredits,
        isPromoActive: true,
      };
    }
    const bonusCredits = baseCredits * (DOUBLE_CREDITS_PROMO.multiplier - 1);
    return {
      finalCredits: baseCredits * DOUBLE_CREDITS_PROMO.multiplier,
      bonusCredits,
      isPromoActive: true,
    };
  }
  return {
    finalCredits: baseCredits,
    bonusCredits: 0,
    isPromoActive: false,
  };
}

function getOnlineUsersCount(): { totalConnections: number; uniqueCompanies: number; companyIds: number[] } {
  let totalConnections = 0;
  const companyIds: number[] = [];
  customerSocketClients.forEach((sockets, companyId) => {
    totalConnections += sockets.size;
    companyIds.push(companyId);
  });
  return {
    totalConnections,
    uniqueCompanies: customerSocketClients.size,
    companyIds
  };
}

async function broadcastOnlineUsersUpdate() {
  try {
    const activeSessions = await storage.getActiveSessions();
    const nonAdminSessions = activeSessions.filter(s => !s.company.isAdmin);
    const uniqueCompanyIds = new Set(nonAdminSessions.map(s => s.companyId));
    const message = {
      type: "online_users_updated",
      totalConnections: nonAdminSessions.length,
      uniqueCompanies: uniqueCompanyIds.size,
      companyIds: Array.from(uniqueCompanyIds)
    };
    console.log("[Socket.IO] Broadcasting online users update to admins:", message);
    adminSocketClients.forEach((socket) => {
      socket.emit("notification", message);
    });
  } catch (error) {
    console.error("[Socket.IO] Error broadcasting online users:", error);
  }
}

function broadcastToCustomer(companyId: number, message: object) {
  const clients = customerSocketClients.get(companyId);
  if (clients) {
    clients.forEach((socket) => {
      socket.emit("notification", message);
    });
  }
}

function broadcastToAllCustomers(message: object) {
  console.log("[Socket.IO] Broadcasting to all customers:", message, "clients:", customerSocketClients.size);
  customerSocketClients.forEach((clients) => {
    clients.forEach((socket) => {
      socket.emit("notification", message);
    });
  });
}

// Helper function to send templated emails
async function sendTemplatedEmail(
  emailType: EmailType,
  recipientEmail: string,
  recipientName: string,
  variables: Record<string, string>,
  preferredLanguage: string = "en",
  buttonText?: string,
  buttonUrl?: string,
  companyId?: number,
  attachments?: EmailAttachment[]
): Promise<boolean> {
  try {
    console.log(`[EMAIL] ========================================`);
    console.log(`[EMAIL] Attempting to send ${emailType} email to ${recipientEmail}`);
    console.log(`[EMAIL] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[EMAIL] Is deployment: ${!!process.env.WEB_REPL_RENEWAL}`);
    
    const { storage } = await import("./storage");
    const template = await storage.getEmailTemplateByType(emailType);
    
    console.log(`[EMAIL] Template lookup result:`, template ? `Found (id: ${template.id}, active: ${template.isActive})` : 'NOT FOUND');
    
    if (!template || !template.isActive) {
      console.log(`[EMAIL] No active template found for email type: ${emailType}`);
      return false;
    }
    
    console.log(`[EMAIL] Found template: ${template.name} (id: ${template.id})`);
    
    const translation = template.translations.find(t => t.language === preferredLanguage) 
      || template.translations.find(t => t.language === "en")
      || template.translations[0];
    
    if (!translation) {
      console.log(`[EMAIL] No translation found for template: ${template.name}`);
      return false;
    }
    
    console.log(`[EMAIL] Using translation: ${translation.language}`);
    
    const subject = replaceVariables(translation.subject, variables);
    const rawContent = replaceVariables(translation.htmlContent, variables);
    const isProduction = process.env.NODE_ENV === 'production';
    const baseUrl = isProduction 
      ? 'https://hp-chiptuningfiles.com'
      : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
    const htmlContent = wrapEmailContent(rawContent, buttonText || "Go to Platform", buttonUrl || baseUrl);
    
    console.log(`[EMAIL] Sending email with subject: ${subject}`);
    
    const result = await sendEmail({
      to: recipientEmail,
      toName: recipientName,
      subject,
      htmlContent,
      attachments,
    });
    
    if (result.success) {
      console.log(`[EMAIL] Email sent successfully to ${recipientEmail}, messageId: ${result.messageId}`);
      // Store the fully rendered HTML (exactly what was sent to the customer)
      await storage.createSentMail({
        templateId: template.id,
        companyId: companyId || null,
        recipientEmail,
        subject,
        htmlContent: htmlContent,
        status: "sent",
      });
    } else {
      console.log(`[EMAIL] Failed to send email to ${recipientEmail}: ${result.error}`);
    }
    
    return result.success;
  } catch (error) {
    console.error(`[EMAIL] Failed to send ${emailType} email:`, error);
    return false;
  }
}

function broadcastToAdmins(message: object) {
  console.log("[Socket.IO] Broadcasting to admins:", message, "clients:", adminSocketClients.size);
  adminSocketClients.forEach((socket) => {
    socket.emit("notification", message);
  });
}

declare global {
  namespace Express {
    interface User extends Company {}
  }
}

// Configure multer disk storage for file uploads
const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const BLOCKED_FILE_EXTENSIONS = new Set([
  '.exe', '.bat', '.cmd', '.com', '.msi', '.scr', '.pif',
  '.vbs', '.vbe', '.js', '.jse', '.wsf', '.wsh', '.ps1',
  '.sh', '.bash', '.csh',
  '.html', '.htm', '.xhtml', '.svg',
  '.php', '.asp', '.aspx', '.jsp', '.cgi', '.pl',
  '.dll', '.sys', '.drv',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, uniqueSuffix + ext);
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext && BLOCKED_FILE_EXTENSIONS.has(ext)) {
      return cb(new Error(`File type '${ext}' is not allowed`));
    }
    cb(null, true);
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { message: "Too many attempts, please try again after 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: "Too many requests, please slow down" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated() && req.user?.isAdmin) {
    return next();
  }
  res.status(403).json({ message: "Forbidden: Admin access required" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const PgSession = connectPgSimple(session);
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // Trust proxy for production (required for secure cookies behind reverse proxy)
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  const sessionMiddleware = session({
    store: new PgSession({
      pool,
      tableName: "session",
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET || crypto.randomBytes(64).toString('hex'),
    resave: false,
    saveUninitialized: false,
    proxy: process.env.NODE_ENV === "production",
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  });
  
  // Store session middleware for Socket.IO sharing
  (app as any)._sessionMiddleware = sessionMiddleware;

  app.use(sessionMiddleware);

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const company = await storage.getCompanyByEmail(email);
          if (!company) {
            return done(null, false, { message: "Invalid email or password" });
          }
          if (company.status !== "active") {
            return done(null, false, { message: "Account is suspended" });
          }
          // Check if user needs to set up password (migrated user)
          if (company.requiresPasswordSetup || !company.password) {
            return done(null, false, { message: "Please set up your password first" });
          }
          const isValid = await bcrypt.compare(password, company.password);
          if (!isValid) {
            return done(null, false, { message: "Invalid email or password" });
          }
          return done(null, company);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: Company, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const company = await storage.getCompany(id);
      done(null, company || null);
    } catch (error) {
      done(error);
    }
  });

  // Health check endpoint - responds immediately without external calls
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", timestamp: Date.now() });
  });

  // Google Reviews endpoint - fetches reviews from Google Places API
  let cachedGoogleReviews: { data: any; timestamp: number } | null = null;
  const GOOGLE_REVIEWS_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  app.get("/api/google-reviews", async (_req, res) => {
    try {
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      const placeId = process.env.GOOGLE_PLACE_ID;

      if (!apiKey || !placeId) {
        return res.json({
          businessName: "HP Chiptuningfiles",
          rating: 4.8,
          totalReviews: 156,
          reviews: [
            { authorName: "Marco V.", authorPhoto: null, rating: 5, text: "Best chiptuning file service in Europe. Fast delivery and excellent quality files. Been using them for over 3 years now.", relativeTime: "2 months ago", publishTime: null },
            { authorName: "Thomas B.", authorPhoto: null, rating: 5, text: "Very professional service. The tuning files are always dyno tested and the support team is available 24/7. Highly recommended!", relativeTime: "3 months ago", publishTime: null },
            { authorName: "Patrick D.", authorPhoto: null, rating: 5, text: "Great file service with competitive pricing. The credit system is very convenient and the turnaround time is impressive.", relativeTime: "1 month ago", publishTime: null },
            { authorName: "Stefan K.", authorPhoto: null, rating: 4, text: "Good quality tuning files and reliable service. The platform is easy to use and the support is responsive.", relativeTime: "4 months ago", publishTime: null },
            { authorName: "Jan W.", authorPhoto: null, rating: 5, text: "Number one chiptuning file provider. Professional engineers, tested files, and excellent customer service.", relativeTime: "2 months ago", publishTime: null }
          ]
        });
      }

      // Check cache
      if (cachedGoogleReviews && Date.now() - cachedGoogleReviews.timestamp < GOOGLE_REVIEWS_CACHE_DURATION) {
        return res.json(cachedGoogleReviews.data);
      }

      // Fetch from Google Places API (New)
      const url = `https://places.googleapis.com/v1/places/${placeId}?fields=displayName,rating,userRatingCount,reviews&key=${apiKey}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Referer': 'https://hpchiptuningfiles.com/',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Google Places API error:", response.status, errorText);
        return res.json({
          businessName: "HP Chiptuningfiles",
          rating: 4.8,
          totalReviews: 156,
          reviews: [
            { authorName: "Marco V.", authorPhoto: null, rating: 5, text: "Best chiptuning file service in Europe. Fast delivery and excellent quality files.", relativeTime: "2 months ago", publishTime: null },
            { authorName: "Thomas B.", authorPhoto: null, rating: 5, text: "Very professional service. The tuning files are always dyno tested and the support team is available 24/7.", relativeTime: "3 months ago", publishTime: null },
            { authorName: "Patrick D.", authorPhoto: null, rating: 5, text: "Great file service with competitive pricing. The credit system is very convenient.", relativeTime: "1 month ago", publishTime: null },
            { authorName: "Stefan K.", authorPhoto: null, rating: 4, text: "Good quality tuning files and reliable service. The platform is easy to use.", relativeTime: "4 months ago", publishTime: null },
            { authorName: "Jan W.", authorPhoto: null, rating: 5, text: "Number one chiptuning file provider. Professional engineers and excellent service.", relativeTime: "2 months ago", publishTime: null }
          ]
        });
      }

      const data = await response.json();
      
      // Format the response
      const formattedData = {
        businessName: data.displayName?.text || "HP Chiptuningfiles",
        rating: data.rating || 0,
        totalReviews: data.userRatingCount || 0,
        reviews: (data.reviews || []).map((review: any) => ({
          authorName: review.authorAttribution?.displayName || "Anonymous",
          authorPhoto: review.authorAttribution?.photoUri || null,
          rating: review.rating || 0,
          text: review.text?.text || "",
          relativeTime: review.relativePublishTimeDescription || "",
          publishTime: review.publishTime || null,
        })),
      };

      // Cache the result
      cachedGoogleReviews = { data: formattedData, timestamp: Date.now() };
      
      res.json(formattedData);
    } catch (error) {
      console.error("Error fetching Google reviews:", error);
      res.json({
        businessName: "HP Chiptuningfiles",
        rating: 4.8,
        totalReviews: 156,
        reviews: [
          { authorName: "Marco V.", authorPhoto: null, rating: 5, text: "Best chiptuning file service in Europe. Fast delivery and excellent quality files.", relativeTime: "2 months ago", publishTime: null },
          { authorName: "Thomas B.", authorPhoto: null, rating: 5, text: "Very professional service. The tuning files are always dyno tested and the support team is available 24/7.", relativeTime: "3 months ago", publishTime: null },
          { authorName: "Patrick D.", authorPhoto: null, rating: 5, text: "Great file service with competitive pricing. The credit system is very convenient.", relativeTime: "1 month ago", publishTime: null },
          { authorName: "Stefan K.", authorPhoto: null, rating: 4, text: "Good quality tuning files and reliable service. The platform is easy to use.", relativeTime: "4 months ago", publishTime: null },
          { authorName: "Jan W.", authorPhoto: null, rating: 5, text: "Number one chiptuning file provider. Professional engineers and excellent service.", relativeTime: "2 months ago", publishTime: null }
        ]
      });
    }
  });

  // VIES VAT number validation endpoint
  app.post("/api/validate-vat", async (req, res) => {
    try {
      const { vatNumber } = req.body;
      
      if (!vatNumber || typeof vatNumber !== "string" || vatNumber.length < 4) {
        return res.status(400).json({ valid: false, error: "Invalid VAT number format" });
      }
      
      // Extract country code (first 2 characters) and VAT number
      const countryCode = vatNumber.substring(0, 2).toUpperCase();
      const vatNum = vatNumber.substring(2).replace(/\s/g, '');
      
      // EU country codes
      const euCountries = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'EL', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
      
      if (!euCountries.includes(countryCode)) {
        // Non-EU VAT numbers are accepted without VIES validation
        return res.json({ valid: true, nonEU: true, countryCode, vatNumber: vatNum, message: "Non-EU VAT number accepted" });
      }
      
      // Use Greece code 'EL' for VIES (not 'GR')
      const viesCountryCode = countryCode === 'GR' ? 'EL' : countryCode;
      
      // Call the EU VIES REST API
      const viesUrl = `https://ec.europa.eu/taxation_customs/vies/rest-api/ms/${viesCountryCode}/vat/${vatNum}`;
      
      const response = await fetch(viesUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        return res.json({ valid: false, error: "VIES service unavailable" });
      }
      
      const data = await response.json();
      
      // Parse VIES address into structured fields
      let parsedAddress: {
        street?: string;
        houseNumber?: string;
        postalCode?: string;
        city?: string;
      } = {};
      
      if (data.address && typeof data.address === 'string') {
        const lines = data.address.split('\n').map((l: string) => l.trim()).filter((l: string) => l.length > 0);
        
        if (lines.length > 0) {
          // Last line usually contains postal code and city
          const lastLine = lines[lines.length - 1];
          
          // Match postal code patterns (with optional country prefix like B-, D-, etc.)
          const postalMatch = lastLine.match(/^([A-Z]{1,2}[\s-]?)?(\d{4,5})\s+(.+)$/i);
          if (postalMatch) {
            parsedAddress.postalCode = postalMatch[2];
            parsedAddress.city = postalMatch[3].replace(/\s*\([^)]*\)\s*$/, '').trim(); // Remove province in parentheses
          } else {
            // Try alternative format: city first, then postal
            const altMatch = lastLine.match(/^(.+?)\s+(\d{4,5})$/);
            if (altMatch) {
              parsedAddress.city = altMatch[1].trim();
              parsedAddress.postalCode = altMatch[2];
            } else {
              // Just use the last line as city
              parsedAddress.city = lastLine;
            }
          }
          
          // First line(s) are street address
          if (lines.length > 1) {
            const streetLine = lines.slice(0, -1).join(' ');
            
            // Try to extract house number from end of street
            const houseMatch = streetLine.match(/^(.+?)\s+(\d+[A-Za-z]?(?:[\s\/\-]+\d*[A-Za-z]*)?)$/);
            if (houseMatch) {
              parsedAddress.street = houseMatch[1].trim();
              parsedAddress.houseNumber = houseMatch[2].trim();
            } else {
              parsedAddress.street = streetLine;
            }
          }
        }
      }
      
      res.json({
        valid: data.isValid === true,
        name: data.name || null,
        address: data.address || null,
        parsedAddress,
        countryCode: countryCode,
        vatNumber: vatNum,
        requestDate: data.requestDate || new Date().toISOString()
      });
    } catch (error: any) {
      console.error("[VIES] Validation error:", error);
      res.json({ valid: false, error: "Validation service error" });
    }
  });

  // Check if email exists (for shopping wizard)
  app.post("/api/auth/check-email", authLimiter, async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ message: "Email is required" });
      }
      const company = await storage.getCompanyByEmail(email.toLowerCase().trim());
      res.json({ exists: !!company });
    } catch (error: any) {
      console.error("[AUTH] Check email error:", error);
      res.status(500).json({ message: "Failed to check email" });
    }
  });

  app.use("/api", apiLimiter);

  app.post("/api/auth/register", authLimiter, async (req, res) => {
    try {
      const validatedData = insertCompanySchema.parse(req.body);
      if (!validatedData.password || validatedData.password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }
      if (!/[A-Z]/.test(validatedData.password) || !/[a-z]/.test(validatedData.password) || !/[0-9]/.test(validatedData.password)) {
        return res.status(400).json({ message: "Password must contain at least one uppercase letter, one lowercase letter, and one number" });
      }
      const existing = await storage.getCompanyByEmail(validatedData.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      const company = await storage.createCompany({
        ...validatedData,
        password: hashedPassword,
      });
      const { password, ...safeCompany } = company;
      
      // Send welcome email to new user
      sendTemplatedEmail(
        "welcome_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || company.firstName || "Customer",
          customerEmail: company.email,
        },
        company.preferredLanguage || "en",
        "Get Started",
        undefined,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send account_created email:", err));
      
      // Send notification email to all admins about new customer registration
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      storage.getAllCompanies().then(allCompanies => {
        const admins = allCompanies.filter(c => c.isAdmin);
        for (const admin of admins) {
          sendTemplatedEmail(
            "new_customer_registration_admin",
            admin.email,
            admin.name || admin.email,
            {
              customerName: company.name || company.firstName || "New Customer",
              customerEmail: company.email,
              companyName: company.companyName || "Not provided",
              registrationDate: new Date().toLocaleDateString("en-GB"),
            },
            admin.preferredLanguage || "en",
            "View Customer",
            `${baseUrl}/admin/companies`,
            admin.id
          ).catch(err => console.error("[EMAIL ERROR] Failed to send new_customer_registration_admin email:", err));
        }
      }).catch(err => console.error("[EMAIL ERROR] Failed to fetch admins for registration notification:", err));
      
      req.session.regenerate((regenErr) => {
        if (regenErr) {
          return res.status(500).json({ message: "Session error" });
        }
        req.login(company, (err) => {
          if (err) {
            return res.status(500).json({ message: "Login failed after registration" });
          }
          req.session.save((saveErr) => {
            if (saveErr) {
              console.error("[AUTH] Session save error:", saveErr);
              return res.status(500).json({ message: "Session save failed" });
            }
            res.status(201).json(safeCompany);
          });
        });
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  // Identify user by email - returns status (existing/migrated/not_found)
  app.post("/api/auth/identify", authLimiter, async (req, res) => {
    try {
      const { email } = identifyUserSchema.parse(req.body);
      const company = await storage.getCompanyByEmail(email.toLowerCase().trim());
      
      if (!company) {
        const result: IdentifyUserResult = { status: 'not_found' };
        return res.json(result);
      }
      
      // Check if this is a migrated user who needs to set up password
      if (company.requiresPasswordSetup || !company.password) {
        const result: IdentifyUserResult = { 
          status: 'migrated',
          displayName: company.firstName || company.name || undefined,
          requiresPasswordSetup: true
        };
        return res.json(result);
      }
      
      // Existing user with password
      const result: IdentifyUserResult = { 
        status: 'existing',
        displayName: company.firstName || company.name || undefined,
        requiresPasswordSetup: false
      };
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ message: error.message || "Invalid request" });
    }
  });

  // Complete migration - allows migrated users to set their password
  app.post("/api/auth/complete-migration", authLimiter, async (req, res) => {
    try {
      const { email, password, confirmPassword } = completeMigrationSchema.parse(req.body);
      
      if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match" });
      }
      if (password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }
      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
        return res.status(400).json({ message: "Password must contain at least one uppercase letter, one lowercase letter, and one number" });
      }
      
      const company = await storage.getCompanyByEmail(email.toLowerCase().trim());
      
      if (!company) {
        return res.status(404).json({ message: "Account not found" });
      }
      
      // Verify this is indeed a migrated user
      if (!company.requiresPasswordSetup && company.password) {
        return res.status(400).json({ message: "Account already has a password set. Please use the regular login." });
      }
      
      // Hash the new password and complete migration
      const hashedPassword = await bcrypt.hash(password, 10);
      const updatedCompany = await storage.completeMigration(company.id, hashedPassword);
      
      if (!updatedCompany) {
        return res.status(500).json({ message: "Failed to set password" });
      }
      
      req.session.regenerate((regenErr) => {
        if (regenErr) {
          return res.status(500).json({ message: "Password set, but session error. Please try logging in." });
        }
        req.login(updatedCompany, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ message: "Password set successfully, but login failed. Please try logging in." });
        }
        
        req.session.save(async (saveErr) => {
          if (saveErr) {
            return res.status(500).json({ message: "Session save failed" });
          }
          
          // Track session
          try {
            const userAgent = req.headers["user-agent"] || "";
            const ipAddress = req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.ip || "unknown";
            
            let browser = "Unknown";
            let os = "Unknown";
            let device = "Desktop";
            
            if (userAgent.includes("Chrome")) browser = "Chrome";
            else if (userAgent.includes("Firefox")) browser = "Firefox";
            else if (userAgent.includes("Safari")) browser = "Safari";
            else if (userAgent.includes("Edge")) browser = "Edge";
            
            if (userAgent.includes("Windows")) os = "Windows";
            else if (userAgent.includes("Mac")) os = "macOS";
            else if (userAgent.includes("Linux")) os = "Linux";
            else if (userAgent.includes("Android")) os = "Android";
            else if (userAgent.includes("iOS") || userAgent.includes("iPhone")) os = "iOS";
            
            if (userAgent.includes("Mobile") || userAgent.includes("Android") || userAgent.includes("iPhone")) {
              device = "Mobile";
            }
            
            await storage.createUserSession({
              companyId: updatedCompany.id,
              sessionId: req.sessionID,
              ipAddress,
              userAgent,
              device,
              browser,
              os,
              authMethod: "migration_complete",
              loginAt: new Date(),
              lastSeenAt: new Date(),
              isActive: true,
            });
          } catch (sessionErr) {
            console.error("[AUTH] Failed to create session:", sessionErr);
          }
          
          // Send migration completion emails
          try {
            const customerName = updatedCompany.firstName || updatedCompany.name || "Customer";
            const isProduction = process.env.NODE_ENV === 'production';
            const baseUrl = isProduction 
              ? 'https://hp-chiptuningfiles.com'
              : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
            
            // Send welcome email to customer
            await sendTemplatedEmail(
              "migration_completed_customer",
              updatedCompany.email,
              customerName,
              {
                customerName,
                customerEmail: updatedCompany.email,
                creditBalance: String(updatedCompany.creditBalance || 0),
                loginLink: `${baseUrl}/auth`,
              },
              updatedCompany.preferredLanguage || "en",
              "Go to Dashboard",
              `${baseUrl}/dashboard`,
              updatedCompany.id
            );
            
            // Send notification to admin
            const adminEmail = "info@hp-chiptuningfiles.com";
            await sendTemplatedEmail(
              "migration_completed_admin",
              adminEmail,
              "Admin",
              {
                customerName,
                customerEmail: updatedCompany.email,
                creditBalance: String(updatedCompany.creditBalance || 0),
                migratedAt: new Date().toISOString(),
              },
              "en",
              "View Customer",
              `${baseUrl}/admin/companies`,
              undefined
            );
            
            console.log("[AUTH] Migration completion emails sent");
          } catch (emailErr) {
            console.error("[AUTH] Failed to send migration emails:", emailErr);
            // Don't fail the migration if emails fail
          }
          
          const { password: _, ...safeUser } = updatedCompany;
          res.json({ message: "Password set successfully", user: safeUser });
        });
      });
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message || "Invalid request" });
    }
  });

  app.post("/api/auth/login", authLimiter, (req, res, next) => {
    let parsedBody;
    try {
      parsedBody = loginSchema.parse(req.body);
    } catch (error: any) {
      return res.status(400).json({ message: "Invalid email or password format" });
    }

    const { rememberMe } = parsedBody;

    passport.authenticate("local", (err: any, user: Company | false, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Authentication error" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      req.session.regenerate((regenErr) => {
        if (regenErr) {
          return res.status(500).json({ message: "Session error" });
        }
        req.login(user, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ message: "Login failed" });
        }
        if (rememberMe && req.session) {
          req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        }
        req.session.save(async (saveErr) => {
          if (saveErr) {
            console.error("[AUTH] Session save error:", saveErr);
            return res.status(500).json({ message: "Session save failed" });
          }
          
          // Track user session for activity monitoring
          try {
            const userAgent = req.headers["user-agent"] || "";
            const ipAddress = req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.ip || "unknown";
            
            // Simple user agent parsing
            let browser = "Unknown";
            let os = "Unknown";
            let device = "Desktop";
            
            if (userAgent.includes("Chrome")) browser = "Chrome";
            else if (userAgent.includes("Firefox")) browser = "Firefox";
            else if (userAgent.includes("Safari")) browser = "Safari";
            else if (userAgent.includes("Edge")) browser = "Edge";
            else if (userAgent.includes("Opera")) browser = "Opera";
            
            if (userAgent.includes("Windows")) os = "Windows";
            else if (userAgent.includes("Mac")) os = "macOS";
            else if (userAgent.includes("Linux")) os = "Linux";
            else if (userAgent.includes("Android")) os = "Android";
            else if (userAgent.includes("iOS") || userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";
            
            if (userAgent.includes("Mobile") || userAgent.includes("Android") || userAgent.includes("iPhone")) {
              device = "Mobile";
            } else if (userAgent.includes("Tablet") || userAgent.includes("iPad")) {
              device = "Tablet";
            }
            
            await storage.createUserSession({
              companyId: user.id,
              sessionId: req.sessionID,
              ipAddress,
              userAgent,
              device,
              browser,
              os,
              authMethod: "password",
              loginAt: new Date(),
              lastSeenAt: new Date(),
              isActive: true,
            });
            
            // Update lastLoginAt timestamp
            await storage.updateLastLogin(user.id);
          } catch (sessionErr) {
            console.error("[AUTH] Failed to create user session:", sessionErr);
          }
          
          const { password, ...safeUser } = user;
          res.json(safeUser);
        });
      });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", async (req, res) => {
    // End the user session tracking before logout
    const sessionId = req.sessionID;
    if (sessionId) {
      try {
        await storage.endSession(sessionId);
      } catch (err) {
        console.error("[AUTH] Failed to end user session:", err);
      }
    }
    
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", isAuthenticated, (req, res) => {
    const { password, ...safeUser } = req.user!;
    // Include impersonation info if present
    const impersonatedBy = (req.session as any).impersonatedBy;
    res.json({ ...safeUser, impersonatedBy: impersonatedBy || null });
  });

  // Admin impersonation - start impersonating a customer
  app.post("/api/admin/impersonate/:companyId", isAdmin, async (req, res) => {
    try {
      const companyId = parseInt(req.params.companyId, 10);
      const targetCompany = await storage.getCompany(companyId);
      
      if (!targetCompany) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      if (targetCompany.isAdmin) {
        return res.status(400).json({ message: "Cannot impersonate an admin user" });
      }
      
      // Store the original admin's ID in session
      const adminId = req.user!.id;
      
      // Switch to the target user
      req.login(targetCompany, (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to impersonate user" });
        }
        // Set impersonatedBy AFTER login to ensure it's on the new session
        (req.session as any).impersonatedBy = adminId;
        req.session.save((saveErr) => {
          if (saveErr) {
            return res.status(500).json({ message: "Session save failed" });
          }
          const { password, ...safeUser } = targetCompany;
          res.json({ ...safeUser, impersonatedBy: adminId });
        });
      });
    } catch (error) {
      console.error("Impersonation error:", error);
      res.status(500).json({ message: "Failed to impersonate user" });
    }
  });

  // Admin impersonation - stop impersonating and return to admin
  app.post("/api/admin/stop-impersonation", isAuthenticated, async (req, res) => {
    try {
      const impersonatedBy = (req.session as any).impersonatedBy;
      
      if (!impersonatedBy) {
        return res.status(400).json({ message: "Not currently impersonating" });
      }
      
      const adminUser = await storage.getCompany(impersonatedBy);
      
      if (!adminUser || !adminUser.isAdmin) {
        // Clear the session and force re-login
        delete (req.session as any).impersonatedBy;
        return res.status(400).json({ message: "Original admin not found, please re-login" });
      }
      
      // Clear impersonation flag
      delete (req.session as any).impersonatedBy;
      
      // Switch back to admin
      req.login(adminUser, (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to restore admin session" });
        }
        req.session.save((saveErr) => {
          if (saveErr) {
            return res.status(500).json({ message: "Session save failed" });
          }
          const { password, ...safeUser } = adminUser;
          res.json(safeUser);
        });
      });
    } catch (error) {
      console.error("Stop impersonation error:", error);
      res.status(500).json({ message: "Failed to stop impersonation" });
    }
  });

  // Password reset - request reset link
  app.post("/api/auth/forgot-password", authLimiter, async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const company = await storage.getCompanyByEmail(email);
      if (!company) {
        // Don't reveal if email exists
        return res.json({ message: "If the email exists, a reset link has been sent." });
      }

      // Generate secure token
      const crypto = await import("crypto");
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await storage.createPasswordResetToken({
        companyId: company.id,
        token,
        expiresAt,
      });

      // Build reset link - use REPLIT_DOMAINS in production, dev domain in development
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        // Production: use the first domain from REPLIT_DOMAINS
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        // Development: use dev domain
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }
      const resetLink = `${baseUrl}/reset-password?token=${token}`;

      // Calculate expiry time (1 hour from now)
      const expiryDate = new Date(Date.now() + 60 * 60 * 1000);
      const expiryTime = expiryDate.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      // Send password reset email
      sendTemplatedEmail(
        "password_reset",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || company.firstName || "Customer",
          resetLink,
          expiryTime,
        },
        company.preferredLanguage || "en",
        "Reset Password",
        resetLink,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send password_reset email:", err));

      res.json({ message: "If the email exists, a reset link has been sent." });
    } catch (error: any) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Failed to process request" });
    }
  });

  // Password reset - reset password with token
  app.post("/api/auth/reset-password", authLimiter, async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        return res.status(400).json({ message: "Password must be at least 8 characters, with uppercase, lowercase, and a number" });
      }

      const resetToken = await storage.getPasswordResetToken(token);
      if (!resetToken) {
        return res.status(400).json({ message: "Invalid or expired reset link" });
      }

      if (new Date() > new Date(resetToken.expiresAt)) {
        return res.status(400).json({ message: "Reset link has expired" });
      }

      // Hash new password and update
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateCompanyPassword(resetToken.companyId, hashedPassword);
      await storage.markPasswordResetTokenUsed(token);

      // Send confirmation email
      const company = await storage.getCompany(resetToken.companyId);
      if (company) {
        const resetDate = new Date().toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        });
        sendTemplatedEmail(
          "password_reset_confirmation",
          company.email,
          company.name || company.email,
          {
            customerName: company.name || company.firstName || "Customer",
            resetDate,
          },
          company.preferredLanguage || "en",
          "Password Reset Confirmation",
          undefined,
          company.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send password_reset_confirmation email:", err));
      }

      res.json({ message: "Password has been reset successfully" });
    } catch (error: any) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  app.get("/api/credits/transactions", isAuthenticated, async (req, res) => {
    try {
      const transactions = await storage.getCompanyTransactions(req.user!.id);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/credits/purchase", isAuthenticated, async (req, res) => {
    try {
      const { packageId } = req.body;
      
      if (!packageId) {
        return res.status(400).json({ message: "Package ID is required" });
      }

      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }

      const creditPackage = await storage.getCreditPackage(parseInt(packageId));
      if (!creditPackage || !creditPackage.isActive) {
        return res.status(400).json({ message: "Invalid or inactive package" });
      }

      const company = await storage.getCompany(req.user!.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      // Calculate price with discount
      const basePrice = parseFloat(creditPackage.totalPrice);
      const discountedPrice = creditPackage.discountPercent > 0 
        ? basePrice * (1 - creditPackage.discountPercent / 100) 
        : basePrice;

      // VAT calculation based on company profile
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const isVatExempted = !isBelgian && hasVatNumber;
      
      const vatRate = isVatExempted ? 0 : 0.21;
      const vatAmount = discountedPrice * vatRate;
      const totalAmount = discountedPrice + vatAmount;

      // Create Mollie payment
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const domains = process.env.REPLIT_DOMAINS.split(',');
        const primaryDomain = domains.find(d => d.includes('.replit.app')) || domains[0];
        if (primaryDomain) {
          baseUrl = `https://${primaryDomain}`;
        }
      } else if (!isProduction && process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }

      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalAmount.toFixed(2),
        },
        description: `Purchase ${creditPackage.credits} credits for HP Chiptuningfiles`,
        redirectUrl: `${baseUrl}/payment-status`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          companyId: company.id,
          credits: creditPackage.credits,
          packageId: creditPackage.id,
        },
      });

      // Store pending payment
      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: company.id,
        credits: creditPackage.credits,
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
      });

      res.json({ redirectUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("Credits purchase error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Pre Summer Promo purchase: buy N credits, get N free (double credits)
  app.post("/api/credits/pre-summer-purchase", isAuthenticated, async (req, res) => {
    try {
      const { packageId } = req.body;
      if (!packageId) return res.status(400).json({ message: "Package ID is required" });

      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (!mollieApiKey) return res.status(500).json({ message: "Payment system not configured" });

      const creditPackage = await storage.getCreditPackage(parseInt(packageId));
      if (!creditPackage || !creditPackage.isActive) return res.status(400).json({ message: "Invalid or inactive package" });

      const company = await storage.getCompany(req.user!.id);
      if (!company) return res.status(404).json({ message: "Company not found" });

      const basePrice = parseFloat(creditPackage.totalPrice);
      const discountedPrice = creditPackage.discountPercent > 0
        ? basePrice * (1 - creditPackage.discountPercent / 100)
        : basePrice;

      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const isVatExempted = !isBelgian && hasVatNumber;
      const vatRate = isVatExempted ? 0 : 0.21;
      const totalAmount = discountedPrice + discountedPrice * vatRate;

      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const domains = process.env.REPLIT_DOMAINS.split(",");
        const primaryDomain = domains.find((d) => d.includes(".replit.app")) || domains[0];
        if (primaryDomain) baseUrl = `https://${primaryDomain}`;
      } else if (!isProduction && process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }

      const bonusCredits = Number(creditPackage.credits);

      const payment = await mollieClient.payments.create({
        amount: { currency: "EUR", value: totalAmount.toFixed(2) },
        description: `Pre Summer Promo: ${creditPackage.credits} credits + ${bonusCredits} FREE for HP Chiptuningfiles`,
        redirectUrl: `${baseUrl}/payment-status`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          companyId: company.id,
          credits: creditPackage.credits,
          packageId: creditPackage.id,
          bonusCredits: String(bonusCredits),
          promoType: "pre-summer",
        },
      });

      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: company.id,
        credits: creditPackage.credits,
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
      });

      res.json({ redirectUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("Pre-summer purchase error:", error);
      res.status(500).json({ message: error.message || "Purchase failed" });
    }
  });

  // Check iFrame subscription status
  app.get("/api/iframe/status", isAuthenticated, async (req, res) => {
    try {
      const companyId = req.user!.id;
      // Check for any iFrame subscription invoice
      const invoices = await storage.getCompanyInvoices(companyId);
      const hasIframeSubscription = invoices.some(inv => 
        inv.description?.toLowerCase().includes("iframe")
      );
      res.json({ hasPurchased: hasIframeSubscription });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // iFrame Subscription Purchase - €349/year
  app.post("/api/iframe/purchase", isAuthenticated, async (req, res) => {
    try {
      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }

      const company = await storage.getCompany(req.user!.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      // iFrame subscription price: €349/year (excl. VAT)
      const basePrice = 349;
      
      // VAT calculation based on company profile
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const isVatExempted = !isBelgian && hasVatNumber;
      
      const vatRate = isVatExempted ? 0 : 0.21;
      const vatAmount = basePrice * vatRate;
      const totalAmount = basePrice + vatAmount;

      // Create Mollie payment
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const domains = process.env.REPLIT_DOMAINS.split(',');
        const primaryDomain = domains.find(d => d.includes('.replit.app')) || domains[0];
        if (primaryDomain) {
          baseUrl = `https://${primaryDomain}`;
        }
      } else if (!isProduction && process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }

      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalAmount.toFixed(2),
        },
        description: "iFrame Subscription 1 year - HP Chiptuningfiles",
        redirectUrl: `${baseUrl}/tools/iframe?purchase=success`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          type: "iframe_subscription",
          companyId: company.id.toString(),
          basePrice: basePrice.toString(),
          vatAmount: vatAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
        },
      });

      // Store pending payment (using credits=0 for iFrame subscription)
      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: company.id,
        credits: 0,
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
      });

      res.json({ redirectUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("iFrame purchase error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files", isAuthenticated, async (req, res) => {
    try {
      const orders = await storage.getCompanyFileOrders(req.user!.id);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id", isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id/ticket", isAuthenticated, async (req, res) => {
    try {
      const fileOrderId = parseInt(req.params.id);
      const order = await storage.getFileOrder(fileOrderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const ticket = await storage.getTicketByFileOrderId(fileOrderId);
      if (!ticket) {
        return res.json(null);
      }
      
      const messages = await storage.getTicketMessages(ticket.id);
      const company = await storage.getCompany(ticket.companyId);
      
      const allMessages = [
        {
          id: 0,
          message: ticket.message,
          isAdmin: false,
          senderName: company?.name || company?.firstName || "Customer",
          attachments: ticket.attachments || [],
          createdAt: ticket.createdAt,
        },
        ...messages.map(m => ({
          id: m.id,
          message: m.message,
          isAdmin: m.isAdmin,
          senderName: m.senderName || (m.isAdmin ? "Admin" : company?.name || "Customer"),
          attachments: m.attachments || [],
          createdAt: m.createdAt,
        })),
      ];
      
      res.json({
        id: ticket.id,
        subject: ticket.subject,
        status: ticket.status,
        messages: allMessages,
      });
    } catch (error: any) {
      console.error("Get linked ticket error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/files/upload", isAuthenticated, upload.any(), async (req, res) => {
    try {
      // Handle multiple file uploads - find the main file and additional files
      const files = req.files as Express.Multer.File[] | undefined;
      const mainFile = files?.find(f => f.fieldname === "file");
      const additionalFiles = files?.filter(f => f.fieldname.startsWith("additionalFile")) || [];
      
      if (!mainFile) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Use mainFile instead of req.file for the rest of the handler
      const req_file = mainFile;

      const {
        vehicleMake,
        vehicleModel,
        vehicleGeneration,
        engine,
        vin,
        ecuType,
        toolUsed,
        tuningStage,
        options,
        additionalComments,
        engineHP,
        engineKW,
        vehicleYear,
        gearbox,
        licensePlate,
        fuelType,
        readMethod,
        hardwareNumber,
        softwareNumber,
        serviceTimeframe,
        onDyno,
        serviceInfo,
      } = req.body;

      // Parse tuningStage - support both new JSON array format and legacy single string
      let parsedGroups: number[] = [];
      let tuningStageToStore = tuningStage;
      let isLegacyFormat = false;
      
      try {
        const parsed = JSON.parse(tuningStage);
        if (Array.isArray(parsed)) {
          parsedGroups = parsed.map((id: any) => parseInt(id)).filter((id: number) => !isNaN(id));
        }
      } catch {
        // Legacy format - treat as single stage string (backward compatibility)
        isLegacyFormat = true;
      }

      // Fetch tuning groups for credit calculation
      const allTuningGroups = await storage.getAllTuningGroups();
      
      // Handle legacy format by keeping the string as-is with hardcoded prices
      let groupCredits = 0;
      let selectedGroups: typeof allTuningGroups = [];
      
      if (isLegacyFormat || parsedGroups.length === 0) {
        // Legacy format - use hardcoded stage prices
        const legacyStagePrices: Record<string, number> = { stage1: 3, stage2: 5, original: 2 };
        groupCredits = legacyStagePrices[tuningStage] || 3;
        tuningStageToStore = tuningStage; // Keep original string format
      } else {
        // New format - calculate from selected groups
        selectedGroups = allTuningGroups.filter(g => parsedGroups.includes(g.id));
        groupCredits = selectedGroups.reduce((sum, g) => sum + parseFloat(g.credits), 0);
        
        if (selectedGroups.length === 0) {
          return res.status(400).json({ message: "At least one tuning group must be selected" });
        }
      }
      
      // Fetch tuning options to calculate option credits
      const parsedOptions = options ? JSON.parse(options) : [];
      const allTuningOptions = await storage.getAllTuningOptions();
      const selectedOptionObjs = allTuningOptions.filter(o => parsedOptions.includes(o.id));
      const optionCredits = selectedOptionObjs.reduce((sum, o) => sum + parseFloat(o.credits), 0);
      
      const creditsRequired = groupCredits + optionCredits;

      const company = await storage.getCompany(req.user!.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const currentBalance = parseFloat(String(company.creditBalance)) || 0;
      if (currentBalance < creditsRequired) {
        return res.status(400).json({ 
          message: `Insufficient credits. Required: ${creditsRequired}, Available: ${currentBalance}` 
        });
      }

      // Upload main file to Object Storage
      // Read file from disk since we're using diskStorage (not memoryStorage)
      const fileBuffer = fs.readFileSync(req_file.path);
      const originalFileUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "original-files",
        req_file.originalname
      );
      // Clean up local temp file
      fs.unlinkSync(req_file.path);
      
      // Upload additional files to Object Storage
      const additionalFileUrls: string[] = [];
      for (const additionalFile of additionalFiles) {
        try {
          const addFileBuffer = fs.readFileSync(additionalFile.path);
          const addFileUrl = await objectStorageService.uploadBuffer(
            addFileBuffer,
            "original-files/additional",
            additionalFile.originalname
          );
          additionalFileUrls.push(addFileUrl);
          fs.unlinkSync(additionalFile.path);
        } catch (err) {
          console.error(`Failed to upload additional file ${additionalFile.originalname}:`, err);
          // Clean up temp file even if upload fails
          try { fs.unlinkSync(additionalFile.path); } catch {}
        }
      }

      // Use actual decimal credits (no rounding)
      const creditsToDeduct = creditsRequired;
      const newBalance = currentBalance - creditsToDeduct;
      await storage.updateCompanyCredits(company.id, newBalance);

      // Create description with selected group names or legacy stage label
      let serviceDescription: string;
      if (isLegacyFormat) {
        const stageLabels: Record<string, string> = { stage1: "Stage 1", stage2: "Stage 2", original: "Original" };
        serviceDescription = stageLabels[tuningStage] || tuningStage;
      } else {
        serviceDescription = selectedGroups.map(g => g.name).join(", ");
      }
      await storage.createCreditTransaction({
        companyId: company.id,
        amount: -creditsToDeduct,
        type: "usage",
        description: `File order: ${vehicleMake} ${vehicleModel} - ${serviceDescription}`,
        balanceAfter: newBalance,
      });

      const order = await storage.createFileOrder({
        companyId: company.id,
        vehicleMake,
        vehicleModel,
        vehicleGeneration: vehicleGeneration || null,
        engine: engine || null,
        vin: vin || null,
        ecuType: ecuType || null,
        toolUsed: toolUsed || null,
        tuningStage,
        options: parsedOptions,
        additionalComments: additionalComments || null,
        originalFileName: req_file.originalname,
        originalFileUrl,
        additionalFileUrls: additionalFileUrls,
        modifiedFileUrl: null,
        status: "pending",
        creditsUsed: creditsToDeduct,
        engineHP: engineHP || null,
        engineKW: engineKW || null,
        vehicleYear: vehicleYear || null,
        gearbox: gearbox || null,
        licensePlate: licensePlate || null,
        fuelType: fuelType || null,
        readMethod: readMethod || null,
        hardwareNumber: hardwareNumber || null,
        softwareNumber: softwareNumber || null,
        serviceTimeframe: serviceTimeframe || null,
        onDyno: onDyno || null,
        serviceInfo: serviceInfo || null,
      });

      // Create notification for all admin users
      await storage.createNotificationsForAdmins({
        title: "New File Request",
        message: `New order #${order.id}: ${vehicleMake} ${vehicleModel} - ${serviceDescription} from ${company.name || company.email}`,
        type: "new_order",
        isRead: false,
        relatedId: order.id,
      });

      // Broadcast to connected admin WebSocket clients
      broadcastToAdmins({
        type: "new_order",
        orderId: order.id,
        vehicle: `${vehicleMake} ${vehicleModel}`,
        service: serviceDescription,
        company: company.name || company.email,
        timestamp: new Date().toISOString(),
      });

      // Send order_placed_customer email to customer
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      sendTemplatedEmail(
        "order_placed_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || company.firstName || "Customer",
          orderId: order.id.toString(),
          vehicleMake,
          vehicleModel,
          engine: engine || "N/A",
          ecuType: ecuType || "N/A",
          creditsUsed: creditsToDeduct.toString(),
        },
        company.preferredLanguage || "en",
        "View Order",
        `${baseUrl}/file-services`,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send customer order email:", err));
      
      // Send order_placed_admin email to all admins
      const admins = await storage.getAdminCompanies();
      for (const admin of admins) {
        sendTemplatedEmail(
          "order_placed_admin",
          admin.email,
          admin.name || admin.email,
          {
            orderId: order.id.toString(),
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
            vehicleMake,
            vehicleModel,
            engine: engine || "N/A",
            ecuType: ecuType || "N/A",
            creditsUsed: creditsToDeduct.toString(),
          },
          admin.preferredLanguage || "en",
          "View Order",
          `${baseUrl}/admin/orders`,
          admin.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send admin order email:", err));
      }

      res.status(201).json({ order, newBalance });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id/download", isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (order.status !== "completed" || !order.modifiedFileUrl) {
        return res.status(400).json({ message: "Modified file not available" });
      }
      
      const originalFilename = order.modifiedFileName || order.originalFileName || "modified-file.bin";
      const zipFilename = originalFilename.replace(/\.[^/.]+$/, "") + ".zip";
      
      // Handle Object Storage paths vs legacy local paths
      if (order.modifiedFileUrl.startsWith("/objects/")) {
        const file = await objectStorageService.getFile(order.modifiedFileUrl);
        const [fileBuffer] = await file.download();
        const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
        
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
        res.setHeader("Content-Length", zipBuffer.length);
        res.send(zipBuffer);
      } else {
        // Legacy local file path - check if file exists
        if (fs.existsSync(order.modifiedFileUrl)) {
          const fileBuffer = fs.readFileSync(order.modifiedFileUrl);
          const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
          
          res.setHeader("Content-Type", "application/zip");
          res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
          res.setHeader("Content-Length", zipBuffer.length);
          res.send(zipBuffer);
        } else {
          return res.status(404).json({ message: "File not found on server" });
        }
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "File not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "File storage is temporarily unavailable" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id/download-original", isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (!order.originalFileUrl) {
        return res.status(400).json({ message: "Original file not available" });
      }
      const originalFilename = order.originalFileName || "original-file.bin";
      const zipFilename = originalFilename.replace(/\.[^/.]+$/, "") + ".zip";
      
      // Handle Object Storage paths vs legacy local paths
      if (order.originalFileUrl.startsWith("/objects/")) {
        const file = await objectStorageService.getFile(order.originalFileUrl);
        const [fileBuffer] = await file.download();
        const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
        
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
        res.setHeader("Content-Length", zipBuffer.length);
        res.send(zipBuffer);
      } else {
        // Legacy local file path - check if file exists
        if (fs.existsSync(order.originalFileUrl)) {
          const fileBuffer = fs.readFileSync(order.originalFileUrl);
          const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
          
          res.setHeader("Content-Type", "application/zip");
          res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
          res.setHeader("Content-Length", zipBuffer.length);
          res.send(zipBuffer);
        } else {
          return res.status(404).json({ message: "File not found on server" });
        }
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "File not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "File storage is temporarily unavailable" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id/download-extra/:index", isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const extraFiles = order.extraFiles as Array<{ url: string; name: string }> || [];
      const index = parseInt(req.params.index);
      
      if (index < 0 || index >= extraFiles.length) {
        return res.status(404).json({ message: "Extra file not found" });
      }
      
      const extraFile = extraFiles[index];
      const originalFilename = extraFile.name || `extra-file-${index}.bin`;
      const zipFilename = originalFilename.replace(/\.[^/.]+$/, "") + ".zip";
      
      if (extraFile.url.startsWith("/objects/")) {
        const file = await objectStorageService.getFile(extraFile.url);
        const [fileBuffer] = await file.download();
        const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
        
        res.setHeader("Content-Type", "application/zip");
        res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
        res.setHeader("Content-Length", zipBuffer.length);
        res.send(zipBuffer);
      } else {
        const filePath = extraFile.url.startsWith("/") ? extraFile.url.slice(1) : extraFile.url;
        if (fs.existsSync(filePath)) {
          const fileBuffer = fs.readFileSync(filePath);
          const zipBuffer = await createZipArchive(fileBuffer, originalFilename);
          
          res.setHeader("Content-Type", "application/zip");
          res.setHeader("Content-Disposition", `attachment; filename="${zipFilename}"`);
          res.setHeader("Content-Length", zipBuffer.length);
          res.send(zipBuffer);
        } else {
          return res.status(404).json({ message: "File not found on server" });
        }
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "File not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "File storage is temporarily unavailable" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/files/:id/download-dynograph", isAuthenticated, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (!order.dynographUrl) {
        return res.status(400).json({ message: "Dynograph not available" });
      }
      
      const filename = order.dynographName || "dynograph.png";
      
      if (order.dynographUrl.startsWith("/objects/")) {
        const file = await objectStorageService.getFile(order.dynographUrl);
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        await objectStorageService.downloadObject(file, res);
      } else {
        const filePath = order.dynographUrl.startsWith("/") ? order.dynographUrl.slice(1) : order.dynographUrl;
        if (fs.existsSync(filePath)) {
          res.download(filePath, filename);
        } else {
          return res.status(404).json({ message: "File not found on server" });
        }
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "File not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "File storage is temporarily unavailable" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/files/contact-admin", isAuthenticated, upload.array("attachments", 5), async (req, res) => {
    try {
      const { fileOrderId, message } = req.body;
      const companyId = req.user!.id;
      
      if (!message || !message.trim()) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const order = await storage.getFileOrder(parseInt(fileOrderId));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (order.companyId !== companyId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const attachments: { name: string; url: string }[] = [];
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files) {
          attachments.push({
            name: file.originalname,
            url: `/uploads/${file.filename}`,
          });
        }
      }
      
      const company = await storage.getCompany(companyId);
      const allCompanies = await storage.getAllCompanies();
      const adminUsers = allCompanies.filter(c => c.isAdmin);
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      const existingTicket = await storage.getTicketByFileOrderId(order.id);
      
      if (existingTicket) {
        const ticketMessage = await storage.createTicketMessage({
          ticketId: existingTicket.id,
          message: `<p>${message.trim()}</p>`,
          isAdmin: false,
          attachments,
        });
        
        if (existingTicket.status === "closed") {
          await storage.updateSupportTicketStatus(existingTicket.id, "open");
        }
        
        await storage.createNotificationsForAdmins({
          title: "New Message on File Service Ticket",
          message: `Customer replied to Order #${order.id}: ${order.vehicleMake} ${order.vehicleModel}`,
          type: "support_ticket",
          isRead: false,
          relatedId: existingTicket.id,
        });
        
        broadcastToAdmins({
          type: "new_ticket_message",
          ticketId: existingTicket.id,
          orderId: order.id,
          vehicle: `${order.vehicleMake} ${order.vehicleModel}`,
          company: company?.name || company?.email || "Customer",
          timestamp: new Date().toISOString(),
        });
        
        res.status(200).json({ ticket: existingTicket, message: "Message sent successfully" });
      } else {
        const subject = `Question about Order #${order.id} - ${order.vehicleMake} ${order.vehicleModel}`;
        
        const ticket = await storage.createSupportTicket({
          companyId,
          category: "fileservice",
          subject,
          message: `<p>${message.trim()}</p>`,
          fileOrderId: order.id,
          attachments,
          status: "open",
        });
        
        await storage.createNotificationsForAdmins({
          title: "New File Service Message",
          message: `Customer sent a message about Order #${order.id}: ${order.vehicleMake} ${order.vehicleModel}`,
          type: "support_ticket",
          isRead: false,
          relatedId: ticket.id,
        });
        
        broadcastToAdmins({
          type: "new_support_ticket",
          ticketId: ticket.id,
          orderId: order.id,
          subject: subject,
          vehicle: `${order.vehicleMake} ${order.vehicleModel}`,
          company: company?.name || company?.email || "Customer",
          timestamp: new Date().toISOString(),
        });
        
        for (const admin of adminUsers) {
          sendTemplatedEmail(
            "ticket_created_admin",
            admin.email,
            admin.name || admin.email,
            {
              ticketId: ticket.id.toString(),
              ticketSubject: subject,
              customerName: company?.name || company?.firstName || "Customer",
              customerEmail: company?.email || "",
              orderId: order.id.toString(),
              vehicleMake: order.vehicleMake,
              vehicleModel: order.vehicleModel,
              message: message.trim().substring(0, 200),
            },
            admin.preferredLanguage || "en",
            "View Ticket",
            `${baseUrl}/admin/support`,
            admin.id
          ).catch(err => console.error("[EMAIL ERROR] Failed to send ticket_created_admin email:", err));
        }
        
        if (company) {
          sendTemplatedEmail(
            "ticket_created_customer",
            company.email,
            company.name || company.email,
            {
              customerName: company.name || company.firstName || "Customer",
              ticketId: ticket.id.toString(),
              ticketSubject: subject,
              orderId: order.id.toString(),
            },
            company.preferredLanguage || "en",
            "View Ticket",
            `${baseUrl}/support`,
            company.id
          ).catch(err => console.error("[EMAIL ERROR] Failed to send ticket_created_customer email:", err));
        }
        
        res.status(201).json({ ticket, message: "Message sent successfully" });
      }
    } catch (error: any) {
      console.error("Contact admin error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Online Activity endpoints
  app.get("/api/admin/debug/outbound-ip", isAdmin, async (_req, res) => {
    const probes = [
      "https://api.ipify.org?format=json",
      "https://ifconfig.me/ip",
      "https://icanhazip.com",
    ];
    const results: any[] = [];
    for (const url of probes) {
      const startedAt = Date.now();
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const r = await fetch(url, { signal: ctrl.signal });
        clearTimeout(t);
        const body = (await r.text()).trim();
        results.push({ url, status: r.status, ms: Date.now() - startedAt, body: body.slice(0, 200) });
      } catch (err: any) {
        results.push({ url, error: String(err?.message || err), ms: Date.now() - startedAt });
      }
    }
    let evcDirect: any = null;
    const evcStart = Date.now();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch("https://evc.de/services/api_resellercredits2.asp?apiid=test&verb=help&bPureJson=1", { signal: ctrl.signal });
      clearTimeout(t);
      const body = (await r.text()).slice(0, 200);
      evcDirect = { status: r.status, ms: Date.now() - evcStart, body };
    } catch (err: any) {
      evcDirect = { error: String(err?.message || err), ms: Date.now() - evcStart };
    }
    res.json({ outboundIpProbes: results, evcDirectTest: evcDirect });
  });

  app.get("/api/admin/online-activity", isAdmin, async (req, res) => {
    try {
      const search = req.query.search as string | undefined;
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const sessions = await storage.getUserSessions({ search, limit, offset });
      res.json(sessions);
    } catch (error: any) {
      console.error("[ADMIN] Get online activity error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/online-activity/active", isAdmin, async (req, res) => {
    try {
      const sessions = await storage.getActiveSessions();
      res.json(sessions);
    } catch (error: any) {
      console.error("[ADMIN] Get active sessions error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies", isAdmin, async (req, res) => {
    try {
      const companiesWithActivity = await storage.getAllCompaniesWithLastPurchase();
      res.json(companiesWithActivity);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/companies/fix-country-codes", isAdmin, async (req, res) => {
    try {
      const result = await storage.fixCompanyCountryCodes();
      res.json({
        message: `Fixed ${result.fixed} companies with 2-letter country codes`,
        ...result
      });
    } catch (error: any) {
      console.error("[ADMIN] Fix country codes error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id", isAdmin, async (req, res) => {
    try {
      const company = await storage.getCompany(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      const { password, ...safeCompany } = company;
      res.json(safeCompany);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/companies/:id", isAdmin, async (req, res) => {
    try {
      const { name, email, firstName, lastName, country, street, houseNumber, postalCode, city, phone, vatNumber, customerType, status, creditBalance } = req.body;
      
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (country !== undefined) updateData.country = country;
      if (street !== undefined) updateData.street = street;
      if (houseNumber !== undefined) updateData.houseNumber = houseNumber;
      if (postalCode !== undefined) updateData.postalCode = postalCode;
      if (city !== undefined) updateData.city = city;
      if (phone !== undefined) updateData.phone = phone;
      if (vatNumber !== undefined) updateData.vatNumber = vatNumber;
      if (customerType !== undefined) updateData.customerType = customerType;
      if (status !== undefined) updateData.status = status;
      if (creditBalance !== undefined) updateData.creditBalance = creditBalance;

      const company = await storage.updateCompanyProfile(parseInt(req.params.id), updateData);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      const { password, ...safeCompany } = company;
      res.json(safeCompany);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/companies/:id/status", isAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["active", "suspended"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const company = await storage.updateCompanyStatus(parseInt(req.params.id), status);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      const { password, ...safeCompany } = company;
      res.json(safeCompany);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id/transactions", isAdmin, async (req, res) => {
    try {
      const transactions = await storage.getCompanyTransactions(parseInt(req.params.id), 100);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id/orders", isAdmin, async (req, res) => {
    try {
      const orders = await storage.getCompanyFileOrders(parseInt(req.params.id));
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id/tickets", isAdmin, async (req, res) => {
    try {
      const tickets = await storage.getCompanySupportTickets(parseInt(req.params.id));
      res.json(tickets);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id/invoices", isAdmin, async (req, res) => {
    try {
      const invoices = await storage.getCompanyInvoices(parseInt(req.params.id));
      res.json(invoices);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/companies/:id/evc-balance", isAdmin, async (req, res) => {
    try {
      const company = await storage.getCompany(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      if (!company.evcCustomerNumber) {
        return res.json({ linked: false, balance: 0 });
      }
      
      console.log(`[EVC] Fetching balance for customer ${company.evcCustomerNumber}`);
      const result = await evcApi.getCustomerBalance(company.evcCustomerNumber);
      console.log(`[EVC] Balance returned: ${result.balance}, message: ${result.message}`);
      
      if (result.balance !== null) {
        await storage.updateCompanyProfile(company.id, { evcCreditsBalance: result.balance });
      }
      
      res.json({ 
        linked: true, 
        evcCustomerNumber: company.evcCustomerNumber,
        balance: result.balance ?? company.evcCreditsBalance ?? 0 
      });
    } catch (error: any) {
      console.error("[EVC] Admin balance fetch error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin EVC Credits Management - Add or deduct credits from customer's EVC account
  app.post("/api/admin/companies/:id/evc-credits", isAdmin, async (req, res) => {
    try {
      const company = await storage.getCompany(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      if (!company.evcCustomerNumber) {
        return res.status(400).json({ message: "Company has no EVC account linked" });
      }
      
      const { amount } = req.body;
      if (!amount || isNaN(parseInt(amount))) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      
      const creditAmount = parseInt(amount);
      
      console.log(`[EVC] Admin ${creditAmount > 0 ? 'adding' : 'deducting'} ${Math.abs(creditAmount)} credits for customer ${company.evcCustomerNumber}`);
      
      // Use EVC API to add credits (negative for deduction)
      const result = await evcApi.addCreditsToCustomer(company.evcCustomerNumber, creditAmount);
      
      if (!result.success) {
        return res.status(400).json({ message: result.message || "Failed to update EVC credits" });
      }
      
      // Fetch updated balance
      const balanceResult = await evcApi.getCustomerBalance(company.evcCustomerNumber);
      const newBalance = balanceResult.balance ?? company.evcCreditsBalance ?? 0;
      
      // Update stored balance
      await storage.updateCompanyProfile(company.id, { evcCreditsBalance: newBalance });
      
      console.log(`[EVC] Credits updated successfully. New balance: ${newBalance}`);
      
      // Send email and notification for EVC credit changes
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      const emailType = creditAmount > 0 ? "credits_added" : "credits_deducted";
      const adminEmailType = creditAmount > 0 ? "credits_added_admin" : "credits_deducted_admin";
      const adminUser = req.user!;
      const adminName = adminUser.name || adminUser.firstName || adminUser.email;
      const description = `EVC credits ${creditAmount > 0 ? 'added' : 'deducted'} by admin`;
      
      // Send email to customer
      sendTemplatedEmail(
        emailType,
        company.email,
        company.name || company.firstName || "Customer",
        {
          customerName: company.name || company.firstName || "Customer",
          creditAmount: Math.abs(creditAmount).toString(),
          newBalance: newBalance.toString(),
          reason: description,
        },
        company.preferredLanguage || "en",
        "View Account",
        `${baseUrl}/credits`,
        company.id
      ).catch(err => console.error(`[EMAIL ERROR] Failed to send ${emailType} EVC email:`, err));
      
      // Send email to all admins
      const allCompanies = await storage.getAllCompanies();
      const adminUsers = allCompanies.filter(c => c.isAdmin);
      for (const admin of adminUsers) {
        sendTemplatedEmail(
          adminEmailType as any,
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
            creditAmount: Math.abs(creditAmount).toString(),
            newBalance: newBalance.toString(),
            reason: description,
            adminName,
          },
          admin.preferredLanguage || "en",
          "View Customer",
          `${baseUrl}/admin/companies/${company.id}`,
          admin.id
        ).catch(err => console.error(`[EMAIL ERROR] Failed to send ${adminEmailType} EVC email:`, err));
      }
      
      // Create in-app notification for customer
      const notificationTitle = creditAmount > 0 ? "EVC Credits Added" : "EVC Credits Deducted";
      const notificationMessage = creditAmount > 0 
        ? `${Math.abs(creditAmount)} EVC credits have been added to your account. New EVC balance: ${newBalance} credits.`
        : `${Math.abs(creditAmount)} EVC credits have been deducted from your account. New EVC balance: ${newBalance} credits.`;
      
      await storage.createNotification({
        companyId: company.id,
        title: notificationTitle,
        message: notificationMessage,
        type: creditAmount > 0 ? "evc_credit_added" : "evc_credit_deducted",
      });
      
      // Real-time broadcast to customer
      broadcastToCustomer(company.id, {
        type: creditAmount > 0 ? "credits_added" : "credits_deducted",
        creditType: "evc",
        amount: Math.abs(creditAmount),
        newBalance: newBalance,
        timestamp: new Date().toISOString(),
      });
      
      // Create in-app notifications for all admins
      const adminNotificationTitle = creditAmount > 0 ? "EVC Credits Added to Customer" : "EVC Credits Deducted from Customer";
      const adminNotificationMessage = creditAmount > 0 
        ? `${Math.abs(creditAmount)} EVC credits added to ${company.name || company.email}. New EVC balance: ${newBalance} credits.`
        : `${Math.abs(creditAmount)} EVC credits deducted from ${company.name || company.email}. New EVC balance: ${newBalance} credits.`;
      
      await storage.createNotificationsForAdmins({
        title: adminNotificationTitle,
        message: adminNotificationMessage,
        type: creditAmount > 0 ? "admin_evc_credit_added" : "admin_evc_credit_deducted",
      });
      
      res.json({ 
        success: true, 
        newBalance,
        message: `Successfully ${creditAmount > 0 ? 'added' : 'deducted'} ${Math.abs(creditAmount)} EVC credits`
      });
    } catch (error: any) {
      console.error("[EVC] Admin credit change error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin Accounts Management
  app.get("/api/admin/admin-accounts", isAdmin, async (req, res) => {
    try {
      const companies = await storage.getAllCompanies();
      const admins = companies
        .filter(c => c.isAdmin)
        .map(({ password, ...admin }) => admin);
      res.json(admins);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/admin-accounts", isAdmin, async (req, res) => {
    try {
      const { email, password, firstName, lastName, name, preferredLanguage } = req.body;
      
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      const existing = await storage.getCompanyByEmail(email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const admin = await storage.createCompany({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        name: name || "",
        preferredLanguage: preferredLanguage || "en",
        isAdmin: true,
        customerType: "private",
        country: "",
        street: "",
        houseNumber: "",
        postalCode: "",
        city: "",
      });
      
      const { password: _, ...safeAdmin } = admin;
      
      // Send welcome email to new admin
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      sendTemplatedEmail(
        "admin_account_created",
        admin.email,
        admin.firstName || admin.email,
        {
          adminName: `${admin.firstName} ${admin.lastName}`,
          adminEmail: admin.email,
          loginLink: `${baseUrl}/auth`,
        },
        admin.preferredLanguage || "en",
        "Login to Admin Panel",
        `${baseUrl}/auth`,
        admin.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send admin_account_created email:", err));
      
      res.status(201).json(safeAdmin);
    } catch (error: any) {
      console.error("Create admin error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/admin/admin-accounts/:id", isAdmin, async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const { firstName, lastName, name, preferredLanguage, password } = req.body;
      
      const existingAdmin = await storage.getCompany(adminId);
      if (!existingAdmin || !existingAdmin.isAdmin) {
        return res.status(404).json({ message: "Admin account not found" });
      }
      
      const updateData: any = {};
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (name !== undefined) updateData.name = name;
      if (preferredLanguage !== undefined) updateData.preferredLanguage = preferredLanguage;
      if (password) {
        updateData.password = await bcrypt.hash(password, 10);
      }
      
      const updated = await storage.updateCompanyProfile(adminId, updateData);
      if (!updated) {
        return res.status(404).json({ message: "Admin account not found" });
      }
      
      const { password: _, ...safeAdmin } = updated;
      res.json(safeAdmin);
    } catch (error: any) {
      console.error("Update admin error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/admin-accounts/:id", isAdmin, async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const currentUser = req.user as Company;
      
      if (currentUser.id === adminId) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }
      
      const adminToDelete = await storage.getCompany(adminId);
      if (!adminToDelete || !adminToDelete.isAdmin) {
        return res.status(404).json({ message: "Admin account not found" });
      }
      
      // Store admin details before deletion for email
      const adminEmail = adminToDelete.email;
      const adminName = `${adminToDelete.firstName} ${adminToDelete.lastName}`;
      const adminPreferredLanguage = adminToDelete.preferredLanguage || "en";
      
      // Delete the admin account
      await storage.deleteCompany(adminId);
      
      // Send notification email about account deletion
      sendTemplatedEmail(
        "admin_account_deleted",
        adminEmail,
        adminName,
        {
          adminName,
          adminEmail,
        },
        adminPreferredLanguage,
        undefined,
        undefined,
        undefined
      ).catch(err => console.error("[EMAIL ERROR] Failed to send admin_account_deleted email:", err));
      
      res.json({ message: "Admin account deleted successfully" });
    } catch (error: any) {
      console.error("Delete admin error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/invoices/:id/download", isAuthenticated, async (req, res) => {
    try {
      const invoice = await storage.getInvoice(parseInt(req.params.id));
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      
      // Only allow download by the company owner or admin
      if (!req.user!.isAdmin && invoice.companyId !== req.user!.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Check if object storage is configured
      const objectStorageConfigured = !!process.env.PRIVATE_OBJECT_DIR;
      
      // Helper to generate PDF and return buffer directly (avoids eventual consistency issues)
      const generateAndReturnBuffer = async (): Promise<Buffer> => {
        console.log(`[Invoice] Generating PDF buffer for ${invoice.invoiceNumber}`);
        const pdfBuffer = await generateInvoicePdfBuffer(invoice);
        
        // Also upload to object storage in background for future downloads (only if configured)
        if (objectStorageConfigured) {
          (async () => {
            try {
              const filename = `invoice-${invoice.invoiceNumber}.pdf`;
              const objectPath = await objectStorageService.uploadBuffer(pdfBuffer, "invoices", filename);
              await storage.updateInvoicePdfUrl(invoice.id, objectPath);
              console.log(`[Invoice] Successfully stored ${invoice.invoiceNumber} to object storage: ${objectPath}`);
            } catch (uploadErr) {
              console.error(`[Invoice] Background upload failed for ${invoice.invoiceNumber}:`, uploadErr);
              // Don't throw - the user still gets their PDF
            }
          })();
        }
        
        return pdfBuffer;
      };
      
      // Determine if we need to regenerate/migrate the PDF
      const needsRegeneration = !invoice.pdfUrl || invoice.pdfUrl.startsWith("/uploads/");
      let pdfBuffer: Buffer | null = null;
      
      if (needsRegeneration) {
        console.log(`[Invoice] Migrating ${invoice.invoiceNumber} from legacy storage to object storage`);
        pdfBuffer = await generateAndReturnBuffer();
      } else if (invoice.pdfUrl?.startsWith("/objects/") && objectStorageConfigured) {
        // Try to get from object storage (only if configured)
        try {
          const file = await objectStorageService.getFile(invoice.pdfUrl);
          const [metadata] = await file.getMetadata();
          
          // Set headers and stream from object storage
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
          if (metadata.size) {
            res.setHeader("Content-Length", metadata.size);
          }
          
          // Use pipeline for proper error handling
          const { pipeline } = await import("stream/promises");
          try {
            await pipeline(file.createReadStream(), res);
            return; // Successfully streamed
          } catch (streamErr) {
            console.error(`[Invoice] Stream error for ${invoice.invoiceNumber}:`, streamErr);
            // If headers already sent, we can only destroy
            if (res.headersSent) {
              res.destroy();
              return;
            }
            // Fall through to regeneration
          }
        } catch (objError) {
          if (objError instanceof ObjectNotFoundError) {
            console.log(`[Invoice] Object not found for ${invoice.invoiceNumber}, regenerating...`);
          } else if (objError instanceof ObjectStorageNotConfiguredError) {
            console.log(`[Invoice] Object storage not configured, generating ${invoice.invoiceNumber} on-demand...`);
          } else {
            console.error(`[Invoice] Object storage error for ${invoice.invoiceNumber}:`, objError);
          }
          // Fall through to regeneration
        }
        
        // If we reach here, regenerate the PDF
        pdfBuffer = await generateAndReturnBuffer();
      } else if (invoice.pdfUrl?.startsWith("/objects/") && !objectStorageConfigured) {
        // Object storage URL but not configured - regenerate without storing
        console.log(`[Invoice] Object storage not configured for ${invoice.invoiceNumber}, generating PDF on-demand...`);
        pdfBuffer = await generateAndReturnBuffer();
      } else {
        // Unknown path format - regenerate
        console.log(`[Invoice] Unknown path format for ${invoice.invoiceNumber}, regenerating...`);
        pdfBuffer = await generateAndReturnBuffer();
      }
      
      // Send the buffer directly if we have one
      if (pdfBuffer) {
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
        res.setHeader("Content-Length", pdfBuffer.length);
        res.send(pdfBuffer);
      }
    } catch (error: any) {
      console.error(`[Invoice] Unexpected download error:`, error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to download invoice" });
      } else {
        res.destroy();
      }
    }
  });

  app.get("/api/my-invoices", isAuthenticated, async (req, res) => {
    try {
      const invoices = await storage.getCompanyInvoices(req.user!.id);
      res.json(invoices);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/companies/:id/credits", isAdmin, async (req, res) => {
    try {
      const { amount, description } = req.body;
      if (typeof amount !== "number" || amount === 0) {
        return res.status(400).json({ message: "Invalid credit amount" });
      }

      const company = await storage.getCompany(parseInt(req.params.id));
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      // Convert to number to avoid string concatenation
      const newBalance = (Number(company.creditBalance) || 0) + amount;
      if (newBalance < 0) {
        return res.status(400).json({ message: "Cannot reduce balance below zero" });
      }
      
      await storage.updateCompanyCredits(company.id, newBalance);

      const transactionType = amount > 0 ? "admin_grant" : "admin_deduction";
      const defaultDescription = amount > 0 
        ? `Admin granted ${amount} credits` 
        : `Admin deducted ${Math.abs(amount)} credits`;

      const transaction = await storage.createCreditTransaction({
        companyId: company.id,
        amount,
        type: transactionType,
        description: description || defaultDescription,
        balanceAfter: newBalance,
      });

      // Send email notification to customer about credit change
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      const emailType = amount > 0 ? "credits_added" : "credits_deducted";
      const adminEmailType = amount > 0 ? "credits_added_admin" : "credits_deducted_admin";
      const adminUser = req.user!;
      const adminName = adminUser.name || adminUser.firstName || adminUser.email;
      
      // Send email to customer
      sendTemplatedEmail(
        emailType,
        company.email,
        company.name || company.firstName || "Customer",
        {
          customerName: company.name || company.firstName || "Customer",
          creditAmount: Math.abs(amount).toString(),
          newBalance: newBalance.toString(),
          reason: description || defaultDescription,
        },
        company.preferredLanguage || "en",
        "View Account",
        `${baseUrl}/credits`,
        company.id
      ).catch(err => console.error(`[EMAIL ERROR] Failed to send ${emailType} email:`, err));
      
      // Send email to all admins
      const allCompanies = await storage.getAllCompanies();
      const adminUsers = allCompanies.filter(c => c.isAdmin);
      for (const admin of adminUsers) {
        sendTemplatedEmail(
          adminEmailType as any,
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
            creditAmount: Math.abs(amount).toString(),
            newBalance: newBalance.toString(),
            reason: description || defaultDescription,
            adminName,
          },
          admin.preferredLanguage || "en",
          "View Customer",
          `${baseUrl}/admin/companies/${company.id}`,
          admin.id
        ).catch(err => console.error(`[EMAIL ERROR] Failed to send ${adminEmailType} email:`, err));
      }
      
      // Create in-app notification for customer
      const notificationTitle = amount > 0 ? "Credits Added" : "Credits Deducted";
      const notificationMessage = amount > 0 
        ? `${Math.abs(amount)} credits have been added to your account. New balance: ${newBalance} credits.`
        : `${Math.abs(amount)} credits have been deducted from your account. New balance: ${newBalance} credits.`;
      
      await storage.createNotification({
        companyId: company.id,
        title: notificationTitle,
        message: notificationMessage,
        type: amount > 0 ? "credit_added" : "credit_deducted",
        relatedId: transaction.id,
      });
      
      // Create in-app notifications for all admins
      const adminNotificationTitle = amount > 0 ? "Credits Added to Customer" : "Credits Deducted from Customer";
      const adminNotificationMessage = amount > 0 
        ? `${Math.abs(amount)} credits added to ${company.name || company.email}. New balance: ${newBalance} credits.`
        : `${Math.abs(amount)} credits deducted from ${company.name || company.email}. New balance: ${newBalance} credits.`;
      
      await storage.createNotificationsForAdmins({
        title: adminNotificationTitle,
        message: adminNotificationMessage,
        type: amount > 0 ? "admin_credit_added" : "admin_credit_deducted",
        relatedId: transaction.id,
      });

      res.json({ transaction, newBalance });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/companies/:id", isAdmin, async (req, res) => {
    try {
      const companyId = parseInt(req.params.id);
      const company = await storage.getCompany(companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      if (company.isAdmin) {
        return res.status(400).json({ message: "Cannot delete admin users" });
      }
      const deleted = await storage.deleteCompany(companyId);
      if (deleted) {
        res.json({ success: true, message: "Company deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete company" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Excel import for customer migration
  app.post("/api/admin/companies/import-preview", isAdmin, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const XLSX = await import("xlsx");
      const fileBuffer = fs.readFileSync(req.file.path);
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      fs.unlinkSync(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
      
      if (jsonData.length < 2) {
        return res.status(400).json({ message: "Excel file must have at least a header row and one data row" });
      }
      
      const headers = jsonData[0] as string[];
      const previewRows = jsonData.slice(1, 6); // First 5 rows for preview
      const totalRows = jsonData.length - 1;
      
      res.json({ 
        headers, 
        previewRows,
        totalRows,
        availableSheets: workbook.SheetNames
      });
    } catch (error: any) {
      console.error("[IMPORT] Preview error:", error);
      res.status(500).json({ message: error.message || "Failed to parse Excel file" });
    }
  });

  app.post("/api/admin/companies/import", isAdmin, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const { columnMapping } = req.body;
      if (!columnMapping) {
        return res.status(400).json({ message: "Column mapping is required" });
      }
      
      const mapping = typeof columnMapping === 'string' ? JSON.parse(columnMapping) : columnMapping;
      
      const XLSX = await import("xlsx");
      const fileBuffer = fs.readFileSync(req.file.path);
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      fs.unlinkSync(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
      
      if (jsonData.length < 2) {
        return res.status(400).json({ message: "No data rows found" });
      }
      
      const headers = jsonData[0] as string[];
      const dataRows = jsonData.slice(1);
      
      const results = {
        imported: 0,
        skipped: 0,
        errors: [] as { row: number; email: string; error: string }[],
      };
      
      for (let i = 0; i < dataRows.length; i++) {
        const row = dataRows[i];
        try {
          // Extract values based on column mapping
          const getValue = (field: string): string => {
            const colIndex = mapping[field];
            if (colIndex === undefined || colIndex === null || colIndex === -1) return "";
            return String(row[colIndex] || "").trim();
          };
          
          const email = getValue("email").toLowerCase();
          if (!email) {
            results.skipped++;
            continue;
          }
          
          // Check if email already exists
          const existingCompany = await storage.getCompanyByEmail(email);
          if (existingCompany) {
            results.errors.push({ 
              row: i + 2, 
              email, 
              error: "Email already exists" 
            });
            results.skipped++;
            continue;
          }
          
          // Parse credit balance
          let creditBalance = 0;
          const creditStr = getValue("creditBalance");
          if (creditStr) {
            const parsed = parseFloat(creditStr.replace(/[^0-9.-]/g, ""));
            if (!isNaN(parsed)) {
              creditBalance = parsed;
            }
          }
          
          // Determine customer type
          const companyName = getValue("name");
          const vatNumber = getValue("vatNumber");
          const customerType = companyName || vatNumber ? "business" : "private";
          
          // Get field values with proper defaults for required fields
          const firstName = getValue("firstName") || getValue("contactPerson") || "Customer";
          const lastName = getValue("lastName") || " "; // Single space to satisfy not-null
          const country = getValue("country") || "NL";
          const street = getValue("street") || "N/A";
          const houseNumber = getValue("houseNumber") || "0";
          const postalCode = getValue("postalCode") || "0000";
          const city = getValue("city") || "N/A";
          const phone = getValue("phone") || null;
          const contactPerson = getValue("contactPerson") || null;
          const preferredLang = getValue("preferredLanguage");
          const preferredLanguage = ["en", "de", "nl", "fr", "tr", "bs", "sr"].includes(preferredLang) ? preferredLang : "en";
          
          // Create the migrated customer
          const newCompany = await storage.createCompany({
            customerType,
            name: companyName || null,
            vatNumber: vatNumber || null,
            email,
            password: null as any, // No password - migration user
            firstName,
            lastName,
            country,
            street,
            houseNumber,
            postalCode,
            city,
            phone,
            contactPerson,
            preferredLanguage,
            isAdmin: false,
            status: "active",
            creditBalance: String(creditBalance),
            requiresPasswordSetup: true,
            migratedAt: new Date(),
          });
          
          // Create initial credit transaction if there's a balance
          if (creditBalance > 0) {
            await storage.createCreditTransaction({
              companyId: newCompany.id,
              amount: String(creditBalance),
              type: "migration_initial",
              description: "Migrated credit balance from previous system",
              balanceAfter: String(creditBalance),
            });
          }
          
          results.imported++;
        } catch (err: any) {
          console.error(`[IMPORT] Error on row ${i + 2}:`, err);
          results.errors.push({ 
            row: i + 2, 
            email: String(dataRows[i][mapping.email] || "unknown"), 
            error: err.message || "Import failed" 
          });
          results.skipped++;
        }
      }
      
      console.log(`[IMPORT] Complete: ${results.imported} imported, ${results.skipped} skipped`);
      res.json(results);
    } catch (error: any) {
      console.error("[IMPORT] Import error:", error);
      res.status(500).json({ message: error.message || "Import failed" });
    }
  });

  app.get("/api/admin/orders", isAdmin, async (req, res) => {
    try {
      const orders = await storage.getAllFileOrders();
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/orders/pending-count", isAdmin, async (req, res) => {
    try {
      const orders = await storage.getAllFileOrders();
      const pendingCount = orders.filter(o => o.status === "pending").length;
      res.json({ count: pendingCount });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/online-users", isAdmin, async (req, res) => {
    try {
      const activeSessions = await storage.getActiveSessions();
      const nonAdminSessions = activeSessions.filter(s => !s.company.isAdmin);
      const uniqueCompanyIds = new Set(nonAdminSessions.map(s => s.companyId));
      res.json({
        totalConnections: nonAdminSessions.length,
        uniqueCompanies: uniqueCompanyIds.size,
        companyIds: Array.from(uniqueCompanyIds)
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/orders/:id/status", isAdmin, upload.single("modifiedFile"), async (req, res) => {
    try {
      const { status } = req.body;
      if (!["pending", "processing", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      let modifiedFileUrl: string | undefined;
      if (req.file) {
        const fileBuffer = fs.readFileSync(req.file.path);
        modifiedFileUrl = await objectStorageService.uploadBuffer(
          fileBuffer,
          "modified-files",
          req.file.originalname
        );
        fs.unlinkSync(req.file.path);
      }
      const order = await storage.updateFileOrderStatus(parseInt(req.params.id), status, modifiedFileUrl);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Broadcast status update to customer
      broadcastToCustomer(order.companyId, {
        type: "order_status_updated",
        orderId: order.id,
        vehicleMake: order.vehicleMake,
        vehicleModel: order.vehicleModel,
        status: order.status,
      });

      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/orders/:id/upload-modified", isAdmin, upload.single("file"), async (req, res) => {
    let uploadedFileUrl: string | null = null;
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const orderId = parseInt(req.params.id);
      
      // Get existing order to check current status
      const existingOrder = await storage.getFileOrder(orderId);
      if (!existingOrder) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      const wasNotCompleted = existingOrder.status !== 'completed';
      
      // Upload file to Object Storage
      const fileBuffer = fs.readFileSync(req.file.path);
      uploadedFileUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "modified-files",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      // Update order with modified file
      const order = await storage.updateFileOrderAdminData(orderId, {
        modifiedFileUrl: uploadedFileUrl,
        modifiedFileName: req.file.originalname,
      });
      
      // Mark order as completed (pass the file URL to preserve it)
      const completedOrder = await storage.updateFileOrderStatus(orderId, 'completed', uploadedFileUrl);
      if (!completedOrder) {
        // Cleanup uploaded file on failure
        if (uploadedFileUrl) await objectStorageService.deleteFile(uploadedFileUrl).catch(() => {});
        return res.status(500).json({ message: "Failed to update order status" });
      }
      
      // Only send notification if transitioning to completed for the first time
      if (wasNotCompleted) {
        await storage.createNotification({
          companyId: completedOrder.companyId,
          title: "File Ready for Download",
          message: `Your tuning file for ${completedOrder.vehicleMake} ${completedOrder.vehicleModel} (Order #${completedOrder.id}) is ready for download.`,
          type: "order_completed",
          isRead: false,
          relatedId: completedOrder.id,
        });
        
        // Broadcast real-time update to customer
        broadcastToCustomer(completedOrder.companyId, {
          type: "order_completed",
          orderId: completedOrder.id,
          vehicleMake: completedOrder.vehicleMake,
          vehicleModel: completedOrder.vehicleModel,
          status: "completed",
        });
        
        // Send order_completed_customer email
        const customer = await storage.getCompany(completedOrder.companyId);
        if (customer) {
          const isProduction = process.env.NODE_ENV === 'production';
          const baseUrl = isProduction 
            ? 'https://hp-chiptuningfiles.com'
            : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
          sendTemplatedEmail(
            "order_completed_customer",
            customer.email,
            customer.name || customer.email,
            {
              customerName: customer.name || customer.firstName || "Customer",
              orderId: completedOrder.id.toString(),
              vehicleMake: completedOrder.vehicleMake || "N/A",
              vehicleModel: completedOrder.vehicleModel || "N/A",
              engine: completedOrder.engine || "N/A",
            },
            customer.preferredLanguage || "en",
            "Download File",
            `${baseUrl}/file-services`,
            customer.id
          ).catch(err => console.error("[EMAIL ERROR] Failed to send order_completed_customer email:", err));
          
          // Send order_completed_admin email to admins
          const admins = await storage.getAllCompanies();
          for (const admin of admins.filter(c => c.isAdmin)) {
            sendTemplatedEmail(
              "order_completed_admin",
              admin.email,
              admin.name || admin.email,
              {
                orderId: completedOrder.id.toString(),
                customerName: customer.name || customer.firstName || "Customer",
                customerEmail: customer.email,
                vehicleMake: completedOrder.vehicleMake || "N/A",
                vehicleModel: completedOrder.vehicleModel || "N/A",
                engine: completedOrder.engine || "N/A",
              },
              admin.preferredLanguage || "en",
              "View Order",
              `${baseUrl}/admin/orders`,
              admin.id
            ).catch(err => console.error("[EMAIL ERROR] Failed to send order_completed_admin email:", err));
          }
        }
      }
      
      res.json(completedOrder);
    } catch (error: any) {
      // Cleanup uploaded file on error
      if (uploadedFileUrl) await objectStorageService.deleteFile(uploadedFileUrl).catch(() => {});
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/orders/:id/upload-extra", isAdmin, upload.single("file"), async (req, res) => {
    let uploadedFileUrl: string | null = null;
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const existingOrder = await storage.getFileOrder(parseInt(req.params.id));
      if (!existingOrder) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Upload file to Object Storage
      const fileBuffer = fs.readFileSync(req.file.path);
      uploadedFileUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "extra-files",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      const existingFiles = (existingOrder.extraFiles as { name: string; url: string }[]) || [];
      const newFile = { name: req.file.originalname, url: uploadedFileUrl };
      const order = await storage.updateFileOrderAdminData(parseInt(req.params.id), {
        extraFiles: [...existingFiles, newFile],
      });
      res.json(order);
    } catch (error: any) {
      // Cleanup uploaded file on error
      if (uploadedFileUrl) await objectStorageService.deleteFile(uploadedFileUrl).catch(() => {});
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/orders/:id/extra/:index", isAdmin, async (req, res) => {
    try {
      const existingOrder = await storage.getFileOrder(parseInt(req.params.id));
      if (!existingOrder) {
        return res.status(404).json({ message: "Order not found" });
      }
      const existingFiles = (existingOrder.extraFiles as { name: string; url: string }[]) || [];
      const index = parseInt(req.params.index);
      if (index < 0 || index >= existingFiles.length) {
        return res.status(400).json({ message: "Invalid file index" });
      }
      const fileToDelete = existingFiles[index];
      
      // Delete from Object Storage if it's an Object Storage path
      if (fileToDelete.url && fileToDelete.url.startsWith("/objects/")) {
        await objectStorageService.deleteFile(fileToDelete.url);
      } else if (fileToDelete.url && fs.existsSync(fileToDelete.url)) {
        // Legacy: delete from local filesystem
        fs.unlinkSync(fileToDelete.url);
      }
      
      const newFiles = existingFiles.filter((_, i) => i !== index);
      const order = await storage.updateFileOrderAdminData(parseInt(req.params.id), {
        extraFiles: newFiles,
      });
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/orders/:id/download-extra/:index", isAdmin, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      const extraFiles = (order.extraFiles as { name: string; url: string }[]) || [];
      const index = parseInt(req.params.index);
      if (index < 0 || index >= extraFiles.length) {
        return res.status(400).json({ message: "Invalid file index" });
      }
      const file = extraFiles[index];
      
      // Handle Object Storage paths
      if (file.url.startsWith("/objects/")) {
        res.setHeader("Content-Disposition", `attachment; filename="${file.name}"`);
        const objectFile = await objectStorageService.getFile(file.url);
        await objectStorageService.downloadObject(objectFile, res);
      } else {
        // Legacy: serve from local filesystem
        res.download(file.url, file.name);
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "File not found" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/orders/:id/upload-dynograph", isAdmin, upload.single("file"), async (req, res) => {
    let uploadedFileUrl: string | null = null;
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Upload file to Object Storage
      const fileBuffer = fs.readFileSync(req.file.path);
      uploadedFileUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "dynographs",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      const order = await storage.updateFileOrderAdminData(parseInt(req.params.id), {
        dynographUrl: uploadedFileUrl,
        dynographName: req.file.originalname,
      });
      if (!order) {
        // Cleanup uploaded file on failure
        if (uploadedFileUrl) await objectStorageService.deleteFile(uploadedFileUrl).catch(() => {});
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      // Cleanup uploaded file on error
      if (uploadedFileUrl) await objectStorageService.deleteFile(uploadedFileUrl).catch(() => {});
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/orders/:id/download-dynograph", isAdmin, async (req, res) => {
    try {
      const order = await storage.getFileOrder(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      if (!order.dynographUrl) {
        return res.status(400).json({ message: "Dynograph not available" });
      }
      const filename = order.dynographName || "dynograph.png";
      
      // Handle Object Storage paths
      if (order.dynographUrl.startsWith("/objects/")) {
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        const objectFile = await objectStorageService.getFile(order.dynographUrl);
        await objectStorageService.downloadObject(objectFile, res);
      } else {
        // Legacy: serve from local filesystem
        res.download(order.dynographUrl, filename);
      }
    } catch (error: any) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "Dynograph not found" });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/orders/:id/remarks", isAdmin, async (req, res) => {
    try {
      const { adminRemarks } = req.body;
      const order = await storage.updateFileOrderAdminData(parseInt(req.params.id), {
        adminRemarks: adminRemarks || null,
      });
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/pricing", async (req, res) => {
    try {
      const pricing = await storage.getPricingConfig();
      res.json(pricing);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/opening-hours", isAdmin, async (req, res) => {
    try {
      const hours = await storage.getOpeningHours();
      res.json(hours);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/opening-hours", async (req, res) => {
    try {
      const hours = await storage.getOpeningHours();
      res.json(hours);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/opening-hours", isAdmin, async (req, res) => {
    try {
      const { dayOfWeek, openTime, closeTime, isClosed } = req.body;
      
      if (dayOfWeek === undefined || dayOfWeek < 0 || dayOfWeek > 6) {
        return res.status(400).json({ message: "Invalid day of week (0-6)" });
      }

      const hours = await storage.upsertOpeningHours({
        dayOfWeek,
        openTime: isClosed ? null : openTime,
        closeTime: isClosed ? null : closeTime,
        isClosed: isClosed || false,
      });

      res.json(hours);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/system-updates", async (req, res) => {
    try {
      const updates = await storage.getAllSystemUpdates();
      res.json(updates);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/system-updates", isAdmin, async (req, res) => {
    try {
      const updates = await storage.getAllSystemUpdates();
      res.json(updates);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/system-updates", isAdmin, async (req, res) => {
    try {
      const { title, description, publishedAt, isHighlighted, ctaLabel, ctaUrl, imageUrl } = req.body;
      const insertData: any = { title, description };
      if (publishedAt) insertData.publishedAt = new Date(publishedAt);
      if (isHighlighted !== undefined) insertData.isHighlighted = isHighlighted;
      if (ctaLabel) insertData.ctaLabel = ctaLabel;
      if (ctaUrl) insertData.ctaUrl = ctaUrl;
      if (imageUrl) insertData.imageUrl = imageUrl;
      
      const update = await storage.createSystemUpdate(insertData);
      
      await storage.createNotificationsForAllCompanies({
        title: title,
        message: description.substring(0, 200) + (description.length > 200 ? '...' : ''),
        type: 'system_update',
        isRead: false,
        relatedId: update.id,
      });
      
      // Real-time broadcast to all connected customers
      broadcastToAllCustomers({
        type: "system_update",
        updateId: update.id,
        title: title,
        message: description.substring(0, 200) + (description.length > 200 ? '...' : ''),
        timestamp: new Date().toISOString(),
      });
      
      res.status(201).json(update);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/system-updates/:id", isAdmin, async (req, res) => {
    try {
      const { title, description, publishedAt, isHighlighted, ctaLabel, ctaUrl, imageUrl } = req.body;
      const updateData: any = { title, description };
      if (publishedAt !== undefined) updateData.publishedAt = new Date(publishedAt);
      if (isHighlighted !== undefined) updateData.isHighlighted = isHighlighted;
      if (ctaLabel !== undefined) updateData.ctaLabel = ctaLabel || null;
      if (ctaUrl !== undefined) updateData.ctaUrl = ctaUrl || null;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl || null;
      
      const update = await storage.updateSystemUpdate(parseInt(req.params.id), updateData);
      if (!update) {
        return res.status(404).json({ message: "Update not found" });
      }
      res.json(update);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/system-updates/:id/image", isAdmin, upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image uploaded" });
      }
      
      // Upload to object storage instead of local filesystem
      const fileBuffer = fs.readFileSync(req.file.path);
      const imageUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "system-update-images",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      const update = await storage.updateSystemUpdate(parseInt(req.params.id), { imageUrl });
      if (!update) {
        return res.status(404).json({ message: "Update not found" });
      }
      res.json({ imageUrl, update });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Serve system update images from object storage
  app.get("/api/system-update-images/:filename", async (req, res) => {
    try {
      const { filename } = req.params;
      const safeName = sanitizeFilename(filename);
      const objectPath = `/objects/system-update-images/${safeName}`;
      const file = await objectStorageService.getFile(objectPath);
      await objectStorageService.downloadObject(file, res, 86400);
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "Image not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "Image storage is temporarily unavailable" });
      }
      console.error("Error serving system update image:", error);
      res.status(500).json({ message: "Failed to serve image" });
    }
  });

  app.delete("/api/admin/system-updates/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteSystemUpdate(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Update not found" });
      }
      res.json({ success: true, message: "Update deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/notifications", isAuthenticated, async (req, res) => {
    try {
      const notifications = await storage.getCompanyNotifications(req.user!.id);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/notifications/unread-count", isAuthenticated, async (req, res) => {
    try {
      const count = await storage.getUnreadNotificationCount(req.user!.id);
      res.json({ count });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    try {
      const notification = await storage.markNotificationAsRead(parseInt(req.params.id), req.user!.id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json(notification);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/notifications/read-all", isAuthenticated, async (req, res) => {
    try {
      await storage.markAllNotificationsAsRead(req.user!.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/memos", isAdmin, async (req, res) => {
    try {
      const memos = await storage.getAllMemos();
      res.json(memos);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/memos", isAdmin, async (req, res) => {
    try {
      const data = insertMemoSchema.parse({ ...req.body, createdBy: req.user!.id });
      const memo = await storage.createMemo(data);
      res.status(201).json(memo);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/memos/:id", isAdmin, async (req, res) => {
    try {
      const memo = await storage.updateMemo(parseInt(req.params.id), req.body);
      if (!memo) {
        return res.status(404).json({ message: "Memo not found" });
      }
      res.json(memo);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/memos/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteMemo(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Memo not found" });
      }
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/orders-with-company", isAdmin, async (req, res) => {
    try {
      const orders = await storage.getFileOrdersWithCompany();
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/orders/:id/invoice", isAdmin, async (req, res) => {
    try {
      const order = await storage.getFileOrderWithCompany(parseInt(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=invoice-${order.id}.pdf`);

      doc.pipe(res);

      doc.fontSize(24).font("Helvetica-Bold").text("HP Chiptuningfiles", { align: "center" });
      doc.fontSize(10).font("Helvetica").text("Chiptuning File Service", { align: "center" });
      doc.moveDown(2);

      doc.fontSize(16).font("Helvetica-Bold").text("INVOICE", { align: "left" });
      doc.fontSize(10).font("Helvetica");
      doc.text(`Invoice #: INV-${order.id.toString().padStart(6, "0")}`);
      doc.text(`Date: ${new Date().toLocaleDateString()}`);
      doc.text(`Order Date: ${new Date(order.createdAt!).toLocaleDateString()}`);
      doc.moveDown(1.5);

      doc.fontSize(12).font("Helvetica-Bold").text("Bill To:");
      doc.fontSize(10).font("Helvetica");
      doc.text(order.company.name || "N/A");
      if (order.company.street) {
        doc.text(`${order.company.street} ${order.company.houseNumber || ""}`);
      }
      if (order.company.postalCode || order.company.city) {
        doc.text(`${order.company.postalCode || ""} ${order.company.city || ""}`);
      }
      if (order.company.country) doc.text(order.company.country);
      if (order.company.vatNumber) doc.text(`VAT: ${order.company.vatNumber}`);
      doc.moveDown(1.5);

      doc.fontSize(12).font("Helvetica-Bold").text("Vehicle Details:");
      doc.fontSize(10).font("Helvetica");
      doc.text(`Make: ${order.vehicleMake}`);
      doc.text(`Model: ${order.vehicleModel}`);
      if (order.vehicleGeneration) doc.text(`Generation: ${order.vehicleGeneration}`);
      if (order.engine) doc.text(`Engine: ${order.engine}`);
      if (order.vin) doc.text(`VIN: ${order.vin}`);
      if (order.ecuType) doc.text(`ECU Type: ${order.ecuType}`);
      doc.moveDown(1.5);

      doc.fontSize(12).font("Helvetica-Bold").text("Service Details:");
      doc.fontSize(10).font("Helvetica");
      
      // Parse tuning stage - handle new JSON array format or legacy string
      let serviceLabel = order.tuningStage;
      try {
        const parsedStage = JSON.parse(order.tuningStage);
        if (Array.isArray(parsedStage)) {
          // New format: lookup group names
          const allGroups = await storage.getAllTuningGroups();
          const groupNames = parsedStage
            .map((id: number) => allGroups.find(g => g.id === id)?.name)
            .filter(Boolean);
          serviceLabel = groupNames.length > 0 ? groupNames.join(", ") : order.tuningStage;
        }
      } catch {
        // Legacy format - use stage labels
        const stageLabels: Record<string, string> = {
          stage1: "Stage 1 Tuning",
          stage2: "Stage 2 Tuning",
          original: "Original File"
        };
        serviceLabel = stageLabels[order.tuningStage] || order.tuningStage;
      }
      doc.text(`Service: ${serviceLabel}`);
      
      // Parse options - handle array of IDs or legacy string array
      if (order.options && Array.isArray(order.options) && order.options.length > 0) {
        const allOptions = await storage.getAllTuningOptions();
        const optionNames = (order.options as (number | string)[])
          .map(opt => typeof opt === 'number' ? allOptions.find(o => o.id === opt)?.name : opt)
          .filter(Boolean);
        if (optionNames.length > 0) {
          doc.text(`Additional Options: ${optionNames.join(", ")}`);
        }
      }
      doc.moveDown(1.5);

      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(12).font("Helvetica-Bold");
      doc.text("Description", 50, doc.y, { width: 300, continued: false });
      const headerY = doc.y - 14;
      doc.text("Credits", 400, headerY, { width: 100, align: "right" });
      doc.moveDown(0.5);

      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(10).font("Helvetica");
      const serviceDesc = `${serviceLabel} - ${order.vehicleMake} ${order.vehicleModel}`;
      doc.text(serviceDesc, 50, doc.y, { width: 300 });
      const itemY = doc.y - 12;
      doc.text(order.creditsUsed.toString(), 400, itemY, { width: 100, align: "right" });
      doc.moveDown(1);

      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);

      doc.fontSize(12).font("Helvetica-Bold");
      doc.text("Total Credits Used:", 50, doc.y, { width: 300 });
      const totalY = doc.y - 14;
      doc.text(order.creditsUsed.toString(), 400, totalY, { width: 100, align: "right" });
      doc.moveDown(2);

      doc.fontSize(8).font("Helvetica").fillColor("#666666");
      doc.text("Thank you for choosing HP Chiptuningfiles for your chiptuning needs.", { align: "center" });
      doc.text("This invoice was generated automatically.", { align: "center" });

      doc.end();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Vehicle data endpoint for cascading dropdowns
  app.get("/api/vehicles", async (req, res) => {
    try {
      const vehicleDataPath = path.join(process.cwd(), "server", "vehicle-data.json");
      const rawData = JSON.parse(fs.readFileSync(vehicleDataPath, "utf-8"));
      
      // Transform the nested structure into the expected format
      const makes = Object.keys(rawData).sort();
      const models: Record<string, string[]> = {};
      const generations: Record<string, Record<string, string[]>> = {};
      const engines: Record<string, Record<string, Record<string, string[]>>> = {};
      
      for (const make of makes) {
        const makeData = rawData[make];
        models[make] = Object.keys(makeData).sort();
        generations[make] = {};
        engines[make] = {};
        
        for (const model of models[make]) {
          const modelData = makeData[model];
          generations[make][model] = Object.keys(modelData).sort();
          engines[make][model] = {};
          
          for (const gen of generations[make][model]) {
            const genData = modelData[gen];
            engines[make][model][gen] = Object.keys(genData).sort();
          }
        }
      }
      
      res.json({ makes, models, generations, engines });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ECU types endpoint for vehicle
  app.get("/api/vehicles/ecus", async (req, res) => {
    try {
      const { make, model, generation, engine } = req.query;
      
      if (!make || !model || !generation || !engine) {
        return res.status(400).json({ message: "Missing required parameters" });
      }
      
      const vehicleDataPath = path.join(process.cwd(), "server", "vehicle-data.json");
      const rawData = JSON.parse(fs.readFileSync(vehicleDataPath, "utf-8"));
      
      const ecuTypes = rawData[make as string]?.[model as string]?.[generation as string]?.[engine as string] || [];
      res.json(ecuTypes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Vehicle details endpoint for ECU types and power gains information
  app.get("/api/vehicles/details", async (req, res) => {
    try {
      const { make, model, generation, engine } = req.query;
      
      if (!make || !model || !generation || !engine) {
        return res.status(400).json({ message: "Missing required parameters: make, model, generation, engine" });
      }
      
      // Get ECU types from main vehicle data
      const vehicleDataPath = path.join(process.cwd(), "server", "vehicle-data.json");
      const rawData = JSON.parse(fs.readFileSync(vehicleDataPath, "utf-8"));
      
      const ecuTypes = rawData[make as string]?.[model as string]?.[generation as string]?.[engine as string] || [];
      
      // Get detailed data from vehicle-details.json
      const detailsPath = path.join(process.cwd(), "server", "vehicle-details.json");
      let detailedInfo: any = null;
      try {
        const detailsData = JSON.parse(fs.readFileSync(detailsPath, "utf-8"));
        detailedInfo = detailsData[make as string]?.[model as string]?.[generation as string]?.[engine as string];
      } catch (e) {
        // Detailed data not available
      }
      
      // Parse engine string to extract power info
      const engineStr = engine as string;
      const hpMatch = engineStr.match(/(\d+)\s*hp/i);
      let originalHp = hpMatch ? parseInt(hpMatch[1]) : null;
      
      // Use detailed data if available
      if (detailedInfo?.bhpStandard) {
        const bhpMatch = detailedInfo.bhpStandard.match(/(\d+)/);
        if (bhpMatch) originalHp = parseInt(bhpMatch[1]);
      }
      
      // Parse stage 1 HP from detailed data
      let stage1Hp: number | null = null;
      if (detailedInfo?.bhpTuned) {
        const tunedMatch = detailedInfo.bhpTuned.match(/(\d+)/);
        if (tunedMatch) stage1Hp = parseInt(tunedMatch[1]);
      }
      
      // Parse torque values
      let originalNm: number | null = null;
      let stage1Nm: number | null = null;
      if (detailedInfo?.torqueStandard) {
        const nmMatch = detailedInfo.torqueStandard.match(/(\d+)/);
        if (nmMatch) originalNm = parseInt(nmMatch[1]);
      }
      if (detailedInfo?.torqueTuned) {
        const nmMatch = detailedInfo.torqueTuned.match(/(\d+)/);
        if (nmMatch) stage1Nm = parseInt(nmMatch[1]);
      }
      
      // Estimate stage 1/2 gains if not in detailed data
      const isTurbo = engineStr.toLowerCase().includes('t ') || 
                      engineStr.toLowerCase().includes('tdi') || 
                      engineStr.toLowerCase().includes('tsi') ||
                      engineStr.toLowerCase().includes('tfsi') ||
                      engineStr.toLowerCase().includes('turbo') ||
                      engineStr.toLowerCase().includes('d ');
      
      if (!stage1Hp && originalHp) {
        const stage1Gain = Math.round(originalHp * (isTurbo ? 0.20 : 0.08));
        stage1Hp = originalHp + stage1Gain;
      }
      
      const stage2Hp = originalHp ? originalHp + Math.round(originalHp * (isTurbo ? 0.35 : 0.12)) : null;
      const stage2Nm = originalNm ? originalNm + Math.round(originalNm * (isTurbo ? 0.40 : 0.15)) : null;
      
      res.json({
        make,
        model,
        generation,
        engine,
        ecuTypes,
        originalHp,
        stage1Hp,
        stage2Hp,
        originalNm,
        stage1Nm,
        stage2Nm,
        isTurbo,
        available: true,
        // Additional detailed info from database
        fuelType: detailedInfo?.fuelType || null,
        cylinderContent: detailedInfo?.cylinderContent || null,
        engineEcu: detailedInfo?.engineEcu || null,
        gearboxEcu: detailedInfo?.gearboxEcu || null,
        compressionRatio: detailedInfo?.compressionRatio || null,
        boreStroke: detailedInfo?.boreStroke || null,
        turboType: detailedInfo?.turboType || null,
        engineNumber: detailedInfo?.engineNumber || null,
        readMethods: detailedInfo?.readMethods || null,
        additionalOptions: detailedInfo?.additionalOptions || null
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Dyno API endpoints for dynamic vehicle data
  app.get("/api/dyno/makes", async (req, res) => {
    try {
      const makes = await dynoApi.getMakes();
      res.json(makes);
    } catch (error: any) {
      console.error("[DYNO API] getMakes route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/makes/:makeId/models", async (req, res) => {
    try {
      const makeId = parseInt(req.params.makeId);
      if (isNaN(makeId)) {
        return res.status(400).json({ message: "Invalid make ID" });
      }
      const models = await dynoApi.getModels(makeId);
      res.json(models);
    } catch (error: any) {
      console.error("[DYNO API] getModels route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/models/:modelId/generations", async (req, res) => {
    try {
      const modelId = parseInt(req.params.modelId);
      if (isNaN(modelId)) {
        return res.status(400).json({ message: "Invalid model ID" });
      }
      const generations = await dynoApi.getGenerations(modelId);
      res.json(generations);
    } catch (error: any) {
      console.error("[DYNO API] getGenerations route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/generations/:generationId/engines", async (req, res) => {
    try {
      const generationId = parseInt(req.params.generationId);
      if (isNaN(generationId)) {
        return res.status(400).json({ message: "Invalid generation ID" });
      }
      const engines = await dynoApi.getEngines(generationId);
      res.json(engines);
    } catch (error: any) {
      console.error("[DYNO API] getEngines route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/engines/:engineId", async (req, res) => {
    try {
      const engineId = parseInt(req.params.engineId);
      if (isNaN(engineId)) {
        return res.status(400).json({ message: "Invalid engine ID" });
      }
      const engine = await dynoApi.getEngine(engineId);
      if (!engine) {
        return res.status(404).json({ message: "Engine not found" });
      }
      res.json(engine);
    } catch (error: any) {
      console.error("[DYNO API] getEngine route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/engines/:engineId/ecus", async (req, res) => {
    try {
      const engineId = parseInt(req.params.engineId);
      if (isNaN(engineId)) {
        return res.status(400).json({ message: "Invalid engine ID" });
      }
      const ecus = await dynoApi.getEcus(engineId);
      res.json(ecus);
    } catch (error: any) {
      console.error("[DYNO API] getEcus route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/ecu-manufacturers", async (req, res) => {
    try {
      const manufacturers = await dynoApi.getEcuManufacturers();
      res.json(manufacturers);
    } catch (error: any) {
      console.error("[DYNO API] getEcuManufacturers route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dyno/ecu-manufacturers/:manufacturerId/ecu-types", async (req, res) => {
    try {
      const manufacturerId = parseInt(req.params.manufacturerId);
      if (isNaN(manufacturerId)) {
        return res.status(400).json({ message: "Invalid manufacturer ID" });
      }
      const ecuTypes = await dynoApi.getEcuTypes(manufacturerId);
      res.json(ecuTypes);
    } catch (error: any) {
      console.error("[DYNO API] getEcuTypes route error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Car image generation DISABLED to reduce costs
  // Images were being generated for every page view, causing high API costs
  app.get("/api/car-image/:make/:model/:generation", async (req, res) => {
    res.status(410).json({ message: "Image generation disabled to reduce costs" });
  });

  // Credit Packages - Admin routes
  app.get("/api/admin/credit-packages", isAdmin, async (req, res) => {
    try {
      const packages = await storage.getAllCreditPackages();
      res.json(packages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/credit-packages", isAdmin, async (req, res) => {
    try {
      const data = insertCreditPackageSchema.parse(req.body);
      const pkg = await storage.createCreditPackage(data);
      res.status(201).json(pkg);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/credit-packages/:id", isAdmin, async (req, res) => {
    try {
      const pkg = await storage.updateCreditPackage(parseInt(req.params.id), req.body);
      if (!pkg) {
        return res.status(404).json({ message: "Credit package not found" });
      }
      res.json(pkg);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/credit-packages/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteCreditPackage(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Credit package not found" });
      }
      res.json({ success: true, message: "Credit package deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Credit Packages - Public route for active packages
  app.get("/api/credit-packages", async (req, res) => {
    try {
      const packages = await storage.getActiveCreditPackages();
      res.json(packages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // EVC Credits - Customer routes
  app.get("/api/evc/status", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const evcCustomerNumber = company.evcCustomerNumber;
      
      if (!evcCustomerNumber) {
        return res.json({ 
          linked: false, 
          evcCustomerNumber: null,
          balance: 0
        });
      }
      
      const { getCustomerBalance } = await import("./evc-api");
      const { balance } = await getCustomerBalance(evcCustomerNumber);
      
      res.json({
        linked: true,
        evcCustomerNumber,
        balance: balance ?? 0
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/evc/link-account", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const { evcCustomerNumber } = req.body;
      
      if (!evcCustomerNumber || typeof evcCustomerNumber !== "string") {
        return res.status(400).json({ message: "EVC customer number is required" });
      }
      
      const { checkEvcCustomerExists, checkIsResellerCustomer, addResellerCustomer } = await import("./evc-api");
      
      const existsResult = await checkEvcCustomerExists(evcCustomerNumber);
      if (!existsResult.exists) {
        return res.status(400).json({ message: "Invalid EVC customer number. Please check and try again." });
      }
      
      const isCustomerResult = await checkIsResellerCustomer(evcCustomerNumber);
      if (!isCustomerResult.isCustomer) {
        const addResult = await addResellerCustomer(evcCustomerNumber);
        if (!addResult.success) {
          return res.status(400).json({ message: "Failed to link EVC account. Please try again." });
        }
      }
      
      await storage.updateCompanyProfile(company.id, { evcCustomerNumber });
      
      res.json({ 
        success: true, 
        message: "EVC account linked successfully",
        evcCustomerNumber 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/evc/unlink-account", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      await storage.updateCompanyProfile(company.id, { evcCustomerNumber: null });
      res.json({ success: true, message: "EVC account unlinked successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/evc/credit-packages", async (req, res) => {
    try {
      const packages = await storage.getActiveEvcCreditPackages();
      res.json(packages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/evc/purchase", isAuthenticated, async (req, res) => {
    try {
      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      const company = req.user as Company;
      const { packageId } = req.body;
      
      if (!company.evcCustomerNumber) {
        return res.status(400).json({ message: "Please link your EVC account first" });
      }
      
      const pkg = await storage.getEvcCreditPackage(packageId);
      if (!pkg) {
        return res.status(404).json({ message: "EVC credit package not found" });
      }
      
      const totalPrice = parseFloat(pkg.totalPrice);
      
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }
      
      const redirectUrl = `${baseUrl}/credits?evc=success`;
      const webhookUrl = `${baseUrl}/api/payments/webhook`;
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalPrice.toFixed(2),
        },
        description: `EVC Credits: ${pkg.credits} credits`,
        redirectUrl,
        webhookUrl,
        metadata: {
          companyId: company.id.toString(),
          type: "evc_credits",
          packageId: pkg.id.toString(),
          credits: pkg.credits.toString(),
          evcCustomerNumber: company.evcCustomerNumber,
        },
      });
      
      res.json({ checkoutUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("EVC purchase error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // EVC Credits - Admin routes
  app.get("/api/admin/evc-credit-packages", isAdmin, async (req, res) => {
    try {
      const packages = await storage.getAllEvcCreditPackages();
      res.json(packages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/evc-credit-packages", isAdmin, async (req, res) => {
    try {
      const { credits, totalPrice, ...rest } = req.body;
      const pricePerCredit = credits > 0 ? (parseFloat(totalPrice) / credits).toFixed(2) : "0.00";
      const pkg = await storage.createEvcCreditPackage({ credits, totalPrice, pricePerCredit, ...rest });
      res.status(201).json(pkg);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/evc-credit-packages/:id", isAdmin, async (req, res) => {
    try {
      const { credits, totalPrice, ...rest } = req.body;
      const pricePerCredit = credits > 0 ? (parseFloat(totalPrice) / credits).toFixed(2) : "0.00";
      req.body = { credits, totalPrice, pricePerCredit, ...rest };
      const pkg = await storage.updateEvcCreditPackage(parseInt(req.params.id), req.body);
      if (!pkg) {
        return res.status(404).json({ message: "EVC credit package not found" });
      }
      res.json(pkg);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/evc-credit-packages/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteEvcCreditPackage(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "EVC credit package not found" });
      }
      res.json({ success: true, message: "EVC credit package deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Groups - Admin routes
  app.get("/api/admin/tuning-groups", isAdmin, async (req, res) => {
    try {
      const groups = await storage.getAllTuningGroups();
      res.json(groups);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/tuning-groups", isAdmin, async (req, res) => {
    try {
      const data = insertTuningGroupSchema.parse(req.body);
      const group = await storage.createTuningGroup(data);
      res.status(201).json(group);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/tuning-groups/:id", isAdmin, async (req, res) => {
    try {
      const group = await storage.updateTuningGroup(parseInt(req.params.id), req.body);
      if (!group) {
        return res.status(404).json({ message: "Tuning group not found" });
      }
      res.json(group);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/tuning-groups/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteTuningGroup(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Tuning group not found" });
      }
      res.json({ success: true, message: "Tuning group deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Groups - Bulk operations
  app.put("/api/admin/tuning-groups/bulk", isAdmin, async (req, res) => {
    try {
      const { ids, isActive } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "ids must be a non-empty array" });
      }
      if (typeof isActive !== "boolean") {
        return res.status(400).json({ message: "isActive must be a boolean" });
      }
      const results = await Promise.all(
        ids.map((id: number) => storage.updateTuningGroup(id, { isActive }))
      );
      res.json({ success: true, updated: results.filter(Boolean).length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/tuning-groups/bulk", isAdmin, async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "ids must be a non-empty array" });
      }
      const results = await Promise.all(
        ids.map((id: number) => storage.deleteTuningGroup(id))
      );
      res.json({ success: true, deleted: results.filter(Boolean).length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Groups - Bulk assign vehicle types
  app.post("/api/admin/tuning-groups/bulk-assign-vehicle-types", isAdmin, async (req, res) => {
    try {
      const { groupIds, vehicleTypes } = req.body;
      if (!Array.isArray(groupIds) || groupIds.length === 0) {
        return res.status(400).json({ message: "groupIds must be a non-empty array" });
      }
      if (!Array.isArray(vehicleTypes)) {
        return res.status(400).json({ message: "vehicleTypes must be an array" });
      }
      const allowedVehicleTypes = ["car", "agriculture", "truck"];
      const validatedVehicleTypes = vehicleTypes.filter(
        (vt: unknown) => typeof vt === "string" && allowedVehicleTypes.includes(vt)
      );
      const results = await Promise.all(
        groupIds.map((id: number) => storage.updateTuningGroup(id, { vehicleTypes: validatedVehicleTypes }))
      );
      res.json({ success: true, updated: results.filter(Boolean).length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Groups - Public route for active groups
  app.get("/api/tuning-groups", async (req, res) => {
    try {
      const groups = await storage.getActiveTuningGroups();
      res.json(groups);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Options - Admin routes
  app.get("/api/admin/tuning-options", isAdmin, async (req, res) => {
    try {
      const options = await storage.getAllTuningOptions();
      res.json(options);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/tuning-options", isAdmin, async (req, res) => {
    try {
      const data = insertTuningOptionSchema.parse(req.body);
      const option = await storage.createTuningOption(data);
      res.status(201).json(option);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/tuning-options/:id", isAdmin, async (req, res) => {
    try {
      const option = await storage.updateTuningOption(parseInt(req.params.id), req.body);
      if (!option) {
        return res.status(404).json({ message: "Tuning option not found" });
      }
      res.json(option);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/tuning-options/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteTuningOption(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Tuning option not found" });
      }
      res.json({ success: true, message: "Tuning option deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/tuning-options/:id/groups", isAdmin, async (req, res) => {
    try {
      const groups = await storage.getTuningOptionGroups(parseInt(req.params.id));
      res.json(groups);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/tuning-options/:id/groups", isAdmin, async (req, res) => {
    try {
      const { groupIds } = req.body;
      if (!Array.isArray(groupIds)) {
        return res.status(400).json({ message: "groupIds must be an array" });
      }
      await storage.setTuningOptionGroups(parseInt(req.params.id), groupIds);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Options - Bulk operations
  app.put("/api/admin/tuning-options/bulk", isAdmin, async (req, res) => {
    try {
      const { ids, isActive } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "ids must be a non-empty array" });
      }
      if (typeof isActive !== "boolean") {
        return res.status(400).json({ message: "isActive must be a boolean" });
      }
      const results = await Promise.all(
        ids.map((id: number) => storage.updateTuningOption(id, { isActive }))
      );
      res.json({ success: true, updated: results.filter(Boolean).length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/tuning-options/bulk", isAdmin, async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "ids must be a non-empty array" });
      }
      const results = await Promise.all(
        ids.map((id: number) => storage.deleteTuningOption(id))
      );
      res.json({ success: true, deleted: results.filter(Boolean).length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/tuning-options/bulk-assign", isAdmin, async (req, res) => {
    try {
      const { optionIds, groupIds } = req.body;
      if (!Array.isArray(optionIds) || optionIds.length === 0) {
        return res.status(400).json({ message: "optionIds must be a non-empty array" });
      }
      if (!Array.isArray(groupIds)) {
        return res.status(400).json({ message: "groupIds must be an array" });
      }
      await Promise.all(
        optionIds.map((optionId: number) => storage.setTuningOptionGroups(optionId, groupIds))
      );
      res.json({ success: true, assigned: optionIds.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Tuning Options - Public route for active options
  app.get("/api/tuning-options", async (req, res) => {
    try {
      const options = await storage.getActiveTuningOptions();
      res.json(options);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tuning-option-mappings", async (req, res) => {
    try {
      const mappings = await storage.getAllTuningOptionMappings();
      res.json(mappings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Mollie Payment Routes
  const mollieApiKey = process.env.MOLLIE_API_KEY;
  
  // Shopping Wizard - Create payment with registration for new users
  app.post("/api/shopping/create-payment", async (req, res) => {
    try {
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      const { 
        tuningGroupIds, 
        tuningOptionIds,
        creditPackageId,
        isNewUser,
        registrationData,
        loginData
      } = req.body;
      
      // Server-side validation: calculate price from ACTIVE services only
      const allGroups = await storage.getActiveTuningGroups();
      const allOptions = await storage.getActiveTuningOptions();
      
      // Parse group IDs (support both array and legacy single ID)
      const parsedGroupIds = Array.isArray(tuningGroupIds) 
        ? tuningGroupIds.map((id: any) => parseInt(id))
        : tuningGroupIds ? [parseInt(tuningGroupIds)] : [];
      const selectedGroups = allGroups.filter(g => parsedGroupIds.includes(g.id));
      
      const parsedOptionIds = Array.isArray(tuningOptionIds) ? tuningOptionIds.map((id: any) => parseInt(id)) : [];
      const selectedOptions = allOptions.filter(o => parsedOptionIds.includes(o.id));
      
      // At least one group or one option must be selected (or credit package)
      if (selectedGroups.length === 0 && selectedOptions.length === 0 && !creditPackageId) {
        return res.status(400).json({ message: "No valid tuning service selected" });
      }
      
      // Check for credit package (optional upsell)
      let selectedCreditPackage = null;
      let bundleCredits = 0;
      let bundlePrice = 0;
      if (creditPackageId) {
        const creditPackages = await storage.getActiveCreditPackages();
        selectedCreditPackage = creditPackages.find(p => p.id === parseInt(creditPackageId));
        if (selectedCreditPackage) {
          bundleCredits = selectedCreditPackage.credits;
          bundlePrice = parseFloat(selectedCreditPackage.totalPrice);
        }
      }
      
      // Calculate total credits and price from all selected groups
      const groupCredits = selectedGroups.reduce((sum, g) => sum + parseFloat(g.credits), 0);
      const optionCredits = selectedOptions.reduce((sum, o) => sum + parseFloat(o.credits), 0);
      const totalCredits = groupCredits + optionCredits + bundleCredits;
      
      const groupPrice = selectedGroups.reduce((sum, g) => sum + parseFloat(g.priceEuro), 0);
      const optionPrice = selectedOptions.reduce((sum, o) => sum + parseFloat(o.priceEuro), 0);
      const subtotal = groupPrice + optionPrice + bundlePrice;
      
      let company;
      
      if (isNewUser && registrationData) {
        // Validate and create new user
        const validatedData = insertCompanySchema.parse(registrationData);
        const existing = await storage.getCompanyByEmail(validatedData.email);
        if (existing) {
          return res.status(400).json({ message: "Email already registered" });
        }
        const hashedPassword = await bcrypt.hash(validatedData.password, 10);
        company = await storage.createCompany({
          ...validatedData,
          password: hashedPassword,
        });
        
        // Send welcome email
        sendTemplatedEmail(
          "welcome_customer",
          company.email,
          company.name || company.email,
          {
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
          },
          company.preferredLanguage || "en",
          "Get Started",
          undefined,
          company.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send welcome email:", err));
        
        // Establish session for new user
        await new Promise<void>((resolve, reject) => {
          req.login(company!, (loginErr) => {
            if (loginErr) return reject(loginErr);
            req.session.save((saveErr) => {
              if (saveErr) return reject(saveErr);
              resolve();
            });
          });
        });
      } else if (loginData) {
        // Login existing user
        company = await storage.getCompanyByEmail(loginData.email);
        if (!company) {
          return res.status(401).json({ message: "Invalid email or password" });
        }
        if (company.status !== "active") {
          return res.status(401).json({ message: "Account is suspended" });
        }
        const isValid = await bcrypt.compare(loginData.password, company.password);
        if (!isValid) {
          return res.status(401).json({ message: "Invalid email or password" });
        }
        // Establish session for the user
        await new Promise<void>((resolve, reject) => {
          req.login(company!, (loginErr) => {
            if (loginErr) return reject(loginErr);
            req.session.save((saveErr) => {
              if (saveErr) return reject(saveErr);
              resolve();
            });
          });
        });
      } else if (req.isAuthenticated() && req.user) {
        // Already authenticated
        company = req.user;
      } else {
        return res.status(400).json({ message: "Authentication required" });
      }
      
      // Determine VAT status
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      
      const vatAmount = vatExempted ? 0 : subtotal * 0.21;
      const totalAmount = subtotal + vatAmount;
      
      // Build redirect URL
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }
      
      console.log(`[Shopping Wizard] Creating payment for ${company.email}, amount: ${totalAmount.toFixed(2)} EUR`);
      
      const bundleDescription = selectedCreditPackage ? ` + ${bundleCredits} credit bundle` : "";
      const groupNames = selectedGroups.map(g => g.name).join(", ");
      const groupDescription = selectedGroups.length > 0 ? groupNames : "Credits";
      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalAmount.toFixed(2),
        },
        description: `HP Chiptuningfiles - ${groupDescription}${selectedOptions.length > 0 ? ` + ${selectedOptions.length} options` : ""}${bundleDescription}`,
        redirectUrl: `${baseUrl}/api/shopping/payment-return?companyId=${company.id}`,
        webhookUrl: `${baseUrl}/api/shopping/payment-webhook`,
        metadata: {
          companyId: company.id.toString(),
          credits: totalCredits.toFixed(2),
          tuningGroupIds: parsedGroupIds.join(","),
          tuningGroupNames: groupNames,
          tuningOptionIds: parsedOptionIds.join(","),
          creditPackageId: selectedCreditPackage ? selectedCreditPackage.id.toString() : "",
          bundleCredits: bundleCredits.toString(),
          isNewUser: isNewUser ? "true" : "false",
        },
      });
      
      // Store pending payment in database
      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: company.id,
        credits: totalCredits.toFixed(2),
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
      });
      
      res.json({ 
        checkoutUrl: payment.getCheckoutUrl(),
        companyId: company.id,
      });
    } catch (error: any) {
      console.error("Shopping wizard payment error:", error);
      res.status(500).json({ message: error.message || "Failed to create payment" });
    }
  });

  // Shopping Wizard - Payment webhook
  // CRITICAL: This webhook MUST create an invoice for every successful payment
  // If invoice creation fails, we return 500 so Mollie retries the webhook
  app.post("/api/shopping/payment-webhook", async (req, res) => {
    const paymentId = req.body.id;
    
    try {
      if (!mollieApiKey) {
        console.error(`[Shopping Webhook] Payment system not configured`);
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      if (!paymentId) {
        return res.status(400).json({ message: "Missing payment ID" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      const payment = await mollieClient.payments.get(paymentId);
      const pendingPayment = await storage.getPendingPaymentByMollieId(paymentId);
      
      if (!pendingPayment) {
        console.log(`[Shopping Webhook] Payment ${paymentId} not found in pending payments`);
        return res.status(200).send("OK");
      }
      
      // Handle failed/canceled/expired payments
      if (payment.status === "failed" || payment.status === "canceled" || payment.status === "expired") {
        await storage.updatePendingPaymentStatus(paymentId, payment.status);
        return res.status(200).send("OK");
      }
      
      // Only process paid payments that are still pending
      if (payment.status !== "paid" || pendingPayment.status !== "pending") {
        return res.status(200).send("OK");
      }
      
      const company = await storage.getCompany(pendingPayment.companyId);
      if (!company) {
        console.error(`[Shopping Webhook] Company ${pendingPayment.companyId} not found`);
        return res.status(200).send("OK");
      }
      
      // IDEMPOTENCY CHECK: Check if invoice already exists for this payment
      const existingInvoice = await storage.getInvoiceByMolliePaymentId(paymentId);
      if (existingInvoice) {
        console.log(`[Shopping Webhook] Invoice ${existingInvoice.invoiceNumber} already exists for payment ${paymentId}`);
        
        // If pending payment is still "pending", we need to add credits (they were missed)
        if (pendingPayment.status === "pending") {
          console.log(`[Shopping Webhook] Invoice exists but credits not added - completing transaction`);
          const credits = parseFloat(pendingPayment.credits);
          const currentBalance = parseFloat(company.creditBalance || "0");
          const newBalance = currentBalance + credits;
          
          await storage.updateCompanyCredits(company.id, parseFloat(newBalance.toFixed(2)));
          await storage.createCreditTransaction({
            companyId: company.id,
            amount: credits.toFixed(2),
            type: "purchase",
            description: `Credit purchase via shopping wizard`,
            balanceAfter: newBalance.toFixed(2),
          });
          await storage.updatePendingPaymentStatus(paymentId, "processed");
          
          console.log(`[Shopping Webhook] Credits added on retry: ${credits} to company ${company.id}`);
        }
        
        // Try to generate PDF if it's pending
        if (existingInvoice.pdfStatus === 'pending' || existingInvoice.pdfStatus === 'failed') {
          try {
            const pdfUrl = await generateInvoicePdf(existingInvoice);
            await storage.updateInvoicePdfUrl(existingInvoice.id, pdfUrl);
            console.log(`[Shopping Webhook] PDF generated for existing invoice ${existingInvoice.invoiceNumber}`);
          } catch (pdfError) {
            console.error(`[Shopping Webhook] PDF generation failed for invoice ${existingInvoice.invoiceNumber}:`, pdfError);
            await storage.updateInvoicePdfStatus(existingInvoice.id, 'failed', String(pdfError));
          }
        }
        return res.status(200).send("OK");
      }
      
      const credits = parseFloat(pendingPayment.credits);
      const metadata = payment.metadata as Record<string, string> | null;
      const isNewUser = metadata?.isNewUser === "true";
      const tuningGroupNames = metadata?.tuningGroupNames || "Credits";
      const amountPaid = pendingPayment.amountEuros;
      
      console.log(`[Shopping Webhook] Processing payment ${paymentId}: credits=${credits}, amount=${amountPaid}`);
      
      // STEP 1: Create invoice FIRST (this is the critical record)
      const invoiceNumber = await storage.getNextInvoiceNumber();
      const totalAmountNum = parseFloat(amountPaid);
      
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      const vatPercentage = vatExempted ? "0" : "21";
      
      let subtotalAmount: number;
      let vatAmount: number;
      
      if (vatExempted) {
        subtotalAmount = totalAmountNum;
        vatAmount = 0;
      } else {
        subtotalAmount = totalAmountNum / 1.21;
        vatAmount = totalAmountNum - subtotalAmount;
      }
      
      const customerAddress = [
        company.street,
        company.houseNumber ? `${company.street} ${company.houseNumber}` : null,
        `${company.postalCode || ''} ${company.city || ''}`.trim(),
      ].filter(Boolean).join("\n").replace(company.street + "\n" + company.street, company.street || '');
      
      console.log(`[Shopping Webhook] Creating invoice ${invoiceNumber} with credits=${credits.toFixed(2)}, total=${totalAmountNum.toFixed(2)}`);
      
      const invoice = await storage.createInvoice({
        invoiceNumber,
        companyId: company.id,
        molliePaymentId: paymentId,
        credits: credits.toFixed(2),
        subtotalAmount: subtotalAmount.toFixed(2),
        vatPercentage,
        vatAmount: vatAmount.toFixed(2),
        totalAmount: totalAmountNum.toFixed(2),
        vatExempted,
        customerName: company.name || `${company.firstName} ${company.lastName}`,
        customerEmail: company.email,
        customerAddress,
        customerVatNumber: company.vatNumber,
        customerCountry: company.country || 'Unknown',
        status: "paid",
        description: `${tuningGroupNames} - Credits Purchase`,
        pdfStatus: "pending",
      });
      
      console.log(`[Shopping Webhook] Invoice ${invoiceNumber} created with ID ${invoice.id}`);
      
      // STEP 2: Now add credits (invoice is safely stored)
      // Apply double credits promotion if active
      const { finalCredits, bonusCredits, isPromoActive } = getPromoCredits(credits);
      
      const currentBalance = parseFloat(company.creditBalance || "0");
      const newBalance = currentBalance + finalCredits;
      
      await storage.updateCompanyCredits(company.id, parseFloat(newBalance.toFixed(2)));
      
      // Create transaction for base credits
      await storage.createCreditTransaction({
        companyId: company.id,
        amount: credits.toFixed(2),
        type: "purchase",
        description: `Credit purchase via shopping wizard (Payment: ${paymentId})`,
        balanceAfter: (currentBalance + credits).toFixed(2),
      });
      
      // If promo active, create separate transaction for bonus credits
      if (isPromoActive && bonusCredits > 0) {
        await storage.createCreditTransaction({
          companyId: company.id,
          amount: bonusCredits.toFixed(2),
          type: "bonus",
          description: `🎄 Christmas Double Credits Bonus - FREE bonus credits!`,
          balanceAfter: newBalance.toFixed(2),
        });
        console.log(`[Shopping Webhook] PROMO: Added ${bonusCredits} bonus credits for Christmas Double Credits promotion!`);
      }
      
      // STEP 3: Mark payment as processed
      await storage.updatePendingPaymentStatus(paymentId, "processed");
      
      console.log(`[Shopping Webhook] Credits added: ${finalCredits} (base: ${credits}, bonus: ${bonusCredits}) to company ${company.id}, new balance: ${newBalance}`);
      
      // STEP 4: Generate PDF (non-blocking - if it fails, invoice still exists)
      let pdfBuffer: Buffer | null = null;
      try {
        const pdfUrl = await generateInvoicePdf(invoice);
        await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
        pdfBuffer = await generateInvoicePdfBuffer(invoice);
        console.log(`[Shopping Webhook] PDF generated for invoice ${invoiceNumber}`);
      } catch (pdfError) {
        console.error(`[Shopping Webhook] PDF generation failed for invoice ${invoiceNumber}:`, pdfError);
        await storage.updateInvoicePdfStatus(invoice.id, 'failed', String(pdfError));
      }
      
      // STEP 5: Send emails (non-blocking)
      if (pdfBuffer) {
        const invoiceAttachment: EmailAttachment = {
          filename: `invoice-${invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        };
        
        sendTemplatedEmail(
          "invoice_email",
          company.email,
          company.name || company.email,
          {
            customerName: company.name || company.firstName || "Customer",
            invoiceNumber: invoiceNumber,
            amount: totalAmountNum.toFixed(2),
            invoiceDate: new Date().toLocaleDateString("en-GB"),
            dueDate: new Date().toLocaleDateString("en-GB"),
          },
          company.preferredLanguage || "en",
          "View Invoice",
          undefined,
          company.id,
          [invoiceAttachment]
        ).catch(err => console.error("[EMAIL ERROR] Failed to send invoice_email:", err));
      }
      
      // Send customer notification
      const notificationMessage = isPromoActive 
        ? `🎄 ${credits.toFixed(2)} credits + ${bonusCredits.toFixed(2)} BONUS credits (Double Credits Promo) = ${finalCredits.toFixed(2)} total credits added!`
        : `${credits.toFixed(2)} credits have been added to your account.`;
      
      await storage.createNotification({
        companyId: company.id,
        title: isPromoActive ? "🎄 Double Credits Added!" : "Credits Added",
        message: notificationMessage,
        type: "credit_purchase",
      });
      
      broadcastToCustomer(company.id, {
        type: "credits_added",
        credits: finalCredits.toFixed(2),
        bonusCredits: isPromoActive ? bonusCredits.toFixed(2) : "0",
        newBalance: newBalance.toFixed(2),
        isPromoActive,
      });
      
      // Send confirmation email to customer
      const emailCreditsText = isPromoActive 
        ? `${credits.toFixed(2)} + ${bonusCredits.toFixed(2)} BONUS = ${finalCredits.toFixed(2)}`
        : credits.toFixed(2);
      
      sendTemplatedEmail(
        "credit_purchase_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || company.firstName || "Customer",
          creditsAdded: emailCreditsText,
          bonusCredits: bonusCredits.toFixed(2),
          totalCredits: finalCredits.toFixed(2),
          newBalance: newBalance.toFixed(2),
          tuningGroupName: tuningGroupNames,
          amountPaid,
          isPromoActive: isPromoActive ? "true" : "false",
          promoMessage: isPromoActive ? "🎄 Christmas Double Credits Promotion Applied!" : "",
        },
        company.preferredLanguage || "en",
        "Go to Dashboard",
        undefined,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send credit_purchase email:", err));
      
      // Send notification email to all admins
      const allCompanies = await storage.getAllCompanies();
      const adminUsers = allCompanies.filter((c: Company) => c.isAdmin && c.email);
      
      for (const admin of adminUsers) {
        const adminEmailType = isNewUser ? "new_customer_credit_purchase_admin" : "credit_purchase_admin";
        sendTemplatedEmail(
          adminEmailType as any,
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
            creditsAdded: emailCreditsText,
            bonusCredits: bonusCredits.toFixed(2),
            totalCredits: finalCredits.toFixed(2),
            newBalance: newBalance.toFixed(2),
            tuningGroupName: tuningGroupNames,
            amountPaid,
            isNewUser: isNewUser ? "Yes" : "No",
            isPromoActive: isPromoActive ? "Yes - Double Credits!" : "No",
          },
          admin.preferredLanguage || "en",
          "View Customer",
          undefined,
          admin.id
        ).catch(err => console.error(`[EMAIL ERROR] Failed to send admin notification:`, err));
      }
      
      console.log(`[Shopping Webhook] Payment ${paymentId} fully processed, invoice ${invoiceNumber} created`);
      res.status(200).send("OK");
      
    } catch (error: any) {
      // CRITICAL: Return 500 so Mollie will retry the webhook
      console.error(`[Shopping Webhook] CRITICAL ERROR for payment ${paymentId}:`, error);
      res.status(500).json({ message: error.message });
    }
  });

  // Shopping Wizard - Payment return (redirect after Mollie)
  app.get("/api/shopping/payment-return", async (req, res) => {
    const { companyId } = req.query;
    
    // Redirect to shopping wizard success page - use same logic as create-payment
    let baseUrl = "http://localhost:5000";
    const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
    
    if (isProduction && process.env.REPLIT_DOMAINS) {
      const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
      baseUrl = `https://${primaryDomain}`;
    } else if (process.env.REPLIT_DEV_DOMAIN) {
      baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
    }
    
    res.redirect(`${baseUrl}/pricing?step=4&companyId=${companyId}`);
  });

  // Shopping Wizard - Check payment status
  app.get("/api/shopping/check-payment-status", async (req, res) => {
    try {
      const { companyId } = req.query;
      
      if (!companyId) {
        return res.json({ success: false, error: "Missing companyId" });
      }
      
      const companyIdNum = parseInt(companyId as string, 10);
      
      // Check for recent successful payment for this company
      const pendingPayments = await storage.getPendingPaymentsByCompanyId(companyIdNum);
      
      // Look for a recently paid payment (within last 10 minutes)
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const successfulPayment = pendingPayments.find(
        p => p.status === "paid" && new Date(p.createdAt) > tenMinutesAgo
      );
      
      if (successfulPayment) {
        return res.json({ success: true });
      }
      
      // Check if there's a pending payment that's still being processed
      const pendingPayment = pendingPayments.find(p => p.status === "pending");
      if (pendingPayment && mollieApiKey) {
        // Check actual Mollie status
        const mollieClient = createMollieClient({ apiKey: mollieApiKey });
        const payment = await mollieClient.payments.get(pendingPayment.molliePaymentId);
        
        if (payment.status === "paid") {
          return res.json({ success: true });
        }
      }
      
      return res.json({ success: false });
    } catch (error: any) {
      console.error("[Shopping] Check payment status error:", error);
      return res.json({ success: false, error: error.message });
    }
  });
  
  app.post("/api/payments/create", isAuthenticated, async (req, res) => {
    try {
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      const { tuningGroupIds, tuningOptionIds } = req.body;
      
      // Server-side validation: calculate price from ACTIVE services only
      const allGroups = await storage.getActiveTuningGroups();
      const allOptions = await storage.getActiveTuningOptions();
      
      const parsedGroupIds = Array.isArray(tuningGroupIds) ? tuningGroupIds.map((id: any) => parseInt(id)) : [];
      const parsedOptionIds = Array.isArray(tuningOptionIds) ? tuningOptionIds.map((id: any) => parseInt(id)) : [];
      
      const selectedGroups = allGroups.filter(g => parsedGroupIds.includes(g.id));
      const selectedOptions = allOptions.filter(o => parsedOptionIds.includes(o.id));
      
      if (selectedGroups.length === 0 && selectedOptions.length === 0) {
        return res.status(400).json({ message: "No valid services selected" });
      }
      
      // Calculate credits from server-side data
      const groupCredits = selectedGroups.reduce((sum, g) => sum + parseFloat(g.credits), 0);
      const optionCredits = selectedOptions.reduce((sum, o) => sum + parseFloat(o.credits), 0);
      const totalCredits = groupCredits + optionCredits;
      
      // Get user's current credit balance - convert to number to avoid string issues
      const userBalance = Number(req.user!.creditBalance) || 0;
      
      // Calculate only the credits needed (difference between total and balance)
      const creditsNeeded = Math.max(0, totalCredits - userBalance);
      
      if (creditsNeeded <= 0) {
        return res.status(400).json({ message: "You already have enough credits for this order" });
      }
      
      // Get base price per credit from credit packages (same logic as frontend)
      const creditPackages = await storage.getActiveCreditPackages();
      const sortedPackages = [...creditPackages].sort((a, b) => a.sortOrder - b.sortOrder);
      const basePricePerCredit = sortedPackages.length > 0 ? parseFloat(sortedPackages[0].pricePerCredit) : 1;
      
      // Calculate subtotal (excl. VAT) for the credits needed
      const subtotalNeeded = creditsNeeded * basePricePerCredit;
      
      if (subtotalNeeded <= 0) {
        return res.status(400).json({ message: "Invalid payment amount" });
      }
      
      // Get company to determine VAT status
      const company = await storage.getCompany(req.user!.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      // Determine VAT:
      // - Belgian customers with VAT number: 21% VAT
      // - Outside Belgium with VAT number: NO VAT (reverse charge)
      // - No VAT number: ALWAYS 21% VAT
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      
      const vatAmount = vatExempted ? 0 : subtotalNeeded * 0.21;
      const totalAmount = subtotalNeeded + vatAmount;
      
      // In production (REPLIT_DEPLOYMENT=1), use REPLIT_DOMAINS
      // In development, use REPLIT_DEV_DOMAIN
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        // Production: use the first domain from REPLIT_DOMAINS
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        // Development: use dev domain
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }
      
      console.log(`[Mollie] Creating payment with baseUrl: ${baseUrl}, isProduction: ${isProduction}`);
      
      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalAmount.toFixed(2),
        },
        description: `Purchase ${creditsNeeded.toFixed(2)} credits for HP Chiptuningfiles`,
        redirectUrl: `${baseUrl}/api/payments/return`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          companyId: req.user!.id.toString(),
          credits: creditsNeeded.toFixed(2),
        },
      });
      
      // Store pending payment in database for verification
      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: req.user!.id,
        credits: creditsNeeded.toFixed(2),
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
      });
      
      res.json({ checkoutUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("Mollie payment creation error:", error);
      res.status(500).json({ message: error.message || "Failed to create payment" });
    }
  });

  // Create payment with file upload - auto-submits file order after payment
  app.post("/api/payments/create-with-file", isAuthenticated, upload.single("file"), async (req, res) => {
    let originalFileUrl: string | null = null;
    try {
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const {
        vehicleMake,
        vehicleModel,
        vehicleGeneration,
        engine,
        vin,
        ecuType,
        toolUsed,
        tuningStage,
        options,
        additionalComments,
        engineHP,
        engineKW,
        vehicleYear,
        gearbox,
        licensePlate,
        fuelType,
        readMethod,
        hardwareNumber,
        softwareNumber,
        serviceTimeframe,
        onDyno,
        serviceInfo,
        tuningGroupIds,
        tuningOptionIds,
      } = req.body;

      // Validate required fields
      if (!vehicleMake || !vehicleModel) {
        return res.status(400).json({ message: "Vehicle make and model are required" });
      }

      const mollieClient = createMollieClient({ apiKey: mollieApiKey });

      // Calculate credits required using server-side data
      const allGroups = await storage.getActiveTuningGroups();
      const allOptions = await storage.getActiveTuningOptions();

      // Safely parse tuningGroupIds and tuningOptionIds with try-catch
      let parsedGroupIds: number[] = [];
      let parsedOptionIds: number[] = [];
      
      try {
        parsedGroupIds = Array.isArray(tuningGroupIds) 
          ? tuningGroupIds.map((id: any) => parseInt(id)) 
          : tuningGroupIds ? JSON.parse(tuningGroupIds).map((id: any) => parseInt(id)) : [];
      } catch (e) {
        return res.status(400).json({ message: "Invalid tuning group selection" });
      }
      
      try {
        parsedOptionIds = Array.isArray(tuningOptionIds) 
          ? tuningOptionIds.map((id: any) => parseInt(id)) 
          : tuningOptionIds ? JSON.parse(tuningOptionIds).map((id: any) => parseInt(id)) : [];
      } catch (e) {
        return res.status(400).json({ message: "Invalid tuning option selection" });
      }

      const selectedGroups = allGroups.filter(g => parsedGroupIds.includes(g.id));
      const selectedOptions = allOptions.filter(o => parsedOptionIds.includes(o.id));

      if (selectedGroups.length === 0 && selectedOptions.length === 0) {
        return res.status(400).json({ message: "No valid services selected" });
      }

      const groupCredits = selectedGroups.reduce((sum, g) => sum + parseFloat(g.credits), 0);
      const optionCredits = selectedOptions.reduce((sum, o) => sum + parseFloat(o.credits), 0);
      const totalCredits = groupCredits + optionCredits;

      const userBalance = Number(req.user!.creditBalance) || 0;
      const creditsNeeded = Math.max(0, totalCredits - userBalance);

      if (creditsNeeded <= 0) {
        return res.status(400).json({ message: "You already have enough credits for this order" });
      }

      // Get base price per credit
      const creditPackages = await storage.getActiveCreditPackages();
      const sortedPackages = [...creditPackages].sort((a, b) => a.sortOrder - b.sortOrder);
      const basePricePerCredit = sortedPackages.length > 0 ? parseFloat(sortedPackages[0].pricePerCredit) : 1;

      const subtotalNeeded = creditsNeeded * basePricePerCredit;

      if (subtotalNeeded <= 0) {
        return res.status(400).json({ message: "Invalid payment amount" });
      }

      const company = await storage.getCompany(req.user!.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      // Determine VAT
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;

      const vatAmount = vatExempted ? 0 : subtotalNeeded * 0.21;
      const totalAmount = subtotalNeeded + vatAmount;

      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";

      if (isProduction && process.env.REPLIT_DOMAINS) {
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }

      console.log(`[Mollie] Creating payment with file for baseUrl: ${baseUrl}`);

      // Upload file to Object Storage before creating payment
      const fileBuffer = fs.readFileSync(req.file.path);
      originalFileUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "original-files",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);

      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: totalAmount.toFixed(2),
        },
        description: `Purchase ${creditsNeeded.toFixed(2)} credits + File submission for HP Chiptuningfiles`,
        redirectUrl: `${baseUrl}/api/payments/return`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          companyId: req.user!.id.toString(),
          credits: creditsNeeded.toFixed(2),
          hasFileOrder: "true",
        },
      });

      // Store pending file order data
      let parsedOptions2: number[] = [];
      try {
        parsedOptions2 = options ? JSON.parse(options) : [];
      } catch (e) {
        // Fall back to empty array if parsing fails
        parsedOptions2 = [];
      }
      const pendingFileOrderData = {
        vehicleMake,
        vehicleModel,
        vehicleGeneration: vehicleGeneration || null,
        engine: engine || null,
        vin: vin || null,
        ecuType: ecuType || null,
        toolUsed: toolUsed || null,
        tuningStage,
        options: parsedOptions2,
        additionalComments: additionalComments || null,
        originalFileName: req.file.originalname,
        originalFileUrl,
        engineHP: engineHP || null,
        engineKW: engineKW || null,
        vehicleYear: vehicleYear || null,
        gearbox: gearbox || null,
        licensePlate: licensePlate || null,
        fuelType: fuelType || null,
        readMethod: readMethod || null,
        hardwareNumber: hardwareNumber || null,
        softwareNumber: softwareNumber || null,
        serviceTimeframe: serviceTimeframe || null,
        onDyno: onDyno || null,
        serviceInfo: serviceInfo || null,
        creditsRequired: totalCredits,
      };

      // Store pending payment with file order data
      await storage.createPendingPayment({
        molliePaymentId: payment.id,
        companyId: req.user!.id,
        credits: creditsNeeded.toFixed(2),
        amountEuros: totalAmount.toFixed(2),
        status: "pending",
        pendingFileOrderData,
      });

      res.json({ checkoutUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      // Cleanup uploaded file on error
      if (originalFileUrl) await objectStorageService.deleteFile(originalFileUrl).catch(() => {});
      console.error("Mollie payment with file creation error:", error);
      res.status(500).json({ message: error.message || "Failed to create payment" });
    }
  });
  
  app.post("/api/payments/webhook", async (req, res) => {
    console.log("[WEBHOOK] ========================================");
    console.log("[WEBHOOK] Mollie webhook received at:", new Date().toISOString());
    console.log("[WEBHOOK] Request body:", JSON.stringify(req.body));
    console.log("[WEBHOOK] Request headers host:", req.headers.host);
    console.log("[WEBHOOK] Environment - REPLIT_DEPLOYMENT:", process.env.REPLIT_DEPLOYMENT);
    console.log("[WEBHOOK] Environment - REPLIT_DOMAINS:", process.env.REPLIT_DOMAINS);
    
    try {
      if (!mollieApiKey) {
        console.log("[WEBHOOK] ERROR: Mollie API key not configured");
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      const { id } = req.body;
      
      if (!id) {
        console.log("[WEBHOOK] ERROR: No payment ID in request body");
        return res.status(400).json({ message: "Payment ID required" });
      }
      
      console.log("[WEBHOOK] Processing payment ID:", id);
      
      // Verify payment with Mollie API
      const payment = await mollieClient.payments.get(id);
      console.log("[WEBHOOK] Payment status from Mollie:", payment.status);
      console.log("[WEBHOOK] Payment metadata:", JSON.stringify(payment.metadata));
      
      // Handle failed/expired/canceled payments
      if (payment.status === "failed" || payment.status === "expired" || payment.status === "canceled") {
        await storage.updatePendingPaymentStatus(id, payment.status);
        console.log(`Payment ${id} marked as ${payment.status}`);
        
        // Check if this is a subscription payment and handle retry logic
        const metadata = payment.metadata as Record<string, string> | null;
        const paymentType = metadata?.type;
        
        if (paymentType === "subscription_first" || paymentType === "subscription_recurring") {
          const companyId = metadata?.companyId ? parseInt(metadata.companyId) : null;
          const packageId = metadata?.packageId ? parseInt(metadata.packageId) : null;
          const monthlyPrice = metadata?.monthlyPrice;
          
          // For recurring payments, also check subscriptionId from Mollie
          const mollieSubscriptionId = (payment as any).subscriptionId;
          
          if (companyId || mollieSubscriptionId) {
            let company: Company | undefined;
            let companySubscription: any | undefined;
            
            if (mollieSubscriptionId) {
              companySubscription = await storage.getCompanySubscriptionByMollieId(mollieSubscriptionId);
              if (companySubscription) {
                company = await storage.getCompany(companySubscription.companyId);
              }
            } else if (companyId) {
              company = await storage.getCompany(companyId);
              companySubscription = await storage.getCompanySubscription(companyId);
            }
            
            if (company && companySubscription) {
              const pkg = packageId ? await storage.getSubscriptionPackage(packageId) : await storage.getSubscriptionPackage(companySubscription.packageId);
              const subscriptionName = pkg?.name || "Subscription";
              const amount = monthlyPrice || payment.amount?.value || "0.00";
              
              const currentRetryCount = companySubscription.paymentRetryCount || 0;
              const failureReason = payment.status === "failed" ? "Payment declined" : 
                                    payment.status === "expired" ? "Payment expired" : "Payment cancelled";
              
              if (currentRetryCount < 2) {
                // Schedule retry in 2 days
                const nextRetryAt = new Date();
                nextRetryAt.setDate(nextRetryAt.getDate() + 2);
                
                await storage.updateCompanySubscription(companySubscription.id, {
                  paymentStatus: "past_due",
                  paymentRetryCount: currentRetryCount + 1,
                  nextPaymentRetryAt: nextRetryAt,
                  lastPaymentFailedAt: new Date(),
                  paymentFailureReason: failureReason,
                });
                
                // Send payment failed warning email
                const retryDateFormatted = nextRetryAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
                sendTemplatedEmail(
                  "subscription_payment_failed_customer",
                  company.email,
                  company.name || company.email,
                  {
                    customerName: company.name || company.firstName || "Customer",
                    subscriptionName,
                    amount,
                    retryDate: retryDateFormatted,
                    retryCount: (currentRetryCount + 1).toString(),
                    maxRetries: "2",
                  },
                  company.preferredLanguage || "en",
                  undefined,
                  undefined,
                  company.id
                ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_payment_failed_customer email:", err));
                
                // Create notification for customer
                await storage.createNotification({
                  companyId: company.id,
                  title: "Payment Failed",
                  message: `Your subscription payment of €${amount} has failed. We will retry on ${retryDateFormatted}. Please update your payment method.`,
                  type: "payment",
                  isRead: false,
                });
                
                console.log(`Subscription payment failed for company ${company.id}, retry ${currentRetryCount + 1}/2 scheduled for ${nextRetryAt.toISOString()}`);
              } else {
                // Max retries reached (2 retries = 4 days), cancel subscription and deduct credits
                const creditsToDeduct = companySubscription.totalCreditsProvided || 0;
                const currentBalance = parseFloat(company.creditBalance?.toString() || "0");
                const newBalance = Math.max(0, currentBalance - creditsToDeduct);
                
                // Deduct subscription credits from customer
                if (creditsToDeduct > 0) {
                  await storage.updateCompanyCredits(company.id, newBalance);
                  await storage.createCreditTransaction({
                    companyId: company.id,
                    amount: -creditsToDeduct,
                    type: "subscription_cancellation",
                    description: `Subscription cancelled due to payment failure - ${creditsToDeduct} credits removed`,
                    balanceAfter: newBalance,
                  });
                }
                
                // Cancel the subscription
                await storage.updateCompanySubscription(companySubscription.id, {
                  status: "cancelled",
                  paymentStatus: "payment_failed",
                  cancelledAt: new Date(),
                  cancellationEffectiveDate: new Date(),
                  paymentFailureReason: `${failureReason} - Max retries exceeded`,
                });
                
                // Cancel in Mollie if we have a subscription ID
                if (companySubscription.mollieSubscriptionId && company.mollieCustomerId) {
                  try {
                    const mollieClient = createMollieClient({ apiKey: mollieApiKey });
                    await mollieClient.customerSubscriptions.cancel(companySubscription.mollieSubscriptionId, { customerId: company.mollieCustomerId });
                    console.log(`Mollie subscription ${companySubscription.mollieSubscriptionId} cancelled`);
                  } catch (mollieError) {
                    console.error("Failed to cancel Mollie subscription:", mollieError);
                  }
                }
                
                // Send subscription cancelled email
                sendTemplatedEmail(
                  "subscription_cancelled_nonpayment",
                  company.email,
                  company.name || company.email,
                  {
                    customerName: company.name || company.firstName || "Customer",
                    subscriptionName,
                    creditsRemoved: creditsToDeduct.toString(),
                    amount,
                  },
                  company.preferredLanguage || "en",
                  undefined,
                  undefined,
                  company.id
                ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_cancelled_nonpayment email:", err));
                
                // Create notification for customer
                await storage.createNotification({
                  companyId: company.id,
                  title: "Subscription Cancelled",
                  message: `Your subscription has been cancelled due to payment failure. ${creditsToDeduct} credits have been removed from your account.`,
                  type: "subscription",
                  isRead: false,
                });
                
                // Notify admins
                const admins = await storage.getAllCompanies();
                const adminUsers = admins.filter((c: Company) => c.isAdmin && c.email);
                for (const admin of adminUsers) {
                  sendTemplatedEmail(
                    "subscription_cancelled_admin",
                    admin.email,
                    admin.name || admin.email,
                    {
                      customerName: company.name || company.firstName || "Customer",
                      customerEmail: company.email,
                      subscriptionName,
                      endDate: new Date().toLocaleDateString("en-GB"),
                      reason: "Payment failure - max retries exceeded",
                    },
                    admin.preferredLanguage || "en"
                  ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_cancelled_admin email:", err));
                }
                
                console.log(`Subscription cancelled for company ${company.id} due to payment failure. ${creditsToDeduct} credits removed.`);
              }
            }
          }
        }
        
        return res.status(200).send("OK");
      }
      
      if (payment.status === "paid") {
        const metadata = payment.metadata as Record<string, string> | null;
        const paymentType = metadata?.type;
        
        // Real-time cash notification to all admins
        const payerCompanyId = metadata?.companyId ? parseInt(metadata.companyId) : null;
        const payerCompany = payerCompanyId ? await storage.getCompany(payerCompanyId) : null;
        broadcastToAdmins({
          type: "payment_received",
          amount: payment.amount?.value || "0.00",
          currency: payment.amount?.currency || "EUR",
          company: payerCompany?.name || payerCompany?.email || "Customer",
          paymentType: paymentType || "credit_purchase",
          timestamp: new Date().toISOString(),
        });
        
        // Handle subscription first payment
        if (paymentType === "subscription_first") {
          const companyId = parseInt(metadata!.companyId);
          const packageId = parseInt(metadata!.packageId);
          const commitmentMonths = parseInt(metadata!.commitmentMonths);
          const monthlyPrice = metadata!.monthlyPrice;
          const creditsPerMonth = parseInt(metadata!.creditsPerMonth);
          const startDate = new Date(metadata!.startDate);
          const nextBillingDate = new Date(metadata!.nextBillingDate);
          const commitmentEndDate = new Date(metadata!.commitmentEndDate);
          
          // Check if subscription already exists (idempotency)
          const existingSubscription = await storage.getCompanySubscription(companyId);
          if (existingSubscription) {
            console.log(`Subscription already exists for company ${companyId}, skipping`);
            return res.status(200).send("OK");
          }
          
          // Create the subscription
          await storage.createCompanySubscription({
            companyId,
            packageId,
            commitmentMonths,
            monthlyPrice,
            creditsPerMonth,
            status: "active",
            startDate,
            nextBillingDate,
            commitmentEndDate,
          });
          
          // Add credits to company
          const company = await storage.getCompany(companyId);
          if (company) {
            // Convert to number to avoid string concatenation
            const newBalance = (Number(company.creditBalance) || 0) + creditsPerMonth;
            await storage.updateCompanyCredits(companyId, newBalance);
            
            await storage.createCreditTransaction({
              companyId,
              amount: creditsPerMonth,
              type: "subscription",
              description: `Subscription activated - ${creditsPerMonth} credits added`,
              balanceAfter: newBalance,
            });
            
            await storage.createNotification({
              companyId,
              title: "Subscription Activated",
              message: `Your subscription is now active. ${creditsPerMonth} credits have been added to your account.`,
              type: "subscription",
              isRead: false,
            });
            
            // Fetch subscription package for use in invoice and emails
            const pkg = await storage.getSubscriptionPackage(packageId);
            
            // Create invoice for subscription payment
            try {
              const invoiceNumber = await storage.getNextInvoiceNumber();
              const priceAmount = parseFloat(monthlyPrice);
              
              const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
              const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
              const vatExempted = !isBelgian && hasValidVatNumber;
              const vatPercentage = vatExempted ? "0" : "21";
              
              let subtotalAmount: number;
              let vatAmount: number;
              let totalAmount: number;
              
              if (vatExempted) {
                totalAmount = priceAmount;
                subtotalAmount = priceAmount;
                vatAmount = 0;
              } else {
                subtotalAmount = priceAmount / 1.21;
                vatAmount = priceAmount - subtotalAmount;
                totalAmount = priceAmount;
              }
              const customerAddress = [
                company.street,
                company.houseNumber,
                company.postalCode,
                company.city,
                company.country,
              ].filter(Boolean).join("\n");
              
              const invoice = await storage.createInvoice({
                invoiceNumber,
                companyId: company.id,
                molliePaymentId: id,
                credits: creditsPerMonth,
                subtotalAmount: subtotalAmount.toFixed(2),
                vatPercentage,
                vatAmount: vatAmount.toFixed(2),
                totalAmount: totalAmount.toFixed(2),
                vatExempted,
                customerName: company.name || `${company.firstName} ${company.lastName}`,
                customerEmail: company.email,
                customerAddress,
                customerVatNumber: company.vatNumber,
                customerCountry: company.country,
                status: "paid",
                description: `${pkg?.name || 'Subscription'} - ${commitmentMonths} months commitment`,
              });
              
              const pdfUrl = await generateInvoicePdf(invoice);
              await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
              
              // Generate invoice PDF buffer for email attachment
              const pdfBuffer = await generateInvoicePdfBuffer(invoice);
              const invoiceAttachment: EmailAttachment = {
                filename: `invoice-${invoiceNumber}.pdf`,
                content: pdfBuffer,
                contentType: "application/pdf",
              };
              
              // Send invoice email with PDF attachment
              sendTemplatedEmail(
                "invoice_email",
                company.email,
                company.name || company.email,
                {
                  customerName: company.name || company.firstName || "Customer",
                  invoiceNumber: invoiceNumber,
                  amount: totalAmount.toFixed(2),
                  invoiceDate: new Date().toLocaleDateString("en-GB"),
                  dueDate: new Date().toLocaleDateString("en-GB"),
                },
                company.preferredLanguage || "en",
                "View Invoice",
                undefined,
                company.id,
                [invoiceAttachment]
              ).catch(err => console.error("[EMAIL ERROR] Failed to send invoice_email:", err));
              
              console.log(`Invoice ${invoiceNumber} created for subscription payment`);
            } catch (invoiceError) {
              console.error("Failed to create subscription invoice:", invoiceError);
            }
            
            // Send subscription purchased email to customer
            sendTemplatedEmail(
              "subscription_purchased_customer",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                subscriptionName: pkg?.name || "Subscription",
                creditsPerMonth: creditsPerMonth.toString(),
                monthlyPrice: monthlyPrice,
                commitmentMonths: commitmentMonths.toString(),
              },
              company.preferredLanguage || "en",
              undefined,
              undefined,
              company.id
            ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_purchased_customer email:", err));
            
            // Send subscription purchased email to admin
            const admins = await storage.getAllCompanies();
            const adminUsers = admins.filter((c: Company) => c.isAdmin && c.email);
            for (const admin of adminUsers) {
              sendTemplatedEmail(
                "subscription_purchased_admin",
                admin.email,
                admin.name || admin.email,
                {
                  customerName: company.name || company.firstName || "Customer",
                  customerEmail: company.email,
                  subscriptionName: pkg?.name || "Subscription",
                  creditsPerMonth: creditsPerMonth.toString(),
                  monthlyPrice: monthlyPrice,
                  commitmentMonths: commitmentMonths.toString(),
                },
                admin.preferredLanguage || "en"
              ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_purchased_admin email:", err));
            }
          }
          
          console.log(`Subscription created for company ${companyId} with ${creditsPerMonth} credits`);
          return res.status(200).send("OK");
        }
        
        // Handle subscription upgrade payment
        if (paymentType === "subscription_upgrade") {
          const companyId = parseInt(metadata!.companyId);
          const packageId = parseInt(metadata!.packageId);
          const currentSubscriptionId = parseInt(metadata!.currentSubscriptionId);
          
          const newPackage = await storage.getSubscriptionPackage(packageId);
          const currentSubscription = await storage.getCompanySubscriptionById(currentSubscriptionId);
          
          if (newPackage && currentSubscription) {
            const creditsDifference = newPackage.creditsPerMonth - currentSubscription.creditsPerMonth;
            
            const company = await storage.getCompany(companyId);
            if (company) {
              // Convert to number to avoid string concatenation
              const newBalance = (Number(company.creditBalance) || 0) + creditsDifference;
              await storage.updateCompanyCredits(companyId, newBalance);
              
              await storage.createCreditTransaction({
                companyId,
                amount: creditsDifference,
                type: "subscription_upgrade",
                description: `Subscription upgraded - ${creditsDifference} extra credits added`,
                balanceAfter: newBalance,
              });
            }
            
            // Update subscription and also reactivate if it was cancelled
            await storage.updateCompanySubscription(currentSubscriptionId, {
              packageId,
              monthlyPrice: newPackage.monthlyPrice,
              creditsPerMonth: newPackage.creditsPerMonth,
              cancelledAt: null,
              cancellationEffectiveDate: null,
            } as any);
            
            // Create invoice for upgrade payment
            if (company) {
              try {
                const proratedAmount = payment.amount?.value ? parseFloat(payment.amount.value) : 0;
                if (proratedAmount > 0) {
                  const invoiceNumber = await storage.getNextInvoiceNumber();
                  
                  const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
                  const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
                  const vatExempted = !isBelgian && hasValidVatNumber;
                  const vatPercentage = vatExempted ? "0" : "21";
                  
                  let subtotalAmount: number;
                  let vatAmount: number;
                  let totalAmount: number;
                  
                  if (vatExempted) {
                    totalAmount = proratedAmount;
                    subtotalAmount = proratedAmount;
                    vatAmount = 0;
                  } else {
                    subtotalAmount = proratedAmount / 1.21;
                    vatAmount = proratedAmount - subtotalAmount;
                    totalAmount = proratedAmount;
                  }
                  
                  const customerAddress = [
                    company.street,
                    company.houseNumber,
                    company.postalCode,
                    company.city,
                    company.country,
                  ].filter(Boolean).join("\n");
                  
                  const invoice = await storage.createInvoice({
                    invoiceNumber,
                    companyId: company.id,
                    molliePaymentId: id,
                    credits: creditsDifference,
                    subtotalAmount: subtotalAmount.toFixed(2),
                    vatPercentage,
                    vatAmount: vatAmount.toFixed(2),
                    totalAmount: totalAmount.toFixed(2),
                    vatExempted,
                    customerName: company.name || `${company.firstName} ${company.lastName}`,
                    customerEmail: company.email,
                    customerAddress,
                    customerVatNumber: company.vatNumber,
                    customerCountry: company.country,
                    status: "paid",
                    description: `Upgrade to ${newPackage.name} - Prorated amount`,
                  });
                  
                  const pdfUrl = await generateInvoicePdf(invoice);
                  await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
                  
                  // Generate invoice PDF buffer for email attachment
                  const pdfBuffer = await generateInvoicePdfBuffer(invoice);
                  const invoiceAttachment: EmailAttachment = {
                    filename: `invoice-${invoiceNumber}.pdf`,
                    content: pdfBuffer,
                    contentType: "application/pdf",
                  };
                  
                  sendTemplatedEmail(
                    "invoice_email",
                    company.email,
                    company.name || company.email,
                    {
                      customerName: company.name || company.firstName || "Customer",
                      invoiceNumber: invoiceNumber,
                      amount: totalAmount.toFixed(2),
                      invoiceDate: new Date().toLocaleDateString("en-GB"),
                      dueDate: new Date().toLocaleDateString("en-GB"),
                    },
                    company.preferredLanguage || "en",
                    "View Invoice",
                    undefined,
                    company.id,
                    [invoiceAttachment]
                  ).catch(err => console.error("[EMAIL ERROR] Failed to send upgrade invoice_email:", err));
                  
                  console.log(`Invoice ${invoiceNumber} created for upgrade payment`);
                }
              } catch (invoiceError) {
                console.error("Failed to create upgrade invoice:", invoiceError);
              }
            }
            
            console.log(`Subscription upgraded for company ${companyId}`);
          }
          
          return res.status(200).send("OK");
        }
        
        // Handle recurring subscription payment (monthly billing)
        if (paymentType === "subscription_recurring" || (payment as any).sequenceType === "recurring") {
          const subscriptionId = (payment as any).subscriptionId;
          
          if (subscriptionId) {
            // Find the company subscription linked to this Mollie subscription
            const companySubscription = await storage.getCompanySubscriptionByMollieId(subscriptionId);
            
            if (companySubscription) {
              const company = await storage.getCompany(companySubscription.companyId);
              
              if (company) {
                // Add monthly credits
                const newBalance = (company.creditBalance || 0) + companySubscription.creditsPerMonth;
                await storage.updateCompanyCredits(company.id, newBalance);
                
                await storage.createCreditTransaction({
                  companyId: company.id,
                  amount: companySubscription.creditsPerMonth,
                  type: "subscription",
                  description: `Monthly subscription - ${companySubscription.creditsPerMonth} credits added`,
                  balanceAfter: newBalance,
                });
                
                // Update next billing date and track total credits provided, reset payment status
                const nextBillingDate = new Date(companySubscription.nextBillingDate);
                nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
                const newTotalCredits = (companySubscription.totalCreditsProvided || 0) + companySubscription.creditsPerMonth;
                await storage.updateCompanySubscription(companySubscription.id, {
                  nextBillingDate,
                  totalCreditsProvided: newTotalCredits,
                  paymentStatus: "active",
                  paymentRetryCount: 0,
                  nextPaymentRetryAt: null,
                  lastPaymentFailedAt: null,
                  paymentFailureReason: null,
                });
                
                // Create invoice for recurring payment
                try {
                  const invoiceNumber = await storage.getNextInvoiceNumber();
                  const priceAmount = parseFloat(companySubscription.monthlyPrice);
                  
                  const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
                  const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
                  const vatExempted = !isBelgian && hasValidVatNumber;
                  const vatPercentage = vatExempted ? "0" : "21";
                  
                  let subtotalAmount: number;
                  let vatAmount: number;
                  let totalAmount: number;
                  
                  if (vatExempted) {
                    totalAmount = priceAmount;
                    subtotalAmount = priceAmount;
                    vatAmount = 0;
                  } else {
                    subtotalAmount = priceAmount / 1.21;
                    vatAmount = priceAmount - subtotalAmount;
                    totalAmount = priceAmount;
                  }
                  
                  const pkg = await storage.getSubscriptionPackage(companySubscription.packageId);
                  const customerAddress = [
                    company.street,
                    company.houseNumber,
                    company.postalCode,
                    company.city,
                    company.country,
                  ].filter(Boolean).join("\n");
                  
                  const invoice = await storage.createInvoice({
                    invoiceNumber,
                    companyId: company.id,
                    molliePaymentId: id,
                    credits: companySubscription.creditsPerMonth,
                    subtotalAmount: subtotalAmount.toFixed(2),
                    vatPercentage,
                    vatAmount: vatAmount.toFixed(2),
                    totalAmount: totalAmount.toFixed(2),
                    vatExempted,
                    customerName: company.name || `${company.firstName} ${company.lastName}`,
                    customerEmail: company.email,
                    customerAddress,
                    customerVatNumber: company.vatNumber,
                    customerCountry: company.country,
                    status: "paid",
                    description: `${pkg?.name || 'Subscription'} - Monthly Payment`,
                  });
                  
                  const pdfUrl = await generateInvoicePdf(invoice);
                  await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
                  
                  // Generate invoice PDF buffer for email attachment
                  const pdfBuffer = await generateInvoicePdfBuffer(invoice);
                  const invoiceAttachment: EmailAttachment = {
                    filename: `invoice-${invoiceNumber}.pdf`,
                    content: pdfBuffer,
                    contentType: "application/pdf",
                  };
                  
                  sendTemplatedEmail(
                    "invoice_email",
                    company.email,
                    company.name || company.email,
                    {
                      customerName: company.name || company.firstName || "Customer",
                      invoiceNumber: invoiceNumber,
                      amount: totalAmount.toFixed(2),
                      invoiceDate: new Date().toLocaleDateString("en-GB"),
                      dueDate: new Date().toLocaleDateString("en-GB"),
                    },
                    company.preferredLanguage || "en",
                    "View Invoice",
                    undefined,
                    company.id,
                    [invoiceAttachment]
                  ).catch(err => console.error("[EMAIL ERROR] Failed to send recurring invoice_email:", err));
                  
                  console.log(`Invoice ${invoiceNumber} created for recurring subscription payment`);
                } catch (invoiceError) {
                  console.error("Failed to create recurring subscription invoice:", invoiceError);
                }
                
                await storage.createNotification({
                  companyId: company.id,
                  title: "Subscription Renewed",
                  message: `Your subscription has been renewed. ${companySubscription.creditsPerMonth} credits have been added to your account.`,
                  type: "subscription",
                  isRead: false,
                });
                
                // Send subscription renewed email to customer
                const pkg = await storage.getSubscriptionPackage(companySubscription.packageId);
                const nextBillingFormatted = new Date(companySubscription.nextBillingDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
                sendTemplatedEmail(
                  "subscription_renewed_customer",
                  company.email,
                  company.name || company.email,
                  {
                    customerName: company.name || company.firstName || "Customer",
                    subscriptionName: pkg?.name || "Subscription",
                    creditsAdded: companySubscription.creditsPerMonth.toString(),
                    nextBillingDate: nextBillingFormatted,
                  },
                  company.preferredLanguage || "en",
                  undefined,
                  undefined,
                  company.id
                ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_renewed_customer email:", err));
                
                // Send subscription renewed email to admins
                const admins = await storage.getAllCompanies();
                const adminUsers = admins.filter((c: Company) => c.isAdmin && c.email);
                for (const admin of adminUsers) {
                  sendTemplatedEmail(
                    "subscription_renewed_admin",
                    admin.email,
                    admin.name || admin.email,
                    {
                      customerName: company.name || company.firstName || "Customer",
                      customerEmail: company.email,
                      subscriptionName: pkg?.name || "Subscription",
                      creditsAdded: companySubscription.creditsPerMonth.toString(),
                    },
                    admin.preferredLanguage || "en"
                  ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_renewed_admin email:", err));
                }
                
                console.log(`Recurring subscription payment processed for company ${company.id}`);
              }
            }
          }
          
          return res.status(200).send("OK");
        }
        
        // Handle EVC credits purchase
        if (paymentType === "evc_credits") {
          const companyId = parseInt(metadata!.companyId);
          const credits = parseInt(metadata!.credits);
          const evcCustomerNumber = metadata!.evcCustomerNumber;
          const packageId = metadata!.packageId ? parseInt(metadata!.packageId) : null;
          
          const company = await storage.getCompany(companyId);
          if (!company) {
            console.error(`Company not found for EVC credits: ${companyId}`);
            return res.status(200).send("OK");
          }
          
          // Get payment amount from Mollie
          const paymentAmount = parseFloat(payment.amount.value);
          
          // Add EVC credits to customer's account
          let evcSuccess = false;
          if (evcCustomerNumber) {
            const { addCreditsToCustomer } = await import("./evc-api");
            const result = await addCreditsToCustomer(evcCustomerNumber, credits);
            evcSuccess = result.success;
            
            if (result.success) {
              console.log(`EVC credits (${credits}) added to customer ${evcCustomerNumber}`);
            } else {
              console.error(`Failed to add EVC credits: ${result.message}`);
            }
          }
          
          // Create notification
          await storage.createNotification({
            companyId,
            title: "EVC Credits Added",
            message: `${credits} EVC credits have been added to your EVC account.`,
            type: "evc_credit_purchase",
            isRead: false,
          });
          
          // Get payment method name
          const evcMollieMethod = payment.method || "unknown";
          const evcMethodNames: Record<string, string> = {
            bancontact: "Bancontact",
            ideal: "iDEAL",
            creditcard: "Credit Card",
            paypal: "PayPal",
            sofort: "SOFORT",
            giropay: "Giropay",
            eps: "EPS",
            kbc: "KBC/CBC",
            belfius: "Belfius",
            applepay: "Apple Pay",
            googlepay: "Google Pay",
          };
          const evcPaymentMethodName = `Mollie - ${evcMethodNames[evcMollieMethod] || evcMollieMethod}`;
          
          // Create invoice for EVC credits purchase
          let evcInvoiceAttachment: EmailAttachment | null = null;
          let evcInvoiceNumber: string = "";
          
          try {
            // Determine if VAT exempted based on customer's country and VAT number
            const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
            const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
            const vatExempted = !isBelgian && hasValidVatNumber;
            const vatPercentage = vatExempted ? "0" : "21";
            
            // Calculate amounts
            let subtotalAmount: number;
            let vatAmount: number;
            let totalAmount: number;
            
            if (vatExempted) {
              totalAmount = paymentAmount;
              subtotalAmount = paymentAmount;
              vatAmount = 0;
            } else {
              totalAmount = paymentAmount;
              subtotalAmount = paymentAmount / 1.21;
              vatAmount = totalAmount - subtotalAmount;
            }
            
            evcInvoiceNumber = await storage.getNextInvoiceNumber();
            
            const customerAddress = [
              `${company.street || ""} ${company.houseNumber || ""}`.trim(),
              `${company.postalCode || ""} ${company.city || ""}`.trim(),
            ].filter(Boolean).join("\n") || "Address not provided";
            
            const evcInvoice = await storage.createInvoice({
              invoiceNumber: evcInvoiceNumber,
              companyId: company.id,
              molliePaymentId: id,
              credits,
              subtotalAmount: subtotalAmount.toFixed(2),
              vatPercentage,
              vatAmount: vatAmount.toFixed(2),
              totalAmount: totalAmount.toFixed(2),
              vatExempted,
              customerName: company.name || `${company.firstName || ""} ${company.lastName || ""}`.trim() || "Customer",
              customerEmail: company.email,
              customerAddress,
              customerVatNumber: company.vatNumber,
              customerCountry: company.country,
              status: "paid",
              description: `EVC Credits: ${credits} credits`,
            });
            
            // Generate PDF for storage
            const evcPdfUrl = await generateInvoicePdf(evcInvoice);
            await storage.updateInvoicePdfUrl(evcInvoice.id, evcPdfUrl);
            
            // Generate invoice PDF buffer for email attachment
            const evcPdfBuffer = await generateInvoicePdfBuffer(evcInvoice);
            evcInvoiceAttachment = {
              filename: `invoice-${evcInvoiceNumber}.pdf`,
              content: evcPdfBuffer,
              contentType: "application/pdf",
            };
            
            console.log(`EVC Invoice ${evcInvoiceNumber} created for company ${company.id}`);
          } catch (invoiceError) {
            console.error("Failed to create EVC invoice:", invoiceError);
          }
          
          // Send email to customer with invoice
          const evcIsProduction = process.env.NODE_ENV === 'production';
          const evcBaseUrl = evcIsProduction 
            ? 'https://hp-chiptuningfiles.com'
            : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
          
          console.log(`[EMAIL] Sending EVC credit purchase confirmation to customer: ${company.email}`);
          
          if (evcInvoiceAttachment) {
            sendTemplatedEmail(
              "evc_credit_purchase_customer",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                credits: credits.toString(),
                evcCustomerNumber: evcCustomerNumber || "N/A",
                amount: paymentAmount.toFixed(2),
                invoiceNumber: evcInvoiceNumber || "N/A",
                paymentMethod: evcPaymentMethodName,
              },
              company.preferredLanguage || "en",
              "View Credits",
              `${evcBaseUrl}/credits`,
              company.id,
              [evcInvoiceAttachment]
            ).catch(err => console.error("[EMAIL ERROR] Failed to send evc_credit_purchase_customer email:", err));
          } else {
            sendTemplatedEmail(
              "evc_credit_purchase_customer",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                credits: credits.toString(),
                evcCustomerNumber: evcCustomerNumber || "N/A",
                amount: paymentAmount.toFixed(2),
                invoiceNumber: evcInvoiceNumber || "N/A",
                paymentMethod: evcPaymentMethodName,
              },
              company.preferredLanguage || "en",
              "View Credits",
              `${evcBaseUrl}/credits`,
              company.id
            ).catch(err => console.error("[EMAIL ERROR] Failed to send evc_credit_purchase_customer email:", err));
          }
          
          // Send email to all admins
          const evcAdmins = await storage.getAllCompanies();
          const evcAdminUsers = evcAdmins.filter((c: Company) => c.isAdmin && c.email);
          for (const admin of evcAdminUsers) {
            sendTemplatedEmail(
              "evc_credit_purchase_admin",
              admin.email,
              admin.name || admin.email,
              {
                customerName: company.name || company.firstName || "Customer",
                customerEmail: company.email,
                credits: credits.toString(),
                evcCustomerNumber: evcCustomerNumber || "N/A",
                amount: paymentAmount.toFixed(2),
                invoiceNumber: evcInvoiceNumber || "N/A",
                paymentMethod: evcPaymentMethodName,
              },
              admin.preferredLanguage || "en",
              "View Platform",
              `${evcBaseUrl}/admin/dashboard`,
              admin.id
            ).catch(err => console.error("[EMAIL ERROR] Failed to send evc_credit_purchase_admin email:", err));
          }
          
          return res.status(200).send("OK");
        }
        
        // Look up the pending payment in our database (not from request body)
        console.log("[WEBHOOK] Looking up pending payment for Mollie ID:", id);
        const pendingPayment = await storage.getPendingPaymentByMollieId(id);
        
        if (!pendingPayment) {
          console.error(`[WEBHOOK] ERROR: No pending payment found for Mollie ID: ${id}`);
          console.log("[WEBHOOK] This could indicate:");
          console.log("[WEBHOOK] 1. Payment record was never created");
          console.log("[WEBHOOK] 2. Database connection issue");
          console.log("[WEBHOOK] 3. Different database between payment creation and webhook");
          return res.status(200).send("OK");
        }
        
        console.log("[WEBHOOK] Found pending payment:", JSON.stringify({
          id: pendingPayment.id,
          molliePaymentId: pendingPayment.molliePaymentId,
          companyId: pendingPayment.companyId,
          credits: pendingPayment.credits,
          status: pendingPayment.status,
          amountEuros: pendingPayment.amountEuros
        }));
        
        // Idempotency check: only process if still pending
        const processedPayment = await storage.markPendingPaymentProcessed(id);
        
        if (!processedPayment) {
          // Already processed, skip
          console.log(`[WEBHOOK] Payment ${id} already processed, skipping`);
          return res.status(200).send("OK");
        }
        
        console.log("[WEBHOOK] Payment marked as processed, proceeding with credit addition");
        
        // Use data from our database, not from Mollie metadata (more secure)
        const companyId = pendingPayment.companyId;
        const credits = pendingPayment.credits;
        
        // Get payment method from Mollie and format it nicely
        const mollieMethod = payment.method || "unknown";
        const methodNames: Record<string, string> = {
          bancontact: "Bancontact",
          ideal: "iDEAL",
          creditcard: "Credit Card",
          paypal: "PayPal",
          sofort: "SOFORT",
          giropay: "Giropay",
          eps: "EPS",
          przelewy24: "Przelewy24",
          kbc: "KBC/CBC",
          belfius: "Belfius",
          applepay: "Apple Pay",
          googlepay: "Google Pay",
          klarnapaylater: "Klarna Pay Later",
          klarnasliceit: "Klarna Slice It",
          voucher: "Voucher",
          in3: "IN3",
          twint: "TWINT",
          alma: "Alma",
          trustly: "Trustly",
          billie: "Billie",
          banktransfer: "Bank Transfer",
          directdebit: "Direct Debit",
        };
        const paymentMethodName = `Mollie - ${methodNames[mollieMethod] || mollieMethod}`;
        
        // Check if this is an iFrame subscription payment - skip credit processing if so
        const paymentMetadata = payment.metadata as Record<string, string> | null;
        const metadataType = paymentMetadata?.type;
        
        if (metadataType === "iframe_subscription") {
          // This will be handled by the iFrame subscription handler below
          console.log(`[WEBHOOK] Skipping credit processing for iFrame subscription payment ${id}`);
        } else {
          console.log(`[WEBHOOK] Processing credit purchase for company ${companyId}`);
          const company = await storage.getCompany(companyId);
          if (company) {
            // IMPORTANT: Convert to numbers to avoid string concatenation
            const currentBalance = Number(company.creditBalance) || 0;
            const creditsToAdd = Number(credits) || 0;
            console.log(`[WEBHOOK] Company found: ${company.email}, current balance: ${currentBalance}, adding: ${creditsToAdd}`);
            const newBalance = currentBalance + creditsToAdd;
            await storage.updateCompanyCredits(companyId, newBalance);
            console.log(`[WEBHOOK] Credits updated. New balance: ${newBalance}`);
            
            await storage.createCreditTransaction({
              companyId,
              amount: credits,
              type: "purchase",
              description: `Purchased ${credits} credits via Mollie (Payment: ${id})`,
              balanceAfter: newBalance,
            });
            console.log(`[WEBHOOK] Credit transaction created`);

            // Pre Summer Promo: add bonus credits if metadata says so
            const promoType = paymentMetadata?.promoType;
            const bonusCreditsMeta = paymentMetadata?.bonusCredits ? Number(paymentMetadata.bonusCredits) : 0;
            let finalBalance = newBalance;
            if (promoType === "pre-summer" && bonusCreditsMeta > 0) {
              finalBalance = newBalance + bonusCreditsMeta;
              await storage.updateCompanyCredits(companyId, finalBalance);
              await storage.createCreditTransaction({
                companyId,
                amount: bonusCreditsMeta,
                type: "bonus",
                description: `🌞 Pre Summer Promo - ${bonusCreditsMeta} FREE bonus credits!`,
                balanceAfter: finalBalance,
              });
              console.log(`[WEBHOOK] Pre Summer bonus: added ${bonusCreditsMeta} bonus credits, new balance: ${finalBalance}`);
            }

            await storage.createNotification({
              companyId,
              title: promoType === "pre-summer" ? "🌞 Pre Summer Promo Credits Added!" : "Credits Added",
              message: promoType === "pre-summer" && bonusCreditsMeta > 0
                ? `${credits} credits purchased + ${bonusCreditsMeta} FREE bonus credits added! Total: ${Number(credits) + bonusCreditsMeta} credits.`
                : `${credits} credits have been added to your account.`,
              type: "credit_purchase",
              isRead: false,
            });
            console.log(`[WEBHOOK] Notification created`);
            
            // AUTO-SUBMIT FILE ORDER if pendingFileOrderData exists
            let autoSubmittedFileOrder: any = null;
            if (pendingPayment.pendingFileOrderData) {
              console.log(`[WEBHOOK] Found pending file order data, auto-submitting file order`);
              const fileData = pendingPayment.pendingFileOrderData;
              const creditsToDeduct = fileData.creditsRequired;
              
              // Check if we have enough credits after the purchase
              if (newBalance >= creditsToDeduct) {
                // Deduct credits for the file order
                const balanceAfterOrder = newBalance - creditsToDeduct;
                await storage.updateCompanyCredits(companyId, balanceAfterOrder);
                console.log(`[WEBHOOK] Credits deducted for file order. Balance: ${newBalance} -> ${balanceAfterOrder}`);
                
                // Build the service description for transaction
                const serviceDescription = fileData.tuningStage + (fileData.options.length > 0 ? ` + ${fileData.options.join(', ')}` : '');
                
                // Create credit transaction for file order
                await storage.createCreditTransaction({
                  companyId,
                  amount: -creditsToDeduct,
                  type: "usage",
                  description: `File order: ${fileData.vehicleMake} ${fileData.vehicleModel} - ${serviceDescription}`,
                  balanceAfter: balanceAfterOrder,
                });
                console.log(`[WEBHOOK] Credit transaction for file order created`);
                
                // Create the file order
                autoSubmittedFileOrder = await storage.createFileOrder({
                  companyId,
                  vehicleMake: fileData.vehicleMake,
                  vehicleModel: fileData.vehicleModel,
                  vehicleGeneration: fileData.vehicleGeneration || null,
                  engine: fileData.engine || null,
                  vin: fileData.vin || null,
                  ecuType: fileData.ecuType || null,
                  toolUsed: fileData.toolUsed || null,
                  tuningStage: fileData.tuningStage,
                  options: fileData.options,
                  additionalComments: fileData.additionalComments || null,
                  originalFileName: fileData.originalFileName,
                  originalFileUrl: fileData.originalFileUrl,
                  modifiedFileUrl: null,
                  status: "pending",
                  creditsUsed: creditsToDeduct,
                  engineHP: fileData.engineHP || null,
                  engineKW: fileData.engineKW || null,
                  vehicleYear: fileData.vehicleYear || null,
                  gearbox: fileData.gearbox || null,
                  licensePlate: fileData.licensePlate || null,
                  fuelType: fileData.fuelType || null,
                  readMethod: fileData.readMethod || null,
                  hardwareNumber: fileData.hardwareNumber || null,
                  softwareNumber: fileData.softwareNumber || null,
                  serviceTimeframe: fileData.serviceTimeframe || null,
                  onDyno: fileData.onDyno || null,
                  serviceInfo: fileData.serviceInfo || null,
                });
                console.log(`[WEBHOOK] File order created with ID: ${autoSubmittedFileOrder.id}`);
                
                // Update pending payment with file order ID
                await storage.updatePendingPaymentFileOrderId(pendingPayment.molliePaymentId, autoSubmittedFileOrder.id);
                console.log(`[WEBHOOK] Pending payment updated with file order ID: ${autoSubmittedFileOrder.id}`);
                
                // Create notification for file order
                await storage.createNotification({
                  companyId,
                  title: "File Order Submitted",
                  message: `Your file order for ${fileData.vehicleMake} ${fileData.vehicleModel} has been submitted automatically after payment.`,
                  type: "file_order",
                  isRead: false,
                });
                
                // Broadcast to customer about file order
                broadcastToCustomer(companyId, {
                  type: "file_order",
                  orderId: autoSubmittedFileOrder.id,
                  status: "pending",
                  message: "File order submitted successfully",
                });
                
                // Broadcast to admins about new file order
                broadcastToAdmins({
                  type: "new_order",
                  orderId: autoSubmittedFileOrder.id,
                  company: company.name || company.email,
                  vehicle: `${fileData.vehicleMake} ${fileData.vehicleModel}`,
                  stage: fileData.tuningStage,
                });
                
                // Send email notification to admins about new file order
                const fileOrderAdmins = await storage.getAllCompanies();
                for (const admin of fileOrderAdmins.filter((c: Company) => c.isAdmin)) {
                  sendTemplatedEmail(
                    "new_file_order_admin",
                    admin.email,
                    admin.name || admin.email,
                    {
                      customerName: company.name || company.firstName || "Customer",
                      customerEmail: company.email,
                      vehicleMake: fileData.vehicleMake,
                      vehicleModel: fileData.vehicleModel,
                      tuningStage: fileData.tuningStage,
                      orderId: autoSubmittedFileOrder.id.toString(),
                    },
                    admin.preferredLanguage || "en"
                  ).catch(err => console.error("[EMAIL ERROR] Failed to send new_file_order_admin email:", err));
                }
                
                // Send email notification to customer about file order submission
                const emailIsProduction = process.env.NODE_ENV === 'production';
                const baseUrlForEmail = emailIsProduction 
                  ? 'https://hp-chiptuningfiles.com'
                  : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
                sendTemplatedEmail(
                  "new_file_order_customer",
                  company.email,
                  company.name || company.email,
                  {
                    customerName: company.name || company.firstName || "Customer",
                    vehicleMake: fileData.vehicleMake,
                    vehicleModel: fileData.vehicleModel,
                    tuningStage: fileData.tuningStage,
                    orderId: autoSubmittedFileOrder.id.toString(),
                  },
                  company.preferredLanguage || "en",
                  "View Order",
                  `${baseUrlForEmail}/order/${autoSubmittedFileOrder.id}`,
                  company.id
                ).catch(err => console.error("[EMAIL ERROR] Failed to send new_file_order_customer email:", err));
                
                console.log(`[WEBHOOK] Auto-submitted file order ${autoSubmittedFileOrder.id} for company ${companyId}`);
              } else {
                console.error(`[WEBHOOK] Not enough credits after purchase. Balance: ${newBalance}, Required: ${creditsToDeduct}`);
              }
            }
          
          // Create invoice FIRST so we can attach it to the customer email
          let invoiceAttachment: EmailAttachment | null = null;
          let invoiceNumber: string = "";
          let totalAmount: number = 0;
          
          console.log(`[INVOICE] Starting invoice creation for payment ${id}, company ${company.id}, credits: ${credits}`);
          
          try {
            const amountEuros = parseFloat(pendingPayment.amountEuros);
            console.log(`[INVOICE] Amount parsed: ${amountEuros}, country: ${company.country}, VAT: ${company.vatNumber}`);
            
            // Determine if VAT exempted based on customer's country and VAT number
            // All prices are EXCLUDING VAT
            // Belgian customers WITH VAT number: 21% VAT
            // Outside Belgium WITH VAT number: NO VAT (reverse charge)
            // No VAT number at all: ALWAYS 21% VAT
            const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
            const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
            
            // VAT exempted ONLY if customer is outside Belgium AND has a valid VAT number
            const vatExempted = !isBelgian && hasValidVatNumber;
            const vatPercentage = vatExempted ? "0" : "21";
            
            // Calculate amounts
            let subtotalAmount: number;
            let vatAmount: number;
            
            if (vatExempted) {
              // Total is the paid amount, no VAT
              totalAmount = amountEuros;
              subtotalAmount = amountEuros;
              vatAmount = 0;
            } else {
              // The paid amount includes VAT, we need to reverse calculate
              totalAmount = amountEuros;
              subtotalAmount = amountEuros / 1.21;
              vatAmount = totalAmount - subtotalAmount;
            }
            
            invoiceNumber = await storage.getNextInvoiceNumber();
            
            const customerAddress = [
              `${company.street} ${company.houseNumber}`,
              `${company.postalCode} ${company.city}`,
            ].join("\n");
            
            // Get credit package info for description
            const creditPackage = await storage.getCreditPackageByCredits(credits);
            let description = `${credits} Credits`;
            if (creditPackage && creditPackage.discountPercent > 0) {
              description = `${credits} Credits (${creditPackage.discountPercent}% discount)`;
            }
            
            console.log(`[INVOICE] Creating invoice record: ${invoiceNumber}, credits: ${credits}, subtotal: ${subtotalAmount.toFixed(2)}, total: ${totalAmount.toFixed(2)}`);
            
            const invoice = await storage.createInvoice({
              invoiceNumber,
              companyId: company.id,
              molliePaymentId: id,
              credits,
              subtotalAmount: subtotalAmount.toFixed(2),
              vatPercentage,
              vatAmount: vatAmount.toFixed(2),
              totalAmount: totalAmount.toFixed(2),
              vatExempted,
              customerName: company.name || `${company.firstName} ${company.lastName}`,
              customerEmail: company.email,
              customerAddress,
              customerVatNumber: company.vatNumber,
              customerCountry: company.country,
              status: "paid",
              description,
            });
            
            console.log(`[INVOICE] Invoice record created in database: ${invoice.id}`);
            
            // Generate PDF for storage
            console.log(`[INVOICE] Generating PDF file for invoice ${invoiceNumber}`);
            const pdfUrl = await generateInvoicePdf(invoice);
            await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
            console.log(`[INVOICE] PDF stored at: ${pdfUrl}`);
            
            // Generate invoice PDF buffer for email attachment
            console.log(`[INVOICE] Generating PDF buffer for email attachment`);
            const pdfBuffer = await generateInvoicePdfBuffer(invoice);
            console.log(`[INVOICE] PDF buffer generated, size: ${pdfBuffer.length} bytes`);
            invoiceAttachment = {
              filename: `invoice-${invoiceNumber}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            };
            
            console.log(`[INVOICE] Invoice ${invoiceNumber} created and PDF generated for company ${company.id}`);
          } catch (invoiceError) {
            console.error("[INVOICE] Failed to create invoice for payment:", id, "company:", company.id, "error:", invoiceError);
            // Log more details for debugging
            if (invoiceError instanceof Error) {
              console.error("[INVOICE] Error name:", invoiceError.name, "message:", invoiceError.message);
              console.error("[INVOICE] Stack:", invoiceError.stack);
            }
            // Continue with email even if invoice fails
          }
          
          // Send credit_purchase_customer email WITH invoice attached
          console.log(`[EMAIL] Sending credit purchase confirmation to customer: ${company.email}`);
          let customerEmailResult = false;
          
          // Get tuning group name from Mollie metadata if available
          const tuningGroupName = (paymentMetadata?.tuningGroupNames as string) || "Credits";
          
          // Try sending with attachment first
          if (invoiceAttachment) {
            console.log(`[EMAIL] Attempting to send email with invoice attachment`);
            customerEmailResult = await sendTemplatedEmail(
              "credit_purchase_customer",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                creditsAdded: credits.toString(),
                newBalance: newBalance.toString(),
                amountPaid: pendingPayment.amountEuros,
                tuningGroupName: tuningGroupName,
              },
              company.preferredLanguage || "en",
              "View Balance",
              undefined,
              company.id,
              [invoiceAttachment]
            ).catch(err => {
              console.error("[EMAIL ERROR] Failed to send credit_purchase_customer email with attachment:", err);
              return false;
            });
          }
          
          // If attachment email failed or no attachment, try without attachment
          if (!customerEmailResult) {
            console.log(`[EMAIL] Attempting to send email without attachment (fallback)`);
            customerEmailResult = await sendTemplatedEmail(
              "credit_purchase_customer",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                creditsAdded: credits.toString(),
                newBalance: newBalance.toString(),
                amountPaid: pendingPayment.amountEuros,
                tuningGroupName: tuningGroupName,
              },
              company.preferredLanguage || "en",
              "View Balance",
              undefined,
              company.id
            ).catch(err => {
              console.error("[EMAIL ERROR] Failed to send credit_purchase_customer email without attachment:", err);
              return false;
            });
          }
          
          console.log(`[EMAIL] Customer email final result: ${customerEmailResult ? 'SUCCESS' : 'FAILED'}`);
          
          // Send credit_purchase_admin email to admins
          const allAdmins = await storage.getAllCompanies();
          for (const admin of allAdmins.filter(c => c.isAdmin)) {
            sendTemplatedEmail(
              "credit_purchase_admin",
              admin.email,
              admin.name || admin.email,
              {
                customerName: company.name || company.firstName || "Customer",
                customerEmail: company.email,
                creditsAdded: credits.toString(),
                amountPaid: pendingPayment.amountEuros,
                tuningGroupName: tuningGroupName,
                newBalance: newBalance.toString(),
              },
              admin.preferredLanguage || "en",
              "View Customer",
              undefined,
              admin.id
            ).catch(err => console.error("[EMAIL ERROR] Failed to send credit_purchase_admin email:", err));
          }
        }
        } // Close the else block for non-iFrame payments
      }
      
      // Handle iFrame subscription payment
      if (payment.status === "paid") {
        const metadata = payment.metadata as Record<string, string> | null;
        const paymentType = metadata?.type;
        
        if (paymentType === "iframe_subscription") {
          const companyId = parseInt(metadata!.companyId);
          const basePrice = metadata!.basePrice;
          const vatAmount = metadata!.vatAmount;
          const totalAmount = metadata!.totalAmount;
          
          // Update pending payment status
          await storage.updatePendingPaymentStatus(id, "processed");
          
          const company = await storage.getCompany(companyId);
          if (company) {
            // Create notification for customer
            await storage.createNotification({
              companyId,
              title: "iFrame Subscription Purchased",
              message: "Your iFrame subscription has been purchased successfully. Our engineers will contact you within 24 hours to set up your iFrame access.",
              type: "payment",
              isRead: false,
            });
            
            // Create invoice for iFrame subscription
            let invoiceNumber: string | null = null;
            try {
              invoiceNumber = await storage.getNextInvoiceNumber();
              const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
              const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
              const vatExempted = !isBelgian && hasValidVatNumber;
              
              const customerAddress = [
                company.street,
                company.houseNumber,
                company.postalCode,
                company.city,
                company.country,
              ].filter(Boolean).join("\n");
              
              const invoice = await storage.createInvoice({
                invoiceNumber,
                companyId: company.id,
                molliePaymentId: id,
                credits: 0,
                subtotalAmount: basePrice,
                vatPercentage: vatExempted ? "0" : "21",
                vatAmount: vatAmount,
                totalAmount: totalAmount,
                vatExempted,
                customerName: company.name || `${company.firstName} ${company.lastName}`,
                customerEmail: company.email,
                customerAddress,
                customerVatNumber: company.vatNumber,
                customerCountry: company.country,
                status: "paid",
                description: "iFrame Subscription - 1 Year License",
              });
              
              const pdfUrl = await generateInvoicePdf(invoice);
              await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
              
              // Generate invoice PDF buffer for email attachment
              const pdfBuffer = await generateInvoicePdfBuffer(invoice);
              const invoiceAttachment: EmailAttachment = {
                filename: `invoice-${invoiceNumber}.pdf`,
                content: pdfBuffer,
                contentType: "application/pdf",
              };
              
              // Send customer email with invoice attached
              sendTemplatedEmail(
                "iframe_purchase_customer",
                company.email,
                company.name || company.email,
                {
                  customerName: company.name || company.firstName || "Customer",
                  amount: totalAmount,
                  invoiceNumber: invoiceNumber,
                },
                company.preferredLanguage || "en",
                "View iFrame",
                undefined,
                company.id,
                [invoiceAttachment]
              ).catch(err => console.error("[EMAIL ERROR] Failed to send iframe_purchase_customer email:", err));
              
              console.log(`Invoice ${invoiceNumber} created for iFrame subscription`);
            } catch (invoiceError) {
              console.error("Failed to create iFrame subscription invoice:", invoiceError);
            }
            
            // Send notification email to admins about the iFrame purchase
            const allAdmins = await storage.getAllCompanies();
            for (const admin of allAdmins.filter(c => c.isAdmin)) {
              sendTemplatedEmail(
                "iframe_purchase_admin",
                admin.email,
                admin.name || admin.email,
                {
                  customerName: company.name || company.firstName || "Customer",
                  customerEmail: company.email,
                  amount: totalAmount,
                  invoiceNumber: invoiceNumber || "N/A",
                },
                admin.preferredLanguage || "en"
              ).catch(err => console.error("[EMAIL ERROR] Failed to send iframe_purchase_admin email:", err));
            }
            
            console.log(`iFrame subscription purchased by company ${companyId} for €${totalAmount}`);
          }
          
          return res.status(200).send("OK");
        }
      }
      
      console.log("[WEBHOOK] Webhook processing completed successfully");
      res.status(200).send("OK");
    } catch (error: any) {
      console.error("[WEBHOOK] ========================================");
      console.error("[WEBHOOK] ERROR processing webhook:", error);
      console.error("[WEBHOOK] Error message:", error.message);
      console.error("[WEBHOOK] Error stack:", error.stack);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.get("/api/payments/return", async (req, res) => {
    try {
      // Mollie doesn't pass payment ID in return URL by default, but we can check pending payments
      // The webhook handles the actual payment processing, this is just for user redirect
      // We'll redirect to a status page that will show appropriate message
      res.redirect("/payment-status");
    } catch (error) {
      console.error("Payment return error:", error);
      res.redirect("/payment-status?error=unknown");
    }
  });
  
  // Retry payment endpoint - creates a new payment using stored pending payment data
  app.post("/api/payments/retry/:pendingPaymentId", isAuthenticated, async (req, res) => {
    try {
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Payment system not configured" });
      }
      
      const pendingPaymentId = parseInt(req.params.pendingPaymentId);
      const pendingPayment = await storage.getPendingPaymentById(pendingPaymentId);
      
      if (!pendingPayment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      
      if (pendingPayment.companyId !== req.user!.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      if (pendingPayment.status === "processed") {
        return res.status(400).json({ message: "Payment already processed" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      
      // Determine base URL
      let baseUrl = "http://localhost:5000";
      const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
      
      if (isProduction && process.env.REPLIT_DOMAINS) {
        const primaryDomain = process.env.REPLIT_DOMAINS.split(",")[0];
        baseUrl = `https://${primaryDomain}`;
      } else if (process.env.REPLIT_DEV_DOMAIN) {
        baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
      }
      
      // Create new Mollie payment with same details
      const payment = await mollieClient.payments.create({
        amount: {
          currency: "EUR",
          value: pendingPayment.amountEuros,
        },
        description: `Purchase ${pendingPayment.credits} credits for HP Chiptuningfiles`,
        redirectUrl: `${baseUrl}/api/payments/return`,
        webhookUrl: `${baseUrl}/api/payments/webhook`,
        metadata: {
          companyId: req.user!.id.toString(),
          credits: pendingPayment.credits.toString(),
        },
      });
      
      // Update pending payment with new Mollie ID
      await storage.updatePendingPaymentMollieId(pendingPaymentId, payment.id);
      
      res.json({ checkoutUrl: payment.getCheckoutUrl() });
    } catch (error: any) {
      console.error("Retry payment error:", error);
      res.status(500).json({ message: error.message || "Failed to retry payment" });
    }
  });
  
  // Get latest pending payment for current user
  app.get("/api/payments/latest-pending", isAuthenticated, async (req, res) => {
    try {
      const pendingPayment = await storage.getLatestPendingPaymentByCompanyId(req.user!.id);
      res.json(pendingPayment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Support Tickets
  app.post("/api/tickets", isAuthenticated, upload.array("attachments", 5), async (req, res) => {
    try {
      const companyId = req.user!.id;
      const { category, subject, message, fileOrderId } = req.body;
      
      if (!category || !subject || !message) {
        return res.status(400).json({ message: "Category, subject, and message are required" });
      }
      
      const attachments: { name: string; url: string }[] = [];
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files as Express.Multer.File[]) {
          attachments.push({
            name: file.originalname,
            url: `/uploads/${file.filename}`,
          });
        }
      }
      
      const ticket = await storage.createSupportTicket({
        companyId,
        category,
        subject,
        message,
        fileOrderId: fileOrderId ? parseInt(fileOrderId) : null,
        attachments,
        status: "open",
      });
      
      await storage.createNotificationsForAdmins({
        title: "New Support Ticket",
        message: `A new support ticket has been created: ${subject}`,
        type: "support_ticket",
        isRead: false,
        relatedId: ticket.id,
      });
      
      // Real-time broadcast to admins
      const ticketCreatorForBroadcast = await storage.getCompany(companyId);
      broadcastToAdmins({
        type: "new_ticket",
        ticketId: ticket.id,
        subject: subject,
        company: ticketCreatorForBroadcast?.name || ticketCreatorForBroadcast?.email || "Customer",
        timestamp: new Date().toISOString(),
      });
      
      // Send ticket_created email to admins
      const allCompanies = await storage.getAllCompanies();
      const adminUsers = allCompanies.filter(c => c.isAdmin);
      const ticketCreator = await storage.getCompany(companyId);
      const isProduction = process.env.NODE_ENV === 'production';
      const baseUrl = isProduction 
        ? 'https://hp-chiptuningfiles.com'
        : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
      
      for (const admin of adminUsers) {
        sendTemplatedEmail(
          "ticket_created_admin",
          admin.email,
          admin.name || admin.email,
          {
            ticketId: ticket.id.toString(),
            ticketSubject: subject,
            customerName: ticketCreator?.name || ticketCreator?.firstName || "Customer",
            customerEmail: ticketCreator?.email || "",
            message: message.replace(/<[^>]*>/g, '').substring(0, 200),
          },
          admin.preferredLanguage || "en",
          "View Ticket",
          `${baseUrl}/admin/support`,
          admin.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send ticket_created_admin email:", err));
      }
      
      // Send confirmation email to customer
      if (ticketCreator) {
        sendTemplatedEmail(
          "ticket_created_customer",
          ticketCreator.email,
          ticketCreator.name || ticketCreator.firstName || "Customer",
          {
            customerName: ticketCreator.name || ticketCreator.firstName || "Customer",
            ticketId: ticket.id.toString(),
            ticketSubject: subject,
          },
          ticketCreator.preferredLanguage || "en",
          "View Ticket",
          `${baseUrl}/support`,
          ticketCreator.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send ticket_created_customer email:", err));
      }
      
      res.status(201).json(ticket);
    } catch (error: any) {
      console.error("Create ticket error:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.get("/api/tickets", isAuthenticated, async (req, res) => {
    try {
      const companyId = req.user!.id;
      const tickets = await storage.getCompanySupportTickets(companyId);
      res.json(tickets);
    } catch (error: any) {
      console.error("Get tickets error:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.get("/api/tickets/:id", isAuthenticated, async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicketWithFileOrder(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      if (ticket.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      if (!req.user!.isAdmin && ticket.hasUnreadReply) {
        await storage.markTicketAsRead(ticketId);
      }
      
      res.json(ticket);
    } catch (error: any) {
      console.error("Get ticket error:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.get("/api/admin/tickets", isAdmin, async (req, res) => {
    try {
      const tickets = await storage.getAllSupportTickets();
      res.json(tickets);
    } catch (error: any) {
      console.error("Get all tickets error:", error);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.patch("/api/admin/tickets/:id/status", isAdmin, async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const ticket = await storage.updateSupportTicketStatus(ticketId, status);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      // Send email to customer when ticket status is changed
      const customer = await storage.getCompany(ticket.companyId);
      if (customer) {
        const statusLabels: Record<string, string> = {
          open: "Open",
          in_progress: "In Progress",
          resolved: "Resolved",
          closed: "Closed",
        };
        const statusLabel = statusLabels[status] || status;
        
        const isProduction = process.env.NODE_ENV === 'production';
        const baseUrl = isProduction 
          ? 'https://hp-chiptuningfiles.com'
          : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
        
        sendTemplatedEmail(
          "ticket_status_changed",
          customer.email,
          customer.name || customer.firstName || "Customer",
          {
            customerName: customer.name || customer.firstName || "Customer",
            ticketId: ticket.id.toString(),
            ticketSubject: ticket.subject,
            newStatus: statusLabel,
          },
          customer.preferredLanguage || "en",
          "View Ticket",
          `${baseUrl}/support`,
          customer.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send ticket_status_changed email:", err));
        
        // Create notification for customer
        await storage.createNotification({
          companyId: ticket.companyId,
          title: "Ticket Status Updated",
          message: `Your ticket "${ticket.subject}" status has been changed to ${statusLabel}`,
          type: "support_ticket",
          isRead: false,
          relatedId: ticketId,
        });
        
        // Real-time broadcast to customer
        broadcastToCustomer(ticket.companyId, {
          type: "ticket_status_changed",
          ticketId: ticketId,
          subject: ticket.subject,
          status: statusLabel,
          timestamp: new Date().toISOString(),
        });
      }
      
      res.json(ticket);
    } catch (error: any) {
      console.error("Update ticket status error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tickets/:id/full", isAuthenticated, async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicketFull(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      if (ticket.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      if (!req.user!.isAdmin && ticket.hasUnreadReply) {
        await storage.markTicketAsRead(ticketId);
      }
      
      res.json(ticket);
    } catch (error: any) {
      console.error("Get full ticket error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tickets/attachment/download", isAuthenticated, async (req, res) => {
    try {
      const fileUrl = req.query.url as string;
      const fileName = req.query.name as string;

      if (!fileUrl || !fileName) {
        return res.status(400).json({ message: "Missing url or name parameter" });
      }

      const safeName = path.basename(fileUrl);
      const filePath = path.resolve(process.cwd(), "uploads", safeName);
      const uploadsDir = path.resolve(process.cwd(), "uploads");
      if (!filePath.startsWith(uploadsDir)) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      const sanitizedName = fileName.replace(/[^\w.\-() ]/g, '_');
      res.setHeader("Content-Disposition", `attachment; filename="${sanitizedName}"`);
      res.setHeader("Content-Type", "application/octet-stream");
      res.sendFile(filePath);
    } catch (error: any) {
      console.error("Ticket attachment download error:", error);
      res.status(500).json({ message: "Failed to download attachment" });
    }
  });

  app.post("/api/tickets/:id/messages", isAuthenticated, upload.array("attachments", 5), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      if (ticket.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const attachments: { name: string; url: string }[] = [];
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files as Express.Multer.File[]) {
          attachments.push({
            name: file.originalname,
            url: `/uploads/${file.filename}`,
          });
        }
      }
      
      const ticketMessage = await storage.createTicketMessage({
        ticketId,
        senderId: req.user!.id,
        isAdmin: req.user!.isAdmin || false,
        message,
        attachments,
      });
      
      if (req.user!.isAdmin) {
        await storage.markTicketHasUnreadReply(ticketId, true);
        
        await storage.createNotification({
          companyId: ticket.companyId,
          title: "New Reply on Your Ticket",
          message: `Admin replied to your ticket: ${ticket.subject}`,
          type: "support_ticket",
          isRead: false,
          relatedId: ticketId,
        });
        
        // Real-time broadcast to customer
        broadcastToCustomer(ticket.companyId, {
          type: "ticket_reply",
          ticketId: ticketId,
          subject: ticket.subject,
          timestamp: new Date().toISOString(),
        });
        
        // Send email to customer when admin replies to their ticket
        const emailTemplate = await storage.getEmailTemplateByType("ticket_updated_customer");
        if (emailTemplate) {
          const customer = await storage.getCompany(ticket.companyId);
          if (customer) {
            const translation = emailTemplate.translations.find(t => t.language === (customer.preferredLanguage || "en")) 
              || emailTemplate.translations.find(t => t.language === "en")
              || emailTemplate.translations[0];
            
            if (translation) {
              const variables = {
                ticketId: ticket.id.toString(),
                ticketSubject: ticket.subject,
                customerName: customer.name || "Customer",
                message: message,
              };
              
              const subject = replaceVariables(translation.subject, variables);
              const rawContent = replaceVariables(translation.htmlContent, variables);
              const ticketIsProduction = process.env.NODE_ENV === 'production';
              const ticketBaseUrl = ticketIsProduction 
                ? 'https://hp-chiptuningfiles.com'
                : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
              const htmlContent = wrapEmailContent(rawContent, "View Ticket", `${ticketBaseUrl}/support`);
              
              try {
                await sendEmail({
                  to: customer.email,
                  toName: customer.name || customer.email,
                  subject,
                  htmlContent,
                });
                
                // Store the fully rendered HTML (exactly what was sent to the customer)
                await storage.createSentMail({
                  templateId: emailTemplate.id,
                  companyId: customer.id,
                  recipientEmail: customer.email,
                  subject,
                  htmlContent: htmlContent,
                  status: "sent",
                });
              } catch (emailError) {
                console.error("Failed to send ticket update email to customer:", emailError);
              }
            }
          }
        }
      } else {
        // Reopen ticket if it was resolved when customer replies
        if (ticket.status === "resolved" || ticket.status === "closed") {
          await storage.updateSupportTicketStatus(ticketId, "open");
        }
        
        await storage.createNotificationsForAdmins({
          title: "New Reply on Ticket",
          message: `Customer replied to ticket: ${ticket.subject}`,
          type: "support_ticket",
          isRead: false,
          relatedId: ticketId,
        });
        
        // Real-time broadcast to admins
        broadcastToAdmins({
          type: "ticket_reply",
          ticketId: ticketId,
          subject: ticket.subject,
          company: req.user?.name || req.user?.email || "Customer",
          timestamp: new Date().toISOString(),
        });
        
        // Send email to admins when customer updates a ticket
        const emailTemplate = await storage.getEmailTemplateByType("ticket_updated_admin");
        if (emailTemplate) {
          const company = await storage.getCompany(ticket.companyId);
          const admins = await storage.getAllCompanies();
          const adminUsers = admins.filter(c => c.isAdmin);
          
          for (const admin of adminUsers) {
            const translation = emailTemplate.translations.find(t => t.language === (admin.preferredLanguage || "en")) 
              || emailTemplate.translations.find(t => t.language === "en")
              || emailTemplate.translations[0];
            
            if (translation) {
              const variables = {
                ticketId: ticket.id.toString(),
                ticketSubject: ticket.subject,
                customerName: company?.name || "Customer",
                customerEmail: company?.email || "",
                message: message,
              };
              
              const subject = replaceVariables(translation.subject, variables);
              const rawContent = replaceVariables(translation.htmlContent, variables);
              const adminTicketIsProduction = process.env.NODE_ENV === 'production';
              const adminTicketBaseUrl = adminTicketIsProduction 
                ? 'https://hp-chiptuningfiles.com'
                : (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : 'https://hp-chiptuningfiles.com');
              const htmlContent = wrapEmailContent(rawContent, "View Ticket", `${adminTicketBaseUrl}/admin/support`);
              
              try {
                await sendEmail({
                  to: admin.email,
                  toName: admin.name || admin.email,
                  subject,
                  htmlContent,
                });
                
                // Store the fully rendered HTML (exactly what was sent to the admin)
                await storage.createSentMail({
                  templateId: emailTemplate.id,
                  companyId: admin.id,
                  recipientEmail: admin.email,
                  subject,
                  htmlContent: htmlContent,
                  status: "sent",
                });
              } catch (emailError) {
                console.error("Failed to send ticket update email to admin:", emailError);
              }
            }
          }
        }
      }
      
      res.status(201).json(ticketMessage);
    } catch (error: any) {
      console.error("Create ticket message error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tickets/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicket(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      if (ticket.companyId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const messages = await storage.getTicketMessages(ticketId);
      res.json(messages);
    } catch (error: any) {
      console.error("Get ticket messages error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/ticket-messages/:id", isAdmin, async (req, res) => {
    try {
      const messageId = parseInt(req.params.id);
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const updated = await storage.updateTicketMessage(messageId, message);
      if (!updated) {
        return res.status(404).json({ message: "Message not found" });
      }
      
      res.json(updated);
    } catch (error: any) {
      console.error("Update ticket message error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/ticket-messages/:id", isAdmin, async (req, res) => {
    try {
      const messageId = parseInt(req.params.id);
      
      await storage.deleteTicketMessage(messageId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Delete ticket message error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Email Templates CRUD (Admin only)
  app.get("/api/admin/email-templates", isAdmin, async (req, res) => {
    try {
      const templates = await storage.getAllEmailTemplates();
      res.json(templates);
    } catch (error: any) {
      console.error("Get email templates error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Export all email templates (Admin only) - must be before :id route
  app.get("/api/admin/email-templates/export", isAdmin, async (req, res) => {
    try {
      const templates = await storage.getAllEmailTemplates();
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        templates: templates.map(t => ({
          name: t.name,
          emailType: t.emailType,
          description: t.description,
          variables: t.variables,
          defaultLanguage: t.defaultLanguage,
          isActive: t.isActive,
          translations: t.translations.map(tr => ({
            language: tr.language,
            subject: tr.subject,
            htmlContent: tr.htmlContent
          }))
        }))
      };
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="email-templates-${new Date().toISOString().split('T')[0]}.json"`);
      res.json(exportData);
    } catch (error: any) {
      console.error("Export email templates error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Import email templates (Admin only) - must be before :id route
  app.post("/api/admin/email-templates/import", isAdmin, async (req, res) => {
    try {
      const { templates } = req.body;
      if (!templates || !Array.isArray(templates)) {
        return res.status(400).json({ message: "Invalid import data: templates array required" });
      }

      let created = 0;
      let updated = 0;
      let errors: string[] = [];

      for (const template of templates) {
        try {
          if (!template.name || !template.emailType || !template.translations || !Array.isArray(template.translations) || template.translations.length === 0) {
            errors.push(`Skipped "${template.name || 'unknown'}": missing required fields (name, emailType, translations)`);
            continue;
          }

          const existing = await storage.getEmailTemplateByType(template.emailType);
          
          const translations = template.translations.map((tr: any) => ({
            language: tr.language,
            subject: tr.subject,
            htmlContent: tr.htmlContent
          }));

          if (existing) {
            await storage.updateEmailTemplate(existing.id, {
              name: template.name,
              emailType: template.emailType,
              description: template.description || null,
              variables: template.variables || [],
              defaultLanguage: template.defaultLanguage || "en",
              isActive: template.isActive !== false
            }, translations);
            updated++;
          } else {
            await storage.createEmailTemplate({
              name: template.name,
              emailType: template.emailType,
              description: template.description || null,
              variables: template.variables || [],
              defaultLanguage: template.defaultLanguage || "en",
              isActive: template.isActive !== false
            }, translations);
            created++;
          }
        } catch (templateError: any) {
          errors.push(`Error with "${template.name}": ${templateError.message}`);
        }
      }

      res.json({ 
        success: true, 
        created, 
        updated, 
        errors: errors.length > 0 ? errors : undefined 
      });
    } catch (error: any) {
      console.error("Import email templates error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/email-templates/:id", isAdmin, async (req, res) => {
    try {
      const template = await storage.getEmailTemplate(parseInt(req.params.id));
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error: any) {
      console.error("Get email template error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/email-templates", isAdmin, async (req, res) => {
    try {
      const { translations, ...templateData } = req.body;
      const result = insertEmailTemplateSchema.safeParse(templateData);
      if (!result.success) {
        return res.status(400).json({ message: result.error.message });
      }
      if (!translations || !Array.isArray(translations) || translations.length === 0) {
        return res.status(400).json({ message: "At least one translation is required" });
      }
      if (result.data.emailType) {
        const existingWithType = await storage.getEmailTemplateByType(result.data.emailType);
        if (existingWithType) {
          return res.status(400).json({ message: `Email type '${result.data.emailType}' is already assigned to another template` });
        }
      }
      const template = await storage.createEmailTemplate(result.data, translations);
      res.status(201).json(template);
    } catch (error: any) {
      console.error("Create email template error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/email-templates/:id", isAdmin, async (req, res) => {
    try {
      const { translations, ...templateData } = req.body;
      const templateId = parseInt(req.params.id);
      if (templateData.emailType) {
        const existingWithType = await storage.getEmailTemplateByType(templateData.emailType);
        if (existingWithType && existingWithType.id !== templateId) {
          return res.status(400).json({ message: `Email type '${templateData.emailType}' is already assigned to another template` });
        }
      }
      const template = await storage.updateEmailTemplate(templateId, templateData, translations);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error: any) {
      console.error("Update email template error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/email-templates/:id", isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteEmailTemplate(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Delete email template error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // iFrame Subscriptions (Admin only)
  app.get("/api/admin/iframes", isAdmin, async (req, res) => {
    try {
      const allInvoices = await storage.getAllInvoices();
      // Filter to only iFrame subscription invoices
      const iframeInvoices = allInvoices.filter(inv => 
        inv.description?.toLowerCase().includes("iframe")
      );
      res.json(iframeInvoices);
    } catch (error: any) {
      console.error("Get iFrame subscriptions error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Invoices (Admin only)
  app.get("/api/admin/invoices", isAdmin, async (req, res) => {
    try {
      const invoices = await storage.getAllInvoices();
      res.json(invoices);
    } catch (error: any) {
      console.error("Get invoices error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/invoices/:id", isAdmin, async (req, res) => {
    try {
      const invoice = await storage.getInvoice(parseInt(req.params.id));
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error: any) {
      console.error("Get invoice error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  const updateInvoiceSchema = z.object({
    credits: z.union([z.string(), z.number()]).optional().transform(val => 
      val !== undefined ? parseFloat(String(val)) : undefined
    ),
    customerName: z.string().optional(),
    customerEmail: z.string().email().optional(),
    customerAddress: z.string().optional(),
    customerVatNumber: z.string().optional().nullable(),
    customerCountry: z.string().optional(),
    description: z.string().optional(),
    regeneratePdf: z.boolean().optional().default(false),
  });

  app.put("/api/admin/invoices/:id", isAdmin, async (req, res) => {
    try {
      const invoiceId = parseInt(req.params.id);
      
      const parseResult = updateInvoiceSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parseResult.error.errors });
      }
      
      const { credits, customerName, customerEmail, customerAddress, customerVatNumber, customerCountry, description, regeneratePdf } = parseResult.data;
      
      const existing = await storage.getInvoice(invoiceId);
      if (!existing) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      
      const updates: any = {};
      
      if (credits !== undefined) {
        if (isNaN(credits) || credits < 0) {
          return res.status(400).json({ message: "Invalid credits value" });
        }
        updates.credits = credits.toFixed(2);
      }
      
      if (customerName !== undefined) {
        updates.customerName = customerName;
      }
      if (customerEmail !== undefined) {
        updates.customerEmail = customerEmail;
      }
      if (customerAddress !== undefined) {
        updates.customerAddress = customerAddress;
      }
      if (customerVatNumber !== undefined) {
        updates.customerVatNumber = customerVatNumber;
      }
      if (customerCountry !== undefined) {
        updates.customerCountry = customerCountry;
      }
      if (description !== undefined) {
        updates.description = description;
      }
      
      let updatedInvoice = existing;
      if (Object.keys(updates).length > 0) {
        const result = await storage.updateInvoice(invoiceId, updates);
        if (result) {
          updatedInvoice = result;
        }
      }
      
      if (regeneratePdf) {
        console.log(`[Admin] Regenerating PDF for invoice ${updatedInvoice.invoiceNumber}`);
        const pdfUrl = await generateInvoicePdf(updatedInvoice);
        await storage.updateInvoicePdfUrl(invoiceId, pdfUrl);
        updatedInvoice = { ...updatedInvoice, pdfUrl };
      }
      
      res.json(updatedInvoice);
    } catch (error: any) {
      console.error("Update invoice error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Create Invoice (Admin only) - for manually creating missing invoices
  const createInvoiceSchema = z.object({
    companyId: z.number(),
    credits: z.union([z.string(), z.number()]).transform(val => parseFloat(String(val))),
    amountEuros: z.union([z.string(), z.number()]).transform(val => parseFloat(String(val))),
    description: z.string().optional(),
    molliePaymentId: z.string().optional().nullable(),
  });

  app.post("/api/admin/invoices", isAdmin, async (req, res) => {
    try {
      const parseResult = createInvoiceSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parseResult.error.errors });
      }
      
      const { companyId, credits, amountEuros, description, molliePaymentId } = parseResult.data;
      
      if (isNaN(credits) || credits < 0) {
        return res.status(400).json({ message: "Invalid credits value" });
      }
      if (isNaN(amountEuros) || amountEuros < 0) {
        return res.status(400).json({ message: "Invalid amount value" });
      }
      
      const company = await storage.getCompany(companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      // Determine VAT based on customer's country and VAT number
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      const vatPercentage = vatExempted ? "0" : "21";
      
      // Calculate amounts
      let subtotalAmount: number;
      let vatAmount: number;
      let totalAmount: number;
      
      if (vatExempted) {
        totalAmount = amountEuros;
        subtotalAmount = amountEuros;
        vatAmount = 0;
      } else {
        totalAmount = amountEuros;
        subtotalAmount = amountEuros / 1.21;
        vatAmount = totalAmount - subtotalAmount;
      }
      
      const invoiceNumber = await storage.getNextInvoiceNumber();
      
      const customerAddress = [
        `${company.street || ''} ${company.houseNumber || ''}`.trim(),
        `${company.postalCode || ''} ${company.city || ''}`.trim(),
      ].filter(Boolean).join("\n") || "Address not provided";
      
      const invoiceDescription = description || `${credits} Credits`;
      
      const invoice = await storage.createInvoice({
        invoiceNumber,
        companyId: company.id,
        molliePaymentId: molliePaymentId || null,
        credits: credits.toFixed(2),
        subtotalAmount: subtotalAmount.toFixed(2),
        vatPercentage,
        vatAmount: vatAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        vatExempted,
        customerName: company.name || `${company.firstName} ${company.lastName}`,
        customerEmail: company.email,
        customerAddress,
        customerVatNumber: company.vatNumber || null,
        customerCountry: company.country || "Unknown",
        status: "paid",
        description: invoiceDescription,
      });
      
      // Generate PDF
      const pdfUrl = await generateInvoicePdf(invoice);
      await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
      
      console.log(`[Admin] Manually created invoice ${invoiceNumber} for company ${company.id}`);
      
      res.json({ ...invoice, pdfUrl });
    } catch (error: any) {
      console.error("Create invoice error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Backfill missing invoices - uses credit_transactions as source of truth
  // then matches to pending_payments for billing data
  app.post("/api/admin/invoices/backfill", isAdmin, async (req, res) => {
    try {
      console.log("[Admin] Starting invoice backfill process...");
      
      // First, sync invoice number sequence to avoid duplicate key errors
      const syncResult = await storage.syncInvoiceSequence();
      if (syncResult.synced) {
        console.log(`[Admin] Invoice sequence synced: was ${syncResult.previousValue}, now ${syncResult.newValue}`);
      }
      
      // STEP 1: Get all credit transactions that added credits (positive amounts for purchases)
      // Include all known purchase type variants used in production
      const allTransactions = await storage.getAllCreditTransactions();
      const creditPurchases = allTransactions.filter(t => {
        const amount = parseFloat(t.amount);
        if (amount <= 0) return false;
        
        const type = t.type?.toLowerCase() || '';
        // Include all purchase variants
        return type === 'purchase' || type === 'credit_purchase' || type === 'payment';
      });
      
      console.log(`[Admin] Found ${creditPurchases.length} credit purchase transactions`);
      
      // STEP 2: Get all existing invoices  
      const existingInvoices = await storage.getAllInvoices();
      const invoicePaymentIds = new Set(existingInvoices.map(inv => inv.molliePaymentId).filter(Boolean));
      
      // Track which transactions already have invoices by Mollie payment ID
      // (time-based matching for non-Mollie invoices is done in the loop)
      
      console.log(`[Admin] Existing invoices: ${existingInvoices.length}`);
      
      // STEP 3: Get all pending payments for billing info lookup
      // ONLY use payments with 'processed' or 'paid' status (confirmed payments)
      const allPendingPayments = await storage.getAllPendingPayments();
      const completedPayments = allPendingPayments.filter(p => 
        p.status === 'processed' || p.status === 'paid'
      );
      
      console.log(`[Admin] Completed pending payments: ${completedPayments.length} (of ${allPendingPayments.length} total)`);
      
      // Create multiple indexes for matching
      const paymentsByMollieId = new Map<string, typeof allPendingPayments[0]>();
      const paymentsByCompanyAndCredits = new Map<string, typeof allPendingPayments[0][]>();
      
      for (const p of completedPayments) {
        if (p.molliePaymentId) {
          paymentsByMollieId.set(p.molliePaymentId, p);
        }
        // Index by company + credits for matching (full precision)
        const key = `${p.companyId}-${p.credits}`;
        if (!paymentsByCompanyAndCredits.has(key)) {
          paymentsByCompanyAndCredits.set(key, []);
        }
        paymentsByCompanyAndCredits.get(key)!.push(p);
      }
      
      const results: { created: any[], skipped: any[], errors: any[], sequenceSync: typeof syncResult } = {
        created: [],
        skipped: [],
        errors: [],
        sequenceSync: syncResult
      };
      
      for (const transaction of creditPurchases) {
        try {
          const transactionCredits = parseFloat(transaction.amount);
          const transactionDate = new Date(transaction.createdAt);
          
          // Try to extract Mollie payment ID from description
          const paymentIdMatch = transaction.description?.match(/tr_[a-zA-Z0-9]+/);
          const molliePaymentIdFromDesc = paymentIdMatch ? paymentIdMatch[0] : null;
          
          // Check if invoice already exists for this payment (by Mollie ID)
          if (molliePaymentIdFromDesc && invoicePaymentIds.has(molliePaymentIdFromDesc)) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              reason: `Invoice already exists for payment ${molliePaymentIdFromDesc}`
            });
            continue;
          }
          
          // Also check for invoices by company+credits+approximate time (for non-Mollie invoices)
          // This prevents duplicating invoices that don't have Mollie payment IDs
          // Using 24-hour window to catch manual invoices created later in the day
          const matchingInvoice = existingInvoices.find(inv => {
            if (inv.companyId !== transaction.companyId) return false;
            // Compare credits as numbers (database stores as numeric, may have different string format)
            const invCredits = parseFloat(inv.credits);
            const txCredits = parseFloat(transaction.amount);
            if (Math.abs(invCredits - txCredits) > 0.001) return false; // Use tolerance for float comparison
            const invTime = new Date(inv.createdAt).getTime();
            const txTime = transactionDate.getTime();
            // Must be within 24 hours (invoice might be created later same day)
            return Math.abs(invTime - txTime) < 24 * 60 * 60 * 1000;
          });
          
          if (matchingInvoice) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              reason: `Invoice ${matchingInvoice.invoiceNumber} matches by company, credits, and time`
            });
            continue;
          }
          
          // STEP 4: Find the pending payment for billing data
          let pendingPayment: typeof allPendingPayments[0] | undefined;
          
          // First try: match by Mollie payment ID
          if (molliePaymentIdFromDesc) {
            pendingPayment = paymentsByMollieId.get(molliePaymentIdFromDesc);
          }
          
          // Second try: match by company + credits (numeric comparison), then pick the closest by date
          if (!pendingPayment) {
            const txCredits = parseFloat(transaction.amount);
            
            // Find all completed payments for this company
            const companyPayments = completedPayments.filter(p => p.companyId === transaction.companyId);
            
            // Find the payment closest in time to the transaction with matching credits
            let closestPayment: typeof allPendingPayments[0] | undefined;
            let closestDiff = Infinity;
            
            for (const candidate of companyPayments) {
              const candidateCredits = parseFloat(candidate.credits);
              // Credits must match (with tolerance for float comparison)
              if (Math.abs(candidateCredits - txCredits) > 0.001) continue;
              
              const paymentDate = new Date(candidate.createdAt);
              const diff = Math.abs(transactionDate.getTime() - paymentDate.getTime());
              // Must be within 1 hour
              if (diff < 60 * 60 * 1000 && diff < closestDiff) {
                closestDiff = diff;
                closestPayment = candidate;
              }
            }
            
            pendingPayment = closestPayment;
          }
          
          if (!pendingPayment) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              credits: transactionCredits,
              reason: `No pending payment found (no billing data available)`
            });
            continue;
          }
          
          // Skip if we already have an invoice for this pending payment
          if (pendingPayment.molliePaymentId && invoicePaymentIds.has(pendingPayment.molliePaymentId)) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              reason: `Invoice already exists for matched payment ${pendingPayment.molliePaymentId}`
            });
            continue;
          }
          
          // Get company details
          const company = await storage.getCompany(transaction.companyId);
          if (!company) {
            results.errors.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              error: "Company not found"
            });
            continue;
          }
          
          // Use the pending payment for accurate billing info
          const credits = parseFloat(pendingPayment.credits);
          const amountEuros = parseFloat(pendingPayment.amountEuros);
          const molliePaymentId = pendingPayment.molliePaymentId;
          
          const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
          const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
          const vatExempted = !isBelgian && hasValidVatNumber;
          const vatPercentage = vatExempted ? "0" : "21";
          
          let subtotalAmount: number;
          let vatAmount: number;
          
          if (vatExempted) {
            subtotalAmount = amountEuros;
            vatAmount = 0;
          } else {
            subtotalAmount = amountEuros / 1.21;
            vatAmount = amountEuros - subtotalAmount;
          }
          
          const invoiceNumber = await storage.getNextInvoiceNumber();
          
          const customerAddress = [
            company.street,
            company.houseNumber ? `${company.street} ${company.houseNumber}` : null,
            `${company.postalCode || ''} ${company.city || ''}`.trim(),
          ].filter(Boolean).join("\n").replace(company.street + "\n" + company.street, company.street || '');
          
          const invoice = await storage.createInvoice({
            invoiceNumber,
            companyId: company.id,
            molliePaymentId: molliePaymentId,
            credits: credits.toFixed(2),
            subtotalAmount: subtotalAmount.toFixed(2),
            vatPercentage,
            vatAmount: vatAmount.toFixed(2),
            totalAmount: amountEuros.toFixed(2),
            vatExempted,
            customerName: company.name || `${company.firstName} ${company.lastName}`,
            customerEmail: company.email,
            customerAddress,
            customerVatNumber: company.vatNumber,
            customerCountry: company.country || 'Unknown',
            status: "paid",
            description: `Credits Purchase (Backfill TX#${transaction.id})`,
            pdfStatus: "pending",
          });
          
          // Mark the payment ID as processed to avoid duplicates on rerun
          if (molliePaymentId) {
            invoicePaymentIds.add(molliePaymentId);
            await storage.updatePendingPaymentStatus(molliePaymentId, "processed");
          }
          
          // Try to generate PDF
          try {
            const pdfUrl = await generateInvoicePdf(invoice);
            await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
          } catch (pdfError) {
            console.error(`[Admin Backfill] PDF generation failed for invoice ${invoiceNumber}:`, pdfError);
            await storage.updateInvoicePdfStatus(invoice.id, 'failed', String(pdfError));
          }
          
          results.created.push({
            invoiceNumber,
            companyId: company.id,
            companyName: company.name || company.email,
            credits,
            amount: amountEuros,
            paymentId: molliePaymentId,
            transactionId: transaction.id
          });
          
          console.log(`[Admin Backfill] Created invoice ${invoiceNumber} for transaction ${transaction.id}`);
          
        } catch (err: any) {
          results.errors.push({
            transactionId: transaction.id,
            companyId: transaction.companyId,
            error: err.message
          });
        }
      }
      
      console.log(`[Admin Backfill] Complete: ${results.created.length} created, ${results.skipped.length} skipped, ${results.errors.length} errors`);
      
      res.json({
        message: `Backfill complete: ${results.created.length} invoices created from ${creditPurchases.length} credit transactions`,
        ...results
      });
      
    } catch (error: any) {
      console.error("Invoice backfill error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Backfill from Mollie - fetches ALL paid payments from Mollie and creates missing invoices
  app.post("/api/admin/invoices/backfill-from-mollie", isAdmin, async (req, res) => {
    try {
      console.log("[Admin] Starting Mollie-based invoice backfill...");
      
      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (!mollieApiKey) {
        return res.status(500).json({ message: "Mollie API key not configured" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      
      // Sync invoice sequence first
      const syncResult = await storage.syncInvoiceSequence();
      if (syncResult.synced) {
        console.log(`[Admin] Invoice sequence synced: was ${syncResult.previousValue}, now ${syncResult.newValue}`);
      }
      
      // Get all existing invoices to check for duplicates
      const existingInvoices = await storage.getAllInvoices();
      const existingPaymentIds = new Set(existingInvoices.map(inv => inv.molliePaymentId).filter(Boolean));
      console.log(`[Admin] Found ${existingInvoices.length} existing invoices`);
      
      // Get all pending payments (these contain the company mapping)
      const allPendingPayments = await storage.getAllPendingPayments();
      const pendingPaymentsByMollieId = new Map<string, typeof allPendingPayments[0]>();
      for (const p of allPendingPayments) {
        if (p.molliePaymentId) {
          pendingPaymentsByMollieId.set(p.molliePaymentId, p);
        }
      }
      console.log(`[Admin] Found ${allPendingPayments.length} pending payments for mapping`);
      
      const results: { created: any[], skipped: any[], errors: any[], sequenceSync: typeof syncResult } = {
        created: [],
        skipped: [],
        errors: [],
        sequenceSync: syncResult
      };
      
      // Fetch payments from Mollie - paginate through all
      let page = await mollieClient.payments.page({ limit: 250 });
      let processedCount = 0;
      
      while (page.length > 0) {
        for (const payment of page) {
          processedCount++;
          
          // Only process paid payments
          if (payment.status !== "paid") {
            continue;
          }
          
          const paymentId = payment.id;
          
          // Skip if we already have an invoice for this payment
          if (existingPaymentIds.has(paymentId)) {
            results.skipped.push({
              paymentId,
              reason: "Invoice already exists"
            });
            continue;
          }
          
          // Find the pending payment to get company info
          const pendingPayment = pendingPaymentsByMollieId.get(paymentId);
          if (!pendingPayment) {
            results.skipped.push({
              paymentId,
              amount: payment.amount.value,
              description: payment.description,
              reason: "No pending payment found (can't determine company)"
            });
            continue;
          }
          
          // Get company details
          const company = await storage.getCompany(pendingPayment.companyId);
          if (!company) {
            results.errors.push({
              paymentId,
              companyId: pendingPayment.companyId,
              error: "Company not found"
            });
            continue;
          }
          
          const credits = parseFloat(pendingPayment.credits);
          const amountEuros = parseFloat(payment.amount.value);
          
          const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
          const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
          const vatExempted = !isBelgian && hasValidVatNumber;
          const vatPercentage = vatExempted ? "0" : "21";
          
          let subtotalAmount: number;
          let vatAmount: number;
          
          if (vatExempted) {
            subtotalAmount = amountEuros;
            vatAmount = 0;
          } else {
            subtotalAmount = amountEuros / 1.21;
            vatAmount = amountEuros - subtotalAmount;
          }
          
          try {
            const invoiceNumber = await storage.getNextInvoiceNumber();
            
            const customerAddress = [
              company.street,
              company.houseNumber ? `${company.street} ${company.houseNumber}` : null,
              `${company.postalCode || ''} ${company.city || ''}`.trim(),
            ].filter(Boolean).join("\n").replace(company.street + "\n" + company.street, company.street || '');
            
            const invoice = await storage.createInvoice({
              invoiceNumber,
              companyId: company.id,
              molliePaymentId: paymentId,
              credits: credits.toFixed(2),
              subtotalAmount: subtotalAmount.toFixed(2),
              vatPercentage,
              vatAmount: vatAmount.toFixed(2),
              totalAmount: amountEuros.toFixed(2),
              vatExempted,
              customerName: company.name || `${company.firstName} ${company.lastName}`,
              customerEmail: company.email,
              customerAddress,
              customerVatNumber: company.vatNumber,
              customerCountry: company.country || 'Unknown',
              status: "paid",
              description: `Credits Purchase - ${payment.description || 'Mollie Payment'}`,
              pdfStatus: "pending",
              createdAt: payment.paidAt ? new Date(payment.paidAt) : new Date(payment.createdAt),
            });
            
            // Mark this payment ID as processed to avoid duplicates on next iteration
            existingPaymentIds.add(paymentId);
            
            // Try to generate PDF
            try {
              const pdfUrl = await generateInvoicePdf(invoice);
              await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
            } catch (pdfError) {
              console.error(`[Admin Backfill Mollie] PDF generation failed for invoice ${invoiceNumber}:`, pdfError);
              await storage.updateInvoicePdfStatus(invoice.id, 'failed', String(pdfError));
            }
            
            results.created.push({
              invoiceNumber,
              companyId: company.id,
              companyName: company.name || company.email,
              credits,
              amount: amountEuros,
              paymentId,
              paidAt: payment.paidAt
            });
            
            console.log(`[Admin Backfill Mollie] Created invoice ${invoiceNumber} for payment ${paymentId}`);
            
          } catch (err: any) {
            results.errors.push({
              paymentId,
              companyId: company.id,
              error: err.message
            });
          }
        }
        
        // Check if there's a next page
        if (page.nextPageCursor) {
          page = await page.nextPage();
        } else {
          break;
        }
      }
      
      console.log(`[Admin Backfill Mollie] Processed ${processedCount} Mollie payments`);
      console.log(`[Admin Backfill Mollie] Complete: ${results.created.length} created, ${results.skipped.length} skipped, ${results.errors.length} errors`);
      
      res.json({
        message: `Mollie backfill complete: ${results.created.length} invoices created from ${processedCount} Mollie payments`,
        ...results
      });
      
    } catch (error: any) {
      console.error("Mollie invoice backfill error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Advanced backfill - checks credit transactions for payments without invoices
  app.post("/api/admin/invoices/backfill-from-transactions", isAdmin, async (req, res) => {
    try {
      console.log("[Admin] Starting advanced invoice backfill from credit transactions...");
      
      // First, sync invoice number sequence
      const syncResult = await storage.syncInvoiceSequence();
      if (syncResult.synced) {
        console.log(`[Admin] Invoice sequence synced: was ${syncResult.previousValue}, now ${syncResult.newValue}`);
      }
      
      // Get all credit transactions that added credits (positive amounts from purchases)
      const allTransactions = await storage.getAllCreditTransactions();
      const creditPurchases = allTransactions.filter(t => 
        parseFloat(t.amount) > 0 && 
        (t.type === 'purchase' || t.type === 'credit_purchase' || t.description?.toLowerCase().includes('credit') || t.description?.toLowerCase().includes('purchase'))
      );
      
      console.log(`[Admin] Found ${creditPurchases.length} credit purchase transactions to check`);
      
      // Get all existing invoices
      const existingInvoices = await storage.getAllInvoices();
      const invoicePaymentIds = new Set(existingInvoices.map(inv => inv.molliePaymentId).filter(Boolean));
      
      // Also build a set of company+amount+date combinations to detect duplicates
      const existingCombos = new Set(existingInvoices.map(inv => 
        `${inv.companyId}-${inv.credits}-${new Date(inv.createdAt).toDateString()}`
      ));
      
      const results: { created: any[], skipped: any[], errors: any[], sequenceSync: typeof syncResult } = {
        created: [],
        skipped: [],
        errors: [],
        sequenceSync: syncResult
      };
      
      for (const transaction of creditPurchases) {
        try {
          // Extract payment ID from description if available
          const paymentIdMatch = transaction.description?.match(/tr_[a-zA-Z0-9]+/);
          const paymentId = paymentIdMatch ? paymentIdMatch[0] : null;
          
          // Skip if we already have an invoice for this payment ID
          if (paymentId && invoicePaymentIds.has(paymentId)) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              reason: `Invoice already exists for payment ${paymentId}`
            });
            continue;
          }
          
          // Skip if we already have an invoice for this company+amount+date combination
          const combo = `${transaction.companyId}-${transaction.amount}-${new Date(transaction.createdAt).toDateString()}`;
          if (existingCombos.has(combo)) {
            results.skipped.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              reason: `Invoice already exists for this company/amount/date combination`
            });
            continue;
          }
          
          // Get company details
          const company = await storage.getCompany(transaction.companyId);
          if (!company) {
            results.errors.push({
              transactionId: transaction.id,
              companyId: transaction.companyId,
              error: "Company not found"
            });
            continue;
          }
          
          const credits = parseFloat(transaction.amount);
          
          // Try to find the pending payment to get the amount in euros
          let amountEuros = credits; // Default to credits = euros
          if (paymentId) {
            const pendingPayment = await storage.getPendingPaymentByMollieId(paymentId);
            if (pendingPayment) {
              amountEuros = parseFloat(pendingPayment.amountEuros);
            }
          }
          
          const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
          const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
          const vatExempted = !isBelgian && hasValidVatNumber;
          const vatPercentage = vatExempted ? "0" : "21";
          
          let subtotalAmount: number;
          let vatAmount: number;
          
          if (vatExempted) {
            subtotalAmount = amountEuros;
            vatAmount = 0;
          } else {
            subtotalAmount = amountEuros / 1.21;
            vatAmount = amountEuros - subtotalAmount;
          }
          
          const invoiceNumber = await storage.getNextInvoiceNumber();
          
          const customerAddress = [
            company.street,
            company.houseNumber ? `${company.street} ${company.houseNumber}` : null,
            `${company.postalCode || ''} ${company.city || ''}`.trim(),
          ].filter(Boolean).join("\n").replace(company.street + "\n" + company.street, company.street || '');
          
          const invoice = await storage.createInvoice({
            invoiceNumber,
            companyId: company.id,
            molliePaymentId: paymentId,
            credits: credits.toFixed(2),
            subtotalAmount: subtotalAmount.toFixed(2),
            vatPercentage,
            vatAmount: vatAmount.toFixed(2),
            totalAmount: amountEuros.toFixed(2),
            vatExempted,
            customerName: company.name || `${company.firstName} ${company.lastName}`,
            customerEmail: company.email,
            customerAddress,
            customerVatNumber: company.vatNumber,
            customerCountry: company.country || 'Unknown',
            status: "paid",
            description: `Credits Purchase (Backfill from Transaction #${transaction.id})`,
            pdfStatus: "pending",
          });
          
          // Add the combo to prevent duplicate processing in this batch
          existingCombos.add(combo);
          if (paymentId) invoicePaymentIds.add(paymentId);
          
          // Try to generate PDF
          try {
            const pdfUrl = await generateInvoicePdf(invoice);
            await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
          } catch (pdfError) {
            console.error(`[Admin Backfill] PDF generation failed for invoice ${invoiceNumber}:`, pdfError);
            await storage.updateInvoicePdfStatus(invoice.id, 'failed', String(pdfError));
          }
          
          results.created.push({
            invoiceNumber,
            companyId: company.id,
            companyName: company.name || company.email,
            credits,
            amount: amountEuros,
            transactionId: transaction.id,
            paymentId
          });
          
          console.log(`[Admin Backfill] Created invoice ${invoiceNumber} from transaction ${transaction.id}`);
          
        } catch (err: any) {
          results.errors.push({
            transactionId: transaction.id,
            companyId: transaction.companyId,
            error: err.message
          });
        }
      }
      
      console.log(`[Admin Backfill] Complete: ${results.created.length} created, ${results.skipped.length} skipped, ${results.errors.length} errors`);
      
      res.json({
        message: `Advanced backfill complete: ${results.created.length} invoices created from ${creditPurchases.length} credit transactions`,
        ...results
      });
      
    } catch (error: any) {
      console.error("Advanced invoice backfill error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Renumber all invoices sequentially to remove gaps
  app.post("/api/admin/invoices/renumber", isAdmin, async (req, res) => {
    try {
      console.log("[Admin] Starting invoice renumbering...");
      
      const allInvoices = await storage.getAllInvoices();
      const sortedInvoices = [...allInvoices].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      
      console.log(`[Admin] Found ${sortedInvoices.length} invoices to renumber`);
      
      const results: { updated: any[], skipped: any[], errors: any[] } = {
        updated: [],
        skipped: [],
        errors: []
      };
      
      const renumberPlan: { id: number; oldNumber: string; newNumber: string }[] = [];
      for (let i = 0; i < sortedInvoices.length; i++) {
        const invoice = sortedInvoices[i];
        const newNumber = `INV-${String(i + 1).padStart(6, '0')}`;
        if (invoice.invoiceNumber !== newNumber) {
          renumberPlan.push({ id: invoice.id, oldNumber: invoice.invoiceNumber, newNumber });
        } else {
          results.skipped.push({ id: invoice.id, invoiceNumber: newNumber, reason: "Already correct" });
        }
      }
      
      if (renumberPlan.length > 0) {
        const phase1Failed = new Set<number>();
        for (const item of renumberPlan) {
          try {
            const tempNumber = `TEMP-${String(item.id).padStart(8, '0')}`;
            await storage.updateInvoice(item.id, { invoiceNumber: tempNumber });
          } catch (err: any) {
            phase1Failed.add(item.id);
            results.errors.push({ id: item.id, invoiceNumber: item.oldNumber, error: `Phase 1 error: ${err.message}` });
          }
        }
        
        if (phase1Failed.size > 0) {
          console.error(`[Admin Renumber] ${phase1Failed.size} invoices failed Phase 1, aborting renumber`);
          for (const item of renumberPlan) {
            if (!phase1Failed.has(item.id)) {
              try {
                await storage.updateInvoice(item.id, { invoiceNumber: item.oldNumber });
              } catch (revertErr: any) {
                console.error(`[Admin Renumber] Failed to revert ${item.id}: ${revertErr.message}`);
              }
            }
          }
          return res.status(500).json({
            message: `Renumbering aborted: ${phase1Failed.size} invoices failed in Phase 1. All changes reverted.`,
            ...results
          });
        }
        
        let highestAssigned = 0;
        for (const item of renumberPlan) {
          try {
            await storage.updateInvoice(item.id, { invoiceNumber: item.newNumber });
            const num = parseInt(item.newNumber.replace('INV-', ''));
            if (num > highestAssigned) highestAssigned = num;
            
            const updatedInvoice = await storage.getInvoice(item.id);
            if (updatedInvoice) {
              try {
                const pdfUrl = await generateInvoicePdf(updatedInvoice);
                await storage.updateInvoicePdfUrl(item.id, pdfUrl);
                results.updated.push({ id: item.id, oldNumber: item.oldNumber, newNumber: item.newNumber, pdfRegenerated: true });
              } catch (pdfErr: any) {
                await storage.updateInvoicePdfStatus(item.id, 'failed', pdfErr.message);
                results.updated.push({ id: item.id, oldNumber: item.oldNumber, newNumber: item.newNumber, pdfRegenerated: false, pdfError: pdfErr.message });
              }
            }
            
            console.log(`[Admin Renumber] ${item.oldNumber} → ${item.newNumber}`);
          } catch (err: any) {
            try {
              await storage.updateInvoice(item.id, { invoiceNumber: item.oldNumber });
            } catch (_) {}
            results.errors.push({ id: item.id, invoiceNumber: item.oldNumber, error: `Phase 2 error: ${err.message}` });
          }
        }
      }
      
      const maxSkippedNum = results.skipped.reduce((max, s) => {
        const num = parseInt(s.invoiceNumber.replace('INV-', ''));
        return num > max ? num : max;
      }, 0);
      const maxUpdatedNum = results.updated.reduce((max, u) => {
        const num = parseInt(u.newNumber.replace('INV-', ''));
        return num > max ? num : max;
      }, 0);
      const nextNumber = Math.max(maxSkippedNum, maxUpdatedNum, sortedInvoices.length) + 1;
      await storage.setInvoiceSequence(nextNumber);
      console.log(`[Admin Renumber] Sequence reset to ${nextNumber}`);
      
      console.log(`[Admin Renumber] Complete: ${results.updated.length} updated, ${results.skipped.length} skipped, ${results.errors.length} errors`);
      
      res.json({
        message: `Renumbering complete: ${results.updated.length} updated, ${results.skipped.length} already correct, ${results.errors.length} errors. Next invoice will be INV-${String(nextNumber).padStart(6, '0')}`,
        nextSequenceNumber: nextNumber,
        ...results
      });
      
    } catch (error: any) {
      console.error("Invoice renumbering error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Retry PDF generation for invoices with failed or pending PDFs
  app.post("/api/admin/invoices/retry-pdfs", isAdmin, async (req, res) => {
    try {
      const pendingInvoices = await storage.getInvoicesPendingPdf();
      console.log(`[Admin] Retrying PDF generation for ${pendingInvoices.length} invoices`);
      
      const results: { success: any[], failed: any[] } = { success: [], failed: [] };
      
      for (const invoice of pendingInvoices) {
        try {
          const pdfUrl = await generateInvoicePdf(invoice);
          await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
          results.success.push({
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber
          });
        } catch (err: any) {
          await storage.updateInvoicePdfStatus(invoice.id, 'failed', err.message);
          results.failed.push({
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            error: err.message
          });
        }
      }
      
      res.json({
        message: `Processed ${pendingInvoices.length} invoices: ${results.success.length} success, ${results.failed.length} failed`,
        ...results
      });
    } catch (error: any) {
      console.error("Retry PDFs error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Sent Mails (Admin only)
  // Helper to check if content is already wrapped (contains our email template signature)
  function isAlreadyWrapped(htmlContent: string): boolean {
    return htmlContent.includes('HP Chiptuningfiles') && htmlContent.includes('<!DOCTYPE html');
  }

  app.get("/api/admin/sent-mails", isAdmin, async (req, res) => {
    try {
      const mails = await storage.getAllSentMails();
      // For old emails without wrapper, wrap them for preview; new emails are already wrapped
      const mailsWithPreview = mails.map(mail => ({
        ...mail,
        htmlContent: isAlreadyWrapped(mail.htmlContent) 
          ? mail.htmlContent 
          : wrapEmailContent(mail.htmlContent, "View Details", "https://hp-chiptuningfiles.com"),
      }));
      res.json(mailsWithPreview);
    } catch (error: any) {
      console.error("Get sent mails error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/sent-mails/:id", isAdmin, async (req, res) => {
    try {
      const mail = await storage.getSentMail(parseInt(req.params.id));
      if (!mail) {
        return res.status(404).json({ message: "Sent mail not found" });
      }
      // For old emails without wrapper, wrap them for preview; new emails are already wrapped
      const mailWithPreview = {
        ...mail,
        htmlContent: isAlreadyWrapped(mail.htmlContent)
          ? mail.htmlContent
          : wrapEmailContent(mail.htmlContent, "View Details", "https://hp-chiptuningfiles.com"),
      };
      res.json(mailWithPreview);
    } catch (error: any) {
      console.error("Get sent mail error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Send Email (Admin only)
  app.post("/api/admin/send-email", isAdmin, async (req, res) => {
    try {
      const { templateId, recipientEmail, recipientName, companyId, variables, language: requestedLanguage } = req.body;
      
      if (!recipientEmail) {
        return res.status(400).json({ message: "Recipient email is required" });
      }
      
      let subject: string;
      let htmlContent: string;
      let usedLanguage = "en";
      
      if (templateId) {
        const template = await storage.getEmailTemplate(templateId);
        if (!template) {
          return res.status(404).json({ message: "Template not found" });
        }
        
        let targetLanguage = requestedLanguage;
        if (!targetLanguage && companyId) {
          const company = await storage.getCompany(companyId);
          if (company) {
            targetLanguage = company.preferredLanguage || "en";
          }
        }
        targetLanguage = targetLanguage || template.defaultLanguage || "en";
        
        let translation = template.translations.find(t => t.language === targetLanguage);
        if (!translation) {
          translation = template.translations.find(t => t.language === template.defaultLanguage);
        }
        if (!translation) {
          translation = template.translations.find(t => t.language === "en");
        }
        if (!translation && template.translations.length > 0) {
          translation = template.translations[0];
        }
        
        if (!translation) {
          return res.status(400).json({ message: "No translations available for this template" });
        }
        
        usedLanguage = translation.language;
        subject = replaceVariables(translation.subject, variables || {});
        htmlContent = replaceVariables(translation.htmlContent, variables || {});
      } else if (req.body.subject && req.body.htmlContent) {
        subject = req.body.subject;
        htmlContent = req.body.htmlContent;
      } else {
        return res.status(400).json({ message: "Either templateId or subject/htmlContent required" });
      }
      
      const wrappedHtmlContent = wrapEmailContent(htmlContent);
      
      const result = await sendEmail({
        to: recipientEmail,
        toName: recipientName,
        subject,
        htmlContent: wrappedHtmlContent,
      });
      
      const sentMail = await storage.createSentMail({
        templateId: templateId || null,
        recipientEmail,
        recipientName: recipientName || null,
        companyId: companyId || null,
        subject,
        htmlContent,
        language: usedLanguage,
        status: result.success ? "sent" : "failed",
        errorMessage: result.error || null,
        sentBy: req.user!.id,
      });
      
      if (!result.success) {
        return res.status(500).json({ message: result.error, sentMail });
      }
      
      res.json({ success: true, sentMail });
    } catch (error: any) {
      console.error("Send email error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Test email endpoint to verify email system
  app.post("/api/admin/test-email", isAdmin, async (req, res) => {
    try {
      const { recipientEmail } = req.body;
      const testEmail = recipientEmail || req.user!.email;
      
      console.log(`[EMAIL TEST] Testing email to: ${testEmail}`);
      
      const result = await sendTemplatedEmail(
        "order_placed_customer",
        testEmail,
        "Test Customer",
        {
          customerName: "Test Customer",
          orderId: "TEST-123",
          vehicleMake: "Test Make",
          vehicleModel: "Test Model",
          engine: "2.0 TDI",
        },
        "en",
        "View Order",
        undefined,
        undefined
      );
      
      res.json({ success: result, message: result ? "Email sent successfully" : "Email sending failed" });
    } catch (error: any) {
      console.error("[EMAIL TEST] Error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Socket.IO server for real-time notifications
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true
    },
    transports: ["websocket", "polling"]
  });
  
  // Share session and passport middleware with Socket.IO
  const sessionMw = (app as any)._sessionMiddleware;
  if (sessionMw) {
    // Wrap Express session middleware for Socket.IO
    io.use((socket, next) => {
      sessionMw(socket.request as any, {} as any, next as any);
    });
    
    // Wrap Passport initialize for Socket.IO
    io.use((socket, next) => {
      passport.initialize()(socket.request as any, {} as any, next as any);
    });
    
    // Wrap Passport session for Socket.IO
    io.use((socket, next) => {
      passport.session()(socket.request as any, {} as any, next as any);
    });
    
    // Deserialize user for Socket.IO (fallback for edge cases)
    io.use((socket, next) => {
      const req = socket.request as any;
      if (!req.user && req.session?.passport?.user) {
        storage.getCompany(req.session.passport.user)
          .then(user => {
            req.user = user;
            next();
          })
          .catch(() => next());
      } else {
        next();
      }
    });
  }

  // Admin namespace for admin notifications
  const adminNamespace = io.of("/admin");
  adminNamespace.on("connection", (socket) => {
    adminSocketClients.add(socket);
    console.log("[Socket.IO] Admin client connected, total:", adminSocketClients.size);
    
    socket.emit("connected", { message: "Connected to admin notifications" });
    
    socket.on("disconnect", () => {
      adminSocketClients.delete(socket);
      console.log("[Socket.IO] Admin client disconnected, remaining:", adminSocketClients.size);
    });
    
    socket.on("error", (error) => {
      console.error("[Socket.IO] Admin socket error:", error);
      adminSocketClients.delete(socket);
    });
  });

  // Customer namespace for customer notifications
  const customerNamespace = io.of("/customer");
  customerNamespace.on("connection", (socket) => {
    let companyId: number | null = null;
    console.log("[Socket.IO] Customer client connected");
    
    socket.on("auth", (data: { companyId: number }) => {
      if (data.companyId) {
        companyId = data.companyId;
        if (!customerSocketClients.has(companyId)) {
          customerSocketClients.set(companyId, new Set());
        }
        customerSocketClients.get(companyId)!.add(socket);
        console.log(`[Socket.IO] Customer authenticated for company ${companyId}`);
        socket.emit("connected", { companyId });
        broadcastOnlineUsersUpdate().catch(err => console.error("[Socket.IO] Broadcast error:", err));
      }
    });
    
    socket.on("disconnect", async () => {
      if (companyId !== null) {
        const clients = customerSocketClients.get(companyId);
        if (clients) {
          clients.delete(socket);
          if (clients.size === 0) {
            customerSocketClients.delete(companyId);
            try {
              await storage.endAllSessionsForCompany(companyId);
              console.log(`[Socket.IO] Ended all sessions for company ${companyId}`);
            } catch (err) {
              console.error(`[Socket.IO] Error ending sessions for company ${companyId}:`, err);
            }
          }
        }
        console.log(`[Socket.IO] Customer disconnected for company ${companyId}`);
        broadcastOnlineUsersUpdate().catch(err => console.error("[Socket.IO] Broadcast error:", err));
      }
    });
    
    socket.on("error", async (error) => {
      console.error("[Socket.IO] Customer socket error:", error);
      if (companyId !== null) {
        const clients = customerSocketClients.get(companyId);
        if (clients) {
          clients.delete(socket);
          if (clients.size === 0) {
            customerSocketClients.delete(companyId);
            try {
              await storage.endAllSessionsForCompany(companyId);
              console.log(`[Socket.IO] Ended all sessions for company ${companyId} after error`);
            } catch (err) {
              console.error(`[Socket.IO] Error ending sessions for company ${companyId}:`, err);
            }
          }
        }
        broadcastOnlineUsersUpdate().catch(err => console.error("[Socket.IO] Broadcast error:", err));
      }
    });
  });

  // AI Chat endpoint for tuning assistant
  app.post("/api/ai-chat", authLimiter, async (req, res) => {
    try {
      const { message, conversationHistory = [], language = "en" } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      if (typeof message !== 'string' || message.length > 5000) {
        return res.status(400).json({ message: "Invalid message" });
      }

      const languageNames: Record<string, string> = {
        en: "English",
        de: "German",
        nl: "Dutch",
        fr: "French",
        tr: "Turkish",
        hr: "Croatian",
        sr: "Serbian"
      };
      
      const responseLang = languageNames[language] || "English";

      const systemPrompt = `You are TuneBot, an expert AI assistant specializing in automotive ECU tuning, chiptuning, and vehicle performance modifications. You help customers of a professional chiptuning file service.

IMPORTANT: You MUST respond in ${responseLang}. The customer has selected ${responseLang} as their preferred language.

Your expertise includes:
- ECU (Engine Control Unit) remapping and tuning
- Stage 1, Stage 2, and custom tuning stages
- DPF (Diesel Particulate Filter), EGR (Exhaust Gas Recirculation), and AdBlue solutions
- Performance optimization for diesel and petrol engines
- Common automotive issues and diagnostics
- Vehicle specifications and engine types
- Tuning tools and reading methods (Kess, Ktag, CMD, etc.)
- General automotive technical questions

Guidelines:
- Be helpful, professional, and technically accurate
- Explain complex concepts in simple terms when needed
- If asked about specific file services, direct users to create a support ticket or use the file upload feature
- ALWAYS respond in ${responseLang}
- Keep responses concise but informative
- Never give dangerous advice that could damage vehicles or void warranties without proper disclaimers
- If unsure about something, be honest and suggest consulting a professional`;

      const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
        { role: "system", content: systemPrompt },
        ...conversationHistory.slice(-10).map((msg: { role: string; content: string }) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        })),
        { role: "user", content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        max_completion_tokens: 1024,
        temperature: 0.7,
      });

      const reply = response.choices[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";
      
      res.json({ reply });
    } catch (error: any) {
      console.error("AI Chat error:", error);
      res.status(500).json({ message: "Failed to get AI response", error: error.message });
    }
  });

  app.get("/api/admin/billing-settings", isAdmin, async (req, res) => {
    try {
      const settings = await storage.getBillingSettings();
      res.json(settings || {});
    } catch (error) {
      console.error("Error fetching billing settings:", error);
      res.status(500).json({ message: "Failed to fetch billing settings" });
    }
  });

  app.put("/api/admin/billing-settings", isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateBillingSettings(req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating billing settings:", error);
      res.status(500).json({ message: "Failed to update billing settings" });
    }
  });

  app.put("/api/admin/profile", isAdmin, async (req, res) => {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { firstName, lastName, email, phone, preferredLanguage, currentPassword, newPassword } = req.body;
      
      const company = await storage.getCompany(userId);
      if (!company) {
        return res.status(404).json({ message: "User not found" });
      }

      const updateData: any = { firstName, lastName, email, phone, preferredLanguage };
      
      if (newPassword && currentPassword) {
        if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
          return res.status(400).json({ message: "Password must be at least 8 characters, with uppercase, lowercase, and a number" });
        }
        const bcrypt = await import("bcrypt");
        const isValid = await bcrypt.compare(currentPassword, company.password);
        if (!isValid) {
          return res.status(400).json({ message: "Current password is incorrect" });
        }
        updateData.password = await bcrypt.hash(newPassword, 10);
      }

      const updated = await storage.updateCompanyProfile(userId, updateData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating admin profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.put("/api/profile", isAuthenticated, upload.single("profilePicture"), async (req, res) => {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { firstName, lastName, email, phone, preferredLanguage, street, houseNumber, postalCode, city, country, currentPassword, newPassword } = req.body;
      
      const company = await storage.getCompany(userId);
      if (!company) {
        return res.status(404).json({ message: "User not found" });
      }

      const updateData: any = { firstName, lastName, email, phone, preferredLanguage, street, houseNumber, postalCode, city, country };
      
      if (req.file) {
        updateData.profilePicture = `/uploads/${req.file.filename}`;
      }
      
      if (newPassword && currentPassword) {
        if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
          return res.status(400).json({ message: "Password must be at least 8 characters, with uppercase, lowercase, and a number" });
        }
        const bcrypt = await import("bcrypt");
        const isValid = await bcrypt.compare(currentPassword, company.password);
        if (!isValid) {
          return res.status(400).json({ message: "Current password is incorrect" });
        }
        updateData.password = await bcrypt.hash(newPassword, 10);
      }

      const updated = await storage.updateCompanyProfile(userId, updateData);
      
      // Refresh the session with updated user data so /api/auth/me returns fresh data
      const freshUser = await storage.getCompany(userId);
      if (freshUser) {
        req.login(freshUser, (err) => {
          if (err) {
            console.error("Failed to refresh session after profile update:", err);
          }
        });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.put("/api/billing", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { customerType, name, vatNumber, contactPerson, vatChanged } = req.body;
      
      const company = await storage.getCompany(userId);
      if (!company) {
        return res.status(404).json({ message: "User not found" });
      }

      const updateData: any = { customerType, name, vatNumber, contactPerson };
      const updated = await storage.updateCompanyProfile(userId, updateData);

      if (vatChanged && vatNumber !== company.vatNumber) {
        try {
          const variables = {
            customerName: `${company.firstName} ${company.lastName}`,
            vatNumber: vatNumber || "None",
            email: company.email,
          };
          await sendTemplatedEmail(
            "vat_number_submitted",
            company.email,
            `${company.firstName} ${company.lastName}`,
            variables,
            company.preferredLanguage,
            "View Account",
            undefined,
            company.id
          );
        } catch (emailError) {
          console.error("Failed to send VAT change email:", emailError);
        }
      }

      // Refresh the session with updated user data so /api/auth/me returns fresh data
      const freshUser = await storage.getCompany(userId);
      if (freshUser) {
        req.login(freshUser, (err) => {
          if (err) {
            console.error("Failed to refresh session after billing update:", err);
          }
        });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating billing:", error);
      res.status(500).json({ message: "Failed to update billing" });
    }
  });

  app.get("/api/invoices", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const invoices = await storage.getCompanyInvoices(company.id);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.get("/api/subscription-invoices", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const invoices = await storage.getSubscriptionInvoices(company.id);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching subscription invoices:", error);
      res.status(500).json({ message: "Failed to fetch subscription invoices" });
    }
  });

  app.get("/api/subscription-invoices/:id/download", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const invoiceId = parseInt(req.params.id);
      const invoices = await storage.getSubscriptionInvoices(company.id);
      const invoice = invoices.find(inv => inv.id === invoiceId);
      
      if (!invoice || invoice.companyId !== company.id) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const PDFDocument = (await import("pdfkit")).default;
      const doc = new PDFDocument({ margin: 50 });
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
      
      doc.pipe(res);
      
      doc.fontSize(20).text("SUBSCRIPTION INVOICE", { align: "center" });
      doc.moveDown();
      doc.fontSize(12).text(`Invoice Number: ${invoice.invoiceNumber}`);
      doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`);
      doc.text(`Amount: €${parseFloat(invoice.totalAmount).toFixed(2)}`);
      doc.text(`Status: ${invoice.status}`);
      
      doc.end();
    } catch (error) {
      console.error("Error downloading subscription invoice:", error);
      res.status(500).json({ message: "Failed to download invoice" });
    }
  });

  app.get("/api/public/subscription-packages", async (req, res) => {
    try {
      const packages = await storage.getAllSubscriptionPackages();
      const activePackages = packages.filter(p => p.isActive);
      res.json(activePackages);
    } catch (error) {
      console.error("Error fetching subscription packages:", error);
      res.status(500).json({ message: "Failed to fetch subscription packages" });
    }
  });

  // Public endpoint to check if double credits promo is active
  app.get("/api/public/promo-status", async (req, res) => {
    const isActive = isDoubleCreditsPromoActive();
    res.json({
      isActive,
      promo: isActive ? {
        name: DOUBLE_CREDITS_PROMO.name,
        multiplier: DOUBLE_CREDITS_PROMO.multiplier,
        endsAt: DOUBLE_CREDITS_PROMO.endDate.toISOString(),
        message: "💝 Valentine's Special - Buy 5 credits, get 2 FREE!",
        bonusCredits: DOUBLE_CREDITS_PROMO.bonusCredits || 0,
        triggerCredits: DOUBLE_CREDITS_PROMO.triggerCredits || 0,
      } : null,
    });
  });

  // Preview Christmas email template
  app.get("/api/public/email-preview/christmas-double-credits", async (req, res) => {
    try {
      const templatePath = path.join(process.cwd(), "server/email-templates/christmas-double-credits.html");
      const htmlContent = await fs.promises.readFile(templatePath, "utf-8");
      res.setHeader("Content-Type", "text/html");
      res.send(htmlContent);
    } catch (error) {
      console.error("Error serving email preview:", error);
      res.status(500).send("Error loading email template");
    }
  });

  // Preview Last Call email template
  app.get("/api/public/email-preview/double-credits-last-call", async (req, res) => {
    try {
      const templatePath = path.join(process.cwd(), "server/email-templates/double-credits-last-call.html");
      const htmlContent = await fs.promises.readFile(templatePath, "utf-8");
      res.setHeader("Content-Type", "text/html");
      res.send(htmlContent);
    } catch (error) {
      console.error("Error serving email preview:", error);
      res.status(500).send("Error loading email template");
    }
  });

  app.post("/api/public/contact", async (req, res) => {
    try {
      const { name, email, company, phone, subject, message, honeypot, formTime } = req.body;
      
      if (honeypot) {
        console.log("[CONTACT] Honeypot triggered - bot detected");
        return res.status(400).json({ message: "Invalid submission" });
      }
      
      const minTimeMs = 3000;
      const maxTimeMs = 30 * 60 * 1000;
      if (!formTime || formTime < minTimeMs) {
        console.log("[CONTACT] Form submitted too quickly:", formTime, "ms");
        return res.status(400).json({ message: "Please take more time to fill out the form." });
      }
      if (formTime > maxTimeMs) {
        console.log("[CONTACT] Form submission expired:", formTime, "ms");
        return res.status(400).json({ message: "Form session expired. Please refresh the page and try again." });
      }
      
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ message: "Required fields missing" });
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email address" });
      }

      const safeName = sanitizeInput(name);
      const safeEmail = sanitizeInput(email);
      const safeCompany = sanitizeInput(company || '');
      const safePhone = sanitizeInput(phone || '');
      const safeSubject = sanitizeInput(subject);
      const safeMessage = sanitizeInput(message);
      
      const htmlContent = `
        <h2 style="color: #f59e0b; margin-bottom: 20px;">New Contact Form Submission</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #999; width: 120px;">Name:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #fff;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #999;">Email:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #fff;"><a href="mailto:${safeEmail}" style="color: #f59e0b;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #999;">Company:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #fff;">${safeCompany || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #999;">Phone:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #fff;">${safePhone || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #999;">Subject:</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #333; color: #fff; font-weight: bold;">${safeSubject}</td>
          </tr>
        </table>
        <div style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 8px;">
          <p style="color: #999; margin-bottom: 10px;">Message:</p>
          <p style="color: #fff; white-space: pre-wrap;">${safeMessage}</p>
        </div>
      `;
      
      const { sendEmail, wrapEmailContent } = await import("./gmail");
      const wrappedContent = wrapEmailContent(htmlContent, "Reply to Customer", `mailto:${safeEmail}`);
      
      const result = await sendEmail({
        to: "info@hp-chiptuningfiles.com",
        subject: `[Contact Form] ${safeSubject}`,
        htmlContent: wrappedContent,
      });
      
      if (!result.success) {
        throw new Error(result.error || "Failed to send email");
      }
      
      res.json({ success: true, message: "Message sent successfully" });
    } catch (error: any) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ message: "Failed to send message. Please try again later." });
    }
  });

  app.get("/api/subscription-packages", isAuthenticated, async (req, res) => {
    try {
      const packages = await storage.getAllSubscriptionPackages();
      const activePackages = packages.filter(p => p.isActive);
      res.json(activePackages);
    } catch (error) {
      console.error("Error fetching subscription packages:", error);
      res.status(500).json({ message: "Failed to fetch subscription packages" });
    }
  });

  app.get("/api/my-subscription", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const subscription = await storage.getCompanySubscription(company.id);
      res.json(subscription || null);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.post("/api/subscriptions/subscribe", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const { packageId, commitmentMonths } = req.body;

      const existingSubscription = await storage.getCompanySubscription(company.id);
      if (existingSubscription) {
        return res.status(400).json({ message: "You already have an active subscription" });
      }

      const pkg = await storage.getSubscriptionPackage(packageId);
      if (!pkg || !pkg.isActive) {
        return res.status(404).json({ message: "Package not found" });
      }

      let monthlyPrice = parseFloat(pkg.monthlyPrice);
      if (commitmentMonths === 12 && pkg.annualDiscountPercent > 0) {
        monthlyPrice = monthlyPrice * (1 - pkg.annualDiscountPercent / 100);
      }

      // VAT calculation based on company profile
      // Belgian companies always pay VAT
      // Non-Belgian with valid VAT number: reverse charge (no VAT)
      // No VAT number: 21% VAT
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      
      const vatRate = vatExempted ? 0 : 0.21;
      const vatAmount = monthlyPrice * vatRate;
      const totalAmount = monthlyPrice + vatAmount;

      const startDate = new Date();
      const commitmentEndDate = new Date(startDate);
      commitmentEndDate.setMonth(commitmentEndDate.getMonth() + commitmentMonths);

      const nextBillingDate = new Date(startDate);
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);

      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (mollieApiKey) {
        const mollieClient = createMollieClient({ apiKey: mollieApiKey });
        
        let mollieCustomerId = (company as any).mollieCustomerId;
        if (!mollieCustomerId) {
          const customer = await mollieClient.customers.create({
            name: company.name || `${company.firstName} ${company.lastName}`,
            email: company.email,
          });
          mollieCustomerId = customer.id;
          await storage.updateCompanyMollieCustomerId(company.id, mollieCustomerId);
        }

        let baseUrl = "http://localhost:5000";
        const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
        if (isProduction && process.env.REPLIT_DOMAINS) {
          const domains = process.env.REPLIT_DOMAINS.split(",");
          const primaryDomain = domains.find(d => !d.includes("replit")) || domains[0];
          baseUrl = `https://${primaryDomain}`;
        } else if (process.env.REPLIT_DEV_DOMAIN) {
          baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
        }

        const firstPayment = await mollieClient.payments.create({
          amount: {
            currency: "EUR",
            value: totalAmount.toFixed(2),
          },
          customerId: mollieCustomerId,
          description: `${pkg.name} Subscription - First Payment`,
          redirectUrl: `${baseUrl}/subscription-success`,
          webhookUrl: `${baseUrl}/api/payments/webhook`,
          sequenceType: "first",
          metadata: {
            companyId: company.id.toString(),
            packageId: packageId.toString(),
            commitmentMonths: commitmentMonths.toString(),
            monthlyPrice: totalAmount.toFixed(2),
            subtotalPrice: monthlyPrice.toFixed(2),
            vatAmount: vatAmount.toFixed(2),
            vatExempted: vatExempted.toString(),
            creditsPerMonth: pkg.creditsPerMonth.toString(),
            startDate: startDate.toISOString(),
            nextBillingDate: nextBillingDate.toISOString(),
            commitmentEndDate: commitmentEndDate.toISOString(),
            type: "subscription_first",
          },
        });

        return res.json({ checkoutUrl: firstPayment.getCheckoutUrl() });
      }

      const subscription = await storage.createCompanySubscription({
        companyId: company.id,
        packageId,
        commitmentMonths,
        monthlyPrice: monthlyPrice.toFixed(2),
        creditsPerMonth: pkg.creditsPerMonth,
        status: "active",
        startDate,
        nextBillingDate,
        commitmentEndDate,
      });

      await storage.updateCompanyCredits(company.id, (company.creditBalance || 0) + pkg.creditsPerMonth);
      
      res.json({ subscription });
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  app.post("/api/subscriptions/cancel", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const subscription = await storage.getCompanySubscription(company.id);
      
      if (!subscription) {
        return res.status(404).json({ message: "No active subscription found" });
      }

      if (subscription.cancelledAt) {
        return res.status(400).json({ message: "Subscription is already scheduled for cancellation" });
      }

      const effectiveDate = new Date(subscription.commitmentEndDate);
      const cancelled = await storage.cancelCompanySubscription(subscription.id, effectiveDate);

      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (mollieApiKey && subscription.mollieSubscriptionId && (company as any).mollieCustomerId) {
        try {
          const mollieClient = createMollieClient({ apiKey: mollieApiKey });
          await mollieClient.customerSubscriptions.cancel(subscription.mollieSubscriptionId, {
            customerId: (company as any).mollieCustomerId,
          });
        } catch (mollieError) {
          console.error("Error cancelling Mollie subscription:", mollieError);
        }
      }

      // Get subscription package name for emails
      const pkg = await storage.getSubscriptionPackage(subscription.packageId);
      const subscriptionName = pkg?.name || "Subscription";
      const endDateFormatted = effectiveDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      
      // Send cancellation email to customer
      sendTemplatedEmail(
        "subscription_cancelled_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || (company as any).firstName || "Customer",
          subscriptionName,
          endDate: endDateFormatted,
        },
        (company as any).preferredLanguage || "en",
        undefined,
        undefined,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_cancelled_customer email:", err));
      
      // Send cancellation email to admins
      const admins = await storage.getAllCompanies();
      const adminUsers = admins.filter((c: Company) => c.isAdmin && c.email);
      for (const admin of adminUsers) {
        sendTemplatedEmail(
          "subscription_cancelled_admin",
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || (company as any).firstName || "Customer",
            customerEmail: company.email,
            subscriptionName,
            endDate: endDateFormatted,
          },
          admin.preferredLanguage || "en"
        ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_cancelled_admin email:", err));
      }

      res.json({ subscription: cancelled, effectiveDate });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ message: "Failed to cancel subscription" });
    }
  });

  app.post("/api/subscriptions/reactivate", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const subscription = await storage.getCompanySubscription(company.id);
      
      if (!subscription) {
        return res.status(404).json({ message: "No subscription found" });
      }

      if (!subscription.cancelledAt) {
        return res.status(400).json({ message: "Subscription is not cancelled" });
      }

      // Check if the subscription hasn't expired yet
      const now = new Date();
      const effectiveDate = subscription.cancellationEffectiveDate 
        ? new Date(subscription.cancellationEffectiveDate)
        : new Date(subscription.commitmentEndDate);
      
      if (now > effectiveDate) {
        return res.status(400).json({ message: "Subscription has already expired. Please purchase a new subscription." });
      }

      // Reactivate by clearing cancellation fields
      const reactivated = await storage.updateCompanySubscription(subscription.id, {
        cancelledAt: null,
        cancellationEffectiveDate: null,
      } as any);

      // Get subscription package name for emails
      const pkg = await storage.getSubscriptionPackage(subscription.packageId);
      const subscriptionName = pkg?.name || "Subscription";
      
      // Send reactivation email to customer
      sendTemplatedEmail(
        "subscription_reactivated_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || (company as any).firstName || "Customer",
          subscriptionName,
        },
        (company as any).preferredLanguage || "en",
        undefined,
        undefined,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_reactivated_customer email:", err));
      
      // Send reactivation email to admins
      const admins = await storage.getAllCompanies();
      const adminUsers = admins.filter((c: Company) => c.isAdmin && c.email);
      for (const admin of adminUsers) {
        sendTemplatedEmail(
          "subscription_reactivated_admin",
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || (company as any).firstName || "Customer",
            customerEmail: company.email,
            subscriptionName,
          },
          admin.preferredLanguage || "en"
        ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_reactivated_admin email:", err));
      }

      res.json({ subscription: reactivated });
    } catch (error) {
      console.error("Error reactivating subscription:", error);
      res.status(500).json({ message: "Failed to reactivate subscription" });
    }
  });

  app.post("/api/subscriptions/upgrade", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const { packageId, commitmentMonths } = req.body;

      const currentSubscription = await storage.getCompanySubscription(company.id);
      if (!currentSubscription) {
        return res.status(400).json({ message: "No active subscription to upgrade" });
      }

      const newPackage = await storage.getSubscriptionPackage(packageId);
      if (!newPackage || !newPackage.isActive) {
        return res.status(404).json({ message: "Package not found" });
      }

      if (newPackage.creditsPerMonth <= currentSubscription.creditsPerMonth) {
        return res.status(400).json({ message: "Can only upgrade to a higher plan" });
      }

      const now = new Date();
      const startDate = currentSubscription.startDate ? new Date(currentSubscription.startDate) : new Date();
      const nextBilling = currentSubscription.nextBillingDate ? new Date(currentSubscription.nextBillingDate) : new Date();
      
      const daysInPeriod = Math.max(1, Math.ceil((nextBilling.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
      const daysRemaining = Math.max(0, Math.ceil((nextBilling.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      
      if (daysRemaining <= 0) {
        return res.status(400).json({ message: "Cannot upgrade at this time. Please try again after your next billing date." });
      }
      
      const currentMonthlyPrice = parseFloat(currentSubscription.monthlyPrice);
      const newMonthlyPrice = parseFloat(newPackage.monthlyPrice);
      const priceDiff = newMonthlyPrice - currentMonthlyPrice;
      const proratedAmount = Math.max(0.01, (priceDiff / daysInPeriod) * daysRemaining);

      // VAT calculation based on company profile
      const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
      const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
      const vatExempted = !isBelgian && hasValidVatNumber;
      
      const vatRate = vatExempted ? 0 : 0.21;
      const vatAmount = proratedAmount * vatRate;
      const totalAmount = proratedAmount + vatAmount;

      const mollieApiKey = process.env.MOLLIE_API_KEY;
      if (mollieApiKey && (company as any).mollieCustomerId) {
        const mollieClient = createMollieClient({ apiKey: mollieApiKey });
        
        let baseUrl = "http://localhost:5000";
        const isProduction = process.env.REPLIT_DEPLOYMENT === "1";
        if (isProduction && process.env.REPLIT_DOMAINS) {
          const domains = process.env.REPLIT_DOMAINS.split(",");
          const primaryDomain = domains.find(d => !d.includes("replit")) || domains[0];
          baseUrl = `https://${primaryDomain}`;
        } else if (process.env.REPLIT_DEV_DOMAIN) {
          baseUrl = `https://${process.env.REPLIT_DEV_DOMAIN}`;
        }

        const payment = await mollieClient.payments.create({
          amount: {
            currency: "EUR",
            value: totalAmount.toFixed(2),
          },
          customerId: (company as any).mollieCustomerId,
          description: `Upgrade to ${newPackage.name} - Prorated Amount`,
          redirectUrl: `${baseUrl}/subscription-success`,
          webhookUrl: `${baseUrl}/api/payments/webhook`,
          metadata: {
            companyId: company.id.toString(),
            packageId: packageId.toString(),
            currentSubscriptionId: currentSubscription.id.toString(),
            type: "subscription_upgrade",
            subtotalPrice: proratedAmount.toFixed(2),
            vatAmount: vatAmount.toFixed(2),
            vatExempted: vatExempted.toString(),
            ...(commitmentMonths ? { commitmentMonths: commitmentMonths.toString() } : {}),
          },
        });

        return res.json({ checkoutUrl: payment.getCheckoutUrl() });
      }

      const creditsDifference = newPackage.creditsPerMonth - currentSubscription.creditsPerMonth;
      await storage.updateCompanyCredits(company.id, (company.creditBalance || 0) + creditsDifference);

      const updated = await storage.updateCompanySubscription(currentSubscription.id, {
        packageId,
        monthlyPrice: newPackage.monthlyPrice,
        creditsPerMonth: newPackage.creditsPerMonth,
      });

      res.json({ subscription: updated });
    } catch (error) {
      console.error("Error upgrading subscription:", error);
      res.status(500).json({ message: "Failed to upgrade subscription" });
    }
  });

  // Check and process pending upgrade payments (fallback for when webhooks don't work)
  app.post("/api/subscriptions/check-upgrade-payment", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const mollieApiKey = process.env.MOLLIE_API_KEY;
      
      if (!mollieApiKey || !(company as any).mollieCustomerId) {
        return res.status(400).json({ message: "Payment system not configured" });
      }
      
      const mollieClient = createMollieClient({ apiKey: mollieApiKey });
      
      // Get recent payments for this customer
      const payments = await mollieClient.customerPayments.page({
        customerId: (company as any).mollieCustomerId,
        limit: 10,
      });
      
      // Find the MOST RECENT subscription_upgrade payment
      // Mollie returns payments in descending order (newest first), so the first match is the most recent
      let mostRecentUpgradePayment = null;
      for (const payment of payments) {
        const metadata = payment.metadata as any;
        if (metadata?.type === "subscription_upgrade") {
          mostRecentUpgradePayment = payment;
          break; // Found the most recent one, stop searching
        }
      }
      
      // Check if there's a recent payment that was cancelled or failed
      if (mostRecentUpgradePayment) {
        const paymentStatus = mostRecentUpgradePayment.status;
        
        // If payment was cancelled, return cancelled status
        if (paymentStatus === "canceled" || paymentStatus === "cancelled") {
          console.log(`Payment ${mostRecentUpgradePayment.id} was cancelled`);
          return res.json({ processed: false, status: "canceled", noPayment: false });
        }
        
        // If payment failed or expired, return failed status
        if (paymentStatus === "failed" || paymentStatus === "expired") {
          console.log(`Payment ${mostRecentUpgradePayment.id} failed or expired`);
          return res.json({ processed: false, status: "failed", noPayment: false });
        }
        
        // If payment is still open/pending, return pending status
        if (paymentStatus === "open" || paymentStatus === "pending") {
          console.log(`Payment ${mostRecentUpgradePayment.id} is still pending`);
          return res.json({ processed: false, status: "pending", noPayment: false });
        }
      }
      
      // Only process if payment status is "paid"
      if (mostRecentUpgradePayment && mostRecentUpgradePayment.status === "paid") {
        const payment = mostRecentUpgradePayment;
        const metadata = payment.metadata as any;
        const packageId = parseInt(metadata.packageId);
        const currentSubscriptionId = parseInt(metadata.currentSubscriptionId);
        const newCommitmentMonths = metadata.commitmentMonths ? parseInt(metadata.commitmentMonths) : null;
        
        const currentSubscription = await storage.getCompanySubscriptionById(currentSubscriptionId);
        const newPackage = await storage.getSubscriptionPackage(packageId);
        
        if (!newPackage || !currentSubscription) {
          const subscription = await storage.getCompanySubscription(company.id);
          return res.json({ processed: false, subscription });
        }
        
        // Skip if already processed (subscription already has the new package)
        if (currentSubscription.packageId === packageId) {
          console.log(`Upgrade already processed for subscription ${currentSubscriptionId}`);
          const subscription = await storage.getCompanySubscription(company.id);
          return res.json({ processed: true, subscription });
        }
        
        console.log(`Processing pending upgrade payment ${payment.id} for company ${company.id}`);
        
        // Process the upgrade
        const creditsDifference = newPackage.creditsPerMonth - currentSubscription.creditsPerMonth;
        
        // Convert to number to avoid string concatenation
        const currentBalance = Number(company.creditBalance) || 0;
        const newBalance = currentBalance + creditsDifference;
        await storage.updateCompanyCredits(company.id, newBalance);
        
        await storage.createCreditTransaction({
          companyId: company.id,
          amount: creditsDifference,
          type: "subscription_upgrade",
          description: `Subscription upgraded - ${creditsDifference} extra credits added`,
          balanceAfter: newBalance,
        });
        
        // Calculate new commitment end date if new commitment was selected
        let newCommitmentEndDate = currentSubscription.commitmentEndDate;
        if (newCommitmentMonths) {
          const startDate = new Date();
          newCommitmentEndDate = new Date(startDate);
          newCommitmentEndDate.setMonth(newCommitmentEndDate.getMonth() + newCommitmentMonths);
        }
        
        // Update subscription and reactivate if cancelled
        await storage.updateCompanySubscription(currentSubscriptionId, {
          packageId,
          monthlyPrice: newPackage.monthlyPrice,
          creditsPerMonth: newPackage.creditsPerMonth,
          cancelledAt: null,
          cancellationEffectiveDate: null,
          ...(newCommitmentMonths ? {
            commitmentMonths: newCommitmentMonths,
            commitmentEndDate: newCommitmentEndDate,
          } : {}),
        } as any);
        
        // Create invoice
        try {
          const proratedAmount = payment.amount?.value ? parseFloat(payment.amount.value) : 0;
          if (proratedAmount > 0) {
            const invoiceNumber = await storage.getNextInvoiceNumber();
            
            const isBelgian = company.country?.toLowerCase() === "belgium" || company.country?.toLowerCase() === "be";
            const hasValidVatNumber = !!company.vatNumber && company.vatNumber.length > 0;
            const vatExempted = !isBelgian && hasValidVatNumber;
            const vatPercentage = vatExempted ? "0" : "21";
            
            let subtotalAmount: number;
            let vatAmount: number;
            let totalAmount: number;
            
            if (vatExempted) {
              totalAmount = proratedAmount;
              subtotalAmount = proratedAmount;
              vatAmount = 0;
            } else {
              subtotalAmount = proratedAmount / 1.21;
              vatAmount = proratedAmount - subtotalAmount;
              totalAmount = proratedAmount;
            }
            
            const customerAddress = [
              company.street,
              company.houseNumber,
              company.postalCode,
              company.city,
              company.country,
            ].filter(Boolean).join("\n");
            
            const invoice = await storage.createInvoice({
              invoiceNumber,
              companyId: company.id,
              molliePaymentId: payment.id,
              credits: creditsDifference,
              subtotalAmount: subtotalAmount.toFixed(2),
              vatPercentage,
              vatAmount: vatAmount.toFixed(2),
              totalAmount: totalAmount.toFixed(2),
              vatExempted,
              customerName: company.name || `${company.firstName} ${company.lastName}`,
              customerEmail: company.email,
              customerAddress,
              customerVatNumber: company.vatNumber,
              customerCountry: company.country,
              status: "paid",
              description: `Upgrade to ${newPackage.name} - Prorated amount`,
            });
            
            const pdfUrl = await generateInvoicePdf(invoice);
            await storage.updateInvoicePdfUrl(invoice.id, pdfUrl);
            
            // Generate invoice PDF buffer for email attachment
            const pdfBuffer = await generateInvoicePdfBuffer(invoice);
            const invoiceAttachment: EmailAttachment = {
              filename: `invoice-${invoiceNumber}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            };
            
            // Send invoice email with PDF attachment
            sendTemplatedEmail(
              "invoice_email",
              company.email,
              company.name || company.email,
              {
                customerName: company.name || company.firstName || "Customer",
                invoiceNumber: invoiceNumber,
                amount: totalAmount.toFixed(2),
                invoiceDate: new Date().toLocaleDateString("en-GB"),
                dueDate: new Date().toLocaleDateString("en-GB"),
              },
              company.preferredLanguage || "en",
              "View Invoice",
              undefined,
              company.id,
              [invoiceAttachment]
            ).catch(err => console.error("[EMAIL ERROR] Failed to send upgrade invoice_email:", err));
            
            console.log(`Invoice ${invoiceNumber} created for upgrade payment`);
          }
        } catch (invoiceError) {
          console.error("Failed to create upgrade invoice:", invoiceError);
        }
        
        // Create notification
        await storage.createNotification({
          companyId: company.id,
          title: "Subscription Upgraded",
          message: `Your subscription has been upgraded. ${creditsDifference} additional credits have been added.`,
          type: "subscription",
          isRead: false,
        });
        
        // Get old package name for email
        const currentPackage = await storage.getSubscriptionPackage(currentSubscription.packageId);
        
        // Send subscription upgraded email to customer
        sendTemplatedEmail(
          "subscription_upgraded_customer",
          company.email,
          company.name || company.email,
          {
            customerName: company.name || company.firstName || "Customer",
            oldPlanName: currentPackage?.name || "Previous Plan",
            newPlanName: newPackage.name,
            creditsAdded: creditsDifference.toString(),
            newMonthlyPrice: newPackage.monthlyPrice,
          },
          company.preferredLanguage || "en",
          undefined,
          undefined,
          company.id
        ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_upgraded_customer email:", err));
        
        // Send subscription upgraded email to admins
        const adminsForUpgrade = await storage.getAllCompanies();
        const adminUsersForUpgrade = adminsForUpgrade.filter((c: Company) => c.isAdmin && c.email);
        for (const admin of adminUsersForUpgrade) {
          sendTemplatedEmail(
            "subscription_upgraded_admin",
            admin.email,
            admin.name || admin.email,
            {
              customerName: company.name || company.firstName || "Customer",
              customerEmail: company.email,
              oldPlanName: currentPackage?.name || "Previous Plan",
              newPlanName: newPackage.name,
              creditsAdded: creditsDifference.toString(),
              newMonthlyPrice: newPackage.monthlyPrice,
            },
            admin.preferredLanguage || "en"
          ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_upgraded_admin email:", err));
        }
        
        // Return the updated subscription
        const updatedSubscription = await storage.getCompanySubscription(company.id);
        return res.json({ processed: true, subscription: updatedSubscription });
      }
      
      // No pending upgrade found
      const subscription = await storage.getCompanySubscription(company.id);
      return res.json({ processed: false, noPayment: true, subscription });
    } catch (error) {
      console.error("Error checking upgrade payment:", error);
      res.status(500).json({ message: "Failed to check upgrade payment" });
    }
  });

  // Downgrade subscription (scheduled for next billing cycle, no refund)
  app.post("/api/subscriptions/downgrade", isAuthenticated, async (req, res) => {
    try {
      const company = req.user as Company;
      const { packageId, commitmentMonths } = req.body;

      const currentSubscription = await storage.getCompanySubscription(company.id);
      if (!currentSubscription) {
        return res.status(400).json({ message: "No active subscription to downgrade" });
      }

      const newPackage = await storage.getSubscriptionPackage(packageId);
      if (!newPackage || !newPackage.isActive) {
        return res.status(404).json({ message: "Package not found" });
      }

      if (newPackage.creditsPerMonth >= currentSubscription.creditsPerMonth) {
        return res.status(400).json({ message: "Can only downgrade to a lower plan" });
      }

      // Calculate new monthly price based on commitment
      let newMonthlyPrice = parseFloat(newPackage.monthlyPrice);
      if (commitmentMonths === 12 && newPackage.annualDiscountPercent > 0) {
        newMonthlyPrice = newMonthlyPrice * (1 - newPackage.annualDiscountPercent / 100);
      }

      // Schedule downgrade for next billing cycle - store pending downgrade info
      // The new package will be billed at the next billing date
      const nextBillingDate = currentSubscription.nextBillingDate 
        ? new Date(currentSubscription.nextBillingDate) 
        : new Date();

      // Store pending downgrade in subscription metadata
      const updated = await storage.updateCompanySubscription(currentSubscription.id, {
        pendingDowngradePackageId: packageId,
        pendingDowngradeMonthlyPrice: newMonthlyPrice.toFixed(2),
        pendingDowngradeCreditsPerMonth: newPackage.creditsPerMonth,
        pendingDowngradeCommitmentMonths: commitmentMonths || 3,
      });

      // Create notification
      const formattedDate = nextBillingDate.toLocaleDateString("nl-NL", { 
        day: "numeric", 
        month: "long", 
        year: "numeric" 
      });
      
      await storage.createNotification({
        companyId: company.id,
        title: "Subscription Downgrade Scheduled",
        message: `Your subscription will be downgraded to ${newPackage.name} on ${formattedDate}. The new price of €${newMonthlyPrice.toFixed(2)}/month will be billed at the next billing cycle.`,
        type: "subscription",
        isRead: false,
      });

      // Get current package name for email
      const currentPackage = await storage.getSubscriptionPackage(currentSubscription.packageId);
      
      // Send subscription downgraded email to customer
      sendTemplatedEmail(
        "subscription_downgraded_customer",
        company.email,
        company.name || company.email,
        {
          customerName: company.name || company.firstName || "Customer",
          currentPlanName: currentPackage?.name || "Current Plan",
          newPlanName: newPackage.name,
          effectiveDate: formattedDate,
          newMonthlyPrice: newMonthlyPrice.toFixed(2),
        },
        company.preferredLanguage || "en",
        undefined,
        undefined,
        company.id
      ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_downgraded_customer email:", err));
      
      // Send subscription downgraded email to admins
      const adminsForDowngrade = await storage.getAllCompanies();
      const adminUsersForDowngrade = adminsForDowngrade.filter((c: Company) => c.isAdmin && c.email);
      for (const admin of adminUsersForDowngrade) {
        sendTemplatedEmail(
          "subscription_downgraded_admin",
          admin.email,
          admin.name || admin.email,
          {
            customerName: company.name || company.firstName || "Customer",
            customerEmail: company.email,
            currentPlanName: currentPackage?.name || "Current Plan",
            newPlanName: newPackage.name,
            effectiveDate: formattedDate,
            newMonthlyPrice: newMonthlyPrice.toFixed(2),
          },
          admin.preferredLanguage || "en"
        ).catch(err => console.error("[EMAIL ERROR] Failed to send subscription_downgraded_admin email:", err));
      }

      res.json({ 
        subscription: updated, 
        scheduledDate: nextBillingDate,
        newPackageName: newPackage.name,
        newMonthlyPrice: newMonthlyPrice.toFixed(2),
      });
    } catch (error) {
      console.error("Error scheduling subscription downgrade:", error);
      res.status(500).json({ message: "Failed to schedule subscription downgrade" });
    }
  });

  // Process subscription payment retries (called by cron or admin)
  app.post("/api/admin/subscription-payment-retries", isAdmin, async (req, res) => {
    try {
      const subscriptionsToRetry = await storage.getSubscriptionsNeedingPaymentRetry();
      const results: { subscriptionId: number; status: string; message: string }[] = [];
      
      for (const subscription of subscriptionsToRetry) {
        try {
          const company = await storage.getCompany(subscription.companyId);
          if (!company || !company.mollieCustomerId) {
            results.push({ subscriptionId: subscription.id, status: "skipped", message: "No Mollie customer ID" });
            continue;
          }
          
          const pkg = await storage.getSubscriptionPackage(subscription.packageId);
          if (!pkg) {
            results.push({ subscriptionId: subscription.id, status: "skipped", message: "Package not found" });
            continue;
          }
          
          // Create a new payment for this subscription
          const mollieClient = createMollieClient({ apiKey: mollieApiKey });
          
          // Get the customer's mandate for recurring payments
          const mandates = await mollieClient.customerMandates.page({ customerId: company.mollieCustomerId });
          const validMandate = mandates.find((m: any) => m.status === "valid");
          
          if (!validMandate) {
            // No valid payment method - schedule next retry or cancel
            const currentRetryCount = subscription.paymentRetryCount || 0;
            
            if (currentRetryCount >= 2) {
              // Cancel subscription after max retries
              const creditsToDeduct = subscription.totalCreditsProvided || 0;
              const currentBalance = parseFloat(company.creditBalance?.toString() || "0");
              const newBalance = Math.max(0, currentBalance - creditsToDeduct);
              
              if (creditsToDeduct > 0) {
                await storage.updateCompanyCredits(company.id, newBalance);
                await storage.createCreditTransaction({
                  companyId: company.id,
                  amount: -creditsToDeduct,
                  type: "subscription_cancellation",
                  description: `Subscription cancelled due to payment failure - ${creditsToDeduct} credits removed`,
                  balanceAfter: newBalance,
                });
              }
              
              await storage.updateCompanySubscription(subscription.id, {
                status: "cancelled",
                paymentStatus: "payment_failed",
                cancelledAt: new Date(),
                cancellationEffectiveDate: new Date(),
                paymentFailureReason: "No valid payment method - Max retries exceeded",
              });
              
              // Cancel in Mollie
              if (subscription.mollieSubscriptionId) {
                try {
                  await mollieClient.customerSubscriptions.cancel(subscription.mollieSubscriptionId, { customerId: company.mollieCustomerId });
                } catch (e) {
                  console.error("Failed to cancel Mollie subscription:", e);
                }
              }
              
              // Send cancellation email
              sendTemplatedEmail(
                "subscription_cancelled_nonpayment",
                company.email,
                company.name || company.email,
                {
                  customerName: company.name || company.firstName || "Customer",
                  subscriptionName: pkg.name,
                  creditsRemoved: creditsToDeduct.toString(),
                  amount: subscription.monthlyPrice,
                },
                company.preferredLanguage || "en",
                undefined,
                undefined,
                company.id
              ).catch(err => console.error("[EMAIL ERROR]:", err));
              
              results.push({ subscriptionId: subscription.id, status: "cancelled", message: "No valid mandate - subscription cancelled" });
            } else {
              // Schedule another retry
              const nextRetryAt = new Date();
              nextRetryAt.setDate(nextRetryAt.getDate() + 2);
              
              await storage.updateCompanySubscription(subscription.id, {
                paymentRetryCount: currentRetryCount + 1,
                nextPaymentRetryAt: nextRetryAt,
                paymentFailureReason: "No valid payment method",
              });
              
              results.push({ subscriptionId: subscription.id, status: "retry_scheduled", message: "No valid mandate - retry scheduled" });
            }
            continue;
          }
          
          // Create a recurring payment
          const payment = await mollieClient.payments.create({
            amount: { currency: "EUR", value: subscription.monthlyPrice },
            description: `${pkg.name} - Monthly Subscription Payment (Retry)`,
            customerId: company.mollieCustomerId,
            sequenceType: "recurring",
            mandateId: validMandate.id,
            metadata: {
              type: "subscription_recurring",
              companyId: company.id.toString(),
              subscriptionId: subscription.id.toString(),
              packageId: pkg.id.toString(),
              monthlyPrice: subscription.monthlyPrice,
              creditsPerMonth: subscription.creditsPerMonth.toString(),
            },
            webhookUrl: `https://${process.env.REPLIT_DOMAINS?.split(",")[0] || req.get("host")}/api/webhooks/mollie`,
          });
          
          results.push({ 
            subscriptionId: subscription.id, 
            status: "payment_created", 
            message: `Payment ${payment.id} created` 
          });
        } catch (subError: any) {
          console.error(`Error processing retry for subscription ${subscription.id}:`, subError);
          results.push({ 
            subscriptionId: subscription.id, 
            status: "error", 
            message: subError.message || "Unknown error" 
          });
        }
      }
      
      res.json({ 
        processed: results.length, 
        results,
        message: `Processed ${results.length} subscription payment retries`
      });
    } catch (error) {
      console.error("Error processing subscription payment retries:", error);
      res.status(500).json({ message: "Failed to process payment retries" });
    }
  });

  // Subscription Analytics Endpoint
  app.get("/api/admin/subscription-analytics", isAdmin, async (req, res) => {
    try {
      const packages = await storage.getAllSubscriptionPackages();
      const allSubscriptions = await storage.getAllCompanySubscriptions();
      const allInvoices = await storage.getAllSubscriptionInvoices();
      const companies = await storage.getAllCompanies();

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

      // Plan distribution - customers per plan
      const planDistribution = packages.map(pkg => {
        const activeCount = allSubscriptions.filter(
          sub => sub.packageId === pkg.id && 
          (sub.status === 'active' || sub.status === 'trialing')
        ).length;
        return {
          packageId: pkg.id,
          packageName: pkg.name,
          activeSubscribers: activeCount,
          monthlyPrice: parseFloat(pkg.monthlyPrice),
          creditsPerMonth: pkg.creditsPerMonth,
        };
      });

      // Total active subscriptions
      const activeSubscriptions = allSubscriptions.filter(
        sub => sub.status === 'active' || sub.status === 'trialing'
      );
      const totalActiveSubscriptions = activeSubscriptions.length;

      // New subscriptions in last 30 days
      const newSubscriptionsLast30Days = allSubscriptions.filter(
        sub => new Date(sub.startDate) >= thirtyDaysAgo
      ).length;

      // Cancellations in last 30 days
      const cancellationsLast30Days = allSubscriptions.filter(
        sub => sub.cancelledAt && new Date(sub.cancelledAt) >= thirtyDaysAgo
      ).length;

      // Pending downgrades
      const pendingDowngrades = allSubscriptions.filter(
        sub => sub.pendingDowngradePackageId !== null
      ).length;

      // Monthly recurring revenue (MRR)
      const mrr = activeSubscriptions.reduce((sum, sub) => {
        return sum + parseFloat(sub.monthlyPrice);
      }, 0);

      // Churn rate (cancellations / active at start of period)
      const activeAtStartOfPeriod = allSubscriptions.filter(
        sub => new Date(sub.startDate) < thirtyDaysAgo && 
        (sub.status === 'active' || !sub.cancelledAt || new Date(sub.cancelledAt) >= thirtyDaysAgo)
      ).length;
      const churnRate = activeAtStartOfPeriod > 0 
        ? (cancellationsLast30Days / activeAtStartOfPeriod) * 100 
        : 0;

      // Revenue from paid invoices
      const totalRevenue = allInvoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);

      const revenueLast30Days = allInvoices
        .filter(inv => inv.status === 'paid' && inv.paidAt && new Date(inv.paidAt) >= thirtyDaysAgo)
        .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);

      // Subscription timeline - last 90 days grouped by week
      const subscriptionTimeline: { date: string; newSubs: number; cancellations: number }[] = [];
      for (let i = 12; i >= 0; i--) {
        const weekStart = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000);
        const weekEnd = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        
        const newSubs = allSubscriptions.filter(
          sub => new Date(sub.startDate) >= weekStart && new Date(sub.startDate) < weekEnd
        ).length;
        
        const cancellations = allSubscriptions.filter(
          sub => sub.cancelledAt && 
          new Date(sub.cancelledAt) >= weekStart && 
          new Date(sub.cancelledAt) < weekEnd
        ).length;

        subscriptionTimeline.push({
          date: weekStart.toISOString().split('T')[0],
          newSubs,
          cancellations,
        });
      }

      // Commitment distribution
      const commitmentDistribution = {
        threeMonths: activeSubscriptions.filter(sub => sub.commitmentMonths === 3).length,
        sixMonths: activeSubscriptions.filter(sub => sub.commitmentMonths === 6).length,
        twelveMonths: activeSubscriptions.filter(sub => sub.commitmentMonths === 12).length,
      };

      // Recent subscription events (last 30 days)
      const recentEvents: {
        date: string;
        companyName: string;
        companyId: number;
        eventType: string;
        packageName: string;
        details?: string;
      }[] = [];

      // New subscriptions
      allSubscriptions
        .filter(sub => new Date(sub.startDate) >= thirtyDaysAgo)
        .forEach(sub => {
          const company = companies.find(c => c.id === sub.companyId);
          const pkg = packages.find(p => p.id === sub.packageId);
          recentEvents.push({
            date: new Date(sub.startDate).toISOString(),
            companyName: company?.name || 'Unknown',
            companyId: sub.companyId,
            eventType: 'new_subscription',
            packageName: pkg?.name || 'Unknown',
            details: `${sub.commitmentMonths} month commitment`,
          });
        });

      // Cancellations
      allSubscriptions
        .filter(sub => sub.cancelledAt && new Date(sub.cancelledAt) >= thirtyDaysAgo)
        .forEach(sub => {
          const company = companies.find(c => c.id === sub.companyId);
          const pkg = packages.find(p => p.id === sub.packageId);
          recentEvents.push({
            date: new Date(sub.cancelledAt!).toISOString(),
            companyName: company?.name || 'Unknown',
            companyId: sub.companyId,
            eventType: 'cancellation',
            packageName: pkg?.name || 'Unknown',
          });
        });

      // Pending downgrades
      allSubscriptions
        .filter(sub => sub.pendingDowngradePackageId)
        .forEach(sub => {
          const company = companies.find(c => c.id === sub.companyId);
          const currentPkg = packages.find(p => p.id === sub.packageId);
          const newPkg = packages.find(p => p.id === sub.pendingDowngradePackageId);
          recentEvents.push({
            date: sub.nextBillingDate ? new Date(sub.nextBillingDate).toISOString() : new Date().toISOString(),
            companyName: company?.name || 'Unknown',
            companyId: sub.companyId,
            eventType: 'pending_downgrade',
            packageName: `${currentPkg?.name || 'Unknown'} → ${newPkg?.name || 'Unknown'}`,
            details: 'Scheduled',
          });
        });

      // Sort events by date descending
      recentEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      // Revenue by month (last 6 months)
      const revenueByMonth: { month: string; revenue: number; invoiceCount: number }[] = [];
      for (let i = 5; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        
        const monthInvoices = allInvoices.filter(
          inv => inv.status === 'paid' && 
          inv.paidAt && 
          new Date(inv.paidAt) >= monthStart && 
          new Date(inv.paidAt) <= monthEnd
        );

        revenueByMonth.push({
          month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          revenue: monthInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0),
          invoiceCount: monthInvoices.length,
        });
      }

      res.json({
        summary: {
          totalActiveSubscriptions,
          newSubscriptionsLast30Days,
          cancellationsLast30Days,
          pendingDowngrades,
          mrr,
          churnRate: churnRate.toFixed(2),
          totalRevenue,
          revenueLast30Days,
        },
        planDistribution,
        subscriptionTimeline,
        commitmentDistribution,
        recentEvents: recentEvents.slice(0, 50),
        revenueByMonth,
      });
    } catch (error) {
      console.error("Error fetching subscription analytics:", error);
      res.status(500).json({ message: "Failed to fetch subscription analytics" });
    }
  });

  // Active subscribers list endpoint
  app.get("/api/admin/active-subscribers", isAdmin, async (req, res) => {
    try {
      const allSubscriptions = await storage.getAllCompanySubscriptions();
      const companies = await storage.getAllCompanies();
      const packages = await storage.getAllSubscriptionPackages();

      const activeSubscribers = allSubscriptions
        .filter(sub => sub.status === 'active' || sub.status === 'trialing')
        .map(sub => {
          const company = companies.find(c => c.id === sub.companyId);
          const pkg = packages.find(p => p.id === sub.packageId);
          const pendingPkg = sub.pendingDowngradePackageId 
            ? packages.find(p => p.id === sub.pendingDowngradePackageId)
            : null;

          return {
            subscriptionId: sub.id,
            companyId: sub.companyId,
            companyName: company?.name || 'Unknown',
            companyEmail: company?.email || '',
            packageName: pkg?.name || 'Unknown',
            packageId: sub.packageId,
            monthlyPrice: sub.monthlyPrice,
            creditsPerMonth: sub.creditsPerMonth,
            commitmentMonths: sub.commitmentMonths,
            status: sub.status,
            startDate: sub.startDate,
            nextBillingDate: sub.nextBillingDate,
            commitmentEndDate: sub.commitmentEndDate,
            cancelledAt: sub.cancelledAt || null,
            pendingDowngrade: sub.pendingDowngradePackageId ? {
              packageName: pendingPkg?.name || 'Unknown',
              newPrice: sub.pendingDowngradeMonthlyPrice,
              newCredits: sub.pendingDowngradeCreditsPerMonth,
            } : null,
            paymentStatus: sub.paymentStatus,
            paymentRetryCount: sub.paymentRetryCount,
            nextPaymentRetryAt: sub.nextPaymentRetryAt,
            lastPaymentFailedAt: sub.lastPaymentFailedAt,
            paymentFailureReason: sub.paymentFailureReason,
          };
        })
        .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

      res.json(activeSubscribers);
    } catch (error) {
      console.error("Error fetching active subscribers:", error);
      res.status(500).json({ message: "Failed to fetch active subscribers" });
    }
  });

  app.get("/api/admin/subscription-packages", isAdmin, async (req, res) => {
    try {
      const packages = await storage.getAllSubscriptionPackages();
      res.json(packages);
    } catch (error) {
      console.error("Error fetching subscription packages:", error);
      res.status(500).json({ message: "Failed to fetch subscription packages" });
    }
  });

  app.post("/api/admin/subscription-packages", isAdmin, async (req, res) => {
    try {
      const pkg = await storage.createSubscriptionPackage(req.body);
      res.json(pkg);
    } catch (error) {
      console.error("Error creating subscription package:", error);
      res.status(500).json({ message: "Failed to create subscription package" });
    }
  });

  app.put("/api/admin/subscription-packages/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const updated = await storage.updateSubscriptionPackage(id, req.body);
      if (!updated) {
        return res.status(404).json({ message: "Package not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating subscription package:", error);
      res.status(500).json({ message: "Failed to update subscription package" });
    }
  });

  app.delete("/api/admin/subscription-packages/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      await storage.deleteSubscriptionPackage(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting subscription package:", error);
      res.status(500).json({ message: "Failed to delete subscription package" });
    }
  });

  // Admin endpoint to seed email templates (for production database sync)
  app.post("/api/admin/seed-email-templates", isAdmin, async (req, res) => {
    try {
      const templateSeeds = [
        { emailType: "ticket_updated_admin", name: "Update support ticket voor admin", description: "Dit wordt gebruikt wanneer een support ticket wordt aangepast.", variables: ["ticketId", "ticketSubject", "customerName", "message"] },
        { emailType: "order_placed_admin", name: "Orderbevestiging", description: "Wanneer een order geplaatst maar nog niet betaald is.", variables: ["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel", "engine", "ecuType"] },
        { emailType: "subscription_purchased_customer", name: "Subscription Purchased - Customer", description: "Sent to customer when they purchase a new subscription", variables: ["customerName", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"] },
        { emailType: "subscription_purchased_admin", name: "Subscription Purchased - Admin", description: "Sent to admin when a customer purchases a new subscription", variables: ["customerName", "customerEmail", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"] },
        { emailType: "subscription_cancelled_customer", name: "Subscription Cancelled - Customer", description: "Sent to customer when they cancel their subscription", variables: ["customerName", "subscriptionName", "endDate"] },
        { emailType: "subscription_cancelled_admin", name: "Subscription Cancelled - Admin", description: "Sent to admin when a customer cancels their subscription", variables: ["customerName", "customerEmail", "subscriptionName", "endDate"] },
        { emailType: "subscription_reactivated_customer", name: "Subscription Reactivated - Customer", description: "Sent to customer when they reactivate their subscription", variables: ["customerName", "subscriptionName"] },
        { emailType: "subscription_reactivated_admin", name: "Subscription Reactivated - Admin", description: "Sent to admin when a customer reactivates their subscription", variables: ["customerName", "customerEmail", "subscriptionName"] },
        { emailType: "welcome_customer", name: "Welcome Email", description: "Sent to new customers after registration", variables: ["customerName", "loginUrl"] },
        { emailType: "order_placed_customer", name: "Order Placed - Customer", description: "Confirmation sent to customer when they submit a file order", variables: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine", "ecuType", "creditsUsed"] },
        { emailType: "order_completed_customer", name: "Order Completed - Customer", description: "Sent to customer when their tuning file is ready", variables: ["customerName", "orderId", "vehicleMake", "vehicleModel", "downloadUrl"] },
        { emailType: "order_completed_admin", name: "Order Completed - Admin", description: "Notification to admin when an order is marked as completed", variables: ["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel"] },
        { emailType: "credit_purchase_customer", name: "Credit Purchase - Customer", description: "Confirmation sent to customer after purchasing credits", variables: ["customerName", "credits", "amount", "invoiceNumber", "paymentMethod"] },
        { emailType: "credit_purchase_admin", name: "Credit Purchase - Admin", description: "Notification to admin when customer purchases credits", variables: ["customerName", "customerEmail", "credits", "amount", "paymentMethod"] },
        { emailType: "ticket_created_customer", name: "Ticket Created - Customer", description: "Confirmation sent to customer when they create a support ticket", variables: ["customerName", "ticketId", "ticketSubject"] },
        { emailType: "ticket_created_admin", name: "Ticket Created - Admin", description: "Notification to admin when a new support ticket is created", variables: ["customerName", "customerEmail", "ticketId", "ticketSubject", "message"] },
        { emailType: "ticket_updated_customer", name: "Ticket Reply - Customer", description: "Sent to customer when admin replies to their ticket", variables: ["customerName", "ticketId", "ticketSubject", "replyMessage"] },
        { emailType: "password_reset", name: "Password Reset", description: "Password reset email with reset link", variables: ["customerName", "resetLink", "expiryTime"] },
        { emailType: "invoice_email", name: "Invoice Email", description: "Invoice email sent with PDF attachment", variables: ["customerName", "invoiceNumber", "amount", "invoiceDate", "dueDate"] },
        { emailType: "subscription_payment_failed_customer", name: "Subscription Payment Failed", description: "Sent when subscription payment fails", variables: ["customerName", "subscriptionName", "retryDate"] },
        { emailType: "subscription_renewed_customer", name: "Subscription Renewed - Customer", description: "Sent when subscription is successfully renewed", variables: ["customerName", "subscriptionName", "creditsAdded", "nextBillingDate"] },
        { emailType: "subscription_renewed_admin", name: "Subscription Renewed - Admin", description: "Admin notification when subscription renews", variables: ["customerName", "customerEmail", "subscriptionName", "creditsAdded"] },
        { emailType: "vat_number_submitted", name: "VAT Number Updated", description: "Sent when customer updates their VAT number", variables: ["customerName", "vatNumber", "email"] },
        { emailType: "ticket_status_changed", name: "Ticket Status Changed", description: "Email sent to customer when their support ticket status is changed", variables: ["customerName", "ticketId", "ticketSubject", "newStatus"] },
        { emailType: "credits_added", name: "Credits Added by Admin", description: "Email sent to customer when admin adds credits", variables: ["customerName", "creditAmount", "newBalance", "reason"] },
        { emailType: "credits_deducted", name: "Credits Deducted by Admin", description: "Email sent to customer when admin removes credits", variables: ["customerName", "creditAmount", "newBalance", "reason"] },
        { emailType: "subscription_upgraded_customer", name: "Subscription Upgraded - Customer", description: "Email sent to customer when subscription is upgraded", variables: [] },
        { emailType: "subscription_upgraded_admin", name: "Subscription Upgraded - Admin", description: "Email sent to admin when customer upgrades subscription", variables: [] },
        { emailType: "subscription_downgraded_customer", name: "Subscription Downgraded - Customer", description: "Email sent to customer when subscription downgrade is scheduled", variables: [] },
        { emailType: "subscription_downgraded_admin", name: "Subscription Downgraded - Admin", description: "Email sent to admin when customer schedules subscription downgrade", variables: [] },
        { emailType: "iframe_purchase_customer", name: "iFrame Purchase - Customer", description: "Confirmation sent to customer after purchasing iFrame subscription with invoice attached", variables: ["customerName", "amount", "invoiceNumber"] },
        { emailType: "iframe_purchase_admin", name: "iFrame Purchase - Admin", description: "Notification to admin when customer purchases iFrame subscription", variables: ["customerName", "customerEmail", "amount", "invoiceNumber"] },
        { emailType: "evc_credit_purchase_customer", name: "EVC Credit Purchase - Customer", description: "Email sent to customer after successful EVC credit purchase", variables: ["customerName", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"] },
        { emailType: "evc_credit_purchase_admin", name: "EVC Credit Purchase - Admin", description: "Email sent to admin when customer purchases EVC credits", variables: ["customerName", "customerEmail", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"] },
      ];

      const results = { created: 0, skipped: 0, errors: [] as string[] };

      for (const seed of templateSeeds) {
        try {
          const existing = await storage.getEmailTemplateByType(seed.emailType as any);
          if (existing) {
            results.skipped++;
            continue;
          }

          await storage.createEmailTemplate({
            emailType: seed.emailType as any,
            name: seed.name,
            description: seed.description,
            variables: seed.variables,
            defaultLanguage: "en",
            isActive: true,
            translations: [{
              language: "en",
              subject: `${seed.name} - HP Chiptuningfiles`,
              htmlContent: `<h2>${seed.name}</h2><p>This is a placeholder email template. Please customize the content in the admin panel.</p>`,
            }],
          });
          results.created++;
        } catch (err: any) {
          results.errors.push(`${seed.emailType}: ${err.message}`);
        }
      }

      res.json({
        message: `Email templates seeded: ${results.created} created, ${results.skipped} skipped`,
        ...results,
      });
    } catch (error: any) {
      console.error("Error seeding email templates:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to seed EVC email templates with full translations
  app.post("/api/admin/seed-evc-email-templates", isAdmin, async (req, res) => {
    try {
      const results = { created: 0, skipped: 0, translationsAdded: 0, errors: [] as string[] };

      // EVC Credit Purchase - Customer template
      const evcCustomerTranslations = [
        { language: "en", subject: "Your EVC Credits Have Been Added - Invoice {{invoiceNumber}}", htmlContent: `<h2>EVC Credits Purchase Confirmation</h2><p>Dear {{customerName}},</p><p>Thank you for your purchase! Your EVC credits have been successfully added to your account.</p><h3>Purchase Details:</h3><ul><li><strong>Credits Added:</strong> {{credits}} EVC Credits</li><li><strong>EVC Account:</strong> {{evcCustomerNumber}}</li><li><strong>Amount Paid:</strong> €{{amount}}</li><li><strong>Invoice Number:</strong> {{invoiceNumber}}</li><li><strong>Payment Method:</strong> {{paymentMethod}}</li></ul><p>Your invoice is attached to this email.</p><p>You can start using your EVC credits immediately through your EVC chiptuning tool.</p><p>If you have any questions, please don't hesitate to contact us.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>` },
        { language: "de", subject: "Ihre EVC Credits wurden hinzugefügt - Rechnung {{invoiceNumber}}", htmlContent: `<h2>EVC Credits Kaufbestätigung</h2><p>Sehr geehrte/r {{customerName}},</p><p>Vielen Dank für Ihren Einkauf! Ihre EVC Credits wurden erfolgreich Ihrem Konto hinzugefügt.</p><h3>Kaufdetails:</h3><ul><li><strong>Credits hinzugefügt:</strong> {{credits}} EVC Credits</li><li><strong>EVC-Konto:</strong> {{evcCustomerNumber}}</li><li><strong>Bezahlter Betrag:</strong> €{{amount}}</li><li><strong>Rechnungsnummer:</strong> {{invoiceNumber}}</li><li><strong>Zahlungsmethode:</strong> {{paymentMethod}}</li></ul><p>Ihre Rechnung ist dieser E-Mail beigefügt.</p><p>Sie können Ihre EVC Credits sofort über Ihr EVC Chiptuning-Tool nutzen.</p><p>Bei Fragen stehen wir Ihnen gerne zur Verfügung.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>` },
        { language: "nl", subject: "Je EVC Credits zijn toegevoegd - Factuur {{invoiceNumber}}", htmlContent: `<h2>EVC Credits Aankoopbevestiging</h2><p>Beste {{customerName}},</p><p>Bedankt voor je aankoop! Je EVC credits zijn succesvol aan je account toegevoegd.</p><h3>Aankoopgegevens:</h3><ul><li><strong>Credits toegevoegd:</strong> {{credits}} EVC Credits</li><li><strong>EVC-account:</strong> {{evcCustomerNumber}}</li><li><strong>Betaald bedrag:</strong> €{{amount}}</li><li><strong>Factuurnummer:</strong> {{invoiceNumber}}</li><li><strong>Betaalmethode:</strong> {{paymentMethod}}</li></ul><p>Je factuur is bijgevoegd bij deze e-mail.</p><p>Je kunt je EVC credits direct gebruiken via je EVC chiptuning tool.</p><p>Heb je vragen? Neem gerust contact met ons op.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>` },
        { language: "fr", subject: "Vos crédits EVC ont été ajoutés - Facture {{invoiceNumber}}", htmlContent: `<h2>Confirmation d'achat de crédits EVC</h2><p>Cher/Chère {{customerName}},</p><p>Merci pour votre achat ! Vos crédits EVC ont été ajoutés avec succès à votre compte.</p><h3>Détails de l'achat :</h3><ul><li><strong>Crédits ajoutés :</strong> {{credits}} Crédits EVC</li><li><strong>Compte EVC :</strong> {{evcCustomerNumber}}</li><li><strong>Montant payé :</strong> €{{amount}}</li><li><strong>Numéro de facture :</strong> {{invoiceNumber}}</li><li><strong>Méthode de paiement :</strong> {{paymentMethod}}</li></ul><p>Votre facture est jointe à cet e-mail.</p><p>Vous pouvez utiliser vos crédits EVC immédiatement via votre outil EVC chiptuning.</p><p>Si vous avez des questions, n'hésitez pas à nous contacter.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>` },
        { language: "tr", subject: "EVC Kredileriniz Eklendi - Fatura {{invoiceNumber}}", htmlContent: `<h2>EVC Kredi Satın Alma Onayı</h2><p>Sayın {{customerName}},</p><p>Satın alımınız için teşekkür ederiz! EVC kredileriniz hesabınıza başarıyla eklendi.</p><h3>Satın Alma Detayları:</h3><ul><li><strong>Eklenen Krediler:</strong> {{credits}} EVC Kredisi</li><li><strong>EVC Hesabı:</strong> {{evcCustomerNumber}}</li><li><strong>Ödenen Tutar:</strong> €{{amount}}</li><li><strong>Fatura Numarası:</strong> {{invoiceNumber}}</li><li><strong>Ödeme Yöntemi:</strong> {{paymentMethod}}</li></ul><p>Faturanız bu e-postaya eklenmiştir.</p><p>EVC kredilerinizi EVC chiptuning aracınız üzerinden hemen kullanmaya başlayabilirsiniz.</p><p>Sorularınız varsa bizimle iletişime geçmekten çekinmeyin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>` },
        { language: "hr", subject: "Vaši EVC Krediti su Dodani - Račun {{invoiceNumber}}", htmlContent: `<h2>Potvrda Kupnje EVC Kredita</h2><p>Poštovani {{customerName}},</p><p>Hvala vam na kupnji! Vaši EVC krediti uspješno su dodani na vaš račun.</p><h3>Detalji Kupnje:</h3><ul><li><strong>Dodani krediti:</strong> {{credits}} EVC Kredita</li><li><strong>EVC Račun:</strong> {{evcCustomerNumber}}</li><li><strong>Plaćeni iznos:</strong> €{{amount}}</li><li><strong>Broj računa:</strong> {{invoiceNumber}}</li><li><strong>Način plaćanja:</strong> {{paymentMethod}}</li></ul><p>Vaš račun je priložen ovom e-mailu.</p><p>Možete odmah početi koristiti svoje EVC kredite putem vašeg EVC chiptuning alata.</p><p>Ako imate pitanja, slobodno nas kontaktirajte.</p><p>Srdačan pozdrav,<br>HP Chiptuningfiles Tim</p>` },
        { language: "sr", subject: "Ваши EVC Кредити су Додати - Рачун {{invoiceNumber}}", htmlContent: `<h2>Потврда Куповине EVC Кредита</h2><p>Поштовани {{customerName}},</p><p>Хвала вам на куповини! Ваши EVC кредити успешно су додати на ваш рачун.</p><h3>Детаљи Куповине:</h3><ul><li><strong>Додати кредити:</strong> {{credits}} EVC Кредита</li><li><strong>EVC Рачун:</strong> {{evcCustomerNumber}}</li><li><strong>Плаћени износ:</strong> €{{amount}}</li><li><strong>Број рачуна:</strong> {{invoiceNumber}}</li><li><strong>Начин плаћања:</strong> {{paymentMethod}}</li></ul><p>Ваш рачун је приложен овом е-маилу.</p><p>Можете одмах почети да користите своје EVC кредите путем вашег EVC chiptuning алата.</p><p>Ако имате питања, слободно нас контактирајте.</p><p>Срдачан поздрав,<br>HP Chiptuningfiles Тим</p>` },
      ];

      // EVC Credit Purchase - Admin template
      const evcAdminTranslations = [
        { language: "en", subject: "New EVC Credit Purchase - {{customerName}}", htmlContent: `<h2>New EVC Credit Purchase</h2><p>A customer has purchased EVC credits.</p><h3>Customer Details:</h3><ul><li><strong>Customer:</strong> {{customerName}}</li><li><strong>Email:</strong> {{customerEmail}}</li></ul><h3>Purchase Details:</h3><ul><li><strong>Credits Purchased:</strong> {{credits}} EVC Credits</li><li><strong>EVC Account:</strong> {{evcCustomerNumber}}</li><li><strong>Amount:</strong> €{{amount}}</li><li><strong>Invoice Number:</strong> {{invoiceNumber}}</li><li><strong>Payment Method:</strong> {{paymentMethod}}</li></ul><p>The credits have been automatically delivered to the customer's EVC account.</p>` },
        { language: "de", subject: "Neuer EVC Credit Kauf - {{customerName}}", htmlContent: `<h2>Neuer EVC Credit Kauf</h2><p>Ein Kunde hat EVC Credits gekauft.</p><h3>Kundendetails:</h3><ul><li><strong>Kunde:</strong> {{customerName}}</li><li><strong>E-Mail:</strong> {{customerEmail}}</li></ul><h3>Kaufdetails:</h3><ul><li><strong>Gekaufte Credits:</strong> {{credits}} EVC Credits</li><li><strong>EVC-Konto:</strong> {{evcCustomerNumber}}</li><li><strong>Betrag:</strong> €{{amount}}</li><li><strong>Rechnungsnummer:</strong> {{invoiceNumber}}</li><li><strong>Zahlungsmethode:</strong> {{paymentMethod}}</li></ul><p>Die Credits wurden automatisch dem EVC-Konto des Kunden gutgeschrieben.</p>` },
        { language: "nl", subject: "Nieuwe EVC Credit Aankoop - {{customerName}}", htmlContent: `<h2>Nieuwe EVC Credit Aankoop</h2><p>Een klant heeft EVC credits gekocht.</p><h3>Klantgegevens:</h3><ul><li><strong>Klant:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Aankoopgegevens:</h3><ul><li><strong>Gekochte credits:</strong> {{credits}} EVC Credits</li><li><strong>EVC-account:</strong> {{evcCustomerNumber}}</li><li><strong>Bedrag:</strong> €{{amount}}</li><li><strong>Factuurnummer:</strong> {{invoiceNumber}}</li><li><strong>Betaalmethode:</strong> {{paymentMethod}}</li></ul><p>De credits zijn automatisch geleverd aan het EVC-account van de klant.</p>` },
        { language: "fr", subject: "Nouvel Achat de Crédits EVC - {{customerName}}", htmlContent: `<h2>Nouvel Achat de Crédits EVC</h2><p>Un client a acheté des crédits EVC.</p><h3>Détails du Client :</h3><ul><li><strong>Client :</strong> {{customerName}}</li><li><strong>E-mail :</strong> {{customerEmail}}</li></ul><h3>Détails de l'Achat :</h3><ul><li><strong>Crédits achetés :</strong> {{credits}} Crédits EVC</li><li><strong>Compte EVC :</strong> {{evcCustomerNumber}}</li><li><strong>Montant :</strong> €{{amount}}</li><li><strong>Numéro de facture :</strong> {{invoiceNumber}}</li><li><strong>Méthode de paiement :</strong> {{paymentMethod}}</li></ul><p>Les crédits ont été automatiquement livrés sur le compte EVC du client.</p>` },
        { language: "tr", subject: "Yeni EVC Kredi Satın Alımı - {{customerName}}", htmlContent: `<h2>Yeni EVC Kredi Satın Alımı</h2><p>Bir müşteri EVC kredisi satın aldı.</p><h3>Müşteri Bilgileri:</h3><ul><li><strong>Müşteri:</strong> {{customerName}}</li><li><strong>E-posta:</strong> {{customerEmail}}</li></ul><h3>Satın Alma Detayları:</h3><ul><li><strong>Satın Alınan Krediler:</strong> {{credits}} EVC Kredisi</li><li><strong>EVC Hesabı:</strong> {{evcCustomerNumber}}</li><li><strong>Tutar:</strong> €{{amount}}</li><li><strong>Fatura Numarası:</strong> {{invoiceNumber}}</li><li><strong>Ödeme Yöntemi:</strong> {{paymentMethod}}</li></ul><p>Krediler otomatik olarak müşterinin EVC hesabına teslim edilmiştir.</p>` },
        { language: "hr", subject: "Nova Kupnja EVC Kredita - {{customerName}}", htmlContent: `<h2>Nova Kupnja EVC Kredita</h2><p>Kupac je kupio EVC kredite.</p><h3>Podaci o Kupcu:</h3><ul><li><strong>Kupac:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Detalji Kupnje:</h3><ul><li><strong>Kupljeni krediti:</strong> {{credits}} EVC Kredita</li><li><strong>EVC Račun:</strong> {{evcCustomerNumber}}</li><li><strong>Iznos:</strong> €{{amount}}</li><li><strong>Broj računa:</strong> {{invoiceNumber}}</li><li><strong>Način plaćanja:</strong> {{paymentMethod}}</li></ul><p>Krediti su automatski isporučeni na EVC račun kupca.</p>` },
        { language: "sr", subject: "Нова Куповина EVC Кредита - {{customerName}}", htmlContent: `<h2>Нова Куповина EVC Кредита</h2><p>Купац је купио EVC кредите.</p><h3>Подаци о Купцу:</h3><ul><li><strong>Купац:</strong> {{customerName}}</li><li><strong>Е-маил:</strong> {{customerEmail}}</li></ul><h3>Детаљи Куповине:</h3><ul><li><strong>Купљени кредити:</strong> {{credits}} EVC Кредита</li><li><strong>EVC Рачун:</strong> {{evcCustomerNumber}}</li><li><strong>Износ:</strong> €{{amount}}</li><li><strong>Број рачуна:</strong> {{invoiceNumber}}</li><li><strong>Начин плаћања:</strong> {{paymentMethod}}</li></ul><p>Кредити су аутоматски испоручени на EVC рачун купца.</p>` },
      ];

      // Create or update EVC Customer template
      try {
        const existingCustomer = await storage.getEmailTemplateByType("evc_credit_purchase_customer");
        if (existingCustomer) {
          // Update existing template with all translations
          await storage.updateEmailTemplate(existingCustomer.id, {}, evcCustomerTranslations);
          results.translationsAdded += evcCustomerTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "evc_credit_purchase_customer",
            name: "EVC Credit Purchase - Customer",
            description: "Email sent to customer after successful EVC credit purchase",
            variables: ["customerName", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"],
            defaultLanguage: "en",
            isActive: true,
          }, evcCustomerTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`evc_credit_purchase_customer: ${err.message}`);
      }

      // Create or update EVC Admin template
      try {
        const existingAdmin = await storage.getEmailTemplateByType("evc_credit_purchase_admin");
        if (existingAdmin) {
          // Update existing template with all translations
          await storage.updateEmailTemplate(existingAdmin.id, {}, evcAdminTranslations);
          results.translationsAdded += evcAdminTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "evc_credit_purchase_admin",
            name: "EVC Credit Purchase - Admin",
            description: "Email sent to admin when customer purchases EVC credits",
            variables: ["customerName", "customerEmail", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"],
            defaultLanguage: "en",
            isActive: true,
          }, evcAdminTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`evc_credit_purchase_admin: ${err.message}`);
      }

      res.json({
        message: `EVC email templates seeded: ${results.created} created, ${results.skipped} already exist, ${results.translationsAdded} translations added`,
        ...results,
      });
    } catch (error: any) {
      console.error("Error seeding EVC email templates:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to seed credit change email templates with full translations
  app.post("/api/admin/seed-credit-email-templates", isAdmin, async (req, res) => {
    try {
      const results = { created: 0, skipped: 0, translationsAdded: 0, errors: [] as string[] };

      // Credits Added - Customer template
      const creditsAddedCustomerTranslations = [
        { language: "en", subject: "Credits Added to Your Account", htmlContent: `<h2>Credits Added to Your Account</h2><p>Dear {{customerName}},</p><p>Good news! Credits have been added to your HP Chiptuningfiles account by our administrator.</p><h3>Details:</h3><ul><li><strong>Credits Added:</strong> {{creditAmount}}</li><li><strong>New Balance:</strong> {{newBalance}} credits</li><li><strong>Reason:</strong> {{reason}}</li></ul><p>You can use these credits for your tuning file orders.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>` },
        { language: "de", subject: "Credits zu Ihrem Konto hinzugefügt", htmlContent: `<h2>Credits zu Ihrem Konto hinzugefügt</h2><p>Sehr geehrte/r {{customerName}},</p><p>Gute Nachrichten! Credits wurden Ihrem HP Chiptuningfiles-Konto von unserem Administrator hinzugefügt.</p><h3>Details:</h3><ul><li><strong>Hinzugefügte Credits:</strong> {{creditAmount}}</li><li><strong>Neuer Kontostand:</strong> {{newBalance}} Credits</li><li><strong>Grund:</strong> {{reason}}</li></ul><p>Sie können diese Credits für Ihre Tuning-Datei-Bestellungen verwenden.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>` },
        { language: "nl", subject: "Credits toegevoegd aan je account", htmlContent: `<h2>Credits toegevoegd aan je account</h2><p>Beste {{customerName}},</p><p>Goed nieuws! Credits zijn door onze beheerder aan je HP Chiptuningfiles account toegevoegd.</p><h3>Details:</h3><ul><li><strong>Toegevoegde credits:</strong> {{creditAmount}}</li><li><strong>Nieuw saldo:</strong> {{newBalance}} credits</li><li><strong>Reden:</strong> {{reason}}</li></ul><p>Je kunt deze credits gebruiken voor je tuning bestand bestellingen.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>` },
        { language: "fr", subject: "Crédits ajoutés à votre compte", htmlContent: `<h2>Crédits ajoutés à votre compte</h2><p>Cher/Chère {{customerName}},</p><p>Bonne nouvelle ! Des crédits ont été ajoutés à votre compte HP Chiptuningfiles par notre administrateur.</p><h3>Détails :</h3><ul><li><strong>Crédits ajoutés :</strong> {{creditAmount}}</li><li><strong>Nouveau solde :</strong> {{newBalance}} crédits</li><li><strong>Raison :</strong> {{reason}}</li></ul><p>Vous pouvez utiliser ces crédits pour vos commandes de fichiers de tuning.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>` },
        { language: "tr", subject: "Hesabınıza Kredi Eklendi", htmlContent: `<h2>Hesabınıza Kredi Eklendi</h2><p>Sayın {{customerName}},</p><p>İyi haberler! Yöneticimiz tarafından HP Chiptuningfiles hesabınıza kredi eklendi.</p><h3>Detaylar:</h3><ul><li><strong>Eklenen Kredi:</strong> {{creditAmount}}</li><li><strong>Yeni Bakiye:</strong> {{newBalance}} kredi</li><li><strong>Neden:</strong> {{reason}}</li></ul><p>Bu kredileri tuning dosyası siparişleriniz için kullanabilirsiniz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>` },
        { language: "hr", subject: "Krediti dodani na vaš račun", htmlContent: `<h2>Krediti dodani na vaš račun</h2><p>Poštovani {{customerName}},</p><p>Dobre vijesti! Krediti su dodani na vaš HP Chiptuningfiles račun od strane našeg administratora.</p><h3>Detalji:</h3><ul><li><strong>Dodani krediti:</strong> {{creditAmount}}</li><li><strong>Novi saldo:</strong> {{newBalance}} kredita</li><li><strong>Razlog:</strong> {{reason}}</li></ul><p>Možete koristiti ove kredite za svoje narudžbe tuning datoteka.</p><p>Srdačan pozdrav,<br>HP Chiptuningfiles Tim</p>` },
        { language: "sr", subject: "Кредити додати на ваш рачун", htmlContent: `<h2>Кредити додати на ваш рачун</h2><p>Поштовани {{customerName}},</p><p>Добре вести! Кредити су додати на ваш HP Chiptuningfiles рачун од стране нашег администратора.</p><h3>Детаљи:</h3><ul><li><strong>Додати кредити:</strong> {{creditAmount}}</li><li><strong>Нови салдо:</strong> {{newBalance}} кредита</li><li><strong>Разлог:</strong> {{reason}}</li></ul><p>Можете користити ове кредите за своје наруџбе tuning датотека.</p><p>Срдачан поздрав,<br>HP Chiptuningfiles Тим</p>` },
      ];

      // Credits Added - Admin template
      const creditsAddedAdminTranslations = [
        { language: "en", subject: "Credits Added to Customer Account - {{customerName}}", htmlContent: `<h2>Credits Added to Customer Account</h2><p>An administrator has added credits to a customer account.</p><h3>Customer Details:</h3><ul><li><strong>Customer:</strong> {{customerName}}</li><li><strong>Email:</strong> {{customerEmail}}</li></ul><h3>Credit Details:</h3><ul><li><strong>Credits Added:</strong> {{creditAmount}}</li><li><strong>New Balance:</strong> {{newBalance}} credits</li><li><strong>Reason:</strong> {{reason}}</li><li><strong>Admin:</strong> {{adminName}}</li></ul>` },
        { language: "de", subject: "Credits zum Kundenkonto hinzugefügt - {{customerName}}", htmlContent: `<h2>Credits zum Kundenkonto hinzugefügt</h2><p>Ein Administrator hat Credits zu einem Kundenkonto hinzugefügt.</p><h3>Kundendetails:</h3><ul><li><strong>Kunde:</strong> {{customerName}}</li><li><strong>E-Mail:</strong> {{customerEmail}}</li></ul><h3>Credit-Details:</h3><ul><li><strong>Hinzugefügte Credits:</strong> {{creditAmount}}</li><li><strong>Neuer Kontostand:</strong> {{newBalance}} Credits</li><li><strong>Grund:</strong> {{reason}}</li><li><strong>Administrator:</strong> {{adminName}}</li></ul>` },
        { language: "nl", subject: "Credits toegevoegd aan klantaccount - {{customerName}}", htmlContent: `<h2>Credits toegevoegd aan klantaccount</h2><p>Een beheerder heeft credits toegevoegd aan een klantaccount.</p><h3>Klantgegevens:</h3><ul><li><strong>Klant:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Credit details:</h3><ul><li><strong>Toegevoegde credits:</strong> {{creditAmount}}</li><li><strong>Nieuw saldo:</strong> {{newBalance}} credits</li><li><strong>Reden:</strong> {{reason}}</li><li><strong>Beheerder:</strong> {{adminName}}</li></ul>` },
        { language: "fr", subject: "Crédits ajoutés au compte client - {{customerName}}", htmlContent: `<h2>Crédits ajoutés au compte client</h2><p>Un administrateur a ajouté des crédits à un compte client.</p><h3>Détails du client :</h3><ul><li><strong>Client :</strong> {{customerName}}</li><li><strong>E-mail :</strong> {{customerEmail}}</li></ul><h3>Détails des crédits :</h3><ul><li><strong>Crédits ajoutés :</strong> {{creditAmount}}</li><li><strong>Nouveau solde :</strong> {{newBalance}} crédits</li><li><strong>Raison :</strong> {{reason}}</li><li><strong>Administrateur :</strong> {{adminName}}</li></ul>` },
        { language: "tr", subject: "Müşteri Hesabına Kredi Eklendi - {{customerName}}", htmlContent: `<h2>Müşteri Hesabına Kredi Eklendi</h2><p>Bir yönetici müşteri hesabına kredi ekledi.</p><h3>Müşteri Detayları:</h3><ul><li><strong>Müşteri:</strong> {{customerName}}</li><li><strong>E-posta:</strong> {{customerEmail}}</li></ul><h3>Kredi Detayları:</h3><ul><li><strong>Eklenen Krediler:</strong> {{creditAmount}}</li><li><strong>Yeni Bakiye:</strong> {{newBalance}} kredi</li><li><strong>Neden:</strong> {{reason}}</li><li><strong>Yönetici:</strong> {{adminName}}</li></ul>` },
        { language: "hr", subject: "Krediti dodani na račun kupca - {{customerName}}", htmlContent: `<h2>Krediti dodani na račun kupca</h2><p>Administrator je dodao kredite na račun kupca.</p><h3>Podaci o kupcu:</h3><ul><li><strong>Kupac:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Detalji kredita:</h3><ul><li><strong>Dodani krediti:</strong> {{creditAmount}}</li><li><strong>Novi saldo:</strong> {{newBalance}} kredita</li><li><strong>Razlog:</strong> {{reason}}</li><li><strong>Administrator:</strong> {{adminName}}</li></ul>` },
        { language: "sr", subject: "Кредити додати на рачун купца - {{customerName}}", htmlContent: `<h2>Кредити додати на рачун купца</h2><p>Администратор је додао кредите на рачун купца.</p><h3>Подаци о купцу:</h3><ul><li><strong>Купац:</strong> {{customerName}}</li><li><strong>Е-маил:</strong> {{customerEmail}}</li></ul><h3>Детаљи кредита:</h3><ul><li><strong>Додати кредити:</strong> {{creditAmount}}</li><li><strong>Нови салдо:</strong> {{newBalance}} кредита</li><li><strong>Разлог:</strong> {{reason}}</li><li><strong>Администратор:</strong> {{adminName}}</li></ul>` },
      ];

      // Credits Deducted - Customer template
      const creditsDeductedCustomerTranslations = [
        { language: "en", subject: "Credits Deducted from Your Account", htmlContent: `<h2>Credits Deducted from Your Account</h2><p>Dear {{customerName}},</p><p>Credits have been deducted from your HP Chiptuningfiles account by our administrator.</p><h3>Details:</h3><ul><li><strong>Credits Deducted:</strong> {{creditAmount}}</li><li><strong>New Balance:</strong> {{newBalance}} credits</li><li><strong>Reason:</strong> {{reason}}</li></ul><p>If you have any questions about this adjustment, please contact our support team.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>` },
        { language: "de", subject: "Credits von Ihrem Konto abgezogen", htmlContent: `<h2>Credits von Ihrem Konto abgezogen</h2><p>Sehr geehrte/r {{customerName}},</p><p>Credits wurden von Ihrem HP Chiptuningfiles-Konto durch unseren Administrator abgezogen.</p><h3>Details:</h3><ul><li><strong>Abgezogene Credits:</strong> {{creditAmount}}</li><li><strong>Neuer Kontostand:</strong> {{newBalance}} Credits</li><li><strong>Grund:</strong> {{reason}}</li></ul><p>Bei Fragen zu dieser Anpassung kontaktieren Sie bitte unser Support-Team.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>` },
        { language: "nl", subject: "Credits afgeschreven van je account", htmlContent: `<h2>Credits afgeschreven van je account</h2><p>Beste {{customerName}},</p><p>Credits zijn door onze beheerder van je HP Chiptuningfiles account afgeschreven.</p><h3>Details:</h3><ul><li><strong>Afgeschreven credits:</strong> {{creditAmount}}</li><li><strong>Nieuw saldo:</strong> {{newBalance}} credits</li><li><strong>Reden:</strong> {{reason}}</li></ul><p>Als je vragen hebt over deze aanpassing, neem dan contact op met ons support team.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>` },
        { language: "fr", subject: "Crédits déduits de votre compte", htmlContent: `<h2>Crédits déduits de votre compte</h2><p>Cher/Chère {{customerName}},</p><p>Des crédits ont été déduits de votre compte HP Chiptuningfiles par notre administrateur.</p><h3>Détails :</h3><ul><li><strong>Crédits déduits :</strong> {{creditAmount}}</li><li><strong>Nouveau solde :</strong> {{newBalance}} crédits</li><li><strong>Raison :</strong> {{reason}}</li></ul><p>Si vous avez des questions concernant cet ajustement, veuillez contacter notre équipe de support.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>` },
        { language: "tr", subject: "Hesabınızdan Kredi Düşüldü", htmlContent: `<h2>Hesabınızdan Kredi Düşüldü</h2><p>Sayın {{customerName}},</p><p>Yöneticimiz tarafından HP Chiptuningfiles hesabınızdan kredi düşüldü.</p><h3>Detaylar:</h3><ul><li><strong>Düşülen Kredi:</strong> {{creditAmount}}</li><li><strong>Yeni Bakiye:</strong> {{newBalance}} kredi</li><li><strong>Neden:</strong> {{reason}}</li></ul><p>Bu ayarlama hakkında sorularınız varsa, destek ekibimizle iletişime geçin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>` },
        { language: "hr", subject: "Krediti oduzeti s vašeg računa", htmlContent: `<h2>Krediti oduzeti s vašeg računa</h2><p>Poštovani {{customerName}},</p><p>Krediti su oduzeti s vašeg HP Chiptuningfiles računa od strane našeg administratora.</p><h3>Detalji:</h3><ul><li><strong>Oduzeti krediti:</strong> {{creditAmount}}</li><li><strong>Novi saldo:</strong> {{newBalance}} kredita</li><li><strong>Razlog:</strong> {{reason}}</li></ul><p>Ako imate pitanja o ovoj prilagodbi, kontaktirajte naš tim za podršku.</p><p>Srdačan pozdrav,<br>HP Chiptuningfiles Tim</p>` },
        { language: "sr", subject: "Кредити одузети са вашег рачуна", htmlContent: `<h2>Кредити одузети са вашег рачуна</h2><p>Поштовани {{customerName}},</p><p>Кредити су одузети са вашег HP Chiptuningfiles рачуна од стране нашег администратора.</p><h3>Детаљи:</h3><ul><li><strong>Одузети кредити:</strong> {{creditAmount}}</li><li><strong>Нови салдо:</strong> {{newBalance}} кредита</li><li><strong>Разлог:</strong> {{reason}}</li></ul><p>Ако имате питања о овој прилагодби, контактирајте наш тим за подршку.</p><p>Срдачан поздрав,<br>HP Chiptuningfiles Тим</p>` },
      ];

      // Credits Deducted - Admin template
      const creditsDeductedAdminTranslations = [
        { language: "en", subject: "Credits Deducted from Customer Account - {{customerName}}", htmlContent: `<h2>Credits Deducted from Customer Account</h2><p>An administrator has deducted credits from a customer account.</p><h3>Customer Details:</h3><ul><li><strong>Customer:</strong> {{customerName}}</li><li><strong>Email:</strong> {{customerEmail}}</li></ul><h3>Credit Details:</h3><ul><li><strong>Credits Deducted:</strong> {{creditAmount}}</li><li><strong>New Balance:</strong> {{newBalance}} credits</li><li><strong>Reason:</strong> {{reason}}</li><li><strong>Admin:</strong> {{adminName}}</li></ul>` },
        { language: "de", subject: "Credits vom Kundenkonto abgezogen - {{customerName}}", htmlContent: `<h2>Credits vom Kundenkonto abgezogen</h2><p>Ein Administrator hat Credits von einem Kundenkonto abgezogen.</p><h3>Kundendetails:</h3><ul><li><strong>Kunde:</strong> {{customerName}}</li><li><strong>E-Mail:</strong> {{customerEmail}}</li></ul><h3>Credit-Details:</h3><ul><li><strong>Abgezogene Credits:</strong> {{creditAmount}}</li><li><strong>Neuer Kontostand:</strong> {{newBalance}} Credits</li><li><strong>Grund:</strong> {{reason}}</li><li><strong>Administrator:</strong> {{adminName}}</li></ul>` },
        { language: "nl", subject: "Credits afgeschreven van klantaccount - {{customerName}}", htmlContent: `<h2>Credits afgeschreven van klantaccount</h2><p>Een beheerder heeft credits afgeschreven van een klantaccount.</p><h3>Klantgegevens:</h3><ul><li><strong>Klant:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Credit details:</h3><ul><li><strong>Afgeschreven credits:</strong> {{creditAmount}}</li><li><strong>Nieuw saldo:</strong> {{newBalance}} credits</li><li><strong>Reden:</strong> {{reason}}</li><li><strong>Beheerder:</strong> {{adminName}}</li></ul>` },
        { language: "fr", subject: "Crédits déduits du compte client - {{customerName}}", htmlContent: `<h2>Crédits déduits du compte client</h2><p>Un administrateur a déduit des crédits d'un compte client.</p><h3>Détails du client :</h3><ul><li><strong>Client :</strong> {{customerName}}</li><li><strong>E-mail :</strong> {{customerEmail}}</li></ul><h3>Détails des crédits :</h3><ul><li><strong>Crédits déduits :</strong> {{creditAmount}}</li><li><strong>Nouveau solde :</strong> {{newBalance}} crédits</li><li><strong>Raison :</strong> {{reason}}</li><li><strong>Administrateur :</strong> {{adminName}}</li></ul>` },
        { language: "tr", subject: "Müşteri Hesabından Kredi Düşüldü - {{customerName}}", htmlContent: `<h2>Müşteri Hesabından Kredi Düşüldü</h2><p>Bir yönetici müşteri hesabından kredi düştü.</p><h3>Müşteri Detayları:</h3><ul><li><strong>Müşteri:</strong> {{customerName}}</li><li><strong>E-posta:</strong> {{customerEmail}}</li></ul><h3>Kredi Detayları:</h3><ul><li><strong>Düşülen Krediler:</strong> {{creditAmount}}</li><li><strong>Yeni Bakiye:</strong> {{newBalance}} kredi</li><li><strong>Neden:</strong> {{reason}}</li><li><strong>Yönetici:</strong> {{adminName}}</li></ul>` },
        { language: "hr", subject: "Krediti oduzeti s računa kupca - {{customerName}}", htmlContent: `<h2>Krediti oduzeti s računa kupca</h2><p>Administrator je oduzeo kredite s računa kupca.</p><h3>Podaci o kupcu:</h3><ul><li><strong>Kupac:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li></ul><h3>Detalji kredita:</h3><ul><li><strong>Oduzeti krediti:</strong> {{creditAmount}}</li><li><strong>Novi saldo:</strong> {{newBalance}} kredita</li><li><strong>Razlog:</strong> {{reason}}</li><li><strong>Administrator:</strong> {{adminName}}</li></ul>` },
        { language: "sr", subject: "Кредити одузети са рачуна купца - {{customerName}}", htmlContent: `<h2>Кредити одузети са рачуна купца</h2><p>Администратор је одузео кредите са рачуна купца.</p><h3>Подаци о купцу:</h3><ul><li><strong>Купац:</strong> {{customerName}}</li><li><strong>Е-маил:</strong> {{customerEmail}}</li></ul><h3>Детаљи кредита:</h3><ul><li><strong>Одузети кредити:</strong> {{creditAmount}}</li><li><strong>Нови салдо:</strong> {{newBalance}} кредита</li><li><strong>Разлог:</strong> {{reason}}</li><li><strong>Администратор:</strong> {{adminName}}</li></ul>` },
      ];

      // Create or update credits_added template
      try {
        const existing = await storage.getEmailTemplateByType("credits_added");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, creditsAddedCustomerTranslations);
          results.translationsAdded += creditsAddedCustomerTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "credits_added" as any,
            name: "Credits Added by Admin",
            description: "Email sent to customer when admin adds credits",
            variables: ["customerName", "creditAmount", "newBalance", "reason"],
            defaultLanguage: "en",
            isActive: true,
          }, creditsAddedCustomerTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`credits_added: ${err.message}`);
      }

      // Create or update credits_added_admin template
      try {
        const existing = await storage.getEmailTemplateByType("credits_added_admin");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, creditsAddedAdminTranslations);
          results.translationsAdded += creditsAddedAdminTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "credits_added_admin" as any,
            name: "Credits Added - Admin Notification",
            description: "Email sent to admin when credits are added to customer",
            variables: ["customerName", "customerEmail", "creditAmount", "newBalance", "reason", "adminName"],
            defaultLanguage: "en",
            isActive: true,
          }, creditsAddedAdminTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`credits_added_admin: ${err.message}`);
      }

      // Create or update credits_deducted template
      try {
        const existing = await storage.getEmailTemplateByType("credits_deducted");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, creditsDeductedCustomerTranslations);
          results.translationsAdded += creditsDeductedCustomerTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "credits_deducted" as any,
            name: "Credits Deducted by Admin",
            description: "Email sent to customer when admin removes credits",
            variables: ["customerName", "creditAmount", "newBalance", "reason"],
            defaultLanguage: "en",
            isActive: true,
          }, creditsDeductedCustomerTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`credits_deducted: ${err.message}`);
      }

      // Create or update credits_deducted_admin template
      try {
        const existing = await storage.getEmailTemplateByType("credits_deducted_admin");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, creditsDeductedAdminTranslations);
          results.translationsAdded += creditsDeductedAdminTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "credits_deducted_admin" as any,
            name: "Credits Deducted - Admin Notification",
            description: "Email sent to admin when credits are deducted from customer",
            variables: ["customerName", "customerEmail", "creditAmount", "newBalance", "reason", "adminName"],
            defaultLanguage: "en",
            isActive: true,
          }, creditsDeductedAdminTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`credits_deducted_admin: ${err.message}`);
      }

      res.json({
        message: `Credit email templates seeded: ${results.created} created, ${results.skipped} already exist, ${results.translationsAdded} translations added`,
        ...results,
      });
    } catch (error: any) {
      console.error("Error seeding credit email templates:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to seed migration email templates with full translations
  app.post("/api/admin/seed-migration-email-templates", isAdmin, async (req, res) => {
    try {
      const results = { created: 0, skipped: 0, translationsAdded: 0, errors: [] as string[] };

      // Migration Completed - Customer template
      const migrationCustomerTranslations = [
        { language: "en", subject: "Welcome to HP Chiptuningfiles - Your Account is Ready", htmlContent: `<h2>Welcome to HP Chiptuningfiles!</h2><p>Dear {{customerName}},</p><p>Your account has been successfully migrated to our new platform. You can now access all our chiptuning file services.</p><h3>Your Account Details:</h3><ul><li><strong>Email:</strong> {{customerEmail}}</li><li><strong>Credit Balance:</strong> {{creditBalance}} credits</li></ul><p>You have already set up your password and can log in anytime at our platform.</p><p>If you have any questions, please don't hesitate to contact our support team.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>` },
        { language: "de", subject: "Willkommen bei HP Chiptuningfiles - Ihr Konto ist bereit", htmlContent: `<h2>Willkommen bei HP Chiptuningfiles!</h2><p>Sehr geehrte/r {{customerName}},</p><p>Ihr Konto wurde erfolgreich auf unsere neue Plattform migriert. Sie können jetzt alle unsere Chiptuning-Datei-Services nutzen.</p><h3>Ihre Kontodaten:</h3><ul><li><strong>E-Mail:</strong> {{customerEmail}}</li><li><strong>Credit-Guthaben:</strong> {{creditBalance}} Credits</li></ul><p>Sie haben bereits Ihr Passwort eingerichtet und können sich jederzeit auf unserer Plattform anmelden.</p><p>Bei Fragen steht Ihnen unser Support-Team gerne zur Verfügung.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>` },
        { language: "nl", subject: "Welkom bij HP Chiptuningfiles - Je account is klaar", htmlContent: `<h2>Welkom bij HP Chiptuningfiles!</h2><p>Beste {{customerName}},</p><p>Je account is succesvol gemigreerd naar ons nieuwe platform. Je hebt nu toegang tot al onze chiptuning bestand diensten.</p><h3>Je accountgegevens:</h3><ul><li><strong>E-mail:</strong> {{customerEmail}}</li><li><strong>Credit saldo:</strong> {{creditBalance}} credits</li></ul><p>Je hebt al een wachtwoord ingesteld en kunt op elk moment inloggen op ons platform.</p><p>Als je vragen hebt, neem dan contact op met ons support team.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>` },
        { language: "fr", subject: "Bienvenue chez HP Chiptuningfiles - Votre compte est prêt", htmlContent: `<h2>Bienvenue chez HP Chiptuningfiles !</h2><p>Cher/Chère {{customerName}},</p><p>Votre compte a été migré avec succès vers notre nouvelle plateforme. Vous pouvez maintenant accéder à tous nos services de fichiers chiptuning.</p><h3>Détails de votre compte :</h3><ul><li><strong>E-mail :</strong> {{customerEmail}}</li><li><strong>Solde de crédits :</strong> {{creditBalance}} crédits</li></ul><p>Vous avez déjà configuré votre mot de passe et pouvez vous connecter à tout moment sur notre plateforme.</p><p>Si vous avez des questions, n'hésitez pas à contacter notre équipe de support.</p><p>Cordialement,<br>L'équipe HP Chiptuningfiles</p>` },
        { language: "tr", subject: "HP Chiptuningfiles'a Hoş Geldiniz - Hesabınız Hazır", htmlContent: `<h2>HP Chiptuningfiles'a Hoş Geldiniz!</h2><p>Sayın {{customerName}},</p><p>Hesabınız yeni platformumuza başarıyla taşındı. Artık tüm chiptuning dosya hizmetlerimize erişebilirsiniz.</p><h3>Hesap Detaylarınız:</h3><ul><li><strong>E-posta:</strong> {{customerEmail}}</li><li><strong>Kredi Bakiyesi:</strong> {{creditBalance}} kredi</li></ul><p>Şifrenizi zaten belirlediniz ve platformumuza istediğiniz zaman giriş yapabilirsiniz.</p><p>Sorularınız varsa destek ekibimizle iletişime geçmekten çekinmeyin.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>` },
        { language: "bs", subject: "Dobrodošli u HP Chiptuningfiles - Vaš račun je spreman", htmlContent: `<h2>Dobrodošli u HP Chiptuningfiles!</h2><p>Poštovani {{customerName}},</p><p>Vaš račun je uspješno migriran na našu novu platformu. Sada možete pristupiti svim našim uslugama chiptuning datoteka.</p><h3>Detalji vašeg računa:</h3><ul><li><strong>E-mail:</strong> {{customerEmail}}</li><li><strong>Stanje kredita:</strong> {{creditBalance}} kredita</li></ul><p>Već ste postavili lozinku i možete se prijaviti na našu platformu u bilo kojem trenutku.</p><p>Ako imate pitanja, slobodno kontaktirajte naš tim za podršku.</p><p>Srdačan pozdrav,<br>HP Chiptuningfiles Tim</p>` },
        { language: "sr", subject: "Добродошли у HP Chiptuningfiles - Ваш налог је спреман", htmlContent: `<h2>Добродошли у HP Chiptuningfiles!</h2><p>Поштовани {{customerName}},</p><p>Ваш налог је успешно мигриран на нашу нову платформу. Сада можете приступити свим нашим услугама chiptuning датотека.</p><h3>Детаљи вашег налога:</h3><ul><li><strong>Е-маил:</strong> {{customerEmail}}</li><li><strong>Стање кредита:</strong> {{creditBalance}} кредита</li></ul><p>Већ сте поставили лозинку и можете се пријавити на нашу платформу у било ком тренутку.</p><p>Ако имате питања, слободно контактирајте наш тим за подршку.</p><p>Срдачан поздрав,<br>HP Chiptuningfiles Тим</p>` },
      ];

      // Migration Completed - Admin template
      const migrationAdminTranslations = [
        { language: "en", subject: "Customer Migration Completed - {{customerName}}", htmlContent: `<h2>Customer Migration Completed</h2><p>A migrated customer has successfully set up their password and activated their account.</p><h3>Customer Details:</h3><ul><li><strong>Name:</strong> {{customerName}}</li><li><strong>Email:</strong> {{customerEmail}}</li><li><strong>Credit Balance:</strong> {{creditBalance}} credits</li><li><strong>Migration Date:</strong> {{migratedAt}}</li></ul><p>The customer can now fully access all platform features.</p>` },
        { language: "de", subject: "Kundenmigration abgeschlossen - {{customerName}}", htmlContent: `<h2>Kundenmigration abgeschlossen</h2><p>Ein migrierter Kunde hat sein Passwort erfolgreich eingerichtet und sein Konto aktiviert.</p><h3>Kundendetails:</h3><ul><li><strong>Name:</strong> {{customerName}}</li><li><strong>E-Mail:</strong> {{customerEmail}}</li><li><strong>Credit-Guthaben:</strong> {{creditBalance}} Credits</li><li><strong>Migrationsdatum:</strong> {{migratedAt}}</li></ul><p>Der Kunde kann jetzt alle Plattformfunktionen vollständig nutzen.</p>` },
        { language: "nl", subject: "Klantmigratie voltooid - {{customerName}}", htmlContent: `<h2>Klantmigratie voltooid</h2><p>Een gemigreerde klant heeft succesvol een wachtwoord ingesteld en het account geactiveerd.</p><h3>Klantgegevens:</h3><ul><li><strong>Naam:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li><li><strong>Credit saldo:</strong> {{creditBalance}} credits</li><li><strong>Migratiedatum:</strong> {{migratedAt}}</li></ul><p>De klant heeft nu volledige toegang tot alle platformfuncties.</p>` },
        { language: "fr", subject: "Migration client terminée - {{customerName}}", htmlContent: `<h2>Migration client terminée</h2><p>Un client migré a configuré son mot de passe avec succès et activé son compte.</p><h3>Détails du client :</h3><ul><li><strong>Nom :</strong> {{customerName}}</li><li><strong>E-mail :</strong> {{customerEmail}}</li><li><strong>Solde de crédits :</strong> {{creditBalance}} crédits</li><li><strong>Date de migration :</strong> {{migratedAt}}</li></ul><p>Le client peut maintenant accéder à toutes les fonctionnalités de la plateforme.</p>` },
        { language: "tr", subject: "Müşteri Geçişi Tamamlandı - {{customerName}}", htmlContent: `<h2>Müşteri Geçişi Tamamlandı</h2><p>Taşınan bir müşteri şifresini başarıyla oluşturdu ve hesabını aktive etti.</p><h3>Müşteri Detayları:</h3><ul><li><strong>İsim:</strong> {{customerName}}</li><li><strong>E-posta:</strong> {{customerEmail}}</li><li><strong>Kredi Bakiyesi:</strong> {{creditBalance}} kredi</li><li><strong>Geçiş Tarihi:</strong> {{migratedAt}}</li></ul><p>Müşteri artık tüm platform özelliklerine tam erişebilir.</p>` },
        { language: "bs", subject: "Migracija klijenta završena - {{customerName}}", htmlContent: `<h2>Migracija klijenta završena</h2><p>Migrirani klijent je uspješno postavio lozinku i aktivirao svoj račun.</p><h3>Detalji klijenta:</h3><ul><li><strong>Ime:</strong> {{customerName}}</li><li><strong>E-mail:</strong> {{customerEmail}}</li><li><strong>Stanje kredita:</strong> {{creditBalance}} kredita</li><li><strong>Datum migracije:</strong> {{migratedAt}}</li></ul><p>Klijent sada može u potpunosti pristupiti svim funkcijama platforme.</p>` },
        { language: "sr", subject: "Миграција клијента завршена - {{customerName}}", htmlContent: `<h2>Миграција клијента завршена</h2><p>Мигрирани клијент је успешно поставио лозинку и активирао свој налог.</p><h3>Детаљи клијента:</h3><ul><li><strong>Име:</strong> {{customerName}}</li><li><strong>Е-маил:</strong> {{customerEmail}}</li><li><strong>Стање кредита:</strong> {{creditBalance}} кредита</li><li><strong>Датум миграције:</strong> {{migratedAt}}</li></ul><p>Клијент сада може у потпуности приступити свим функцијама платформе.</p>` },
      ];

      // Create or update migration_completed_customer template
      try {
        const existing = await storage.getEmailTemplateByType("migration_completed_customer");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, migrationCustomerTranslations);
          results.translationsAdded += migrationCustomerTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "migration_completed_customer" as any,
            name: "Migration Completed - Customer Welcome",
            description: "Email sent to customer after they complete migration by setting their password",
            variables: ["customerName", "customerEmail", "creditBalance"],
            defaultLanguage: "en",
            isActive: true,
          }, migrationCustomerTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`migration_completed_customer: ${err.message}`);
      }

      // Create or update migration_completed_admin template
      try {
        const existing = await storage.getEmailTemplateByType("migration_completed_admin");
        if (existing) {
          await storage.updateEmailTemplate(existing.id, {}, migrationAdminTranslations);
          results.translationsAdded += migrationAdminTranslations.length;
          results.skipped++;
        } else {
          await storage.createEmailTemplate({
            emailType: "migration_completed_admin" as any,
            name: "Migration Completed - Admin Notification",
            description: "Email sent to admin when a migrated customer completes their password setup",
            variables: ["customerName", "customerEmail", "creditBalance", "migratedAt"],
            defaultLanguage: "en",
            isActive: true,
          }, migrationAdminTranslations);
          results.created++;
        }
      } catch (err: any) {
        results.errors.push(`migration_completed_admin: ${err.message}`);
      }

      res.json({
        message: `Migration email templates seeded: ${results.created} created, ${results.skipped} already exist, ${results.translationsAdded} translations added`,
        ...results,
      });
    } catch (error: any) {
      console.error("Error seeding migration email templates:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to seed ALL production data (tuning groups, options, credit packages, subscription packages, opening hours)
  app.post("/api/admin/seed-production-data", isAdmin, async (req, res) => {
    try {
      const results = { 
        tuningGroups: { created: 0, skipped: 0 },
        tuningOptions: { created: 0, skipped: 0 },
        creditPackages: { created: 0, skipped: 0 },
        subscriptionPackages: { created: 0, skipped: 0 },
        openingHours: { created: 0, skipped: 0 },
        errors: [] as string[]
      };

      // Seed Tuning Groups
      const tuningGroupSeeds = [
        { name: 'Car Stage 1', credits: '1.00', description: '', isActive: true, sortOrder: 0, priceEuro: '0.00' },
        { name: 'Car Stage 2', credits: '2.00', description: '', isActive: true, sortOrder: 1, priceEuro: '0.00' },
        { name: 'Car Stage 3', credits: '6.00', description: '', isActive: true, sortOrder: 2, priceEuro: '0.00' },
        { name: 'Car ECO Tuning', credits: '1.00', description: '', isActive: true, sortOrder: 3, priceEuro: '0.00' },
        { name: 'Standalone options (DPF, AdBlue, EGR, ...)', credits: '0.00', description: '', isActive: true, sortOrder: 4, priceEuro: '0.00' },
        { name: 'TCU Automatic Stage 1', credits: '1.00', description: '', isActive: true, sortOrder: 5, priceEuro: '0.00' },
        { name: 'TCU Automatic Stage 2', credits: '1.50', description: '', isActive: true, sortOrder: 6, priceEuro: '0.00' },
        { name: 'E85 Flexfuel', credits: '2.00', description: '', isActive: true, sortOrder: 7, priceEuro: '0.00' },
        { name: 'Unlock NO READ ECU', credits: '1.00', description: '', isActive: true, sortOrder: 8, priceEuro: '0.00' },
        { name: 'Immo Off', credits: '1.00', description: '', isActive: true, sortOrder: 9, priceEuro: '0.00' },
        { name: 'Original file request', credits: '0.50', description: '', isActive: true, sortOrder: 10, priceEuro: '0.00' },
        { name: 'Back to stock', credits: '0.50', description: '', isActive: true, sortOrder: 11, priceEuro: '0.00' },
      ];

      const existingGroups = await storage.getAllTuningGroups();
      for (const seed of tuningGroupSeeds) {
        if (!existingGroups.find(g => g.name === seed.name)) {
          await storage.createTuningGroup(seed);
          results.tuningGroups.created++;
        } else {
          results.tuningGroups.skipped++;
        }
      }

      // Seed Tuning Options
      const tuningOptionSeeds = [
        { name: 'DPF/OPF', credits: '1.00', priceEuro: '55.00', description: 'DPF Removal. Please provide the complete DTC codes stored in the system.', isActive: true, sortOrder: 0 },
        { name: 'EGR Block/Remove', credits: '0.50', priceEuro: '27.50', description: 'Modify the ECU to disable or block the EGR system.', isActive: true, sortOrder: 1 },
        { name: 'DPF & EGR', credits: '1.20', priceEuro: '66.00', description: 'DPF + EGR Removal. Please provide the full DTC codes.', isActive: true, sortOrder: 3 },
        { name: 'MAF Removal', credits: '0.50', priceEuro: '27.50', description: 'If possible.', isActive: true, sortOrder: 4 },
        { name: 'Vmax', credits: '0.50', priceEuro: '27.50', description: 'Removal of maximum speed limit.', isActive: true, sortOrder: 5 },
        { name: 'DTC/P-code remove', credits: '0.50', priceEuro: '27.50', description: 'Clear DTC or P-code from the ECU.', isActive: true, sortOrder: 6 },
      ];

      const existingOptions = await storage.getAllTuningOptions();
      for (const seed of tuningOptionSeeds) {
        if (!existingOptions.find(o => o.name === seed.name)) {
          await storage.createTuningOption(seed);
          results.tuningOptions.created++;
        } else {
          results.tuningOptions.skipped++;
        }
      }

      // Seed Credit Packages
      const creditPackageSeeds = [
        { credits: 1, pricePerCredit: '55.00', totalPrice: '55.00', isPopular: false, isActive: true, sortOrder: 0, discountPercent: 0 },
        { credits: 2, pricePerCredit: '55.00', totalPrice: '110.00', isPopular: false, isActive: true, sortOrder: 1, discountPercent: 5 },
        { credits: 5, pricePerCredit: '55.00', totalPrice: '275.00', isPopular: false, isActive: true, sortOrder: 2, discountPercent: 10 },
        { credits: 10, pricePerCredit: '55.00', totalPrice: '550.00', isPopular: true, isActive: true, sortOrder: 3, discountPercent: 15 },
        { credits: 25, pricePerCredit: '55.00', totalPrice: '1375.00', isPopular: false, isActive: true, sortOrder: 4, discountPercent: 20 },
        { credits: 50, pricePerCredit: '55.00', totalPrice: '2750.00', isPopular: false, isActive: true, sortOrder: 5, discountPercent: 25 },
        { credits: 100, pricePerCredit: '55.00', totalPrice: '5500.00', isPopular: false, isActive: true, sortOrder: 6, discountPercent: 30 },
      ];

      const existingPackages = await storage.getAllCreditPackages();
      for (const seed of creditPackageSeeds) {
        if (!existingPackages.find(p => p.credits === seed.credits)) {
          await storage.createCreditPackage(seed);
          results.creditPackages.created++;
        } else {
          results.creditPackages.skipped++;
        }
      }

      // Seed Subscription Packages
      const subscriptionPackageSeeds = [
        { name: 'Basic', description: 'Basic plan for hobby tuners', creditsPerMonth: 10, monthlyPrice: '299.00', includedServices: ['Stage 1 tuning', 'Stage 2 tuning', 'Options (DPF, Adblue, Flexfuel, ...)'], isPopular: false, isActive: true, sortOrder: 0, regularPrice: '550.00', minCommitment3Months: true, minCommitment6Months: true, minCommitment12Months: true, annualDiscountPercent: 10 },
        { name: 'Pro', description: 'Pro plan for existing tuning companies', creditsPerMonth: 20, monthlyPrice: '549.00', includedServices: ['Stage 1 tuning', 'Stage 2 tuning', 'Options (DPF, Adblue, Flexfuel, ...)'], isPopular: false, isActive: true, sortOrder: 1, regularPrice: '1100.00', minCommitment3Months: true, minCommitment6Months: true, minCommitment12Months: true, annualDiscountPercent: 10 },
        { name: 'Unlimited', description: 'Unlimited everything subscription', creditsPerMonth: 200, monthlyPrice: '1499.00', includedServices: ['Stage 1 tuning', 'Stage 2 tuning', 'Options (DPF, Adblue, Flexfuel, ...)', 'Heavy Duty Vehicles included', 'Coding'], isPopular: true, isActive: true, sortOrder: 2, regularPrice: '11000.00', minCommitment3Months: true, minCommitment6Months: true, minCommitment12Months: true, annualDiscountPercent: 10 },
      ];

      const existingSubPackages = await storage.getAllSubscriptionPackages();
      for (const seed of subscriptionPackageSeeds) {
        if (!existingSubPackages.find(p => p.name === seed.name)) {
          await storage.createSubscriptionPackage(seed);
          results.subscriptionPackages.created++;
        } else {
          results.subscriptionPackages.skipped++;
        }
      }

      // Seed Opening Hours
      const openingHourSeeds = [
        { dayOfWeek: 1, openTime: '09:00', closeTime: '18:00', isClosed: false },
        { dayOfWeek: 2, openTime: '09:00', closeTime: '18:00', isClosed: false },
        { dayOfWeek: 3, openTime: '09:00', closeTime: '18:00', isClosed: false },
        { dayOfWeek: 4, openTime: '09:00', closeTime: '18:00', isClosed: false },
        { dayOfWeek: 5, openTime: '09:00', closeTime: '18:00', isClosed: false },
        { dayOfWeek: 6, openTime: null, closeTime: null, isClosed: false },
        { dayOfWeek: 0, openTime: null, closeTime: null, isClosed: true },
      ];

      const existingHours = await storage.getAllOpeningHours();
      for (const seed of openingHourSeeds) {
        if (!existingHours.find(h => h.dayOfWeek === seed.dayOfWeek)) {
          await storage.createOpeningHour(seed as any);
          results.openingHours.created++;
        } else {
          results.openingHours.skipped++;
        }
      }

      res.json({
        message: 'Production data seeded successfully',
        results
      });
    } catch (error: any) {
      console.error("Error seeding production data:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // DTC (Diagnostic Trouble Code) Database API
  const dtcCodesPath = path.join(process.cwd(), "shared", "dtc-codes.json");
  let dtcDatabase: Record<string, string> = {};
  
  try {
    const dtcData = fs.readFileSync(dtcCodesPath, "utf-8");
    const parsed = JSON.parse(dtcData);
    dtcDatabase = parsed.codes || {};
    console.log(`Loaded ${Object.keys(dtcDatabase).length} DTC codes`);
  } catch (err) {
    console.error("Failed to load DTC database:", err);
  }

  app.get("/api/dtc/search", isAuthenticated, async (req, res) => {
    try {
      const query = (req.query.q as string || "").toUpperCase().trim();
      
      if (!query) {
        return res.json({ results: [], total: 0 });
      }

      const results: Array<{ code: string; description: string }> = [];
      
      for (const [code, description] of Object.entries(dtcDatabase)) {
        if (code.includes(query) || description.toUpperCase().includes(query)) {
          results.push({ code, description });
        }
        if (results.length >= 100) break;
      }

      results.sort((a, b) => {
        if (a.code === query) return -1;
        if (b.code === query) return 1;
        if (a.code.startsWith(query) && !b.code.startsWith(query)) return -1;
        if (b.code.startsWith(query) && !a.code.startsWith(query)) return 1;
        return a.code.localeCompare(b.code);
      });

      res.json({ results, total: results.length });
    } catch (error) {
      console.error("Error searching DTC codes:", error);
      res.status(500).json({ message: "Failed to search DTC codes" });
    }
  });

  app.get("/api/dtc/stats", isAuthenticated, async (req, res) => {
    try {
      const totalCodes = Object.keys(dtcDatabase).length;
      const categories = {
        B: 0,
        C: 0,
        P: 0,
        U: 0,
      };
      
      for (const code of Object.keys(dtcDatabase)) {
        const prefix = code.charAt(0).toUpperCase();
        if (prefix in categories) {
          categories[prefix as keyof typeof categories]++;
        }
      }

      res.json({ totalCodes, categories });
    } catch (error) {
      console.error("Error fetching DTC stats:", error);
      res.status(500).json({ message: "Failed to fetch DTC stats" });
    }
  });

  app.get("/api/dtc/:code", isAuthenticated, async (req, res) => {
    try {
      const code = req.params.code.toUpperCase();
      const description = dtcDatabase[code];
      
      if (!description) {
        return res.status(404).json({ message: "DTC code not found" });
      }

      res.json({ code, description });
    } catch (error) {
      console.error("Error fetching DTC code:", error);
      res.status(500).json({ message: "Failed to fetch DTC code" });
    }
  });

  // SEO: Dynamic XML Sitemap with caching
  const SITEMAP_LANGUAGES = ["en", "de", "nl", "fr", "tr", "bs", "sr"];
  const CHIPTUNING_PATHS: Record<string, string> = {
    en: "chiptuning-files",
    de: "chiptuning-dateien",
    nl: "chiptuning-bestanden",
    fr: "fichiers-de-reglage",
    tr: "cip-tuning-dosyalari",
    bs: "chiptuning-datoteke",
    sr: "chiptuning-datoteke",
  };

  let sitemapCache: { xml: string; generatedAt: Date } | null = null;
  let languageSitemapCache: Map<string, { xml: string; generatedAt: Date }> = new Map();
  const SITEMAP_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in ms
  let sitemapGenerationPromise: Promise<string> | null = null;
  let languageSitemapGenerationPromises: Map<string, Promise<string>> = new Map();
  
  const SITEMAP_CACHE_DIR = path.join(process.cwd(), "sitemap-cache");
  if (!fs.existsSync(SITEMAP_CACHE_DIR)) {
    fs.mkdirSync(SITEMAP_CACHE_DIR, { recursive: true });
  }
  
  function getSitemapFilePath(lang: string): string {
    return path.join(SITEMAP_CACHE_DIR, `sitemap_${lang}.xml`);
  }
  
  function getSitemapFromFile(lang: string): { xml: string; generatedAt: Date } | null {
    try {
      const filePath = getSitemapFilePath(lang);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        const xml = fs.readFileSync(filePath, 'utf-8');
        if (xml.length > 100) {
          return { xml, generatedAt: stats.mtime };
        }
      }
    } catch (err) {
      console.error(`[SITEMAP] Error reading cached file for ${lang}:`, err);
    }
    return null;
  }
  
  function saveSitemapToFile(lang: string, xml: string): void {
    try {
      const filePath = getSitemapFilePath(lang);
      fs.writeFileSync(filePath, xml, 'utf-8');
      console.log(`[SITEMAP] Saved ${lang} sitemap to file (${(xml.length / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err) {
      console.error(`[SITEMAP] Error saving sitemap file for ${lang}:`, err);
    }
  }

  // All static pages with language-specific paths
  const STATIC_PAGES = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/auth", priority: "0.6", changefreq: "monthly" },
    { path: "/subscriptions", priority: "0.8", changefreq: "weekly" },
    { path: "/pricing", priority: "0.9", changefreq: "weekly" },
    { path: "/contact", priority: "0.7", changefreq: "monthly" },
    { path: "/about", priority: "0.7", changefreq: "monthly" },
    { path: "/news", priority: "0.8", changefreq: "daily" },
    { path: "/reseller", priority: "0.7", changefreq: "monthly" },
    { path: "/tuner-websites", priority: "0.6", changefreq: "monthly" },
    { path: "/payment-methods", priority: "0.5", changefreq: "monthly" },
    { path: "/terms", priority: "0.3", changefreq: "yearly" },
    { path: "/privacy", priority: "0.3", changefreq: "yearly" },
  ];

  // Helper to process items in batches with concurrency limit
  async function processBatched<T, R>(items: T[], batchSize: number, processor: (item: T) => Promise<R>): Promise<R[]> {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await Promise.all(batch.map(processor));
      results.push(...batchResults);
    }
    return results;
  }

  // Generate sitemap for a specific language - optimized with parallel fetching
  async function generateLanguageSitemap(lang: string): Promise<string> {
    const startTime = Date.now();
    console.log(`[SITEMAP] Starting generation for language: ${lang}`);
    
    const baseUrl = "https://hp-chiptuningfiles.com";
    const today = new Date().toISOString().split('T')[0];
    const langPrefix = lang === "en" ? "" : `/${lang}`;
    const pathSegment = CHIPTUNING_PATHS[lang];
    
    const urls: string[] = [];

    // Add static pages for this language
    for (const page of STATIC_PAGES) {
      const locUrl = `${baseUrl}${langPrefix}${page.path}`;
      let entry = '  <url>\n';
      entry += `    <loc>${locUrl}</loc>\n`;
      entry += `    <lastmod>${today}</lastmod>\n`;
      entry += `    <changefreq>${page.changefreq}</changefreq>\n`;
      entry += `    <priority>${page.priority}</priority>\n`;
      for (const altLang of SITEMAP_LANGUAGES) {
        const altPrefix = altLang === "en" ? "" : `/${altLang}`;
        entry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}${page.path}"/>\n`;
      }
      entry += '  </url>\n';
      urls.push(entry);
    }

    // Add overview page for this language
    let overviewEntry = '  <url>\n';
    overviewEntry += `    <loc>${baseUrl}${langPrefix}/${pathSegment}</loc>\n`;
    overviewEntry += `    <lastmod>${today}</lastmod>\n`;
    overviewEntry += `    <changefreq>daily</changefreq>\n`;
    overviewEntry += `    <priority>0.9</priority>\n`;
    for (const altLang of SITEMAP_LANGUAGES) {
      const altPrefix = altLang === "en" ? "" : `/${altLang}`;
      const altPath = CHIPTUNING_PATHS[altLang];
      overviewEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}"/>\n`;
    }
    overviewEntry += '  </url>\n';
    urls.push(overviewEntry);

    // Fetch all makes first
    const makes = await dynoApi.getMakes();
    console.log(`[SITEMAP] Fetched ${makes.length} makes for ${lang}`);

    // Process makes in parallel batches (5 at a time)
    const BATCH_SIZE = 5;
    
    for (let makeIdx = 0; makeIdx < makes.length; makeIdx += BATCH_SIZE) {
      const makeBatch = makes.slice(makeIdx, makeIdx + BATCH_SIZE);
      
      await Promise.all(makeBatch.map(async (make) => {
        // Add make URL
        const makePath = `${langPrefix}/${pathSegment}/${make.urlname}`;
        let makeEntry = '  <url>\n';
        makeEntry += `    <loc>${baseUrl}${makePath}</loc>\n`;
        makeEntry += `    <lastmod>${today}</lastmod>\n`;
        makeEntry += `    <changefreq>weekly</changefreq>\n`;
        makeEntry += `    <priority>0.8</priority>\n`;
        for (const altLang of SITEMAP_LANGUAGES) {
          const altPrefix = altLang === "en" ? "" : `/${altLang}`;
          const altPath = CHIPTUNING_PATHS[altLang];
          makeEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}"/>\n`;
        }
        makeEntry += '  </url>\n';
        urls.push(makeEntry);

        // Fetch models for this make
        const models = await dynoApi.getModels(make.id);
        
        for (const model of models) {
          const modelPath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}`;
          let modelEntry = '  <url>\n';
          modelEntry += `    <loc>${baseUrl}${modelPath}</loc>\n`;
          modelEntry += `    <lastmod>${today}</lastmod>\n`;
          modelEntry += `    <changefreq>weekly</changefreq>\n`;
          modelEntry += `    <priority>0.7</priority>\n`;
          for (const altLang of SITEMAP_LANGUAGES) {
            const altPrefix = altLang === "en" ? "" : `/${altLang}`;
            const altPath = CHIPTUNING_PATHS[altLang];
            modelEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}"/>\n`;
          }
          modelEntry += '  </url>\n';
          urls.push(modelEntry);

          // Fetch generations for this model
          const generations = await dynoApi.getGenerations(model.id);
          
          for (const generation of generations) {
            const genPath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}/${generation.urlname}`;
            let genEntry = '  <url>\n';
            genEntry += `    <loc>${baseUrl}${genPath}</loc>\n`;
            genEntry += `    <lastmod>${today}</lastmod>\n`;
            genEntry += `    <changefreq>weekly</changefreq>\n`;
            genEntry += `    <priority>0.7</priority>\n`;
            for (const altLang of SITEMAP_LANGUAGES) {
              const altPrefix = altLang === "en" ? "" : `/${altLang}`;
              const altPath = CHIPTUNING_PATHS[altLang];
              genEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}/${generation.urlname}"/>\n`;
            }
            genEntry += '  </url>\n';
            urls.push(genEntry);

            // Fetch engines for this generation
            const engines = await dynoApi.getEngines(generation.id);
            
            for (const engine of engines) {
              const enginePath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}/${generation.urlname}/${engine.urlname}`;
              let engineEntry = '  <url>\n';
              engineEntry += `    <loc>${baseUrl}${enginePath}</loc>\n`;
              engineEntry += `    <lastmod>${today}</lastmod>\n`;
              engineEntry += `    <changefreq>monthly</changefreq>\n`;
              engineEntry += `    <priority>0.9</priority>\n`;
              for (const altLang of SITEMAP_LANGUAGES) {
                const altPrefix = altLang === "en" ? "" : `/${altLang}`;
                const altPath = CHIPTUNING_PATHS[altLang];
                engineEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}/${generation.urlname}/${engine.urlname}"/>\n`;
              }
              engineEntry += '  </url>\n';
              urls.push(engineEntry);
            }
          }
        }
      }));
      
      console.log(`[SITEMAP] Processed ${Math.min(makeIdx + BATCH_SIZE, makes.length)}/${makes.length} makes for ${lang}`);
    }

    // Add news articles
    try {
      const articles = await storage.getPublishedNewsArticles();
      for (const article of articles) {
        let articleEntry = '  <url>\n';
        articleEntry += `    <loc>${baseUrl}${langPrefix}/news/${article.slug}</loc>\n`;
        articleEntry += `    <lastmod>${article.updatedAt ? new Date(article.updatedAt).toISOString().split('T')[0] : today}</lastmod>\n`;
        articleEntry += `    <changefreq>monthly</changefreq>\n`;
        articleEntry += `    <priority>0.6</priority>\n`;
        for (const altLang of SITEMAP_LANGUAGES) {
          const altPrefix = altLang === "en" ? "" : `/${altLang}`;
          articleEntry += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/news/${article.slug}"/>\n`;
        }
        articleEntry += '  </url>\n';
        urls.push(articleEntry);
      }
    } catch (e) {
      console.log("[SITEMAP] Could not fetch news articles:", e);
    }

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
    xml += urls.join('');
    xml += '</urlset>';
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`[SITEMAP] Completed ${lang} sitemap: ${urls.length} URLs in ${duration}s`);
    
    return xml;
  }

  // Generate combined sitemap (all languages)
  async function generateSitemap(): Promise<string> {
    const baseUrl = "https://hp-chiptuningfiles.com";
    const today = new Date().toISOString().split('T')[0];
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';

    // Add static pages for all languages
    for (const page of STATIC_PAGES) {
      for (const lang of SITEMAP_LANGUAGES) {
        const langPrefix = lang === "en" ? "" : `/${lang}`;
        const locUrl = `${baseUrl}${langPrefix}${page.path}`;
        xml += '  <url>\n';
        xml += `    <loc>${locUrl}</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
        xml += `    <priority>${page.priority}</priority>\n`;
        for (const altLang of SITEMAP_LANGUAGES) {
          const altPrefix = altLang === "en" ? "" : `/${altLang}`;
          xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}${page.path}"/>\n`;
        }
        xml += '  </url>\n';
      }
    }

    // Add overview pages for all languages
    for (const lang of SITEMAP_LANGUAGES) {
      const langPrefix = lang === "en" ? "" : `/${lang}`;
      const pathSegment = CHIPTUNING_PATHS[lang];
      xml += '  <url>\n';
      xml += `    <loc>${baseUrl}${langPrefix}/${pathSegment}</loc>\n`;
      xml += `    <lastmod>${today}</lastmod>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>0.9</priority>\n`;
      for (const altLang of SITEMAP_LANGUAGES) {
        const altPrefix = altLang === "en" ? "" : `/${altLang}`;
        const altPath = CHIPTUNING_PATHS[altLang];
        xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}"/>\n`;
      }
      xml += '  </url>\n';
    }

    const makes = await dynoApi.getMakes();
    
    for (const make of makes) {
      for (const lang of SITEMAP_LANGUAGES) {
        const pathSegment = CHIPTUNING_PATHS[lang];
        const langPrefix = lang === "en" ? "" : `/${lang}`;
        const makePath = `${langPrefix}/${pathSegment}/${make.urlname}`;
        
        xml += '  <url>\n';
        xml += `    <loc>${baseUrl}${makePath}</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        for (const altLang of SITEMAP_LANGUAGES) {
          const altPrefix = altLang === "en" ? "" : `/${altLang}`;
          const altPath = CHIPTUNING_PATHS[altLang];
          xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}"/>\n`;
        }
        xml += '  </url>\n';
      }

      const models = await dynoApi.getModels(make.id);
      
      for (const model of models) {
        for (const lang of SITEMAP_LANGUAGES) {
          const pathSegment = CHIPTUNING_PATHS[lang];
          const langPrefix = lang === "en" ? "" : `/${lang}`;
          const modelPath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}`;
          
          xml += '  <url>\n';
          xml += `    <loc>${baseUrl}${modelPath}</loc>\n`;
          xml += `    <lastmod>${today}</lastmod>\n`;
          xml += `    <changefreq>weekly</changefreq>\n`;
          xml += `    <priority>0.7</priority>\n`;
          for (const altLang of SITEMAP_LANGUAGES) {
            const altPrefix = altLang === "en" ? "" : `/${altLang}`;
            const altPath = CHIPTUNING_PATHS[altLang];
            xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}"/>\n`;
          }
          xml += '  </url>\n';
        }

        const generations = await dynoApi.getGenerations(model.id);
        
        for (const generation of generations) {
          for (const lang of SITEMAP_LANGUAGES) {
            const pathSegment = CHIPTUNING_PATHS[lang];
            const langPrefix = lang === "en" ? "" : `/${lang}`;
            const genPath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}/${generation.urlname}`;
            
            xml += '  <url>\n';
            xml += `    <loc>${baseUrl}${genPath}</loc>\n`;
            xml += `    <lastmod>${today}</lastmod>\n`;
            xml += `    <changefreq>weekly</changefreq>\n`;
            xml += `    <priority>0.7</priority>\n`;
            for (const altLang of SITEMAP_LANGUAGES) {
              const altPrefix = altLang === "en" ? "" : `/${altLang}`;
              const altPath = CHIPTUNING_PATHS[altLang];
              xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}/${generation.urlname}"/>\n`;
            }
            xml += '  </url>\n';
          }

          const engines = await dynoApi.getEngines(generation.id);
          
          for (const engine of engines) {
            for (const lang of SITEMAP_LANGUAGES) {
              const pathSegment = CHIPTUNING_PATHS[lang];
              const langPrefix = lang === "en" ? "" : `/${lang}`;
              const enginePath = `${langPrefix}/${pathSegment}/${make.urlname}/${model.urlname}/${generation.urlname}/${engine.urlname}`;
              
              xml += '  <url>\n';
              xml += `    <loc>${baseUrl}${enginePath}</loc>\n`;
              xml += `    <lastmod>${today}</lastmod>\n`;
              xml += `    <changefreq>monthly</changefreq>\n`;
              xml += `    <priority>0.9</priority>\n`;
              for (const altLang of SITEMAP_LANGUAGES) {
                const altPrefix = altLang === "en" ? "" : `/${altLang}`;
                const altPath = CHIPTUNING_PATHS[altLang];
                xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/${altPath}/${make.urlname}/${model.urlname}/${generation.urlname}/${engine.urlname}"/>\n`;
              }
              xml += '  </url>\n';
            }
          }
        }
      }
    }

    // Add news articles
    try {
      const articles = await storage.getPublishedNewsArticles();
      for (const article of articles) {
        for (const lang of SITEMAP_LANGUAGES) {
          const langPrefix = lang === "en" ? "" : `/${lang}`;
          xml += '  <url>\n';
          xml += `    <loc>${baseUrl}${langPrefix}/news/${article.slug}</loc>\n`;
          xml += `    <lastmod>${article.updatedAt ? new Date(article.updatedAt).toISOString().split('T')[0] : today}</lastmod>\n`;
          xml += `    <changefreq>monthly</changefreq>\n`;
          xml += `    <priority>0.6</priority>\n`;
          for (const altLang of SITEMAP_LANGUAGES) {
            const altPrefix = altLang === "en" ? "" : `/${altLang}`;
            xml += `    <xhtml:link rel="alternate" hreflang="${altLang}" href="${baseUrl}${altPrefix}/news/${article.slug}"/>\n`;
          }
          xml += '  </url>\n';
        }
      }
    } catch (e) {
      console.log("[SITEMAP] Could not fetch news articles:", e);
    }

    xml += '</urlset>';
    return xml;
  }

  // ==================== NEWS ARTICLES API ====================
  
  // Public routes - Get active categories
  app.get("/api/news/categories", async (req, res) => {
    try {
      const categories = await storage.getActiveNewsCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching news categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Public routes - Get published articles
  app.get("/api/news/articles", async (req, res) => {
    try {
      const articles = await storage.getPublishedNewsArticles();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching news articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  // Public routes - Get single article by slug
  app.get("/api/news/articles/:slug", async (req, res) => {
    try {
      const article = await storage.getNewsArticleBySlug(req.params.slug);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      if (!article.isPublished) {
        return res.status(404).json({ message: "Article not found" });
      }
      res.json(article);
    } catch (error) {
      console.error("Error fetching news article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  // Admin routes - Get all categories
  app.get("/api/admin/news/categories", isAdmin, async (req, res) => {
    try {
      const categories = await storage.getAllNewsCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching all news categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Admin routes - Create category
  app.post("/api/admin/news/categories", isAdmin, async (req, res) => {
    try {
      const { name, slug, description, color, isActive, sortOrder } = req.body;
      if (!name || !slug) {
        return res.status(400).json({ message: "Name and slug are required" });
      }
      const existing = await storage.getNewsCategoryBySlug(slug);
      if (existing) {
        return res.status(400).json({ message: "A category with this slug already exists" });
      }
      const category = await storage.createNewsCategory({
        name,
        slug,
        description: description || null,
        color: color || "#3b82f6",
        isActive: isActive !== false,
        sortOrder: sortOrder || 0,
      });
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating news category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Admin routes - Update category
  app.put("/api/admin/news/categories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const { name, slug, description, color, isActive, sortOrder } = req.body;
      if (slug) {
        const existing = await storage.getNewsCategoryBySlug(slug);
        if (existing && existing.id !== id) {
          return res.status(400).json({ message: "A category with this slug already exists" });
        }
      }
      const updated = await storage.updateNewsCategory(id, {
        name,
        slug,
        description,
        color,
        isActive,
        sortOrder,
      });
      if (!updated) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating news category:", error);
      res.status(500).json({ message: "Failed to update category" });
    }
  });

  // Admin routes - Delete category
  app.delete("/api/admin/news/categories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const deleted = await storage.deleteNewsCategory(id);
      if (!deleted) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json({ message: "Category deleted" });
    } catch (error) {
      console.error("Error deleting news category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Admin routes - Get all articles
  app.get("/api/admin/news/articles", isAdmin, async (req, res) => {
    try {
      const articles = await storage.getAllNewsArticles();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching all news articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  // Admin routes - Get single article by ID
  app.get("/api/admin/news/articles/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const article = await storage.getNewsArticle(id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      res.json(article);
    } catch (error) {
      console.error("Error fetching news article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  // Admin routes - Create article
  app.post("/api/admin/news/articles", isAdmin, async (req, res) => {
    try {
      const {
        title, slug, excerpt, content, categoryId, imageUrl,
        author, authorRole, readTime, isFeatured, isPublished,
        metaTitle, metaDescription, relatedArticleIds
      } = req.body;
      
      if (!title || !slug || !content) {
        return res.status(400).json({ message: "Title, slug, and content are required" });
      }
      
      const existing = await storage.getNewsArticleBySlug(slug);
      if (existing) {
        return res.status(400).json({ message: "An article with this slug already exists" });
      }
      
      const article = await storage.createNewsArticle({
        title,
        slug,
        excerpt: excerpt || null,
        content,
        categoryId: categoryId || null,
        imageUrl: imageUrl || null,
        author: author || null,
        authorRole: authorRole || null,
        readTime: readTime || null,
        isFeatured: isFeatured || false,
        isPublished: isPublished || false,
        publishedAt: isPublished ? new Date() : null,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        relatedArticleIds: relatedArticleIds || [],
      });
      res.status(201).json(article);
    } catch (error) {
      console.error("Error creating news article:", error);
      res.status(500).json({ message: "Failed to create article" });
    }
  });

  // Admin routes - Update article
  app.put("/api/admin/news/articles/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const {
        title, slug, excerpt, content, categoryId, imageUrl,
        author, authorRole, readTime, isFeatured, isPublished,
        metaTitle, metaDescription, relatedArticleIds
      } = req.body;
      
      if (slug) {
        const existing = await storage.getNewsArticleBySlug(slug);
        if (existing && existing.id !== id) {
          return res.status(400).json({ message: "An article with this slug already exists" });
        }
      }
      
      const currentArticle = await storage.getNewsArticle(id);
      const wasPublished = currentArticle?.isPublished;
      
      const updateData: any = {
        title,
        slug,
        excerpt,
        content,
        categoryId,
        imageUrl,
        author,
        authorRole,
        readTime,
        isFeatured,
        isPublished,
        metaTitle,
        metaDescription,
        relatedArticleIds,
      };
      
      if (isPublished && !wasPublished) {
        updateData.publishedAt = new Date();
      }
      
      const updated = await storage.updateNewsArticle(id, updateData);
      if (!updated) {
        return res.status(404).json({ message: "Article not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating news article:", error);
      res.status(500).json({ message: "Failed to update article" });
    }
  });

  // Admin routes - Delete article
  app.delete("/api/admin/news/articles/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const deleted = await storage.deleteNewsArticle(id);
      if (!deleted) {
        return res.status(404).json({ message: "Article not found" });
      }
      res.json({ message: "Article deleted" });
    } catch (error) {
      console.error("Error deleting news article:", error);
      res.status(500).json({ message: "Failed to delete article" });
    }
  });

  // Admin routes - Upload image for news articles
  app.post("/api/admin/news/upload-image", isAdmin, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const fileBuffer = fs.readFileSync(req.file.path);
      const imageUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "news-images",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      res.json({ url: imageUrl });
    } catch (error) {
      console.error("Error uploading news image:", error);
      res.status(500).json({ message: "Failed to upload image" });
    }
  });

  // Admin routes - Upload video for news articles
  app.post("/api/admin/news/upload-video", isAdmin, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const fileBuffer = fs.readFileSync(req.file.path);
      const videoUrl = await objectStorageService.uploadBuffer(
        fileBuffer,
        "news-videos",
        req.file.originalname
      );
      fs.unlinkSync(req.file.path);
      
      res.json({ url: videoUrl });
    } catch (error) {
      console.error("Error uploading news video:", error);
      res.status(500).json({ message: "Failed to upload video" });
    }
  });

  // Serve invoice PDFs from object storage
  app.get("/objects/invoices/:filename", isAuthenticated, async (req, res) => {
    try {
      const { filename } = req.params;
      const objectPath = `/objects/invoices/${filename}`;
      
      // Check if object storage is configured
      if (!objectStorageService.isConfigured()) {
        // Try to find the invoice by PDF URL and regenerate on-demand
        const invoice = await storage.getInvoiceByPdfUrl(objectPath);
        if (invoice) {
          const company = await storage.getCompany(invoice.companyId);
          if (company) {
            const { generateInvoicePdfBuffer } = await import("./invoice-pdf");
            const pdfBuffer = await generateInvoicePdfBuffer(invoice, company);
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `inline; filename="${invoice.invoiceNumber}.pdf"`);
            return res.send(pdfBuffer);
          }
        }
        return res.status(503).json({ message: "Invoice storage is temporarily unavailable" });
      }
      
      const file = await objectStorageService.getFile(objectPath);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      await objectStorageService.downloadObject(file, res);
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        // Try to regenerate the PDF on-demand
        const objectPath = `/objects/invoices/${req.params.filename}`;
        const invoice = await storage.getInvoiceByPdfUrl(objectPath);
        if (invoice) {
          const company = await storage.getCompany(invoice.companyId);
          if (company) {
            const { generateInvoicePdfBuffer } = await import("./invoice-pdf");
            const pdfBuffer = await generateInvoicePdfBuffer(invoice, company);
            res.setHeader("Content-Type", "application/pdf");
            res.setHeader("Content-Disposition", `inline; filename="${invoice.invoiceNumber}.pdf"`);
            return res.send(pdfBuffer);
          }
        }
        return res.status(404).json({ message: "Invoice not found" });
      }
      if (error instanceof ObjectStorageNotConfiguredError) {
        return res.status(503).json({ message: "Invoice storage is temporarily unavailable" });
      }
      console.error("Error serving invoice PDF:", error);
      res.status(500).json({ message: "Failed to serve invoice" });
    }
  });

  // Public route to serve news images from object storage
  app.get("/objects/news-images/:filename", async (req, res) => {
    try {
      const { filename } = req.params;
      const safeName = sanitizeFilename(filename);
      const objectPath = `/objects/news-images/${safeName}`;
      const file = await objectStorageService.getFile(objectPath);
      await objectStorageService.downloadObject(file, res, 86400);
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ message: "Image not found" });
      }
      console.error("Error serving news image:", error);
      res.status(500).json({ message: "Failed to serve image" });
    }
  });

  // Sitemap index - references all language-specific sitemaps
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const baseUrl = "https://hp-chiptuningfiles.com";
      const today = new Date().toISOString().split('T')[0];
      
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
      xml += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
      
      for (const lang of SITEMAP_LANGUAGES) {
        xml += '  <sitemap>\n';
        xml += `    <loc>${baseUrl}/sitemap_${lang}.xml</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += '  </sitemap>\n';
      }
      
      xml += '</sitemapindex>';
      
      res.set('Content-Type', 'application/xml');
      res.set('Cache-Control', 'public, max-age=86400');
      res.send(xml);
    } catch (error) {
      console.error("Error generating sitemap index:", error);
      res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></sitemapindex>');
    }
  });

  // Helper function to send sitemap with optional gzip compression
  async function sendSitemapResponse(res: Response, req: Request, xml: string, cacheType: string) {
    res.set('Content-Type', 'application/xml');
    res.set('Cache-Control', 'public, max-age=86400');
    res.set('X-Sitemap-Cache', cacheType);
    
    // Check if client accepts gzip encoding
    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (acceptEncoding.includes('gzip')) {
      try {
        const compressed = await gzip(Buffer.from(xml, 'utf-8'));
        res.set('Content-Encoding', 'gzip');
        res.set('Vary', 'Accept-Encoding');
        return res.send(compressed);
      } catch (err) {
        console.error('[SITEMAP] Gzip compression failed, sending uncompressed:', err);
      }
    }
    
    return res.send(xml);
  }

  // Individual language sitemaps (sitemap_en.xml, sitemap_de.xml, etc.)
  app.get("/sitemap_:lang.xml", async (req, res) => {
    try {
      const lang = req.params.lang;
      
      if (!SITEMAP_LANGUAGES.includes(lang)) {
        return res.status(404).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
      }
      
      const now = new Date();
      
      // Check in-memory cache first
      const memoryCached = languageSitemapCache.get(lang);
      if (memoryCached && (now.getTime() - memoryCached.generatedAt.getTime()) < SITEMAP_CACHE_DURATION) {
        return sendSitemapResponse(res, req, memoryCached.xml, 'HIT-MEMORY');
      }
      
      // Check file-based cache (persists across server restarts)
      const fileCached = getSitemapFromFile(lang);
      if (fileCached && (now.getTime() - fileCached.generatedAt.getTime()) < SITEMAP_CACHE_DURATION) {
        languageSitemapCache.set(lang, fileCached);
        return sendSitemapResponse(res, req, fileCached.xml, 'HIT-FILE');
      }
      
      // Check if generation is already in progress
      const existingPromise = languageSitemapGenerationPromises.get(lang);
      if (existingPromise) {
        console.log(`[SITEMAP] Waiting for existing generation for ${lang}...`);
        const xml = await existingPromise;
        return sendSitemapResponse(res, req, xml, 'HIT-PENDING');
      }
      
      // Start new generation
      console.log(`[SITEMAP] Generating sitemap for language: ${lang}`);
      const generationPromise = generateLanguageSitemap(lang);
      languageSitemapGenerationPromises.set(lang, generationPromise);
      
      try {
        const xml = await generationPromise;
        languageSitemapCache.set(lang, { xml, generatedAt: now });
        saveSitemapToFile(lang, xml);
        
        return sendSitemapResponse(res, req, xml, 'MISS');
      } finally {
        languageSitemapGenerationPromises.delete(lang);
      }
    } catch (error) {
      console.error("Error generating language sitemap:", error);
      res.status(500).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
    }
  });

  // SEO: Robots.txt (now dynamic from database)
  app.get("/robots.txt", async (req, res) => {
    try {
      const robotsConfig = await storage.getSeoRobots();
      if (robotsConfig && robotsConfig.isActive && robotsConfig.content) {
        res.set('Content-Type', 'text/plain');
        res.send(robotsConfig.content);
        return;
      }
    } catch (error) {
      console.error("Error fetching robots.txt from DB:", error);
    }
    
    const baseUrl = "https://hp-chiptuningfiles.com";
    const robotsTxt = `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /admin
Disallow: /api/
Disallow: /new-file
Disallow: /orders
Disallow: /tickets
Disallow: /credits
Disallow: /profile
Disallow: /billing
Disallow: /files

Sitemap: ${baseUrl}/sitemap.xml
Sitemap: ${baseUrl}/sitemap_en.xml
Sitemap: ${baseUrl}/sitemap_de.xml
Sitemap: ${baseUrl}/sitemap_nl.xml
Sitemap: ${baseUrl}/sitemap_fr.xml
Sitemap: ${baseUrl}/sitemap_tr.xml
Sitemap: ${baseUrl}/sitemap_bs.xml
Sitemap: ${baseUrl}/sitemap_sr.xml

# LLM Crawler Information
Llms-txt: ${baseUrl}/llms.txt
`;
    res.set('Content-Type', 'text/plain');
    res.send(robotsTxt);
  });

  // =====================
  // SEO Management Admin API Routes
  // =====================

  // SEO Pages CRUD
  app.get("/api/admin/seo/pages", isAdmin, async (req, res) => {
    try {
      const pages = await storage.getAllSeoPages();
      res.json(pages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/seo/pages/:id", isAdmin, async (req, res) => {
    try {
      const page = await storage.getSeoPage(parseInt(req.params.id));
      if (!page) {
        return res.status(404).json({ message: "SEO page not found" });
      }
      res.json(page);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/seo/pages", isAdmin, async (req, res) => {
    try {
      const { pageKey, route, pageGroup, isActive, translations } = req.body;
      if (!pageKey || !route || !translations || !Array.isArray(translations)) {
        return res.status(400).json({ message: "Missing required fields: pageKey, route, translations" });
      }
      const page = await storage.createSeoPage(
        { pageKey, route, pageGroup: pageGroup || 'general', isActive: isActive !== false },
        translations
      );
      res.status(201).json(page);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/pages/:id", isAdmin, async (req, res) => {
    try {
      const { pageKey, route, pageGroup, isActive, translations } = req.body;
      const page = await storage.updateSeoPage(
        parseInt(req.params.id),
        { pageKey, route, pageGroup, isActive },
        translations
      );
      if (!page) {
        return res.status(404).json({ message: "SEO page not found" });
      }
      res.json(page);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/seo/pages/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteSeoPage(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Bulk update SEO translations
  app.post("/api/admin/seo/pages/bulk-update", isAdmin, async (req, res) => {
    try {
      const { updates } = req.body;
      if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({ message: "Updates array required" });
      }
      await storage.bulkUpdateSeoTranslations(updates);
      res.json({ success: true, updated: updates.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // SEO Rich Snippets CRUD
  app.get("/api/admin/seo/rich-snippets", isAdmin, async (req, res) => {
    try {
      const snippets = await storage.getAllSeoRichSnippets();
      res.json(snippets);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/seo/rich-snippets/:id", isAdmin, async (req, res) => {
    try {
      const snippet = await storage.getSeoRichSnippet(parseInt(req.params.id));
      if (!snippet) {
        return res.status(404).json({ message: "Rich snippet not found" });
      }
      res.json(snippet);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/seo/rich-snippets", isAdmin, async (req, res) => {
    try {
      const { snippetType, name, isActive, schemaData, applyToPages, priority } = req.body;
      if (!snippetType || !name || !schemaData) {
        return res.status(400).json({ message: "Missing required fields: snippetType, name, schemaData" });
      }
      const snippet = await storage.createSeoRichSnippet({
        snippetType,
        name,
        isActive: isActive !== false,
        schemaData,
        applyToPages: applyToPages || [],
        priority: priority || 0
      });
      res.status(201).json(snippet);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/rich-snippets/:id", isAdmin, async (req, res) => {
    try {
      const { snippetType, name, isActive, schemaData, applyToPages, priority } = req.body;
      const snippet = await storage.updateSeoRichSnippet(parseInt(req.params.id), {
        snippetType,
        name,
        isActive,
        schemaData,
        applyToPages,
        priority
      });
      if (!snippet) {
        return res.status(404).json({ message: "Rich snippet not found" });
      }
      res.json(snippet);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/seo/rich-snippets/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteSeoRichSnippet(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // SEO Defaults CRUD
  app.get("/api/admin/seo/defaults", isAdmin, async (req, res) => {
    try {
      const defaults = await storage.getAllSeoDefaults();
      res.json(defaults);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/seo/defaults/:language", isAdmin, async (req, res) => {
    try {
      const defaults = await storage.getSeoDefaultByLanguage(req.params.language);
      if (!defaults) {
        return res.status(404).json({ message: "SEO defaults not found for language" });
      }
      res.json(defaults);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/seo/defaults", isAdmin, async (req, res) => {
    try {
      const { language, defaultTitle, defaultDescription, defaultKeywords, defaultOgImage, defaultTwitterImage, titleSuffix, twitterSite, facebookAppId } = req.body;
      if (!language || !defaultTitle || !defaultDescription) {
        return res.status(400).json({ message: "Missing required fields: language, defaultTitle, defaultDescription" });
      }
      const defaults = await storage.createSeoDefault({
        language,
        defaultTitle,
        defaultDescription,
        defaultKeywords,
        defaultOgImage,
        defaultTwitterImage,
        titleSuffix: titleSuffix || ' | HP Chiptuningfiles',
        twitterSite: twitterSite || '@hpchiptuning',
        facebookAppId
      });
      res.status(201).json(defaults);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/defaults/:id", isAdmin, async (req, res) => {
    try {
      const defaults = await storage.updateSeoDefault(parseInt(req.params.id), req.body);
      if (!defaults) {
        return res.status(404).json({ message: "SEO defaults not found" });
      }
      res.json(defaults);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/seo/defaults/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteSeoDefault(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Initialize SEO pages with default content for all languages
  app.post("/api/admin/seo/pages/initialize", isAdmin, async (req, res) => {
    try {
      const languages = ['en', 'de', 'nl', 'fr', 'tr', 'bs', 'sr'];
      const defaultPages = [
        { pageKey: 'homepage', route: '/', pageGroup: 'main', title: 'HP Chiptuningfiles - Professional ECU Tuning Files', description: 'Professional ECU tuning files for all vehicle brands. Stage 1 & Stage 2 remapping, DPF/EGR/AdBlue solutions.' },
        { pageKey: 'pricing', route: '/pricing', pageGroup: 'main', title: 'HP Chiptuningfiles - Pricing & Credits', description: 'View our transparent pricing for ECU tuning files. Purchase credits and get professional tuning services.' },
        { pageKey: 'about', route: '/about', pageGroup: 'main', title: 'HP Chiptuningfiles - About Us', description: 'Learn about HP Chiptuningfiles - 20+ years of experience in professional ECU tuning.' },
        { pageKey: 'contact', route: '/contact', pageGroup: 'main', title: 'HP Chiptuningfiles - Contact Us', description: 'Get in touch with our tuning experts. 24/7 support via WhatsApp, email, and phone.' },
        { pageKey: 'faq', route: '/faq', pageGroup: 'content', title: 'HP Chiptuningfiles - FAQ', description: 'Frequently asked questions about our ECU tuning services and file delivery.' },
        { pageKey: 'dtc', route: '/dtc', pageGroup: 'content', title: 'HP Chiptuningfiles - DTC Database', description: 'Search our comprehensive DTC (Diagnostic Trouble Code) database for error code solutions.' },
        { pageKey: 'news', route: '/news', pageGroup: 'content', title: 'HP Chiptuningfiles - News', description: 'Stay updated with the latest chiptuning news and industry updates.' },
        { pageKey: 'login', route: '/login', pageGroup: 'auth', title: 'HP Chiptuningfiles - Sign In', description: 'Sign in to access your HP Chiptuningfiles dashboard and tuning files.' },
        { pageKey: 'register', route: '/register', pageGroup: 'auth', title: 'HP Chiptuningfiles - Register', description: 'Create your free HP Chiptuningfiles account to access professional ECU tuning files.' },
      ];
      
      const results = [];
      for (const pageDef of defaultPages) {
        // Check if page already exists
        const existingPages = await storage.getAllSeoPages();
        const existing = existingPages.find(p => p.pageKey === pageDef.pageKey);
        
        if (!existing) {
          // Create the page
          const page = await storage.createSeoPage({
            pageKey: pageDef.pageKey,
            route: pageDef.route,
            pageGroup: pageDef.pageGroup,
            isActive: true
          });
          
          // Create translations for all languages
          for (const lang of languages) {
            await storage.createSeoPageTranslation({
              seoPageId: page.id,
              language: lang,
              title: pageDef.title,
              description: pageDef.description,
              keywords: 'chiptuning, ECU tuning, remapping, performance tuning',
              robots: 'index, follow',
              ogType: 'website',
              twitterCard: 'summary_large_image'
            });
          }
          
          results.push(page);
        }
      }
      
      res.json({ initialized: results.length, message: `Initialized ${results.length} SEO pages with translations` });
    } catch (error: any) {
      console.error('Error initializing SEO pages:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Initialize defaults for all languages
  app.post("/api/admin/seo/defaults/initialize", isAdmin, async (req, res) => {
    try {
      const languages = ['en', 'de', 'nl', 'fr', 'tr', 'bs', 'sr'];
      const results = [];
      for (const lang of languages) {
        const existing = await storage.getSeoDefaultByLanguage(lang);
        if (!existing) {
          const created = await storage.createSeoDefault({
            language: lang,
            defaultTitle: 'HP Chiptuningfiles',
            defaultDescription: 'Professional chip tuning files for your vehicle',
            titleSuffix: ' | HP Chiptuningfiles',
            twitterSite: '@hpchiptuning'
          });
          results.push(created);
        } else {
          results.push(existing);
        }
      }
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // SEO Sitemaps CRUD
  app.get("/api/admin/seo/sitemaps", isAdmin, async (req, res) => {
    try {
      const sitemaps = await storage.getAllSeoSitemaps();
      res.json(sitemaps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/seo/sitemaps/:id", isAdmin, async (req, res) => {
    try {
      const sitemap = await storage.getSeoSitemap(parseInt(req.params.id));
      if (!sitemap) {
        return res.status(404).json({ message: "Sitemap not found" });
      }
      res.json(sitemap);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/seo/sitemaps", isAdmin, async (req, res) => {
    try {
      const { language, autoGenerate, includeImages, includeNews } = req.body;
      if (!language) {
        return res.status(400).json({ message: "Language is required" });
      }
      const sitemap = await storage.createSeoSitemap({
        language,
        autoGenerate: autoGenerate !== false,
        includeImages: includeImages !== false,
        includeNews: includeNews !== false
      });
      res.status(201).json(sitemap);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/sitemaps/:id", isAdmin, async (req, res) => {
    try {
      const sitemap = await storage.updateSeoSitemap(parseInt(req.params.id), req.body);
      if (!sitemap) {
        return res.status(404).json({ message: "Sitemap not found" });
      }
      res.json(sitemap);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/seo/sitemaps/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteSeoSitemap(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Initialize sitemaps for all languages
  app.post("/api/admin/seo/sitemaps/initialize", isAdmin, async (req, res) => {
    try {
      const languages = ['en', 'de', 'nl', 'fr', 'tr', 'bs', 'sr'];
      const results = [];
      for (const lang of languages) {
        const existing = await storage.getSeoSitemapByLanguage(lang);
        if (!existing) {
          const created = await storage.createSeoSitemap({
            language: lang,
            autoGenerate: true,
            includeImages: true,
            includeNews: true
          });
          results.push(created);
        } else {
          results.push(existing);
        }
      }
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate sitemap for language (trigger regeneration)
  app.post("/api/admin/seo/sitemaps/:id/generate", isAdmin, async (req, res) => {
    try {
      const sitemap = await storage.getSeoSitemap(parseInt(req.params.id));
      if (!sitemap) {
        return res.status(404).json({ message: "Sitemap not found" });
      }
      await storage.updateSeoSitemap(sitemap.id, { lastGenerated: new Date() });
      // Clear sitemap cache to force regeneration
      sitemapCache = null;
      res.json({ success: true, message: `Sitemap for ${sitemap.language} marked for regeneration` });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // SEO Sitemap Entries
  app.get("/api/admin/seo/sitemaps/:sitemapId/entries", isAdmin, async (req, res) => {
    try {
      const entries = await storage.getSeoSitemapEntries(parseInt(req.params.sitemapId));
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/seo/sitemap-entries", isAdmin, async (req, res) => {
    try {
      const { sitemapId, url, priority, changeFreq, isIncluded, pageType } = req.body;
      if (!sitemapId || !url) {
        return res.status(400).json({ message: "sitemapId and url are required" });
      }
      const entry = await storage.createSeoSitemapEntry({
        sitemapId,
        url,
        priority: priority || "0.5",
        changeFreq: changeFreq || 'weekly',
        isIncluded: isIncluded !== false,
        pageType: pageType || 'page'
      });
      res.status(201).json(entry);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/sitemap-entries/:id", isAdmin, async (req, res) => {
    try {
      const entry = await storage.updateSeoSitemapEntry(parseInt(req.params.id), req.body);
      if (!entry) {
        return res.status(404).json({ message: "Sitemap entry not found" });
      }
      res.json(entry);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/seo/sitemap-entries/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteSeoSitemapEntry(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Bulk update sitemap entries
  app.post("/api/admin/seo/sitemap-entries/bulk-update", isAdmin, async (req, res) => {
    try {
      const { entries } = req.body;
      if (!entries || !Array.isArray(entries)) {
        return res.status(400).json({ message: "Entries array required" });
      }
      await storage.bulkUpdateSitemapEntries(entries);
      res.json({ success: true, updated: entries.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // SEO Robots.txt
  app.get("/api/admin/seo/robots", isAdmin, async (req, res) => {
    try {
      const robots = await storage.getSeoRobots();
      res.json(robots || { content: '', isActive: false });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/seo/robots", isAdmin, async (req, res) => {
    try {
      const { content, isActive } = req.body;
      const robots = await storage.updateSeoRobots({ content, isActive });
      res.json(robots);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Public SEO API for frontend (get page SEO data by key)
  app.get("/api/seo/page/:pageKey", async (req, res) => {
    try {
      const page = await storage.getSeoPageByKey(req.params.pageKey);
      if (!page || !page.isActive) {
        return res.status(404).json({ message: "SEO page not found" });
      }
      res.json(page);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Public SEO defaults by language
  app.get("/api/seo/defaults/:language", async (req, res) => {
    try {
      const defaults = await storage.getSeoDefaultByLanguage(req.params.language);
      if (!defaults) {
        const enDefaults = await storage.getSeoDefaultByLanguage('en');
        return res.json(enDefaults || null);
      }
      res.json(defaults);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Public SEO rich snippets for a page
  app.get("/api/seo/rich-snippets/:pageKey", async (req, res) => {
    try {
      const snippets = await storage.getAllSeoRichSnippets();
      const activeSnippets = snippets.filter(s => 
        s.isActive && (s.applyToPages.includes(req.params.pageKey) || s.applyToPages.includes('*'))
      );
      res.json(activeSnippets);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ==================== ANALYTICS ROUTES ====================
  
  // Helper function to parse user agent
  function parseUserAgent(userAgent: string): { browser: string; os: string; deviceType: string } {
    let browser = 'Unknown';
    let os = 'Unknown';
    let deviceType = 'desktop';

    // Browser detection
    if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Edg')) browser = 'Edge';
    else if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Opera') || userAgent.includes('OPR')) browser = 'Opera';

    // OS detection
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac OS')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';

    // Device type detection
    if (userAgent.includes('Mobile') || userAgent.includes('Android')) deviceType = 'mobile';
    else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) deviceType = 'tablet';

    return { browser, os, deviceType };
  }

  // Track analytics event (public endpoint for frontend tracking)
  app.post("/api/analytics/track", async (req, res) => {
    try {
      const { sessionId, visitorId, eventType, pagePath, pageTitle, referrer, metadata, language } = req.body;
      
      if (!sessionId || !visitorId || !eventType) {
        return res.status(400).json({ message: "sessionId, visitorId, and eventType are required" });
      }

      const userAgent = req.headers['user-agent'] || '';
      const { browser, os, deviceType } = parseUserAgent(userAgent);
      const ipAddress = req.ip || req.headers['x-forwarded-for'] as string || 'unknown';

      // Check if session exists
      let session = await storage.getAnalyticsSession(sessionId);
      
      if (!session) {
        // Create new session
        session = await storage.createAnalyticsSession({
          sessionId,
          visitorId,
          companyId: (req.user as any)?.id || null,
          ipAddress,
          userAgent,
          language: language || req.headers['accept-language']?.split(',')[0] || 'en',
          referrer: referrer || req.headers['referer'] || null,
          deviceType,
          browser,
          os,
          isActive: true,
          lastActivityAt: new Date(),
        });
      } else {
        // Update session activity
        await storage.updateAnalyticsSession(sessionId, {
          lastActivityAt: new Date(),
          companyId: (req.user as any)?.id || session.companyId,
        });
      }

      // Create the event
      await storage.createAnalyticsEvent({
        sessionId,
        eventType,
        pagePath: pagePath || null,
        pageTitle: pageTitle || null,
        referrer: referrer || null,
        metadata: metadata || null,
      });

      // Broadcast to admin analytics channel if we have active listeners
      if (io) {
        const realtimeCount = await storage.getRealTimeVisitorCount();
        io.to('admin-analytics').emit('analytics-update', {
          type: 'event',
          realtimeVisitors: realtimeCount,
          event: { eventType, pagePath, timestamp: new Date() }
        });
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error('[Analytics] Track error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Track pricing flow event
  app.post("/api/analytics/pricing-flow", async (req, res) => {
    try {
      const { sessionId, flowType, stepName, stepNumber, action, bundleId, bundleName, bundleCredits, bundlePrice, metadata } = req.body;
      
      if (!sessionId || !flowType || !stepName || stepNumber === undefined || !action) {
        return res.status(400).json({ message: "sessionId, flowType, stepName, stepNumber, and action are required" });
      }

      await storage.createPricingFlowEvent({
        sessionId,
        companyId: (req.user as any)?.id || null,
        flowType,
        stepName,
        stepNumber,
        action,
        bundleId: bundleId || null,
        bundleName: bundleName || null,
        bundleCredits: bundleCredits?.toString() || null,
        bundlePrice: bundlePrice?.toString() || null,
        metadata: metadata || null,
      });

      // Broadcast to admin analytics channel
      if (io) {
        io.to('admin-analytics').emit('analytics-update', {
          type: 'pricing-flow',
          event: { flowType, stepName, stepNumber, action, timestamp: new Date() }
        });
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error('[Analytics] Pricing flow error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get analytics summary
  app.get("/api/admin/analytics/summary", isAdmin, async (req, res) => {
    try {
      const period = req.query.period as string || '24h';
      let since: Date;
      
      switch (period) {
        case '1h': since = new Date(Date.now() - 60 * 60 * 1000); break;
        case '24h': since = new Date(Date.now() - 24 * 60 * 60 * 1000); break;
        case '7d': since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); break;
        case '30d': since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); break;
        default: since = new Date(Date.now() - 24 * 60 * 60 * 1000);
      }

      const [
        realtimeVisitors,
        topPages,
        countries,
        languages,
        devices,
        browsers,
        pricingFlowStats,
        bundleStats,
        fileServiceStats,
        hourlyStats
      ] = await Promise.all([
        storage.getRealTimeVisitorCount(),
        storage.getPageViewCounts(since),
        storage.getCountryStats(since),
        storage.getLanguageStats(since),
        storage.getDeviceStats(since),
        storage.getBrowserStats(since),
        storage.getPricingFlowStats(since),
        storage.getBundlePurchaseStats(since),
        storage.getFileServiceStats(since),
        storage.getHourlyVisitorStats(since)
      ]);

      res.json({
        realtimeVisitors,
        period,
        topPages,
        countries,
        languages,
        devices,
        browsers,
        pricingFlow: pricingFlowStats,
        bundleStats,
        fileServiceStats,
        hourlyStats
      });
    } catch (error: any) {
      console.error('[Analytics] Summary error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get pricing flow funnel
  app.get("/api/admin/analytics/funnel", isAdmin, async (req, res) => {
    try {
      const period = req.query.period as string || '7d';
      let since: Date;
      
      switch (period) {
        case '24h': since = new Date(Date.now() - 24 * 60 * 60 * 1000); break;
        case '7d': since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); break;
        case '30d': since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); break;
        default: since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      }

      const rawFunnel = await storage.getPricingFlowFunnel(since);
      
      // Step names for display
      const stepLabels: Record<string, string> = {
        'tuning': '1. Tuning Selection',
        'options': '2. Options',
        'checkout': '3. Checkout',
        'complete': '4. Complete'
      };
      
      // Calculate drop-offs between steps
      const funnel = rawFunnel.map((step, index) => {
        const nextStep = rawFunnel[index + 1];
        const dropoff = nextStep ? Math.max(0, step.count - nextStep.count) : 0;
        const dropoffRate = step.count > 0 ? (dropoff / step.count) * 100 : 0;
        
        return {
          step: stepLabels[step.stepName] || step.stepName,
          stepNumber: step.stepNumber,
          count: step.count,
          dropoff,
          dropoffRate: Math.round(dropoffRate * 10) / 10,
          bounceCount: step.bounceCount
        };
      });
      
      res.json({ period, funnel });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get active sessions (real-time visitors list)
  app.get("/api/admin/analytics/active-sessions", isAdmin, async (req, res) => {
    try {
      const sessions = await storage.getActiveSessionsList();
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Socket.io: Admin analytics room
  if (io) {
    io.on('connection', (socket) => {
      socket.on('join-admin-analytics', async () => {
        const req = socket.request as any;
        const user = req.user;
        
        // Fallback: try to get user from session if not populated by middleware
        let adminUser = user;
        if (!adminUser && req.session?.passport?.user) {
          adminUser = await storage.getCompany(req.session.passport.user);
        }
        
        if (adminUser?.isAdmin) {
          socket.join('admin-analytics');
          console.log(`[Analytics] Admin ${adminUser.email} joined analytics room`);
          
          // Send initial data
          const realtimeCount = await storage.getRealTimeVisitorCount();
          socket.emit('analytics-update', { type: 'init', realtimeVisitors: realtimeCount });
        } else {
          console.log(`[Analytics] Non-admin attempted to join analytics room`);
        }
      });

      socket.on('leave-admin-analytics', () => {
        socket.leave('admin-analytics');
      });
    });
  }

  // Periodic cleanup of inactive sessions (mark as inactive after 10 minutes)
  setInterval(async () => {
    try {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const count = await storage.markInactiveSessions(tenMinutesAgo);
      if (count > 0) {
        console.log(`[Analytics] Marked ${count} sessions as inactive`);
      }
    } catch (error) {
      console.error('[Analytics] Cleanup error:', error);
    }
  }, 60000); // Run every minute

  // =============================================
  // MailerLite Integration Routes
  // =============================================

  app.get("/api/admin/mailerlite/status", isAdmin, async (req, res) => {
    try {
      res.json({ 
        configured: mailerliteService.isConfigured(),
        message: mailerliteService.isConfigured() 
          ? "MailerLite is connected" 
          : "MailerLite API key not configured"
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/mailerlite/groups", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      const groups = await mailerliteService.getGroups();
      res.json(groups);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/mailerlite/groups", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Group name is required" });
      }
      const group = await mailerliteService.createGroup(name);
      res.json(group);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/mailerlite/sync-all", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      const { groupId } = req.body;
      
      const companies = await storage.getAllCompanies();
      const subscribers = companies
        .filter(c => c.email && c.status === 'active')
        .map(c => ({
          email: c.email,
          fields: {
            name: (c.contactPerson || c.name) ?? undefined,
            company: c.name ?? undefined,
            phone: c.phone ?? undefined,
          },
        }));
      
      const result = await mailerliteService.bulkAddSubscribers(subscribers, groupId);
      res.json({
        message: `Synced ${result.success} customers to MailerLite`,
        ...result
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/mailerlite/sync-single", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      const { companyId, groupId } = req.body;
      
      const company = await storage.getCompany(companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      const result = await mailerliteService.addSubscriber({
        email: company.email,
        fields: {
          name: (company.contactPerson || company.name) ?? undefined,
          company: company.name ?? undefined,
          phone: company.phone ?? undefined,
        },
        groups: groupId ? [groupId] : undefined,
      });
      
      res.json({ message: "Customer synced to MailerLite", result });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/mailerlite/export-preview", isAdmin, async (req, res) => {
    try {
      const companies = await storage.getAllCompanies();
      const exportData = companies
        .filter(c => c.email && c.status === 'active')
        .map(c => ({
          email: c.email,
          name: c.contactPerson || c.name,
          company: c.name,
          phone: c.phone || '',
          creditBalance: c.creditBalance,
          createdAt: c.createdAt,
        }));
      
      res.json({
        count: exportData.length,
        preview: exportData.slice(0, 10),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/mailerlite/create-christmas-campaign", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      
      const templatePath = path.join(process.cwd(), "server/email-templates/christmas-double-credits.html");
      const htmlContent = await fs.promises.readFile(templatePath, "utf-8");
      
      const plainText = `
MERRY CHRISTMAS! 🎄

DOUBLE CREDITS PROMOTION - December 25-28, 2025

Every credit you purchase = DOUBLE the credits!

CREDIT PACKAGES:
• Buy 1 credit (€55) → Get 2 credits!
• Buy 5 credits (€275) → Get 10 credits! (10% OFF)
• Buy 10 credits (€550) → Get 20 credits! (15% OFF) - MOST POPULAR
• Buy 25 credits (€1,375) → Get 50 credits! (20% OFF)
• Buy 50 credits (€2,750) → Get 100 credits! (25% OFF)
• Buy 100 credits (€5,500) → Get 200 credits! (30% OFF) - BEST VALUE

⏰ Offer ends December 28th at midnight!

🔗 Claim your double credits: https://hp-chiptuningfiles.com/auth?redirect=/credits

Thank you for an amazing year!
— Sedat & The HP Chiptuningfiles Team

---
HP Chiptuningfiles - Professional ECU Tuning Services
Visit: https://hp-chiptuningfiles.com

Unsubscribe: {$unsubscribe}
      `.trim();
      
      const campaign = await mailerliteService.createCampaignDraft({
        name: "Christmas Double Credits 2025",
        subject: "🎄 DOUBLE CREDITS - Our Christmas Gift to You! 🎁",
        fromEmail: "info@hp-chiptuningfiles.com",
        fromName: "HP Chiptuningfiles",
        htmlContent: htmlContent,
        plainText: plainText,
      });
      
      res.json({ 
        message: "Christmas campaign created successfully in MailerLite!",
        campaign: campaign,
        note: "The campaign is saved as a draft. Go to MailerLite to review and send it."
      });
    } catch (error: any) {
      console.error("Create Christmas campaign error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/mailerlite/campaigns", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      const campaigns = await mailerliteService.getCampaigns();
      res.json(campaigns);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/mailerlite/create-last-call-campaign", isAdmin, async (req, res) => {
    try {
      if (!mailerliteService.isConfigured()) {
        return res.status(400).json({ message: "MailerLite is not configured" });
      }
      
      const templatePath = path.join(process.cwd(), "server/email-templates/double-credits-last-call.html");
      const htmlContent = await fs.promises.readFile(templatePath, "utf-8");
      
      const plainText = `
LAST CALL - DOUBLE CREDITS ENDS TONIGHT!

Time is running out! Our Christmas Double Credits promotion ends at MIDNIGHT tonight (CET).

This is your LAST CHANCE to get double the credits on every purchase. After midnight, prices return to normal and this offer will NOT come back this year.

WHAT YOU GET TODAY:
• Buy 10 Credits → Get 20 Credits
• Buy 25 Credits → Get 50 Credits
• Buy 50 Credits → Get 100 Credits
• Buy 100 Credits → Get 200 Credits

WARNING: This offer expires at midnight tonight (CET). Once it's gone, credits will cost DOUBLE what they cost today. We will NOT extend this promotion.

Claim your double credits now: https://portal.hpchiptuningfiles.com/pricing

Questions? Reply to this email or contact us at info@hpchiptuningfiles.com

---
HP Chiptuningfiles - Professional Chiptuning File Service

Unsubscribe: {$unsubscribe}
      `.trim();
      
      const campaign = await mailerliteService.createCampaignDraft({
        name: "LAST CALL - Double Credits Ends Tonight",
        subject: "⏰ FINAL HOURS: Double Credits Ends at MIDNIGHT Tonight!",
        fromEmail: "info@hp-chiptuningfiles.com",
        fromName: "HP Chiptuningfiles",
        htmlContent: htmlContent,
        plainText: plainText,
      });
      
      res.json({ 
        message: "Last Call campaign created successfully in MailerLite!",
        campaign: campaign,
        note: "The campaign is saved as a draft. Go to MailerLite → Campaigns → Drafts to review and send it."
      });
    } catch (error: any) {
      console.error("Create Last Call campaign error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Changelog routes - public
  app.get("/api/changelog", async (req, res) => {
    try {
      const entries = await storage.getAllChangelogEntries();
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Changelog routes - admin
  app.get("/api/admin/changelog", isAdmin, async (req, res) => {
    try {
      const entries = await storage.getAllChangelogEntries();
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get pending changelog suggestions from database
  app.get("/api/admin/changelog/suggestions", isAdmin, async (req, res) => {
    try {
      const suggestions = await storage.getPendingChangelogSuggestions();
      res.json({ suggestions });
    } catch (error: any) {
      console.error("Get changelog suggestions error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Generate changelog suggestions from recent git commits using AI
  app.post("/api/admin/changelog/generate", isAdmin, async (req, res) => {
    try {
      // First, try local git (works in development)
      let commits: { hash: string; message: string; date: string }[] = [];
      
      try {
        const { exec } = await import("child_process");
        const { promisify } = await import("util");
        const execAsync = promisify(exec);
        const { stdout } = await execAsync('git log --oneline -30 --format="%H|%s|%ad" --date=short 2>/dev/null');
        commits = stdout.trim().split('\n').filter(line => line.trim()).map(line => {
          const parts = line.split('|');
          return { hash: parts[0], message: parts[1], date: parts[2] };
        });
      } catch (gitError: any) {
        console.log("Git not available locally, trying GitHub API...");
      }

      // If no commits from local git, try GitHub API
      if (commits.length === 0) {
        const githubToken = process.env.GITHUB_TOKEN;
        const githubRepo = process.env.GITHUB_REPO;
        
        console.log(`[Changelog] GitHub config: token=${githubToken ? 'present' : 'missing'}, repo=${githubRepo || 'not set'}`);
        
        if (githubToken && githubRepo) {
          try {
            console.log(`[Changelog] Fetching commits from GitHub: ${githubRepo}`);
            const response = await fetch(`https://api.github.com/repos/${githubRepo}/commits?per_page=30`, {
              headers: {
                'Authorization': `Bearer ${githubToken}`,
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'HP-Chiptuningfiles-Changelog'
              }
            });
            
            if (response.ok) {
              const data = await response.json();
              commits = data.map((c: any) => ({
                hash: c.sha,
                message: c.commit.message.split('\n')[0],
                date: c.commit.author.date.split('T')[0]
              }));
              console.log(`[Changelog] Fetched ${commits.length} commits from GitHub`);
            } else {
              const errorText = await response.text();
              console.log(`[Changelog] GitHub API error ${response.status}: ${errorText}`);
            }
          } catch (apiError: any) {
            console.log("[Changelog] GitHub API error:", apiError.message);
          }
        } else {
          console.log("[Changelog] Missing GitHub configuration - token or repo not set");
        }
      }

      if (commits.length === 0) {
        return res.json({ 
          suggestions: [], 
          message: "No commit history available. Add GITHUB_TOKEN and GITHUB_REPO secrets to enable this feature in production." 
        });
      }

      // Get already processed commit hashes
      const processedHashes = await storage.getProcessedCommitHashes();
      const processedSet = new Set(processedHashes);
      
      // Filter out already processed and internal/technical commits
      const relevantCommits = commits.filter(commit => {
        const message = commit.message.toLowerCase();
        // Skip already processed
        if (processedSet.has(commit.hash.substring(0, 7))) return false;
        // Skip too short messages
        if (message.length < 10) return false;
        // Skip internal/technical commits that don't affect customers
        const internalPatterns = [
          'published your app',
          'saved progress',
          'migration',
          'merge',
          'refactor',
          'cleanup',
          'lint',
          'format',
          'typo',
          'wip',
          'debug',
          'console.log',
          'todo',
          'test',
          'config',
          'replit',
          'checkpoint',
          'fix lsp',
          'fix type',
          'type error',
          'typescript',
          'eslint',
          'prettier',
          'deps',
          'dependencies',
          'package.json',
          'package-lock',
          'node_modules',
          '.gitignore',
          'readme',
          'documentation only',
          'internal',
          'backend only',
          'server only',
          'code review',
          'pr feedback',
        ];
        return !internalPatterns.some(pattern => message.includes(pattern));
      });

      if (relevantCommits.length === 0) {
        return res.json({ suggestions: [], message: "No new commits to process" });
      }

      // Take the most recent 10 relevant commits
      const commitsToProcess = relevantCommits.slice(0, 10);
      
      const prompt = `You are a customer-facing changelog writer for HP Chiptuningfiles, a professional car tuning file service platform for automotive professionals.

IMPORTANT: ONLY include changes that DIRECTLY benefit or affect customers. 

Customer-facing changes include:
- New features customers can use (new pages, new functionality, new payment options)
- UI/UX improvements customers will notice (design changes, better navigation, mobile improvements)
- Performance improvements customers will experience (faster loading, better reliability)
- Bug fixes that were affecting customer experience
- New language/translation support
- Pricing or credit system changes

SKIP and DO NOT include:
- Internal code refactoring or cleanup
- Backend-only changes not visible to customers
- Developer tooling, configs, or infrastructure
- Database migrations or schema changes
- Security patches (mention only if customer action needed)
- Documentation updates
- Test additions or fixes
- Dependency updates
- Admin-only features

Git commits to process:
${commitsToProcess.map((c, i) => `${i + 1}. [${c.hash.substring(0, 7)}] ${c.message} (${c.date})`).join('\n')}

For ONLY the customer-facing commits, generate:
1. A clear, benefit-focused title (max 60 characters) - explain the benefit to the customer
2. A brief description (1-2 sentences) written for non-technical users
3. A category: "New Feature", "Improvement", "Bug Fix", or "Other"

Respond in JSON format:
{
  "entries": [
    {
      "title": "Customer-friendly title",
      "description": "Brief description of the benefit to customers",
      "category": "New Feature|Improvement|Bug Fix|Other",
      "commitHash": "first 7 chars of commit hash from above",
      "originalMessage": "original commit message"
    }
  ]
}

Return an EMPTY entries array if none of the commits are customer-facing. Be strict - when in doubt, leave it out.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return res.json({ suggestions: [] });
      }

      const parsed = JSON.parse(content);
      const entries = parsed.entries || [];
      
      // Store suggestions in database
      const savedSuggestions = [];
      for (const entry of entries) {
        try {
          const saved = await storage.createChangelogSuggestion({
            commitHash: entry.commitHash,
            originalMessage: entry.originalMessage,
            title: entry.title,
            description: entry.description,
            category: entry.category,
            status: "pending"
          });
          savedSuggestions.push(saved);
        } catch (saveError: any) {
          console.log("Error saving suggestion:", saveError.message);
        }
      }
      
      res.json({ suggestions: savedSuggestions, newCount: savedSuggestions.length });
    } catch (error: any) {
      console.error("Generate changelog suggestions error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Accept a changelog suggestion (create entry and mark as accepted)
  app.post("/api/admin/changelog/suggestions/:id/accept", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const suggestions = await storage.getPendingChangelogSuggestions();
      const suggestion = suggestions.find(s => s.id === id);
      
      if (!suggestion) {
        return res.status(404).json({ message: "Suggestion not found" });
      }
      
      // Create changelog entry
      const entry = await storage.createChangelogEntry({
        title: suggestion.title,
        description: suggestion.description,
        category: suggestion.category,
        publishedAt: new Date()
      });
      
      // Mark suggestion as accepted
      await storage.updateChangelogSuggestionStatus(id, "accepted");
      
      res.json({ entry });
    } catch (error: any) {
      console.error("Accept suggestion error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Dismiss a changelog suggestion
  app.post("/api/admin/changelog/suggestions/:id/dismiss", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.updateChangelogSuggestionStatus(id, "dismissed");
      res.json({ success: true });
    } catch (error: any) {
      console.error("Dismiss suggestion error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/changelog", isAdmin, async (req, res) => {
    try {
      const { insertChangelogEntrySchema } = await import("@shared/schema");
      const data = insertChangelogEntrySchema.parse(req.body);
      const entry = await storage.createChangelogEntry(data);
      res.status(201).json(entry);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/admin/changelog/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.updateChangelogEntry(id, req.body);
      if (!entry) {
        return res.status(404).json({ message: "Changelog entry not found" });
      }
      res.json(entry);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/admin/changelog/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteChangelogEntry(id);
      if (!deleted) {
        return res.status(404).json({ message: "Changelog entry not found" });
      }
      res.json({ message: "Changelog entry deleted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Export changelog entries as JSON (for syncing dev to production)
  app.get("/api/admin/changelog/export", isAdmin, async (req, res) => {
    try {
      const entries = await storage.getAllChangelogEntries();
      res.json({ 
        exportedAt: new Date().toISOString(),
        count: entries.length,
        entries: entries.map(e => ({
          title: e.title,
          description: e.description,
          category: e.category,
          version: e.version,
          publishedAt: e.publishedAt
        }))
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Import changelog entries from JSON (for syncing dev to production)
  app.post("/api/admin/changelog/import", isAdmin, async (req, res) => {
    try {
      const { entries } = req.body;
      if (!Array.isArray(entries)) {
        return res.status(400).json({ message: "Invalid import format: entries array required" });
      }

      const existingEntries = await storage.getAllChangelogEntries();
      const existingTitles = new Set(existingEntries.map(e => e.title));
      
      let imported = 0;
      let skipped = 0;
      
      for (const entry of entries) {
        if (existingTitles.has(entry.title)) {
          skipped++;
          continue;
        }
        
        await storage.createChangelogEntry({
          title: entry.title,
          description: entry.description,
          category: entry.category,
          version: entry.version || null,
          publishedAt: entry.publishedAt ? new Date(entry.publishedAt) : new Date()
        });
        imported++;
      }
      
      res.json({ 
        success: true, 
        imported, 
        skipped,
        message: `Imported ${imported} entries, skipped ${skipped} duplicates`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
