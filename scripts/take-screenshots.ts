/**
 * Screenshot automation script for capturing real platform screenshots.
 * 
 * Required environment variables:
 *   SCREENSHOT_ADMIN_EMAIL - Admin account email for authentication
 *   SCREENSHOT_ADMIN_PASSWORD - Admin account password for authentication
 *   SCREENSHOT_BASE_URL - (optional) Base URL, defaults to http://localhost:5000
 * 
 * Usage:
 *   SCREENSHOT_ADMIN_EMAIL=admin@example.com SCREENSHOT_ADMIN_PASSWORD=secret npx tsx scripts/take-screenshots.ts
 */
import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';

const BASE_URL = process.env.SCREENSHOT_BASE_URL || 'http://localhost:5000';
const OUTPUT_DIR = path.join(process.cwd(), 'client/public/platform');
const ADMIN_EMAIL = process.env.SCREENSHOT_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.SCREENSHOT_ADMIN_PASSWORD || '';

const pages = [
  { url: '/admin', filename: 'admin-dashboard.png', name: 'Admin Dashboard' },
  { url: '/admin/file-services', filename: 'admin-file-services.png', name: 'Admin File Services' },
  { url: '/admin/companies', filename: 'admin-companies.png', name: 'Admin Companies' },
  { url: '/admin/invoices', filename: 'admin-invoices.png', name: 'Admin Invoices' },
  { url: '/dashboard', filename: 'customer-dashboard.png', name: 'Customer Dashboard' },
  { url: '/files/new', filename: 'customer-file-upload.png', name: 'Customer File Upload' },
  { url: '/files', filename: 'customer-orders.png', name: 'Customer Orders' },
];

async function takeScreenshots() {
  console.log('Starting screenshot capture...');
  
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  console.log('Navigating to login page...');
  await page.goto(`${BASE_URL}/auth`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(resolve => setTimeout(resolve, 2000));

  const loginPath = path.join(OUTPUT_DIR, 'login-page.png');
  await page.screenshot({ path: loginPath, fullPage: false });
  console.log(`Captured: Login Page -> ${loginPath}`);

  try {
    console.log('Attempting to log in (multi-step auth)...');
    
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('SCREENSHOT_ADMIN_EMAIL and SCREENSHOT_ADMIN_PASSWORD environment variables are required');
    }
    
    // Step 1: Enter email
    await page.waitForSelector('[data-testid="input-email"]', { timeout: 5000 });
    const emailInput = await page.$('[data-testid="input-email"]');
    if (emailInput) {
      await emailInput.click({ clickCount: 3 });
      await emailInput.type(ADMIN_EMAIL);
      console.log('Email entered');
    }
    
    // Click the email submit button (continue/next button)
    await new Promise(resolve => setTimeout(resolve, 500));
    const continueButton = await page.$('button[type="submit"]');
    if (continueButton) {
      console.log('Clicking continue button...');
      await continueButton.click();
    }
    
    // Wait for the password step to appear
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 2: Enter password (should now be visible)
    await page.waitForSelector('[data-testid="input-password"]', { timeout: 10000 });
    const passwordInput = await page.$('[data-testid="input-password"]');
    if (passwordInput) {
      await passwordInput.click();
      await passwordInput.type(ADMIN_PASSWORD);
      console.log('Password entered');
    }
    
    // Click login button
    await new Promise(resolve => setTimeout(resolve, 500));
    const loginButton = await page.$('button[type="submit"]');
    if (loginButton) {
      console.log('Clicking login button...');
      await loginButton.click();
    }
    
    // Wait for navigation after login
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    // Check current URL
    const currentUrl = page.url();
    console.log(`Current URL after login: ${currentUrl}`);
    
    if (currentUrl.includes('/dashboard') || currentUrl.includes('/admin')) {
      console.log('Login successful!');
    } else {
      console.log('Login may have failed');
    }
    
  } catch (e: any) {
    console.log('Login attempt error:', e.message);
  }

  // Take screenshots of each page
  for (const pageInfo of pages) {
    try {
      console.log(`Capturing: ${pageInfo.name}...`);
      await page.goto(`${BASE_URL}${pageInfo.url}`, { 
        waitUntil: 'networkidle2', 
        timeout: 30000 
      });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const outputPath = path.join(OUTPUT_DIR, pageInfo.filename);
      await page.screenshot({ path: outputPath, fullPage: false });
      console.log(`Captured: ${pageInfo.name} -> ${outputPath}`);
      console.log(`  URL: ${page.url()}`);
      
    } catch (error: any) {
      console.error(`Error capturing ${pageInfo.name}:`, error.message);
    }
  }

  await browser.close();
  console.log('Screenshot capture complete!');
}

takeScreenshots().catch(console.error);
