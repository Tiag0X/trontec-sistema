export type ContractBlock = {
  id: string;
  name: string;
  content: string;
};

export type ContractType = {
  id: string;
  name: string;
  blocks?: ContractBlock[];
  clauses?: any; // Keep to avoid errors during transition
};

export type SystemSettings = {
  contractTypes: ContractType[];
  engine: {
    defaultCompanyId: string;
  };
  commercial: {
    monthlyValue: string;
    setupValue: string;
    timelineValue: string;
    validityLabel: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
  };
  texts: {
    presentationBody: string;
    scopeItems: string[];
    trontecResponsibilities: string;
    clientResponsibilities: string;
    closingBody: string;
  };
};

export type CompanyData = {
  id: string;
  legalName: string;
  tradeName: string;
  document: string; // CNPJ
  contact: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  representativeName: string;
  representativeCpf: string;
  representativeRole: string;
  notes: string;
  createdAt?: string;
};


export type ProposalData = {
  meta: {
    companyName: string;
    clientName: string;
    pdfFileName: string;
    leadId?: string;
    companyId?: string;
  };
  nav: {
    ctaLabel: string;
  };
  hero: {
    badge: string;
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
  };
  presentation: {
    title: string;
    body: string;
    stats: { label: string; value: string }[];
  };
  understanding: {
    title: string;
    body: string;
  };
  solution: {
    title: string;
    body: string;
  };
  scope: {
    title: string;
    subtitle: string;
    items: string[];
  };
  differentials: {
    title: string;
    body: string;
    items: string[];
  };
  benefits: {
    title: string;
    subtitle: string;
    items: string[];
  };
  responsibilities: {
    trontecTitle: string;
    trontecBody: string;
    clientTitle: string;
    clientBody: string;
  };
  investment: {
    title: string;
    timelineTitle: string;
    timelineValue: string;
    timelineDetails: string;
    monthlyLabel: string;
    monthlyValue: string;
    setupLabel: string;
    setupValue: string;
    conditionsTitle: string;
    conditionsBody: string;
  };
  closing: {
    validityLabel: string;
    title: string;
    body: string;
    ctaTitle: string;
    ctaBody: string;
    ctaUrl: string;
    ctaLabel: string;
    contactTitle: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    footerDownloadLabel: string;
  };
};

export type ContractData = {
  id: string;
  clientId: string;
  companyId: string;
  proposalId?: string | null;
  type: string;
  status: 'draft' | 'active' | 'cancelled' | 'expired';
  version: number;
  startDate: string;
  endDate: string;
  monthlyValue: number;
  paymentDay?: number;
  contractTerm?: number;
  notes: string;
  payload: any; // Used to hold the generated JSON text structure
  createdAt?: string;
  updatedAt?: string;
};

export type ClientData = {
  id: string;
  companyId?: string;
  name: string;
  document: string;
  contactName: string;
  phone: string;
  email: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  contracts: any[]; // Deprecated internal array, moving to standalone ContractData
  systems: string[];
  status: string;
  representativeName?: string;
  representativeCpf?: string;
  representativeRole?: string;
  notes: string;
  managerType?: 'resident' | 'professional';
  professionalManagerId?: string;
  professionalCompanyId?: string;
  createdAt?: string;
};

export type ProfessionalManagerData = {
  id: string;
  name: string;
  type: 'company' | 'individual';
  companyId?: string;
  document?: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type LeadData = {
  id: string;
  companyId?: string;
  name: string;
  email: string;
  phone: string;
  contact: string;
  status: 'new' | 'contacted' | 'proposal' | 'won' | 'lost';
  notes: string;
  createdAt: string;
};

export type ProposalSummary = {
  id: string;
  companyId?: string;
  companyName: string;
  clientName: string;
  leadId: string | null;
  createdAt: string;
};
