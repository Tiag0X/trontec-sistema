import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/src/components/ui/table';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Button } from '@/src/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from '@/src/components/ui/dialog';
import { api } from '../../services/api';
export interface Equipamento {
    id: string;
    nome: string;
    custoAquisicao: number;
    vidaUtilMeses: number;
    manutencaoMensalPercentual: number;
}
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Package, Smartphone, Shield, Search } from 'lucide-react';

const schema = z.object({
    nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
    custoAquisicao: z.number().min(0, 'Custo deve ser positivo'),
    vidaUtilMeses: z.number().int().min(1, 'Vida útil deve ser de pelo menos 1 mês'),
    manutencaoMensalPercentual: z.number().min(0).max(100, 'Percentual inválido'),
});

type FormData = z.infer<typeof schema>;

const EquipamentosPage: React.FC = () => {
    const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const fetchEquipamentos = async () => {
        try {
            const data = await api.getEquipamentos();
            setEquipamentos(data);
        } catch (error) {
            toast.error('Erro ao buscar equipamentos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEquipamentos();
    }, []);

    const onSubmit = async (data: FormData) => {
        try {
            if (editingId) {
                await api.updateEquipamento(editingId, data);
                toast.success('Equipamento atualizado');
            } else {
                await api.createEquipamento(data);
                toast.success('Equipamento cadastrado');
            }
            setIsOpen(false);
            setEditingId(null);
            reset();
            fetchEquipamentos();
        } catch (error) {
            toast.error('Erro ao salvar equipamento');
        }
    };

    const handleEdit = (eq: Equipamento) => {
        setEditingId(eq.id);
        reset({
            nome: eq.nome,
            custoAquisicao: eq.custoAquisicao,
            vidaUtilMeses: eq.vidaUtilMeses,
            manutencaoMensalPercentual: eq.manutencaoMensalPercentual,
        });
        setIsOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Deseja realmente excluir este item?')) {
            try {
                await api.deleteEquipamento(id);
                toast.success('Equipamento excluído');
                fetchEquipamentos();
            } catch (error) {
                toast.error('Erro ao excluir');
            }
        }
    };

    const filtered = equipamentos.filter(e => e.nome.toLowerCase().includes(searchTerm.toLowerCase()));

    if (loading) return <div className="p-8 text-center text-slate-500">Carregando equipamentos...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-brand-dark">Catálogo de Equipamentos</h2>
                    <p className="text-slate-500">Gerencie os ativos utilizados na precificação.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input 
                            placeholder="Buscar equipamento..." 
                            className="pl-9 w-full sm:w-64 border-slate-300 focus:border-brand-blue focus:ring-brand-blue" 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                        />
                    </div>
                    <Dialog open={isOpen} onOpenChange={(open) => {
                        setIsOpen(open);
                        if (!open) {
                            setEditingId(null);
                            reset({ nome: '', custoAquisicao: 0, vidaUtilMeses: 0, manutencaoMensalPercentual: 0 });
                        }
                    }}>
                        <DialogTrigger
                            render={<Button className="bg-brand-blue hover:bg-blue-700 text-white flex items-center gap-2" />}
                        >
                            <Plus className="w-4 h-4" /> Novo Equipamento
                        </DialogTrigger>
                        <DialogContent className="bg-white border-slate-200 sm:max-w-[500px] p-0">
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <DialogHeader className="p-6 border-b border-slate-100 bg-slate-50/50">
                                    <DialogTitle className="text-lg font-black text-brand-dark flex items-center gap-2">
                                        {editingId ? <Pencil className="w-5 h-5 text-brand-blue" /> : <Plus className="w-5 h-5 text-brand-blue" />}
                                        {editingId ? 'Editar Equipamento' : 'Novo Equipamento'}
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-500 text-sm">
                                        Preencha os dados técnicos para o cálculo financeiro.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="p-6 space-y-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Nome do Equipamento</Label>
                                        <Input className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('nome')} />
                                        {errors.nome && <p className="text-xs text-red-500">{errors.nome.message}</p>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-slate-700">Custo de Aquisição (R$)</Label>
                                            <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('custoAquisicao', { valueAsNumber: true })} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-bold text-slate-700">Vida Útil (Meses)</Label>
                                            <Input type="number" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('vidaUtilMeses', { valueAsNumber: true })} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-bold text-slate-700">Taxa de Manutenção (%/mês)</Label>
                                        <Input type="number" step="0.01" className="border-slate-300 focus:border-brand-blue focus:ring-brand-blue" {...register('manutencaoMensalPercentual', { valueAsNumber: true })} />
                                    </div>
                                </div>
                                <DialogFooter className="p-6 border-t border-slate-100 bg-slate-50/50">
                                    <Button type="button" variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-100" onClick={() => setIsOpen(false)}>Cancelar</Button>
                                    <Button type="submit" className="bg-brand-blue hover:bg-blue-700 text-white">Salvar Alterações</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                <Table>
                    <TableHeader className="bg-slate-50 border-b border-slate-200">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="font-bold text-slate-600">Equipamento</TableHead>
                            <TableHead className="font-bold text-slate-600 text-right">Custo Aquisição</TableHead>
                            <TableHead className="font-bold text-slate-600 text-right">Vida Útil</TableHead>
                            <TableHead className="font-bold text-slate-600 text-right">Depreciação/Mês</TableHead>
                            <TableHead className="text-right w-[100px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-8 text-center text-slate-500">Nenhum equipamento encontrado.</TableCell>
                            </TableRow>
                        ) : filtered.map((eq) => (
                            <TableRow key={eq.id} className="group hover:bg-slate-50 transition-colors">
                                <TableCell className="py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-lg text-slate-500">
                                            <Smartphone className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-brand-dark">{eq.nome}</p>
                                            <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-500">
                                                <Shield className="w-3 h-3" />
                                                <span>ID: {eq.id.slice(0, 8)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right font-bold text-slate-700">
                                    R$ {eq.custoAquisicao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </TableCell>
                                <TableCell className="text-right font-bold text-slate-700">
                                    {eq.vidaUtilMeses} <span className="text-xs text-slate-500 font-normal">meses</span>
                                </TableCell>
                                <TableCell className="text-right font-bold text-brand-blue">
                                    R$ {(eq.custoAquisicao / eq.vidaUtilMeses).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(eq)} className="h-8 w-8 text-slate-400 hover:text-brand-blue hover:bg-blue-50">
                                            <Pencil className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(eq.id)} className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default EquipamentosPage;
