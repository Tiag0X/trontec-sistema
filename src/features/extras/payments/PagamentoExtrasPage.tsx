// @ts-nocheck
import { useState, useEffect } from 'react'
import { DollarSign, CheckCircle, Search, Calendar, User, MapPin } from 'lucide-react'
import { useAuthStore } from '../../../store/authStore'

interface Extra {
  id: string
  data: string
  colaborador_nome: string
  condominio_nome: string
  motivo_nome: string
  valor: number
  status: string
  aprovador_nome?: string
}

export default function PagamentoExtras() {
  const [extras, setExtras] = useState<Extra[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const { user } = useAuthStore()

  useEffect(() => {
    fetchAprovados()
  }, [])

  const fetchAprovados = async () => {
    try {
      setLoading(true)
      const headers = { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      // Filtramos apenas os aprovados
      const response = await fetch('/api/extras?status=Aprovado', { headers })
      const data = await response.json()
      setExtras(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erro ao buscar extras aprovados:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePagar = async (id: string) => {
    if (!confirm('Confirmar pagamento deste extra?')) return
    
    setProcessing(id)
    try {
      const response = await fetch(`/api/extras/${id}/pagar`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      })
      
      if (response.ok) {
        setExtras(prev => prev.filter(e => e.id !== id))
      } else {
        alert('Erro ao processar pagamento.')
      }
    } catch (error) {
      console.error(error)
      alert('Erro de conexão.')
    } finally {
      setProcessing(null)
    }
  }

  const totalPendente = extras.reduce((acc, curr) => acc + (Number(curr.valor) || 0), 0)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 p-2 rounded-lg">
            <DollarSign className="text-green-700" size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Pagamento de Extras</h2>
            <p className="text-gray-500">Liberação de extras aprovados para pagamento</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-6">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total a Pagar</span>
            <span className="text-2xl font-black text-black">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPendente)}
            </span>
          </div>
          <div className="h-10 w-px bg-gray-100"></div>
          <div className="h-10 w-px bg-gray-100"></div>
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block text-right">Responsável Pagamento</span>
            <span className="text-sm font-black text-blue-600 block text-right uppercase tracking-tighter mt-1">
              {user?.nome || 'Financeiro'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Data</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Colaborador</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tipo de Extra</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Condomínio</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Motivo</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Aprovado por</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Valor</th>
                <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
                      Carregando extras para pagamento...
                    </div>
                  </td>
                </tr>
              ) : extras.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-500">
                    Nenhum extra aprovado aguardando pagamento.
                  </td>
                </tr>
              ) : (
                extras.map(extra => (
                  <tr key={extra.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={14} className="text-gray-400" />
                        {new Date(extra.data).toLocaleDateString('pt-BR')}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 font-semibold text-gray-800">
                        <User size={14} className="text-gray-400" />
                        {extra.colaborador_nome}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 uppercase">
                        {(extra as any).setor || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={14} className="text-gray-400" />
                        {extra.condominio_nome}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                        {extra.motivo_nome}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 w-fit">
                        <CheckCircle size={12} />
                        {extra.aprovador_nome || 'N/A'}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className="font-bold text-gray-900">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(extra.valor)}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handlePagar(extra.id)}
                        disabled={processing === extra.id}
                        className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700 transition-all active:scale-95 disabled:bg-gray-300"
                      >
                        <CheckCircle size={16} />
                        {processing === extra.id ? 'Processando...' : 'Marcar Pago'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
