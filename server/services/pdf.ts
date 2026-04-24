import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

let browserInstance: any = null;
let browserPromise: Promise<any> | null = null;

export const resolveBrowserPath = () => {
  const fromEnv = process.env.PUPPETEER_EXECUTABLE_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) {
    return fromEnv;
  }

  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];

  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
};

export async function getBrowser() {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  if (browserPromise) {
    return browserPromise;
  }

  browserPromise = (async () => {
    const executablePath = resolveBrowserPath();
    if (!executablePath) {
      throw new Error('Browser executable not found');
    }

    console.log('[Puppeteer] Launching new browser instance...');
    const browser = await puppeteer.launch({
      headless: true,
      executablePath,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
    });

    browser.on('disconnected', () => {
      console.warn('[Puppeteer] Browser disconnected.');
      browserInstance = null;
      browserPromise = null;
    });

    browserInstance = browser;
    return browser;
  })();

  return browserPromise;
}

export const closeBrowser = async () => {
  if (browserInstance) {
    try {
      console.log('[SHUTDOWN] Closing Puppeteer browser...');
      await browserInstance.close();
      console.log('[SHUTDOWN] Puppeteer closed.');
    } catch (e) {
      console.error('[SHUTDOWN] Error closing Puppeteer:', e);
    }
  }
};
