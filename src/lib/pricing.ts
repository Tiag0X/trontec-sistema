/**
 * Calcula a parcela de um financiamento (PMT)
 * @param rate Taxa de juros mensal (ex: 0.015 para 1.5%)
 * @param periods Prazo em meses (ex: 36)
 * @param presentValue Valor presente / Capex (ex: 10000)
 */
export const calculatePMT = (rate: number, periods: number, presentValue: number): number => {
    if (rate === 0) return presentValue / periods;
    return (presentValue * rate) / (1 - Math.pow(1 + rate, -periods));
};

const normalizePercentage = (value: number): number => {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return value > 1 ? value / 100 : value;
};

const calculateGrossPrice = (baseCost: number, taxes: number, margin: number): number => {
    const normalizedTaxes = normalizePercentage(taxes);
    const normalizedMargin = normalizePercentage(margin);
    const denominator = 1 - normalizedTaxes - normalizedMargin;

    if (denominator <= 0) {
        return 0;
    }

    return baseCost / denominator;
};

export interface PricingInput {
    // Serviço Granular
    maoDeObraDireta: number;
    custosDiretos: number;
    rateioDespesasFixas: number;
    impostosServico: number;
    margemServico: number;

    // Locação Granular
    itemsCapex: { custoAquisicao: number; manutencaoMensalPercentual: number }[];
    impostosLocacao: number;
    margemLocacao: number;
    riscoPerdas: number; // Percentual (ex: 0.02 para 2%)
    manutencaoGlobal: number; // Percentual global (ex: 0.01 para 1%)
    custoCapital: number;
    prazoMeses: number;
}

export interface PricingResult {
    mensalidadeServico: number;
    mensalidadeLocacao: number;
    mensalidadeTotal: number;
    totalCapex: number;
    parcelaPMTTotal: number;
    manutencaoTotal: number;
    riscoTotal: number;
    custoBaseServico: number;
    custoBaseLocacao: number;
    impostosServicoTotal: number;
    margemServicoTotal: number;
    impostosLocacaoTotal: number;
    margemLocacaoTotal: number;
    impostosTotal: number;
    margemTotal: number;
    paybackFinanceiro: number; // Em meses
    paybackOperacional: number; // Em meses
}

/**
 * Calcula os valores finais de um orçamento com decomposição granular
 */
export const calculatePricing = (input: PricingInput): PricingResult => {
    const impostosServico = normalizePercentage(input.impostosServico);
    const margemServico = normalizePercentage(input.margemServico);
    const impostosLocacao = normalizePercentage(input.impostosLocacao);
    const margemLocacao = normalizePercentage(input.margemLocacao);
    const riscoPerdas = normalizePercentage(input.riscoPerdas);
    const manutencaoGlobal = normalizePercentage(input.manutencaoGlobal);

    const baseCustoServico = input.maoDeObraDireta + input.custosDiretos + input.rateioDespesasFixas;
    const mensalidadeServico = calculateGrossPrice(baseCustoServico, impostosServico, margemServico);

    const totalCapex = input.itemsCapex.reduce((acc, item) => acc + item.custoAquisicao, 0);
    const parcelaPMTTotal = calculatePMT(input.custoCapital, input.prazoMeses, totalCapex);

    const manutencaoEquipamentos = input.itemsCapex.reduce((acc, item) => {
        return acc + (item.custoAquisicao * normalizePercentage(item.manutencaoMensalPercentual));
    }, 0);

    const manutencaoTotal = manutencaoEquipamentos + (totalCapex * manutencaoGlobal);

    const riscoTotal = (parcelaPMTTotal + manutencaoTotal) * riscoPerdas;

    const custoBaseLocacao = parcelaPMTTotal + manutencaoTotal + riscoTotal;
    const mensalidadeLocacao = calculateGrossPrice(custoBaseLocacao, impostosLocacao, margemLocacao);

    return {
        mensalidadeServico,
        mensalidadeLocacao,
        mensalidadeTotal: mensalidadeServico + mensalidadeLocacao,
        totalCapex,
        parcelaPMTTotal,
        manutencaoTotal,
        riscoTotal,
        custoBaseServico: baseCustoServico,
        custoBaseLocacao,
        impostosServicoTotal: mensalidadeServico * impostosServico,
        margemServicoTotal: mensalidadeServico * margemServico,
        impostosLocacaoTotal: mensalidadeLocacao * impostosLocacao,
        margemLocacaoTotal: mensalidadeLocacao * margemLocacao,
        impostosTotal: (mensalidadeServico * impostosServico) + (mensalidadeLocacao * impostosLocacao),
        margemTotal: (mensalidadeServico * margemServico) + (mensalidadeLocacao * margemLocacao),
        paybackFinanceiro: input.prazoMeses,
        paybackOperacional: totalCapex / (parcelaPMTTotal + (mensalidadeLocacao * margemLocacao))
    };
};
