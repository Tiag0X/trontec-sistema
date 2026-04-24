import express from 'express';
import { db } from '../db/index.ts';
import { professionalManagers } from '../db/schema.ts';
import crypto from 'crypto';
import { requireAuth } from '../middleware/auth.ts';
import { eq, asc } from 'drizzle-orm';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
    try {
        const rows = await db.select().from(professionalManagers).orderBy(asc(professionalManagers.name));
        res.json({ items: rows });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar síndicos profissionais' });
    }
});

router.post('/', requireAuth, async (req, res) => {
    try {
        const { type, companyId, name, document, phone, email, notes } = req.body;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        await db.insert(professionalManagers).values({
            id, 
            type: type || 'individual', 
            companyId: companyId || null, 
            name, 
            document: document || null, 
            phone: phone || null, 
            email: email || null, 
            notes: notes || null, 
            createdAt: now, 
            updatedAt: now
        });
        
        res.json({ id, createdAt: now });
    } catch (error) {
        console.error('Error in POST /managers:', error);
        res.status(500).json({ error: 'Erro ao salvar síndico profissional' });
    }
});

router.put('/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { type, companyId, name, document, phone, email, notes } = req.body;
        const now = new Date().toISOString();

        await db.update(professionalManagers)
            .set({
                type: type || 'individual', 
                companyId: companyId || null, 
                name, 
                document: document || null, 
                phone: phone || null, 
                email: email || null, 
                notes: notes || null, 
                updatedAt: now
            })
            .where(eq(professionalManagers.id, id));
        
        res.json({ success: true, updatedAt: now });
    } catch (error) {
        console.error('Error in PUT /managers/:id:', error);
        res.status(500).json({ error: 'Erro ao atualizar síndico profissional' });
    }
});

router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(professionalManagers).where(eq(professionalManagers.id, id));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar síndico profissional' });
    }
});

export default router;
