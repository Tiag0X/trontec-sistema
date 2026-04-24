// @ts-nocheck
import { useState, useEffect } from 'react'
import { ClipboardCheck, Check, X, AlertCircle, Info, User } from 'lucide-react'
import { useAuthStore } from '../../../store/authStore'

interface Extra {
  id: string
  data: string
  colaborador_nome: string
  condominio_nome: string
  motivo_nome: string
  valor: number
  status: string
  horario_entrada: string
  horario_saida: string
  observacao: string
}

export default function AprovacaoExtra() {
  const [extras, setExtras] = useState<Extra[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExtra, setSelectedExtra] = useState<Extra | null>(null)
  const [justificativa, setJustificativa] = useState('')
  const { user } = useAuthStore()

  useEffect(() => {
    fetchExtras()
  }, [])

  const fetchExtras = async () => {
    try {
      const response = await fetch('/api/extras?status=Pendente', {
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setExtras(Array.isArray(data) ? data : [])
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
      const response = await fetch(`/api/extras/${id}/aprovar`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
        },
        body: JSON.stringify({ aprovado, justificativa })
      })

      if (response.ok) {
        setExtras(extras.filter(e => e.id !== id))
        setSelectedExtra(null)
        setJustificativa('')
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ClipboardCheck className="text-black" size={32} />
        <h2 className="text-2xl font-bold text-gray-800">Aprovação de Extras</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Data</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Colaborador</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Condomínio</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Valor</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {extras.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">Nenhum extra pendente de aprovação.</td>
                </tr>
              )}
              {extras.map(extra => (
                <tr key={extra.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setSelectedExtra(extra)}>
                  <td className="p-4 text-sm text-gray-600">{new Date(extra.data).toLocaleDateString('pt-BR')}</td>
                  <td className="p-4 text-sm font-bold text-gray-900">{extra.colaborador_nome}</td>
                  <td className="p-4 text-sm text-gray-600">{extra.condominio_nome}</td>
                  <td className="p-4 text-sm font-bold text-black">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(extra.valor)}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedExtra(extra); }}
                        className="p-2 text-gray-400 hover:text-black transition-colors"
                      >
                        <Info size={20} />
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
      {selectedExtra && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold text-gray-800">Detalhes do Extra</h3>
              <button onClick={() => setSelectedExtra(null)} className="text-gray-400 hover:text-black"><X size={24} /></button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Colaborador</label>
                  <p className="font-bold text-gray-900">{selectedExtra.colaborador_nome}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Data</label>
                  <p className="font-bold text-gray-900">{new Date(selectedExtra.data).toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Condomínio</label>
                  <p className="text-gray-700">{selectedExtra.condominio_nome}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Tipo de Extra</label>
                  <p className="text-gray-700">{selectedExtra.motivo_nome}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Horário</label>
                  <p className="text-gray-700">{selectedExtra.horario_entrada} às {selectedExtra.horario_saida}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Valor</label>
                  <p className="text-xl font-black text-black">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedExtra.valor)}
                  </p>
                </div>
              </div>

              {selectedExtra.observacao && (
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Observação</label>
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">{selectedExtra.observacao}</p>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase block">Responsável pela Aprovação</label>
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mt-1">
                    <User size={14} className="text-gray-400" />
                    {user?.nome || 'Aprovador'}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Justificativa (obrigatória para reprovação)</label>
                <textarea 
                  value={justificativa}
                  onChange={e => setJustificativa(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
                  placeholder="Informe o motivo da sua decisão..."
                  rows={2}
                />
              </div>
            </div>

            <div className="p-6 bg-gray-50 flex gap-4">
              <button 
                onClick={() => handleApprove(selectedExtra.id, false)}
                className="flex-1 flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 p-3 rounded-lg font-bold hover:bg-red-50 transition-colors"
              >
                <X size={20} /> Reprovar
              </button>
              <button 
                onClick={() => handleApprove(selectedExtra.id, true)}
                className="flex-1 flex items-center justify-center gap-2 bg-black text-white p-3 rounded-lg font-bold hover:bg-gray-900 transition-colors shadow-lg shadow-black/20"
              >
                <Check size={20} /> Aprovar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
