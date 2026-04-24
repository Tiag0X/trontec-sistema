// @ts-nocheck
import { useState, useEffect } from 'react'
import { ClipboardCheck, Check, X, AlertCircle, Info, User, Wrench, Building2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

interface Servico {
  id: string
  data: string
  prestador_nome: string
  condominio_nome: string
  motivo_nome: string
  responsavel_nome: string
  tipo_servico: string
  valor: number
  status: string
  horario_inicio: string
  horario_fim: string
  descricao_servico: string
  observacao: string
}

export default function AprovacaoServicos() {
  const [servicos, setServicos] = useState<Servico[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedServico, setSelectedServico] = useState<Servico | null>(null)
  const [justificativa, setJustificativa] = useState('')
  const { user } = useAuthStore()

  useEffect(() => {
    fetchServicos()
  }, [])

  const fetchServicos = async () => {
    try {
      const response = await fetch('/api/prestadores/servicos?status=Pendente', {
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setServicos(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id: string, aprovado: boolean) => {
    if (!aprovado && !justificativa) {
      alert('Justificativa é obrigatória para reprovação.')
      return
    }

    try {
      const response = await fetch(`/api/prestadores/servicos/${id}/aprovar`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
        },
        body: JSON.stringify({ aprovado, justificativa })
      })

      if (response.ok) {
        setServicos(servicos.filter(s => s.id !== id))
        setSelectedServico(null)
        setJustificativa('')
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-black rounded-2xl shadow-xl shadow-black/20 text-white">
          <ClipboardCheck size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Aprovação de Serviços</h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Validação de Terceiros e Manutenções</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Data</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Prestador</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Condomínio</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Serviço</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Valor</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {servicos.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-gray-300 font-black uppercase text-xs tracking-widest border-2 border-dashed border-gray-50 rounded-b-3xl">
                    Nenhum serviço pendente de aprovação
                  </td>
                </tr>
              )}
              {servicos.map(servico => (
                <tr key={servico.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group" onClick={() => setSelectedServico(servico)}>
                  <td className="p-5 text-sm font-bold text-gray-500">{new Date(servico.data).toLocaleDateString('pt-BR')}</td>
                  <td className="p-5 text-sm font-black text-gray-900">{servico.prestador_nome}</td>
                  <td className="p-5 text-sm font-bold text-gray-600">{servico.condominio_nome}</td>
                  <td className="p-5">
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-[10px] font-black uppercase tracking-tight">
                        {servico.tipo_servico}
                    </span>
                  </td>
                  <td className="p-5 text-sm font-black text-black">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(servico.valor)}
                  </td>
                  <td className="p-5">
                    <div className="flex justify-center">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedServico(servico); }}
                        className="p-2.5 bg-gray-100 text-gray-400 group-hover:bg-black group-hover:text-white rounded-xl transition-all shadow-sm"
                      >
                        <Info size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes e Ação */}
      {selectedServico && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-xl font-black text-gray-900">Análise de Chamado</h3>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Verificação Técnica e Financeira</p>
              </div>
              <button onClick={() => setSelectedServico(null)} className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-red-500 hover:text-white text-gray-500 rounded-full transition-all">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Prestador</label>
                  <p className="font-black text-gray-900 flex items-center gap-2"><Wrench size={14} className="text-blue-500" /> {selectedServico.prestador_nome}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Data</label>
                  <p className="font-black text-gray-900">{new Date(selectedServico.data).toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Local</label>
                  <p className="font-bold text-gray-700 flex items-center gap-2"><Building2 size={14} className="text-gray-400" /> {selectedServico.condominio_nome}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Motivo do Chamado</label>
                  <p className="font-bold text-gray-700">{selectedServico.motivo_nome}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Responsável Acionamento</label>
                  <p className="font-bold text-gray-700">{selectedServico.responsavel_nome}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Horário</label>
                  <p className="font-bold text-gray-700">{selectedServico.horario_inicio || '--'} às {selectedServico.horario_fim || '--'}</p>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Descrição do Serviço</label>
                <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-2xl border border-gray-100 font-bold whitespace-pre-wrap leading-relaxed">
                  {selectedServico.descricao_servico || 'Sem descrição detalhada.'}
                </div>
              </div>

              <div className="p-5 bg-black rounded-2xl flex items-center justify-between shadow-xl shadow-black/20">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Valor do Serviço</span>
                <span className="text-2xl font-black text-white">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedServico.valor)}
                </span>
              </div>

              <div className="space-y-3">
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Justificativa da Decisão</label>
                <textarea 
                  value={justificativa}
                  onChange={e => setJustificativa(e.target.value)}
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none font-bold text-sm"
                  placeholder="Justifique caso decida reprovar o serviço..."
                  rows={2}
                />
              </div>
            </div>

            <div className="p-8 bg-gray-50/50 flex gap-4 pt-0">
              <button 
                onClick={() => handleApprove(selectedServico.id, false)}
                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-red-50 text-red-600 p-4 rounded-2xl font-black hover:bg-red-500 hover:text-white transition-all text-xs uppercase tracking-widest active:scale-95 shadow-lg shadow-red-500/5"
              >
                <X size={18} /> Reprovar
              </button>
              <button 
                onClick={() => handleApprove(selectedServico.id, true)}
                className="flex-1 flex items-center justify-center gap-2 bg-black text-white p-4 rounded-2xl font-black hover:bg-gray-900 transition-all text-xs uppercase tracking-widest active:scale-95 shadow-xl shadow-black/20"
              >
                <Check size={18} /> Aprovar Chamado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
