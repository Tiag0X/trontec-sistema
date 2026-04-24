// @ts-nocheck
import { useState, useEffect } from 'react';
import { fetchApi } from '../../../lib/api.ts';

interface Aparelho {
  id: string;
  name: string;
  number: string;
}

export default function Ajustes() {
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [aparelhoId, setAparelhoId] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('credito');
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchApi<Aparelho[]>('/aparelhos')
      .then(data => setAparelhos(data))
      .catch(err => console.error('Erro ao carregar aparelhos:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const parsedValor = parseFloat(valor.replace(',', '.'));
      if (isNaN(parsedValor) || parsedValor <= 0) {
        throw new Error('Valor inválido');
      }

      await fetchApi('/ajustes', {
        method: 'POST',
        body: JSON.stringify({
          aparelho_id: parseInt(aparelhoId),
          valor: parsedValor,
          tipo,
          motivo: observacao,
          observacao: observacao
        }),
      });

      setSuccess('Ajuste lançado com sucesso!');
      
      // Limpar form
      setAparelhoId('');
      setValor('');
      setObservacao('');
      setTipo('credito');
    } catch (err: any) {
      setError(err.message || 'Erro ao lançar ajuste');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Ajuste de Saldo</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
        {success && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded text-sm">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">Aparelho</label>
            <select
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
              value={aparelhoId}
              onChange={(e) => setAparelhoId(e.target.value)}
            >
              <option value="" disabled>Selecione um aparelho</option>
              {aparelhos.map(a => (
                <option key={a.id} value={a.id}>{a.name} - {a.number}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Tipo de Ajuste</label>
              <select
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option value="credito">Adicionar Saldo (Crédito)</option>
                <option value="debito">Remover Saldo (Débito)</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                placeholder="0.00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">Motivo / Observação</label>
            <textarea
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black resize-none"
              rows={3}
              placeholder="Ex: Correção de lançamento duplicado..."
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white px-4 py-2 rounded hover:bg-gray-800 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? 'Processando...' : 'Lançar Ajuste'}
          </button>
        </form>
      </div>
    </div>
  );
}
