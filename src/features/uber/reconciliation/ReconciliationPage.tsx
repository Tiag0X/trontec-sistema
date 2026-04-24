// @ts-nocheck
import { useState, useEffect } from 'react';
import { fetchApi } from '../../../lib/api.ts';

interface Aparelho {
  id: string;
  name: string;
  number: string;
}

export default function Conferencia() {
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [aparelhoId, setAparelhoId] = useState('');
  const [saldoInformado, setSaldoInformado] = useState('');
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchApi<Aparelho[]>('/aparelhos')
      .then(data => setAparelhos(data))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetchApi<{ success: boolean, diferenca: number }>('/conferencias', {
        method: 'POST',
        body: JSON.stringify({ 
          aparelho_id: Number(aparelhoId), 
          saldo_informado: Number(saldoInformado), 
          observacao 
        }),
      });

      const msgDiferenca = response.diferenca === 0 
        ? 'Sem divergências!' 
        : `Diferença registrada de R$ ${response.diferenca.toFixed(2)}`;

      setMessage({ type: 'success', text: `Conferência registrada com sucesso. ${msgDiferenca}` });
      
      setAparelhoId('');
      setSaldoInformado('');
      setObservacao('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Erro ao salvar conferência' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Conferência de Saldo</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 max-w-2xl">
        <p className="text-gray-500 mb-6">
          Verifique o saldo no aplicativo da Uber do aparelho e informe o valor exato abaixo. O sistema calculará automaticamente as divergências baseadas no extrato.
        </p>

        {message.text && (
          <div className={`mb-6 p-4 rounded text-sm ${message.type === 'error' ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">Aparelho</label>
            <select
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
              value={aparelhoId}
              onChange={(e) => setAparelhoId(e.target.value)}
            >
              <option value="" disabled>Selecione o aparelho</option>
              {aparelhos.map(a => (
                <option key={a.id} value={a.id}>{a.name} - {a.number}</option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">Saldo exibido no App (R$)</label>
            <input
              type="number"
              required
              step="0.01"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              placeholder="0.00"
              value={saldoInformado}
              onChange={(e) => setSaldoInformado(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">Justificativa / Observação</label>
            <textarea
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black resize-none"
              rows={3}
              placeholder="Caso haja diferença, explique o possível motivo..."
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? 'Validando...' : 'Registrar Conferência'}
          </button>
        </form>
      </div>
    </div>
  )
}
