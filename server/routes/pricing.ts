import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/index.ts';
import { parametros, equipamentos, pricingSimulations } from '../db/schema.ts';
import { requireAuth } from '../middleware/auth.ts';
import { eq, desc, or } from 'drizzle-orm';

const router = express.Router();

// --- Parâmetros ---
router.get('/parametros', requireAuth, async (req, res) => {
    try {
        const results = await db.select().from(parametros).where(eq(parametros.id, 'global')).limit(1);
        res.json(results[0] || null);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar parâmetros' });
    }
});

router.put('/parametros', requireAuth, async (req, res) => {
    try {
        const {
            maoDeObraDireta, custosDiretos, rateioDespesasFixas,
            impostosServico, margemAlvoServico, impostosLocacao,
            margemAlvoLocacao, riscoPerdas, manutencaoGlobal,
            custoCapitalMensal, prazoContratoMeses
        } = req.body;

        await db.update(parametros)
            .set({
                maoDeObraDireta, custosDiretos, rateioDespesasFixas,
                impostosServico, margemAlvoServico, impostosLocacao,
                margemAlvoLocacao, riscoPerdas, manutencaoGlobal,
                custoCapitalMensal, prazoContratoMeses
            })
            .where(eq(parametros.id, 'global'));
            
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar parâmetros' });
    }
});

// --- Equipamentos ---
router.get('/equipamentos', requireAuth, async (req, res) => {
    try {
        const rows = await db.select().from(equipamentos);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar equipamentos' });
    }
});

router.post('/equipamentos', requireAuth, async (req, res) => {
    try {
        const { nome, custoAquisicao, vidaUtilMeses, manutencaoMensalPercentual } = req.body;
        const id = crypto.randomUUID();

        await db.insert(equipamentos).values({
            id, 
            nome, 
            custoAquisicao, 
            vidaUtilMeses, 
            manutencaoMensalPercentual
        });
        
        res.json({ id, nome, custoAquisicao, vidaUtilMeses, manutencaoMensalPercentual });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar equipamento' });
    }
});

router.put('/equipamentos/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, custoAquisicao, vidaUtilMeses, manutencaoMensalPercentual } = req.body;

        await db.update(equipamentos)
            .set({
                nome, 
                custoAquisicao, 
                vidaUtilMeses, 
                manutencaoMensalPercentual
            })
            .where(eq(equipamentos.id, id));
            
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar equipamento' });
    }
});

router.delete('/equipamentos/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(equipamentos).where(eq(equipamentos.id, id));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar equipamento' });
    }
});

// --- Simulações ---
router.get('/simulations', requireAuth, async (req, res) => {
    try {
        const { leadId, clientId } = req.query;
        let query = db.select().from(pricingSimulations);

        if (leadId) {
            query = db.select().from(pricingSimulations).where(eq(pricingSimulations.leadId, leadId as string)) as any;
        } else if (clientId) {
            query = db.select().from(pricingSimulations).where(eq(pricingSimulations.clientId, clientId as string)) as any;
        }

        const rows = await query.orderBy(desc(pricingSimulations.createdAt));
        res.json({ items: rows });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar simulações' });
    }
});

router.post('/simulations', requireAuth, async (req, res) => {
    try {
        const { leadId, clientId, companyId, name, data } = req.body;
        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString();

        await db.insert(pricingSimulations).values({
            id, 
            leadId: leadId || null, 
            clientId: clientId || null, 
            companyId: companyId || null, 
            name: name || null, 
            data: JSON.stringify(data), 
            createdAt: createdAt
        });
        
        res.json({ id, createdAt: createdAt });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao salvar simulação' });
    }
});

router.delete('/simulations/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(pricingSimulations).where(eq(pricingSimulations.id, id));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar simulação' });
    }
});

router.put('/simulations/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, data } = req.body;
        const updatedAt = new Date().toISOString();

        await db.update(pricingSimulations)
            .set({
                name, 
                data: JSON.stringify(data), 
            })
            .where(eq(pricingSimulations.id, id));
        
        res.json({ success: true, updatedAt: updatedAt });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar simulação' });
    }
});

export default router;
