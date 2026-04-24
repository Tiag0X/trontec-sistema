import React, { useState, useEffect } from 'react'
import { PlusCircle, Calculator, TrendingUp, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../store/authStore'

interface Colaborador {
  id: string
  nome: string
  cpf?: string
  setor?: string
}

interface Condominio {
  id: string
  nome: string
}

interface Motivo {
  id: string
  nome: string
}

interface TipoExtra {
  id: string
  nome: string
  valor_hora: number
  valor_venda: number
  valor_6h: number
  valor_12h: number
  valor_venda_6h: number
  valor_venda_12h: number
}

export default function LancamentoExtra() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const canSeeBilling = user?.papel === 'admin' || user?.papel === 'financeiro'

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])
  const [condominios, setCondominios] = useState<Condominio[]>([])
  const [motivos, setMotivos] = useState<Motivo[]>([])
  const [tiposExtra, setTiposExtra] = useState<TipoExtra[]>([])
  const [colaboradorNome, setColaboradorNome] = useState('')

  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],
    colaborador_id: '',
    cpf: '',
    condominio_id: '',
    motivo_id: '',
    responsavel_id: '',
    horario_entrada: '',
    horario_saida: '',
    setor: '',
    valor: 0,
    valor_faturamento: 0,
    cobrar_condominio: false,
    conducao_propria: false,
    observacao: ''
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      const [colabs, conds, mots, precos] = await Promise.all([
        fetch('/api/extras/colaboradores', { headers }).then(r => r.json()),
        fetch('/api/extras/condominios', { headers }).then(r => r.json()),
        fetch('/api/extras/motivos?tipo=extra', { headers }).then(r => r.json()),
        fetch('/api/extras/precos', { headers }).then(r => r.json())
      ])

      setColaboradores(Array.isArray(colabs) ? colabs : [])
      setCondominios(Array.isArray(conds) ? conds : [])
      setMotivos(Array.isArray(mots) ? mots : [])
      setTiposExtra(Array.isArray(precos) ? precos : [])
    } catch (error) {
      console.error('Erro ao buscar dados cadastrais:', error)
    }
  }

  // Cálculo automático de valor
  useEffect(() => {
    if (formData.horario_entrada && formData.horario_saida && formData.setor) {
      const [h1, m1] = formData.horario_entrada.split(':').map(Number)
      const [h2, m2] = formData.horario_saida.split(':').map(Number)

      let horas = h2 - h1 + (m2 - m1) / 60
      if (horas < 0) horas += 24 // Virada de noite

      const tipo = tiposExtra.find(t => t.nome === formData.setor)

      if (tipo) {
        let totalCusto = 0
        let totalVenda = 0

        if (horas <= 6 && tipo.valor_6h > 0) {
          totalCusto = tipo.valor_6h
          totalVenda = tipo.valor_venda_6h
        } else if (horas <= 12 && tipo.valor_12h > 0) {
          totalCusto = tipo.valor_12h
          totalVenda = tipo.valor_venda_12h
        } else {
          totalCusto = horas * tipo.valor_hora
          totalVenda = horas * tipo.valor_venda
        }

        setFormData(prev => ({
          ...prev,
          valor: Number(totalCusto.toFixed(2)),
          valor_faturamento: Number(totalVenda.toFixed(2))
        }))
      }
    }
  }, [formData.horario_entrada, formData.horario_saida, formData.setor, tiposExtra])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      let finalColaboradorId = formData.colaborador_id

      // Se não temos ID mas temos nome, cadastrar novo colaborador agora
      if (!finalColaboradorId && colaboradorNome.trim()) {
        const payload = { nome: colaboradorNome.trim(), setor: formData.setor || 'Portaria' };
        console.log('Sending new colaborador payload:', payload);
        const responseColab = await fetch('/api/extras/colaboradores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
          },
          body: JSON.stringify(payload)
        })

        if (responseColab.ok) {
          const dataColab = await responseColab.json()
          finalColaboradorId = dataColab.id
        } else {
          throw new Error('Erro ao cadastrar novo colaborador.')
        }
      }

      if (!finalColaboradorId) {
        throw new Error('Por favor, selecione ou digite o nome de um colaborador.')
      }

      const postData = { ...formData, colaborador_id: finalColaboradorId }
      console.log('Sending final extra data:', postData)

      const response = await fetch('/api/extras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
        },
        body: JSON.stringify(postData)
      })
      if (response.ok) {
        navigate('/extras/dashboard')
      } else {
        const data = await response.json();
        console.error('Erro backend:', data);
        alert('Erro ao salvar lançamento.')
      }
    } catch (error: any) {
      console.error(error)
      alert(error.message || 'Erro de conexão.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <PlusCircle className="text-black" size={32} />
        <h2 className="text-2xl font-bold text-gray-800">Novo Lançamento Extra</h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        {/* Data e Colaborador */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Data</label>
            <input
              type="date" required
              value={formData.data}
              onChange={e => setFormData({ ...formData, data: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Colaborador (Executante)</label>
            <input
              type="text"
              required
              list="colabs-list"
              autoComplete="off"
              placeholder="Selecione ou digite novo..."
              value={colaboradorNome}
              onChange={e => {
                const nome = e.target.value
                setColaboradorNome(nome)
                const colab = colaboradores.find(c => c.nome.toLowerCase() === nome.toLowerCase())
                if (colab) {
                  setFormData({
                    ...formData,
                    colaborador_id: colab.id,
                    setor: colab.setor || '',
                    cpf: colab.cpf || ''
                  })
                } else {
                  setFormData({
                    ...formData,
                    colaborador_id: '',
                    cpf: ''
                  })
                }
              }}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
            />
            <datalist id="colabs-list">
              {colaboradores.map(c => <option key={c.id} value={c.nome} />)}
            </datalist>
          </div>

          {/* Seleção manual de tipo se o colaborador não tiver um definido ou for novo */}
          {(formData.setor === '' || true) && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Extra (Obrigatório)</label>
              <select
                required
                value={formData.setor}
                onChange={e => setFormData({ ...formData, setor: e.target.value })}
                className="w-full p-2 border border-blue-300 bg-blue-50 rounded focus:ring-2 focus:ring-black outline-none"
              >
                <option value="">Selecione o tipo para cálculo</option>
                {tiposExtra.map(t => <option key={t.id} value={t.nome}>{t.nome}</option>)}
              </select>
              <p className="text-xs text-blue-600 mt-1">Selecione o tipo de atividade para calcular o valor do extra.</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Responsável pela Escala/Solicitante</label>
            <div className="w-full p-2 bg-gray-50 border border-gray-200 rounded text-gray-600 font-medium flex items-center gap-2">
              <User size={14} className="text-gray-400" />
              {user?.nome || 'Usuário Logado'}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-tight">O solicitante é preenchido automaticamente</p>
          </div>
        </div>

        {/* Condomínio e Motivo */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Condomínio</label>
            <select
              required
              value={formData.condominio_id}
              onChange={e => setFormData({ ...formData, condominio_id: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
            >
              <option value="">Selecione o condomínio</option>
              {condominios.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Motivo do Extra</label>
            <select
              required
              value={formData.motivo_id}
              onChange={e => setFormData({ ...formData, motivo_id: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
            >
              <option value="">Selecione o motivo</option>
              {motivos.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Entrada</label>
              <input
                type="time" required
                value={formData.horario_entrada}
                onChange={e => setFormData({ ...formData, horario_entrada: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Saída</label>
              <input
                type="time" required
                value={formData.horario_saida}
                onChange={e => setFormData({ ...formData, horario_saida: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
              />
            </div>
          </div>
        </div>

        {/* Valores e Opções */}
        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
          <div className="space-y-4">
            {/* Campo de Pagamento (Visível para todos) */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Calculator size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Valor do Extra (Pagamento)</span>
              </div>
              <input
                type="number" step="0.01"
                value={formData.valor}
                onChange={e => setFormData({ ...formData, valor: Number(e.target.value) })}
                className="text-2xl font-black text-black bg-transparent border-b-2 border-transparent focus:border-black outline-none w-full"
              />
            </div>

            {/* Campo de Venda (Apenas Financeiro/Admin) */}
            {canSeeBilling && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-green-600 mb-2">
                  <TrendingUp size={18} />
                  <span className="text-xs font-bold uppercase tracking-wider">Valor Faturamento (Cliente)</span>
                </div>
                <input
                  type="number" step="0.01"
                  value={formData.valor_faturamento}
                  onChange={e => setFormData({ ...formData, valor_faturamento: Number(e.target.value) })}
                  className="text-2xl font-black text-green-800 bg-transparent border-b-2 border-transparent focus:border-green-800 outline-none w-full"
                />
              </div>
            )}

            <p className="text-[10px] text-gray-400">
              Calculado como: {formData.setor || '?'}
            </p>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.cobrar_condominio}
                  onChange={e => setFormData({ ...formData, cobrar_condominio: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black"
                />
                <span className="text-sm font-medium text-gray-700 group-hover:text-black transition-colors">Cobrar do Condomínio?</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={formData.conducao_propria}
                  onChange={e => setFormData({ ...formData, conducao_propria: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black"
                />
                <span className="text-sm font-medium text-gray-700 group-hover:text-black transition-colors">Condução Própria?</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white p-4 rounded-lg font-bold hover:bg-gray-900 transition-all shadow-lg active:scale-95 disabled:bg-gray-400 mt-auto"
            >
              {loading ? 'Salvando...' : 'Confirmar Lançamento'}
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Observações</label>
          <textarea
            rows={3}
            value={formData.observacao}
            onChange={e => setFormData({ ...formData, observacao: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
            placeholder="Detalhes adicionais sobre o extra..."
          />
        </div>
      </form>
    </div>
  )
}
