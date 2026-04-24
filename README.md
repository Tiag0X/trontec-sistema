# Proposta Comercial Trontec

Um sistema web completo (Frontend React + Backend Express) para criação, edição e gerenciamento de propostas comerciais e orçamentos, com CRM (Kanban) integrado.

## Quick Start

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure o ambiente criando um arquivo `.env` (use o `.env.example` como base):
   ```env
   PORT="4001"
   APP_URL="http://localhost:3000"
   SQLITE_PATH="proposals.sqlite"
   DISABLE_HMR="false"
   BACKEND_URL="http://localhost:4001"
   MASTER_PASSWORD="my_secret_password"
   ```
3. Inicie o servidor backend (API e SQLite):
   ```bash
   npm run server
   ```
4. Em outro terminal, inicie o frontend:
   ```bash
   npm run dev
   ```

O frontend ficará acessível em `http://localhost:3000`.

## Features

- **Gestão via Kanban**: Arraste Leads pelos funis de vendas até o status de Fechamento.
- **Apresentação Dinâmica**: Landing page atraente para mostrar aos clientes o escopo dos serviços do condomínio.
- **Pré-cadastro Automático**: Ao mudar um Lead para o status "Fechado", converta-o automaticamente em Cliente dentro da base.
- **Geração de PDF (Puppeteer)**: Exporte visualizações web dinâmicas em relatórios estáticos em formato PDF.
- **Integração de Backups**: Construa e restaure backups rapidamente exportando via arquivos JSON.
- **Autenticação Segura (JWT)**: Acesso às rotas restrito a credenciais cadastradas ("Master Password").

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Porta de operação do backend Express | `4001` |
| `APP_URL` | URL do frontend (utilitário para CORS e Proxy) | `http://localhost:3000` |
| `BACKEND_URL` | URL pública da API | `http://localhost:4001` |
| `SQLITE_PATH` | Caminho do arquivo de banco de dados do SQLite | `proposals.sqlite` |
| `MASTER_PASSWORD` | Senha de login mestre do administrador | - |
| `DISABLE_HMR` | Controle do Hot Module Reloading no Vite | `false` |

## Documentation

- [API Reference e Documentação para IA](./API_PARA_AGENTE_IA.md)
- [Controle de Deploy (VPS)](./deploy.mjs)

## License

MIT
