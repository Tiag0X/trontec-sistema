import React from 'react';
import { LeadData, CompanyData } from '../types';
import { NotesEditor } from './NotesEditor';

interface LeadFormProps {
  lead: Partial<LeadData>;
  companies: CompanyData[];
  onChange: (lead: Partial<LeadData>) => void;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({ lead, companies, onChange, onSave, onCancel }) => {
  return (
    <form onSubmit={onSave} className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 sm:space-y-5 max-w-[1400px]">
      <h4 className="font-bold text-lg sm:text-xl text-brand-dark border-b border-slate-100 pb-3">
        {lead.id ? 'Editar Lead' : 'Novo Lead'}
      </h4>
      
      <div className="mb-4">
        <label className="block text-sm font-bold text-slate-700 mb-1.5">
          Empresa / CNPJ Vinculado *
          <select
            required
            value={lead.companyId || ''}
            onChange={(e) => onChange({ ...lead, companyId: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm bg-white focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
          >
            <option value="">Selecione uma empresa emissora...</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.tradeName} ({company.document})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <label className="block text-sm font-bold text-slate-700">
          <span className="mb-1.5 block">Nome da Empresa *</span>
          <input
            required
            value={lead.name || ''}
            onChange={e => onChange({...lead, name: e.target.value})}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
            placeholder="Ex: Condomínio Residencial"
          />
        </label>
        <label className="block text-sm font-bold text-slate-700">
          <span className="mb-1.5 block">Contato Principal</span>
          <input
            value={lead.contact || ''}
            onChange={e => onChange({...lead, contact: e.target.value})}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
            placeholder="Ex: Síndico João"
          />
        </label>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <label className="block text-sm font-bold text-slate-700">
          <span className="mb-1.5 block">E-mail</span>
          <input
            type="email"
            value={lead.email || ''}
            onChange={e => onChange({...lead, email: e.target.value})}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
            placeholder="contato@email.com"
          />
        </label>
        <label className="block text-sm font-bold text-slate-700">
          <span className="mb-1.5 block">Telefone / WhatsApp</span>
          <input
            type="tel"
            value={lead.phone || ''}
            onChange={e => onChange({...lead, phone: e.target.value})}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
            placeholder="(00) 00000-0000"
          />
        </label>
      </div>
      
      <div className="mb-2">
        <label className="block text-sm font-bold text-slate-700">
          <span className="mb-1.5 block">Status do Funil</span>
          <select
            value={lead.status || 'new'}
            onChange={e => onChange({...lead, status: e.target.value as LeadData['status']})}
            className="w-full rounded-lg border border-slate-200 px-3 py-3 sm:py-2.5 text-base sm:text-sm focus:ring-2 focus:ring-brand-blue/20 outline-none min-h-[44px]"
          >
            <option value="new">Novo / Contato</option>
            <option value="meeting">Reunião Agendada</option>
            <option value="proposal">Proposta Enviada</option>
            <option value="won">Fechado (Ganho)</option>
            <option value="lost">Perdido</option>
          </select>
        </label>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <h5 className="font-bold text-slate-800 mb-3">Anotações e Histórico</h5>
        <NotesEditor 
          notes={lead.notes || ''} 
          onChange={(notes) => onChange({ ...lead, notes })} 
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 pt-6 border-t border-slate-100">
        <button 
          type="button" 
          onClick={onCancel} 
          className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-lg font-bold text-slate-500 hover:bg-slate-100 transition-colors min-h-[44px]"
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-lg font-bold text-white bg-brand-blue hover:bg-brand-blue-dark transition-colors shadow-sm min-h-[44px]"
        >
          Salvar Lead
        </button>
      </div>
    </form>
  );
};
