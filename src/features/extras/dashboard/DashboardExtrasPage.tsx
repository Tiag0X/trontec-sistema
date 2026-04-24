// @ts-nocheck
import { useState, useEffect } from 'react'
import { 
  BarChart3, Clock, CheckCircle2, XCircle, 
  DollarSign, ArrowUpRight, TrendingUp, Users, 
  Building2, Calendar, LayoutDashboard, History
} from 'lucide-react'
import { Link } from 'react-router-dom'

interface StaticMetric {
  count: number
  total: number
}

interface ExtraItem {
  id: string
  data: string
  colaborador_nome: string
  condominio_nome: string
  valor: number
  status: string
  cobrar_condominio: boolean
}

interface Metrics {
  pendentes: StaticMetric
  aprovados: StaticMetric
  pagos: StaticMetric
  reprovados: StaticMetric
  total_mes: number
  total_faturavel: number
  total_interno: number
  ultimos_extras: ExtraItem[]
}

export default function DashboardExtras() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMetrics()
  }, [])

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/extras/dashboard', {
        headers: { 'Authorization': `Bearer ${JSON.parse(localStorage.getItem('trontec-auth-storage') || '{}')?.state?.token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
      }
    } catch (error) {
      console.error('Erro ao buscar métricas:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Carregando painel financeiro...</p>
      </div>
    )
  }

  const aprovacaoRate = metrics ? 
    Math.round(((metrics.aprovados.count + metrics.pagos.count) / (metrics.pendentes.count + metrics.aprovados.count + metrics.pagos.count + metrics.reprovados.count || 1)) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-black p-2 rounded-lg">
            <LayoutDashboard className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Módulo Extras</h2>
            <p className="text-gray-500 text-sm italic">Status financeiro consolidado do mês</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link to="/extras/novo" className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gray-800 transition-all">
            Novo Lançamento
          </Link>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total do Mês */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp size={80} />
          </div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-2">Custo Operacional</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-black">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_mes || 0)}
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold text-green-600">
            <span className="bg-green-100 px-2 py-0.5 rounded-full">{aprovacaoRate}% Aprovação</span>
          </div>
        </div>

        {/* Faturamento (Faturável) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <span className="text-xs font-bold text-blue-500 uppercase tracking-widest block mb-1">Repasse ao Cliente</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-blue-900 font-mono">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_faturavel || 0)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 font-medium uppercase">Previsão de cobrança condensada</p>
        </div>

        {/* Custo Interno */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <span className="text-xs font-bold text-orange-500 uppercase tracking-widest block mb-1">Custo Direto (Empresa)</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-orange-900 font-mono">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_interno || 0)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 font-medium uppercase">Impacto direto no caixa</p>
        </div>

        {/* Status Detalhado */}
        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 grid grid-cols-2 gap-2">
          <div className="bg-white p-3 rounded-xl border border-gray-100">
            <span className="text-[10px] font-bold text-gray-400 block uppercase">Pendentes</span>
            <span className="text-lg font-black text-gray-800">{metrics?.pendentes.count}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-gray-100">
            <span className="text-[10px] font-bold text-gray-400 block uppercase">Aprovados</span>
            <span className="text-lg font-black text-gray-800">{metrics?.aprovados.count}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-gray-100">
            <span className="text-[10px] font-bold text-gray-400 block uppercase">Pagos</span>
            <span className="text-lg font-black text-gray-800">{metrics?.pagos.count}</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-gray-100">
            <span className="text-[10px] font-bold text-gray-400 block uppercase">Reprovados</span>
            <span className="text-lg font-black text-gray-800">{metrics?.reprovados.count}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Distribuição de Custos (Visual) */}
        <div className="lg:col-span-1 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-black" />
            Balanço Mensal
          </h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-blue-600 uppercase">Faturamento (Cliente)</span>
                <span className="text-gray-900">{Math.round((metrics?.total_faturavel || 0) / (metrics?.total_mes || 1) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-600 h-full transition-all duration-1000" 
                  style={{ width: `${(metrics?.total_faturavel || 0) / (metrics?.total_mes || 1) * 100}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-orange-500 uppercase">Custo Empresa</span>
                <span className="text-gray-900">{Math.round((metrics?.total_interno || 0) / (metrics?.total_mes || 1) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                <div 
                  className="bg-orange-500 h-full transition-all duration-1000" 
                  style={{ width: `${(metrics?.total_interno || 0) / (metrics?.total_mes || 1) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-gray-50 rounded-2xl border border-gray-100">
            <p className="text-xs text-gray-500 leading-relaxed">
              O balanço mostra o percentual de custos que estão sendo recuperados via faturamento aos condomínios versus o que permanece como despesa direta da operação.
            </p>
          </div>
        </div>

        {/* Últimos Lançamentos */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <History size={20} className="text-black" />
              Recentes
            </h3>
            <Link to="/extras/conferencia" className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline">
              Ver todos <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {metrics?.ultimos_extras.map((extra) => (
              <div key={extra.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all group">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl border border-gray-200 bg-white`}>
                    <Building2 size={18} className="text-gray-400" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 block uppercase tracking-tighter">
                      {new Date(extra.data).toLocaleDateString('pt-BR')}
                    </span>
                    <span className="text-sm font-bold text-gray-800">{extra.colaborador_nome}</span>
                    <span className="text-xs text-gray-500 block">{extra.condominio_nome}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-gray-900 block">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(extra.valor)}
                  </span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    extra.status === 'Pendente' ? 'bg-amber-100 text-amber-700' :
                    extra.status === 'Aprovado' ? 'bg-blue-100 text-blue-700' :
                    extra.status === 'Pago' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {extra.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
