// @ts-nocheck
import { useState, useEffect } from 'react'
import { FileText, Calendar, User, Filter, Download, Building2, Wrench, TrendingUp } from 'lucide-react'

interface Servico {
  id: string
  data: string
  prestador_nome: string
  condominio_nome: string
  motivo_nome: string
  valor: number
  valor_faturamento: number
  status: string
  cobrar_condominio: boolean
  tipo_servico: string
}

export default function FaturamentoPrestadores() {
  const [servicos, setServicos] = useState<Servico[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroMes, setFiltroMes] = useState(new Date().toISOString().slice(0, 7))

  useEffect(() => {
    fetchFaturaveis()
  }, [filtroMes])

  const fetchFaturaveis = async () => {
    try {
      setLoading(true)
      const headers = { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      
      const inicio = `${filtroMes}-01`
      const fim = `${filtroMes}-31`
      
      const response = await fetch(`/api/prestadores/servicos?inicio=${inicio}&fim=${fim}`, { headers })
      const data = await response.json()
      setServicos(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erro ao buscar serviços faturáveis:', error)
    } finally {
      setLoading(false)
    }
  }

  // Agrupar por faturabilidade e condomínio
  const resumo = servicos.reduce((acc, curr) => {
    const statusValido = curr.status === 'Aprovado' || curr.status === 'Pago'
    const vf = Number(curr.valor_faturamento) || Number(curr.valor) || 0

    if (curr.cobrar_condominio) {
      if (statusValido) {
        acc.totalFaturavel += vf
        if (!acc.porCondominio[curr.condominio_nome]) {
          acc.porCondominio[curr.condominio_nome] = { total: 0, items: 0 }
        }
        acc.porCondominio[curr.condominio_nome].total += vf
        acc.porCondominio[curr.condominio_nome].items += 1
      }
    } else {
      if (statusValido) {
        acc.totalEmpresa += Number(curr.valor) || 0
      }
    }
    return acc
  }, { totalFaturavel: 0, totalEmpresa: 0, porCondominio: {} as Record<string, { total: number, items: number }> })

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-600/20 text-white">
            <FileText size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Faturamento de Prestadores</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Gestão de Repasses e Cobranças de Terceiros</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-sm transition-all focus-within:ring-2 focus-within:ring-blue-500">
            <Filter size={16} className="text-gray-400" />
            <input 
              type="month" 
              value={filtroMes}
              onChange={e => setFiltroMes(e.target.value)}
              className="outline-none text-xs font-black uppercase tracking-widest bg-transparent cursor-pointer"
            />
          </div>
          <button className="bg-black text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-black/10 active:scale-95">
            <Download size={16} /> Exportar Relatório
          </button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-black p-8 rounded-3xl shadow-2xl shadow-black/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp size={60} className="text-blue-400" />
          </div>
          <span className="text-[10px] font-black text-blue-300 uppercase tracking-widest block mb-1">Repasse ao Cliente</span>
          <span className="text-3xl font-black text-white block">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resumo.totalFaturavel)}
          </span>
          <p className="text-[9px] text-gray-400 mt-2 font-black uppercase tracking-tight italic">* Serviços Aprovados/Pagos</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 transition-all hover:border-orange-100">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Custo Direto (Líquido)</span>
          <span className="text-3xl font-black text-gray-900 block">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resumo.totalEmpresa)}
          </span>
          <p className="text-[9px] text-orange-500 mt-2 font-black uppercase tracking-tight italic">Impacto imediato no fluxo</p>
        </div>
        
        <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-8 overflow-x-auto scrollbar-hide">
          {Object.entries(resumo.porCondominio).length === 0 ? (
            <div className="w-full text-center py-4">
                <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest italic">Aguardando dados de faturamento por local</p>
            </div>
          ) : (
            Object.entries(resumo.porCondominio).map(([nome, dados]) => (
              <div key={nome} className="flex-shrink-0 animate-in slide-in-from-right-4 duration-500">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">{nome}</span>
                <span className="text-xl font-black text-blue-600">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dados.total)}
                </span>
                <span className="text-[9px] text-gray-400 block font-black uppercase mt-1">{dados.items} chamados</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Serviço</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Localização</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Prestador</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Faturado?</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Custo Base</th>
                <th className="p-5 text-[10px] font-black text-blue-600 uppercase tracking-widest text-right bg-blue-50/30">Venda Cliente</th>
                <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                 <tr>
                    <td colSpan={7} className="p-20 text-center">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-10 h-10 border-4 border-gray-100 border-t-black rounded-full animate-spin"></div>
                            <span className="text-xs font-black text-gray-300 uppercase tracking-[0.3em] animate-pulse">Consolidando dados...</span>
                        </div>
                    </td>
                 </tr>
              ) : servicos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-20 text-center text-gray-300 font-black uppercase text-xs tracking-widest border-2 border-dashed border-gray-50 rounded-b-3xl">
                    Nenhum serviço faturável encontrado para este período
                  </td>
                </tr>
              ) : (
                servicos.map(servico => {
                  const statusValido = servico.status === 'Aprovado' || servico.status === 'Pago';
                  const vf = Number(servico.valor_faturamento) || Number(servico.valor) || 0;
                  
                  return (
                    <tr key={servico.id} className={`hover:bg-gray-50/50 transition-colors group ${!statusValido ? 'opacity-30' : ''}`}>
                      <td className="p-5">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-black text-gray-400 uppercase">{new Date(servico.data).toLocaleDateString('pt-BR')}</span>
                          <span className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{servico.tipo_servico}</span>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2 font-black text-gray-600 text-[11px] uppercase tracking-tight">
                          <Building2 size={14} className="text-blue-400" />
                          {servico.condominio_nome}
                        </div>
                      </td>
                      <td className="p-5">
                       <div className="flex items-center gap-2 text-xs font-black text-gray-800">
                           <Wrench size={12} className="text-gray-400" />
                           {servico.prestador_nome}
                       </div>
                      </td>
                      <td className="p-5 text-center">
                        {servico.cobrar_condominio ? (
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg shadow-sm ${statusValido ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-400'}`}>Sim</span>
                        ) : (
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-gray-100 text-gray-400 rounded-lg">Não</span>
                        )}
                      </td>
                      <td className="p-5 text-right">
                        <span className="text-sm font-bold text-gray-400">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(servico.valor)}
                        </span>
                      </td>
                      <td className="p-5 text-right bg-blue-50/30">
                        <span className={`text-lg font-black ${statusValido ? 'text-blue-900 font-mono' : 'text-gray-300'}`}>
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(vf)}
                        </span>
                        {!servico.valor_faturamento && statusValido && (
                          <p className="text-[8px] text-amber-500 font-black uppercase tracking-tighter mt-0.5">Custo Base</p>
                        )}
                      </td>
                      <td className="p-5 text-center">
                        <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${
                          servico.status === 'Pendente' ? 'bg-amber-100 text-amber-600 border-amber-200' :
                          servico.status === 'Aprovado' ? 'bg-blue-100 text-blue-600 border-blue-200' :
                          servico.status === 'Pago' ? 'bg-green-100 text-green-600 border-green-200' :
                          'bg-red-100 text-red-600 border-red-200'
                        }`}>
                          {servico.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
