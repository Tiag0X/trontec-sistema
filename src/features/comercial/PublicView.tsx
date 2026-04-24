import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api.ts';
import { ProposalView } from '../../components/ProposalView.tsx';
import { ContractPrintView } from '../../components/ContractPrintView.tsx';
import { ProposalData, ContractData, CompanyData, ClientData } from '../../types';

export const PublicView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const id = searchParams.get('id');
  const mode = searchParams.get('mode') || 'proposal';
  
  const [proposal, setProposal] = useState<ProposalData | null>(null);
  const [contractData, setContractData] = useState<{
    contract: ContractData;
    company: CompanyData;
    client: ClientData;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError('Documento não identificado.');
        setLoading(false);
        return;
      }

      try {
        if (mode === 'contract') {
          // In Trontec system, when printing a contract from a temporary storage
          // it might be stored in the proposals table (ephemeral) or contracts table
          try {
            // Try fetching from ephemeral proposal storage first (used for temp PDF generation)
            const bundle = await api.getProposal(id) as any;
            if (bundle && bundle.contract) {
              const contract = bundle.contract;
              let client = bundle.client;
              let company = bundle.company;
              
              if (!client) {
                client = await api.getClient(contract.clientId);
              }
              if (!company) {
                const companies = await api.getCompanies();
                company = companies.find((c: CompanyData) => c.id === contract.companyId) || companies[0];
              }

              setContractData({
                contract,
                company,
                client
              });
            } else {
              throw new Error('Not a bundle');
            }
          } catch (e) {
            // Fallback to direct contract fetch if it's a persistent ID
            const contract = await api.getContract(id);
            const [client, companies] = await Promise.all([
              api.getClient(contract.clientId),
              api.getCompanies()
            ]);
            const company = companies.find(c => c.id === contract.companyId) || companies[0];
            setContractData({ contract, company, client });
          }
        } else {
          const data = await api.getProposal(id);
          setProposal(data as ProposalData);
        }
      } catch (err) {
        console.error('PublicView fetch error:', err);
        setError('Não foi possível carregar o documento. Verifique se o link está correto.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, mode]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Carregando documento...</p>
        </div>
      </div>
    );
  }

  if (error || (!proposal && !contractData)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Ops! Algo deu errado</h2>
          <p className="text-slate-600 mb-8">{error || 'Documento não encontrado.'}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="w-full bg-brand-blue text-white py-3 rounded-xl font-bold hover:bg-brand-blue-dark transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'contract' && contractData) {
    return (
      <ContractPrintView 
        contract={contractData.contract} 
        company={contractData.company} 
        client={contractData.client} 
      />
    );
  }

  if (proposal) {
    return (
      <ProposalView 
        proposal={proposal} 
        token={null} 
        isDownloading={false} 
        onDownloadPDF={() => {}} 
        onOpenLogin={() => window.location.href = '/login'}
      />
    );
  }

  return null;
};
