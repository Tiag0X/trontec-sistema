import express from 'express';
import { db } from '../db/index.ts';
import { proposals, leads } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import type { ProposalData } from '../types.ts';
import { getBrowser } from '../services/pdf.ts';
import { eq, desc, sql } from 'drizzle-orm';

const router = express.Router();

const hasKeys = (obj: any, keys: string[]) => keys.every((k) => obj && typeof obj === 'object' && k in obj);

const validateProposal = (payload: any): payload is ProposalData => {
  if (!hasKeys(payload, ['meta', 'nav', 'hero', 'presentation', 'understanding', 'solution', 'scope', 'differentials', 'benefits', 'responsibilities', 'investment', 'closing'])) {
    return false;
  }
  return true;
};

router.post('/', requireAuth, async (req, res) => {
  const data = req.body;
  if (!validateProposal(data)) {
    return res.status(400).json({ error: 'Invalid proposal structure' });
  }

  const leadId = data.meta?.leadId;
  if (!leadId) {
    return res.status(400).json({ error: 'É obrigatório selecionar um cliente (lead) válido do CRM.' });
  }

  try {
    const leadExists = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, leadId)).limit(1);
    if (leadExists.length === 0) {
      return res.status(400).json({ error: 'É obrigatório selecionar um cliente (lead) válido do CRM.' });
    }

    const createdAt = new Date().toISOString();
    
    // Retry loop for ID collision (standard in project)
    for (let i = 0; i < 3; i++) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await db.insert(proposals).values({
          id, 
          companyId: data.meta?.companyId || null, 
          data: JSON.stringify(data), 
          createdAt: createdAt
        });
        return res.json({ id });
      } catch (err: any) {
        if (i === 2) throw err;
        continue;
      }
    }
  } catch (err) {
    console.error('Error POST /api/proposals:', err);
    return res.status(500).json({ error: 'Failed to save proposal' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const data = req.body;
  if (!validateProposal(data)) {
    return res.status(400).json({ error: 'Invalid proposal structure' });
  }

  const leadId = data.meta?.leadId;
  if (!leadId) {
    return res.status(400).json({ error: 'É obrigatório selecionar um cliente (lead) válido do CRM.' });
  }

  try {
    const leadExists = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, leadId)).limit(1);
    if (leadExists.length === 0) {
      return res.status(400).json({ error: 'É obrigatório selecionar um cliente (lead) válido do CRM.' });
    }

    const proposalExists = await db.select({ id: proposals.id }).from(proposals).where(eq(proposals.id, id)).limit(1);
    if (proposalExists.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }

    await db.update(proposals)
      .set({
        companyId: data.meta?.companyId || null, 
        data: JSON.stringify(data)
      })
      .where(eq(proposals.id, id));
      
    return res.json({ id });
  } catch (err) {
    console.error('Error PUT /api/proposals/:id:', err);
    return res.status(500).json({ error: 'Failed to update proposal' });
  }
});

router.get('/summary', requireAuth, async (_req, res) => {
  try {
    const rows = await db.select({
      id: proposals.id,
      companyId: proposals.companyId,
      createdAt: proposals.createdAt,
      data: proposals.data,
    })
      .from(proposals)
      .orderBy(desc(proposals.createdAt))
      .limit(500);

    const items = rows.map((r) => {
      let companyName = '';
      let clientName = '';
      let leadId: string | null = null;

      try {
        const parsed = JSON.parse(r.data);
        companyName = parsed?.meta?.companyName ?? '';
        clientName = parsed?.meta?.clientName ?? '';
        leadId = parsed?.meta?.leadId ?? null;
      } catch {}

      return {
        id: r.id,
        companyId: r.companyId || undefined,
        companyName,
        clientName,
        leadId,
        createdAt: r.createdAt,
      };
    });

    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/proposals/summary:', err);
    return res.status(500).json({ error: 'Failed to load proposal summary' });
  }
});

router.get('/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const results = await db.select({ data: proposals.data }).from(proposals).where(eq(proposals.id, id)).limit(1);
    const row = results[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    return res.json(JSON.parse(row.data));
  } catch (err) {
    return res.status(500).json({ error: 'Corrupted proposal data' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  try {
    await db.delete(proposals).where(eq(proposals.id, id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete proposal' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  const limit = Math.max(1, Math.min(200, Number(req.query.limit ?? 50)));
  const offset = Math.max(0, Number(req.query.offset ?? 0));
  
  try {
    const rows = await db.select()
      .from(proposals)
      .orderBy(desc(proposals.createdAt))
      .limit(limit)
      .offset(offset);
      
    const items = rows.map((r) => {
      let clientName = '';
      try {
        const parsed = JSON.parse(r.data);
        clientName = parsed?.meta?.clientName ?? '';
      } catch {}
      return { id: r.id, createdAt: r.createdAt, clientName };
    });

    const countRes = await db.select({ count: sql`count(*)` }).from(proposals);
    const total = Number(countRes[0].count);

    return res.json({ items, paging: { limit, offset, total } });
  } catch (err) {
    console.error('Error GET /api/proposals:', err);
    return res.status(500).json({ error: 'Failed to list proposals' });
  }
});

// PDF Generation Route
router.post('/generate-pdf', async (req, res) => {
  const data = req.body as ProposalData;
  if (!validateProposal(data)) {
    return res.status(400).json({ error: 'Invalid proposal structure' });
  }

  const tempId = `temp-pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  let page: any = null;

  try {
    await db.insert(proposals).values({
      id: tempId, 
      companyId: data.meta?.companyId || '', 
      data: JSON.stringify(data), 
      createdAt: now
    });

    const browser = await getBrowser();
    page = await browser.newPage();

    page.on('dialog', async (dialog: any) => {
      console.error(`[PDF] Browser dialog during proposal render: ${dialog.message()}`);
      await dialog.dismiss();
    });
    
    await page.setViewport({ width: 1024, height: 2000, deviceScaleFactor: 2 });
    await page.emulateMediaType('screen');
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3030';
    const targetUrl = `${frontendUrl}/?id=${tempId}&print=true`;
    
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    await new Promise(resolve => setTimeout(resolve, 1500));

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    const rawFileName = data.meta?.pdfFileName || 'proposta-trontec.pdf';
    const safeFileName = rawFileName.endsWith('.pdf') ? rawFileName : `${rawFileName}.pdf`;
    const pdfBuffer = Buffer.from(pdf);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(safeFileName)}"`);
    
    await db.delete(proposals).where(eq(proposals.id, tempId));
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('[PDF] PDF generation error:', error);
    try { 
      await db.delete(proposals).where(eq(proposals.id, tempId));
    } catch {}
    return res.status(500).json({ error: 'Failed to generate PDF' });
  } finally {
    if (page) {
      await page.close().catch((e: any) => console.error('[PDF] Error closing page:', e));
    }
  }
});

export default router;
export { validateProposal };
