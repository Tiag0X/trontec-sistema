import React, { useEffect, useState } from 'react';
import { Plus, X, Edit, FileText, Download, Check } from 'lucide-react';
import { ContractData, ClientData, ContractType, CompanyData, SystemSettings } from '../types';
import { api } from '../services/api';
import { Toaster, toast } from 'sonner';
import { ContractGenerationModal } from './ContractGenerationModal';

interface ContractFormProps {
  currentClient: ClientData;
  onChange: (client: ClientData) => void;
  contractTypes: ContractType[];
  companies?: CompanyData[];
  settings?: SystemSettings;
}

export const ContractForm: React.FC<ContractFormProps> = ({ currentClient, onChange, contractTypes, companies, settings }) => {
  const [contracts, setContracts] = useState<ContractData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState<string | null>(null);

  const loadContracts = async () => {
    if (!currentClient.id) {
      setContracts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getContracts(currentClient.id);
      setContracts(data);
    } catch (e) {
      console.error(e);
      alert('Erro ao carregar contratos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
  }, [currentClient.id]);

  const handleAddContract = async () => {
    if (!companies || companies.length === 0) return;
    const newContract: Partial<ContractData> = {
      clientId: currentClient.id,
      companyId: currentClient.companyId || companies[0].id,
      type: contractTypes[0]?.id || '',
      status: 'active',
      version: 1,
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
      paymentDay: 10,
      contractTerm: 12,
      monthlyValue: 0,
      notes: '',
      payload: null
    };
    
    try {
      await api.saveContract(newContract);
      loadContracts();
    } catch {
      alert("Erro ao criar contrato base");
    }
  };

  const handleUpdateContract = async (id: string, updates: Partial<ContractData>) => {
    setContracts(contracts.map(c => c.id === id ? { ...c, ...updates } : c));
    const contractToSave = contracts.find(c => c.id === id);
    if (!contractToSave) return;
    try {
      await api.saveContract({ ...contractToSave, ...updates });
    } catch {
      console.error("Erro ao atualizar contrato base");
    }
  };

  const handleGenerateContract = (contractId: string) => {
    if (!settings || !companies) {
      alert("Configurações não carregadas completamente.");
      return;
    }
    setIsGeneratorOpen(contractId);
  };

  const handleSaveContractPayload = async (contractId: string, contractPayload: Partial<ContractData>) => {
    try {
      const contractToSave = contracts.find(c => c.id === contractId);
      if (!contractToSave) return;
      await api.saveContract({ ...contractToSave, ...contractPayload });
      setIsGeneratorOpen(null);
      loadContracts();
    } catch (e) {
      console.error(e);
      alert("Erro ao salvar geração de contrato");
    }
  };

  const handleRemoveContract = async (id: string) => {
    if(!confirm("Atenção: Deseja apagar permanentemente este contrato?")) return;
    try {
      await api.deleteContract(id);
      loadContracts();
    } catch {
      alert("Erro ao apagar");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Contratos do Cliente</label>
        <button 
          type="button"
          onClick={handleAddContract}
          className="text-brand-blue font-bold text-sm hover:text-brand-blue-dark flex items-center gap-1 transition-colors"
        >
          <Plus className="w-4 h-4" /> Adicionar Contrato
        </button>
      </div>
      
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm animate-pulse">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-16 bg-slate-200 rounded"></div>
                  <div className="h-4 w-8 bg-slate-200 rounded"></div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((j) => (
                  <div key={j}>
                    <div className="h-3 w-20 bg-slate-200 rounded mb-2"></div>
                    <div className="h-8 w-full bg-slate-100 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : contracts.length > 0 ? (
        <div className="space-y-4">
          {contracts.map((contract) => (
            <div key={contract.id} className="p-5 border border-slate-200 rounded-xl bg-white shadow-sm space-y-4 relative group hover:border-brand-blue/30 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase ${
                    contract.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {contract.status === 'active' ? 'Ativo' : 'Rascunho'}
                  </span>
                  <span className="text-xs text-slate-400">v{contract.version}</span>
                </div>
                <button type="button" onClick={() => handleRemoveContract(contract.id)} className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all" title="Remover">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Tipo de Contrato</label>
                  <select 
                    value={(() => {
                      const match = contractTypes.find(t => 
                        String(t.id) === String(contract.type) || 
                        t.name.toLowerCase().trim() === String(contract.type).toLowerCase().trim()
                      );
                      return match ? match.id : contract.type;
                    })()} 
                    onChange={e => handleUpdateContract(contract.id, { type: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                  >
                    {contractTypes.length === 0 && <option value="">Nenhum modelo configurado</option>}
                    {contractTypes.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Valor Mensal (R$)</label>
                  <input 
                    type="number" 
                    value={contract.monthlyValue} 
                    onChange={e => handleUpdateContract(contract.id, { monthlyValue: parseFloat(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Dia de Vencimento</label>
                  <input 
                    type="number" 
                    min="1" max="31"
                    value={contract.paymentDay || ''} 
                    onChange={e => handleUpdateContract(contract.id, { paymentDay: parseInt(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                    placeholder="Dia 1 a 31"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Prazo do Contrato (Meses)</label>
                  <input
                    type="number"
                    min="1"
                    value={contract.contractTerm || ''}
                    onChange={e => handleUpdateContract(contract.id, { contractTerm: parseInt(e.target.value) })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                    placeholder="12 meses"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Início do Contrato</label>
                  <input 
                    type="date" 
                    value={contract.startDate.split('T')[0]} 
                    onChange={e => handleUpdateContract(contract.id, { startDate: new Date(e.target.value).toISOString() })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pt-4 border-t border-slate-200 text-sm">
                {contract.payload ? (
                  <span className="text-green-600 font-bold flex items-center gap-1.5">
                    <Check className="w-5 h-5 sm:w-4 sm:h-4" /> <span className="text-sm sm:text-xs">Minuta Registrada ({new Date(contract.updatedAt || contract.startDate).toLocaleDateString('pt-BR')})</span>
                  </span>
                ) : (
                  <span className="text-slate-400 italic">Sem minuta de contrato atrelada</span>
                )}
                <button 
                  onClick={() => handleGenerateContract(contract.id)} 
                  className={`w-full sm:w-auto justify-center font-bold flex items-center gap-2 px-4 py-3 sm:py-2 rounded-lg transition-colors min-h-[44px] ${
                    contract.payload 
                      ? 'text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200' 
                      : 'text-white bg-brand-blue hover:bg-brand-blue-dark shadow-sm'
                  }`}
                >
                  {contract.payload ? <Edit className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  {contract.payload ? 'Revisar Documento' : 'Gerar Emissão de Contrato'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl bg-white">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="text-slate-700 font-bold mb-1">Nenhum contrato ativo</h4>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mb-4">
            Adicione contratos vinculados a este cliente para definir seus valores mensais e vencimentos.
          </p>
          <button 
            type="button"
            onClick={handleAddContract}
            className="bg-brand-blue hover:bg-brand-blue-dark text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Registrar Primeiro Contrato
          </button>
        </div>
      )}

      {isGeneratorOpen && settings && companies && (
        <ContractGenerationModal 
          client={currentClient}
          companies={companies}
          settings={settings}
          existingContract={contracts.find(c => c.id === isGeneratorOpen)}
          onClose={() => setIsGeneratorOpen(null)}
          onSave={async (payload) => handleSaveContractPayload(isGeneratorOpen, payload)}
        />
      )}
    </div>
  );
};
