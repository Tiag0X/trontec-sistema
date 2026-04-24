// @ts-nocheck
import { useEffect, useState } from 'react';
import { fetchApi } from '../../../lib/api.ts';

interface Aparelho {
  id: string;
  name: string;
  number: string;
}

interface Movimento {
  id: string;
  amount: number;
  tipo: 'credito' | 'debito' | 'ajuste_credito' | 'ajuste_debito';
  notes: string;
  createdAt: string;
  requesterName: string;
  passengerName: string;
  origin: string;
  destination: string;
}

export default function Extratos() {
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [aparelhoId, setAparelhoId] = useState('');
  const [movimentos, setMovimentos] = useState<Movimento[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchApi<Aparelho[]>('/aparelhos')
      .then(data => setAparelhos(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (!aparelhoId) {
      setMovimentos([]);
      return;
    }

    setLoading(true);
    fetchApi<Movimento[]>(`/aparelhos/${aparelhoId}/extrato`)
      .then(data => setMovimentos(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [aparelhoId]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  const formatDate = (dateString: string) => {
    // O SQLite salva a data em UTC. Precisamos forçar o 'Z' no final para o navegador entender como UTC
    let safeDate = dateString;
    if (!safeDate.includes('T')) safeDate = safeDate.replace(' ', 'T');
    if (!safeDate.endsWith('Z')) safeDate += 'Z';
    
    return new Date(safeDate).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  };

  // Calcular saldo acumulado para a tabela (de baixo para cima na linha do tempo)
  let saldoAtual = 0;
  
  // Como o array de movimentos já vem ordenado do mais NOVO pro mais VELHO (descendente),
  // Precisamos inverter ele temporariamente para calcular o saldo de forma correta (do mais velho pro mais novo)
  const movimentosCronologicos = [...movimentos].reverse();
  
  const movimentosComSaldo = movimentosCronologicos.map(mov => {
    const isSoma = mov.tipo === 'credito' || mov.tipo === 'ajuste_credito';
    saldoAtual += isSoma ? mov.amount : -mov.amount;
    return { ...mov, saldoAcumulado: saldoAtual };
  }).reverse(); // Reverte novamente para exibir do mais novo pro mais velho na tabela

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Extrato por Aparelho</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
        <label className="block text-gray-700 text-sm font-medium mb-2">Selecione o Aparelho</label>
        <select
          className="w-full md:w-1/2 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
          value={aparelhoId}
          onChange={(e) => setAparelhoId(e.target.value)}
        >
          <option value="">Selecione...</option>
          {aparelhos.map(a => (
            <option key={a.id} value={a.id}>{a.name} - {a.number}</option>
          ))}
        </select>
      </div>

      {aparelhoId && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data/Hora</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalhes da Viagem / Obs</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo Acumulado</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">Carregando extrato...</td>
                </tr>
              ) : movimentosComSaldo.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">Nenhum movimento encontrado para este aparelho</td>
                </tr>
              ) : (
                movimentosComSaldo.map((mov) => (
                  <tr key={`${mov.tipo}-${mov.id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDate(mov.createdAt)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${mov.tipo === 'credito' ? 'bg-green-100 text-green-800' : 
                          mov.tipo === 'debito' ? 'bg-red-100 text-red-800' :
                          mov.tipo === 'ajuste_credito' ? 'bg-blue-100 text-blue-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                        {mov.tipo.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {mov.tipo === 'debito' && mov.requesterName ? (
                        <div className="flex flex-col gap-1">
                          <div><span className="font-semibold text-gray-700">Solicitante:</span> {mov.requesterName}</div>
                          <div><span className="font-semibold text-gray-700">Passageiro:</span> {mov.passengerName}</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {mov.origin} <span className="mx-1">→</span> {mov.destination}
                          </div>
                          {mov.notes && <div className="text-xs italic mt-1">Obs: {mov.notes}</div>}
                        </div>
                      ) : (
                        <span>{mov.notes || '-'}</span>
                      )}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium text-right 
                      ${(mov.tipo === 'credito' || mov.tipo === 'ajuste_credito') ? 'text-green-600' : 'text-red-600'}
                    `}>
                      {(mov.tipo === 'credito' || mov.tipo === 'ajuste_credito') ? '+' : '-'}{formatCurrency(mov.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right text-gray-900">
                      {formatCurrency(mov.saldoAcumulado)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
