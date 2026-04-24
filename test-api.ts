import puppeteer from 'puppeteer-core';
import { resolveBrowserPath } from './server/services/pdf.ts';

async function run() {
  try {
    const res = await fetch('http://127.0.0.1:4001/api/contracts/generate-contract-pdf', { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ 
        clientId: '', 
        companyId: '' 
      }) 
    });
    
    console.log(res.status);
    console.log(await res.text());
  } catch(e) {
    console.error('ERROR:', e);
  }
}
run();