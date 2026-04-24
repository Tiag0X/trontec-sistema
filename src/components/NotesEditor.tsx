import React, { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';

interface NotesEditorProps {
  notes: string;
  onChange: (notes: string) => void;
}

export const NotesEditor: React.FC<NotesEditorProps> = ({ notes, onChange }) => {
  const [newNote, setNewNote] = useState('');

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const dateStr = new Date().toLocaleString('pt-BR');
    const formattedNote = `[${dateStr}] ${newNote.trim()}`;
    const updatedNotes = notes ? `${formattedNote}\n\n${notes}` : formattedNote;
    onChange(updatedNotes);
    setNewNote('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-bold text-slate-700">
          Adicionar Novo Comentário / Nota
        </label>
        <textarea
          value={newNote}
          onChange={e => setNewNote(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 min-h-20 focus:ring-2 focus:ring-brand-blue/20 outline-none text-sm"
          placeholder="Digite um novo comentário ou nota sobre o andamento..."
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleAddNote}
            disabled={!newNote.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageSquarePlus className="w-4 h-4" />
            Adicionar Nota
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
          Histórico Registrado
        </label>
        <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 min-h-[200px] max-h-[400px] overflow-y-auto text-sm leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
          {notes || 'Nenhum histórico registrado ainda...'}
        </div>
        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-tight">
          * Registros automáticos e manuais de acompanhamento.
        </p>
      </div>
    </div>
  );
};
