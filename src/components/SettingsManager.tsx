import React, { useState, useEffect, useRef } from 'react';
import { CompanyData, SystemSettings } from '../types';
import { Plus, Building, Contact, Save, Building2, Settings as SettingsIcon, FileText, FileSignature, Check, Trash2, GripVertical, Info, Copy, Eye } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../constants';
import { RichTextEditor } from './RichTextEditor';
import { ContractPreviewModal } from './ContractPreviewModal';

interface SettingsManagerProps {
  companies: CompanyData[];
  settings: SystemSettings;
  companiesLoading: boolean;
  onSaveCompany: (company: CompanyData) => Promise<void>;
  onDeleteCompany: (id: string) => Promise<void>;
  onSaveSettings: (settings: SystemSettings) => Promise<void>;
  onRefreshCompanies: () => void;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  companies,
  settings,
  companiesLoading,
  onSaveCompany,
  onDeleteCompany,
  onSaveSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'companies' | 'engine' | 'contracts' | 'commercial' | 'texts' | 'contractTexts'>('companies');
  
  // Local state for companies
  const [currentCompany, setCurrentCompany] = useState<CompanyData | null>(null);

  const [selectedContractTypeId, setSelectedContractTypeId] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [showMobileTags, setShowMobileTags] = useState(false);

  // Local state for settings to allow editing before save
  const [localSettings, setLocalSettings] = useState<SystemSettings>(settings || DEFAULT_SETTINGS);

  // Use a ref to track what was already normalized to prevent loops
  const lastPropsSettingsRef = useRef<string>('');

  // Keep local settings in sync if prop changes with normalization
  useEffect(() => {
    if (settings) {
      const settingsStr = JSON.stringify(settings);
      if (settingsStr === lastPropsSettingsRef.current) return;
      
      lastPropsSettingsRef.current = settingsStr;

      // Robust normalization: Ensure contractTypes and clauses are arrays
      const normalizedSettings = {
        ...settings,
        contractTypes: (settings.contractTypes || []).map(ct => ({
          ...ct,
          clauses: Array.isArray(ct.clauses) 
            ? ct.clauses 
            : (typeof ct.clauses === 'string' 
                ? ct.clauses.split('\n').filter(l => l.trim() !== '') 
                : [])
        }))
      };
      setLocalSettings(normalizedSettings);
    }
  }, [settings]);

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentCompany) {
      await onSaveCompany(currentCompany);
      setCurrentCompany(null);
    }
  };

  const handleSaveSettings = async () => {
    await onSaveSettings(localSettings);
  };

  const splitLines = (text: string) => text.split('\n').filter((l) => l.trim() !== '');
  const joinLines = (lines: string[]) => lines.join('\n');

  return (
    <>
      {/* Sidebar Tabs */}
      <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 z-10 shadow-sm md:shadow-none">
        <div className="p-4 md:p-6 border-b border-slate-200 hidden md:block">
          <h2 className="font-black text-xl text-brand-dark">Configurações</h2>
          <p className="text-sm text-slate-500">Parâmetros do sistema</p>
        </div>
        <div className="flex flex-row overflow-x-auto md:flex-col md:overflow-y-auto hide-scrollbar py-0 md:py-4 md:space-y-6">
          <div className="flex md:block">
            <h4 className="hidden md:block px-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Estrutura da Empresa</h4>
            <div className="flex md:block space-x-1 md:space-x-0 md:space-y-1">
              <button 
                onClick={() => setActiveTab('companies')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'companies' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <Building2 className="w-5 h-5" /> Minhas Empresas
              </button>
            </div>
          </div>

          <div className="flex md:block">
            <h4 className="hidden md:block px-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Regras Comerciais</h4>
            <div className="flex md:block space-x-1 md:space-x-0 md:space-y-1">
              <button 
                onClick={() => setActiveTab('contracts')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'contracts' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <FileSignature className="w-5 h-5" /> Tipos de Contrato
              </button>
              <button 
                onClick={() => setActiveTab('commercial')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'commercial' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <SettingsIcon className="w-5 h-5" /> Padrões Comerciais
              </button>
            </div>
          </div>

          <div className="flex md:block">
            <h4 className="hidden md:block px-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Templates</h4>
            <div className="flex md:block space-x-1 md:space-x-0 md:space-y-1">
              <button 
                onClick={() => setActiveTab('texts')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'texts' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <FileText className="w-5 h-5" /> Textos da Proposta
              </button>
              <button 
                onClick={() => setActiveTab('contractTexts')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'contractTexts' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <FileSignature className="w-5 h-5" /> Modelos de Contratos
              </button>
            </div>
          </div>

          <div className="flex md:block">
            <h4 className="hidden md:block px-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Motor</h4>
            <div className="flex md:block space-x-1 md:space-x-0 md:space-y-1">
              <button 
                onClick={() => setActiveTab('engine')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${
                  activeTab === 'engine' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'
                }`}
              >
                <SettingsIcon className="w-5 h-5" /> Parametrização
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 ${activeTab === 'contractTexts' ? 'overflow-y-auto lg:overflow-hidden flex flex-col p-4 sm:p-6' : 'overflow-y-auto p-4 sm:p-6 md:p-8'}`}>
        <div className={`mx-auto w-full ${activeTab === 'contractTexts' ? 'max-w-[1400px] flex-initial lg:flex-1 flex flex-col h-auto lg:h-full min-h-0' : 'max-w-[1400px]'}`}>
          {/* TAB: COMPANIES */}
          {activeTab === 'companies' && (
            <div>
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Minhas Empresas (CNPJs)</h3>
                  <p className="text-sm sm:text-base text-slate-500">Cadastre os CNPJs que você utiliza para emitir propostas e contratos.</p>
                </div>
                {!currentCompany && (
                  <button
                    onClick={() =>
                      setCurrentCompany({ 
                        id: '', 
                        legalName: '', 
                        tradeName: '', 
                        document: '', 
                        contact: '', 
                        street: '',
                        number: '',
                        complement: '',
                        neighborhood: '',
                        city: '',
                        state: '',
                        zipCode: '',
                        representativeName: '',
                        representativeCpf: '',
                        representativeRole: '',
                        notes: '' 
                      })
                    }
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm"
                  >
                    <Plus className="w-4 h-4" /> Nova Empresa
                  </button>
                )}
              </div>

              {currentCompany ? (
                <form onSubmit={handleSaveCompany} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
                  <div className="space-y-8">
                    {/* Seção 1: Identificação */}
                    <div>
                      <h4 className="text-sm font-black text-brand-dark uppercase tracking-wider mb-4 pb-2 border-b border-slate-100">Identificação da Empresa</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="block text-sm font-bold text-slate-700">
                          Razão Social *
                          <input value={currentCompany.legalName} onChange={(e) => setCurrentCompany({ ...currentCompany, legalName: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" required />
                        </label>
                        <label className="block text-sm font-bold text-slate-700">
                          Nome Fantasia *
                          <input value={currentCompany.tradeName} onChange={(e) => setCurrentCompany({ ...currentCompany, tradeName: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" required />
                        </label>
                        <label className="block text-sm font-bold text-slate-700">
                          CNPJ
                          <input value={currentCompany.document} onChange={(e) => setCurrentCompany({ ...currentCompany, document: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" placeholder="00.000.000/0001-00" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700">
                          Contato Geral (Fone / Email)
                          <input value={currentCompany.contact} onChange={(e) => setCurrentCompany({ ...currentCompany, contact: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                      </div>
                    </div>

                    {/* Seção 2: Endereço Sede */}
                    <div>
                      <h4 className="text-sm font-black text-brand-dark uppercase tracking-wider mb-4 pb-2 border-b border-slate-100">Endereço (Sede)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                        <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                          CEP
                          <input value={currentCompany.zipCode} onChange={(e) => setCurrentCompany({ ...currentCompany, zipCode: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-4">
                          Logradouro (Rua/Av)
                          <input value={currentCompany.street} onChange={(e) => setCurrentCompany({ ...currentCompany, street: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                          Número
                          <input value={currentCompany.number} onChange={(e) => setCurrentCompany({ ...currentCompany, number: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-4">
                          Complemento
                          <input value={currentCompany.complement} onChange={(e) => setCurrentCompany({ ...currentCompany, complement: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                          Bairro
                          <input value={currentCompany.neighborhood} onChange={(e) => setCurrentCompany({ ...currentCompany, neighborhood: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-3">
                          Cidade
                          <input value={currentCompany.city} onChange={(e) => setCurrentCompany({ ...currentCompany, city: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-1">
                          UF (Estado)
                          <input value={currentCompany.state} onChange={(e) => setCurrentCompany({ ...currentCompany, state: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" maxLength={2} />
                        </label>
                      </div>
                    </div>

                    {/* Seção 3: Representante Legal */}
                    <div>
                      <h4 className="text-sm font-black text-brand-dark uppercase tracking-wider mb-4 pb-2 border-b border-slate-100">Representante Legal</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                          Nome do Representante
                          <input value={currentCompany.representativeName} onChange={(e) => setCurrentCompany({ ...currentCompany, representativeName: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700">
                          CPF do Representante
                          <input value={currentCompany.representativeCpf} onChange={(e) => setCurrentCompany({ ...currentCompany, representativeCpf: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                        <label className="block text-sm font-bold text-slate-700 md:col-span-3">
                          Cargo / Título (ex: Sócio Proprietário)
                          <input value={currentCompany.representativeRole} onChange={(e) => setCurrentCompany({ ...currentCompany, representativeRole: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-[44px] font-normal" />
                        </label>
                      </div>
                    </div>

                    <label className="block text-sm font-bold text-slate-700">
                      Observações Internas
                      <textarea value={currentCompany.notes} onChange={(e) => setCurrentCompany({ ...currentCompany, notes: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 min-h-24 font-normal" />
                    </label>
                  </div>
                  <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setCurrentCompany(null)} className="w-full sm:w-auto px-4 py-3 sm:py-2 rounded-lg border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 min-h-[44px]">Cancelar</button>
                    <button type="submit" className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]"><Check className="w-4 h-4"/> Salvar Empresa</button>
                  </div>
                </form>
              ) : companiesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 animate-pulse">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="h-5 w-40 bg-slate-200 rounded mb-2"></div>
                          <div className="h-3 w-24 bg-slate-100 rounded"></div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[1, 2, 3].map((j) => (
                          <div key={j}>
                            <div className="h-3 w-16 bg-slate-200 rounded mb-2"></div>
                            <div className="h-8 w-full bg-slate-100 rounded"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : companies.length === 0 ? (
                <div className="text-slate-600 text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                  <Building className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p>Nenhuma empresa cadastrada ainda.</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap md:whitespace-normal">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 font-bold text-slate-700">Empresa (Razão Social / Fantasia)</th>
                          <th className="px-4 sm:px-6 py-3 font-bold text-slate-700 hidden sm:table-cell">CNPJ</th>
                          <th className="px-4 sm:px-6 py-3 font-bold text-slate-700 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {companies.map((company) => (
                          <tr key={company.id} className="hover:bg-slate-50/50">
                            <td className="px-4 sm:px-6 py-4">
                              <div className="font-bold text-brand-dark">{company.tradeName}</div>
                              <div className="text-slate-500 text-xs">{company.legalName}</div>
                              <div className="text-slate-500 text-xs sm:hidden mt-1">{company.document || 'Sem CNPJ'}</div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-slate-600 hidden sm:table-cell">{company.document || '-'}</td>
                            <td className="px-4 sm:px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button onClick={() => setCurrentCompany(company)} className="text-brand-blue hover:text-brand-blue-dark bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg text-xs font-bold transition-colors min-h-[36px]">Editar</button>
                                <button onClick={() => onDeleteCompany(company.id)} className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg text-xs font-bold transition-colors min-h-[36px]">Excluir</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: CONTRACTS */}
          {activeTab === 'contracts' && (
            <div>
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Tipos de Contrato</h3>
                  <p className="text-sm sm:text-base text-slate-500">Defina os tipos de contrato/serviços que poderão ser vinculados aos clientes.</p>
                </div>
                <button onClick={handleSaveSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]">
                  <Save className="w-4 h-4" /> Salvar Configurações
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
                {localSettings.contractTypes.map((ct, idx) => (
                  <div key={ct.id} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      value={ct.name}
                      onChange={(e) => {
                        const newTypes = [...localSettings.contractTypes];
                        newTypes[idx].name = e.target.value;
                        setLocalSettings({ ...localSettings, contractTypes: newTypes });
                      }}
                      className="w-full sm:flex-1 rounded-lg border border-slate-200 px-3 py-3 sm:py-2 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                      placeholder="Ex: Portaria Virtual"
                    />
                    <button
                      onClick={() => {
                        const newTypes = localSettings.contractTypes.filter(t => t.id !== ct.id);
                        setLocalSettings({ ...localSettings, contractTypes: newTypes });
                      }}
                      className="text-red-500 hover:text-red-700 bg-red-50 px-4 py-3 sm:py-2 rounded-lg font-bold text-sm min-h-[44px] sm:w-auto"
                    >
                      Remover
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newTypes = [...localSettings.contractTypes, { id: Date.now().toString(), name: '' }];
                    setLocalSettings({ ...localSettings, contractTypes: newTypes });
                  }}
                  className="flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto text-brand-blue font-bold text-sm hover:bg-blue-50 py-3 sm:py-2 px-4 rounded-lg mt-4 transition-colors min-h-[44px]"
                >
                  <Plus className="w-4 h-4" /> Adicionar Tipo de Contrato
                </button>
              </div>
            </div>
          )}

          {/* TAB: COMMERCIAL */}
          {activeTab === 'commercial' && (
            <div>
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Padrões Comerciais</h3>
                  <p className="text-sm sm:text-base text-slate-500">Valores e prazos padrão que preencherão automaticamente novas propostas.</p>
                </div>
                <button onClick={handleSaveSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]">
                  <Save className="w-4 h-4" /> Salvar Configurações
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <label className="block text-sm font-bold text-slate-700">
                    <span className="mb-1.5 block">Mensalidade Padrão</span>
                    <input value={localSettings.commercial.monthlyValue} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, monthlyValue: e.target.value}})} className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                  </label>
                  <label className="block text-sm font-bold text-slate-700">
                    <span className="mb-1.5 block">Taxa de Implantação (Setup)</span>
                    <input value={localSettings.commercial.setupValue} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, setupValue: e.target.value}})} className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                  </label>
                  <label className="block text-sm font-bold text-slate-700">
                    <span className="mb-1.5 block">Prazo Padrão</span>
                    <input value={localSettings.commercial.timelineValue} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, timelineValue: e.target.value}})} className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                  </label>
                  <label className="block text-sm font-bold text-slate-700">
                    <span className="mb-1.5 block">Rótulo de Validade</span>
                    <input value={localSettings.commercial.validityLabel} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, validityLabel: e.target.value}})} className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                  </label>
                  <div className="md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                    <h4 className="font-bold text-brand-dark mb-4">Contato Comercial Padrão na Proposta</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <label className="block text-sm font-bold text-slate-700">
                        Nome
                        <input value={localSettings.commercial.contactName} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, contactName: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                      </label>
                      <label className="block text-sm font-bold text-slate-700">
                        Telefone
                        <input value={localSettings.commercial.contactPhone} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, contactPhone: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                      </label>
                      <label className="block text-sm font-bold text-slate-700">
                        Email
                        <input value={localSettings.commercial.contactEmail} onChange={e => setLocalSettings({...localSettings, commercial: {...localSettings.commercial, contactEmail: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ENGINE (Motor de Regras) */}
          {activeTab === 'engine' && (
            <div>
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Parametrização do Motor</h3>
                  <p className="text-sm sm:text-base text-slate-500">Defina o comportamento do sistema para geração de propostas e contratos.</p>
                </div>
                <button onClick={handleSaveSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]">
                  <Save className="w-4 h-4" /> Salvar Configurações
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
                <label className="block text-sm font-bold text-slate-700">
                  Empresa Emissora Padrão
                  <p className="text-xs font-normal text-slate-500 mt-1 mb-2">Selecione qual CNPJ o sistema deve utilizar automaticamente ao criar novos Leads e Clientes.</p>
                  <select
                    value={localSettings.engine?.defaultCompanyId || ''}
                    onChange={e => setLocalSettings({...localSettings, engine: {...localSettings.engine, defaultCompanyId: e.target.value}})}
                    className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm bg-slate-50 focus:outline-none focus:border-brand-blue min-h-[44px]"
                  >
                    <option value="">Nenhuma (Forçar seleção manual)</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.tradeName} ({c.document})</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}

          {/* TAB: TEXTS */}
          {activeTab === 'texts' && (
            <div>
              <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Modelos de Texto</h3>
                  <p className="text-sm sm:text-base text-slate-500">Textos padrão que preencherão automaticamente as seções de novas propostas.</p>
                </div>
                <button onClick={handleSaveSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]">
                  <Save className="w-4 h-4" /> Salvar Configurações
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
                <label className="block text-sm font-bold text-slate-700">
                  Texto de Apresentação
                  <textarea value={localSettings.texts.presentationBody} onChange={e => setLocalSettings({...localSettings, texts: {...localSettings.texts, presentationBody: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-32" />
                </label>
                <label className="block text-sm font-bold text-slate-700">
                  Itens de Escopo (1 por linha)
                  <textarea value={joinLines(localSettings.texts.scopeItems)} onChange={e => setLocalSettings({...localSettings, texts: {...localSettings.texts, scopeItems: splitLines(e.target.value)}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-32" />
                </label>
                <label className="block text-sm font-bold text-slate-700">
                  Responsabilidades da Trontec
                  <textarea value={localSettings.texts.trontecResponsibilities} onChange={e => setLocalSettings({...localSettings, texts: {...localSettings.texts, trontecResponsibilities: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-24" />
                </label>
                <label className="block text-sm font-bold text-slate-700">
                  Responsabilidades do Cliente
                  <textarea value={localSettings.texts.clientResponsibilities} onChange={e => setLocalSettings({...localSettings, texts: {...localSettings.texts, clientResponsibilities: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-24" />
                </label>
                <label className="block text-sm font-bold text-slate-700">
                  Texto de Encerramento
                  <textarea value={localSettings.texts.closingBody} onChange={e => setLocalSettings({...localSettings, texts: {...localSettings.texts, closingBody: e.target.value}})} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-32" />
                </label>
              </div>
            </div>
          )}

          {/* TAB: CONTRACT TEXTS */}
          {activeTab === 'contractTexts' && (
            <div className="flex flex-col flex-initial lg:flex-1 min-h-0">
              <div className="mb-4 sm:mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-1">
                    <h3 className="text-xl sm:text-2xl font-black text-brand-dark">Modelos de Contratos</h3>
                    <select 
                      value={selectedContractTypeId} 
                      onChange={e => setSelectedContractTypeId(e.target.value)} 
                      className="bg-white border border-slate-200 rounded-lg px-4 py-2 sm:py-1.5 text-sm font-bold text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue shadow-sm cursor-pointer min-h-[44px] sm:min-h-0"
                    >
                      <option value="" disabled>Escolha um tipo de contrato...</option>
                      {localSettings.contractTypes.map(ct => (
                        <option key={ct.id} value={ct.id}>{ct.name}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-sm sm:text-base text-slate-500">Gerencie a estrutura base para cada tipo de contrato.</p>
                </div>
                <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => {
                        if (!selectedContractTypeId) return;
                        const newTypes = localSettings.contractTypes.map(item => {
                            if (item.id === selectedContractTypeId) {
                                const currentBlocks = item.blocks || (Array.isArray(item.clauses) ? item.clauses.map((c: any, i: number) => ({ id: `b-${i}`, name: `Bloco ${i+1}`, content: c })) : []);
                                const newBlock = { id: `b-${Date.now()}`, name: `Novo Bloco`, content: '' };
                                return { ...item, blocks: [...currentBlocks, newBlock], clauses: undefined };
                            }
                            return item;
                        });
                        setLocalSettings({...localSettings, contractTypes: newTypes});
                    }}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 sm:py-2 rounded-lg bg-brand-blue text-white font-bold hover:bg-brand-blue-dark transition-colors min-h-[44px]"
                  >
                    <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Novo Bloco</span><span className="sm:hidden">Bloco</span>
                  </button>
                  {selectedContractTypeId && (
                    <button 
                      onClick={() => setShowPreview(true)}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 sm:py-2 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors min-h-[44px]"
                    >
                      <Eye className="w-4 h-4" /> <span className="hidden sm:inline">Visualizar Modelo</span><span className="sm:hidden">Ver</span>
                    </button>
                  )}
                  <button onClick={handleSaveSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 min-h-[44px]">
                    <Save className="w-4 h-4" /> <span className="hidden sm:inline">Salvar Modelo</span><span className="sm:hidden">Salvar</span>
                  </button>
                </div>

                {/* Mobile Toggle Button for Tags */}
                <div className="lg:hidden">
                  <button
                    onClick={() => setShowMobileTags(!showMobileTags)}
                    className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm ${
                      showMobileTags 
                        ? 'bg-brand-dark text-white border-brand-dark' 
                        : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
                    }`}
                  >
                    <Info className="w-4 h-4" />
                    {showMobileTags ? 'Esconder Tags Inteligentes' : 'Ver Tags Inteligentes'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-6 flex-initial lg:flex-1 min-h-0 lg:overflow-hidden pb-10 lg:pb-0">
                {/* Editor Area */}
                <div className="flex-initial lg:flex-1 overflow-visible lg:overflow-y-auto lg:pr-2 space-y-6 min-h-0">

                  {selectedContractTypeId && (
                    <div className="space-y-4">
                      {(() => {
                        const ct = localSettings.contractTypes?.find(t => t.id === selectedContractTypeId);
                        const source = ct?.blocks || ct?.clauses;
                        let blocks: any[] = [];
                        
                        if (Array.isArray(source)) {
                          blocks = source.map((item, idx) => {
                            if (typeof item === 'string') {
                              return { id: `block-${idx}`, name: `Bloco ${idx + 1}`, content: item };
                            }
                            return item;
                          });
                        }
                        
                        return blocks.map((block, idx) => (
                          <div key={block.id || idx} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group">
                            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                <input 
                                  value={block.name}
                                  onChange={(e) => {
                                    const newTypes = localSettings.contractTypes.map(item => {
                                      if (item.id === selectedContractTypeId) {
                                        const currentBlocks = item.blocks || (Array.isArray(item.clauses) ? item.clauses.map((c: any, i: number) => ({ id: `b-${i}`, name: `Bloco ${i+1}`, content: c })) : []);
                                        const updatedBlocks = currentBlocks.map((b: any, i: number) => i === idx ? { ...b, name: e.target.value } : b);
                                        return { ...item, blocks: updatedBlocks, clauses: undefined };
                                      }
                                      return item;
                                    });
                                    setLocalSettings({...localSettings, contractTypes: newTypes});
                                  }}
                                  className="text-xs font-black text-slate-600 uppercase bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-brand-blue rounded px-1 w-full"
                                  placeholder="Nome do Bloco"
                                />
                              </div>
                              <button 
                                onClick={() => {
                                  const newTypes = localSettings.contractTypes.map(item => {
                                    if (item.id === selectedContractTypeId) {
                                      const currentBlocks = item.blocks || (Array.isArray(item.clauses) ? item.clauses.map((c: any, i: number) => ({ id: `b-${i}`, name: `Bloco ${i+1}`, content: c })) : []);
                                      const updatedBlocks = currentBlocks.filter((_: any, i: number) => i !== idx);
                                      return { ...item, blocks: updatedBlocks, clauses: undefined };
                                    }
                                    return item;
                                  });
                                  setLocalSettings({...localSettings, contractTypes: newTypes});
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="p-4">
                              <RichTextEditor 
                                value={block.content}
                                onChange={(content) => {
                                  const newTypes = localSettings.contractTypes.map(item => {
                                    if (item.id === selectedContractTypeId) {
                                      const currentBlocks = item.blocks || (Array.isArray(item.clauses) ? item.clauses.map((c: any, i: number) => ({ id: `b-${i}`, name: `Bloco ${i+1}`, content: c })) : []);
                                      const updatedBlocks = currentBlocks.map((b: any, i: number) => i === idx ? { ...b, content } : b);
                                      return { ...item, blocks: updatedBlocks, clauses: undefined };
                                    }
                                    return item;
                                  });
                                  setLocalSettings({...localSettings, contractTypes: newTypes});
                                }}
                                placeholder={`Escreva o conteúdo do bloco...`}
                              />
                            </div>
                          </div>
                        ));
                      })()}

                      {(() => {
                        const ct = localSettings.contractTypes?.find(t => t.id === selectedContractTypeId);
                        const hasContent = (ct?.blocks && ct.blocks.length > 0) || (ct?.clauses && ct.clauses.length > 0);
                        if (!ct || hasContent) return null;
                        
                        return (
                          <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-slate-200">
                               <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                               <p className="text-slate-500 font-medium">Nenhum bloco definido para este modelo.</p>
                               <button 
                                  onClick={() => {
                                      const newTypes = localSettings.contractTypes.map(item => 
                                          item.id === selectedContractTypeId ? { ...item, blocks: [{ id: `b-${Date.now()}`, name: 'Novo Bloco', content: '' }], clauses: undefined } : item
                                      );
                                      setLocalSettings({...localSettings, contractTypes: newTypes});
                                  }}
                                  className="mt-4 text-brand-blue font-bold text-sm hover:underline"
                               >
                                  Começar novo bloco
                               </button>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Sidebar - Placeholders */}
                <div className={`w-full lg:w-80 shrink-0 ${showMobileTags ? 'block' : 'hidden lg:block'} order-last lg:order-none overflow-visible lg:overflow-y-auto lg:max-h-full space-y-4 pb-20 lg:pb-0 pt-10 lg:pt-0 border-t lg:border-t-0 border-slate-100 lg:border-none`}>
                  <div className="bg-brand-dark rounded-xl p-5 text-white shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-1.5 bg-brand-yellow rounded-lg text-brand-dark">
                        <Info className="w-4 h-4" />
                      </div>
                      <h4 className="font-black text-sm uppercase tracking-wider">Tags Inteligentes</h4>
                    </div>
                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                      Use estas tags no texto para que o sistema as preencha automaticamente ao gerar o contrato.
                    </p>

                    <div className="space-y-6">
                      <div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">Empresa (Trontec)</span>
                        <div className="space-y-2">
                           <TagItem label="Identificação Completa" tag="((EMPRESA_DETALHES))" />
                           <TagItem label="Nome Fantasia" tag="((EMPRESA))" />
                           <TagItem label="Representante Legal" tag="((EMPRESA_REPRESENTANTE))" />
                           <TagItem label="CPF Representante" tag="((EMPRESA_REPRESENTANTE_CPF))" />
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">Cliente (Condomínio)</span>
                        <div className="space-y-2">
                           <TagItem label="Identificação Completa" tag="((CLIENTE_DETALHES))" />
                           <TagItem label="Razão Social / Nome" tag="((CONTRATANTE))" />
                           <TagItem label="CNPJ / CPF" tag="((DOCUMENTO))" />
                           <TagItem label="Representante (Síndico)" tag="((REPRESENTANTE))" />
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3">Valores & Prazos</span>
                        <div className="space-y-2">
                           <TagItem label="Preço Mensal" tag="((PRECO_SERVICO))" />
                           <TagItem label="Dia de Vencimento" tag="((DIA))" />
                           <TagItem label="Prazo do Contrato (Meses)" tag="((PRAZO_CONTRATO))" />
                           <TagItem label="Data de hoje" tag="((DATA_HOJE))" />
                           <TagItem label="Data Início Contrato" tag="((DATA_INICIO))" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ContractPreviewModal 
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        type={localSettings.contractTypes.find(t => t.id === selectedContractTypeId) || null}
      />
    </>
  );
};

const TagItem: React.FC<{ label: string; tag: string }> = ({ label, tag }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(tag);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer" onClick={handleCopy}>
      <div className="overflow-hidden mr-2">
        <p className="text-[10px] font-bold text-brand-yellow truncate">{label}</p>
        <p className="text-[9px] font-mono text-slate-400 truncate">{tag}</p>
      </div>
      <div className={`p-1 rounded bg-brand-yellow/10 text-brand-yellow transition-all ${copied ? 'opacity-100 scale-110' : 'opacity-0 scale-90 group-hover:opacity-100'}`}>
        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      </div>
    </div>
  );
};
