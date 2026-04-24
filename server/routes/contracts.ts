import express from 'express';
import * as crypto from 'node:crypto';
import { db } from '../db/index.ts';
import { contracts, clients, companies, proposals, settings } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { getBrowser } from '../services/pdf.ts';
import { eq, desc } from 'drizzle-orm';
import type { ContractData } from '../types.ts';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const { clientId } = req.query;
  try {
    let query = db.select().from(contracts).orderBy(desc(contracts.createdAt));
    
    if (clientId) {
      query = db.select().from(contracts).where(eq(contracts.clientId, clientId as string)).orderBy(desc(contracts.createdAt)) as any;
    }
    
    const rows = await query;
    const items = rows.map((r: any) => ({
      ...r,
      payload: r.payload ? JSON.parse(r.payload) : null,
    }));
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const results = await db.select().from(contracts).where(eq(contracts.id, req.params.id)).limit(1);
    const row = results[0] as any;
    if (!row) return res.status(404).json({ error: 'Contrato não encontrado' });
    
    const contract = {
      ...row,
      payload: row.payload ? JSON.parse(row.payload) : null,
    };
    res.json(contract);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  const { clientId, companyId, proposalId, type, status, version, startDate, endDate, paymentDay, contractTerm, monthlyValue, notes, payload } = req.body;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const payloadStr = payload ? JSON.stringify(payload) : null;

  try {
    await db.insert(contracts).values({
      id, 
      clientId, 
      companyId, 
      proposalId: proposalId || null, 
      type: type || null, 
      status: status || 'draft', 
      version: version || 1, 
      startDate: startDate || null, 
      endDate: endDate || null, 
      paymentDay: paymentDay || null, 
      contractTerm: contractTerm || null, 
      monthlyValue: monthlyValue || 0, 
      notes: notes || null, 
      payload: payloadStr, 
      createdAt: now, 
      updatedAt: now
    });
    res.json({ id, success: true });
  } catch (err: any) {
    console.error("SQL ERROR IN POST /api/contracts", err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const { clientId, companyId, proposalId, type, status, version, startDate, endDate, paymentDay, contractTerm, monthlyValue, notes, payload } = req.body;
  const now = new Date().toISOString();
  const payloadStr = payload ? JSON.stringify(payload) : null;

  try {
    await db.update(contracts)
      .set({
        clientId, 
        companyId, 
        proposalId: proposalId || null, 
        type: type || null, 
        status: status || 'draft', 
        version: version || 1, 
        startDate: startDate || null, 
        endDate: endDate || null, 
        paymentDay: paymentDay || null, 
        contractTerm: contractTerm || null, 
        monthlyValue: monthlyValue || 0, 
        notes: notes || null, 
        payload: payloadStr, 
        updatedAt: now
      })
      .where(eq(contracts.id, req.params.id));
    
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.delete(contracts).where(eq(contracts.id, req.params.id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/generate-contract-pdf', async (req, res) => {
  const data = req.body as ContractData;
  console.log('[PDF] Received contract data for generation:', { clientId: data.clientId, companyId: data.companyId });
  const tempId = `temp-pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  let page: any = null;

  try {
    // Fetch client and company to include in bundle
    const [client] = data.clientId ? await db.select().from(clients).where(eq(clients.id, data.clientId)).limit(1) : [null];
    const [company] = data.companyId ? await db.select().from(companies).where(eq(companies.id, data.companyId)).limit(1) : [null];

    // Ensure companyId is valid to prevent FOREIGN KEY constraint failed
    const validCompanyId = company ? company.id : null;

    // We reuse the proposals table as a temporary storage for the contract data 
    // to allow the frontend renderer to fetch it via the same API it uses for proposals.
    const bundle = {
      meta: {
        companyId: validCompanyId,
        clientName: client?.name || 'Contrato Trontec',
        pdfFileName: 'contrato.pdf'
      },
      contract: data,
      client: client || null,
      company: company || null
    };

    await db.insert(proposals).values({
      id: tempId, 
      companyId: validCompanyId, 
      data: JSON.stringify(bundle), 
      createdAt: now
    });

    const browser = await getBrowser();
    page = await browser.newPage();

    page.on('dialog', async (dialog: any) => {
      console.error(`[PDF] Browser dialog during contract render: ${dialog.message()}`);
      await dialog.dismiss();
    });

    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.emulateMediaType('print');
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3030';
    const targetUrl = `${frontendUrl}/?id=${tempId}&mode=contract&print=true`;
    
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('.contract-print-root', { timeout: 25000 });
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="contrato.pdf"`);
    
    await db.delete(proposals).where(eq(proposals.id, tempId));
    return res.send(Buffer.from(pdf));
  } catch (error: any) {
    console.error('[PDF] Contract PDF generation error:', error);
    try { 
      await db.delete(proposals).where(eq(proposals.id, tempId));
    } catch {}
    return res.status(500).json({ error: 'Failed to generate PDF', details: error.message, stack: error.stack });
  } finally {
    if (page) {
      await page.close().catch((e: any) => console.error('[PDF] Error closing page:', e));
    }
  }
});

export default router;
