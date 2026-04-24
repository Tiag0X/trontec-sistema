import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.ts';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string[];
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role) {
    if (user.role === 'admin') return <>{children}</>;
    
    if (!requiredRole.includes(user.role)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Acesso Negado</h2>
            <p className="text-slate-600 mb-6">Você não tem permissão para acessar esta área.</p>
            <button onClick={() => window.location.href = '/'} className="bg-brand-blue text-white px-6 py-2 rounded-lg font-bold">
              Voltar ao Início
            </button>
          </div>
        </div>
      );
    }
  }
  
  return <>{children}</>;
};
