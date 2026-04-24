// @ts-nocheck
import { useState, useEffect } from 'react'
import { Database, Plus, Search, User, MapPin, ClipboardList, Trash2, X, Edit3, RotateCcw, AlertCircle, DollarSign, TrendingUp, Building2, ExternalLink } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useNavigate } from 'react-router-dom'

type Tab = 'colaboradores' | 'condominios' | 'motivos' | 'precos'

export default function CadastrosBase() {
  const { user, token } = useAuthStore()
  const userRole = (user as any)?.role || (user as any)?.papel || ''
  const canManageSales = userRole === 'admin' || userRole === 'financeiro'
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<Tab>('colaboradores')
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  // States para formulários
  const [nome, setNome] = useState('')
  const [setor, setSetor] = useState('Portaria')
  const [tipo, setTipo] = useState('extra') // Para motivos
  const [cpf, setCpf] = useState('')
  const [endereco, setEndereco] = useState('')
  const [valorHora, setValorHora] = useState('')
  const [valor6h, setValor6h] = useState('')
  const [valor12h, setValor12h] = useState('')
  
  // Novos campos de venda (faturamento)
  const [valorVendaHora, setValorVendaHora] = useState('')
  const [valorVenda6h, setValorVenda6h] = useState('')
  const [valorVenda12h, setValorVenda12h] = useState('')

  useEffect(() => {
    fetchItems()
  }, [activeTab])

  const fetchItems = async () => {
    setLoading(true)
    try {
      const endpoint = activeTab === 'condominios' 
        ? '/api/extras/condominios'
        : `/api/extras/${activeTab}?all=true`
      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setItems(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload: any = { nome }
    if (activeTab === 'colaboradores') {
      payload.cpf = cpf
      payload.setor = setor
    } else if (activeTab === 'motivos') {
      payload.tipo = tipo
    } else if (activeTab === 'precos') {
      payload.valor_hora = Number(valorHora)
      payload.valor_6h = Number(valor6h)
      payload.valor_12h = Number(valor12h)
      
      if (canManageSales) {
        payload.valor_venda = Number(valorVendaHora)
        payload.valor_venda_6h = Number(valorVenda6h)
        payload.valor_venda_12h = Number(valorVenda12h)
      }
    }

    try {
      const url = editingId 
        ? `/api/extras/${activeTab}/${editingId}`
        : `/api/extras/${activeTab}`
      
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setShowModal(false)
        resetForm()
        fetchItems()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleEdit = (item: any) => {
    setEditingId(item.id)
    setNome(item.nome)
    if (activeTab === 'colaboradores') {
      setCpf(item.cpf || '')
      setSetor(item.setor || 'Portaria')
    } else if (activeTab === 'motivos') {
      setTipo(item.tipo || 'extra')
    } else if (activeTab === 'precos') {
      setValorHora(item.valor_hora?.toString() || '')
      setValor6h(item.valor_6h?.toString() || '')
      setValor12h(item.valor_12h?.toString() || '')
      
      setValorVendaHora(item.valor_venda?.toString() || '')
      setValorVenda6h(item.valor_venda_6h?.toString() || '')
      setValorVenda12h(item.valor_venda_12h?.toString() || '')
    }
    setShowModal(true)
  }

  const handleToggleStatus = async (id: string) => {
    if (!confirm('Deseja alterar o status (Ativo/Inativo) deste registro?')) return
    
    try {
      const response = await fetch(`/api/extras/${activeTab}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        fetchItems()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setNome('')
    setSetor('Portaria')
    setTipo('extra')
    setCpf('')
    setEndereco('')
    setValorHora('')
    setValor6h('')
    setValor12h('')
    setValorVendaHora('')
    setValorVenda6h('')
    setValorVenda12h('')
  }

  const tabs: { id: Tab, label: string, icon: any }[] = [
    { id: 'colaboradores', label: 'Colaboradores', icon: User },
    { id: 'condominios', label: 'Clientes (Condomínios)', icon: Building2 },
    { id: 'motivos', label: 'Motivos de Extra', icon: ClipboardList },
    { id: 'precos', label: 'Tabela de Preços', icon: DollarSign },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Database className="text-black" size={32} />
          <h2 className="text-2xl font-bold text-gray-800">Cadastros Base (Extras)</h2>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true); }}
          className={`flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-900 transition-all shadow-lg active:scale-95 ${activeTab === 'condominios' ? 'hidden' : ''}`}
        >
          <Plus size={20} /> Novo Registro
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
              activeTab === tab.id 
                ? 'border-black text-black' 
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Banner de integração CRM */}
      {activeTab === 'condominios' && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-blue-700 text-sm">
            <Building2 size={20} />
            <div>
              <p className="font-bold">Dados integrados do CRM Comercial</p>
              <p className="text-xs text-blue-500">Os condomínios agora são gerenciados na tela de Clientes do CRM. Aqui é apenas visualização.</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/clients')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all whitespace-nowrap"
          >
            <ExternalLink size={14} /> Gerenciar Clientes
          </button>
        </div>
      )}

      {/* Listagem */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase min-w-[200px]">Nome</th>
                {activeTab === 'colaboradores' && <th className="p-4 text-xs font-bold text-gray-400 uppercase">Tipo de Extra</th>}
                {activeTab === 'colaboradores' && <th className="p-4 text-xs font-bold text-gray-400 uppercase">CPF</th>}
                {activeTab === 'condominios' && <th className="p-4 text-xs font-bold text-gray-400 uppercase">Endereço</th>}
                {activeTab === 'motivos' && <th className="p-4 text-xs font-bold text-gray-400 uppercase">Tipo</th>}
                {activeTab === 'precos' && (
                  <>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase whitespace-nowrap border-l border-gray-100">Custo h</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase text-blue-500 whitespace-nowrap">Custo 6h</th>
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase text-blue-700 whitespace-nowrap pr-6">Custo 12h</th>
                    
                    {canManageSales && (
                      <>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase border-l border-gray-200 bg-green-50/50 whitespace-nowrap">Venda h</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase text-green-600 bg-green-50/50 whitespace-nowrap">Venda 6h</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase text-green-700 bg-green-50/50 whitespace-nowrap">Venda 12h</th>
                      </>
                    )}
                  </>
                )}
                <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center">Status</th>
                {activeTab !== 'condominios' && <th className="p-4 text-xs font-bold text-gray-400 uppercase text-center whitespace-nowrap">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={10} className="p-8 text-center text-gray-400">Carregando...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={10} className="p-8 text-center text-gray-400">Nenhum registro encontrado.</td></tr>
              ) : (
                items.map(item => (
                  <tr key={item.id} className={`hover:bg-gray-50 transition-colors ${!item.ativo ? 'opacity-50 grayscale select-none' : ''}`}>
                    <td className="p-4 text-sm font-bold text-gray-900">{item.nome}</td>
                    {activeTab === 'colaboradores' && <td className="p-4 text-sm text-gray-600">{item.setor}</td>}
                    {activeTab === 'colaboradores' && <td className="p-4 text-sm text-gray-600">{item.cpf || '---'}</td>}
                    {activeTab === 'condominios' && <td className="p-4 text-sm text-gray-600">{item.endereco || '---'}</td>}
                    {activeTab === 'motivos' && <td className="p-4 text-sm text-gray-600 capitalize">{item.tipo}</td>}
                    {activeTab === 'precos' && (
                      <>
                        <td className="p-4 text-sm font-medium text-gray-600 border-l border-gray-100">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_hora)}
                        </td>
                        <td className="p-4 text-sm font-bold text-blue-600">
                          {item.valor_6h > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_6h) : '---'}
                        </td>
                        <td className="p-4 text-sm font-bold text-blue-800 pr-6">
                          {item.valor_12h > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_12h) : '---'}
                        </td>
                        
                        {canManageSales && (
                          <>
                            <td className="p-4 text-sm font-medium text-green-700 border-l border-gray-200 bg-green-50/30">
                              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_venda || 0)}
                            </td>
                            <td className="p-4 text-sm font-bold text-green-600 bg-green-50/30">
                              {item.valor_venda_6h > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_venda_6h) : '---'}
                            </td>
                            <td className="p-4 text-sm font-bold text-green-800 bg-green-50/30 font-black">
                              {item.valor_venda_12h > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valor_venda_12h) : '---'}
                            </td>
                          </>
                        )}
                      </>
                    )}
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 text-[10px] font-black uppercase rounded ${
                        item.ativo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {item.ativo ? 'Ativo' : 'Arquivado'}
                      </span>
                    </td>
                    {activeTab !== 'condominios' && (
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleEdit(item)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => handleToggleStatus(item.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            item.ativo ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={item.ativo ? "Arquivar" : "Restaurar"}
                        >
                          {item.ativo ? <Trash2 size={16} /> : <RotateCcw size={16} />}
                        </button>
                      </div>
                    </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro */}
      {showModal && (activeTab !== 'precos' || canManageSales || userRole === 'financeiro' || userRole === 'admin') && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? 'Editar' : 'Novo'} {tabs.find(t => t.id === activeTab)?.label}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-black"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-5">
              {!editingId && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex gap-3 text-blue-700 text-xs">
                  <AlertCircle size={16} className="shrink-0" />
                  <p>Novos registros são criados como <strong>Ativos</strong> por padrão.</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nome</label>
                <input 
                  type="text" required
                  value={nome} onChange={e => setNome(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none transition-all"
                  placeholder={activeTab === 'precos' ? "Ex: Portaria" : "Ex: Fulano de Tal"}
                />
              </div>

              {activeTab === 'colaboradores' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">CPF</label>
                    <input 
                      type="text" 
                      value={cpf} onChange={e => setCpf(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none transition-all"
                      placeholder="000.000.000-00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Extra (Base)</label>
                    <select 
                      value={setor} onChange={e => setSetor(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none transition-all"
                    >
                      <option value="Portaria">Portaria</option>
                      <option value="Monitoramento">Monitoramento</option>
                      <option value="Ronda">Ronda</option>
                      <option value="Técnica">Técnica</option>
                      <option value="TI">TI</option>
                      <option value="Portaria Instalação Nova">Portaria Instalação Nova</option>
                    </select>
                  </div>
                </div>
              )}



              {activeTab === 'motivos' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Motivo</label>
                  <select 
                    value={tipo} onChange={e => setTipo(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
                  >
                    <option value="extra">Extra Operacional</option>
                    <option value="uber">Corrida Uber</option>
                    <option value="prestador">Serviço Prestador</option>
                  </select>
                </div>
              )}

              {activeTab === 'precos' && (
                <div className="space-y-6">
                  {/* Seção Custo (O que paga) */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-4">
                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                       <DollarSign size={16} />
                       <span className="text-xs font-bold uppercase tracking-wider">Custos (Pagamento)</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase">Por Hora</label>
                        <input 
                          type="number" step="0.01" required
                          value={valorHora} onChange={e => setValorHora(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-black outline-none"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-600 uppercase tracking-tighter">Até 6h (Fixo)</label>
                        <input 
                          type="number" step="0.01"
                          value={valor6h} onChange={e => setValor6h(e.target.value)}
                          className="w-full p-2 border border-blue-200 bg-blue-50 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-800 uppercase tracking-tighter">Até 12h (Fixo)</label>
                        <input 
                          type="number" step="0.01"
                          value={valor12h} onChange={e => setValor12h(e.target.value)}
                          className="w-full p-2 border border-blue-200 bg-blue-50 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Seção Venda (O que cobra) - Apenas Admin/Financeiro */}
                  {canManageSales && (
                    <div className="p-4 bg-green-50 rounded-xl border border-green-100 space-y-4 shadow-inner">
                      <div className="flex items-center gap-2 text-green-600 mb-2">
                         <TrendingUp size={16} />
                         <span className="text-xs font-bold uppercase tracking-wider">Venda (Cobrança ao Cliente)</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-green-700 uppercase">Por Hora</label>
                          <input 
                            type="number" step="0.01" required
                            value={valorVendaHora} onChange={e => setValorVendaHora(e.target.value)}
                            className="w-full p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-600 outline-none"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-green-700 uppercase tracking-tighter">Até 6h (Fixo)</label>
                          <input 
                            type="number" step="0.01"
                            value={valorVenda6h} onChange={e => setValorVenda6h(e.target.value)}
                            className="w-full p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-600 outline-none"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-green-700 uppercase tracking-tighter">Até 12h (Fixo)</label>
                          <input 
                            type="number" step="0.01"
                            value={valorVenda12h} onChange={e => setValorVenda12h(e.target.value)}
                            className="w-full p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-600 outline-none"
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-[10px] text-gray-400 italic">
                    * O cálculo automático no lançamento usará os valores fixos de 6h/12h conforme o tempo trabalhado.
                  </p>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 p-3 rounded-xl font-bold hover:bg-gray-200 transition-all active:scale-95"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-black text-white p-3 rounded-xl font-bold hover:bg-gray-900 transition-all shadow-xl shadow-black/20 active:scale-95"
                >
                  {editingId ? 'Atualizar Registro' : 'Salvar Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
