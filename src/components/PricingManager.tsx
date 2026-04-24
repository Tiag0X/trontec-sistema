import React, { useState } from 'react';
import { Calculator, Settings, Package, LayoutGrid } from 'lucide-react';
import EquipamentosPage from './pricing/Equipamentos';
import ParametrosPage from './pricing/Parametros';
import OrcamentosPage from './pricing/Orcamentos';

interface PricingManagerProps {
  onNavigateToDashboard?: () => void;
}

export const PricingManager: React.FC<PricingManagerProps> = ({ onNavigateToDashboard }) => {
  const [activeTab, setActiveTab] = useState<'orcamentos' | 'equipamentos' | 'parametros'>('orcamentos');

  return (
    <>
      <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 z-10 shadow-sm md:shadow-none">
        <div className="p-4 md:p-6 border-b border-slate-200 hidden md:block">
          <h2 className="font-black text-xl text-brand-dark">Precificação</h2>
          <p className="text-sm text-slate-500">Motor de Preços</p>
        </div>
        <div className="flex flex-row overflow-x-auto md:flex-col md:overflow-y-auto hide-scrollbar py-0 md:py-4 md:space-y-6">
          <div className="flex md:block">
            <h4 className="hidden md:block px-6 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Módulo de Preços</h4>
            <div className="flex md:block space-x-1 md:space-x-0 md:space-y-1">
              <button 
                onClick={() => setActiveTab('orcamentos')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${activeTab === 'orcamentos' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'}`}
              >
                <Calculator className="w-5 h-5" /> Simulador
              </button>
              <button 
                onClick={() => setActiveTab('equipamentos')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${activeTab === 'equipamentos' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'}`}
              >
                <Package className="w-5 h-5" /> Equipamentos
              </button>
              <button 
                onClick={() => setActiveTab('parametros')}
                className={`whitespace-nowrap md:w-full flex items-center gap-2 md:gap-3 px-4 md:px-6 py-3 md:py-2.5 text-sm font-bold transition-colors ${activeTab === 'parametros' ? 'text-brand-blue bg-blue-50 border-b-2 md:border-b-0 md:border-r-4 border-brand-blue' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark border-b-2 md:border-b-0 border-transparent'}`}
              >
                <Settings className="w-5 h-5" /> Parâmetros Globais
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-slate-50">
        <div className="max-w-[1400px] mx-auto">
          {activeTab === 'orcamentos' && <OrcamentosPage />}
          {activeTab === 'equipamentos' && <EquipamentosPage />}
          {activeTab === 'parametros' && <ParametrosPage />}
        </div>
      </div>
    </>
  );
};
export default PricingManager;