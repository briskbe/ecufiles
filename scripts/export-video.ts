import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';

const BASE_URL = process.env.VIDEO_BASE_URL || 'http://localhost:5000';
const OUTPUT_DIR = path.join(process.cwd(), 'video-frames');
const OUTPUT_VIDEO = path.join(process.cwd(), 'uploads', 'hp-chiptuningfiles-promo.mp4');
const FPS = 30;
const TOTAL_DURATION_MS = 5000 + 4000 + 5000 + 4500 + 4000 + 5000 + 4000;
const TOTAL_FRAMES = Math.ceil((TOTAL_DURATION_MS / 1000) * FPS);
const FRAME_INTERVAL = 1000 / FPS;

async function exportVideo() {
  console.log(`Video export starting...`);
  console.log(`Total duration: ${(TOTAL_DURATION_MS / 1000).toFixed(1)}s, ${TOTAL_FRAMES} frames at ${FPS}fps`);

  if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true });
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const uploadsDir = path.dirname(OUTPUT_VIDEO);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--allow-file-access-from-files',
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  await page.exposeFunction('startRecording', () => {
    console.log('Recording signal: START');
  });

  await page.exposeFunction('stopRecording', () => {
    console.log('Recording signal: STOP (first pass complete)');
  });

  console.log('Loading promo page...');
  await page.goto(`${BASE_URL}/promo`, { waitUntil: 'networkidle2', timeout: 60000 });

  console.log('Waiting for animations to initialize...');
  await new Promise(resolve => setTimeout(resolve, 4000));

  console.log('Navigating to fresh start for clean recording...');
  await page.evaluate(() => {
    window.location.href = window.location.href;
  });
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(resolve => setTimeout(resolve, 2000));

  console.log('Capturing frames...');
  const startTime = Date.now();
  let frameCount = 0;

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const frameNum = String(i).padStart(6, '0');
    const framePath = path.join(OUTPUT_DIR, `frame_${frameNum}.png`);
    
    await page.screenshot({ path: framePath, type: 'png' });
    frameCount++;
    
    if (i % (FPS * 5) === 0) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const progress = ((i / TOTAL_FRAMES) * 100).toFixed(0);
      console.log(`  Frame ${i}/${TOTAL_FRAMES} (${progress}%) - ${elapsed}s elapsed`);
    }

    await new Promise(resolve => setTimeout(resolve, FRAME_INTERVAL));
  }

  const captureTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`Captured ${frameCount} frames in ${captureTime}s`);

  await browser.close();

  console.log('Encoding video with ffmpeg...');
  const ffmpegCmd = [
    'ffmpeg', '-y',
    '-framerate', String(FPS),
    '-i', path.join(OUTPUT_DIR, 'frame_%06d.png'),
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    '-vf', 'scale=1920:1080',
    OUTPUT_VIDEO,
  ].join(' ');

  console.log(`Running: ${ffmpegCmd}`);
  execSync(ffmpegCmd, { stdio: 'inherit', timeout: 120000 });

  const stats = fs.statSync(OUTPUT_VIDEO);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
  console.log(`\nVideo exported successfully!`);
  console.log(`  Output: ${OUTPUT_VIDEO}`);
  console.log(`  Size: ${sizeMB} MB`);
  console.log(`  Resolution: 1920x1080`);
  console.log(`  Duration: ~${(TOTAL_DURATION_MS / 1000).toFixed(1)}s`);

  console.log('Cleaning up frames...');
  fs.rmSync(OUTPUT_DIR, { recursive: true });
  console.log('Done!');
}

exportVideo().catch((err) => {
  console.error('Export failed:', err);
  process.exit(1);
});
