import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { 
  Home, Smartphone, DollarSign, Car, FileText, CheckSquare, 
  Users, LogOut, Map, Settings2, PlusCircle, ClipboardCheck, 
  BarChart3, Database, Shield, ChevronRight, Menu, X,
  Briefcase, UserCheck, Receipt, Tag, Building2, FileSignature
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useState } from 'react'
import clsx from 'clsx'

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [comercialOpen, setComercialOpen] = useState(false)
  const [uberOpen, setUberOpen] = useState(false)
  const [extrasOpen, setExtrasOpen] = useState(false)
  const [prestadoresOpen, setPrestadoresOpen] = useState(false)
  const [sistemaOpen, setSistemaOpen] = useState(false)

  // Support both legacy (papel) and new (role) field names
  const userRole = (user as any)?.role || (user as any)?.papel || ''

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path
  const hasRole = (...roles: string[]) => roles.includes(userRole) || userRole === 'admin'

  const NavLink = ({ to, icon: Icon, children, className }: { to: string, icon: any, children: React.ReactNode, className?: string }) => (
    <Link 
      to={to} 
      className={clsx(
        "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative",
        isActive(to) 
          ? "bg-white/10 text-white font-bold shadow-lg shadow-black/20" 
          : "text-gray-400 hover:text-white hover:bg-white/5",
        className
      )}
    >
      <Icon size={18} className={clsx(isActive(to) ? "text-blue-400" : "text-gray-500 group-hover:text-gray-300")} />
      {sidebarOpen && <span className="flex-1 text-sm">{children}</span>}
      {isActive(to) && (
        <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full" />
      )}
      {sidebarOpen && <ChevronRight size={14} className={clsx("opacity-0 group-hover:opacity-100 transition-opacity", isActive(to) && "hidden")} />}
    </Link>
  )

  const SectionHeader = ({ title, isOpen, onToggle, color = 'text-gray-600' }: { title: string, isOpen: boolean, onToggle: () => void, color?: string }) => (
    sidebarOpen ? (
      <button 
        onClick={onToggle}
        className={clsx("w-full flex items-center justify-between px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] hover:text-gray-400 transition-colors group focus:outline-none", color)}
      >
        <span>{title}</span>
        <ChevronRight 
          size={12} 
          className={clsx(
            "text-gray-700 group-hover:text-gray-500 transition-transform duration-300",
            isOpen && "rotate-90"
          )} 
        />
      </button>
    ) : null
  )

  const CollapsibleSection = ({ isOpen, children }: { isOpen: boolean, children: React.ReactNode }) => (
    <div className={clsx(
      "grid transition-all duration-300 ease-in-out",
      (isOpen || !sidebarOpen) ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
    )}>
      <div className="overflow-hidden space-y-1">
        {children}
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-[#f8f9fa]">
      {/* Sidebar */}
      <aside className={clsx(
        "bg-[#0a0a0a] text-white flex flex-col transition-all duration-300 relative z-20 shadow-2xl",
        sidebarOpen ? "w-64" : "w-20"
      )}>
        {/* Logo Area */}
        <div className="p-6 mb-4">
          <div className="flex items-center gap-3">
            <div className="min-w-[40px] h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-white/5 font-black text-black">
              T
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden whitespace-nowrap">
                <p className="text-lg font-black tracking-tight leading-none">Trontec</p>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-blue-500 mt-1">Sistema Unificado</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">

          {/* ═══════ MÓDULO COMERCIAL ═══════ */}
          <SectionHeader 
            title="CRM Comercial" 
            isOpen={comercialOpen} 
            onToggle={() => setComercialOpen(!comercialOpen)}
            color="text-emerald-600"
          />
          
          <CollapsibleSection isOpen={comercialOpen}>
            <NavLink to="/leads" icon={UserCheck}>Leads</NavLink>
            <NavLink to="/clients" icon={Building2}>Clientes</NavLink>
            <NavLink to="/proposals" icon={FileSignature}>Propostas</NavLink>
            <NavLink to="/contracts" icon={FileText}>Contratos</NavLink>
            {hasRole('admin', 'financeiro') && (
              <NavLink to="/pricing" icon={Tag}>Precificação</NavLink>
            )}
          </CollapsibleSection>

          {/* ═══════ MÓDULO UBER ═══════ */}
          <div className="my-2 border-t border-white/5" />
          <SectionHeader 
            title="Gestão de Uber" 
            isOpen={uberOpen} 
            onToggle={() => setUberOpen(!uberOpen)} 
          />
          
          <CollapsibleSection isOpen={uberOpen}>
            {hasRole('admin', 'financeiro') && (
              <NavLink to="/" icon={BarChart3}>Dashboard</NavLink>
            )}
            
            {hasRole('admin', 'financeiro') && (
              <NavLink to="/aparelhos" icon={Smartphone}>Aparelhos</NavLink>
            )}
            
            {hasRole('admin', 'financeiro') && (
              <NavLink to="/creditos" icon={DollarSign}>Créditos</NavLink>
            )}
            
            <NavLink to="/corridas" icon={Car}>Nova Corrida</NavLink>
            <NavLink to="/listar-corridas" icon={Map}>Histórico</NavLink>
            
            {hasRole('admin', 'financeiro') && (
              <div className="py-1 space-y-1">
                <NavLink to="/extratos" icon={FileText}>Extratos</NavLink>
                <NavLink to="/conferencia" icon={CheckSquare}>Conferência</NavLink>
                <NavLink to="/ajustes" icon={Settings2}>Ajustes</NavLink>
              </div>
            )}
          </CollapsibleSection>

          {/* ═══════ MÓDULO EXTRAS ═══════ */}
          <div className="my-2 border-t border-white/5" />
          <SectionHeader 
            title="Gestão de Extras" 
            isOpen={extrasOpen} 
            onToggle={() => setExtrasOpen(!extrasOpen)} 
          />

          <CollapsibleSection isOpen={extrasOpen}>
            {hasRole('admin', 'financeiro', 'aprovador') && (
              <NavLink to="/extras/dashboard" icon={Home}>Visão Geral</NavLink>
            )}
            
            <NavLink to="/extras/novo" icon={PlusCircle}>Lançar Extra</NavLink>
            
            {hasRole('admin', 'financeiro', 'aprovador') && (
              <NavLink to="/extras/aprovacao" icon={ClipboardCheck}>Aprovações</NavLink>
            )}

            {hasRole('admin', 'financeiro') && (
              <>
                <NavLink to="/extras/pagamento" icon={DollarSign}>Pagamentos</NavLink>
                <NavLink to="/extras/faturamento" icon={FileText}>Faturamento</NavLink>
              </>
            )}
          </CollapsibleSection>

          {/* ═══════ MÓDULO PRESTADORES ═══════ */}
          <div className="my-2 border-t border-white/5" />
          <SectionHeader 
            title="Gestão de Prestadores" 
            isOpen={prestadoresOpen} 
            onToggle={() => setPrestadoresOpen(!prestadoresOpen)} 
          />

          <CollapsibleSection isOpen={prestadoresOpen}>
            {hasRole('admin', 'financeiro', 'aprovador') && (
              <NavLink to="/prestadores/dashboard" icon={Home}>Visão Geral</NavLink>
            )}
            
            <NavLink to="/prestadores/novo" icon={PlusCircle}>Lançar Serviço</NavLink>
            
            {hasRole('admin', 'financeiro', 'aprovador') && (
              <NavLink to="/prestadores/aprovacao" icon={ClipboardCheck}>Aprovações</NavLink>
            )}

            {hasRole('admin', 'financeiro') && (
              <>
                <NavLink to="/prestadores/pagamento" icon={DollarSign}>Pagamentos</NavLink>
                <NavLink to="/prestadores/faturamento" icon={FileText}>Faturamento</NavLink>
                <NavLink to="/prestadores/cadastro" icon={Users}>Prestadores</NavLink>
              </>
            )}
          </CollapsibleSection>

          {/* ═══════ ADMINISTRAÇÃO ═══════ */}
          {hasRole('admin', 'financeiro') && (
            <>
              <div className="my-2 border-t border-white/5" />
              <SectionHeader 
                title="Sistema" 
                isOpen={sistemaOpen} 
                onToggle={() => setSistemaOpen(!sistemaOpen)} 
              />
              <CollapsibleSection isOpen={sistemaOpen}>
                <NavLink to="/extras/cadastros" icon={Database}>Cadastros</NavLink>
                {hasRole('admin') && (
                  <>
                    <NavLink to="/settings" icon={Settings2}>Configurações</NavLink>
                    <NavLink to="/usuarios" icon={Users}>Usuários</NavLink>
                  </>
                )}
              </CollapsibleSection>
            </>
          )}
        </nav>

        {/* User Activity & Logout */}
        <div className="p-4 mt-auto border-t border-white/5 bg-white/[0.02]">
          <div className={clsx("flex items-center gap-3 mb-4", !sidebarOpen && "justify-center")}>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs">
              {(user as any)?.nome?.[0] || (user as any)?.name?.[0] || 'U'}
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{(user as any)?.nome || (user as any)?.name}</p>
                <p className="text-[10px] text-gray-500 uppercase font-black">{userRole}</p>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout} 
            className={clsx(
              "flex items-center gap-3 w-full p-2.5 rounded-xl transition-all font-bold text-xs uppercase tracking-widest",
              "text-red-400 hover:bg-red-500/10 hover:text-red-300"
            )}
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 relative z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-black transition-colors">
              {sidebarOpen ? <Menu size={20} /> : <X size={20} />}
            </button>
            <h1 className="text-sm font-black text-gray-900 uppercase tracking-[0.1em]">
              Trontec Sistemas
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="h-4 w-px bg-gray-200" />
             <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.1em]">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
