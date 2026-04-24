import React, { useState } from 'react';
import { UserCheck, Plus, Check, Trash2, Search, Mail, Phone, FileText } from 'lucide-react';
import { ProfessionalManagerData } from '../types';

interface ProfessionalManagerManagerProps {
  managers: ProfessionalManagerData[];
  onSave: (manager: ProfessionalManagerData) => void;
  onDelete: (id: string) => void;
  loading: boolean;
}

export const ProfessionalManagerManager: React.FC<ProfessionalManagerManagerProps> = ({ managers, onSave, onDelete, loading }) => {
  const [currentManager, setCurrentManager] = useState<ProfessionalManagerData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredManagers = managers.filter(m => {
    const matchesName = m.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDoc = m.document && m.document.includes(searchQuery);
    const parent = !m.type || m.type === 'individual' 
      ? managers.find(p => p.id === m.companyId) 
      : null;
    const matchesParent = parent && parent.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesName || matchesDoc || !!matchesParent;
  });

  const handleSave = () => {
    if (currentManager) {
      onSave(currentManager);
      setCurrentManager(null);
    }
  };

  const DEFAULT_MANAGER: ProfessionalManagerData = {
    id: '',
    name: '',
    type: 'company',
    document: '',
    phone: '',
    email: '',
    notes: ''
  };

  return (
    <div className="h-full flex flex-col">
      {!currentManager ? (
        <div className="flex-1 flex flex-col">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black text-brand-dark">Base de Síndicos</h3>
              <p className="text-slate-500">Gerencie empresas e profissionais que atendem seus condomínios.</p>
            </div>
            <button 
              onClick={() => setCurrentManager(DEFAULT_MANAGER)} 
              className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm min-h-[44px]"
            >
              <Plus className="w-4 h-4" /> Novo Registro
            </button>
          </div>

          <div className="mb-6">
            <div className="relative max-w-lg">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Buscar por nome, empresa ou CPF..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 transition-all shadow-sm"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Carregando base central...</p>
            </div>
          ) : filteredManagers.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <UserCheck className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-600 font-bold">Nenhum registro encontrado.</p>
              <p className="text-sm text-slate-400 mt-1">Cadastre empresas ou síndicos para gerenciar sua base.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredManagers.map(manager => {
                const isCompany = manager.type === 'company';
                const parentCompany = !isCompany && manager.companyId 
                  ? managers.find(m => m.id === manager.companyId) 
                  : null;

                return (
                  <div 
                    key={manager.id} 
                    className={`bg-white p-4 sm:p-5 rounded-xl border transition-all cursor-pointer group shadow-sm hover:shadow-md ${isCompany ? 'border-brand-blue/20' : 'border-slate-200'}`}
                    onClick={() => setCurrentManager(manager)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {isCompany ? (
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black text-brand-blue uppercase tracking-widest bg-brand-blue/5 border border-brand-blue/10">
                              Empresa Admin
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200">
                              Síndico Profissional
                            </div>
                          )}
                          <h4 className="font-bold text-brand-dark truncate group-hover:text-brand-blue transition-colors text-lg">{manager.name}</h4>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-2 flex-wrap">
                          {parentCompany && (
                            <p className="text-xs text-brand-blue flex items-center gap-1.5 font-bold">
                               <Check className="w-3.5 h-3.5" /> Atende pela: {parentCompany.name}
                            </p>
                          )}
                          {manager.document && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                              <FileText className="w-3.5 h-3.5 text-slate-400" /> {manager.document}
                            </p>
                          )}
                          {manager.phone && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                              <Phone className="w-3.5 h-3.5 text-slate-400" /> {manager.phone}
                            </p>
                          )}
                          {manager.email && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                              <Mail className="w-3.5 h-3.5 text-slate-400" /> {manager.email}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); setCurrentManager(manager); }}
                          className="text-brand-blue hover:text-brand-blue-dark bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <button onClick={() => setCurrentManager(null)} className="text-slate-400 hover:text-brand-blue mb-2 flex items-center gap-1 text-sm font-bold transition-colors">
                 ← Voltar para lista
              </button>
              <h2 className="text-3xl font-black text-brand-dark">{currentManager.id ? 'Editar Síndico' : 'Novo Síndico'}</h2>
              <p className="text-slate-500 text-sm">Dados cadastrais do síndico profissional.</p>
            </div>
            <div className="flex items-center gap-3">
              {currentManager.id && (
                <button 
                  onClick={() => { if(confirm('Excluir este síndico?')) { onDelete(currentManager.id); setCurrentManager(null); } }} 
                  className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-blue text-white hover:bg-brand-blue-dark font-black shadow-lg shadow-brand-blue/20 transition-all min-h-[44px]">
                <Check className="w-5 h-5" /> Salvar Cadastro
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <button 
                  type="button"
                  onClick={() => setCurrentManager({...currentManager, type: 'company'})}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${currentManager.type === 'company' ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20' : 'bg-white text-slate-400 border border-slate-200'}`}
                >
                  Empresa / Administradora
                </button>
                <button 
                  type="button"
                  onClick={() => setCurrentManager({...currentManager, type: 'individual'})}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${currentManager.type === 'individual' ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20' : 'bg-white text-slate-400 border border-slate-200'}`}
                >
                  Síndico (Pessoa Física)
                </button>
              </div>

              {currentManager.type === 'individual' && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Empresa Vinculada (Mãe)</label>
                  <select 
                    value={currentManager.companyId || ''} 
                    onChange={e => setCurrentManager({...currentManager, companyId: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all text-sm font-medium"
                  >
                    <option value="">-- Síndico Independente (Autônomo) --</option>
                    {managers.filter(m => m.type === 'company').map(company => (
                      <option key={company.id} value={company.id}>{company.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="md:col-span-2">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                  {currentManager.type === 'company' ? 'Razão Social / Nome da Empresa *' : 'Nome Completo do Síndico *'}
                </label>
                <input 
                  type="text" 
                  value={currentManager.name} 
                  onChange={e => setCurrentManager({...currentManager, name: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all" 
                  placeholder={currentManager.type === 'company' ? "Ex: Administradora Pro-Síndico Ltda" : "Ex: João da Silva"}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                  {currentManager.type === 'company' ? 'CNPJ da Empresa' : 'CPF do Síndico'}
                </label>
                <input 
                  type="text" 
                  value={currentManager.document} 
                  onChange={e => setCurrentManager({...currentManager, document: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all" 
                  placeholder={currentManager.type === 'company' ? "00.000.000/0001-00" : "000.000.000-00"}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Telefone / WhatsApp</label>
                <input 
                  type="text" 
                  value={currentManager.phone} 
                  onChange={e => setCurrentManager({...currentManager, phone: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all" 
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">E-mail Comercial</label>
                <input 
                  type="email" 
                  value={currentManager.email} 
                  onChange={e => setCurrentManager({...currentManager, email: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all" 
                  placeholder="contato@sindico.com.br"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Observações / Interno</label>
                <textarea 
                  rows={4}
                  value={currentManager.notes} 
                  onChange={e => setCurrentManager({...currentManager, notes: e.target.value})} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-blue transition-all resize-none" 
                  placeholder="Histórico, especialidades, etc..."
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
