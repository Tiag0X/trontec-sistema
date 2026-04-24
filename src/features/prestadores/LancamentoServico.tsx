// @ts-nocheck
import { useState, useEffect } from 'react'
import { PlusCircle, Calculator, User, Building2, ClipboardList, TrendingUp, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

interface Prestador { id: string, nome_razao_social: string }
interface Colaborador { id: string, nome: string }
interface Condominio { id: string, nome: string }
interface Motivo { id: string, nome: string }

export default function LancamentoServico() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const canSeeBilling = user?.papel === 'admin' || user?.papel === 'financeiro'

  const [prestadores, setPrestadores] = useState<Prestador[]>([])
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])
  const [condominios, setCondominios] = useState<Condominio[]>([])
  const [motivos, setMotivos] = useState<Motivo[]>([])
  
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],
    prestador_id: '',
    responsavel_id: '',
    condominio_id: '',
    motivo_id: '',
    tipo_servico: 'Manutenção',
    descricao_servico: '',
    horario_inicio: '',
    horario_fim: '',
    valor: 0,
    valor_faturamento: 0,
    cobrar_condominio: false,
    deslocamento_incluso: false,
    observacao: ''
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      const [ps, colabs, conds, mots] = await Promise.all([
        fetch('/api/prestadores/cadastro?ativo=true', { headers }).then(r => r.json()),
        fetch('/api/extras/colaboradores', { headers }).then(r => r.json()),
        fetch('/api/extras/condominios', { headers }).then(r => r.json()),
        fetch('/api/extras/motivos?tipo=prestador', { headers }).then(r => r.json())
      ])
      
      setPrestadores(Array.isArray(ps) ? ps : [])
      setColaboradores(Array.isArray(colabs) ? colabs : [])
      setCondominios(Array.isArray(conds) ? conds : [])
      setMotivos(Array.isArray(mots) ? mots : [])
    } catch (error) {
      console.error('Erro ao buscar dados cadastrais:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.prestador_id || !formData.responsavel_id || !formData.condominio_id || !formData.motivo_id) {
        alert('Por favor, preencha todos os campos obrigatórios.')
        return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/prestadores/servicos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
        },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        navigate('/prestadores/dashboard')
      } else {
        alert('Erro ao salvar lançamento.')
      }
    } catch (error: any) {
      console.error(error)
      alert('Erro de conexão.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-black rounded-2xl shadow-xl shadow-black/20">
          <PlusCircle className="text-white" size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Novo Lançamento de Serviço</h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Registrar Atividade de Terceiros</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Coluna 1: Quem e Quando */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                <User size={14} /> Informações Principais
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Data do Serviço</label>
                    <input 
                        type="date" required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                        value={formData.data}
                        onChange={e => setFormData({ ...formData, data: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Prestador (Empresa/Técnico)</label>
                    <select 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                        value={formData.prestador_id}
                        onChange={e => setFormData({ ...formData, prestador_id: e.target.value })}
                    >
                        <option value="">Selecione o prestador</option>
                        {prestadores.map(p => <option key={p.id} value={p.id}>{p.nome_razao_social}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Responsável pelo Acionamento</label>
                    <select 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                        value={formData.responsavel_id}
                        onChange={e => setFormData({ ...formData, responsavel_id: e.target.value })}
                    >
                        <option value="">Quem autorizou/chamou?</option>
                        {colaboradores.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Tipo de Atividade</label>
                    <select 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                        value={formData.tipo_servico}
                        onChange={e => setFormData({ ...formData, tipo_servico: e.target.value })}
                    >
                        <option value="Manutenção">Manutenção</option>
                        <option value="Instalação">Instalação</option>
                        <option value="Reparo Emergencial">Reparo Emergencial</option>
                        <option value="Limpeza/Conservação">Limpeza/Conservação</option>
                        <option value="Consultoria/Vistoria">Consultoria/Vistoria</option>
                        <option value="Outros">Outros</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Descrição Detalhada do Serviço</label>
                <textarea 
                    rows={4}
                    placeholder="Descreva o que foi realizado..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold text-sm"
                    value={formData.descricao_servico}
                    onChange={e => setFormData({ ...formData, descricao_servico: e.target.value })}
                />
            </div>
          </div>
        </div>

        {/* Coluna 2: Local, Motivo e Valores */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                <Building2 size={14} /> Local e Motivo
            </h3>
            
            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Condomínio</label>
              <select 
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                value={formData.condominio_id}
                onChange={e => setFormData({ ...formData, condominio_id: e.target.value })}
              >
                <option value="">Selecione o local</option>
                {condominios.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Motivo do Chamado</label>
              <select 
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                value={formData.motivo_id}
                onChange={e => setFormData({ ...formData, motivo_id: e.target.value })}
              >
                <option value="">Por que foi chamado?</option>
                {motivos.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Clock size={12} /> Início
                </label>
                <input 
                  type="time"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                  value={formData.horario_inicio}
                  onChange={e => setFormData({ ...formData, horario_inicio: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Clock size={12} /> Fim
                </label>
                <input 
                  type="time"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-bold"
                  value={formData.horario_fim}
                  onChange={e => setFormData({ ...formData, horario_fim: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                <Calculator size={14} /> Financeiro
            </h3>

            <div className="space-y-4">
               <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Valor do Serviço (Custo)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400">R$</span>
                    <input 
                        type="number" step="0.01" required
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-black outline-none transition-all font-black text-xl"
                        value={formData.valor}
                        onChange={e => setFormData({ ...formData, valor: Number(e.target.value) })}
                    />
                  </div>
               </div>

               {canSeeBilling && (
                  <div className="pt-2">
                    <label className="flex items-center gap-3 cursor-pointer group mb-4">
                        <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded-lg border-gray-300 text-black focus:ring-black"
                        checked={formData.cobrar_condominio}
                        onChange={e => setFormData({ ...formData, cobrar_condominio: e.target.checked })}
                        />
                        <span className="text-sm font-black text-gray-700 group-hover:text-black transition-colors uppercase tracking-tight">Cobrar do Condomínio?</span>
                    </label>

                    {formData.cobrar_condominio && (
                        <div className="animate-in slide-in-from-top-2 duration-200">
                             <label className="block text-xs font-black text-green-600 uppercase tracking-wider mb-2">Valor de Faturamento</label>
                             <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-green-400">R$</span>
                                <input 
                                    type="number" step="0.01"
                                    className="w-full pl-12 pr-4 py-3 bg-green-50 border border-green-100 rounded-2xl focus:ring-2 focus:ring-green-600 outline-none transition-all font-black text-xl text-green-800"
                                    value={formData.valor_faturamento}
                                    onChange={e => setFormData({ ...formData, valor_faturamento: Number(e.target.value) })}
                                />
                             </div>
                        </div>
                    )}
                  </div>
               )}
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white p-5 rounded-2xl font-black hover:bg-gray-900 transition-all shadow-xl shadow-black/20 active:scale-95 disabled:bg-gray-400 text-sm uppercase tracking-widest mt-4"
            >
              {loading ? 'Processando...' : 'Confirmar Lançamento'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
