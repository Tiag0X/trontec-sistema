import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProposalEditor } from '../../../components/ProposalEditor';
import { ProposalView } from '../../../components/ProposalView';
import { api } from '../../../services/api';
import { ProposalData, LeadData, CompanyData } from '../../../types';
import { useAuthStore } from '../../../store/authStore';
import { toast } from 'sonner';

const defaultProposal: ProposalData = {
  meta: { companyName: 'TRONTEC AUTOMAÇÃO', clientName: '', pdfFileName: 'proposta-trontec.pdf' },
  nav: { ctaLabel: 'BAIXAR PROPOSTA' },
  hero: { badge: 'Segurança e Eficiência', titlePrefix: 'PROTEJA SEU', titleHighlight: 'CONDOMÍNIO', subtitle: 'Soluções completas em automação e segurança para управляющих companies e condomínios.', primaryCtaLabel: 'SAIBA MAIS', secondaryCtaLabel: 'BAIXAR PROPOSTA' },
  presentation: { title: 'Apresentação Institucional', body: '', stats: [] },
  understanding: { title: 'Entendimento', body: '' },
  solution: { title: 'Nossa Solução', body: '' },
  scope: { title: 'Escopo dos Serviços', subtitle: '', items: [] },
  differentials: { title: 'Diferenciais', body: '', items: [] },
  benefits: { title: 'Benefícios', subtitle: '', items: [] },
  responsibilities: { trontecTitle: 'Responsabilidades Trontec', trontecBody: '', clientTitle: 'Responsabilidades do Cliente', clientBody: '' },
  investment: { title: 'Investimento', timelineTitle: 'Prazo de Implantação', timelineValue: '15 dias', timelineDetails: '', monthlyLabel: 'Valor Mensal', monthlyValue: 'R$ 0,00', setupLabel: 'Investimento Inicial', setupValue: 'R$ 0,00', conditionsTitle: 'Condições de Pagamento', conditionsBody: '' },
  closing: { validityLabel: 'Proposta válida por 30 dias', title: 'Vamos Conversar?', body: '', ctaTitle: 'Entre em Contato', ctaBody: '', ctaUrl: 'https://wa.me/555130610427', ctaLabel: 'Falar com Consultor', contactTitle: 'Contato', contactName: '', contactEmail: '', contactPhone: '', footerDownloadLabel: 'Baixar Proposta em PDF' }
};

export default function ProposalEditorPage() {
  const navigate = useNavigate();
  const { token, logout, user } = useAuthStore();
  const [proposal, setProposal] = useState<ProposalData | null>(null);
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const proposalId = new URLSearchParams(window.location.search).get('id');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsData, companiesData] = await Promise.all([
          api.getLeads(),
          api.getCompanies()
        ]);
        setLeads(leadsData || []);
        setCompanies(companiesData || []);

        if (proposalId) {
          const proposalRes = await api.getProposal(proposalId);
          setProposal(proposalRes);
        } else {
          setProposal(defaultProposal);
        }
      } catch (err) {
        toast.error('Erro ao carregar dados');
        navigate('/proposals');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [proposalId]);

  const handleSave = async () => {
    if (!proposal) return;
    setSaving(true);
    try {
      const result = await api.saveProposal(proposal, proposalId || null);
      toast.success('Proposta salva com sucesso!');
      if (!proposalId) {
        navigate(`/proposal-view?id=${result.id}`, { replace: true });
      }
    } catch (err: any) {
      console.error('Error saving proposal:', err);
      toast.error(err?.message || err?.error || 'Erro ao salvar proposta');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    if (!proposal) return;
    const blob = new Blob([JSON.stringify(proposal, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proposta-${Date.now()}.json`;
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as ProposalData;
      setProposal(data);
      toast.success('Proposta importada com sucesso!');
    } catch {
      toast.error('Erro ao importar proposta');
    }
  };

  const handleRestoreDefault = () => {
    if (confirm('Restaurar padrão? Todas as alterações serão perdidas.')) {
      setProposal(defaultProposal);
    }
  };

  const handleClose = () => {
    navigate('/proposals');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-slate-500 font-bold">Carregando editor...</div>
      </div>
    );
  }

  if (!proposal) return null;

  return (
    <div className="relative min-h-screen">
      {/* Background preview */}
      <ProposalView 
        proposal={proposal}
        token={token}
        isDownloading={false}
        onDownloadPDF={() => {}}
        onOpenLogin={() => {}}
      />
      
      {/* Editor drawer */}
      <ProposalEditor
        proposal={proposal}
        setProposal={setProposal}
        leads={leads}
        companies={companies}
        onClose={handleClose}
        onLogout={handleLogout}
        onSave={handleSave}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onRestoreDefault={handleRestoreDefault}
      />
    </div>
  );
}
