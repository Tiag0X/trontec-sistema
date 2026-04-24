import React, { useEffect, useState } from 'react';
import { ProposalHistory } from '../../../components/ProposalHistory';
import { api } from '../../../lib/api';
import { ProposalSummary } from '../../../types';
import { Toaster, toast } from 'sonner';

export default function ProposalsPage() {
  const [summaries, setSummaries] = useState<ProposalSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSummaries = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/proposals/summary');
      setSummaries(data || []);
    } catch (err) {
      toast.error('Erro ao carregar propostas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummaries();
  }, []);

  return (
    <div className="h-full">
      <Toaster />
      <ProposalHistory
        summaries={summaries}
        loading={loading}
        error={null}
        token={null}
        currentProposalId={null}
        onRefresh={fetchSummaries}
        onLoadProposal={(id) => {
          window.location.href = `/proposal-view?id=${id}`;
        }}
        onDeleteProposal={(id) => {
          setSummaries(prev => prev.filter(s => s.id !== id));
        }}
      />
    </div>
  );
}
