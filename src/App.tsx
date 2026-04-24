import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "./components/Layout.tsx";
import LoginPage from "./features/auth/LoginPage.tsx";
import { ProtectedRoute } from "./components/ProtectedRoute.tsx";

// Comercial Components
import LeadsPage from "./features/comercial/leads/LeadsPage.tsx";
import ClientsPage from "./features/comercial/clients/ClientsPage.tsx";
import ProposalsPage from "./features/comercial/proposals/ProposalsPage.tsx";
import ProposalEditorPage from "./features/comercial/proposals/ProposalEditorPage.tsx";
import ContractsPage from "./features/comercial/contracts/ContractsPage.tsx";
import { ContractGenerationModal } from "./components/ContractGenerationModal.tsx";
import { PricingManager } from "./components/PricingManager.tsx";
import SettingsPage from "./features/admin/settings/SettingsPage.tsx";

// Public Routes (Proposals & Contracts)
import { ProposalView } from "./components/ProposalView.tsx";
import { ContractPrintView } from "./components/ContractPrintView.tsx";
import { PublicView } from "./features/comercial/PublicView.tsx";

// Uber Components
import DashboardPage from "./features/uber/dashboard/DashboardPage.tsx";
import DevicesPage from "./features/uber/devices/DevicesPage.tsx";
import RidesPage from "./features/uber/rides/RidesPage.tsx";
import ListRidesPage from "./features/uber/rides/ListRidesPage.tsx";
import AdjustmentsPage from "./features/uber/adjustments/AdjustmentsPage.tsx";
import StatementsPage from "./features/uber/statements/StatementsPage.tsx";
import ReconciliationPage from "./features/uber/reconciliation/ReconciliationPage.tsx";

// Extras Components
import DashboardExtrasPage from "./features/extras/dashboard/DashboardExtrasPage.tsx";
import LancamentoExtraPage from "./features/extras/entries/LancamentoExtraPage.tsx";
import AprovacaoExtraPage from "./features/extras/approvals/AprovacaoExtraPage.tsx";
import PagamentoExtrasPage from "./features/extras/payments/PagamentoExtrasPage.tsx";
import FaturamentoExtrasPage from "./features/extras/billing/FaturamentoExtrasPage.tsx";

// Prestadores Components
import DashboardPrestadores from "./features/prestadores/DashboardPrestadores.tsx";
import LancamentoServico from "./features/prestadores/LancamentoServico.tsx";
import ListaPrestadores from "./features/prestadores/ListaPrestadores.tsx";
import AprovacaoServicos from "./features/prestadores/AprovacaoServicos.tsx";
import PagamentoPrestadores from "./features/prestadores/PagamentoPrestadores.tsx";
import FaturamentoPrestadores from "./features/prestadores/FaturamentoPrestadores.tsx";

// Admin Components
import CadastrosBasePage from "./features/admin/CadastrosBasePage.tsx";
import UsuariosPage from "./features/admin/users/UsuariosPage.tsx";
import { Toaster } from "sonner";

const Placeholder = ({ name }: { name: string }) => <div className="p-4"><h1 className="text-2xl font-bold">{name}</h1><p>Módulo em desenvolvimento.</p></div>;

const MainLayout = () => {
  const location = useLocation();
  const hasDocId = new URLSearchParams(location.search).has('id');
  
  if (hasDocId && location.pathname === '/') {
    return <PublicView />;
  }
  
  return (
    <ProtectedRoute>
      <Layout />
    </ProtectedRoute>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Public Route for viewing published proposals */}
        <Route path="/public-view" element={<PublicView />} />

        {/* Editor de Propostas (autenticado) */}
        <Route path="/proposal-view" element={<ProtectedRoute><ProposalEditorPage /></ProtectedRoute>} />

        {/* Rotas autenticadas com layout */}
        <Route element={<MainLayout />}>
          {/* Módulo Comercial */}
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/proposals" element={<ProposalsPage />} />
          <Route path="/contracts" element={<ContractsPage />} />
          <Route path="/pricing" element={<PricingManager />} />
          <Route path="/settings" element={<ProtectedRoute requiredRole={['admin']}><SettingsPage /></ProtectedRoute>} />

          {/* Módulo Uber */}
          <Route path="/" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><DashboardPage /></ProtectedRoute>} />
          <Route path="/aparelhos" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><DevicesPage /></ProtectedRoute>} />
          <Route path="/corridas" element={<RidesPage tipo="corrida" />} />
          <Route path="/creditos" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><RidesPage tipo="credito" /></ProtectedRoute>} />
          <Route path="/listar-corridas" element={<ListRidesPage />} />
          <Route path="/ajustes" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><AdjustmentsPage /></ProtectedRoute>} />
          <Route path="/extratos" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><StatementsPage /></ProtectedRoute>} />
          <Route path="/conferencia" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><ReconciliationPage /></ProtectedRoute>} />

          {/* Módulo Extras */}
          <Route path="/extras/dashboard" element={<ProtectedRoute requiredRole={['admin', 'financeiro', 'aprovador']}><DashboardExtrasPage /></ProtectedRoute>} />
          <Route path="/extras/novo" element={<LancamentoExtraPage />} />
          <Route path="/extras/aprovacao" element={<ProtectedRoute requiredRole={['admin', 'financeiro', 'aprovador']}><AprovacaoExtraPage /></ProtectedRoute>} />
          <Route path="/extras/pagamento" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><PagamentoExtrasPage /></ProtectedRoute>} />
          <Route path="/extras/faturamento" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><FaturamentoExtrasPage /></ProtectedRoute>} />

          {/* Módulo Prestadores */}
          <Route path="/prestadores/dashboard" element={<ProtectedRoute requiredRole={['admin', 'financeiro', 'aprovador']}><DashboardPrestadores /></ProtectedRoute>} />
          <Route path="/prestadores/cadastro" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><ListaPrestadores /></ProtectedRoute>} />
          <Route path="/prestadores/novo" element={<LancamentoServico />} />
          <Route path="/prestadores/aprovacao" element={<ProtectedRoute requiredRole={['admin', 'financeiro', 'aprovador']}><AprovacaoServicos /></ProtectedRoute>} />
          <Route path="/prestadores/pagamento" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><PagamentoPrestadores /></ProtectedRoute>} />
          <Route path="/prestadores/faturamento" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><FaturamentoPrestadores /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/extras/cadastros" element={<ProtectedRoute requiredRole={['admin', 'financeiro']}><CadastrosBasePage /></ProtectedRoute>} />
          <Route path="/usuarios" element={<ProtectedRoute requiredRole={['admin']}><UsuariosPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
