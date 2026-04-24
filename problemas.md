# Relatório de Problemas Técnicos - Sistema Trontec Unificado

**Data da Análise:** 23/04/2026
**Sistemas Analisados:**
- `proposta-comercial-trontec` (Original - Módulo Comercial)
- `trontec - uber` (Original - Módulo Uber/Operacional)
- `sistema-trontec` (Unificado)

---

## Sumário Executivo

O sistema unificado `sistema-trontec` apresenta **3 problemas críticos**, **4 problemas médios** e **6 problemas menores** que requerem atenção imediata ou em breve. A principal questão é um **mismatch de schema** entre as tabelas `condominiums` e `clients` que afeta a integridade dos dados dos módulos Extras e Prestadores.

---

## Problemas por Categoria e Prioridade

### 🛑 CRÍTICO (Corrija Imediatamente)

#### 1. Import Faltando em `uber/operations.ts` - Erro Runtime

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Crítica |
| **Tipo** | Erro de Código / Merge |
| **Localização** | `server/routes/uber/operations.ts:3` e `:70` |
| **Descrição** | O arquivo importa `rides`, `rideCredits`, `rideAdjustments`, `rideReconciliations` mas USA `devices` sem importar. Na linha 70, há `await db.select().from(devices)` mas `devices` não está no import da linha 3. |
| **Impacto** | O dashboard do módulo Uber vai lançar erro `ReferenceError: devices is not defined` quando acessado |
| **Evidência** | ```typescript\n// Linha 3:\nimport { rides, rideCredits, rideAdjustments, rideReconciliations } from '../../db/schema.js';\n\n// Linha 70:\nconst devicesList = await db.select().from(devices); // devices NÃO ESTÁ IMPORTADO!\n``` |
| **Sugestão de Correção** | Adicionar `devices` ao import da linha 3: ```typescript\nimport { rides, rideCredits, rideAdjustments, rideReconciliations, devices } from '../../db/schema.js';\n``` |

---

#### 2. Foreign Key Mismatch: Condominiums vs Clients

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Crítica |
| **Tipo** | Inconsistência de Dados / Merge |
| **Localização** | `server/db/schema.ts:247,298,350` vs `server/routes/extras/entries.ts:26` e `server/routes/prestadores/index.ts:99` |
| **Descrição** | As tabelas `extra_entries` e `provider_services` possuem `condominium_id` com foreign key referenciando `condominiums.id`, MAS as queries JOINam com `clients.id`. Além disso, `extras/cadastros.ts` linha 13-24 é um "proxy" que lê condominios DA TABELA `clients`. |
| **Impacto** | - Queries de extras e prestadores retornam dados errados ou vazios<br>- Inconsistência de dados entre `condominiums` e `clients`<br>- Quebra de integridade referencial |
| **Evidência** | ```sql\n-- Schema define:\ncondominiumId: text('condominium_id').notNull().references(() => condominiums.id)\n\n-- MAS entries.ts linha 26 faz:\nLEFT JOIN clients cl ON e.condominium_id = cl.id\n\n-- E cadastros.ts linha 13-24 retorna clients como "condominios":\nrouter.get('/condominios', requireAuth, async (_req, res) => {\n  const items = await db.select({\n    id: clients.id,\n    nome: clients.name,\n    ...\n  }).from(clients)...\n``` |
| **Sugestão de Correção** | Decidir qual tabela é a fonte verdadeira de "condominiums":<br><br>**Opção A (Recomendada):** Usar `clients` como fonte de condominios e:<br>1. Remover a tabela `condominiums` do schema<br>2. Alterar FKs para referenciar `clients.id`<br>3. Remover o proxy em `cadastros.ts`<br><br>**Opção B:** Usar `condominiums` como fonte e migrar dados, removing references to `clients` |

---

#### 3. Campo `employee_document` Redundante sem FK

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Crítica |
| **Tipo** | Duplicação de Dados / Design |
| **Localização** | `server/db/schema.ts:295` |
| **Descrição** | A tabela `extra_entries` possui campo `employee_document` que armazena o documento do funcionário, mas `employees.document` já existe. Este campo redundante não tem foreign key e pode causar inconsistências. |
| **Impacto** | - Duplicação de dados sem integridade referencial<br>- Potencial inconsistência entre `employee_id` e `employee_document` |
| **Sugestão de Correção** | Remover o campo `employee_document` de `extra_entries` e consultar `employees.document` via JOIN quando necessário |

---

### 🟡 MÉDIO (Corrija em Breve)

#### 4. parseInt() em UUID

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Média |
| **Tipo** | Bug de Tipo |
| **Localização** | `server/routes/users.ts:73,105` |
| **Descrição** | O código usa `parseInt(req.params.id, 10)` para converter IDs, mas o schema define `users.id` como `text` (UUID). Isso causará falha silenciosa ou comportamento inesperado. |
| **Impacto** | - Update e delete de usuários podem falhar silenciosamente<br>- SQL injection potencial se UUID malformado for aceito |
| **Evidência** | ```typescript\n// users.ts linha 73:\nconst id = parseInt(req.params.id, 10);\n// users.ts linha 105:\nconst id = parseInt(req.params.id, 10);\n\n// schema.ts linha 4-5:\nexport const users = sqliteTable('users', {\n  id: text('id').primaryKey(), // UUID, não integer!\n``` |
| **Sugestão de Correção** | Usar `req.params.id` diretamente (já é string) e remover o `parseInt()` |

---

#### 5. Inconsistência: Drizzle ORM vs Raw SQL

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Média |
| **Tipo** | Technical Debt / Manutenção |
| **Localização** | `server/routes/extras/entries.ts`, `server/routes/prestadores/index.ts`, `server/routes/extras/cadastros.ts` |
| **Descrição** | Algumas rotas usam Drizzle ORM (ex: `clients.ts`, `leads.ts`) enquanto outras usam raw SQL via `(db as any).$client.prepare()` para as mesmas operações. Isso cria código inconsistente e dificulta manutenção. |
| **Impacto** | - Divergência de padrões de código<br>- Dificuldade de manutenção<br>- Risco de inconsistências em queries |
| **Rotas Afetadas** | - `extras/entries.ts` - usa raw SQL<br>- `prestadores/index.ts` - usa raw SQL<br>- `extras/cadastros.ts` - parcialmente raw (preços) |
| **Sugestão de Correção** | Padronizar todas as rotas para usar Drizzle ORM. Migrar queries raw SQL para equivalentes Drizzle. |

---

#### 6. Tipos Duplicados: ProposalData e ContractData

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Média |
| **Tipo** | Duplicação de Código |
| **Localização** | `server/types.ts:1-99` e `src/types/index.ts:58-156` |
| **Descrição** | `ProposalData` e `ContractData` estão definidos em ambos `server/types.ts` e `src/types/index.ts` com estruturas praticamente idênticas. |
| **Impacto** | - Manutenção duplicada<br>- Risco de divergência de tipos entre frontend e backend |
| **Sugestão de Correção** | Manter apenas `src/types/index.ts` como fonte verdade e remover duplicatas de `server/types.ts`, ou criar um pacote compartilhado `@trontec/types` |

---

#### 7. Pasta `condominiums` Ignorada em tsconfig

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Baixa |
| **Tipo** | Configuração |
| **Localização** | `tsconfig.json` |
| **Descrição** | A pasta `Preços` (com acento) está listada em `exclude`. Isso pode indicar uma pasta de outro projeto ou código legado que deveria ser removido. |
| **Impacto** | Potencial confusão com código não versionado ou migrado |
| **Sugestão de Correção** | Remover a pasta `Preços` do repositório ou movê-la para fora do projeto |

---

### 🟢 MENOR (Corrigir Quando Possível)

#### 8. JWT Secret com Fallback Inseguro

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Security |
| **Localização** | `server/routes/auth.ts:9` |
| **Descrição** | O JWT_SECRET tem fallback `'supersecret'` que é usado se a env var não estiver configurada. Embora haja verificação em produção (`server/index.ts:37-40`), o fallback no código é inseguro. |
| **Evidência** | ```typescript\nconst JWT_SECRET = process.env.JWT_SECRET || 'supersecret';\n``` |
| **Sugestão de Correção** | Remover o fallback e deixar apenas `process.env.JWT_SECRET`, lançando erro claro se não estiver definido |

---

#### 9. CORS com Hosts Estáticos

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Configuration |
| **Localização** | `server/index.ts:52-55` |
| **Descrição** | CORS permite apenas URLs específicas ao invés de usar variável de ambiente configurável |
| **Evidência** | ```typescript\norigin: [process.env.APP_URL || 'http://localhost:3030', 'https://trontec-proposta.autosnexus.app']\n``` |
| **Sugestão de Correção** | Usar array de origins via env var: `process.env.ALLOWED_ORIGINS?.split(',')` |

---

#### 10. .env.example Incompleto

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Documentação |
| **Localização** | `.env.example` |
| **Descrição** | Apenas `GEMINI_API_KEY` e `APP_URL` estão documentados, mas o código usa: `JWT_SECRET`, `PORT`, `SQLITE_PATH`, `PUPPETEER_EXECUTABLE_PATH`, `BACKEND_URL`, `FRONTEND_URL`, `NODE_ENV`, `DISABLE_HMR` |
| **Sugestão de Correção** | Documentar todas as env vars necessárias no .env.example |

---

#### 11. Credenciais Padrão em Database Seed

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Security |
| **Localização** | `trontec - uber/api/database/init.ts:19` (original) |
| **Descrição** | Admin padrão criado com senha `admin123` em texto (após hash bcrypt). Em produção isso é inseguro. |
| **Nota** | O sistema unificado parece usar seeds diferentes, mas verificar se há credenciais padrão restantes |
| **Sugestão de Correção** | Forçar mudança de senha no primeiro login ou usar senha aleatória gerada na instalação |

---

#### 12. Ausência de Índices no Banco

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Performance |
| **Localização** | `server/db/schema.ts` |
| **Descrição** | Tabelas não possuem índices definidos além de PK. Queries com filtros frequentes em `status`, `date`, `condominium_id`, `employee_id` podem ficar lentas com volume grande. |
| **Sugestão de Correção** | Adicionar índices para colunas frequentemente filtradas: `status`, `date`, `condominium_id`, `employee_id` em tabelas relevantes |

---

#### 13. Testes Falhando no Repositório

| Atributo | Detalhe |
|----------|---------|
| **Gravidade** | Menor |
| **Tipo** | Quality |
| **Localização** | `test-results/`, `test_error.log`, `test_error_final.log` |
| **Descrição** | Há arquivos de log de erros de teste e relatórios Playwright indicando testes falhando |
| **Sugestão de Correção** | Executar `npx playwright test` e corrigir os testes quebrados antes de fazer deploy |

---

## Problemas de Arquitetura Detectados

### 14. Mistura de Stack de Banco de Dados

| Atributo | Detalhe |
|----------|---------|
| **Proposta Comercial** | Drizzle ORM + better-sqlite3 |
| **Trontec Uber** | Knex + sqlite3 (múltiplos .db files) |
| **Sistema Unificado** | Drizzle ORM + better-sqlite3 (um único .sqlite) |

**Problema:** Os sistemas originais usavam stacks diferentes. A migração para o sistema unificado pode ter perdido dados ou funcionalidades específicas de cada stack.

---

### 15. Portas e URLs Inconsistentes

| Sistema | Porta Default |
|---------|--------------|
| Proposta Comercial | 3030 |
| Trontec Uber | 3001 |
| Sistema Unificado | 3030 |

**Problema:** O arquivo `vite.config.ts` referencia `BACKEND_URL` que pode ser 3001 ou 3030 dependendo da origem da migração.

---

## Recomendações Prioritárias

### Fase 1 - Correções Críticas (Imediato)
1. ✅ Adicionar `devices` ao import em `server/routes/uber/operations.ts`
2. ✅ Decidir e implementar estratégia unificada para `condominiums` vs `clients` (Opção A: clients como fonte)
3. ✅ Remover campo `employee_document` redundante

### Fase 2 - Correções Médias (Esta Semana)
4. ✅ Corrigir `parseInt()` em `users.ts`
5. ✅ Padronizar uso de Drizzle ORM vs Raw SQL
6. ✅ Consolidar tipos duplicados

### Fase 3 - Melhorias (Este Mês)
7. ✅ Completar documentação de env vars
8. ✅ Adicionar índices ao banco
9. ⬜ Corrigir testes falhando (pendente — testes pré-existentes)
10. ✅ Melhorar configuração de CORS
11. ✅ Remover JWT Secret fallback inseguro
12. ✅ Remover `Preços` do tsconfig

---

## Histórico de Análise

| Data | Analista | Observações |
|------|----------|-------------|
| 23/04/2026 | Claude Code | Análise inicial dos três sistemas e sistema unificado |
| 24/04/2026 | Antigravity | Correção de todos os problemas (Fases 1-3). Build verificado. |

---

*Este relatório foi gerado automaticamente por análise estática de código. Recomenda-se verificação manual das correções antes de implementar em produção.*
