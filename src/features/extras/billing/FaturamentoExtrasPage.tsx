// @ts-nocheck
import { useState, useEffect } from 'react'
import { FileText, Calendar, User, Filter, Download, MapPin } from 'lucide-react'

interface Extra {
  id: string
  data: string
  colaborador_nome: string
  condominio_nome: string
  motivo_nome: string
  valor: number
  valor_faturamento: number
  status: string
  cobrar_condominio: boolean
  solicitante_nome?: string
  pagador_nome?: string
}

export default function FaturamentoExtras() {
  const [extras, setExtras] = useState<Extra[]>([])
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
      
      const response = await fetch(`/api/extras?inicio=${inicio}&fim=${fim}`, { headers })
      const data = await response.json()
      setExtras(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erro ao buscar extras faturáveis:', error)
    } finally {
      setLoading(false)
    }
  }

  // Agrupar por faturabilidade e condomínio
  const resumo = extras.reduce((acc, curr) => {
    // Definimos regra: Apenas extras com status "Aprovado" ou "Pago" entram no faturamento
    const statusValido = curr.status === 'Aprovado' || curr.status === 'Pago'
    
    // Fallback de valor: se valor_faturamento for zero, usa o valor de custo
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
      // Custo interno (sempre conta custo se aprovado/pago)
      if (statusValido) {
        acc.totalEmpresa += Number(curr.valor) || 0
      }
    }
    return acc
  }, { totalFaturavel: 0, totalEmpresa: 0, porCondominio: {} as Record<string, { total: number, items: number }> })

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <FileText className="text-blue-700" size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Faturamento de Extras</h2>
            <p className="text-gray-500">Gestão de cobranças baseada no Valor Cliente (Aprovados/Pagos)</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
            <Filter size={16} className="text-gray-400" />
            <input 
              type="month" 
              value={filtroMes}
              onChange={e => setFiltroMes(e.target.value)}
              className="outline-none text-sm font-semibold"
            />
          </div>
          <button className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gray-800 transition-all shadow-lg active:scale-95">
            <Download size={16} /> Exportar
          </button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-900 p-6 rounded-2xl shadow-xl shadow-blue-900/20 border border-blue-800 transition-transform hover:scale-[1.02]">
          <span className="text-[10px] font-black text-blue-300 uppercase tracking-[0.2em] block mb-2">Total faturar ao cliente</span>
          <span className="text-3xl font-black text-white">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resumo.totalFaturavel)}
          </span>
          <p className="text-[9px] text-blue-400 mt-1 uppercase font-bold">* Apenas itens Aprovados/Pagos</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-transform hover:scale-[1.02]">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-2">Custo operacional (Empresa)</span>
          <span className="text-3xl font-black text-gray-800">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(resumo.totalEmpresa)}
          </span>
          <p className="text-[9px] text-gray-400 mt-1 uppercase font-bold">* Apenas itens Aprovados/Pagos</p>
        </div>
        
        <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6 overflow-x-auto">
          {Object.entries(resumo.porCondominio).length === 0 ? (
            <p className="text-gray-400 text-sm italic">Sem faturamento aprovado por condomínio no período.</p>
          ) : (
            Object.entries(resumo.porCondominio).map(([nome, dados]) => (
              <div key={nome} className="flex-shrink-0 border-r border-gray-100 pr-6 mr-6 last:border-0">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">{nome}</span>
                <span className="text-xl font-black text-blue-700">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dados.total)}
                </span>
                <span className="text-[10px] text-gray-400 block font-bold uppercase">{dados.items} faturáveis</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tabela de Itens */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Data</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Condomínio</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Colaborador</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider">Tipo atividade</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-center">Faturado?</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-right border-l border-gray-50">Custo (Pagto)</th>
                <th className="p-4 text-[10px] font-black text-blue-600 uppercase tracking-wider text-right bg-blue-50/30">Venda (Cliente)</th>
                <th className="p-4 text-[10px] font-black text-gray-400 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-20 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-gray-100 border-t-black rounded-full animate-spin"></div>
                      <span className="text-xs font-bold uppercase tracking-widest animate-pulse">Processando faturamento...</span>
                    </div>
                  </td>
                </tr>
              ) : extras.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-20 text-center text-gray-400 italic">
                    Nenhum extra faturável encontrado para este período.
                  </td>
                </tr>
              ) : (
                extras.map(extra => {
                  const statusValido = extra.status === 'Aprovado' || extra.status === 'Pago';
                  const vf = Number(extra.valor_faturamento) || Number(extra.valor) || 0;
                  
                  return (
                    <tr key={extra.id} className={`hover:bg-gray-50/50 transition-colors group ${!statusValido ? 'opacity-40 grayscale-[0.5]' : ''}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                          <Calendar size={12} className="text-gray-300" />
                          {new Date(extra.data).toLocaleDateString('pt-BR')}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 font-black text-gray-800 text-sm">
                          <MapPin size={12} className="text-blue-400" />
                          {extra.condominio_nome}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-xs font-bold text-gray-600">
                           {extra.colaborador_nome}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 uppercase">
                          {(extra as any).setor || 'N/A'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {extra.cobrar_condominio ? (
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-sm ${statusValido ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-400'}`}>SIM</span>
                        ) : (
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-gray-100 text-gray-400 rounded-md">NÃO</span>
                        )}
                      </td>
                      <td className="p-4 text-right border-l border-gray-50">
                        <span className="text-xs font-bold text-gray-500">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(extra.valor)}
                        </span>
                      </td>
                      <td className="p-4 text-right bg-blue-50/30">
                        <span className={`text-sm font-black ${statusValido ? 'text-blue-900' : 'text-gray-400'}`}>
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(vf)}
                        </span>
                        {!extra.valor_faturamento && statusValido && extra.valor > 0 && (
                          <p className="text-[8px] text-amber-500 font-bold uppercase">Custo Base</p>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-full border ${
                          extra.status === 'Pendente' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                          extra.status === 'Aprovado' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          extra.status === 'Pago' ? 'bg-green-50 text-green-600 border-green-100' :
                          'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {extra.status}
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
