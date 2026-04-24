import puppeteer from 'puppeteer-core';
import { resolveBrowserPath } from './server/services/pdf.ts';

async function run() {
  try {
    const p = resolveBrowserPath();
    console.log('Path:', p);
    const browser = await puppeteer.launch({ headless: true, executablePath: p, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    console.log('Navigating...');
    await page.goto('http://127.0.0.1:3030/', { waitUntil: 'domcontentloaded', timeout: 10000 });
    console.log('Goto success');
    await browser.close();
  } catch(e) {
    console.error('ERROR:', e);
  }
}
run();