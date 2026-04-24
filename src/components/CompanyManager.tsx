import React, { useState } from 'react';
import { CompanyData } from '../types';
import { Plus, Building, Contact } from 'lucide-react';

interface CompanyManagerProps {
  companies: CompanyData[];
  companiesLoading: boolean;
  onSaveCompany: (company: CompanyData) => Promise<void>;
  onDeleteCompany: (id: string) => Promise<void>;
  onRefreshCompanies: () => void;
}

export const CompanyManager: React.FC<CompanyManagerProps> = ({
  companies,
  companiesLoading,
  onSaveCompany,
  onDeleteCompany,
  onRefreshCompanies,
}) => {
  const [currentCompany, setCurrentCompany] = useState<CompanyData | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentCompany) {
      await onSaveCompany(currentCompany);
      setCurrentCompany(null);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black text-brand-dark">Minhas Empresas (CNPJs)</h3>
          <p className="text-slate-500">Cadastre os CNPJs que você utiliza para emitir propostas e contratos.</p>
        </div>
        {!currentCompany && (
          <button
            onClick={() =>
              setCurrentCompany({
                id: '',
                legalName: '',
                tradeName: '',
                document: '',
                contact: '',
                notes: '',
                street: '',
                number: '',
                complement: '',
                neighborhood: '',
                city: '',
                state: '',
                zipCode: '',
                representativeName: '',
                representativeRole: '',
                representativeCpf: ''
              })
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-blue text-white hover:bg-brand-blue-dark font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> Nova Empresa
          </button>
        )}
      </div>

      {currentCompany ? (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm font-bold text-slate-700">
              Razão Social *
              <input
                value={currentCompany.legalName}
                onChange={(e) => setCurrentCompany({ ...currentCompany, legalName: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Nome Fantasia *
              <input
                value={currentCompany.tradeName}
                onChange={(e) => setCurrentCompany({ ...currentCompany, tradeName: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              CNPJ
              <input
                value={currentCompany.document}
                onChange={(e) => setCurrentCompany({ ...currentCompany, document: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Contato (Nome/Telefone/Email)
              <input
                value={currentCompany.contact}
                onChange={(e) => setCurrentCompany({ ...currentCompany, contact: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700 md:col-span-2">
              Observações
              <textarea
                value={currentCompany.notes}
                onChange={(e) => setCurrentCompany({ ...currentCompany, notes: e.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 min-h-24"
              />
            </label>
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentCompany(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-bold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700"
            >
              Salvar Empresa
            </button>
          </div>
        </form>
      ) : companiesLoading ? (
        <div className="text-slate-600 text-center py-10">Carregando empresas...</div>
      ) : companies.length === 0 ? (
        <div className="text-slate-600 text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
          <Building className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p>Nenhuma empresa cadastrada ainda.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-bold text-slate-700">Empresa (Razão Social / Fantasia)</th>
                <th className="px-6 py-3 font-bold text-slate-700">CNPJ</th>
                <th className="px-6 py-3 font-bold text-slate-700">Contato</th>
                <th className="px-6 py-3 font-bold text-slate-700 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((company) => (
                <tr key={company.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-brand-dark">{company.tradeName}</div>
                    <div className="text-slate-500 text-xs">{company.legalName}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{company.document || '-'}</td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-1"><Contact className="w-3 h-3" /> {company.contact || '-'}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setCurrentCompany(company)}
                        className="text-brand-blue hover:text-brand-blue-dark bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded text-xs font-bold transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => onDeleteCompany(company.id)}
                        className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded text-xs font-bold transition-colors"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
