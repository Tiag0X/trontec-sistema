// @ts-nocheck
import { useState, useEffect } from 'react'
import { 
  BarChart3, Clock, CheckCircle2, XCircle, 
  DollarSign, ArrowUpRight, TrendingUp, Users, 
  Building2, Calendar, LayoutDashboard, History,
  Wrench
} from 'lucide-react'
import { Link } from 'react-router-dom'

interface StaticMetric {
  count: number
  total: number
}

interface ServicoItem {
  id: string
  data: string
  prestador_nome: string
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
  ultimos_servicos: ServicoItem[]
}

export default function DashboardPrestadores() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMetrics()
  }, [])

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/prestadores/dashboard', {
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
        <p className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Carregando painel de prestadores...</p>
      </div>
    )
  }

  const aprovacaoRate = metrics ? 
    Math.round(((metrics.aprovados.count + metrics.pagos.count) / (metrics.pendentes.count + metrics.aprovados.count + metrics.pagos.count + metrics.reprovados.count || 1)) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-black p-3 rounded-2xl shadow-xl shadow-black/20 text-white">
            <Wrench size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Gestão de Prestadores</h2>
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Visão Geral de Serviços Terceirizados</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link to="/prestadores/novo" className="bg-black text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-black/20 active:scale-95">
            Novo Lançamento
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp size={80} />
          </div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Custo Total Mês</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_mes || 0)}
            </span>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-green-600 uppercase">
            <span className="bg-green-100 px-2 py-0.5 rounded-full">{aprovacaoRate}% Taxa de Aprovação</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-1">Repasse Condomínios</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-blue-900">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_faturavel || 0)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 font-black uppercase tracking-tight italic">Previsão bruta de faturamento</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest block mb-1">Custos Internos</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-orange-900">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(metrics?.total_interno || 0)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 font-black uppercase tracking-tight italic">Despesa líquida operacional</p>
        </div>

        <div className="bg-gray-50/50 p-4 rounded-3xl border border-gray-100 grid grid-cols-2 gap-3">
          <div className="bg-white p-3 rounded-2xl border border-gray-100">
            <span className="text-[9px] font-black text-gray-400 block uppercase tracking-tighter">Pendentes</span>
            <span className="text-lg font-black text-gray-900">{metrics?.pendentes.count}</span>
          </div>
          <div className="bg-white p-3 rounded-2xl border border-gray-100">
            <span className="text-[9px] font-black text-gray-400 block uppercase tracking-tighter">Aprovados</span>
            <span className="text-lg font-black text-gray-900">{metrics?.aprovados.count}</span>
          </div>
          <div className="bg-white p-3 rounded-2xl border border-gray-100">
            <span className="text-[9px] font-black text-gray-400 block uppercase tracking-tighter">Pagos</span>
            <span className="text-lg font-black text-gray-900">{metrics?.pagos.count}</span>
          </div>
          <div className="bg-white p-3 rounded-2xl border border-gray-100">
            <span className="text-[9px] font-black text-gray-400 block uppercase tracking-tighter">Reprovados</span>
            <span className="text-lg font-black text-gray-900">{metrics?.reprovados.count}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Distribuição */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-black text-gray-900 mb-8 uppercase tracking-widest flex items-center gap-2">
            <BarChart3 size={18} className="text-blue-500" />
            Impacto no Caixa
          </h3>
          
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                <span className="text-blue-600">Terceirizado Faturável</span>
                <span className="text-gray-900">{Math.round((metrics?.total_faturavel || 0) / (metrics?.total_mes || 1) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-600 h-full transition-all duration-1000 ease-out" 
                  style={{ width: `${(metrics?.total_faturavel || 0) / (metrics?.total_mes || 1) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                <span className="text-orange-500">Despesa Direta</span>
                <span className="text-gray-900">{Math.round((metrics?.total_interno || 0) / (metrics?.total_mes || 1) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-orange-500 h-full transition-all duration-1000 ease-out" 
                  style={{ width: `${(metrics?.total_interno || 0) / (metrics?.total_mes || 1) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-gray-50/80 rounded-2xl border border-gray-100 border-dashed">
            <p className="text-[11px] font-bold text-gray-500 leading-relaxed uppercase tracking-tight">
              Análise baseada nos serviços que já foram aprovados ou pagos este mês. Itens faturáveis são aqueles que serão cobrados integralmente ou parcialmente dos condomínios.
            </p>
          </div>
        </div>

        {/* Recentes */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <History size={18} className="text-blue-500" />
              Atividades Recentes
            </h3>
            <Link to="/prestadores/faturamento" className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1 hover:text-blue-800 transition-colors">
              Conferir Tudo <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {metrics?.ultimos_servicos.length === 0 ? (
              <div className="p-12 text-center text-gray-300 font-black uppercase text-xs tracking-widest border-2 border-dashed border-gray-50 rounded-3xl">
                Sem registros recentes
              </div>
            ) : (
              metrics?.ultimos_servicos.map((servico) => (
                <div key={servico.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl hover:bg-white hover:shadow-lg hover:shadow-black/[0.03] transition-all group border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-white border border-gray-100 shadow-sm group-hover:scale-110 transition-transform">
                      <Wrench size={18} className="text-gray-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-gray-400 block uppercase tracking-tighter">
                        {new Date(servico.data).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="text-sm font-black text-gray-900 block">{servico.prestador_nome}</span>
                      <span className="text-[10px] text-gray-500 font-bold uppercase">{servico.condominio_nome}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-gray-900 block">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(servico.valor)}
                    </span>
                    <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-full mt-1 ${
                      servico.status === 'Pendente' ? 'bg-amber-100 text-amber-600' :
                      servico.status === 'Aprovado' ? 'bg-blue-100 text-blue-600' :
                      servico.status === 'Pago' ? 'bg-green-100 text-green-600' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {servico.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
