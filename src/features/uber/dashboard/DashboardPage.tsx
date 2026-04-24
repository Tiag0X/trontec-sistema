// @ts-nocheck
import { useEffect, useState } from 'react';
import { fetchApi } from '../../../lib/api.ts';

interface DashboardMetrics {
  total_creditos: number;
  total_corridas: number;
  saldo_atual: number;
  aparelhos_ativos: number;
  divergencias: any[];
  saldos_aparelhos: {
    id: number;
    nome: string;
    numero: string;
    responsavel: string;
    setor: string;
    saldo: number;
    consumo: number;
    creditos: number;
  }[];
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const data = await fetchApi<DashboardMetrics>('/uber/dashboard');
        setMetrics(data);
      } catch (error) {
        console.error('Erro ao carregar métricas:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMetrics();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  const formatDate = (dateString: string) => {
    let safeDate = dateString;
    if (!safeDate.includes('T')) safeDate = safeDate.replace(' ', 'T');
    if (!safeDate.endsWith('Z')) safeDate += 'Z';
    return new Date(safeDate).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  };

  if (loading) {
    return <div className="animate-pulse flex space-x-4">Carregando dashboard...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Saldo Total</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800">{formatCurrency(metrics?.saldo_atual || 0)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Créditos Lançados</h3>
          <p className="text-3xl font-bold mt-2 text-green-600">{formatCurrency(metrics?.total_creditos || 0)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Corridas Realizadas</h3>
          <p className="text-3xl font-bold mt-2 text-red-600">{formatCurrency(metrics?.total_corridas || 0)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Aparelhos Ativos</h3>
          <p className="text-3xl font-bold mt-2 text-blue-600">{metrics?.aparelhos_ativos || 0}</p>
        </div>
      </div>
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Aparelhos com Divergência</h3>
        {metrics?.divergencias && metrics.divergencias.length > 0 ? (
          <ul className="space-y-3">
            {metrics.divergencias.map((d, idx) => (
              <li key={idx} className="flex justify-between items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <div>
                  <span className="font-semibold text-gray-800">{d.nome}</span>
                  <span className="text-gray-500 text-sm ml-2">({d.numero})</span>
                  <div className="text-xs text-gray-400 mt-1">Verificado em: {formatDate(d.data)}</div>
                </div>
                <div className="text-red-600 font-bold text-lg">
                  {d.diferenca > 0 ? '+' : ''}{formatCurrency(d.diferenca)}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">Nenhuma divergência detectada.</p>
        )}
      </div>

      <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Saldos por Aparelho (Ativos)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aparelho</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsável</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Créditos Lançados</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Consumo</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo Atual</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {metrics?.saldos_aparelhos && metrics.saldos_aparelhos.length > 0 ? (
                metrics.saldos_aparelhos.map((ap) => (
                  <tr key={ap.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{ap.nome}</div>
                      <div className="text-sm text-gray-500">{ap.numero} • {ap.setor}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ap.responsavel}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600">
                      {formatCurrency(ap.creditos)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600">
                      {formatCurrency(ap.consumo)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`px-2 inline-flex text-sm leading-5 font-semibold rounded-full 
                        ${ap.saldo > 0 ? 'bg-green-100 text-green-800' : 
                          ap.saldo < 0 ? 'bg-red-100 text-red-800' : 
                          'bg-gray-100 text-gray-800'}`}>
                        {formatCurrency(ap.saldo)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhum aparelho ativo encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
