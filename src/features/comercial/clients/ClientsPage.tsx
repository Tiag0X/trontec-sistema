import React, { useEffect, useState } from 'react';
import { ClientManager } from '../../../components/ClientManager';
import { api } from '../../../lib/api';
import { ClientData, CompanyData, ProfessionalManagerData } from '../../../types';
import { Toaster, toast } from 'sonner';

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [companies, setCompanies] = useState<CompanyData[]>([]);
  const [professionalManagers, setProfessionalManagers] = useState<ProfessionalManagerData[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [clientsRes, companiesRes, managersRes, settingsRes] = await Promise.all([
        api.get('/clients'),
        api.get('/companies'),
        api.get('/professional-managers'),
        api.get('/settings')
      ]);
      setClients(clientsRes.data.items || []);
      setCompanies(companiesRes.data.items || []);
      setProfessionalManagers(managersRes.data.items || []);
      setSettings(settingsRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Erro ao carregar dados do sistema');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveClient = async (client: ClientData) => {
    try {
      if (client.id) {
        await api.put(`/clients/${client.id}`, client);
        toast.success('Cliente atualizado com sucesso!');
      } else {
        await api.post('/clients', client);
        toast.success('Novo cliente cadastrado!');
      }
      fetchData();
    } catch (err) {
      console.error('Save client error:', err);
      toast.error('Erro ao salvar cliente');
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Deseja realmente excluir este cliente e todos os seus vínculos?')) return;
    try {
      await api.delete(`/clients/${id}`);
      toast.success('Cliente removido da base');
      fetchData();
    } catch (err) {
      toast.error('Erro ao excluir cliente');
    }
  };

  const handleSaveManager = async (manager: ProfessionalManagerData) => {
    try {
      let res;
      if (manager.id) {
        res = await api.put(`/professional-managers/${manager.id}`, manager);
        toast.success('Síndico atualizado');
      } else {
        res = await api.post('/professional-managers', manager);
        toast.success('Síndico cadastrado');
      }
      fetchData();
      return res.data;
    } catch (err) {
      toast.error('Erro ao salvar síndico');
      throw err;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <Toaster position="top-right" />
      <div className="flex-1 flex min-h-0">
        <ClientManager 
          clients={clients} 
          companies={companies}
          professionalManagers={professionalManagers}
          contractTypes={settings?.contractTypes || []}
          settings={settings}
          clientsLoading={loading}
          onSaveClient={handleSaveClient}
          onDeleteClient={handleDeleteClient}
          onRefreshClients={fetchData}
          onSaveProfessionalManager={handleSaveManager}
        />
      </div>
    </div>
  );
}
