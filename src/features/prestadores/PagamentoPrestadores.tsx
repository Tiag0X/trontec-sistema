// @ts-nocheck
import { useState, useEffect } from 'react'
import { DollarSign, CheckCircle, Search, Calendar, User, Building2, CreditCard, Banknote } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

interface Servico {
  id: string
  data: string
  prestador_nome: string
  condominio_nome: string
  motivo_nome: string
  valor: number
  status: string
  aprovador_nome?: string
  chave_pix?: string
  banco?: string
  agencia?: string
  conta?: string
  favorecido?: string
}

export default function PagamentoPrestadores() {
  const [servicos, setServicos] = useState<Servico[]>([])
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
      const response = await fetch('/api/prestadores/servicos?status=Aprovado', { headers })
      const data = await response.json()
      setServicos(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erro ao buscar serviços aprovados:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePagar = async (id: string) => {
    if (!confirm('Confirmar pagamento deste registro?')) return
    
    setProcessing(id)
    try {
      const response = await fetch(`/api/prestadores/servicos/${id}/pagar`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      })
      
      if (response.ok) {
        setServicos(prev => prev.filter(s => s.id !== id))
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

  const totalPendente = servicos.reduce((acc, curr) => acc + (Number(curr.valor) || 0), 0)

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-green-600 p-3 rounded-2xl shadow-xl shadow-green-600/20 text-white">
            <DollarSign size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Pagamento de Prestadores</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Serviços Aprovados Aguardando Liquidação</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-8">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Total à Liquidar</span>
            <span className="text-3xl font-black text-gray-900">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPendente)}
            </span>
          </div>
          <div className="h-12 w-px bg-gray-100"></div>
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Responsável Financeiro</span>
            <span className="text-sm font-black text-blue-600 block uppercase tracking-tighter bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
              {user?.nome || 'Financeiro'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Informações</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Prestador</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Dados Bancários / PIX</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Aprovado por</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Valor</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                   <td colSpan={6} className="p-16 text-center text-gray-300 font-black uppercase text-xs tracking-widest">
                     Carregando pendências financeiras...
                   </td>
                </tr>
              ) : servicos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-gray-300 font-black uppercase text-xs tracking-widest border-2 border-dashed border-gray-50 rounded-b-3xl">
                    Sem pagamentos pendentes
                  </td>
                </tr>
              ) : (
                servicos.map(servico => (
                  <tr key={servico.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="p-5">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase">{new Date(servico.data).toLocaleDateString('pt-BR')}</span>
                        <span className="text-xs font-bold text-gray-600 flex items-center gap-1"><Building2 size={12} /> {servico.condominio_nome}</span>
                      </div>
                    </td>
                    <td className="p-5">
                       <span className="text-sm font-black text-gray-900 block">{servico.prestador_nome}</span>
                       <span className="text-[10px] text-blue-600 font-black uppercase">{servico.motivo_nome}</span>
                    </td>
                    <td className="p-5">
                        <div className="flex flex-col gap-1.5">
                            {servico.chave_pix && (
                                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded w-fit border border-blue-100">
                                    <CreditCard size={12} /> Pix: {servico.chave_pix}
                                </div>
                            )}
                            {servico.banco && (
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500">
                                    <Banknote size={12} /> {servico.banco} AG: {servico.agencia} CC: {servico.conta}
                                </div>
                            )}
                            {!servico.chave_pix && !servico.banco && (
                                <span className="text-[10px] font-black text-red-400 uppercase">Dados não informados</span>
                            )}
                        </div>
                    </td>
                    <td className="p-5">
                       <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase">
                          <CheckCircle size={14} className="text-green-500" />
                          {servico.aprovador_nome || 'Sistema'}
                       </div>
                    </td>
                    <td className="p-5 text-right">
                      <span className="text-lg font-black text-gray-900">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(servico.valor)}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex justify-center">
                        <button
                          onClick={() => handlePagar(servico.id)}
                          disabled={processing === servico.id}
                          className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-700 transition-all active:scale-95 disabled:bg-gray-300 shadow-lg shadow-green-600/20"
                        >
                          {processing === servico.id ? 'Gravando...' : 'Confirmar Pagamento'}
                        </button>
                      </div>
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
