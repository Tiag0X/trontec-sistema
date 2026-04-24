import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Button } from '@/src/components/ui/button';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { Settings, Percent, Wallet, Save, HelpCircle } from 'lucide-react';

const helpStyles = "text-xs text-slate-400 flex items-start gap-1 mt-1 leading-relaxed";

const ServicoLegends: React.FC = () => (
    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 space-y-3 text-xs text-slate-600">
        <h4 className="font-bold text-blue-700 flex items-center gap-1">📋 Mão de Obra Direta (MoD)</h4>
        <p><strong>É:</strong> Salários, encargos e benefícios dos técnicos que instalam e dão suporte aos equipamentos.</p>
        <p><strong>Exemplo:</strong> Técnico com salário de R$ 3.000 + 80% encargos = R$ 5.400/mês. Se atender 10 clientes, rateia R$ 540/cliente.</p>
        <p><strong>Influencia:</strong> Quanto mais técnicos necessários ou quanto maior o salário da região, maior o valor do serviço.</p>

        <h4 className="font-bold text-blue-700 flex items-center gap-1 mt-3">📋 Custos Diretos de Operação</h4>
        <p><strong>É:</strong> Despesas diretamente ligadas ao atendimento: deslocamento, alimentação, comunicação, EPIs, ferramentas.</p>
        <p><strong>Exemplo:</strong> R$ 50 de deslocamento + R$ 30 de refeição + R$ 20 de EPI por visita. Com 4 visitas/mês = R$ 400/mês por cliente.</p>
        <p><strong>Influencia:</strong> Quanto mais distante o cliente ou mais visitas forem necessárias, maior este custo.</p>

        <h4 className="font-bold text-blue-700 flex items-center gap-1 mt-3">📋 Rateio de Despesas Fixas</h4>
        <p><strong>É:</strong> Aluguel, administrativo, TI, contabilidade — custos que existem mesmo sem serviço.</p>
        <p><strong>Exemplo:</strong> Despesas fixas de R$ 20.000/mês ÷ 50 clientes ativos = R$ 400/mês de rateio por cliente.</p>
        <p><strong>Influencia:</strong> Rateio proporcional do custo de manter a empresa operando.</p>

        <h4 className="font-bold text-blue-700 flex items-center gap-1 mt-3">📋 Tributos e Margem</h4>
        <p><strong>É:</strong> Impostos (ISS ~5%) e margem de lucro desejada.</p>
        <p><strong>Exemplo:</strong> Custo total R$ 1.000 + 5% ISS + 20% margem = R$ 1.000 ÷ (1 - 0,05 - 0,20) = R$ 1.333,33</p>
        <p><strong>Influencia:</strong> Estes percentuais são aplicados sobre o custo total para chegar ao preço de venda.</p>
    </div>
);

const LocacaoLegends: React.FC = () => (
    <div className="bg-green-50 border border-green-100 rounded-lg p-4 space-y-3 text-xs text-slate-600">
        <h4 className="font-bold text-green-700 flex items-center gap-1">📋 Custo Capital (WACC)</h4>
        <p><strong>É:</strong> Taxa de juros mensal que representa o custo de financiar a compra dos equipamentos.</p>
        <p><strong>Exemplo:</strong> Capex R$ 10.000, taxa 1,5% ao mês, prazo 36 meses → PMT = R$ 355,89/mês</p>
        <p><strong>Influencia:</strong> Quanto maior a taxa, maior a parcela mensal para recuperar o investimento (PMT).</p>

        <h4 className="font-bold text-green-700 flex items-center gap-1 mt-3">📋 Prazo Padrão (Meses)</h4>
        <p><strong>É:</strong> Tempo total do contrato de locação para amortização do capital investido.</p>
        <p><strong>Exemplo:</strong> Mesmo capex R$ 10.000: prazo 24 meses → PMT R$ 489,73. Prazo 48 meses → PMT R$ 276,70</p>
        <p><strong>Influencia:</strong> Prazo maior = parcelas menores, mas mais juros totais pagos.</p>

        <h4 className="font-bold text-green-700 flex items-center gap-1 mt-3">📋 Risco / Perdas (%)</h4>
        <p><strong>É:</strong> Percentual para cobrir inadimplência, furtos, avarias e imprevistos.</p>
        <p><strong>Exemplo:</strong> PMT R$ 355 + Manutenção R$ 50 = R$ 405 base × 3% risco = R$ 12,15/mês de reserva</p>
        <p><strong>Influencia:</strong> Áreas de risco alto (bairros violentos, clientes problemáticos) devem ter percentual maior.</p>

        <h4 className="font-bold text-green-700 flex items-center gap-1 mt-3">📋 Manutenção / Reposição (%)</h4>
        <p><strong>É:</strong> Fundo mensal para trocar equipamentos com defeito, peças desgastadas e imprevistos operacionais.</p>
        <p><strong>Exemplo:</strong> Capex R$ 10.000 × 1% manutenção = R$ 100/mês de reserva. Em 12 meses = R$ 1.200 para imprevistos.</p>
        <p><strong>Influencia:</strong> Equipamentos mais caros ou com vida útil menor precisam de fundo maior.</p>

        <h4 className="font-bold text-green-700 flex items-center gap-1 mt-3">📋 Tributos e Margem</h4>
        <p><strong>É:</strong> Impostos sobre locação (Simples, ISS) e margem de lucro desejada.</p>
        <p><strong>Exemplo:</strong> Custo base R$ 500 + 5% impostos + 20% margem = R$ 500 ÷ (1 - 0,05 - 0,20) = R$ 666,67</p>
        <p><strong>Influencia:</strong> Estes percentuais são aplicados sobre o custo base para chegar ao preço de locação.</p>
    </div>
);

const schema = z.object({
    maoDeObraDireta: z.number().min(0),
    custosDiretos: z.number().min(0),
    rateioDespesasFixas: z.number().min(0),
    impostosServico: z.number().min(0).max(1),
    margemAlvoServico: z.number().min(0).max(1),

    impostosLocacao: z.number().min(0).max(1),
    margemAlvoLocacao: z.number().min(0).max(1),
    riscoPerdas: z.number().min(0).max(1),
    manutencaoGlobal: z.number().min(0).max(1),
    custoCapitalMensal: z.number().min(0).max(0.1),
    prazoContratoMeses: z.number().int().min(1).max(120),
});

type FormData = z.infer<typeof schema>;

const ParametrosPage: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [showServicoLegends, setShowServicoLegends] = useState(false);
    const [showLocacaoLegends, setShowLocacaoLegends] = useState(false);
    const { register, handleSubmit, reset, formState: { isDirty } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    useEffect(() => {
        const fetchParams = async () => {
            try {
                const data = await api.getParametros();
                reset(data);
            } catch (error) {
                toast.error('Erro ao buscar parâmetros');
            } finally {
                setLoading(false);
            }
        };
        fetchParams();
    }, [reset]);

    const onSubmit = async (data: FormData) => {
        try {
            await api.updateParametros(data);
            toast.success('Parâmetros salvos com sucesso!');
            reset(data);
        } catch (error) {
            toast.error('Erro ao salvar parâmetros');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Carregando parâmetros...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-brand-dark">Parâmetros Globais</h2>
                    <p className="text-slate-500">Configurações base para o cálculo de propostas.</p>
                </div>
                <Button 
                    onClick={handleSubmit(onSubmit)}
                    disabled={!isDirty}
                    className="bg-brand-blue hover:bg-blue-700 text-white w-full sm:w-auto flex items-center gap-2"
                >
                    <Save className="w-4 h-4" /> Salvar Parâmetros
                </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* SERVIÇO */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                        <h3 className="font-bold text-brand-dark flex items-center gap-2">
                            <Percent className="w-4 h-4 text-brand-blue" /> Composição de Serviço
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowServicoLegends(!showServicoLegends)}
                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                        >
                            <HelpCircle className="w-3 h-3" /> {showServicoLegends ? 'Ocultar' : 'Ver'} explicações
                        </button>
                    </div>
                    {showServicoLegends && <ServicoLegends />}
                    <div className="p-6 space-y-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-700">Mão de Obra Direta (MoD)</Label>
                            <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('maoDeObraDireta', { valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-700">Custos Diretos de Operação</Label>
                            <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('custosDiretos', { valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-700">Rateio de Despesas Fixas</Label>
                            <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('rateioDespesasFixas', { valueAsNumber: true })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Tributos (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('impostosServico', { valueAsNumber: true })} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Margem (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('margemAlvoServico', { valueAsNumber: true })} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* LOCAÇÃO */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                        <h3 className="font-bold text-brand-dark flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-brand-blue" /> Composição de Locação
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowLocacaoLegends(!showLocacaoLegends)}
                            className="text-xs text-green-600 hover:text-green-800 flex items-center gap-1 font-medium"
                        >
                            <HelpCircle className="w-3 h-3" /> {showLocacaoLegends ? 'Ocultar' : 'Ver'} explicações
                        </button>
                    </div>
                    {showLocacaoLegends && <LocacaoLegends />}
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Custo Capital (WACC)</Label>
                                <Input type="number" step="0.001" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('custoCapitalMensal', { valueAsNumber: true })} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Prazo Padrão (Meses)</Label>
                                <Input type="number" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('prazoContratoMeses', { valueAsNumber: true })} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Risco / Perdas (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('riscoPerdas', { valueAsNumber: true })} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Manutenção / Reposição (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('manutencaoGlobal', { valueAsNumber: true })} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Tributos (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('impostosLocacao', { valueAsNumber: true })} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-slate-700">Margem (%)</Label>
                                <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('margemAlvoLocacao', { valueAsNumber: true })} />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ParametrosPage;
