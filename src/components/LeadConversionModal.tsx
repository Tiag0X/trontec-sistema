import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, UserPlus, X, MessageSquarePlus } from 'lucide-react';
import { LeadData } from '../types';

const COLUMN_CONFIG: Record<string, { label: string; color: string; borderColor: string; iconBg: string }> = {
  new:      { label: 'Novo / Contato',     color: 'text-slate-600',  borderColor: 'border-slate-300', iconBg: 'bg-slate-500/20' },
  meeting:  { label: 'Reunião Agendada',   color: 'text-blue-600',   borderColor: 'border-blue-400',  iconBg: 'bg-blue-500/20' },
  proposal: { label: 'Proposta Enviada',   color: 'text-yellow-600', borderColor: 'border-yellow-400', iconBg: 'bg-yellow-500/20' },
  won:      { label: 'Fechado (Ganho)',    color: 'text-green-600',  borderColor: 'border-green-400',  iconBg: 'bg-green-500/20' },
  lost:     { label: 'Perdido',            color: 'text-red-600',    borderColor: 'border-red-400',    iconBg: 'bg-red-500/20' },
};

interface LeadStatusModalProps {
  isOpen: boolean;
  lead: LeadData | null;
  targetStatus: string | null;
  onClose: () => void;
  onConfirm: (comment: string) => void;
}

export const LeadStatusModal: React.FC<LeadStatusModalProps> = ({
  isOpen,
  lead,
  targetStatus,
  onClose,
  onConfirm,
}) => {
  const [comment, setComment] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setComment('');
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen || !lead || !targetStatus) return null;

  const isWon = targetStatus === 'won';
  const fromConfig = COLUMN_CONFIG[lead.status] || COLUMN_CONFIG.new;
  const toConfig = COLUMN_CONFIG[targetStatus] || COLUMN_CONFIG.new;

  const handleSubmit = () => {
    if (!comment.trim()) {
      textareaRef.current?.focus();
      return;
    }
    onConfirm(comment.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-brand-dark p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className={`w-12 h-12 ${toConfig.iconBg} rounded-xl flex items-center justify-center mb-4`}>
            {isWon ? (
              <UserPlus className="w-6 h-6 text-green-400" />
            ) : (
              <MessageSquarePlus className="w-6 h-6 text-blue-400" />
            )}
          </div>

          <h2 className="text-xl font-black tracking-tight mb-2">
            {isWon ? 'Conversão de Cliente' : 'Registrar Movimentação'}
          </h2>

          {/* Transition indicator */}
          <div className="flex items-center gap-2 text-sm">
            <span className={`px-2 py-0.5 rounded-md bg-white/10 font-bold`}>{fromConfig.label}</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <span className={`px-2 py-0.5 rounded-md bg-white/20 font-bold ${toConfig.color.replace('text-', 'text-')}`}>{toConfig.label}</span>
          </div>

          <p className="text-slate-300 mt-3 text-sm">
            Lead: <strong className="text-white">{lead.name}</strong>
          </p>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Comment field */}
          <label className="block text-sm font-bold text-slate-700 mb-2">
            Comentário do Histórico <span className="text-red-500">*</span>
          </label>
          <textarea
            ref={textareaRef}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Descreva o motivo da movimentação, anotações relevantes..."
            className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-brand-blue/40 focus:border-brand-blue transition-all"
            rows={3}
          />
          <p className="text-xs text-slate-400 mt-1">Ctrl+Enter para confirmar rapidamente</p>

          {/* Won-specific notice */}
          {isWon && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-yellow-800 text-sm mt-4">
              <p><strong>Ação Adicional:</strong></p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Um novo <strong>Cliente</strong> será criado automaticamente na aba "Clientes / Leads".</li>
                <li>As informações do Lead serão transferidas para o pré-cadastro.</li>
              </ul>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg text-slate-600 font-bold hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={!comment.trim()}
              className={`px-6 py-2.5 rounded-lg font-bold transition-colors ${
                comment.trim()
                  ? isWon
                    ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/30'
                    : 'bg-brand-blue hover:bg-brand-blue-dark text-white shadow-lg shadow-brand-blue/30'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isWon ? 'Confirmar e Gerar Cliente' : 'Confirmar Movimentação'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
