import React from 'react';
import { ClipboardList, Share2 } from 'lucide-react';
import { ProposalSummary, ProposalData } from '../types';
import { api } from '../services/api';

interface ProposalHistoryProps {
  summaries: ProposalSummary[];
  loading: boolean;
  error: string | null;
  token: string | null;
  currentProposalId: string | null;
  onRefresh: () => void;
  onLoadProposal: (id: string, proposal: ProposalData) => void;
  onDeleteProposal: (id: string) => void;
}

export const ProposalHistory: React.FC<ProposalHistoryProps> = ({
  summaries,
  loading,
  error,
  token,
  currentProposalId,
  onRefresh,
  onLoadProposal,
  onDeleteProposal
}) => {
  const handleOpenEditor = async (id: string) => {
    try {
      const data = await api.getProposal(id);
      onLoadProposal(id, data);
    } catch (e) {
      console.error(e);
      alert('Falha ao carregar orçamento.');
    }
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/?id=${id}`;
    navigator.clipboard.writeText(url).then(() => {
      alert('Link copiado!');
    }).catch(() => {
      alert('Falha ao copiar o link.');
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este orçamento?')) return;
    try {
      await api.deleteProposal(id);
      onDeleteProposal(id);
    } catch {
      alert('Falha ao excluir orçamento.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black text-brand-dark">Histórico de Propostas</h3>
          <p className="text-slate-500">Visualize as propostas já geradas e salvas no sistema.</p>
        </div>
        <button onClick={onRefresh} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-white font-bold text-sm bg-white shadow-sm transition-colors">
          Atualizar Lista
        </button>
      </div>
      {error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 text-sm font-medium">{error}</div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-slate-200 rounded-lg"></div>
                  <div>
                    <div className="h-4 w-32 bg-slate-200 rounded mb-2"></div>
                    <div className="h-3 w-20 bg-slate-100 rounded"></div>
                  </div>
                </div>
                <div className="h-8 w-24 bg-slate-100 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : summaries.length === 0 ? (
        <div className="text-slate-600 text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
          <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p>Nenhum orçamento salvo ainda.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap md:whitespace-normal">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 sm:px-6 py-3 font-bold text-slate-700">Data</th>
                  <th className="px-4 sm:px-6 py-3 font-bold text-slate-700">Cliente</th>
                  <th className="px-4 sm:px-6 py-3 font-bold text-slate-700 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summaries.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-slate-500">
                      {new Date(s.createdAt).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-brand-dark">
                      {s.clientName || 'Sem nome'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditor(s.id)}
                          className="px-3 py-1.5 rounded bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-xs transition-colors"
                        >
                          Abrir no Editor
                        </button>
                        <button
                          onClick={() => handleShare(s.id)}
                          className="px-3 py-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-1 transition-colors"
                        >
                          <Share2 className="w-3 h-3" />
                          <span className="hidden sm:inline">Compartilhar</span>
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="px-3 py-1.5 rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-bold text-xs transition-colors"
                        >
                          Excluir
                        </button>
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
  );
};
