import React, { useState } from 'react';
import { Users, Plus, Check, ArrowRight, Building2, Search, Contact, LayoutGrid, ClipboardList, UserCheck } from 'lucide-react';
import { ClientData, CompanyData, ContractType, ProfessionalManagerData } from '../types';
import { ContractForm } from './ContractForm';
import { NotesEditor } from './NotesEditor';
import { DEFAULT_CLIENT } from '../constants';
import { ProfessionalManagerManager } from './ProfessionalManagerManager';

interface ClientManagerProps {
  clients: ClientData[];
  companies: CompanyData[];
  contractTypes: ContractType[];
  clientsLoading: boolean;
  onSaveClient: (client: ClientData) => void;
  onDeleteClient: (id: string) => void;
  onRefreshClients: () => void;
  onNavigateToDashboard?: () => void;
  professionalManagers: ProfessionalManagerData[];
  onSaveProfessionalManager: (manager: ProfessionalManagerData) => Promise<any>;
  onDeleteProfessionalManager?: (id: string) => void;
  managersLoading?: boolean;
  settings: any;
}

export const ClientManager: React.FC<ClientManagerProps> = ({ 
  clients, 
  companies, 
  contractTypes, 
  clientsLoading, 
  onSaveClient, 
  onDeleteClient, 
  onRefreshClients, 
  onNavigateToDashboard, 
  professionalManagers,
  onSaveProfessionalManager,
  onDeleteProfessionalManager,
  managersLoading,
  settings 
}) => {
  const [currentClient, setCurrentClient] = useState<ClientData | null>(null);
  const [clientFormTab, setClientFormTab] = useState<'basic' | 'contract' | 'notes'>('basic');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickManagerModal, setShowQuickManagerModal] = useState(false);
  const [quickManagerName, setQuickManagerName] = useState('');
  const [quickManagerType, setQuickManagerType] = useState<'company' | 'individual'>('individual');
  const [quickManagerCompanyId, setQuickManagerCompanyId] = useState('');
  const [activeView, setActiveView] = useState<'clients' | 'managers'>('clients');

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.document && c.document.includes(searchQuery))
  );

  const handleSave = () => {
    if (currentClient) {
      onSaveClient(currentClient);
      setCurrentClient(null);
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 z-10 shadow-sm md:shadow-none">
        <div className="p-4 md:p-6 border-b border-slate-200 hidden md:block">
          <h2 className="font-black text-xl text-brand-dark">Gestão da Base</h2>
          <p className="text-sm text-slate-500">Condomínios e Síndicos</p>
        </div>
        <div className="flex flex-row overflow-x-auto md:flex-col md:overflow-y-auto hide-scrollbar">
          <button 
            onClick={() => { setActiveView('clients'); setCurrentClient(null); }}
            className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 text-sm font-bold transition-colors ${activeView === 'clients' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'}`}
          >
            <Users className="w-5 h-5" /> Base de Clientes
          </button>

          <button 
            onClick={() => { setActiveView('managers'); setCurrentClient(null); }}
            className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 text-sm font-bold transition-colors ${activeView === 'managers' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'}`}
          >
            <UserCheck className="w-5 h-5" /> Síndicos Profissionais
          </button>
          
          {onNavigateToDashboard && (
            <div className="md:mt-auto border-t border-slate-100">
              <button 
                onClick={onNavigateToDashboard}
                className="whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 text-sm font-bold transition-colors text-slate-400 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent"
              >
                <LayoutGrid className="w-5 h-5" /> Voltar para Vendas
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        {activeView === 'managers' ? (
          <div className="h-full">
            <ProfessionalManagerManager
              managers={professionalManagers}
              onSave={onSaveProfessionalManager}
              onDelete={onDeleteProfessionalManager || (() => {})}
              loading={!!managersLoading}
            />
          </div>
        ) : !currentClient ? (
          <div className="h-full flex flex-col">
            <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Base de Clientes</h3>
                <p className="text-sm sm:text-base text-slate-500">Gerencie a carteira de condomínios ativos e inativos.</p>
              </div>
              <button 
                onClick={() => setCurrentClient({ ...DEFAULT_CLIENT, id: '', companyId: companies.length > 0 ? companies[0].id : '' })} 
                className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm min-h-[44px]"
              >
                <Plus className="w-4 h-4" /> Novo Cliente
              </button>
            </div>

            <div className="mb-6 max-w-md">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="Buscar cliente por nome ou CNPJ..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all shadow-sm"
                />
              </div>
            </div>

            {clientsLoading ? (
              <div className="text-slate-600 text-center py-10">
                <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                Carregando clientes...
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 font-bold">{searchQuery ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.'}</p>
                {searchQuery ? (
                  <p className="text-sm text-slate-400 mt-2">Tente buscar por outro termo</p>
                ) : (
                  <p className="text-sm text-slate-400 mt-2">Clique em "+ Novo Cliente" para adicionar</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredClients.map((client) => (
                  <div key={client.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 hover:border-brand-blue/30 hover:shadow-md transition-all cursor-pointer" onClick={() => setCurrentClient(client)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-brand-dark truncate">{client.name}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                            client.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {client.status === 'active' ? 'Ativo' : client.status === 'prospect' ? 'Prospect' : 'Inativo'}
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs mt-1">{client.document || 'Sem CNPJ/CPF'}</p>
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{companies.find(c => c.id === client.companyId)?.tradeName || 'Sem empresa'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-500">{client.contracts.length}</span>
                          <span className="text-xs text-slate-400"> contrato{client.contracts.length !== 1 ? 's' : ''}</span>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setCurrentClient(client); }}
                          className="text-brand-blue hover:text-brand-blue-dark bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[1400px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <button onClick={() => setCurrentClient(null)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500 md:hidden bg-white shadow-sm border border-slate-200">
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-brand-dark">{currentClient.id ? 'Editar Cliente' : 'Novo Cliente'}</h2>
                  <p className="text-sm sm:text-base text-slate-500">Preencha as informações do cliente base.</p>
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                {currentClient.id && (
                  <button onClick={() => { onDeleteClient(currentClient.id); setCurrentClient(null); }} className="w-full sm:w-auto px-4 py-3 sm:py-2 font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors text-center border border-red-100 sm:border-none bg-white sm:bg-transparent min-h-[44px]">
                    Excluir
                  </button>
                )}
                <button onClick={handleSave} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm shadow-sm min-h-[44px]">
                  <Check className="w-4 h-4" /> Salvar Cliente
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex flex-col sm:flex-row border-b border-slate-200 bg-slate-50/50 overflow-x-auto hide-scrollbar">
                <button
                  onClick={() => setClientFormTab('basic')}
                  className={`whitespace-nowrap px-4 sm:flex-1 py-4 text-sm font-bold border-b-2 transition-colors ${clientFormTab === 'basic' ? 'border-brand-blue text-brand-blue bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Dados Básicos & Contato
                </button>
                <button
                  onClick={() => setClientFormTab('contract')}
                  className={`whitespace-nowrap px-4 sm:flex-1 py-4 text-sm font-bold border-b-2 transition-colors ${clientFormTab === 'contract' ? 'border-brand-blue text-brand-blue bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Contratos
                </button>
                <button
                  onClick={() => setClientFormTab('notes')}
                  className={`whitespace-nowrap px-4 sm:flex-1 py-4 text-sm font-bold border-b-2 transition-colors ${clientFormTab === 'notes' ? 'border-brand-blue text-brand-blue bg-white' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Notas e Histórico
                </button>
              </div>

              <div className="p-6">
                {clientFormTab === 'basic' ? (
                  <div className="space-y-6">
                    <div className="mb-4">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Empresa / CNPJ Vinculado *</label>
                      <select
                        required
                        value={currentClient.companyId || ''}
                        onChange={(e) => setCurrentClient({ ...currentClient, companyId: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                      >
                        <option value="">Selecione uma empresa emissora...</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>
                            {company.tradeName} ({company.document})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Nome do Cliente *</label>
                        <input type="text" value={currentClient.name} onChange={e => setCurrentClient({...currentClient, name: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="Nome Fantasia ou Razão Social" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">CNPJ / CPF</label>
                        <input type="text" value={currentClient.document} onChange={e => setCurrentClient({...currentClient, document: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="Apenas números ou formatado" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Nome do Contato Principal</label>
                        <input type="text" value={currentClient.contactName} onChange={e => setCurrentClient({...currentClient, contactName: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="Síndico, Gerente, etc" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Telefone (WhatsApp)</label>
                        <input type="text" value={currentClient.phone} onChange={e => setCurrentClient({...currentClient, phone: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="(00) 00000-0000" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">E-mail</label>
                        <input type="email" value={currentClient.email} onChange={e => setCurrentClient({...currentClient, email: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="contato@cliente.com" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Status</label>
                        <select value={currentClient.status} onChange={e => setCurrentClient({...currentClient, status: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]">
                          <option value="active">Ativo (Contrato Vigente)</option>
                          <option value="inactive">Inativo / Cancelado</option>
                          <option value="prospect">Prospect / Negociação</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="font-bold text-brand-dark mb-4">Endereço</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
                        <div className="sm:col-span-2 lg:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">CEP</label>
                          <input type="text" value={currentClient.zipCode} onChange={e => setCurrentClient({...currentClient, zipCode: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-4">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Rua / Avenida</label>
                          <input type="text" value={currentClient.street} onChange={e => setCurrentClient({...currentClient, street: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                        <div className="sm:col-span-1 lg:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Número</label>
                          <input type="text" value={currentClient.number} onChange={e => setCurrentClient({...currentClient, number: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                        <div className="sm:col-span-1 lg:col-span-4">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Complemento</label>
                          <input type="text" value={currentClient.complement} onChange={e => setCurrentClient({...currentClient, complement: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" placeholder="Sala, Bloco, etc" />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Bairro</label>
                          <input type="text" value={currentClient.neighborhood} onChange={e => setCurrentClient({...currentClient, neighborhood: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                        <div className="sm:col-span-1 lg:col-span-3">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Cidade</label>
                          <input type="text" value={currentClient.city} onChange={e => setCurrentClient({...currentClient, city: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                        <div className="sm:col-span-1 lg:col-span-1">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">UF</label>
                          <input type="text" value={currentClient.state} onChange={e => setCurrentClient({...currentClient, state: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-brand-dark">Gestão do Condomínio</h4>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                          <button 
                            type="button"
                            onClick={() => setCurrentClient({...currentClient, managerType: 'resident'})}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${currentClient.managerType !== 'professional' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                            Morador
                          </button>
                          <button 
                            type="button"
                            onClick={() => setCurrentClient({...currentClient, managerType: 'professional'})}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${currentClient.managerType === 'professional' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                            Profissional
                          </button>
                        </div>
                      </div>

                      {currentClient.managerType === 'professional' ? (
                        <div className="mb-6 bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-4">
                          <div className="space-y-4">
                            <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Empresa / Administradora</label>
                              <select 
                                value={currentClient.professionalCompanyId || ''} 
                                onChange={(e) => {
                                  const companyId = e.target.value;
                                  const company = professionalManagers.find(m => m.id === companyId);
                                  setCurrentClient({
                                    ...currentClient, 
                                    professionalCompanyId: companyId,
                                    professionalManagerId: '', // Reset manager when company changes
                                    representativeCpf: company?.document || currentClient.representativeCpf,
                                    representativeRole: company ? 'Síndico Profissional (Empresa)' : currentClient.representativeRole
                                  });
                                }}
                                className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
                              >
                                <option value="">-- Independente / Autônomo --</option>
                                {professionalManagers.filter(m => m.type === 'company').map(m => (
                                  <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Síndico / Responsável Operacional</label>
                              <div className="flex gap-2">
                                <select 
                                  value={currentClient.professionalManagerId || ''} 
                                  onChange={(e) => {
                                    const managerId = e.target.value;
                                    const manager = professionalManagers.find(m => m.id === managerId);
                                    if (manager) {
                                      setCurrentClient({
                                        ...currentClient, 
                                        professionalManagerId: manager.id,
                                        representativeName: manager.name,
                                        // Se houver empresa mãe, o CPF já foi setado ou pode ser mantido.
                                        // O usuário pediu para usar "empresa mãe" no contrato, 
                                        // então se houver empresa selecionada, não sobrescrevemos o CPF da empresa com o do síndico.
                                        representativeCpf: currentClient.professionalCompanyId 
                                          ? (professionalManagers.find(m => m.id === currentClient.professionalCompanyId)?.document || manager.document) 
                                          : (manager.document || currentClient.representativeCpf),
                                        representativeRole: 'Síndico Profissional'
                                      });
                                    } else {
                                      setCurrentClient({...currentClient, professionalManagerId: ''});
                                    }
                                  }}
                                  className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
                                >
                                  <option value="">-- Selecionar Síndico --</option>
                                  {professionalManagers
                                    .filter(m => {
                                      if (currentClient.professionalCompanyId) {
                                        return m.type === 'individual' && m.companyId === currentClient.professionalCompanyId;
                                      }
                                      return m.type === 'individual' && (!m.companyId || m.companyId === '');
                                    })
                                    .map(m => (
                                      <option key={m.id} value={m.id}>{m.name}</option>
                                    ))
                                  }
                                </select>
                                <button 
                                  type="button"
                                  onClick={() => setShowQuickManagerModal(true)}
                                  className="p-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-dark transition-colors shrink-0"
                                  title="Cadastrar novo síndico"
                                >
                                  <Plus className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {currentClient.professionalManagerId && (
                            <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-blue-100 text-xs text-slate-600 animate-in fade-in slide-in-from-top-2">
                              <UserCheck className="w-4 h-4 text-brand-blue" />
                              <div>
                                <p className="font-bold text-slate-800">Síndico Vinculado:</p>
                                <p>{professionalManagers.find(m => m.id === currentClient.professionalManagerId)?.name}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <p className="text-xs text-slate-500 italic">
                            O síndico é um morador eleito. Preencha os campos de representação legal abaixo manualmente.
                          </p>
                        </div>
                      )}

                      <h4 className="font-bold text-brand-dark mb-4">Representante Legal (para Contratos)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Nome do Representante</label>
                          <input type="text" value={currentClient.representativeName || ''} onChange={e => setCurrentClient({...currentClient, representativeName: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue" placeholder="Nome completo do Síndico / Proprietário" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">CPF do Representante</label>
                          <input type="text" value={currentClient.representativeCpf || ''} onChange={e => setCurrentClient({...currentClient, representativeCpf: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue" placeholder="000.000.000-00" />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Cargo / Título</label>
                          <input type="text" value={currentClient.representativeRole || ''} onChange={e => setCurrentClient({...currentClient, representativeRole: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue" placeholder="ex: Síndico(a), Sócio Proprietário, Presidente" />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : clientFormTab === 'contract' ? (
                  !currentClient.id ? (
                    <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                      <LayoutGrid className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h4 className="text-slate-700 font-bold mb-2">Salve o cadastro primeiro</h4>
                      <p className="text-sm text-slate-500 max-w-sm mx-auto">
                        Para gerenciar e emitir contratos, você precisa primeiro salvar os dados básicos deste novo cliente.
                      </p>
                      <button 
                        onClick={handleSave}
                        className="mt-6 flex items-center gap-2 px-6 py-2 rounded-lg bg-brand-blue text-white font-bold mx-auto hover:bg-brand-blue-dark transition-colors"
                      >
                        <Check className="w-4 h-4" /> Salvar Cliente Agora
                      </button>
                    </div>
                  ) : (
                    <ContractForm
                      currentClient={currentClient}
                      onChange={setCurrentClient}
                      contractTypes={contractTypes}
                      companies={companies}
                      settings={settings}
                    />
                  )
                ) : (
                  <div className="max-w-3xl mx-auto">
                    <NotesEditor
                      notes={currentClient.notes || ''}
                      onChange={(notes) => setCurrentClient({ ...currentClient, notes })}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Manager Modal */}
      {showQuickManagerModal && (
        <div className="fixed inset-0 bg-brand-dark/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in duration-200 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50">
               <h3 className="text-xl font-black text-brand-dark">Cadastro Rápido</h3>
               <p className="text-sm text-slate-500">Adicione à base central para vínculo imediato.</p>
             </div>
             <div className="p-6 space-y-5">
               <div className="flex bg-slate-100 p-1.5 rounded-xl gap-1">
                 <button 
                   type="button"
                   onClick={() => setQuickManagerType('company')}
                   className={`flex-1 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${quickManagerType === 'company' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                   Empresa
                 </button>
                 <button 
                   type="button"
                   onClick={() => setQuickManagerType('individual')}
                   className={`flex-1 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${quickManagerType === 'individual' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                   Síndico (PF)
                 </button>
               </div>

               <div>
                 <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">
                   {quickManagerType === 'company' ? 'Razão Social / Nome da Empresa' : 'Nome Completo do Síndico'}
                 </label>
                 <input 
                   type="text" 
                   value={quickManagerName} 
                   onChange={(e) => setQuickManagerName(e.target.value)}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-blue transition-all"
                   placeholder={quickManagerType === 'company' ? "Nome da Administradora" : "Nome do profissional"}
                   autoFocus
                 />
               </div>

               {quickManagerType === 'individual' && (
                 <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                   <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">Empresa Vinculada (Mãe)</label>
                   <select 
                     value={quickManagerCompanyId} 
                     onChange={(e) => setQuickManagerCompanyId(e.target.value)}
                     className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-blue transition-all"
                   >
                     <option value="">-- Independente / Autônomo --</option>
                     {professionalManagers.filter(m => m.type === 'company').map(m => (
                       <option key={m.id} value={m.id}>{m.name}</option>
                     ))}
                   </select>
                 </div>
               )}
               
               <p className="text-[10px] text-slate-400">Após salvar, este profissional estará disponível para seleção em todos os condomínios.</p>
             </div>
             <div className="p-4 bg-slate-50 flex gap-3 justify-end">
               <button 
                 onClick={() => { setShowQuickManagerModal(false); setQuickManagerName(''); setQuickManagerCompanyId(''); }}
                 className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700"
               >
                 Cancelar
               </button>
               <button 
                 disabled={!quickManagerName.trim() || !onSaveProfessionalManager}
                 onClick={async () => {
                   if (onSaveProfessionalManager) {
                     const res = await onSaveProfessionalManager({ 
                       id: '', 
                       name: quickManagerName,
                       type: quickManagerType,
                       companyId: quickManagerCompanyId
                     });
                     
                     if (res && res.id) {
                        setCurrentClient({
                          ...currentClient!,
                          managerType: 'professional',
                          professionalCompanyId: quickManagerType === 'company' ? res.id : quickManagerCompanyId,
                          professionalManagerId: quickManagerType === 'individual' ? res.id : '',
                          representativeName: quickManagerName,
                          representativeRole: quickManagerType === 'company' ? 'Síndico Profissional (Empresa)' : 'Síndico Profissional'
                        });
                        setShowQuickManagerModal(false);
                        setQuickManagerName('');
                        setQuickManagerCompanyId('');
                     }
                   }
                 }}
                 className="px-6 py-2 bg-brand-blue text-white rounded-xl font-black text-sm shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-dark transition-all disabled:opacity-50"
               >
                 Salvar Síndico
               </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};
