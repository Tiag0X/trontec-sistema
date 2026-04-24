import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { ContractData, ClientData, CompanyData } from '../../../types';
import { Toaster, toast } from 'sonner';
import { FileText, Share2, Printer, Search } from 'lucide-react';

export default function ContractsPage() {
  const [contracts, setContracts] = useState<ContractData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [contractsRes, clientsRes, companiesRes] = await Promise.all([
        api.get('/contracts'),
        api.get('/clients'),
        api.get('/companies')
      ]);
      setContracts(contractsRes.data || contractsRes || []);
      
      // Some endpoints return { items: [] } and others just []
      setClients(clientsRes.data?.items || clientsRes.data || clientsRes || []);
      setCompanies(companiesRes.data?.items || companiesRes.data || companiesRes || []);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao carregar contratos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente Desconhecido';
  };

  const getCompanyName = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    return company ? company.tradeName : 'Empresa Desconhecida';
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este contrato?')) return;
    try {
      await api.delete(`/contracts/${id}`);
      setContracts(prev => prev.filter(c => c.id !== id));
      toast.success('Contrato excluído');
    } catch {
      toast.error('Erro ao excluir contrato');
    }
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/?id=${id}&mode=contract`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Link copiado!');
    }).catch(() => {
      toast.error('Falha ao copiar o link.');
    });
  };

  const filteredContracts = contracts.filter(contract => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const clientName = getClientName(contract.clientId).toLowerCase();
    const companyName = getCompanyName(contract.companyId).toLowerCase();
    return clientName.includes(searchLower) || companyName.includes(searchLower) || contract.status.toLowerCase().includes(searchLower);
  });

  return (
    <div className="h-full flex flex-col p-6 max-w-7xl mx-auto w-full">
      <Toaster />
      
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-brand-dark">Gestão de Contratos</h1>
          <p className="text-slate-500 font-medium">Visualize e gerencie todos os contratos gerados no sistema.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-white font-bold text-sm bg-white shadow-sm transition-colors">
            Atualizar Lista
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex items-center gap-2">
        <Search className="text-slate-400 w-5 h-5 ml-2" />
        <input 
          type="text"
          placeholder="Buscar por cliente, empresa ou status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400"
        />
      </div>

      {loading ? (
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
      ) : filteredContracts.length === 0 ? (
        <div className="text-slate-600 text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="font-bold text-lg mb-1">Nenhum contrato encontrado</p>
          <p className="text-sm">Os contratos são gerados a partir do cadastro do cliente.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1">
          <div className="overflow-x-auto h-full">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="px-6 py-3 font-bold text-slate-700">Data</th>
                  <th className="px-6 py-3 font-bold text-slate-700">Cliente</th>
                  <th className="px-6 py-3 font-bold text-slate-700">Empresa Emissora</th>
                  <th className="px-6 py-3 font-bold text-slate-700">Status</th>
                  <th className="px-6 py-3 font-bold text-slate-700">Mensalidade</th>
                  <th className="px-6 py-3 font-bold text-slate-700 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContracts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.createdAt || c.startDate).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 font-bold text-brand-dark">
                      {getClientName(c.clientId)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {getCompanyName(c.companyId)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase ${
                        c.status === 'active' ? 'bg-green-100 text-green-700' :
                        c.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {c.status === 'active' ? 'Ativo' : c.status === 'draft' ? 'Rascunho' : 'Cancelado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-brand-blue font-black">
                      R$ {Number(c.monthlyValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {c.payload ? (
                          <button
                            onClick={() => window.open(`/?id=${c.id}&mode=contract`, '_blank')}
                            className="px-3 py-1.5 rounded bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-xs flex items-center gap-1 transition-colors"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Imprimir</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic px-3 py-1.5">Sem conteúdo</span>
                        )}
                        <button
                          onClick={() => handleShare(c.id)}
                          disabled={!c.payload}
                          className="px-3 py-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Share2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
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
}
