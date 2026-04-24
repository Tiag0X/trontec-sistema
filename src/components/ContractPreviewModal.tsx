import React from 'react';
import { X, FileText, Printer, Eye } from 'lucide-react';
import { ContractType } from '../types';

interface ContractPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: ContractType | null;
}

export const ContractPreviewModal: React.FC<ContractPreviewModalProps> = ({
  isOpen,
  onClose,
  type
}) => {
  if (!isOpen || !type) return null;

  const typeName = (type.name || '').trim();
  const previewTitle = typeName
    ? typeName.toLowerCase().startsWith('contrato')
      ? typeName
      : `Contrato de ${typeName}`
    : 'Contrato';

  const source = type.blocks || type.clauses;
  let blocks: any[] = [];
  
  if (Array.isArray(source)) {
    blocks = source.map((item, idx) => {
      if (typeof item === 'string') {
        return { id: `b-${idx}`, name: `Bloco ${idx + 1}`, content: item };
      }
      return item;
    });
  }

  const normalizeContent = (content: string = '') => {
    return content
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\r?\n+/g, ' ')
      .replace(/-\s+(?=[a-zà-ÿ])/gi, '-')
      .replace(/\s{2,}/g, ' ')
      .trim();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-100 w-full max-w-[1400px] h-full flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-blue/10 text-brand-blue rounded-lg">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-brand-dark leading-tight">Visualização do Modelo</h3>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{type.name || 'Sem Nome'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4" /> Imprimir
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-brand-dark hover:bg-slate-100 rounded-xl transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Paper container */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12 bg-slate-200/50 flex justify-center">
          <div className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-[0_0_50px_rgba(0,0,0,0.1)] p-[20mm] md:p-[30mm] flex flex-col gap-8 relative overflow-hidden">
            
            {/* Watermark/Logo placeholder */}
            <div className="opacity-10 absolute top-10 right-10 pointer-events-none">
                <FileText className="w-32 h-32" />
            </div>

            {/* Document Content */}
            <div className="relative z-10 space-y-10 max-w-none">
              <style dangerouslySetInnerHTML={{ __html: `
                .rich-text-content, .rich-text-content * { max-width: 100%; box-sizing: border-box; }
                .rich-text-content, .rich-text-content p, .rich-text-content li {
                  overflow-wrap: break-word;
                  word-break: normal;
                  hyphens: manual;
                  white-space: normal;
                }
                .rich-text-content p { margin-bottom: 0; line-height: 1.7; min-height: 1.2em; }
                .rich-text-content b, .rich-text-content strong { font-weight: 700; }
                .rich-text-content i, .rich-text-content em { font-style: italic; }
                .rich-text-content u { text-decoration: underline; }
                .rich-text-content ul { list-style-type: disc; margin-left: 1.5em; margin-bottom: 1em; }
                .rich-text-content ol { list-style-type: decimal; margin-left: 1.5em; margin-bottom: 1em; }
                .rich-text-content li { margin-bottom: 0.4em; }
                .rich-text-content img,
                .rich-text-content table,
                .rich-text-content pre,
                .rich-text-content code {
                  max-width: 100%;
                }
                .rich-text-content table { table-layout: fixed; border-collapse: collapse; }
                .rich-text-content h1, .rich-text-content h2, .rich-text-content h3 { font-weight: 800; margin-top: 1.2em; margin-bottom: 0.5em; }
                .rich-text-content h1 { font-size: 14pt; }
                .rich-text-content h2 { font-size: 12pt; }
                .rich-text-content h3 { font-size: 11pt; }
                .rich-text-content .ql-align-center { text-align: center; }
                .rich-text-content .ql-align-right { text-align: right; }
                .rich-text-content .ql-align-justify { text-align: justify; text-justify: inter-word; }
                .rich-text-content p,
                .rich-text-content li,
                .rich-text-content div {
                  text-align: justify;
                  text-justify: inter-word;
                }
                .rich-text-content .ql-indent-1 { padding-left: 30pt; }
                .rich-text-content .ql-indent-2 { padding-left: 60pt; }
              `}} />
              
              <div className="text-center mb-12">
                <h1 className="text-2xl font-black uppercase tracking-widest text-brand-dark border-b-4 border-brand-yellow pb-4 inline-block">
                    {previewTitle}
                </h1>
                <p className="text-sm text-slate-400 mt-2 font-bold italic tracking-wider">Draft Template: {type.name}</p>
              </div>

              {blocks.length === 0 ? (
                <div className="text-center py-20 text-slate-400 italic">
                    Nenhum bloco definido para este modelo.
                </div>
              ) : (
                blocks.map((block, idx) => (
                  <div key={block.id || idx} className="clause-block mb-6 last:mb-0">
                    <div 
                        className="text-slate-700 leading-relaxed text-sm whitespace-normal break-normal rich-text-content"
                        dangerouslySetInnerHTML={{ __html: normalizeContent(block.content || '') }}
                    />
                  </div>
                ))
              )}

              {/* Footer placeholder */}
              <div className="mt-20 pt-10 border-t border-slate-100 grid grid-cols-2 gap-20">
                <div className="text-center">
                    <div className="h-px bg-slate-300 mb-2"></div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Contratada</p>
                </div>
                <div className="text-center">
                    <div className="h-px bg-slate-300 mb-2"></div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Contratante</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer info bar */}
        <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Esta é uma visualização do template. As tags ((...)) serão substituídas na geração final.
            </p>
            <button 
                onClick={onClose}
                className="px-6 py-2 bg-brand-dark text-white rounded-lg font-bold text-xs hover:bg-black transition-colors"
            >
                Fechar Visualização
            </button>
        </div>

      </div>
    </div>
  );
};
