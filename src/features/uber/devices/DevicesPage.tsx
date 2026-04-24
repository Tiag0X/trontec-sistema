// @ts-nocheck
import { useEffect, useState } from 'react';
import { fetchApi } from '../../../lib/api.ts';
import AparelhoModal from '../../../components/AparelhoModal';

interface Aparelho {
  id: string;
  name: string;
  number: string;
  responsible: string;
  department: string;
  status: string;
}

export default function Aparelhos() {
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aparelhoSelecionado, setAparelhoSelecionado] = useState<Aparelho | undefined>();

  useEffect(() => {
    loadAparelhos();
  }, []);

  const loadAparelhos = async () => {
    try {
      const data = await fetchApi<Aparelho[]>('/aparelhos');
      setAparelhos(data);
    } catch (error) {
      console.error('Erro ao carregar aparelhos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (aparelho: Aparelho) => {
    setAparelhoSelecionado(aparelho);
    setIsModalOpen(true);
  };

  const handleNovaAparelho = () => {
    setAparelhoSelecionado(undefined);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (id: string) => {
    if (!confirm('Deseja realmente alterar o status deste aparelho?')) return;

    try {
      await fetchApi(`/aparelhos/${id}/status`, {
        method: 'PATCH'
      });
      loadAparelhos();
    } catch (error) {
      console.error('Erro ao alterar status do aparelho:', error);
      alert('Erro ao alterar status do aparelho');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Gestão de Aparelhos</h2>
        <button
          onClick={handleNovaAparelho}
          className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors font-medium"
        >
          + Novo Aparelho
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsável</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Setor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">Carregando aparelhos...</td>
              </tr>
            ) : aparelhos.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">Nenhum aparelho cadastrado</td>
              </tr>
            ) : (
              aparelhos.map((aparelho) => (
                <tr key={aparelho.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{aparelho.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aparelho.number}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aparelho.responsible}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aparelho.department}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${aparelho.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {aparelho.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium">
                    <button
                      onClick={() => handleEdit(aparelho)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggleStatus(aparelho.id)}
                      className={`${aparelho.status === 'ativo' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                    >
                      {aparelho.status === 'ativo' ? 'Inativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AparelhoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={() => loadAparelhos()}
        aparelho={aparelhoSelecionado}
      />
    </div>
  )
}
