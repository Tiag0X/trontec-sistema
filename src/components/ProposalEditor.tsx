import React, { useRef, useState, useEffect } from 'react';
import { ProposalData, LeadData, CompanyData } from '../types';
import { api } from '../services/api';
import { Calculator, Download, Check } from 'lucide-react';

interface ProposalEditorProps {
  proposal: ProposalData;
  setProposal: React.Dispatch<React.SetStateAction<ProposalData>>;
  leads: LeadData[];
  companies: CompanyData[];
  onClose: () => void;
  onLogout: () => void;
  onSave: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<void>;
  onRestoreDefault: () => void;
}

export const ProposalEditor: React.FC<ProposalEditorProps> = ({
  proposal,
  setProposal,
  leads,
  companies,
  onClose,
  onLogout,
  onSave,
  onExportJson,
  onImportJson,
  onRestoreDefault
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [simulations, setSimulations] = useState<any[]>([]);
  const [loadingSims, setLoadingSims] = useState(false);

  useEffect(() => {
    if (proposal.meta.leadId) {
      setLoadingSims(true);
      api.getPricingSimulations({ leadId: proposal.meta.leadId })
        .then(setSimulations)
        .catch(console.error)
        .finally(() => setLoadingSims(false));
    } else {
      setSimulations([]);
    }
  }, [proposal.meta.leadId]);

  const handleImportSimulation = (sim: any) => {
    try {
      const data = typeof sim.data === 'string' ? JSON.parse(sim.data) : sim.data;
      const equipments = data.equipments || [];
      const unidade = data.unidade;
      const results = data.results || {};

      setProposal(p => {
        const existingItems = p.scope.items || [];
        const newItems = equipments.map((e: any) => 
          `${String(e.quantidade).padStart(2, '0')}x ${e.nome}`
        );
        
        // Se houver uma unidade, adiciona como um cabeçalho/separador
        const itemsToAdd = unidade 
          ? [`--- Unidade: ${unidade} ---`, ...newItems]
          : newItems;

        return {
          ...p,
          scope: {
            ...p.scope,
            items: [...existingItems, ...itemsToAdd]
          },
          investment: {
            ...p.investment,
            monthlyValue: results.mensalidadeTotal ? results.mensalidadeTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : p.investment.monthlyValue,
            setupValue: results.totalCapex ? results.totalCapex.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : p.investment.setupValue,
            timelineValue: data.inputs?.prazoMeses ? String(data.inputs.prazoMeses) : p.investment.timelineValue
          }
        };
      });
      
      alert('Simulação importada com sucesso! Itens do escopo e valores de investimento atualizados.');
    } catch (error) {
      console.error('Erro ao importar simulação:', error);
      alert('Erro ao processar os dados da simulação.');
    }
  };

  const splitLines = (text: string) => text.split('\n').filter((l) => l.trim() !== '');
  const joinLines = (lines: string[]) => lines.join('\n');

  return (
    <div className="fixed inset-0 no-print" style={{ zIndex: 999998 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-[520px] bg-white shadow-2xl border-l border-slate-200 overflow-y-auto">
        <div className="p-6 border-b border-slate-200 sticky top-0 bg-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-brand-dark">Editor da proposta</h3>
              <p className="text-sm text-slate-500">Os dados ficam salvos no seu navegador (local).</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-bold text-sm"
              >
                Sair
              </button>
              <button
                onClick={onClose}
                className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm"
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={onSave}
              className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 font-bold text-sm"
            >
              Salvar no Servidor
            </button>
            <button
              onClick={onExportJson}
              className="px-3 py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm"
            >
              Exportar JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm"
            >
              Importar JSON
            </button>
            <button
              onClick={onRestoreDefault}
              className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm"
            >
              Restaurar padrão
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                onImportJson(file).catch(() => alert('Arquivo JSON inválido.'));
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <div className="p-6 space-y-8">
          <div className="space-y-3">
            <h4 className="font-black text-brand-dark">Identificação</h4>
            <label className="block text-sm font-bold text-slate-700">
              Empresa / CNPJ Emissor *
              <select
                value={proposal.meta.companyId || ''}
                onChange={(e) => {
                  const selectedCompany = companies.find(c => c.id === e.target.value);
                  setProposal((p) => ({
                    ...p,
                    meta: { 
                      ...p.meta, 
                      companyId: e.target.value,
                      companyName: selectedCompany ? selectedCompany.tradeName : p.meta.companyName 
                    },
                  }));
                }}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 bg-white"
                required
              >
                <option value="">Selecione a empresa que emitirá a proposta...</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.tradeName} ({c.document})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Cliente (Lead do CRM) *
              <select
                value={proposal.meta.leadId || ''}
                onChange={(e) => {
                  const selectedLead = leads.find(l => l.id === e.target.value);
                  setProposal((p) => ({
                    ...p,
                    meta: { 
                      ...p.meta, 
                      leadId: e.target.value,
                      clientName: selectedLead ? selectedLead.name : p.meta.clientName 
                    },
                    hero: { ...p.hero, titleHighlight: selectedLead ? selectedLead.name : p.hero.titleHighlight },
                  }));
                }}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 bg-white"
                required
              >
                <option value="">Selecione um cliente do CRM...</option>
                {leads.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.name} {l.contact ? `(${l.contact})` : ''}
                  </option>
                ))}
              </select>
              {leads.length === 0 && (
                <p className="text-xs text-red-500 mt-1">Nenhum cliente cadastrado. Vá ao CRM primeiro.</p>
              )}
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Nome da empresa
              <input
                value={proposal.meta.companyName}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    meta: { ...p.meta, companyName: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Nome do arquivo PDF
              <input
                value={proposal.meta.pdfFileName}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    meta: { ...p.meta, pdfFileName: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
          </div>

          <div className="space-y-3">
            <h4 className="font-black text-brand-dark">Textos (seções padrão)</h4>

            <label className="block text-sm font-bold text-slate-700">
              Apresentação (texto)
              <textarea
                value={proposal.presentation.body}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    presentation: { ...p.presentation, body: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-28"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Entendimento da necessidade
              <textarea
                value={proposal.understanding.body}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    understanding: { ...p.understanding, body: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-28"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Solução recomendada
              <textarea
                value={proposal.solution.body}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    solution: { ...p.solution, body: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-24"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Escopo (1 item por linha)
              <textarea
                value={joinLines(proposal.scope.items)}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    scope: { ...p.scope, items: splitLines(e.target.value) },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-32"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Diferenciais (1 item por linha)
              <textarea
                value={joinLines(proposal.differentials.items)}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    differentials: { ...p.differentials, items: splitLines(e.target.value) },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-28"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Benefícios (1 item por linha)
              <textarea
                value={joinLines(proposal.benefits.items)}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    benefits: { ...p.benefits, items: splitLines(e.target.value) },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-28"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-brand-dark">Prazo, Investimento, Condições e Validade</h4>
              {simulations.length > 0 && (
                <div className="relative group">
                  <button className="flex items-center gap-1 text-xs font-bold text-brand-blue hover:text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                    <Calculator className="w-3 h-3" />
                    Importar do Simulador ({simulations.length})
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-64 bg-white shadow-xl border border-slate-200 rounded-lg hidden group-hover:block z-[9999]">
                    <div className="p-2 border-b border-slate-100 bg-slate-50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Simulações de Preço</span>
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {simulations.map(sim => (
                        <button
                          key={sim.id}
                          onClick={() => handleImportSimulation(sim)}
                          className="w-full text-left p-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                        >
                          <p className="text-xs font-bold text-slate-700 truncate">{sim.name}</p>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-[10px] text-slate-500">{new Date(sim.createdAt).toLocaleDateString('pt-BR')}</span>
                            <span className="text-[10px] font-black text-brand-blue">R$ {JSON.parse(sim.data).results.mensalidadeTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold text-slate-700">
                Prazo (valor)
                <input
                  value={proposal.investment.timelineValue}
                  onChange={(e) =>
                    setProposal((p) => ({
                      ...p,
                      investment: { ...p.investment, timelineValue: e.target.value },
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-bold text-slate-700">
                Mensalidade
                <input
                  value={proposal.investment.monthlyValue}
                  onChange={(e) =>
                    setProposal((p) => ({
                      ...p,
                      investment: { ...p.investment, monthlyValue: e.target.value },
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold text-slate-700">
                Implantação
                <input
                  value={proposal.investment.setupValue}
                  onChange={(e) =>
                    setProposal((p) => ({
                      ...p,
                      investment: { ...p.investment, setupValue: e.target.value },
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-bold text-slate-700">
                Validade (rótulo)
                <input
                  value={proposal.closing.validityLabel}
                  onChange={(e) =>
                    setProposal((p) => ({
                      ...p,
                      closing: { ...p.closing, validityLabel: e.target.value },
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>
            </div>

            <label className="block text-sm font-bold text-slate-700">
              Condições comerciais (texto)
              <textarea
                value={proposal.investment.conditionsBody}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    investment: { ...p.investment, conditionsBody: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-20"
              />
            </label>
          </div>

          <div className="space-y-3">
            <h4 className="font-black text-brand-dark">Encerramento e Aceite</h4>
            <label className="block text-sm font-bold text-slate-700">
              Encerramento (texto)
              <textarea
                value={proposal.closing.body}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    closing: { ...p.closing, body: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-28"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              CTA (URL)
              <input
                value={proposal.closing.ctaUrl}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    closing: { ...p.closing, ctaUrl: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              CTA (rótulo do botão)
              <input
                value={proposal.closing.ctaLabel}
                onChange={(e) =>
                  setProposal((p) => ({
                    ...p,
                    closing: { ...p.closing, ctaLabel: e.target.value },
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
