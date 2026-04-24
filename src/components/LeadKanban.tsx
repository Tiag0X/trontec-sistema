import React from 'react';
import { Contact, Box, MessageSquare } from 'lucide-react';
import { LeadData } from '../types';

interface LeadKanbanProps {
  leads: LeadData[];
  onStatusChange: (leadId: string, newStatus: string) => void;
  onCreateProposal: (lead: LeadData) => void;
  onEditLead: (lead: LeadData) => void;
}

export const LeadKanban: React.FC<LeadKanbanProps> = ({ leads, onStatusChange, onCreateProposal, onEditLead }) => {
  const columns = [
    { id: 'new', label: 'Novo / Contato', color: 'border-slate-300 bg-slate-100' },
    { id: 'meeting', label: 'Reunião Agendada', color: 'border-blue-300 bg-blue-50' },
    { id: 'proposal', label: 'Proposta Enviada', color: 'border-yellow-300 bg-yellow-50' },
    { id: 'won', label: 'Fechado (Ganho)', color: 'border-green-300 bg-green-50' },
    { id: 'lost', label: 'Perdido', color: 'border-red-300 bg-red-50' },
  ];

  return (
    <div className="flex-1 overflow-x-auto pb-4">
      <div className="flex gap-4 items-start min-h-full w-max">
        {columns.map(col => (
          <div 
            key={col.id} 
            className={`w-72 rounded-xl border ${col.color} flex flex-col max-h-[calc(100vh-180px)]`}
            onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
            onDrop={(e) => {
              e.preventDefault();
              const leadId = e.dataTransfer.getData('leadId');
              if (leadId) onStatusChange(leadId, col.id);
            }}
          >
            <div className="p-3 border-b border-black/5 font-black text-slate-700 text-sm flex justify-between items-center">
              {col.label}
              <span className="bg-white/50 text-slate-600 px-2 py-0.5 rounded-full text-xs">
                {leads.filter(l => l.status === col.id).length}
              </span>
            </div>
            <div className="p-3 flex-1 overflow-y-auto space-y-3">
              {leads.filter(l => l.status === col.id).map(lead => (
                <div 
                  key={lead.id} 
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('leadId', lead.id); }}
                  className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing hover:border-brand-blue transition-colors group"
                >
                  <h4 className="font-bold text-brand-dark text-sm">{lead.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Contact className="w-3 h-3"/> {lead.contact || 'Sem contato'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{lead.phone || '-'}</p>
                  
                  <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onCreateProposal(lead)} className="text-[10px] font-extrabold text-brand-blue flex items-center gap-1 hover:text-brand-blue-dark uppercase tracking-wider">
                      <Box className="w-3 h-3" /> Proposta
                    </button>
                    <div className="flex gap-3">
                      <button onClick={() => onEditLead(lead)} className="text-[10px] font-extrabold text-slate-400 hover:text-brand-dark flex items-center gap-1 uppercase tracking-wider">
                        <MessageSquare className="w-3 h-3" /> Histórico
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {leads.filter(l => l.status === col.id).length === 0 && (
                <div className="text-center text-xs text-slate-400 py-4 border-2 border-dashed border-black/5 rounded-lg">
                  Arraste para cá
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
