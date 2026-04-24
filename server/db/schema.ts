import { sqliteTable, text, real, integer, index } from 'drizzle-orm/sqlite-core';

// Identidade e Acesso
export const users = sqliteTable('users', {
  id: text('id').primaryKey(), // UUID
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(), // admin, financeiro, comercial, operacao, aprovador, gestor
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  module: text('module').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  payloadJson: text('payload_json'),
  createdAt: text('created_at').notNull()
});

// Mestras Corporativas (Do Comercial)
export const companies = sqliteTable('companies', {
  id: text('id').primaryKey(),
  legalName: text('legalName').notNull(),
  tradeName: text('tradeName').notNull(),
  document: text('document'),
  contact: text('contact'),
  street: text('street'),
  number: text('number'),
  complement: text('complement'),
  neighborhood: text('neighborhood'),
  city: text('city'),
  state: text('state'),
  zipCode: text('zipCode'),
  representativeName: text('representativeName'),
  representativeCpf: text('representativeCpf'),
  representativeRole: text('representativeRole'),
  notes: text('notes'),
  createdAt: text('created_at').notNull()
});

export const leads = sqliteTable('leads', {
  id: text('id').primaryKey(),
  companyId: text('companyId').references(() => companies.id),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  contact: text('contact'),
  status: text('status').default('new'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const professionalManagers = sqliteTable('professional_managers', {
  id: text('id').primaryKey(),
  type: text('type').default('individual'),
  companyId: text('companyId').references(() => companies.id),
  name: text('name').notNull(),
  document: text('document'),
  email: text('email'),
  phone: text('phone'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  companyId: text('companyId').references(() => companies.id),
  name: text('name').notNull(),
  document: text('document'),
  contactName: text('contactName'),
  phone: text('phone'),
  email: text('email'),
  zipCode: text('zipCode'),
  street: text('street'),
  number: text('number'),
  complement: text('complement'),
  neighborhood: text('neighborhood'),
  city: text('city'),
  state: text('state'),
  contracts: text('contracts').default('[]'),
  systems: text('systems'),
  status: text('status').default('active'),
  notes: text('notes'),
  representativeName: text('representativeName'),
  representativeCpf: text('representativeCpf'),
  representativeRole: text('representativeRole'),
  managerType: text('managerType').default('resident'),
  professionalManagerId: text('professionalManagerId').references(() => professionalManagers.id),
  professionalCompanyId: text('professionalCompanyId').references(() => companies.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const settings = sqliteTable('settings', {
  id: text('id').primaryKey(),
  scope: text('scope').default('global'),
  data: text('data').notNull(),
  updatedAt: text('updated_at').notNull()
});

// Comerciais (Do Comercial)
export const proposals = sqliteTable('proposals', {
  id: text('id').primaryKey(),
  companyId: text('companyId').references(() => companies.id),
  leadId: text('leadId').references(() => leads.id),
  clientName: text('clientName'),
  status: text('status'),
  data: text('data').notNull(), // JSON
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at')
});

export const contracts = sqliteTable('contracts', {
  id: text('id').primaryKey(),
  clientId: text('clientId').notNull().references(() => clients.id),
  companyId: text('companyId').notNull().references(() => companies.id),
  proposalId: text('proposalId').references(() => proposals.id),
  type: text('type'),
  status: text('status').default('draft'),
  version: integer('version').default(1),
  startDate: text('startDate'),
  endDate: text('endDate'),
  monthlyValue: real('monthlyValue'),
  paymentDay: integer('paymentDay'),
  contractTerm: integer('contractTerm'),
  notes: text('notes'),
  payload: text('payload'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const parametros = sqliteTable('parametros', {
  id: text('id').primaryKey(),
  scope: text('scope').default('global'),
  impostosServico: real('impostosServico').notNull(),
  margemAlvoServico: real('margemAlvoServico').notNull(),
  impostosLocacao: real('impostosLocacao').notNull(),
  margemAlvoLocacao: real('margemAlvoLocacao').notNull(),
  custoCapitalMensal: real('custoCapitalMensal').notNull(),
  prazoContratoMeses: integer('prazoContratoMeses').notNull(),
  maoDeObraDireta: real('maoDeObraDireta').notNull().default(0),
  custosDiretos: real('custosDiretos').notNull().default(0),
  rateioDespesasFixas: real('rateioDespesasFixas').notNull().default(0),
  riscoPerdas: real('riscoPerdas').notNull().default(0),
  manutencaoGlobal: real('manutencaoGlobal').notNull().default(0),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

export const equipamentos = sqliteTable('equipamentos', {
  id: text('id').primaryKey(),
  nome: text('nome').notNull(),
  custoAquisicao: real('custoAquisicao').notNull(),
  vidaUtilMeses: integer('vidaUtilMeses').notNull(),
  manutencaoMensalPercentual: real('manutencaoMensalPercentual').notNull(),
  createdAt: text('created_at'),
  updatedAt: text('updated_at')
});

export const pricingSimulations = sqliteTable('pricing_simulations', {
  id: text('id').primaryKey(),
  leadId: text('leadId').references(() => leads.id),
  clientId: text('clientId').references(() => clients.id),
  companyId: text('companyId').references(() => companies.id),
  name: text('name'),
  data: text('data').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at')
});

// Operacionais Compartilhadas (Do Uber)
export const employees = sqliteTable('employees', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  document: text('document'),
  phone: text('phone'),
  email: text('email'),
  department: text('department'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const condominiums = sqliteTable('condominiums', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address'),
  contact: text('contact'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const reasons = sqliteTable('reasons', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // uber, extra, prestador
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

// Módulo Uber
export const devices = sqliteTable('devices', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  number: text('number').notNull(),
  responsible: text('responsible').notNull(),
  department: text('department').notNull(),
  status: text('status').default('ativo'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const rideCredits = sqliteTable('ride_credits', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id),
  amount: real('amount').notNull(),
  paymentMethod: text('payment_method').notNull(),
  receipt: text('receipt'),
  userId: text('user_id').notNull().references(() => users.id),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
}, (table) => [
  index('idx_ride_credits_device').on(table.deviceId),
]);

export const rides = sqliteTable('rides', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id),
  requesterId: text('requester_id').notNull().references(() => employees.id),
  passengerId: text('passenger_id').notNull().references(() => employees.id),
  requesterName: text('requester_name').notNull(), // Legado, opcional remover dps
  passengerName: text('passenger_name').notNull(), // Legado
  origin: text('origin').notNull(),
  destination: text('destination').notNull(),
  reasonId: text('reason_id').notNull().references(() => reasons.id),
  reasonName: text('reason_name').notNull(), // Legado
  condominiumId: text('condominium_id').notNull().references(() => clients.id),
  costCenterName: text('cost_center_name').notNull(), // Legado
  amount: real('amount').notNull(),
  userId: text('user_id').notNull().references(() => users.id),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
}, (table) => [
  index('idx_rides_device').on(table.deviceId),
  index('idx_rides_condominium').on(table.condominiumId),
]);

export const rideAdjustments = sqliteTable('ride_adjustments', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id),
  type: text('type').notNull(), // credito ou debito
  amount: real('amount').notNull(),
  reason: text('reason').notNull(),
  userId: text('user_id').notNull().references(() => users.id),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const rideReconciliations = sqliteTable('ride_reconciliations', {
  id: text('id').primaryKey(),
  deviceId: text('device_id').notNull().references(() => devices.id),
  reportedBalance: real('reported_balance').notNull(),
  difference: real('difference'),
  userId: text('user_id').notNull().references(() => users.id),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

// Módulo Extras
export const extraPrices = sqliteTable('extra_prices', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  costHour: real('cost_hour').notNull(),
  saleHour: real('sale_hour').notNull(),
  sale6h: real('sale_6h').notNull(),
  sale12h: real('sale_12h').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const extraEntries = sqliteTable('extra_entries', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  employeeId: text('employee_id').notNull().references(() => employees.id),
  department: text('department').notNull(),
  responsibleEmployeeId: text('responsible_employee_id').notNull().references(() => employees.id),
  condominiumId: text('condominium_id').notNull().references(() => clients.id),
  reasonId: text('reason_id').notNull().references(() => reasons.id),
  entryTime: text('entry_time'),
  exitTime: text('exit_time'),
  costAmount: real('cost_amount').notNull(),
  billingAmount: real('billing_amount').notNull(),
  chargeCondominium: integer('charge_condominium', { mode: 'boolean' }).default(false).notNull(),
  ownTransport: integer('own_transport', { mode: 'boolean' }).default(false).notNull(),
  status: text('status').default('Pendente').notNull(), // Pendente, Aprovado, Reprovado, Pago, Faturado
  notes: text('notes'),
  createdByUserId: text('created_by_user_id').notNull().references(() => users.id),
  paidByUserId: text('paid_by_user_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
}, (table) => [
  index('idx_extra_entries_status').on(table.status),
  index('idx_extra_entries_date').on(table.date),
  index('idx_extra_entries_condominium').on(table.condominiumId),
  index('idx_extra_entries_employee').on(table.employeeId),
]);

export const extraApprovals = sqliteTable('extra_approvals', {
  id: text('id').primaryKey(),
  extraEntryId: text('extra_entry_id').notNull().references(() => extraEntries.id),
  approvedByUserId: text('approved_by_user_id').notNull().references(() => users.id),
  approved: integer('approved', { mode: 'boolean' }).notNull(),
  justification: text('justification'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

// Módulo Prestadores
export const serviceProviders = sqliteTable('service_providers', {
  id: text('id').primaryKey(),
  legalName: text('legal_name').notNull(),
  tradeName: text('trade_name'),
  personType: text('person_type').notNull(), // PF, PJ
  document: text('document').notNull().unique(), // CPF/CNPJ
  phone: text('phone'),
  email: text('email'),
  mainServiceType: text('main_service_type'),
  pixKey: text('pix_key'),
  bank: text('bank'),
  branch: text('branch'),
  account: text('account'),
  beneficiary: text('beneficiary'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true).notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const providerServices = sqliteTable('provider_services', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  providerId: text('provider_id').notNull().references(() => serviceProviders.id),
  responsibleEmployeeId: text('responsible_employee_id').notNull().references(() => employees.id),
  condominiumId: text('condominium_id').notNull().references(() => clients.id),
  reasonId: text('reason_id').notNull().references(() => reasons.id),
  serviceType: text('service_type').notNull(),
  serviceDescription: text('service_description'),
  startTime: text('start_time'),
  endTime: text('end_time'),
  costAmount: real('cost_amount').notNull(),
  billingAmount: real('billing_amount').notNull(),
  chargeCondominium: integer('charge_condominium', { mode: 'boolean' }).default(false).notNull(),
  travelIncluded: integer('travel_included', { mode: 'boolean' }).default(false).notNull(),
  status: text('status').default('Pendente').notNull(),
  notes: text('notes'),
  createdByUserId: text('created_by_user_id').notNull().references(() => users.id),
  paidByUserId: text('paid_by_user_id').references(() => users.id),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
}, (table) => [
  index('idx_provider_services_status').on(table.status),
  index('idx_provider_services_date').on(table.date),
  index('idx_provider_services_condominium').on(table.condominiumId),
]);

export const providerApprovals = sqliteTable('provider_approvals', {
  id: text('id').primaryKey(),
  providerServiceId: text('provider_service_id').notNull().references(() => providerServices.id),
  approvedByUserId: text('approved_by_user_id').notNull().references(() => users.id),
  approved: integer('approved', { mode: 'boolean' }).notNull(),
  justification: text('justification'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull()
});

// Suporte Migração
export const legacyIdMap = sqliteTable('legacy_id_map', {
  id: text('id').primaryKey(),
  sourceSystem: text('source_system').notNull(),
  sourceTable: text('source_table').notNull(),
  sourceId: text('source_id').notNull(),
  targetTable: text('target_table').notNull(),
  targetId: text('target_id').notNull(),
  createdAt: text('created_at').notNull()
});
