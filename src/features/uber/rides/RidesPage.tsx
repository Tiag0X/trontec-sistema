// @ts-nocheck
import { useState, useEffect } from 'react';
import { fetchApi } from '../../../lib/api.ts';
import { useAuthStore } from '../../../store/authStore';

interface LancamentoProps {
  tipo: 'credito' | 'corrida';
}

interface Aparelho {
  id: string;
  name: string;
  number: string;
}

interface Motivo {
  id: string;
  nome: string;
  tipo: string;
  ativo: boolean;
}

interface Colaborador {
  id: string;
  nome: string;
  ativo: boolean;
}

export default function Lancamento({ tipo }: LancamentoProps) {
  const { user } = useAuthStore();
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [motivos, setMotivos] = useState<Motivo[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [aparelhoId, setAparelhoId] = useState('');
  const [valor, setValor] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('Transferência');
  const [solicitante, setSolicitante] = useState(user?.nome || '');
  const [passageiro, setPassageiro] = useState('');
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [motivo, setMotivo] = useState('');
  const [centroCusto, setCentroCusto] = useState('');
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    // Buscar aparelhos para o dropdown
    fetchApi<Aparelho[]>('/aparelhos')
      .then(data => setAparelhos(data))
      .catch(err => console.error(err));

    // Buscar motivos pré-existentes (apenas tipo uber)
    if (tipo === 'corrida') {
      fetchApi<Motivo[]>('/extras/motivos')
        .then(data => {
          const uberMotivos = data.filter(m => m.tipo === 'uber' && m.ativo);
          setMotivos(uberMotivos);
        })
        .catch(err => console.error(err));

      // Buscar colaboradores existentes
      fetchApi<Colaborador[]>('/extras/colaboradores')
        .then(data => {
          setColaboradores(data.filter(c => c.ativo));
        })
        .catch(err => console.error(err));
    }
      
    // Reset form when type changes
    setAparelhoId('');
    setValor('');
    setObservacao('');
    setMessage({ type: '', text: '' });
  }, [tipo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Registrar novo motivo se necessário
      if (tipo === 'corrida' && motivo) {
        const existeMotivo = motivos.some(m => m.nome.toLowerCase() === motivo.trim().toLowerCase());
        if (!existeMotivo) {
          try {
            await fetchApi('/extras/motivos', {
              method: 'POST',
              body: JSON.stringify({ nome: motivo.trim(), tipo: 'uber' })
            });
            setMotivos(prev => [...prev, { id: 'temp', nome: motivo.trim(), tipo: 'uber', ativo: true }]);
          } catch (e) { console.error(e); }
        }
      }

      // Registrar novo colaborador (passageiro) se necessário
      if (tipo === 'corrida' && passageiro) {
        const existeColaborador = colaboradores.some(c => c.nome.toLowerCase() === passageiro.trim().toLowerCase());
        if (!existeColaborador) {
          try {
            await fetchApi('/extras/colaboradores', {
              method: 'POST',
              body: JSON.stringify({ nome: passageiro.trim() })
            });
            setColaboradores(prev => [...prev, { id: 'temp', nome: passageiro.trim(), ativo: true }]);
          } catch (e) { console.error(e); }
        }
      }

      const endpoint = tipo === 'credito' ? '/uber/credits' : '/uber/rides';
      const body = tipo === 'credito' 
        ? { deviceId: aparelhoId, amount: Number(valor), paymentMethod: formaPagamento, notes: observacao }
        : { 
            deviceId: aparelhoId, 
            amount: Number(valor), 
            requesterName: solicitante, 
            passengerName: passageiro, 
            origin: origem, 
            destination: destino, 
            reasonName: motivo, 
            costCenterName: centroCusto, 
            notes: observacao 
          };

      await fetchApi(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      setMessage({ type: 'success', text: `${tipo === 'credito' ? 'Crédito' : 'Corrida'} registrado com sucesso!` });
      
      // Limpar form
      setAparelhoId('');
      setValor('');
      setObservacao('');
      if (tipo === 'corrida') {
        setPassageiro('');
        setOrigem('');
        setDestino('');
        setMotivo('');
        setCentroCusto('');
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Erro ao salvar lançamento' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Lançar {tipo === 'credito' ? 'Crédito' : 'Corrida'}</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 max-w-2xl">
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
            <label className="block text-gray-700 text-sm font-medium mb-2">Valor (R$)</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
              placeholder="0.00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
            />
          </div>

          {tipo === 'credito' && (
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2">Forma de Pagamento</label>
              <select
                required
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black bg-white"
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
              >
                <option value="Transferência">Transferência</option>
                <option value="Cartão Corporativo">Cartão Corporativo</option>
                <option value="Boleto">Boleto</option>
                <option value="Dinheiro">Dinheiro</option>
              </select>
            </div>
          )}

          {tipo === 'corrida' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Solicitante</label>
                  <input
                    type="text"
                    readOnly
                    className="w-full border border-gray-300 bg-gray-100 text-gray-600 rounded px-3 py-2 cursor-not-allowed focus:outline-none"
                    value={solicitante}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Passageiro</label>
                  <input
                    type="text"
                    required
                    list="colaboradores-list"
                    autoComplete="off"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                    placeholder="Selecione ou digite..."
                    value={passageiro}
                    onChange={(e) => setPassageiro(e.target.value)}
                  />
                  <datalist id="colaboradores-list">
                    {colaboradores.map(c => (
                      <option key={c.id} value={c.nome} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Origem</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                    value={origem}
                    onChange={(e) => setOrigem(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Destino</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                    value={destino}
                    onChange={(e) => setDestino(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Motivo</label>
                  <input
                    type="text"
                    required
                    list="motivos-list"
                    autoComplete="off"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                    placeholder="Selecione ou digite um novo..."
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                  />
                  <datalist id="motivos-list">
                    {motivos.map(m => (
                      <option key={m.id} value={m.nome} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Centro de Custo</label>
                  <input
                    type="text"
                    required
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black"
                    value={centroCusto}
                    onChange={(e) => setCentroCusto(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">Observações</label>
            <textarea
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-black resize-none"
              rows={3}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? 'Salvando...' : 'Confirmar Lançamento'}
          </button>
        </form>
      </div>
    </div>
  )
}
