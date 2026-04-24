import React, { useEffect, useState } from 'react';
import { LeadKanban } from '../../../components/LeadKanban';
import { LeadForm } from '../../../components/LeadForm';
import { api } from '../../../lib/api';
import { LeadData, CompanyData } from '../../../types';
import { Toaster, toast } from 'sonner';
import { PlusCircle } from 'lucide-react';

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadData[]>([]);
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState<Partial<LeadData> | null>(null);
  const [loading, setLoading] = useState(true);

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState<{ id: string, status: string } | null>(null);
  const [statusComment, setStatusComment] = useState('');

  const fetchData = async () => {
    try {
      const [leadsRes, companiesRes] = await Promise.all([
        api.get('/leads'),
        api.get('/companies')
      ]);
      setLeads(leadsRes.data.items || []);
      setCompanies(companiesRes.data.items || []);
    } catch (err) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateLead = () => {
    setEditingLead({
      status: 'new',
      companyId: companies.length > 0 ? companies[0].id : ''
    });
    setShowForm(true);
  };

  const handleEditLead = (lead: LeadData) => {
    setEditingLead(lead);
    setShowForm(true);
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;

    try {
      if (editingLead.id) {
        await api.put(`/leads/${editingLead.id}`, editingLead);
        toast.success('Lead atualizado com sucesso');
      } else {
        await api.post('/leads', editingLead);
        toast.success('Lead criado com sucesso');
      }
      setShowForm(false);
      setEditingLead(null);
      fetchData();
    } catch (err) {
      toast.error('Erro ao salvar lead');
    }
  };

  const handleStatusChange = (leadId: string, newStatus: string) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead || lead.status === newStatus) return;
    
    setStatusChangeData({ id: leadId, status: newStatus });
    setStatusComment('');
    setShowStatusModal(true);
  };

  const confirmStatusChange = async () => {
    if (!statusChangeData) return;
    if (!statusComment.trim()) {
      toast.error('É necessário informar o motivo da mudança');
      return;
    }

    try {
      const lead = leads.find(l => l.id === statusChangeData.id);
      if (!lead) return;
      
      const timestamp = new Date().toLocaleString('pt-BR');
      const statusLabel = {
        new: 'Novo',
        meeting: 'Reunião',
        proposal: 'Proposta',
        won: 'Ganhos',
        lost: 'Perdido'
      }[statusChangeData.status] || statusChangeData.status;

      const newHistoryEntry = `\n[${timestamp}] Mudança de Status: -> ${statusLabel}\nMotivo: ${statusComment}\n-------------------`;
      const updatedNotes = (lead.notes || '') + newHistoryEntry;

      await api.put(`/leads/${statusChangeData.id}`, { 
        ...lead, 
        status: statusChangeData.status,
        notes: updatedNotes 
      });

      // Se o status for 'won', criar um cliente automaticamente
      if (statusChangeData.status === 'won') {
        try {
          await api.post('/clients', {
            companyId: lead.companyId,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            contactName: lead.contact,
            notes: `Convertido de Lead em ${timestamp}.\n\nHistórico Original:\n${lead.notes}`,
            status: 'active'
          });
          toast.success('Lead convertido em cliente com sucesso!');
        } catch (clientErr) {
          console.error('Erro ao criar cliente:', clientErr);
          toast.error('Lead atualizado, mas houve erro ao criar o cliente.');
        }
      }
      
      setShowStatusModal(false);
      setStatusChangeData(null);
      fetchData();
      toast.success('Status atualizado com histórico');
    } catch (err) {
      toast.error('Erro ao atualizar status');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-bold">Carregando CRM...</div>;
  }

  return (
    <div className="h-full flex flex-col space-y-6">
      <Toaster position="top-right" />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-brand-dark">CRM Comercial</h1>
          <p className="text-slate-500 font-medium">Gestão de Leads e Oportunidades</p>
        </div>
        
        <button
          onClick={handleCreateLead}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-brand-blue text-white rounded-xl font-black shadow-lg shadow-brand-blue/20 hover:bg-brand-blue-dark transition-all transform active:scale-95"
        >
          <PlusCircle size={20} />
          Novo Lead
        </button>
      </div>

      {showForm && editingLead && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl my-auto">
            <LeadForm 
              lead={editingLead}
              companies={companies}
              onChange={(updated) => setEditingLead(updated)}
              onSave={handleSaveLead}
              onCancel={() => {
                setShowForm(false);
                setEditingLead(null);
              }}
            />
          </div>
        </div>
      )}

      {showStatusModal && statusChangeData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-slate-200">
            <h3 className="text-xl font-black text-brand-dark mb-2">Mudança de Status</h3>
            <p className="text-slate-500 text-sm mb-4 font-medium">
              Informe o motivo da mudança para o histórico do lead.
            </p>
            
            <textarea
              autoFocus
              className="w-full h-32 rounded-xl border border-slate-200 p-3 text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none resize-none mb-4"
              placeholder="Ex: Cliente solicitou proposta formal após reunião..."
              value={statusComment}
              onChange={(e) => setStatusComment(e.target.value)}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowStatusModal(false)}
                className="px-4 py-2 font-bold text-slate-400 hover:text-slate-600"
              >
                Cancelar
              </button>
              <button
                onClick={confirmStatusChange}
                className="px-6 py-2 bg-brand-blue text-white rounded-lg font-black hover:bg-brand-blue-dark shadow-md shadow-brand-blue/20 transition-all"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 bg-slate-50/50 rounded-2xl border border-slate-200 p-4">
        <LeadKanban 
          leads={leads} 
          onStatusChange={handleStatusChange}
          onEditLead={handleEditLead}
          onCreateProposal={(lead) => {
            // Futura integração com propostas
            toast.info(`Criar proposta para: ${lead.name}`);
          }}
        />
      </div>
    </div>
  );
}

