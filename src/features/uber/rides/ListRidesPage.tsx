// @ts-nocheck
import { useEffect, useState } from 'react';
import { fetchApi } from '../../../lib/api.ts';

interface Aparelho {
  id: string;
  name: string;
  number: string;
}

interface Corrida {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceNumber: string;
  requesterName: string;
  passengerName: string;
  origin: string;
  destination: string;
  reasonName: string;
  costCenterName: string;
  amount: number;
  notes: string;
  createdAt: string;
}

export default function ListarCorridas() {
  const [corridas, setCorridas] = useState<Corrida[]>([]);
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [loading, setLoading] = useState(false);

  // Filtros
  const [aparelhoId, setAparelhoId] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [solicitante, setSolicitante] = useState('');
  const [passageiro, setPassageiro] = useState('');

  useEffect(() => {
    fetchApi<Aparelho[]>('/aparelhos')
      .then(data => setAparelhos(data))
      .catch(err => console.error(err));
  }, []);

  const buscarCorridas = () => {
    setLoading(true);
    
    const params = new URLSearchParams();
    if (aparelhoId) params.append('deviceId', aparelhoId);
    if (dataInicio) params.append('startDate', dataInicio);
    if (dataFim) params.append('endDate', dataFim);
    if (solicitante) params.append('requesterName', solicitante);
    if (passageiro) params.append('passengerName', passageiro);

    fetchApi<Corrida[]>(`/uber/rides?${params.toString()}`)
      .then(data => setCorridas(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  // Buscar todas ao montar o componente
  useEffect(() => {
    buscarCorridas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLimparFiltros = () => {
    setAparelhoId('');
    setDataInicio('');
    setDataFim('');
    setSolicitante('');
    setPassageiro('');
    
    // Pequeno truque para buscar limpo após atualizar o estado
    setTimeout(() => {
      fetchApi<Corrida[]>('/uber/rides')
        .then(data => setCorridas(data))
        .catch(err => console.error(err));
    }, 10);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  const formatDate = (dateString: string) => {
    let safeDate = dateString;
    if (!safeDate.includes('T')) safeDate = safeDate.replace(' ', 'T');
    if (!safeDate.endsWith('Z')) safeDate += 'Z';
    
    return new Date(safeDate).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  };

  const valorTotal = corridas.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Histórico de Corridas</h2>
      
      {/* Filtros */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
        <h3 className="text-lg font-medium mb-4 text-gray-700">Filtros de Pesquisa</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-2 uppercase">Aparelho</label>
            <select
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
              value={aparelhoId}
              onChange={(e) => setAparelhoId(e.target.value)}
            >
              <option value="">Todos os aparelhos</option>
              {aparelhos.map(a => (
                <option key={a.id} value={a.id}>{a.name} - {a.number}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-2 uppercase">Data Início</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-2 uppercase">Data Fim</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-2 uppercase">Solicitante</label>
            <input
              type="text"
              placeholder="Ex: admin"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              value={solicitante}
              onChange={(e) => setSolicitante(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-2 uppercase">Passageiro</label>
            <input
              type="text"
              placeholder="Ex: Yasmin"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              value={passageiro}
              onChange={(e) => setPassageiro(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={buscarCorridas}
            className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors font-medium"
          >
            Filtrar Resultados
          </button>
          <button
            onClick={handleLimparFiltros}
            className="bg-gray-200 text-gray-800 px-6 py-2 rounded hover:bg-gray-300 transition-colors font-medium"
          >
            Limpar Filtros
          </button>
        </div>
      </div>

      {/* Resultados */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <span className="text-gray-700 font-medium">Resultados encontrados: {corridas.length}</span>
          <span className="text-gray-900 font-bold">Total do período: {formatCurrency(valorTotal)}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data/Hora</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aparelho</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Solicitante</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passageiro</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trajeto</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Motivo/CC</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">Buscando corridas...</td>
                </tr>
              ) : corridas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">Nenhuma corrida encontrada com esses filtros.</td>
                </tr>
              ) : (
                corridas.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="font-medium">{c.deviceName}</div>
                      <div className="text-gray-500 text-xs">{c.deviceNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {c.requesterName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      {c.passengerName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="font-medium text-gray-800">{c.origin}</div>
                      <div className="text-gray-400 text-xs">↓ para</div>
                      <div className="font-medium text-gray-800">{c.destination}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div><span className="font-semibold text-gray-700">Motivo:</span> {c.reasonName}</div>
                      <div><span className="font-semibold text-gray-700">C.C:</span> {c.costCenterName}</div>
                      {c.notes && <div className="text-xs italic mt-1">Obs: {c.notes}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-right text-red-600">
                      {formatCurrency(c.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
