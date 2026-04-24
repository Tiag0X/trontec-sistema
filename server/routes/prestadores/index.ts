import express from 'express';
import { db } from '../../db/index.js';
import { serviceProviders, providerServices, providerApprovals, employees, clients, reasons } from '../../db/schema.js';
import { requireAuth } from '../../middleware/auth.js';
import { eq, desc, and, sql, gte, lte } from 'drizzle-orm';

const router = express.Router();

// ==========================================
// CADASTRO DE PRESTADORES
// ==========================================
router.get('/cadastro', requireAuth, async (req, res) => {
  try {
    const ativoStr = req.query.ativo as string;

    let query = db.select().from(serviceProviders).$dynamic();

    if (ativoStr === 'true') {
      query = query.where(eq(serviceProviders.isActive, true));
    }

    const items = await query.orderBy(serviceProviders.legalName);
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/prestadores/cadastro:', err);
    return res.status(500).json({ error: 'Failed to fetch providers' });
  }
});

router.post('/cadastro', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    const id = `prv-${Date.now()}`;
    const now = new Date().toISOString();

    await db.insert(serviceProviders).values({
      id,
      legalName: data.razao_social || data.nome,
      tradeName: data.nome_fantasia || null,
      personType: data.tipo_pessoa || 'PF',
      document: data.documento,
      phone: data.telefone || null,
      email: data.email || null,
      mainServiceType: data.servico_principal || null,
      pixKey: data.chave_pix || null,
      bank: data.banco || null,
      branch: data.agencia || null,
      account: data.conta || null,
      beneficiary: data.beneficiario || null,
      isActive: true,
      notes: data.observacoes || null,
      createdAt: now,
      updatedAt: now,
    });

    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/prestadores/cadastro:', err);
    return res.status(500).json({ error: 'Failed to create provider' });
  }
});

router.put('/cadastro/:id', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    const now = new Date().toISOString();

    await db.update(serviceProviders).set({
      legalName: data.razao_social || data.nome,
      tradeName: data.nome_fantasia || null,
      personType: data.tipo_pessoa || 'PF',
      document: data.documento,
      phone: data.telefone || null,
      email: data.email || null,
      mainServiceType: data.servico_principal || null,
      pixKey: data.chave_pix || null,
      bank: data.banco || null,
      branch: data.agencia || null,
      account: data.conta || null,
      beneficiary: data.beneficiario || null,
      notes: data.observacoes || null,
      updatedAt: now,
    }).where(eq(serviceProviders.id, req.params.id));

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PUT /api/prestadores/cadastro/:id:', err);
    return res.status(500).json({ error: 'Failed to update provider' });
  }
});

router.patch('/cadastro/:id/status', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const item = await db.select({ isActive: serviceProviders.isActive })
      .from(serviceProviders)
      .where(eq(serviceProviders.id, id))
      .get();

    if (!item) return res.status(404).json({ error: 'Not found' });

    await db.update(serviceProviders).set({
      isActive: !item.isActive,
      updatedAt: new Date().toISOString(),
    }).where(eq(serviceProviders.id, id));

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PATCH /api/prestadores/cadastro/:id/status:', err);
    return res.status(500).json({ error: 'Failed to toggle status' });
  }
});

// ==========================================
// SERVIÇOS (Lançamentos)
// ==========================================
router.get('/servicos', requireAuth, async (req, res) => {
  try {
    const statusFilter = req.query.status as string;
    const inicio = req.query.inicio as string;
    const fim = req.query.fim as string;

    let query = db.select({
      id: providerServices.id,
      date: providerServices.date,
      provider_id: providerServices.providerId,
      responsible_employee_id: providerServices.responsibleEmployeeId,
      condominium_id: providerServices.condominiumId,
      reason_id: providerServices.reasonId,
      service_type: providerServices.serviceType,
      service_description: providerServices.serviceDescription,
      start_time: providerServices.startTime,
      end_time: providerServices.endTime,
      cost_amount: providerServices.costAmount,
      billing_amount: providerServices.billingAmount,
      charge_condominium: providerServices.chargeCondominium,
      travel_included: providerServices.travelIncluded,
      status: providerServices.status,
      notes: providerServices.notes,
      created_by_user_id: providerServices.createdByUserId,
      paid_by_user_id: providerServices.paidByUserId,
      created_at: providerServices.createdAt,
      updated_at: providerServices.updatedAt,
      prestador_nome: serviceProviders.legalName,
      prestador_fantasia: serviceProviders.tradeName,
      colaborador_nome: employees.name,
      condominio_nome: clients.name,
      motivo_nome: reasons.name,
    })
    .from(providerServices)
    .leftJoin(serviceProviders, eq(providerServices.providerId, serviceProviders.id))
    .leftJoin(employees, eq(providerServices.responsibleEmployeeId, employees.id))
    .leftJoin(clients, eq(providerServices.condominiumId, clients.id))
    .leftJoin(reasons, eq(providerServices.reasonId, reasons.id))
    .$dynamic();

    const conditions = [];

    if (statusFilter) {
      conditions.push(eq(providerServices.status, statusFilter));
    }

    if (inicio && fim) {
      conditions.push(gte(providerServices.date, inicio));
      conditions.push(lte(providerServices.date, fim));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const items = await query.orderBy(desc(providerServices.date), desc(providerServices.createdAt));
    return res.json(items);
  } catch (err) {
    console.error('Error GET /api/prestadores/servicos:', err);
    return res.status(500).json({ error: 'Failed to fetch provider services' });
  }
});

router.post('/servicos', requireAuth, async (req, res) => {
  try {
    const data = req.body;
    const id = `psv-${Date.now()}`;
    const now = new Date().toISOString();

    await db.insert(providerServices).values({
      id,
      date: data.data,
      providerId: data.prestadorId,
      responsibleEmployeeId: data.colaboradorId,
      condominiumId: data.condominioId,
      reasonId: data.motivoId,
      serviceType: data.tipoServico || 'Avulso',
      serviceDescription: data.descricaoServico || null,
      startTime: data.horaInicio || null,
      endTime: data.horaFim || null,
      costAmount: Number(data.valorCusto) || 0,
      billingAmount: Number(data.valorVenda) || 0,
      chargeCondominium: data.cobrarCondominio || false,
      travelIncluded: data.deslocamentoIncluso || false,
      status: 'Pendente',
      notes: data.observacoes || null,
      createdByUserId: (req as any).user.id,
      createdAt: now,
      updatedAt: now,
    });

    return res.json({ id });
  } catch (err) {
    console.error('Error POST /api/prestadores/servicos:', err);
    return res.status(500).json({ error: 'Failed to create provider service' });
  }
});

router.patch('/servicos/:id/aprovar', requireAuth, async (req, res) => {
  try {
    const { aprovado, justificativa } = req.body;
    const id = req.params.id;
    const userId = (req as any).user.id;
    const now = new Date().toISOString();
    
    const newStatus = aprovado ? 'Aprovado' : 'Reprovado';

    await db.update(providerServices)
      .set({ status: newStatus, updatedAt: now })
      .where(eq(providerServices.id, id));

    await db.insert(providerApprovals).values({
      id: `pap-${Date.now()}`,
      providerServiceId: id,
      approvedByUserId: userId,
      approved: aprovado,
      justification: justificativa || null,
      createdAt: now,
      updatedAt: now,
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PATCH /api/prestadores/servicos/:id/aprovar:', err);
    return res.status(500).json({ error: 'Failed to approve provider service' });
  }
});

router.patch('/servicos/:id/pagar', requireAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const userId = (req as any).user.id;
    const now = new Date().toISOString();

    await db.update(providerServices)
      .set({ status: 'Pago', paidByUserId: userId, updatedAt: now })
      .where(eq(providerServices.id, id));

    return res.json({ success: true });
  } catch (err) {
    console.error('Error PATCH /api/prestadores/servicos/:id/pagar:', err);
    return res.status(500).json({ error: 'Failed to pay provider service' });
  }
});

// ==========================================
// DASHBOARD
// ==========================================
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const stats = await db.select({
      pendentes: sql<number>`COUNT(CASE WHEN ${providerServices.status} = 'Pendente' THEN 1 END)`,
      aprovados: sql<number>`COUNT(CASE WHEN ${providerServices.status} = 'Aprovado' THEN 1 END)`,
      valor_pago: sql<number>`COALESCE(SUM(CASE WHEN ${providerServices.status} = 'Pago' THEN ${providerServices.costAmount} ELSE 0 END), 0)`,
      valor_faturar: sql<number>`COALESCE(SUM(CASE WHEN ${providerServices.status} = 'Aprovado' THEN ${providerServices.billingAmount} ELSE 0 END), 0)`,
    }).from(providerServices).get();

    return res.json(stats || { pendentes: 0, aprovados: 0, valor_pago: 0, valor_faturar: 0 });
  } catch (err) {
    console.error('Error GET /api/prestadores/dashboard:', err);
    return res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

export default router;
