import React, { useState, useEffect } from 'react';
import { X, Check, FileText, LayoutGrid, Plus, Trash2, Download, AlertCircle, RefreshCw } from 'lucide-react';
import { ContractData, ClientData, CompanyData, SystemSettings, ProposalSummary } from '../types';
import { ContractBuilderService } from '../services/ContractBuilderService';
import { api } from '../services/api';
import { RichTextEditor } from './RichTextEditor';

interface ContractGenerationModalProps {
  client: ClientData;
  companies: CompanyData[];
  settings: SystemSettings | null;
  existingContract?: ContractData;
  onClose: () => void;
  onSave: (contract: Partial<ContractData>) => Promise<void>;
}

export const ContractGenerationModal: React.FC<ContractGenerationModalProps> = ({ client, companies, settings, existingContract, onClose, onSave }) => {
  const [step, setStep] = useState<'source' | 'editor'>(existingContract?.payload ? 'editor' : 'source');
  const [proposals, setProposals] = useState<ProposalSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  // Editor states
  const [contractPayload, setContractPayload] = useState<any>(existingContract?.payload || null);
  const [contractType, setContractType] = useState(existingContract?.type || settings?.contractTypes[0]?.id || '');
  const [contractStatus, setContractStatus] = useState<'draft' | 'active'>((existingContract?.status as any) || 'draft');
  const [downloading, setDownloading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const data = await api.getProposalSummaries();
        const clientProposals = data.filter(p => p.leadId === client.id);
        setProposals(clientProposals);
      } catch(e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, [client.id]);

  const normalizeBlocks = (payload: any): any[] => {
    const rawBlocks = payload?.authoring?.blocks;
    const rawClauses = payload?.authoring?.clauses;
    const source = Array.isArray(rawBlocks)
      ? rawBlocks
      : Array.isArray(rawClauses)
        ? rawClauses
        : typeof rawClauses === 'string'
          ? [rawClauses]
          : [];

    return source.map((item: any, idx: number) => {
      if (typeof item === 'string') {
        return { id: `b-${idx}`, name: `Bloco ${idx + 1}`, content: item, order: idx };
      }
      const parsedOrder = Number(item?.order);
      return {
        ...item,
        id: item?.id || `b-${idx}`,
        name: item?.name || `Bloco ${idx + 1}`,
        content: item?.content || '',
        order: Number.isFinite(parsedOrder) ? parsedOrder : idx
      };
    }).sort((a: any, b: any) => a.order - b.order).map((block: any, idx: number) => ({ ...block, order: idx }));
  };

  const resolveContractTypeName = (typeIdOrName: string) => {
    const match = settings?.contractTypes.find(t =>
      String(t.id) === String(typeIdOrName) ||
      String(t.name).toLowerCase().trim() === String(typeIdOrName || '').toLowerCase().trim()
    );
    return (match?.name || String(typeIdOrName || '')).trim();
  };

  const withNormalizedAuthoring = (payload: any) => ({
    ...(payload || {}),
    commercial: {
      ...(payload?.commercial || {}),
      paymentDay: Number.isFinite(Number(existingContract?.paymentDay))
        ? Number(existingContract?.paymentDay)
        : Number.isFinite(Number(payload?.commercial?.paymentDay))
          ? Number(payload?.commercial?.paymentDay)
          : 10,
      contractTerm: Number.isFinite(Number(existingContract?.contractTerm))
        ? Number(existingContract?.contractTerm)
        : Number.isFinite(Number(payload?.commercial?.contractTerm))
          ? Number(payload?.commercial?.contractTerm)
          : 12
    },
    metadata: {
      ...(payload?.metadata || {}),
      contractTypeName: resolveContractTypeName(contractType)
    },
    authoring: {
      ...(payload?.authoring || {}),
      blocks: normalizeBlocks(payload),
      clauses: undefined
    }
  });

  const handleGenerate = async () => {
    if (!settings) return;
    setGenerating(true);
    let proposalData: any = undefined;

    const company = companies.find(c => c.id === client.companyId) || companies[0];

    if (selectedProposalId) {
      try {
        proposalData = await api.getProposal(selectedProposalId);
      } catch (e) {
        alert("Erro ao buscar proposta selecionada.");
        setGenerating(false);
        return;
      }
    }

    const typeObj = settings.contractTypes.find(t => 
      String(t.id) === String(contractType) || 
      t.name.toLowerCase().trim() === String(contractType).toLowerCase().trim()
    );

    const payload = ContractBuilderService.buildPayload(
      client, 
      company, 
      settings, 
      proposalData, 
      typeObj,
      existingContract?.monthlyValue,
      existingContract?.paymentDay,
      existingContract?.contractTerm
    );
    
    setContractPayload(payload);
    setStep('editor');
    setGenerating(false);
  };

  const handleTypeChange = (newTypeId: string) => {
    setContractType(newTypeId);
    
    const typeObj = settings?.contractTypes.find(t => 
      String(t.id) === String(newTypeId) || 
      String(t.name).toLowerCase() === String(newTypeId).toLowerCase()
    );
    const company = companies.find(c => c.id === client.companyId) || companies[0];

    if (typeObj && contractPayload && settings) {
      const payload = ContractBuilderService.buildPayload(
        client,
        company,
        settings,
        undefined,
        typeObj,
        contractPayload.commercial?.monthlyValue,
        contractPayload.commercial?.paymentDay,
        contractPayload.commercial?.contractTerm
      );

      setContractPayload(payload);
      setIsSaved(false);
    }
  };

  const handleReloadFromTemplate = () => {
    if (!settings) return;
    if (!confirm("Isso irá substituir todas as edições manuais feitas nos blocos pelas versões originais do modelo. Deseja continuar?")) return;

    const typeObj = settings.contractTypes.find(t => 
      String(t.id) === String(contractType) || 
      t.name.toLowerCase().trim() === String(contractType).toLowerCase().trim()
    );
    
    const company = companies.find(c => c.id === client.companyId) || companies[0];

    const payload = ContractBuilderService.buildPayload(
      client, 
      company, 
      settings, 
      undefined, 
      typeObj,
      contractPayload?.commercial?.monthlyValue,
      contractPayload?.commercial?.paymentDay,
      contractPayload?.commercial?.contractTerm
    );
    
    setContractPayload(payload);
    setIsSaved(false);
  };

  const handleSave = async () => {
    setErrorMessage(null);
    try {
      const normalizedPayload = withNormalizedAuthoring(contractPayload);
      setContractPayload(normalizedPayload);
      const newContract: Partial<ContractData> = {
        ...existingContract,
        type: contractType,
        status: contractStatus,
        paymentDay: Number(normalizedPayload?.commercial?.paymentDay) || 10,
        contractTerm: Number(normalizedPayload?.commercial?.contractTerm) || 12,
        payload: normalizedPayload
      };
      if (selectedProposalId) {
        newContract.proposalId = selectedProposalId;
      }
      await onSave(newContract);
      setIsSaved(true);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (e) {
      setErrorMessage("Erro ao salvar contrato. Tente novamente.");
    }
  };

  const handleDownloadPDF = async () => {
    if (!contractPayload) return;
    setDownloading(true);
    setErrorMessage(null);
    try {
      const normalizedPayload = withNormalizedAuthoring(contractPayload);
      setContractPayload(normalizedPayload);
      const fullContract: ContractData = {
        ...existingContract,
        id: existingContract?.id || 'new-temp',
        clientId: client.id,
        companyId: client.companyId || (companies[0]?.id || ''),
        type: contractType,
        status: contractStatus,
        paymentDay: Number(normalizedPayload?.commercial?.paymentDay) || 10,
        contractTerm: Number(normalizedPayload?.commercial?.contractTerm) || 12,
        payload: normalizedPayload,
        version: existingContract?.version || 1,
        startDate: existingContract?.startDate || new Date().toISOString(),
        endDate: existingContract?.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        monthlyValue: normalizedPayload.commercial?.monthlyValue || 0,
        notes: existingContract?.notes || '',
      };

      const blob = await api.generateContractPDF(fullContract);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Contrato_${client.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 1000);
    } catch (e) {
      setErrorMessage("Erro ao gerar PDF. Tente novamente.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[1400px] max-h-[95vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-black text-brand-dark">Gerar Emissão de Contrato</h3>
              <p className="text-sm text-slate-500">Siga os passos abaixo para criar o documento</p>
            </div>
            <button onClick={onClose} aria-label="Fechar modal" className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Step Indicator */}
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${step === 'source' ? 'bg-brand-blue text-white' : 'bg-green-100 text-green-700'}`}>
              {step === 'source' ? (
                <><div className="w-5 h-5 rounded-full border-2 border-white bg-blue-400 animate-pulse"></div> Passo 1 de 2</>
              ) : (
                <><Check className="w-4 h-4" /> Concluído</>
              )}
            </div>
            <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-500 ${step === 'source' ? 'w-1/2 bg-brand-blue' : 'w-full bg-green-500'}`}></div>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${step === 'editor' ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-400'}`}>
              {step === 'editor' ? (
                <><div className="w-5 h-5 rounded-full border-2 border-white bg-blue-400 animate-pulse"></div> Passo 2 de 2</>
              ) : (
                <>Revisão</>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
          {errorMessage && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-bold text-red-700">{errorMessage}</p>
              </div>
              <button 
                onClick={() => setErrorMessage(null)} 
                className="p-1 text-red-400 hover:text-red-600 hover:bg-red-100 rounded"
                aria-label="Fechar mensagem de erro"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          
          {step === 'source' ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-brand-blue" />
                  Origem do Contrato
                </h4>
                
                <div className="space-y-4">
                  <label className="flex items-start gap-4 p-4 border border-brand-blue rounded-lg bg-blue-50/50 cursor-pointer">
                    <input 
                      type="radio" 
                      name="source" 
                      className="mt-1"
                      checked={selectedProposalId === null}
                      onChange={() => setSelectedProposalId(null)}
                    />
                    <div>
                      <div className="font-bold text-brand-dark">Apenas Cadastro (Contrato Manual)</div>
                      <div className="text-sm text-slate-500">Gera um contrato apenas com os dados do cliente e da empresa. O escopo e valores devem ser preenchidos manualmente pelo editor.</div>
                    </div>
                  </label>

                  {loading ? (
                    <div className="text-sm text-slate-500 py-2">Buscando propostas...</div>
                  ) : proposals.length > 0 ? (
                    <div>
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 mt-4">Ou selecione uma proposta prévia:</div>
                      {proposals.map(p => (
                        <label key={p.id} className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${selectedProposalId === p.id ? 'border-brand-blue bg-blue-50/50' : 'border-slate-200 hover:bg-slate-50'}`}>
                          <div className="flex items-center gap-4">
                            <input 
                              type="radio" 
                              name="source" 
                              checked={selectedProposalId === p.id}
                              onChange={() => setSelectedProposalId(p.id)}
                            />
                            <div>
                              <div className="font-bold text-slate-800">{p.clientName}</div>
                              <div className="text-sm text-slate-500">Proposta Fechada em {new Date(p.createdAt || Date.now()).toLocaleDateString('pt-BR')}</div>
                            </div>
                          </div>
                          <div className="font-bold text-brand-blue">
                            R$ {(p as any).monthlyValue?.toFixed(2) || '0.00'}
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-slate-500 bg-slate-100 p-3 rounded-lg border border-slate-200">
                      Nenhuma proposta encontrada para esse cliente. Escolha a geração manual.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 lg:gap-6 h-full">
              {/* Painel superior do Editor (Configuração) */}
              <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm shrink-0">
                <div className="flex flex-col md:flex-row md:items-center gap-4 lg:gap-6">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Tipo de Contrato</label>
                    <select 
                      value={contractType} 
                      onChange={e => handleTypeChange(e.target.value)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                    >
                      {settings?.contractTypes.map(ct => (
                        <option key={ct.id} value={ct.id}>{ct.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-full md:w-48">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Status de Emissão</label>
                    <select 
                      value={contractStatus} 
                      onChange={e => setContractStatus(e.target.value as any)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                    >
                      <option value="draft">Rascunho</option>
                      <option value="active">Ativo</option>
                    </select>
                  </div>
                  <div className="w-full md:w-40">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Valor Mensal (R$)</label>
                    <input 
                      type="number" 
                      value={contractPayload?.commercial?.monthlyValue || 0} 
                      onChange={e => setContractPayload({...contractPayload, commercial: {...contractPayload.commercial, monthlyValue: parseFloat(e.target.value)}})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue min-h-[44px]"
                      placeholder="0,00"
                    />
                  </div>
                  <div className="flex items-end pt-2 md:pt-0">
                    <button 
                      onClick={handleReloadFromTemplate} 
                      className="w-full md:w-auto px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:border-brand-blue hover:text-brand-blue hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-sm font-bold min-h-[44px]"
                      title="Descartar alterações e recarregar os blocos originais deste modelo"
                    >
                      <RefreshCw className="w-4 h-4" /> 
                      <span className="md:hidden lg:inline">Recarregar Modelo</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Visão principal do Contrato */}
              <div className="flex-1 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 bg-slate-50 shrink-0">
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base">Blocos do Documento</h4>
                  <button 
                    onClick={() => {
                      const currentBlocks = normalizeBlocks(contractPayload);
                      const newBlocks = [...currentBlocks, { id: `b-${Date.now()}`, name: 'Novo Bloco', content: '', order: currentBlocks.length }]
                        .map((block: any, idx: number) => ({ ...block, order: idx }));
                      setContractPayload({...contractPayload, authoring: { ...contractPayload.authoring, blocks: newBlocks }});
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold text-brand-blue hover:bg-blue-100 bg-blue-50 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Adicionar Bloco</span><span className="sm:hidden">Novo</span>
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                  <div className="space-y-4">
                    {(() => {
                      const blocks = normalizeBlocks(contractPayload);

                      return blocks.map((block: any, idx: number) => (
                        <div key={block.id || idx} className="group bg-slate-50 rounded-xl border border-slate-200 overflow-hidden transition-all hover:border-brand-blue/30">
                          <div className="flex items-center justify-between px-3 sm:px-4 py-3 bg-white border-b border-slate-100">
                            <input 
                              value={block.name}
                              onChange={(e) => {
                                const newBlocks = blocks.map((b, i) => i === idx ? { ...b, name: e.target.value } : b).map((b, i) => ({ ...b, order: i }));
                                setContractPayload({...contractPayload, authoring: { ...contractPayload.authoring, blocks: newBlocks }});
                              }}
                              className="text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-wider bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-brand-blue rounded px-1 py-0.5 w-full max-w-[180px]"
                              placeholder="Nome do Bloco"
                            />
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] sm:text-xs text-slate-400 font-medium">{idx + 1}/{blocks.length}</span>
                              <button 
                                onClick={() => {
                                  const newBlocks = blocks.filter((_, i) => i !== idx).map((b, i) => ({ ...b, order: i }));
                                  setContractPayload({...contractPayload, authoring: { ...contractPayload.authoring, blocks: newBlocks }});
                                }}
                                aria-label={`Excluir bloco ${idx + 1}`}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="p-3 sm:p-4">
                            <RichTextEditor 
                              value={block.content || ''}
                              onChange={(content) => {
                                const newBlocks = blocks.map((b, i) => i === idx ? { ...b, content } : b).map((b, i) => ({ ...b, order: i }));
                                setContractPayload({...contractPayload, authoring: { ...contractPayload.authoring, blocks: newBlocks }});
                              }}
                            />
                          </div>
                        </div>
                      ));
                    })()}

                    {(!contractPayload?.authoring?.blocks && !contractPayload?.authoring?.clauses) && (
                      <div className="text-center py-8 sm:py-10">
                         <p className="text-sm text-slate-400">Nenhum texto gerado. Selecione um tipo de contrato ou adicione um bloco manual.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex justify-end gap-3 rounded-b-2xl">
          <button onClick={onClose} className="px-6 py-2.5 rounded-lg text-slate-600 font-bold hover:bg-slate-100 transition-colors">
            Cancelar
          </button>
          
          {step === 'source' ? (
            <button 
              onClick={handleGenerate} 
              disabled={generating || !settings}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-blue text-white font-bold hover:bg-brand-blue-dark transition-colors disabled:opacity-50"
            >
              <FileText className="w-5 h-5" /> 
              {generating ? 'Processando...' : 'Iniciar Preenchimento'}
            </button>
          ) : (
            <div className="flex gap-3">
              <button 
                onClick={handleSave} 
                disabled={isSaved}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold transition-colors ${isSaved ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-green-500 text-white hover:bg-green-600'}`}
              >
                <Check className="w-5 h-5" /> {isSaved ? 'Salvo' : 'Salvar Contrato'}
              </button>
              
              <button 
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-blue text-white font-bold hover:bg-brand-blue-dark transition-colors disabled:opacity-50"
              >
                {downloading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Download className="w-5 h-5" />
                )}
                Gerar PDF
              </button>
            </div>
          )}
        </div>
        
        {/* Toast de Sucesso */}
        {showSuccessToast && (
          <div className="fixed bottom-6 right-6 bg-green-500 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-bounce-once z-[60]">
            <Check className="w-5 h-5" />
            <span className="font-bold text-sm">Contrato salvo com sucesso!</span>
          </div>
        )}
      </div>
    </div>
  );
};
