import { ClientData, CompanyData, SystemSettings, ProposalData, ContractType } from '../types';

export class ContractBuilderService {
  /**
   * Builds the initial Contract payload combining client details, company details, global settings, 
   * and optionally inherits scoping from a Proposal.
   */
  static buildPayload(
    client: ClientData,
    company: CompanyData,
    settings: SystemSettings,
    proposal?: ProposalData,
    typeObj?: ContractType,
    monthlyValueOverride?: number,
    paymentDayOverride?: number,
    contractTermOverride?: number
  ): any {
    // Determine the monthly value: override > proposal > settings
    const monthlyValue = monthlyValueOverride !== undefined 
      ? monthlyValueOverride 
      : (proposal?.investment?.monthlyValue 
          ? parseFloat(String(proposal.investment.monthlyValue).replace(/\D/g, '')) / 100 
          : parseFloat(String(settings.commercial.monthlyValue).replace(/\D/g, '')) / 100 || 0
        );

    const paymentDay = paymentDayOverride || 10;
    const contractTerm = contractTermOverride || 12;

    const responsibilities = proposal ? {
      trontec: proposal.responsibilities.trontecBody,
      client: proposal.responsibilities.clientBody
    } : {
      trontec: settings.texts.trontecResponsibilities,
      client: settings.texts.clientResponsibilities
    };

    const scope = proposal ? proposal.scope.items : settings.texts.scopeItems;

    let rawBlocks: any[] = [];
    
    // Robust normalization of template blocks/clauses
    if (typeObj) {
      const source = typeObj.blocks || typeObj.clauses;
      if (source) {
        if (Array.isArray(source)) {
          // If it's a string array (legacy), convert to blocks
          rawBlocks = source.map((item, idx) => {
            if (typeof item === 'string') {
               return { id: `block-${idx}`, name: `Bloco ${idx + 1}`, content: item };
            }
            return item; // already an object
          });
        } else if (typeof source === 'string') {
          // Single string fallback
          rawBlocks = [{ id: 'block-1', name: 'Bloco 1', content: source }];
        }
      }
    }

    // Still empty? Use standard fallback but warn
    if (rawBlocks.length === 0) {
      console.warn(`[ContractBuilderService] ALERTA: Usando blocos de contingência (fallback) para o tipo: "${typeObj?.name || 'Não Identificado'}" (ID: ${typeObj?.id || 'N/A'})`);
      rawBlocks = [
        { id: 'b1', name: 'Objeto', content: "DO OBJETO DO CONTRATO: Constitui objeto deste instrumento a prestação de serviços de segurança eletrônica e automação, conforme escopo técnico em anexo." },
        { id: 'b2', name: 'Prazo', content: "DO PRAZO E VIGÊNCIA: O presente contrato terá vigência de 12 (doze) meses a partir da data de assinatura." },
        { id: 'b3', name: 'Preço', content: "DOS VALORES E CONDIÇÕES DE PAGAMENTO: O contratante pagará a contratada o valor mensal estipulado, com vencimento todo dia ((DIA))." }
      ];
    }

    // Automatic Filling of Placeholders
    const processedBlocks = this.replacePlaceholders(rawBlocks, {
      client,
      company,
      monthlyValue,
      paymentDay,
      contractTerm,
      startDate: new Date().toISOString()
    });
    const normalizedBlocks = processedBlocks.map((block: any, idx: number) => {
      if (typeof block === 'string') {
        return { id: `b-${idx}`, name: `Bloco ${idx + 1}`, content: block, order: idx };
      }
      const parsedOrder = Number(block?.order);
      return {
        ...block,
        id: block?.id || `b-${idx}`,
        name: block?.name || `Bloco ${idx + 1}`,
        content: block?.content || '',
        order: Number.isFinite(parsedOrder) ? parsedOrder : idx
      };
    });

    return {
      metadata: {
        contractTypeName: typeObj?.name || '',
        companyTradeName: company.tradeName,
        companyLegalName: company.legalName,
        companyDocument: company.document,
        clientName: client.name,
        clientDocument: client.document,
        clientContact: client.contactName,
        clientPhone: client.phone,
        clientEmail: client.email,
        clientAddress: `${client.street}, ${client.number} ${client.complement ? `( ${client.complement} )` : ''} - ${client.neighborhood}, ${client.city}/${client.state} - CEP: ${client.zipCode}`
      },
      commercial: {
        monthlyValue,
        paymentDay,
        contractTerm
      },
      content: {
        scope,
        responsibilities
      },
      authoring: {
        blocks: normalizedBlocks
      }
    };
  }

  static replacePlaceholders(blocks: any[], data: { 
    client: ClientData; 
    company: CompanyData; 
    monthlyValue: number; 
    paymentDay: number;
    contractTerm: number;
    startDate: string;
  }): any[] {
    const today = new Date();
    const brDate = today.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.monthlyValue);

    const replacements: Record<string, string> = {
      '((EMPRESA))': data.company.legalName || data.company.tradeName || '',
      '((CONTRATADA))': data.company.legalName || data.company.tradeName || '',
      '((EMPRESA_DETALHES))': `${data.company.legalName || ''}${data.company.city ? `, com sede em ${data.company.city}` : ''}${data.company.state ? ` – ${data.company.state}` : ''}${data.company.street ? `, sito na ${data.company.street}` : ''}${data.company.number ? `, ${data.company.number}` : ''}${data.company.complement ? ` – ${data.company.complement}` : ''}${data.company.neighborhood ? `, Bairro ${data.company.neighborhood}` : ''}${data.company.document ? `, inscrita no CNPJ sob o N° ${data.company.document}` : ''}${data.company.representativeName ? `, representada por seu ${data.company.representativeRole || 'sócio'} ${data.company.representativeName}` : ''}${data.company.representativeCpf ? `, inscrito no CPF/MF sob o n° ${data.company.representativeCpf}` : ''}.`,
      '((EMPRESA_REPRESENTANTE))': data.company.representativeName || '',
      '((EMPRESA_REPRESENTANTE_CPF))': data.company.representativeCpf || '',
      '((EMPRESA_REPRESENTANTE_CARGO))': data.company.representativeRole || '',
      '((EMPRESA_ENDERECO))': [data.company.street, data.company.number, data.company.city, data.company.state].filter(Boolean).join(', ') || '',

      '((CONTRATANTE))': data.client.name || '',
      '((CONDOMINIO))': data.client.name || '',
      '((CLIENTE_DETALHES))': `${data.client.name || ''}${data.client.street ? `, com sede na ${data.client.street}` : ''}${data.client.number ? `, ${data.client.number}` : ''}${data.client.complement ? ` – ${data.client.complement}` : ''}${data.client.neighborhood ? `, Bairro ${data.client.neighborhood}` : ''}${data.client.document ? `, inscrito no CNPJ/MF sob o nº ${data.client.document}` : ''}${data.client.representativeName ? `, neste ato representada por seu ${data.client.representativeRole || 'síndico(a)'} ${data.client.representativeName}` : ''}${data.client.representativeCpf ? `, inscrito no CPF/MF sob nº ${data.client.representativeCpf}` : ''}${data.client.email ? `, e-mail: ${data.client.email}` : ''}.`,
      '((CLIENTE_REPRESENTANTE))': data.client.representativeName || data.client.contactName || '',
      '((CLIENTE_REPRESENTANTE_CPF))': data.client.representativeCpf || '',
      '((CLIENTE_REPRESENTANTE_CARGO))': data.client.representativeRole || '',

      '((DIA))': String(data.paymentDay),
      '((PRECO_SERVICO))': currency,
      '((PRECO_ARMARIO))': currency,
      '((PRECO_LOCAÇÃO))': currency,
      '((PRECO_LOCAÇAO))': currency,
      '((PRAZO_CONTRATO))': String(data.contractTerm),
      '((HORARIO))': '24h',
      '((CIDADE))': data.client.city || '',
      '((DOCUMENTO))': data.client.document || '',
      '((REPRESENTANTE))': data.client.representativeName || data.client.contactName || '',
      '((DATA_INICIO))': new Date(data.startDate).toLocaleDateString('pt-BR'),
      '((DATA_HOJE))': brDate
    };

    return blocks.map(block => {
      let text = (typeof block === 'string' ? block : block.content) || '';
      
      Object.entries(replacements).forEach(([key, val]) => {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedKey, 'g');
        text = text.replace(regex, val || '');
      });

      if (typeof block === 'string') return text;
      return { ...block, content: text };
    });
  }

}
