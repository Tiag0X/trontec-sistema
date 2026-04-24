import { ProposalData, LeadData, CompanyData, SystemSettings } from '../types';
import { DEFAULT_PROPOSAL } from '../constants';

export class ProposalBuilderService {
  /**
   * Cria uma nova proposta a partir dos dados de um Lead, utilizando as configurações do sistema e empresas.
   */
  static buildFromLead(lead: LeadData, companies: CompanyData[], settings: SystemSettings): ProposalData {
    return {
      ...DEFAULT_PROPOSAL,
      meta: {
        ...DEFAULT_PROPOSAL.meta,
        leadId: lead.id,
        clientName: lead.name,
        companyId: lead.companyId,
        companyName: companies.find(c => c.id === lead.companyId)?.tradeName || DEFAULT_PROPOSAL.meta.companyName,
      },
      hero: {
        ...DEFAULT_PROPOSAL.hero,
        titleHighlight: lead.name
      },
      investment: {
        ...DEFAULT_PROPOSAL.investment,
        monthlyValue: settings.commercial.monthlyValue,
        setupValue: settings.commercial.setupValue,
        timelineValue: settings.commercial.timelineValue,
      },
      closing: {
        ...DEFAULT_PROPOSAL.closing,
        validityLabel: settings.commercial.validityLabel,
        contactName: settings.commercial.contactName,
        contactEmail: settings.commercial.contactEmail,
        contactPhone: settings.commercial.contactPhone,
        body: settings.texts.closingBody
      },
      presentation: {
        ...DEFAULT_PROPOSAL.presentation,
        body: settings.texts.presentationBody
      },
      scope: {
        ...DEFAULT_PROPOSAL.scope,
        items: settings.texts.scopeItems
      },
      responsibilities: {
        ...DEFAULT_PROPOSAL.responsibilities,
        trontecBody: settings.texts.trontecResponsibilities,
        clientBody: settings.texts.clientResponsibilities
      }
    };
  }
}
