import React, { useEffect, useState, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Button } from '@/src/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/src/components/ui/table';
import { api } from '../../services/api';
import { type Equipamento } from './Equipamentos';
import { LeadData, ClientData } from '../../types';
export interface Parametros {
    id: string;
    maoDeObraDireta: number;
    custosDiretos: number;
    rateioDespesasFixas: number;
    impostosServico: number;
    margemAlvoServico: number;
    impostosLocacao: number;
    margemAlvoLocacao: number;
    riscoPerdas: number;
    manutencaoGlobal: number;
    custoCapitalMensal: number;
    prazoContratoMeses: number;
}
import { calculatePricing } from '@/src/lib/pricing';
import { toast } from 'sonner';
import {
    Plus,
    Trash2,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    FileSearch,
    Calculator,
    User
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const schema = z.object({
    clienteId: z.string().min(1, 'Selecione um cliente/lead'),
    cliente: z.string().min(2, 'Nome do cliente é obrigatório'),
    prazoMeses: z.number().int().min(1, 'Prazo é obrigatório'),
    items: z.array(z.object({
        equipamentoId: z.string(),
        quantidade: z.number().min(1)
    })).min(1, 'Selecione ao menos um equipamento'),
    nomeSimulacao: z.string().optional(),
    unidade: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const OrcamentosPage: React.FC = () => {
    const [step, setStep] = useState(1);
    const [params, setParams] = useState<Parametros | null>(null);
    const [catalogo, setCatalogo] = useState<Equipamento[]>([]);
    const [leads, setLeads] = useState<LeadData[]>([]);
    const [clients, setClients] = useState<ClientData[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [pastSimulations, setPastSimulations] = useState<any[]>([]);
    const [editingSimId, setEditingSimId] = useState<string | null>(null);

    const { register, control, watch, reset, setValue, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: { items: [], prazoMeses: 36, clienteId: '', cliente: '', nomeSimulacao: '', unidade: '' }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    const watchAll = watch();
    const clienteIdField = register('clienteId');

    const formatCurrency = (value?: number) => {
        return (value ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    };

    const formatPercentage = (value?: number) => {
        const normalized = typeof value === 'number' ? (value > 1 ? value : value * 100) : 0;
        return normalized.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [p, e, l, c] = await Promise.all([
                    api.getParametros(), 
                    api.getEquipamentos(),
                    api.getLeads(),
                    api.getClients()
                ]);
                setParams(p);
                setCatalogo(e);
                setLeads(l);
                setClients(c);
                reset({
                    ...watchAll,
                    prazoMeses: p.prazoContratoMeses
                });
            } catch (error) {
                toast.error('Erro ao carregar dados básicos');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleClienteSelect = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = e.target.value;
        setValue('clienteId', id);
        setEditingSimId(null);
        setPastSimulations([]);
        
        if (!id) {
            setValue('cliente', '');
            return;
        }

        const [type, actualId] = id.split('::');
        
        if (type === 'lead') {
            const lead = leads.find(l => l.id === actualId);
            if (lead) {
                setValue('cliente', lead.name);
            }
            // Buscar simulações anteriores
            api.getPricingSimulations({ leadId: actualId }).then(setPastSimulations);
        } else if (type === 'client') {
            const client = clients.find(c => c.id === actualId);
            if (client) {
                setValue('cliente', client.name);
            }
            // Buscar simulações anteriores
            api.getPricingSimulations({ clientId: actualId }).then(setPastSimulations);
        }
    };

    const handleLoadSimulation = (simId: string) => {
        const sim = pastSimulations.find(s => s.id === simId);
        if (!sim) return;

        try {
            const data = JSON.parse(sim.data);
            const inputs = data.inputs;
            
            // Re-mapear itens para o formato do react-hook-form
            reset({
                ...inputs,
                clienteId: watchAll.clienteId, // Preservar o ID do seletor
                cliente: watchAll.cliente      // Preservar o nome
            });
            
            setEditingSimId(sim.id);
            toast.success('Simulação carregada com sucesso!');
        } catch (error) {
            toast.error('Erro ao carregar dados da simulação');
        }
    };

    const pricing = useMemo(() => {
        if (!params || !watchAll.items.length) return null;

        const itemsCapex = watchAll.items.map(item => {
            const equ = catalogo.find(e => e.id === item.equipamentoId);
            if (!equ) return { custoAquisicao: 0, manutencaoMensalPercentual: 0 };
            return {
                custoAquisicao: (equ.custoAquisicao || 0) * (item.quantidade || 0),
                manutencaoMensalPercentual: equ.manutencaoMensalPercentual || 0
            };
        });

        return calculatePricing({
            maoDeObraDireta: params.maoDeObraDireta,
            custosDiretos: params.custosDiretos,
            rateioDespesasFixas: params.rateioDespesasFixas,
            impostosServico: params.impostosServico,
            margemServico: params.margemAlvoServico,
            itemsCapex,
            impostosLocacao: params.impostosLocacao,
            margemLocacao: params.margemAlvoLocacao,
            riscoPerdas: params.riscoPerdas,
            manutencaoGlobal: params.manutencaoGlobal,
            custoCapital: params.custoCapitalMensal,
            prazoMeses: watchAll.prazoMeses || params.prazoContratoMeses
        });
    }, [watchAll, params, catalogo]);

    const handleSaveSimulation = async () => {
        if (!pricing || !watchAll.clienteId) {
            toast.error('Selecione um cliente e adicione itens primeiro.');
            return;
        }

        const name = watchAll.nomeSimulacao || `Simulação ${new Date().toLocaleDateString('pt-BR')}`;
        const [type, actualId] = watchAll.clienteId.split('::');

        setSaving(true);
        try {
            const payload = {
                leadId: type === 'lead' ? actualId : undefined,
                clientId: type === 'client' ? actualId : undefined,
                name: name,
                data: {
                    inputs: watchAll,
                    results: pricing,
                    equipments: watchAll.items.map(item => {
                        const eq = catalogo.find(e => e.id === item.equipamentoId);
                        return { ...eq, quantidade: item.quantidade };
                    })
                }
            };

            if (editingSimId) {
                await api.updatePricingSimulation(editingSimId, {
                    name: payload.name,
                    data: payload.data
                });
                toast.success('Simulação atualizada com sucesso!');
            } else {
                const res = await api.savePricingSimulation(payload);
                setEditingSimId(res.id);
                toast.success('Simulação salva com sucesso!');
            }
            
            // Recarregar lista
            if (type === 'lead') api.getPricingSimulations({ leadId: actualId }).then(setPastSimulations);
            else api.getPricingSimulations({ clientId: actualId }).then(setPastSimulations);

        } catch (error) {
            toast.error('Erro ao salvar simulação');
        } finally {
            setSaving(false);
        }
    };

    const generateTechnicalReport = () => {
        if (!pricing) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Cabeçalho
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, 40, 'F');
        doc.setFontSize(22);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("MEMÓRIA DE CÁLCULO TÉCNICA", 15, 20);
        doc.setFontSize(10);
        doc.text(`PROJETO: ${watchAll.cliente.toUpperCase()}`, 15, 30);

        let currentY = 55;

        const addSection = (title: string, color: [number, number, number]) => {
            doc.setFillColor(...color);
            doc.rect(15, currentY, 4, 8, 'F');
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text(title, 23, currentY + 6);
            currentY += 15;
        };

        const addExplanaton = (label: string, value: string, text: string) => {
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(15, 23, 42);
            doc.text(label, 15, currentY);
            doc.text(value, pageWidth - 15, currentY, { align: 'right' });
            currentY += 6;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            const splitText = doc.splitTextToSize(text, pageWidth - 30);
            doc.text(splitText, 15, currentY);
            currentY += (splitText.length * 5) + 8;
        };

        // 01. Serviços
        addSection("01. SERVIÇOS ESPECIALIZADOS", [37, 99, 235]);
        addExplanaton(
            "CUSTO BASE (MOD/OP)",
            `R$ ${pricing.custoBaseServico.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Representa o custo puro da operação, incluindo Mão de Obra Direta (salários e encargos) e custos de operação do contrato."
        );
        addExplanaton(
            "IMPOSTOS SOBRE SERVIÇO",
            `R$ ${pricing.impostosServicoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Tributos incidentes sobre a nota de serviço (ISS, PIS, COFINS, etc), calculados sobre o faturamento bruto."
        );
        addExplanaton(
            "MARGEM DE LUCRO (SERVIÇO)",
            `R$ ${pricing.margemServicoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Resultado líquido projetado para a empresa sobre a prestação dos serviços especializados."
        );

        currentY += 10;

        // 02. Locação
        addSection("02. LOCAÇÃO DE INFRAESTRUTURA", [22, 163, 74]);
        addExplanaton(
            "AMORTIZAÇÃO DE CAPITAL",
            `R$ ${pricing.parcelaPMTTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Parcela mensal para retorno do investimento (PMT), calculada via sistema financeiro para amortizar o Capex total no prazo escolhido."
        );
        addExplanaton(
            "MANUTENÇÃO & RISCO",
            `R$ ${((pricing.manutencaoTotal || 0) + (pricing.riscoTotal || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Provisão para desgaste técnico individual dos ativos, logística de reposição e fundo de reserva para sinistros ou perdas."
        );
        addExplanaton(
            "IMPOSTOS (LOCAÇÃO)",
            `R$ ${pricing.impostosLocacaoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Tributação específica sobre a receita de locação de bens móveis, provisionada conforme legislação vigente."
        );
        addExplanaton(
            "MARGEM DE LUCRO (LOCAÇÃO)",
            `R$ ${pricing.margemLocacaoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            "Ganho real sobre a gestão do ativo e risco de capital investido na infraestrutura do cliente."
        );

        currentY += 10;

        // 03. Payback
        addSection("03. ANÁLISE DE RETORNO (PAYBACK)", [245, 158, 11]);
        addExplanaton(
            "PAYBACK FINANCEIRO",
            `${pricing.paybackFinanceiro} meses`,
            "Reflete o tempo total de amortização contratual. Indica o prazo necessário para o retorno integral do Capex via parcelas fixas de locação."
        );
        addExplanaton(
            "PAYBACK OPERACIONAL (BREAK-EVEN)",
            `${pricing.paybackOperacional.toFixed(1)} meses`,
            "Ponto de equilíbrio real do investimento. Considera a soma da Amortização e da Margem Líquida da Locação como fluxo de retorno mensal."
        );

        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("Emitido por Autonexus Pricing System - Relatório de Auditoria Técnica", pageWidth / 2, 285, { align: 'center' });

        doc.save(`Relatorio_Tecnico_${watchAll.cliente.replace(/\s/g, '_')}.pdf`);
        toast.success('Relatório Técnico gerado!');
    };

    const generatePDF = () => {
        if (!pricing || !params) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Header
        doc.setFillColor(15, 23, 42); // Slate 900
        doc.rect(0, 0, pageWidth, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("PROPOSTA COMERCIAL", 15, 20);
        doc.setFontSize(10);
        doc.text(`REF: ${watchAll.cliente.toUpperCase()} - PORTARIA VIRTUAL`, 15, 30);

        // Dados Projeto
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(14);
        doc.text("DADOS DO PROJETO", 15, 55);
        doc.setDrawColor(15, 23, 42);
        doc.setLineWidth(0.5);
        doc.line(15, 57, 70, 57);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Cliente: ${watchAll.cliente}`, 15, 65);
        doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, 15, 72);
        doc.text(`Prazo Contrato: ${watchAll.prazoMeses} Meses`, 15, 79);

        // Tabela Equipamentos
        autoTable(doc, {
            startY: 88,
            head: [['Equipamento', 'Qtd', 'Custo Unitário', 'Subtotal']],
            body: watchAll.items.map(item => {
                const eq = catalogo.find(e => e.id === item.equipamentoId);
                return [
                    eq?.nome || '',
                    item.quantidade,
                    `R$ ${eq?.custoAquisicao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                    `R$ ${((eq?.custoAquisicao || 0) * item.quantidade).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                ];
            }),
            headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            styles: { fontSize: 9, cellPadding: 3 },
        });

        const finalY = (doc as any).lastAutoTable.finalY + 15;

        // Resumo
        doc.setFont("helvetica", "bold");
        doc.text("RESUMO DO INVESTIMENTO MENSAL", 15, finalY);
        doc.line(15, finalY + 2, 90, finalY + 2);

        doc.setFont("helvetica", "normal");
        doc.text("Serviços Especializados (MoD + Op + Rateio):", 15, finalY + 12);
        doc.text(`R$ ${pricing.mensalidadeServico.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 160, finalY + 12, { align: 'right' });

        doc.text("Locação de Infraestrutura (Amort + Manut + Risco):", 15, finalY + 19);
        doc.text(`R$ ${pricing.mensalidadeLocacao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 160, finalY + 19, { align: 'right' });

        doc.setLineWidth(0.3);
        doc.line(15, finalY + 24, 160, finalY + 24);

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("MENSALIDADE TOTAL GERAL:", 15, finalY + 32);
        doc.text(`R$ ${pricing.mensalidadeTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 160, finalY + 32, { align: 'right' });

        // Footer
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("Autonexus Pricing System - v1.1.0-GRANULAR", pageWidth / 2, 285, { align: 'center' });

        doc.save(`Proposta_${watchAll.cliente.replace(/\s/g, '_')}.pdf`);
        toast.success('PDF Gerado com sucesso!');
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Carregando simulador...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-brand-dark">Simulador Comercial</h2>
                    <p className="text-slate-500">Engenharia de preços para propostas e contratos.</p>
                </div>
                <div className="flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                step === s ? 'bg-brand-blue text-white' : 
                                step > s ? 'bg-blue-100 text-brand-blue' : 'bg-slate-100 text-slate-400'
                            }`}>
                                {s}
                            </div>
                            {s < 3 && <div className={`w-8 h-1 mx-1 rounded-full ${step > s ? 'bg-blue-100' : 'bg-slate-100'}`} />}
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-6">
                    {step === 1 && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-brand-dark flex items-center gap-2">
                                    <User className="w-4 h-4 text-brand-blue" /> Identificação do Projeto
                                </h3>
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Cliente / Lead</Label>
                                        <select 
                                            className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:border-brand-blue focus:ring-brand-blue outline-none"
                                            name={clienteIdField.name}
                                            ref={clienteIdField.ref}
                                            onBlur={clienteIdField.onBlur}
                                            value={watchAll.clienteId || ''}
                                            onChange={(e) => {
                                                clienteIdField.onChange(e);
                                                handleClienteSelect(e);
                                            }}
                                        >
                                            <option value="">-- Selecione o Lead --</option>
                                            {leads.length > 0 && (
                                                <optgroup label="Leads (Oportunidades)">
                                                    {leads.map(l => (
                                                        <option key={`lead::${l.id}`} value={`lead::${l.id}`}>{l.name}</option>
                                                    ))}
                                                </optgroup>
                                            )}
                                        </select>
                                        {errors.clienteId && <p className="text-xs text-red-500">{errors.clienteId.message}</p>}
                                    </div>

                                    {pastSimulations.length > 0 && (
                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-slate-700">Carregar Simulação Anterior</Label>
                                            <select 
                                                className="w-full bg-blue-50 border border-blue-200 rounded-md px-3 py-2 text-sm focus:border-brand-blue outline-none"
                                                onChange={(e) => handleLoadSimulation(e.target.value)}
                                                value={editingSimId || ''}
                                            >
                                                <option value="">-- Selecione para editar --</option>
                                                {pastSimulations.map(s => (
                                                    <option key={s.id} value={s.id}>{s.name} ({new Date(s.createdAt).toLocaleDateString('pt-BR')})</option>
                                                ))}
                                            </select>
                                            <p className="text-[10px] text-blue-600 font-medium">Ao selecionar, os itens serão carregados para edição.</p>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Razão Social (Auto-preenchido)</Label>
                                        <Input className="border-slate-300 bg-slate-50 uppercase text-slate-500" placeholder="Nome do lead" {...register('cliente')} readOnly />
                                        {errors.cliente && <p className="text-xs text-red-500">{errors.cliente.message}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Unidade / Condomínio</Label>
                                        <Input className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue w-full" placeholder="Ex: Torre A / Bloco 2" {...register('unidade')} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Prazo do Contrato (Meses)</Label>
                                        <Input type="number" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue w-full" {...register('prazoMeses', { valueAsNumber: true })} />
                                        {errors.prazoMeses && <p className="text-xs text-red-500">{errors.prazoMeses.message}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Nome desta Simulação</Label>
                                        <Input className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue w-full" placeholder="Ex: Proposta Básica 2024" {...register('nomeSimulacao')} />
                                    </div>
                                </div>
                                <div className="pt-4 flex justify-end gap-2">
                                    {editingSimId && (
                                        <Button variant="ghost" onClick={() => {
                                            setEditingSimId(null);
                                            reset({ items: [], prazoMeses: params?.prazoContratoMeses || 36, clienteId: watchAll.clienteId, cliente: watchAll.cliente, nomeSimulacao: '', unidade: '' });
                                            toast.info('Modo de edição desativado. Agora criando nova simulação.');
                                        }} className="text-slate-500">
                                            Nova Simulação
                                        </Button>
                                    )}
                                    <Button onClick={() => setStep(2)} className="bg-brand-blue hover:bg-blue-700 text-white flex items-center gap-2">
                                        Configurar Ativos <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-brand-dark flex items-center gap-2">
                                    <Calculator className="w-4 h-4 text-brand-blue" /> Equipamentos & Infraestrutura
                                </h3>
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="flex flex-col sm:flex-row gap-4 items-end bg-slate-50 p-4 rounded-lg border border-slate-200">
                                    <div className="flex-1 w-full space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Buscar no Catálogo</Label>
                                        <select id="item-select" className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:border-brand-blue focus:ring-brand-blue outline-none">
                                            <option value="">Selecione um equipamento...</option>
                                            {catalogo.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
                                        </select>
                                    </div>
                                    <Button type="button" variant="outline" className="w-full sm:w-auto text-brand-blue border-brand-blue hover:bg-blue-50" onClick={() => {
                                        const sel = document.getElementById('item-select') as HTMLSelectElement;
                                        if (!sel.value) return;
                                        append({ equipamentoId: sel.value, quantidade: 1 });
                                    }}>
                                        <Plus className="w-4 h-4 mr-2" /> Adicionar
                                    </Button>
                                </div>

                                <div className="border border-slate-200 rounded-lg overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-slate-50">
                                            <TableRow>
                                                <TableHead className="font-bold text-slate-600">Equipamento</TableHead>
                                                <TableHead className="font-bold text-slate-600 w-24">Qtd</TableHead>
                                                <TableHead className="font-bold text-slate-600 text-right">Custo</TableHead>
                                                <TableHead className="w-16"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {fields.map((field, index) => {
                                                const eq = catalogo.find(e => e.id === watchAll.items[index]?.equipamentoId);
                                                return (
                                                    <TableRow key={field.id}>
                                                        <TableCell className="font-medium text-slate-700">{eq?.nome}</TableCell>
                                                        <TableCell>
                                                            <Input type="number" className="h-8 border-slate-300 w-20 text-center" {...register(`items.${index}.quantidade` as const, { valueAsNumber: true })} />
                                                        </TableCell>
                                                        <TableCell className="text-right font-bold text-slate-700">
                                                            R$ {((eq?.custoAquisicao || 0) * (watchAll.items[index]?.quantidade || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <Button variant="ghost" size="icon" onClick={() => remove(index)} className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>

                                <div className="pt-4 flex justify-between">
                                    <Button variant="outline" onClick={() => setStep(1)} className="text-slate-600 border-slate-300 hover:bg-slate-50 flex items-center gap-2">
                                        <ArrowLeft className="w-4 h-4" /> Revisar Identificação
                                    </Button>
                                    <Button onClick={() => setStep(3)} className="bg-brand-blue hover:bg-blue-700 text-white flex items-center gap-2">
                                        Revisar Números <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-brand-dark flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-brand-blue" /> Validação da Proposta
                                </h3>
                            </div>
                            <div className="p-6 space-y-8">
                                <div className="space-y-8">
                                    {/* SEÇÃO 1: SERVIÇOS ESPECIALIZADOS */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold text-brand-dark uppercase tracking-wider flex items-center gap-2">
                                            <div className="w-1.5 h-4 bg-brand-blue rounded-full" />
                                            01. Serviços Especializados
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Custo Base (MOD/Op)</span>
                                                <p className="text-lg font-bold text-slate-800 mt-1">R$ {pricing?.custoBaseServico.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Impostos (Serviço)</span>
                                                <p className="text-lg font-bold text-red-600 mt-1">R$ {pricing?.impostosServicoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                                <span className="text-xs font-bold text-blue-600 uppercase">Margem (Serviço)</span>
                                                <p className="text-lg font-bold text-brand-blue mt-1">R$ {pricing?.margemServicoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* SEÇÃO 2: LOCAÇÃO DE INFRAESTRUTURA */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold text-brand-dark uppercase tracking-wider flex items-center gap-2">
                                            <div className="w-1.5 h-4 bg-emerald-500 rounded-full" />
                                            02. Locação de Infraestrutura
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Amortização</span>
                                                <p className="text-lg font-bold text-slate-800 mt-1">R$ {pricing?.parcelaPMTTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Manut. & Risco</span>
                                                <p className="text-lg font-bold text-slate-800 mt-1">R$ {((pricing?.manutencaoTotal || 0) + (pricing?.riscoTotal || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                <span className="text-xs font-bold text-slate-500 uppercase">Impostos (Loc.)</span>
                                                <p className="text-lg font-bold text-red-600 mt-1">R$ {pricing?.impostosLocacaoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                            <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                                                <span className="text-xs font-bold text-emerald-600 uppercase">Margem (Loc.)</span>
                                                <p className="text-lg font-bold text-emerald-600 mt-1">R$ {pricing?.margemLocacaoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                        </div>

                                        {/* INDICADORES DE PAYBACK */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                                            <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-amber-600 uppercase">Payback Financeiro</span>
                                                    <ShieldCheck className="w-4 h-4 text-amber-500" />
                                                </div>
                                                <p className="text-lg font-bold text-amber-700 mt-1">{pricing?.paybackFinanceiro} <span className="text-sm font-normal">meses</span></p>
                                                <p className="text-xs text-amber-600/80 mt-1">Tempo total de amortização do capital (Prazo do Contrato).</p>
                                            </div>
                                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-indigo-600 uppercase">Payback Operacional</span>
                                                    <Calculator className="w-4 h-4 text-indigo-500" />
                                                </div>
                                                <p className="text-lg font-bold text-indigo-700 mt-1">{pricing?.paybackOperacional.toFixed(1)} <span className="text-sm font-normal">meses</span></p>
                                                <p className="text-xs text-indigo-600/80 mt-1">Equilíbrio real considerando Amortização + Margem Líquida.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 flex items-start gap-4">
                                    <div className="p-3 bg-white rounded-full text-brand-blue shadow-sm">
                                        <Calculator className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-brand-dark">Engenharia de Preços Validada</h3>
                                        <p className="text-sm text-slate-600 mt-1">A separação fiscal e a precificação granular foram processadas com sucesso para o cenário de {watchAll.prazoMeses} meses.</p>
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-slate-100">
                                    <Button 
                                        variant="outline" 
                                        onClick={handleSaveSimulation} 
                                        disabled={saving}
                                        className="flex-1 text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        {saving ? 'Salvando...' : 'Salvar Simulação'}
                                    </Button>
                                    <Button onClick={generateTechnicalReport} variant="outline" className="flex-1 text-brand-blue border-brand-blue hover:bg-blue-50 flex items-center justify-center gap-2">
                                        <FileSearch className="w-4 h-4" />
                                        Relatório Técnico
                                    </Button>
                                    <Button onClick={generatePDF} className="flex-1 bg-brand-blue hover:bg-blue-700 text-white flex items-center justify-center gap-2">
                                        Exportar PDF Oficial
                                    </Button>
                                </div>
                                <div className="pt-4">
                                    <Button variant="ghost" onClick={() => setStep(2)} className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 flex items-center gap-2">
                                        <ArrowLeft className="w-4 h-4" /> Retornar aos Ativos
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Financial Preview Sidebar */}
                <div className="space-y-6 lg:sticky lg:top-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                            <h3 className="font-bold text-brand-dark text-sm uppercase tracking-wider">Preview em Tempo Real</h3>
                            <div className={`w-2 h-2 rounded-full ${pricing ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                        </div>
                        <div className="p-6 space-y-6">
                            {(watchAll.cliente || watchAll.unidade || watchAll.items.length > 0 || pricing) ? (
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Identificação</h4>
                                        <p className="font-bold text-slate-800 uppercase truncate">{watchAll.cliente || 'Selecione um cliente ou lead'}</p>
                                        <p className="text-sm text-slate-500 uppercase truncate">{watchAll.unidade || 'Informe a unidade / condomínio'}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Investimento (CAPEX)</h4>
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex justify-between items-center">
                                            <span className="text-sm font-medium text-slate-600">Total à Vista</span>
                                            <span className="text-xl font-bold text-brand-dark">R$ {formatCurrency(pricing?.totalCapex)}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ativos</span>
                                            <p className="text-lg font-bold text-slate-800 mt-1">{watchAll.items.length}</p>
                                        </div>
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prazo</span>
                                            <p className="text-lg font-bold text-slate-800 mt-1">{watchAll.prazoMeses || params?.prazoContratoMeses || 0} <span className="text-sm font-normal">meses</span></p>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Composição Mensal</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-slate-600">Serviços Especializados</span>
                                                <span className="font-bold text-slate-800">R$ {formatCurrency(pricing?.mensalidadeServico)}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-slate-600">Locação de Infra</span>
                                                <span className="font-bold text-slate-800">R$ {formatCurrency(pricing?.mensalidadeLocacao)}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="pt-4 mt-4 border-t border-slate-100">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mensalidade Projetada</span>
                                                <span className="text-3xl font-black text-brand-blue">
                                                    R$ {formatCurrency(pricing?.mensalidadeTotal)}
                                                </span>
                                            </div>
                                            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                                <p className="text-xs font-bold text-brand-blue text-center">MARGEM MÉDIA ESTIMADA: {formatPercentage(params?.margemAlvoServico)}% / {formatPercentage(params?.margemAlvoLocacao)}%</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="py-12 text-center space-y-4">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                                        <Calculator className="w-8 h-8" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 max-w-[200px] mx-auto">Preencha a identificação para visualizar o cálculo...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrcamentosPage;
