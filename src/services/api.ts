import { LeadData, ClientData, CompanyData, SystemSettings, ProposalData, ProposalSummary, ContractData, ProfessionalManagerData } from '../types';
import { useAuthStore } from '../store/authStore';

export class ApiService {
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = useAuthStore.getState().token;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    if (!res.ok) {
      let errorMessage = `HTTP error ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData && errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (e) {
        errorMessage = await res.text();
      }
      throw new Error(errorMessage);
    }

    // Handle empty responses
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  // --- LEADS ---
  async getLeads(limit = 100): Promise<LeadData[]> {
    const data = await this.request<{ items: LeadData[] }>(`/api/leads?limit=${limit}`);
    return data.items || [];
  }

  async saveLead(lead: Partial<LeadData>): Promise<void> {
    const url = lead.id ? `/api/leads/${lead.id}` : '/api/leads';
    const method = lead.id ? 'PUT' : 'POST';
    await this.request(url, { method, body: JSON.stringify(lead) });
  }

  async deleteLead(id: string): Promise<void> {
    await this.request(`/api/leads/${id}`, { method: 'DELETE' });
  }

  async updateLeadStatus(id: string, lead: Partial<LeadData>, newStatus: string): Promise<void> {
    await this.request(`/api/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...lead, status: newStatus }),
    });
  }

  // --- CLIENTS ---
  async getClients(limit = 200): Promise<ClientData[]> {
    const data = await this.request<{ items: ClientData[] }>(`/api/clients?limit=${limit}`);
    return data.items || [];
  }

  async saveClient(client: ClientData): Promise<void> {
    const url = client.id ? `/api/clients/${client.id}` : '/api/clients';
    const method = client.id ? 'PUT' : 'POST';
    await this.request(url, { method, body: JSON.stringify(client) });
  }

  async deleteClient(id: string): Promise<void> {
    await this.request(`/api/clients/${id}`, { method: 'DELETE' });
  }

  async getClient(id: string): Promise<ClientData> {
    return await this.request<ClientData>(`/api/clients/${id}`);
  }

  // --- COMPANIES ---
  async getCompanies(): Promise<CompanyData[]> {
    const data = await this.request<{ items: CompanyData[] }>('/api/companies');
    return data.items || [];
  }

  async saveCompany(company: CompanyData): Promise<void> {
    const url = company.id ? `/api/companies/${company.id}` : '/api/companies';
    const method = company.id ? 'PUT' : 'POST';
    await this.request(url, { method, body: JSON.stringify(company) });
  }

  async deleteCompany(id: string): Promise<void> {
    await this.request(`/api/companies/${id}`, { method: 'DELETE' });
  }

  // --- SETTINGS ---
  async getSettings(): Promise<SystemSettings | null> {
    return await this.request<SystemSettings | null>('/api/settings');
  }

  async saveSettings(settings: SystemSettings): Promise<void> {
    await this.request('/api/settings', { method: 'POST', body: JSON.stringify(settings) });
  }

  // --- PROPOSALS ---
  async getProposalSummaries(limit = 100): Promise<ProposalSummary[]> {
    const data = await this.request<{ items: ProposalSummary[] }>(`/api/proposals?limit=${limit}`);
    return data.items || [];
  }

  async getProposal(id: string): Promise<ProposalData> {
    return await this.request<ProposalData>(`/api/proposals/${id}`);
  }

  async saveProposal(proposal: ProposalData, id?: string | null): Promise<{ id: string }> {
    const url = id ? `/api/proposals/${id}` : '/api/proposals';
    const method = id ? 'PUT' : 'POST';
    return await this.request<{ id: string }>(url, { method, body: JSON.stringify(proposal) });
  }

  async deleteProposal(id: string): Promise<void> {
    await this.request(`/api/proposals/${id}`, { method: 'DELETE' });
  }

  async generatePDF(proposal: ProposalData): Promise<Blob> {
    const res = await fetch('/api/proposals/generate-pdf', {
      method: 'POST',
      headers: { 
        ...this.getHeaders(),
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(proposal),
    });
    if (!res.ok) throw new Error('Falha ao gerar PDF');
    return await res.blob();
  }

  // --- CONTRACTS ---
  async getContracts(clientId?: string): Promise<ContractData[]> {
    const url = clientId ? `/api/contracts?clientId=${clientId}` : '/api/contracts';
    const data = await this.request<ContractData[]>(url);
    return data || [];
  }

  async getContract(id: string): Promise<ContractData> {
    return await this.request<ContractData>(`/api/contracts/${id}`);
  }

  async saveContract(contract: Partial<ContractData>): Promise<{ id: string }> {
    const url = contract.id && contract.id.length > 0 && !contract.id.startsWith('new-') ? `/api/contracts/${contract.id}` : '/api/contracts';
    const method = contract.id && contract.id.length > 0 && !contract.id.startsWith('new-') ? 'PUT' : 'POST';
    return await this.request<{ id: string }>(url, { method, body: JSON.stringify(contract) });
  }

  async deleteContract(id: string): Promise<void> {
    await this.request(`/api/contracts/${id}`, { method: 'DELETE' });
  }

  async generateContractPDF(contract: ContractData): Promise<Blob> {
    const res = await fetch('/api/contracts/generate-contract-pdf', {
      method: 'POST',
      headers: { 
        ...this.getHeaders(),
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(contract),
    });
    if (!res.ok) throw new Error('Falha ao gerar PDF do contrato');
    return await res.blob();
  }

  async login(password: string): Promise<string> {
    const data = await this.request<{ token: string }>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    return data.token;
  }

  // --- PRECIFICAÇÃO (Parâmetros e Equipamentos) ---
  async getParametros(): Promise<any> {
    return await this.request<any>('/api/parametros');
  }

  async updateParametros(data: any): Promise<void> {
    await this.request('/api/parametros', { method: 'PUT', body: JSON.stringify(data) });
  }

  async getEquipamentos(): Promise<any[]> {
    return await this.request<any[]>('/api/equipamentos');
  }

  async createEquipamento(data: any): Promise<any> {
    return await this.request<any>('/api/equipamentos', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateEquipamento(id: string, data: any): Promise<any> {
    return await this.request<any>(`/api/equipamentos/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  async deleteEquipamento(id: string): Promise<void> {
    await this.request(`/api/equipamentos/${id}`, { method: 'DELETE' });
  }

  // --- PRICING SIMULATIONS ---
  async getPricingSimulations(filters: { leadId?: string; clientId?: string } = {}): Promise<any[]> {
    let url = '/api/simulations';
    const params = new URLSearchParams();
    if (filters.leadId) params.append('leadId', filters.leadId);
    if (filters.clientId) params.append('clientId', filters.clientId);
    if (params.toString()) url += `?${params.toString()}`;
    
    const data = await this.request<{ items: any[] }>(url);
    return data.items || [];
  }

  async savePricingSimulation(simulation: {
    leadId?: string;
    clientId?: string;
    companyId?: string;
    name?: string;
    data: any;
  }): Promise<{ id: string }> {
    return await this.request<{ id: string }>('/api/simulations', {
      method: 'POST',
      body: JSON.stringify(simulation),
    });
  }

  async updatePricingSimulation(id: string, simulation: {
    name?: string;
    data: any;
  }): Promise<void> {
    await this.request(`/api/simulations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(simulation),
    });
  }

  async deletePricingSimulation(id: string): Promise<void> {
    await this.request(`/api/simulations/${id}`, { method: 'DELETE' });
  }

  // --- PROFESSIONAL MANAGERS ---
  async getProfessionalManagers(): Promise<ProfessionalManagerData[]> {
    const data = await this.request<{ items: ProfessionalManagerData[] }>('/api/professional-managers');
    return data.items || [];
  }

  async saveProfessionalManager(manager: Partial<ProfessionalManagerData>): Promise<{ id: string }> {
    const method = manager.id ? 'PUT' : 'POST';
    const url = manager.id ? `/api/professional-managers/${manager.id}` : '/api/professional-managers';
    
    return await this.request<{ id: string }>(url, {
      method,
      body: JSON.stringify(manager),
    });
  }

  async deleteProfessionalManager(id: string): Promise<void> {
    await this.request(`/api/professional-managers/${id}`, { method: 'DELETE' });
  }
}

export const api = new ApiService();