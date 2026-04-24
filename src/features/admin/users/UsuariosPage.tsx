import { useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { Users, UserPlus, Edit, Trash2, ShieldAlert } from 'lucide-react';

interface Usuario {
  id: number;
  nome: string;
  email: string;
  papel: string;
  criado_em: string;
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuthStore();

  // Estados do formulário
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [papel, setPapel] = useState('operacao');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarios = async () => {
    try {
      const response = await fetch('/api/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsuarios(data);
      } else {
        console.error('Erro ao carregar usuários');
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    try {
      const url = editingId ? `/api/usuarios/${editingId}` : '/api/usuarios';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nome, email, senha, papel }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao salvar usuário');
      }

      setFormSuccess(result.message || 'Operação realizada com sucesso!');
      resetForm();
      loadUsuarios();
    } catch (err: any) {
      setFormError(err.message || 'Erro ao salvar usuário');
    }
  };

  const handleEdit = (u: Usuario) => {
    setEditingId(u.id);
    setNome(u.nome);
    setEmail(u.email);
    setPapel(u.papel);
    setSenha(''); // Deixa em branco, se preencher ele muda
    setFormError('');
    setFormSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setNome('');
    setEmail('');
    setSenha('');
    setPapel('operacao');
  };

  const handleDelete = async (id: number, uEmail: string) => {
    if (uEmail === 'admin@trontec.com.br') {
      alert('Não é possível excluir o administrador principal.');
      return;
    }

    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;

    try {
      const response = await fetch(`/api/usuarios/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao excluir usuário');
      }

      loadUsuarios();
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir usuário');
    }
  };

  const userRole = (user as any)?.role || (user as any)?.papel || '';

  if (userRole !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <ShieldAlert size={48} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Acesso Restrito</h2>
        <p className="text-gray-500">Apenas administradores podem acessar a Gestão de Usuários.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Users size={32} className="text-black" />
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Gestão de Usuários</h2>
      </div>

      {/* Formulário de Cadastro */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-4xl">
        <div className="flex items-center gap-2 mb-6">
          <UserPlus size={20} className="text-blue-600" />
          <h3 className="text-xl font-bold text-gray-800">{editingId ? 'Editar Usuário' : 'Novo Usuário'}</h3>
        </div>
        
        {formError && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">{formError}</div>}
        {formSuccess && <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm font-medium">{formSuccess}</div>}

        <form onSubmit={handleCreateOrUpdate}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Nome Completo</label>
              <input
                type="text"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Email Corporativo</label>
              <input
                type="email"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Senha {editingId && <span className="text-xs text-gray-400 font-normal ml-2">(Deixe em branco para manter a atual)</span>}
              </label>
              <input
                type="password"
                required={!editingId}
                minLength={6}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black transition-all"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Papel / Nível de Acesso</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black transition-all bg-white"
                value={papel}
                onChange={(e) => setPapel(e.target.value)}
              >
                <option value="operacao">Operação (Apenas Visualização e Lançamento)</option>
                <option value="aprovador">Aprovador (Pode aprovar valores e serviços)</option>
                <option value="financeiro">Financeiro (Acesso a pagamentos e faturamento)</option>
                <option value="admin">Administrador (Acesso Total ao Sistema)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-900 transition-all font-bold shadow-md active:scale-95"
            >
              {editingId ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-100 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-200 transition-all font-bold"
              >
                Cancelar Edição
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Lista de Usuários */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-800">Usuários Cadastrados</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Nome</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Papel</th>
                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-gray-400 font-medium">Carregando usuários...</td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-gray-400 font-medium">Nenhum usuário encontrado.</td>
                </tr>
              ) : usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-sm font-bold text-gray-900">{u.nome}</td>
                  <td className="p-4 text-sm text-gray-500">{u.email}</td>
                  <td className="p-4 text-sm">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full 
                      ${u.papel === 'admin' ? 'bg-purple-100 text-purple-700' : 
                        u.papel === 'financeiro' ? 'bg-green-100 text-green-700' : 
                        u.papel === 'aprovador' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'}`}>
                      {u.papel.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(u)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      {u.email !== 'admin@trontec.com.br' && (
                        <button 
                          onClick={() => handleDelete(u.id, u.email)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
