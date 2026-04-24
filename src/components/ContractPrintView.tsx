import React from 'react';
import { ContractData, CompanyData, ClientData, ContractType } from '../types';

interface ContractPrintViewProps {
  contract: ContractData;
  company: CompanyData;
  client: ClientData;
  contractTypes?: ContractType[];
}

export const ContractPrintView: React.FC<ContractPrintViewProps> = ({ contract, company, client, contractTypes }) => {
  const rawBlocks = contract.payload?.authoring?.blocks;
  const rawClauses = contract.payload?.authoring?.clauses;
  const source = Array.isArray(rawBlocks)
    ? rawBlocks
    : Array.isArray(rawClauses)
      ? rawClauses
      : typeof rawClauses === 'string'
        ? [rawClauses]
        : [];
  let blocks: any[] = [];

  const payloadTypeName = String(contract.payload?.metadata?.contractTypeName || '').trim();
  const normalizedContractType = String(contract.type || '').toLowerCase().trim();
  const matchedTypeById = contractTypes?.find((t) => String(t.id) === String(contract.type));
  const matchedTypeByName = !matchedTypeById && normalizedContractType
    ? contractTypes?.find((t) => String(t.name).toLowerCase().trim() === normalizedContractType)
    : undefined;
  const typeName = (payloadTypeName || matchedTypeById?.name || matchedTypeByName?.name || String(contract.type || '')).trim();
  const contractTypeName = typeName
    ? typeName.toLowerCase().startsWith('contrato')
      ? typeName
      : `Contrato de ${typeName}`
    : 'Contrato de Serviços';

  blocks = source
    .map((item, idx) => {
      if (typeof item === 'string') {
        return { id: `b-${idx}`, name: `Bloco ${idx + 1}`, content: item, order: idx };
      }
      const parsedOrder = Number((item as any)?.order);
      return {
        ...item,
        id: (item as any)?.id || `b-${idx}`,
        name: (item as any)?.name || `Bloco ${idx + 1}`,
        content: (item as any)?.content || '',
        order: Number.isFinite(parsedOrder) ? parsedOrder : idx
      };
    })
    .sort((a, b) => a.order - b.order);

  const paymentDay = Number(contract.paymentDay) || Number(contract.payload?.commercial?.paymentDay) || 10;
  const contractTerm = Number(contract.contractTerm) || Number(contract.payload?.commercial?.contractTerm) || 12;

  const normalizeContent = (content: string = '') => {
    return content
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\r?\n+/g, ' ')
      .replace(/-\s+(?=[a-zà-ÿ])/gi, '-')
      .replace(/\(\(DIA\)\)/g, String(paymentDay))
      .replace(/\(\(PRAZO_CONTRATO\)\)/g, String(contractTerm))
      .replace(/\s{2,}/g, ' ')
      .trim();
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const formatPlaceAndDate = () => {
    const city = (company?.city || client?.city || 'Porto Alegre').trim();
    return `${city}, ${formatDate()}`;
  };

  return (
    <div className="contract-print-root">
      <style dangerouslySetInnerHTML={{ __html: `
        /* Reset for print */
        .contract-print-root {
          font-family: 'Times New Roman', 'Georgia', serif;
          font-size: 11pt;
          line-height: 1.7;
          color: #1a1a1a;
          background: white;
          padding: 25mm 20mm 20mm 20mm;
          max-width: 210mm;
          margin: 0 auto;
          box-sizing: border-box;
          overflow-wrap: break-word;
          word-break: normal;
          hyphens: manual;
          white-space: normal;
        }
        .contract-print-root *,
        .contract-print-root *::before,
        .contract-print-root *::after {
          box-sizing: border-box;
          max-width: 100%;
        }

        /* Page break control */
        @page {
          size: A4;
          margin: 18mm 20mm 18mm 20mm;
        }

        @media print {
          body { background: white !important; }
          .contract-print-root {
            padding: 0;
            max-width: none;
            margin: 0;
          }
        }

        /* Header */
        .contract-header {
          text-align: center;
          margin-bottom: 30pt;
          padding-bottom: 16pt;
          border-bottom: 2px solid #333;
        }
        .contract-header h1 {
          font-size: 16pt;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 1.5pt;
          margin: 0 0 4pt 0;
          color: #111;
          overflow-wrap: break-word;
          word-break: normal;
        }
        .contract-header .contract-subtype {
          font-size: 10pt;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 2pt;
          font-weight: 700;
          margin: 0;
        }

        /* Clauses */
        .contract-clauses {
          margin-bottom: 24pt;
        }
        .contract-clause {
          text-align: justify;
          text-justify: inter-word;
          margin-bottom: 8pt;
          break-inside: avoid-column;
          page-break-inside: auto;
          overflow-wrap: break-word;
          word-break: normal;
          hyphens: manual;
          white-space: normal;
        }

        /* Rich text content from Quill editor */
        .contract-clause p {
          margin: 0;
          text-align: justify;
          text-justify: inter-word;
          orphans: 3;
          widows: 3;
          min-height: 1.2em; /* Ensures empty rows have height */
        }
        .contract-clause strong,
        .contract-clause b {
          font-weight: 700;
        }
        .contract-clause em,
        .contract-clause i {
          font-style: italic;
        }
        .contract-clause u {
          text-decoration: underline;
        }
        .contract-clause ul {
          list-style-type: disc;
          margin: 6pt 0 10pt 20pt;
          padding: 0;
        }
        .contract-clause ol {
          list-style-type: decimal;
          margin: 6pt 0 10pt 20pt;
          padding: 0;
        }
        .contract-clause li {
          margin-bottom: 4pt;
          overflow-wrap: break-word;
          word-break: normal;
        }
        .contract-clause h1,
        .contract-clause h2,
        .contract-clause h3 {
          font-weight: 800;
          margin: 14pt 0 6pt 0;
        }
        .contract-clause h1 { font-size: 14pt; }
        .contract-clause h2 { font-size: 12pt; }
        .contract-clause h3 { font-size: 11pt; }

        /* Quill specific resets */
        .contract-clause .ql-align-center { text-align: center; }
        .contract-clause .ql-align-right { text-align: right; }
        .contract-clause .ql-align-justify { text-align: justify; }
        .contract-clause .ql-indent-1 { padding-left: 30pt; }
        .contract-clause .ql-indent-2 { padding-left: 60pt; }
        .contract-clause img,
        .contract-clause table,
        .contract-clause pre,
        .contract-clause code {
          max-width: 100%;
        }
        .contract-clause table {
          table-layout: fixed;
          border-collapse: collapse;
        }

        /* Signatures */
        .contract-signatures {
          margin-top: 50pt;
          padding-top: 20pt;
          border-top: 1px solid #ddd;
          break-inside: avoid;
          page-break-inside: avoid;
        }
        .contract-place-date {
          margin-top: 18pt;
          margin-bottom: 10pt;
          font-size: 11pt;
        }
        .contract-sig-row {
          display: flex;
          justify-content: space-between;
          gap: 40pt;
          margin-top: 40pt;
        }
        .contract-sig-block {
          flex: 1;
          text-align: center;
        }
        .contract-sig-line {
          border-top: 1px solid #333;
          padding-top: 6pt;
          margin-bottom: 2pt;
          font-weight: 700;
          font-size: 10pt;
        }
        .contract-sig-label {
          font-size: 8pt;
          text-transform: uppercase;
          color: #888;
          letter-spacing: 1pt;
        }
        .contract-witnesses {
          display: flex;
          gap: 40pt;
          margin-top: 50pt;
        }
        .contract-witness-block {
          flex: 1;
          text-align: center;
        }
        .contract-witness-line {
          border-top: 1px solid #aaa;
          padding-top: 4pt;
          font-size: 8pt;
          color: #999;
          font-style: italic;
        }

        /* Footer */
        .contract-footer {
          text-align: center;
          margin-top: 30pt;
          font-size: 7pt;
          color: #aaa;
          text-transform: uppercase;
          letter-spacing: 2pt;
          font-family: Arial, sans-serif;
        }
      `}} />

      {/* Header */}
      <div className="contract-header">
        <h1>{contractTypeName}</h1>
        <p className="contract-subtype">{contract.type ? '' : 'Contrato de Serviços'}</p>
      </div>

      {/* Clauses */}
      <div className="contract-clauses">
        {blocks.map((block: any, idx: number) => (
          <div key={`${block.id || 'b'}-${block.order}-${idx}`} className="contract-clause" dangerouslySetInnerHTML={{ __html: normalizeContent(block.content || '') }} />
        ))}
      </div>

      <div className="contract-place-date">{formatPlaceAndDate()}</div>

      {/* Signatures */}
      <div className="contract-signatures">
        <div className="contract-sig-row">
          <div className="contract-sig-block">
            <div className="contract-sig-line">{company?.legalName || company?.tradeName || '___'}</div>
            <div className="contract-sig-label">Contratada</div>
          </div>
          <div className="contract-sig-block">
            <div className="contract-sig-line">{client?.name || '___'}</div>
            {client?.representativeName && (
               <div style={{ fontSize: '9pt', fontWeight: 'bold', marginTop: '4pt', textTransform: 'uppercase' }}>
                 Representado por: {client.representativeName}
               </div>
            )}
            <div className="contract-sig-label">Contratante</div>
          </div>
        </div>

        <div className="contract-witnesses">
          <div className="contract-witness-block">
            <div className="contract-witness-line">Testemunha 1 (Nome e CPF)</div>
          </div>
          <div className="contract-witness-block">
            <div className="contract-witness-line">Testemunha 2 (Nome e CPF)</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="contract-print-footer">
          {company?.tradeName || company?.legalName || 'Empresa'} — Documento gerado em {formatDate()}
        </div>
    </div>
  );
};
