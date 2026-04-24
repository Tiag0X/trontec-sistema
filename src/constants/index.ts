import { ProposalData, ClientData, SystemSettings } from '../types';

export const DEFAULT_SETTINGS: SystemSettings = {
  contractTypes: [
    { 
      id: '1', 
      name: 'Portaria Virtual',
      clauses: [
        "DO OBJETO DO CONTRATO: Constitui objeto deste instrumento a prestação de serviços de segurança eletrônica e automação, conforme escopo técnico em anexo.",
        "DO PRAZO E VIGÊNCIA: O presente contrato terá vigência de 12 (doze) meses a partir da data de assinatura.",
        "DOS VALORES E CONDIÇÕES DE PAGAMENTO: O contratante pagará a contratada o valor mensal estipulado, com vencimento todo dia 10."
      ]
    },
    { id: '2', name: 'Monitoramento' },
    { id: '3', name: 'Controle de Acesso' },
    { id: '4', name: 'Rondas' },
    { id: '5', name: 'Manutenção' }
  ],
  engine: {
    defaultCompanyId: ''
  },
  commercial: {
    monthlyValue: 'R$ 3.400,00',
    setupValue: 'a definir',
    timelineValue: 'a definir',
    validityLabel: 'Validade da proposta: a definir.',
    contactName: 'Tiago',
    contactEmail: 'comercial@trontec.com.br',
    contactPhone: '(51) 3061-0427'
  },
  texts: {
    presentationBody: 'A Trontec atua com soluções de portaria virtual voltadas à segurança, eficiência operacional e padronização do atendimento em condomínios. Nosso trabalho combina tecnologia, procedimento, monitoramento e suporte para entregar uma operação mais organizada, previsível e alinhada ao padrão de exigência de clientes de perfil premium.',
    scopeItems: [
      'portaria virtual',
      'monitoramento operacional',
      'controle de acesso',
      'suporte técnico',
      'acompanhamento da operação',
      'alinhamento de procedimentos com a gestão do condomínio',
      'apoio à padronização e melhoria contínua do atendimento'
    ],
    trontecResponsibilities: 'A Trontec será responsável por estruturar e conduzir a operação conforme o escopo contratado, apoiar a implantação, orientar procedimentos e manter o acompanhamento necessário para o bom funcionamento do serviço.',
    clientResponsibilities: 'O condomínio deverá disponibilizar as informações e validações necessárias para implantação, além de apoiar o alinhamento dos procedimentos internos e a comunicação com a gestão e os usuários, quando aplicável.',
    closingBody: 'A Trontec fica à disposição para esclarecer qualquer ponto da proposta e avançar com os próximos passos para formalização com o Condomínio Esplanada Moinhos. Entendemos que esta solução oferece a base necessária para uma operação mais segura, organizada e aderente ao padrão esperado pelo condomínio.'
  }
};

export const DEFAULT_PROPOSAL: ProposalData = {
  meta: {
    companyName: 'TRONTEC AUTOMAÇÃO',
    clientName: '',
    pdfFileName: 'Proposta_Trontec.pdf',
    leadId: '',
  },
  nav: {
    ctaLabel: 'Aprovar Proposta',
  },
  hero: {
    badge: 'Proposta Comercial Oficial',
    titlePrefix: 'Proposta Comercial',
    titleHighlight: 'Condomínio Esplanada Moinhos',
    subtitle:
      'Apresentamos nossa solução estruturada para apoiar a operação com mais organização, previsibilidade e segurança.',
    primaryCtaLabel: 'Ver Proposta',
    secondaryCtaLabel: 'Baixar PDF',
  },
  presentation: {
    title: 'Apresentação da Trontec',
    body:
      'A Trontec atua com soluções de portaria virtual voltadas à segurança, eficiência operacional e padronização do atendimento em condomínios. Nosso trabalho combina tecnologia, procedimento, monitoramento e suporte para entregar uma operação mais organizada, previsível e alinhada ao padrão de exigência de clientes de perfil premium.',
    stats: [
      { value: '+115', label: 'Condomínios Atendidos' },
      { value: '+ de 16k', label: 'Moradores Seguros' },
    ],
  },
  understanding: {
    title: 'Entendimento da necessidade',
    body:
      'Para o Condomínio Esplanada Moinhos, entendemos a oportunidade de estruturar uma operação de portaria virtual com foco em mais controle de acesso, agilidade no atendimento e maior segurança para moradores, visitantes e gestão condominial. A proposta foi desenhada para apoiar a rotina do condomínio com uma solução profissional, clara e de fácil condução operacional.',
  },
  solution: {
    title: 'Solução recomendada',
    body:
      'Recomendamos a implantação do serviço de portaria virtual Trontec, com acompanhamento operacional e suporte alinhado aos procedimentos definidos para o condomínio. A solução foi pensada para melhorar a gestão do acesso, reduzir retrabalho e oferecer um atendimento mais padronizado e confiável.',
  },
  scope: {
    title: 'Escopo de atendimento',
    subtitle: 'A proposta contempla, conforme aplicável à operação do condomínio:',
    items: [
      'portaria virtual',
      'monitoramento operacional',
      'controle de acesso',
      'suporte técnico',
      'acompanhamento da operação',
      'alinhamento de procedimentos com a gestão do condomínio',
      'apoio à padronização e melhoria contínua do atendimento',
    ],
  },
  differentials: {
    title: 'Diferenciais da proposta',
    body:
      'A Trontec estrutura sua entrega com atenção à rotina real do condomínio, buscando unir segurança, organização e qualidade de atendimento. Quando aplicável e contratado à parte, o projeto pode ser complementado por soluções como monitoramento de eventos, uso de câmeras comuns com apoio de IA, armário inteligente, equipe de rondas e aplicativo para morador.',
    items: [
      'monitoramento de eventos',
      'uso de câmeras comuns com apoio de IA',
      'armário inteligente',
      'equipe de rondas',
      'aplicativo para morador',
    ],
  },
  benefits: {
    title: 'Benefícios para o condomínio',
    subtitle: 'Entre os principais benefícios esperados, destacamos:',
    items: [
      'maior controle e previsibilidade da operação;',
      'atendimento mais rápido, padronizado e organizado;',
      'redução de custos operacionais e retrabalho;',
      'maior sensação de segurança para moradores e gestão;',
      'suporte técnico e acompanhamento confiável;',
      'adaptação prática à rotina do condomínio.',
    ],
  },
  responsibilities: {
    trontecTitle: 'Responsabilidades da Trontec',
    trontecBody:
      'A Trontec será responsável por estruturar e conduzir a operação conforme o escopo contratado, apoiar a implantação, orientar procedimentos e manter o acompanhamento necessário para o bom funcionamento do serviço.',
    clientTitle: 'Responsabilidades do cliente',
    clientBody:
      'O condomínio deverá disponibilizar as informações e validações necessárias para implantação, além de apoiar o alinhamento dos procedimentos internos e a comunicação com a gestão e os usuários, quando aplicável.',
  },
  investment: {
    title: 'Investimento e Condições',
    timelineTitle: 'Prazo de implantação',
    timelineValue: 'a definir',
    timelineDetails: 'conforme validações operacionais e agenda de início do projeto.',
    monthlyLabel: 'Mensalidade',
    monthlyValue: 'R$ 3.400,00',
    setupLabel: 'Valor de implantação',
    setupValue: 'a definir',
    conditionsTitle: 'Condições comerciais',
    conditionsBody: 'a definir conforme validação final do escopo e cronograma de implantação.',
  },
  closing: {
    validityLabel: 'Validade da proposta: a definir.',
    title: 'Encerramento',
    body:
      'A Trontec fica à disposição para esclarecer qualquer ponto da proposta e avançar com os próximos passos para formalização com o Condomínio Esplanada Moinhos. Entendemos que esta solução oferece a base necessária para uma operação mais segura, organizada e aderente ao padrão esperado pelo condomínio.',
    ctaTitle: 'Avançar com a Proposta',
    ctaBody:
      'Para darmos andamento ao projeto, alinhar os itens "a definir" e formalizar a contratação, entre em contato diretamente com nosso responsável comercial.',
    ctaUrl: 'https://wa.me/555130610427',
    ctaLabel: 'Falar com Tiago',
    contactTitle: 'Responsável Comercial:',
    contactName: 'Tiago',
    contactEmail: 'comercial@trontec.com.br',
    contactPhone: '(51) 3061-0427',
    footerDownloadLabel: 'Baixar Proposta em PDF',
  },
};

export const DEFAULT_CLIENT: ClientData = {
  id: '',
  name: '',
  document: '',
  contactName: '',
  phone: '',
  email: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  contracts: [],
  systems: [],
  status: 'active',
  notes: ''
};
