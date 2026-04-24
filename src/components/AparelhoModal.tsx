import { useState, useEffect } from 'react';
import { fetchApi } from '../lib/api.ts';

interface AparelhoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  aparelho?: any;
}

export default function AparelhoModal({ isOpen, onClose, onSave, aparelho }: AparelhoModalProps) {
  const [nome, setNome] = useState('');
  const [numero, setNumero] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [setor, setSetor] = useState('');
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (aparelho) {
        // Mapeia do backend (inglês) para o estado (português)
        setNome(aparelho.name || aparelho.nome || '');
        setNumero(aparelho.number || aparelho.numero || '');
        setResponsavel(aparelho.responsible || aparelho.responsavel || '');
        setSetor(aparelho.department || aparelho.setor || '');
        setObservacao(aparelho.notes || aparelho.observacao || '');
      } else {
        setNome('');
        setNumero('');
        setResponsavel('');
        setSetor('');
        setObservacao('');
      }
      setError('');
    }
  }, [isOpen, aparelho]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Prepara payload em inglês para o backend
    const payload = {
      name: nome,
      number: numero,
      responsible: responsavel,
      department: setor,
      notes: observacao
    };

    try {
      if (aparelho) {
        await fetchApi(`/aparelhos/${aparelho.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await fetchApi('/aparelhos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSave();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar o aparelho');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-800">{aparelho ? 'Editar Aparelho' : 'Novo Aparelho'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="nome" className="block text-gray-700 text-sm font-medium mb-2">Nome / Modelo</label>
              <input
                id="nome"
                type="text"
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                placeholder="Ex: iPhone 13 Corporativo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="numero" className="block text-gray-700 text-sm font-medium mb-2">Número / Linha</label>
              <input
                id="numero"
                type="text"
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                placeholder="(11) 99999-9999"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="responsavel" className="block text-gray-700 text-sm font-medium mb-2">Responsável</label>
              <input
                id="responsavel"
                type="text"
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                placeholder="Nome do colaborador"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="setor" className="block text-gray-700 text-sm font-medium mb-2">Setor</label>
              <select
                id="setor"
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
              >
                <option value="" disabled>Selecione um setor</option>
                <option value="Comercial">Comercial</option>
                <option value="Operacional">Operacional</option>
                <option value="Diretoria">Diretoria</option>
                <option value="RH">RH</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="observacao" className="block text-gray-700 text-sm font-medium mb-2">Observações (Opcional)</label>
            <textarea
              id="observacao"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black resize-none"
              rows={3}
              placeholder="Ex: Aparelho com a tela trincada no canto..."
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors font-medium"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors font-medium"
            >
              {loading ? 'Salvando...' : 'Salvar Aparelho'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
