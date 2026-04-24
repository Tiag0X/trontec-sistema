// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import { SettingsManager } from '../../../components/SettingsManager';
import { api } from '../../../lib/api';
import { toast, Toaster } from 'sonner';

export default function SettingsPage() {
  const [companies, setCompanies] = useState([]);
  const [settings, setSettings] = useState(null);
  const [companiesLoading, setCompaniesLoading] = useState(true);

  const fetchCompanies = useCallback(async () => {
    setCompaniesLoading(true);
    try {
      const { data } = await api.get('/companies');
      setCompanies(data.items || data || []);
    } catch {
      toast.error('Erro ao carregar empresas');
    } finally {
      setCompaniesLoading(false);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data);
    } catch {
      toast.error('Erro ao carregar configurações');
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
    fetchSettings();
  }, [fetchCompanies, fetchSettings]);

  const handleSaveCompany = async (company) => {
    try {
      if (company.id) {
        await api.put(`/companies/${company.id}`, company);
      } else {
        await api.post('/companies', company);
      }
      toast.success('Empresa salva!');
      fetchCompanies();
    } catch {
      toast.error('Erro ao salvar empresa');
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!confirm('Excluir empresa?')) return;
    try {
      await api.delete(`/companies/${id}`);
      toast.success('Empresa excluída');
      fetchCompanies();
    } catch {
      toast.error('Erro ao excluir empresa');
    }
  };

  const handleSaveSettings = async (newSettings) => {
    try {
      await api.put('/settings', newSettings);
      toast.success('Configurações salvas!');
      setSettings(newSettings);
    } catch {
      toast.error('Erro ao salvar configurações');
    }
  };

  if (!settings) {
    return <div className="p-8 text-gray-500">Carregando configurações...</div>;
  }

  return (
    <div className="flex h-full -m-8">
      <Toaster />
      <SettingsManager
        companies={companies}
        settings={settings}
        companiesLoading={companiesLoading}
        onSaveCompany={handleSaveCompany}
        onDeleteCompany={handleDeleteCompany}
        onSaveSettings={handleSaveSettings}
        onRefreshCompanies={fetchCompanies}
      />
    </div>
  );
}
