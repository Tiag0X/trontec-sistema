import express from 'express';
import { db } from '../db/index.ts';
import { clients } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { eq, desc, sql } from 'drizzle-orm';

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  const { 
    companyId, name, document, contactName, phone, email, 
    zipCode, street, number, complement, neighborhood, city, state, 
    contracts: contractsInput, systems: systemsInput, status,
    representativeName, representativeCpf, representativeRole,
    notes, managerType, professionalManagerId, professionalCompanyId
  } = req.body;
  
  if (!name) return res.status(400).json({ error: 'Name is required' });
  
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  
  try {
    await db.insert(clients).values({
      id, 
      companyId: companyId || '', 
      name, 
      document: document || '', 
      contactName: contactName || '', 
      phone: phone || '', 
      email: email || '', 
      zipCode: zipCode || '', 
      street: street || '', 
      number: number || '', 
      complement: complement || '', 
      neighborhood: neighborhood || '', 
      city: city || '', 
      state: state || '', 
      contracts: contractsInput ? JSON.stringify(contractsInput) : '[]', 
      systems: systemsInput ? JSON.stringify(systemsInput) : null, 
      status: status || 'active', 
      notes: notes || '', 
      representativeName: representativeName || '', 
      representativeCpf: representativeCpf || '', 
      representativeRole: representativeRole || '', 
      managerType: managerType || 'resident', 
      professionalManagerId: professionalManagerId || null, 
      professionalCompanyId: professionalCompanyId || null, 
      createdAt: now, 
      updatedAt: now
    });
    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/clients:', err);
    return res.status(500).json({ error: 'Failed to create client' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  const id = req.params.id;
  const { 
    companyId, name, document, contactName, phone, email, zipCode, street, number, 
    complement, neighborhood, city, state, contracts: contractsInput, 
    systems: systemsInput, status, notes, representativeName, representativeCpf, 
    representativeRole, managerType, professionalManagerId, professionalCompanyId 
  } = req.body;
  
  if (!name) return res.status(400).json({ error: 'Name is required' });
  
  const now = new Date().toISOString();
  try {
    await db.update(clients)
      .set({
        companyId: companyId || '', 
        name, 
        document: document || '', 
        contactName: contactName || '', 
        phone: phone || '', 
        email: email || '', 
        zipCode: zipCode || '', 
        street: street || '', 
        number: number || '', 
        complement: complement || '', 
        neighborhood: neighborhood || '', 
        city: city || '', 
        state: state || '', 
        contracts: contractsInput ? JSON.stringify(contractsInput) : '[]', 
        systems: systemsInput ? JSON.stringify(systemsInput) : null, 
        status: status || 'active', 
        notes: notes || '', 
        representativeName: representativeName || '', 
        representativeCpf: representativeCpf || '', 
        representativeRole: representativeRole || '', 
        managerType: managerType || 'resident', 
        professionalManagerId: professionalManagerId || null, 
        professionalCompanyId: professionalCompanyId || null, 
        updatedAt: now
      })
      .where(eq(clients.id, id));
    
    return res.json({ id });
  } catch (err) {
    console.error('Error PUT /api/clients/:id:', err);
    return res.status(500).json({ error: 'Failed to update client' });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const results = await db.select().from(clients).where(eq(clients.id, req.params.id)).limit(1);
    const row = results[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    
    // Parse JSON fields
    if (row.contracts) row.contracts = JSON.parse(row.contracts as string);
    if (row.systems) row.systems = JSON.parse(row.systems as string);
    
    return res.json(row);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch client' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.delete(clients).where(eq(clients.id, req.params.id));
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete client' });
  }
});

router.get('/', requireAuth, async (req, res) => {
  const limit = Math.max(1, Math.min(200, Number(req.query.limit ?? 50)));
  const offset = Math.max(0, Number(req.query.offset ?? 0));
  
  try {
    const items = await db.select()
      .from(clients)
      .orderBy(desc(clients.createdAt))
      .limit(limit)
      .offset(offset);
      
    // Parse JSON fields for each item
    items.forEach(item => {
      if (item.contracts) item.contracts = JSON.parse(item.contracts as string);
      if (item.systems) item.systems = JSON.parse(item.systems as string);
    });

    const countRes = await db.select({ count: sql`count(*)` }).from(clients);
    const total = Number(countRes[0].count);
    
    return res.json({ items, paging: { limit, offset, total } });
  } catch (err) {
    console.error('Error GET /api/clients:', err);
    return res.status(500).json({ error: 'Failed to list clients' });
  }
});

export default router;
