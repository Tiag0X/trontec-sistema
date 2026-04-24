// @ts-nocheck
import { useState, useEffect } from 'react'
import { Plus, Search, User, Trash2, X, Edit3, RotateCcw, AlertCircle, Building2, CreditCard, Banknote } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export default function ListaPrestadores() {
  const { user } = useAuthStore()
  const canManage = user?.papel === 'admin' || user?.papel === 'financeiro'

  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  
  // Fields for Prestador
  const [form, setForm] = useState({
    nome_razao_social: '',
    nome_fantasia: '',
    tipo_pessoa: 'PJ',
    cpf_cnpj: '',
    telefone: '',
    email: '',
    tipo_servico_principal: '',
    chave_pix: '',
    banco: '',
    agencia: '',
    conta: '',
    favorecido: '',
    observacao: ''
  })

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/prestadores/cadastro', {
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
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
    try {
      const url = editingId 
        ? `/api/prestadores/cadastro/${editingId}`
        : `/api/prestadores/cadastro`
      
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}`
        },
        body: JSON.stringify(form)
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
    setForm({
      nome_razao_social: item.nome_razao_social || '',
      nome_fantasia: item.nome_fantasia || '',
      tipo_pessoa: item.tipo_pessoa || 'PJ',
      cpf_cnpj: item.cpf_cnpj || '',
      telefone: item.telefone || '',
      email: item.email || '',
      tipo_servico_principal: item.tipo_servico_principal || '',
      chave_pix: item.chave_pix || '',
      banco: item.banco || '',
      agencia: item.agencia || '',
      conta: item.conta || '',
      favorecido: item.favorecido || '',
      observacao: item.observacao || ''
    })
    setShowModal(true)
  }

  const resetForm = () => {
    setEditingId(null)
    setForm({
      nome_razao_social: '',
      nome_fantasia: '',
      tipo_pessoa: 'PJ',
      cpf_cnpj: '',
      telefone: '',
      email: '',
      tipo_servico_principal: '',
      chave_pix: '',
      banco: '',
      agencia: '',
      conta: '',
      favorecido: '',
      observacao: ''
    })
  }

  const filteredItems = items.filter(item => 
    item.nome_razao_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cpf_cnpj.includes(searchTerm)
  )

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-black rounded-xl shadow-lg shadow-black/20">
            <Building2 className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Cadastro de Prestadores</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Gestão de Terceiros e Serviços</p>
          </div>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-sm uppercase tracking-wider"
        >
          <Plus size={18} /> Novo Prestador
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Buscar por nome ou CPF/CNPJ..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Listagem */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Prestador</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Documento</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Serviço Principal</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Pix / Banco</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-gray-400 font-bold">Carregando prestadores...</td></tr>
              ) : filteredItems.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-gray-400 font-bold">Nenhum prestador encontrado.</td></tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900">{item.nome_razao_social}</span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase">{item.nome_fantasia || item.tipo_pessoa}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-bold text-gray-600">{item.cpf_cnpj}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px] font-black uppercase">
                        {item.tipo_servico_principal || 'Geral'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        {item.chave_pix && (
                           <div className="flex items-center gap-1.5 text-xs text-blue-600 font-bold">
                             <CreditCard size={12} />
                             <span>Pix: {item.chave_pix}</span>
                           </div>
                        )}
                        {item.banco && (
                           <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold">
                             <Banknote size={12} />
                             <span>{item.banco} AG: {item.agencia} CC: {item.conta}</span>
                           </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                          title="Editar"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                          title="Arquivar"
                        >
                          <Trash2 size={18} />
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 my-8">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-xl font-black text-gray-900">
                  {editingId ? 'Editar' : 'Novo'} Prestador
                </h3>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Informações Cadastrais e Bancárias</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-red-500 hover:text-white text-gray-500 rounded-full transition-all">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dados Básicos */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">Dados Principais</h4>
                  
                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Razão Social / Nome</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                      value={form.nome_razao_social}
                      onChange={e => setForm({...form, nome_razao_social: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Nome Fantasia</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                      value={form.nome_fantasia}
                      onChange={e => setForm({...form, nome_fantasia: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Tipo</label>
                      <select 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                        value={form.tipo_pessoa}
                        onChange={e => setForm({...form, tipo_pessoa: e.target.value})}
                      >
                        <option value="PJ">Pessoa Jurídica</option>
                        <option value="PF">Pessoa Física</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">CPF / CNPJ</label>
                      <input 
                        type="text" required
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                        value={form.cpf_cnpj}
                        onChange={e => setForm({...form, cpf_cnpj: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* Dados de Contato e Financeiro */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">Financeiro & Contato</h4>
                  
                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Chave PIX</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2.5 bg-blue-50 border border-blue-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold text-blue-700"
                      value={form.chave_pix}
                      onChange={e => setForm({...form, chave_pix: e.target.value})}
                      placeholder="E-mail, CPF, Celular ou Aleatória"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Banco</label>
                      <input 
                        type="text"
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                        value={form.banco}
                        onChange={e => setForm({...form, banco: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Agência</label>
                      <input 
                        type="text"
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                        value={form.agencia}
                        onChange={e => setForm({...form, agencia: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">Conta com Dígito</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none transition-all text-sm font-bold"
                      value={form.conta}
                      onChange={e => setForm({...form, conta: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 p-4 rounded-2xl font-black hover:bg-gray-200 transition-all active:scale-95 text-xs uppercase tracking-widest"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-black text-white p-4 rounded-2xl font-black hover:bg-gray-900 transition-all shadow-xl shadow-black/20 active:scale-95 text-xs uppercase tracking-widest"
                >
                  {editingId ? 'Atualizar Prestador' : 'Salvar Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
