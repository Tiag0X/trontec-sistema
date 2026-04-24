# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: user-flows.spec.ts >> Jornadas Reais do Usuário >> Jornada Uber: Fluxo Completo de Gestão Operacional
- Location: tests\e2e\user-flows.spec.ts:5:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Passageiro Real').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText('Passageiro Real').first()

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e6]:
      - generic [ref=e7]: T
      - generic [ref=e8]:
        - paragraph [ref=e9]: Trontec
        - paragraph [ref=e10]: Sistema Unificado
    - navigation [ref=e11]:
      - button "CRM Comercial" [ref=e12]:
        - generic [ref=e13]: CRM Comercial
        - img [ref=e14]
      - generic:
        - generic:
          - link "Leads" [ref=e16] [cursor=pointer]:
            - /url: /leads
            - img [ref=e17]
            - generic [ref=e21]: Leads
            - img [ref=e22]
          - link "Clientes" [ref=e24] [cursor=pointer]:
            - /url: /clients
            - img [ref=e25]
            - generic [ref=e29]: Clientes
            - img [ref=e30]
          - link "Propostas" [ref=e32] [cursor=pointer]:
            - /url: /proposals
            - img [ref=e33]
            - generic [ref=e36]: Propostas
            - img [ref=e37]
          - link "Contratos" [ref=e39] [cursor=pointer]:
            - /url: /contracts
            - img [ref=e40]
            - generic [ref=e43]: Contratos
            - img [ref=e44]
          - link "Precificação" [ref=e46] [cursor=pointer]:
            - /url: /pricing
            - img [ref=e47]
            - generic [ref=e50]: Precificação
            - img [ref=e51]
      - button "Gestão de Uber" [ref=e54]:
        - generic [ref=e55]: Gestão de Uber
        - img [ref=e56]
      - generic:
        - generic:
          - link "Dashboard" [ref=e58] [cursor=pointer]:
            - /url: /
            - img [ref=e59]
            - generic [ref=e61]: Dashboard
            - img [ref=e62]
          - link "Aparelhos" [ref=e64] [cursor=pointer]:
            - /url: /aparelhos
            - img [ref=e65]
            - generic [ref=e67]: Aparelhos
            - img [ref=e68]
          - link "Créditos" [ref=e70] [cursor=pointer]:
            - /url: /creditos
            - img [ref=e71]
            - generic [ref=e73]: Créditos
            - img [ref=e74]
          - link "Nova Corrida" [ref=e76] [cursor=pointer]:
            - /url: /corridas
            - img [ref=e77]
            - generic [ref=e81]: Nova Corrida
            - img [ref=e82]
          - link "Histórico" [ref=e84] [cursor=pointer]:
            - /url: /listar-corridas
            - img [ref=e85]
            - generic [ref=e87]: Histórico
          - generic [ref=e89]:
            - link "Extratos" [ref=e90] [cursor=pointer]:
              - /url: /extratos
              - img [ref=e91]
              - generic [ref=e94]: Extratos
              - img [ref=e95]
            - link "Conferência" [ref=e97] [cursor=pointer]:
              - /url: /conferencia
              - img [ref=e98]
              - generic [ref=e101]: Conferência
              - img [ref=e102]
            - link "Ajustes" [ref=e104] [cursor=pointer]:
              - /url: /ajustes
              - img [ref=e105]
              - generic [ref=e108]: Ajustes
              - img [ref=e109]
      - button "Gestão de Extras" [ref=e112]:
        - generic [ref=e113]: Gestão de Extras
        - img [ref=e114]
      - generic:
        - generic:
          - link "Visão Geral" [ref=e116] [cursor=pointer]:
            - /url: /extras/dashboard
            - img [ref=e117]
            - generic [ref=e120]: Visão Geral
            - img [ref=e121]
          - link "Lançar Extra" [ref=e123] [cursor=pointer]:
            - /url: /extras/novo
            - img [ref=e124]
            - generic [ref=e126]: Lançar Extra
            - img [ref=e127]
          - link "Aprovações" [ref=e129] [cursor=pointer]:
            - /url: /extras/aprovacao
            - img [ref=e130]
            - generic [ref=e134]: Aprovações
            - img [ref=e135]
          - link "Pagamentos" [ref=e137] [cursor=pointer]:
            - /url: /extras/pagamento
            - img [ref=e138]
            - generic [ref=e140]: Pagamentos
            - img [ref=e141]
          - link "Faturamento" [ref=e143] [cursor=pointer]:
            - /url: /extras/faturamento
            - img [ref=e144]
            - generic [ref=e147]: Faturamento
            - img [ref=e148]
      - button "Gestão de Prestadores" [ref=e151]:
        - generic [ref=e152]: Gestão de Prestadores
        - img [ref=e153]
      - generic:
        - generic:
          - link "Visão Geral" [ref=e155] [cursor=pointer]:
            - /url: /prestadores/dashboard
            - img [ref=e156]
            - generic [ref=e159]: Visão Geral
            - img [ref=e160]
          - link "Lançar Serviço" [ref=e162] [cursor=pointer]:
            - /url: /prestadores/novo
            - img [ref=e163]
            - generic [ref=e165]: Lançar Serviço
            - img [ref=e166]
          - link "Aprovações" [ref=e168] [cursor=pointer]:
            - /url: /prestadores/aprovacao
            - img [ref=e169]
            - generic [ref=e173]: Aprovações
            - img [ref=e174]
          - link "Pagamentos" [ref=e176] [cursor=pointer]:
            - /url: /prestadores/pagamento
            - img [ref=e177]
            - generic [ref=e179]: Pagamentos
            - img [ref=e180]
          - link "Faturamento" [ref=e182] [cursor=pointer]:
            - /url: /prestadores/faturamento
            - img [ref=e183]
            - generic [ref=e186]: Faturamento
            - img [ref=e187]
          - link "Prestadores" [ref=e189] [cursor=pointer]:
            - /url: /prestadores/cadastro
            - img [ref=e190]
            - generic [ref=e195]: Prestadores
            - img [ref=e196]
      - button "Sistema" [ref=e199]:
        - generic [ref=e200]: Sistema
        - img [ref=e201]
      - generic:
        - generic:
          - link "Cadastros" [ref=e203] [cursor=pointer]:
            - /url: /extras/cadastros
            - img [ref=e204]
            - generic [ref=e208]: Cadastros
            - img [ref=e209]
          - link "Configurações" [ref=e211] [cursor=pointer]:
            - /url: /settings
            - img [ref=e212]
            - generic [ref=e215]: Configurações
            - img [ref=e216]
          - link "Usuários" [ref=e218] [cursor=pointer]:
            - /url: /usuarios
            - img [ref=e219]
            - generic [ref=e224]: Usuários
            - img [ref=e225]
    - generic [ref=e227]:
      - generic [ref=e228]:
        - generic [ref=e229]: A
        - generic [ref=e230]:
          - paragraph [ref=e231]: Administrador
          - paragraph [ref=e232]: admin
      - button "Sair" [ref=e233]:
        - img [ref=e234]
        - generic [ref=e237]: Sair
  - main [ref=e238]:
    - generic [ref=e239]:
      - generic [ref=e240]:
        - button [ref=e241]:
          - img [ref=e242]
        - heading "Trontec Sistemas" [level=1] [ref=e243]
      - generic [ref=e246]: quinta-feira, 23 de abril
    - generic [ref=e248]:
      - heading "Histórico de Corridas" [level=2] [ref=e249]
      - generic [ref=e250]:
        - heading "Filtros de Pesquisa" [level=3] [ref=e251]
        - generic [ref=e252]:
          - generic [ref=e253]:
            - generic [ref=e254]: Aparelho
            - combobox [ref=e255]:
              - option "Todos os aparelhos" [selected]
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
              - option "-"
          - generic [ref=e256]:
            - generic [ref=e257]: Data Início
            - textbox [ref=e258]
          - generic [ref=e259]:
            - generic [ref=e260]: Data Fim
            - textbox [ref=e261]
        - generic [ref=e262]:
          - generic [ref=e263]:
            - generic [ref=e264]: Solicitante
            - 'textbox "Ex: admin" [ref=e265]'
          - generic [ref=e266]:
            - generic [ref=e267]: Passageiro
            - 'textbox "Ex: Yasmin" [ref=e268]'
        - generic [ref=e269]:
          - button "Filtrar Resultados" [ref=e270]
          - button "Limpar Filtros" [ref=e271]
      - generic [ref=e272]:
        - generic [ref=e273]:
          - generic [ref=e274]: "Resultados encontrados: 0"
          - generic [ref=e275]: "Total do período: R$ 0,00"
        - table [ref=e277]:
          - rowgroup [ref=e278]:
            - row "Data/Hora Aparelho Solicitante Passageiro Trajeto Motivo/CC Valor" [ref=e279]:
              - columnheader "Data/Hora" [ref=e280]
              - columnheader "Aparelho" [ref=e281]
              - columnheader "Solicitante" [ref=e282]
              - columnheader "Passageiro" [ref=e283]
              - columnheader "Trajeto" [ref=e284]
              - columnheader "Motivo/CC" [ref=e285]
              - columnheader "Valor" [ref=e286]
          - rowgroup [ref=e287]:
            - row "Nenhuma corrida encontrada com esses filtros." [ref=e288]:
              - cell "Nenhuma corrida encontrada com esses filtros." [ref=e289]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('Jornadas Reais do Usuário', () => {
  4   | 
  5   |   test('Jornada Uber: Fluxo Completo de Gestão Operacional', async ({ page }) => {
  6   |     const randomId = Math.floor(Math.random() * 1000);
  7   |     const deviceName = `Celular ${randomId}`;
  8   |     const phoneNumber = `(11) 9${randomId}${randomId}-0000`;
  9   |     console.log(`[UBER] Iniciando: ${deviceName}`);
  10  | 
  11  |     // 1. Cadastrar Aparelho
  12  |     await page.goto('/aparelhos');
  13  |     await page.waitForLoadState('networkidle');
  14  |     await page.getByRole('button', { name: /Novo Aparelho/i }).click();
  15  |     await expect(page.locator('h3', { hasText: 'Novo Aparelho' })).toBeVisible();
  16  | 
  17  |     await page.getByLabel('Nome / Modelo').fill(deviceName);
  18  |     await page.getByLabel('Número / Linha').fill(phoneNumber);
  19  |     await page.getByLabel('Responsável').fill('João Motorista');
  20  |     await page.getByLabel('Setor').selectOption('Operacional');
  21  | 
  22  |     // Aguarda o POST completar com sucesso
  23  |     const [postResp] = await Promise.all([
  24  |       page.waitForResponse(r => {
  25  |         const isAparelhosPost = r.url().includes('/api/aparelhos') && r.request().method() === 'POST';
  26  |         return isAparelhosPost;
  27  |       }, { timeout: 10_000 }),
  28  |       page.getByRole('button', { name: 'Salvar Aparelho' }).click(),
  29  |     ]);
  30  | 
  31  |     const postStatus = postResp.status();
  32  |     console.log(`[UBER] POST /api/aparelhos => ${postStatus}`);
  33  |     expect(postStatus).toBe(201);
  34  | 
  35  |     // Aguarda o modal fechar
  36  |     await expect(page.locator('h3', { hasText: 'Novo Aparelho' })).not.toBeVisible({ timeout: 8_000 });
  37  |     console.log('[UBER] Modal fechado OK.');
  38  | 
  39  |     // 2. Lançar Corrida
  40  |     await page.goto('/corridas');
  41  |     await page.waitForLoadState('networkidle');
  42  | 
  43  |     // Aguarda o select de aparelhos ter opções carregadas (além do placeholder)
  44  |     const deviceSelect = page.locator('select').first();
  45  |     await expect(async () => {
  46  |       const count = await deviceSelect.locator('option').count();
  47  |       expect(count).toBeGreaterThan(1);
  48  |     }).toPass({ timeout: 10_000, intervals: [500] });
  49  | 
  50  |     // Seleciona o aparelho pelo nome exato (ou pelo índice 1 como fallback)
  51  |     const options = await deviceSelect.locator('option').allTextContents();
  52  |     console.log(`[UBER] Aparelhos disponíveis: ${options.join(', ')}`);
  53  |     const targetOption = options.find(o => o.includes(deviceName));
  54  |     if (targetOption) {
  55  |       await deviceSelect.selectOption({ label: targetOption });
  56  |     } else {
  57  |       console.log(`[UBER] Aparelho "${deviceName}" não encontrado. Usando index 1.`);
  58  |       await deviceSelect.selectOption({ index: 1 });
  59  |     }
  60  | 
  61  |     await page.locator('input[type="number"]').fill('52.75');
  62  |     await page.getByPlaceholder('Selecione ou digite...').fill('Passageiro Real');
  63  | 
  64  |     const inputs = page.locator('input[required]');
  65  |     await inputs.nth(2).fill('Avenida Paulista, 1000');
  66  |     await inputs.nth(3).fill('Rua Funchal, 500');
  67  |     await page.getByPlaceholder(/Selecione ou digite um novo.../i).fill('Entrega de Documentos');
  68  |     await inputs.nth(5).fill('CENTRO-UBER-01');
  69  | 
  70  |     await page.getByRole('button', { name: /Confirmar Lançamento/i }).click();
  71  |     await expect(page.locator('body')).toContainText(/sucesso|registrado|histórico/i, { timeout: 15_000 });
  72  |     console.log('[UBER] Corrida OK.');
  73  | 
  74  |     // 3. Verifica Histórico
  75  |     await page.goto('/listar-corridas');
  76  |     await page.waitForLoadState('networkidle');
> 77  |     await expect(page.getByText('Passageiro Real').first()).toBeVisible();
      |                                                             ^ Error: expect(locator).toBeVisible() failed
  78  |     console.log('[UBER] Histórico OK.');
  79  |   });
  80  | 
  81  |   test('Jornada Financeira: Ciclo de Lançamento e Aprovação de Extra', async ({ page }) => {
  82  |     const colaborador = `Colab ${Math.floor(Math.random() * 1000)}`;
  83  |     console.log(`[FINANCEIRO] Iniciando: ${colaborador}`);
  84  | 
  85  |     await page.goto('/extras/novo');
  86  |     await page.waitForLoadState('networkidle');
  87  |     await page.waitForTimeout(1_500);
  88  | 
  89  |     // Preenche colaborador (será criado ao submeter)
  90  |     await page.getByPlaceholder(/Selecione ou digite novo.*/i).fill(colaborador);
  91  | 
  92  |     // Seleciona o tipo de extra (1º select — "Tipo de Extra (Obrigatório)")
  93  |     // Este select só aparece quando setor está vazio
  94  |     const firstSelect = page.locator('select').first();
  95  |     const tipoCount = await firstSelect.locator('option').count();
  96  |     console.log(`[FINANCEIRO] ${tipoCount} opções no primeiro select.`);
  97  |     if (tipoCount > 1) {
  98  |       await firstSelect.selectOption({ index: 1 });
  99  |       await page.waitForTimeout(500); // aguarda react re-render (setor preenchido)
  100 |     }
  101 | 
  102 |     // Agora o "Tipo" some e ficam: Condomínio + Motivo
  103 |     // Usa label para ser preciso independente de índice
  104 |     const condoLabel = page.locator('label', { hasText: /Condomínio/i });
  105 |     const condoSelect = condoLabel.locator('..').locator('select');
  106 |     const motivoLabel = page.locator('label', { hasText: /Motivo do Extra/i });
  107 |     const motivoSelect = motivoLabel.locator('..').locator('select');
  108 | 
  109 |     const condoCount = await condoSelect.locator('option').count();
  110 |     console.log(`[FINANCEIRO] ${condoCount} opções no select Condomínio.`);
  111 |     expect(condoCount).toBeGreaterThan(1);
  112 | 
  113 |     await condoSelect.selectOption({ index: 1 });
  114 |     await motivoSelect.selectOption({ index: 1 });
  115 | 
  116 |     // Horários
  117 |     await page.locator('input[type="time"]').first().fill('08:00');
  118 |     await page.locator('input[type="time"]').last().fill('12:00');
  119 | 
  120 |     // Submete e aguarda navegação para /extras/dashboard (indica sucesso)
  121 |     await Promise.all([
  122 |       page.waitForURL(/\/extras\/dashboard/, { timeout: 20_000 }),
  123 |       page.getByRole('button', { name: /Confirmar Lançamento/i }).click(),
  124 |     ]);
  125 |     console.log('[FINANCEIRO] Extra OK — navegou para dashboard.');
  126 | 
  127 |     // Aprovação
  128 |     await page.goto('/extras/aprovacao');
  129 |     await page.waitForLoadState('networkidle');
  130 | 
  131 |     const row = page.locator('tr', { hasText: colaborador }).first();
  132 |     await expect(row).toBeVisible({ timeout: 10_000 });
  133 |     await row.click();
  134 | 
  135 |     // Aguarda o modal abrir (identificado pelo título)
  136 |     await expect(page.locator('text=Detalhes do Extra')).toBeVisible({ timeout: 5_000 });
  137 | 
  138 |     // Aguarda a resposta do PATCH e clica em Aprovar
  139 |     const [approveResp] = await Promise.all([
  140 |       page.waitForResponse(
  141 |         r => r.url().includes('/api/extras') && r.url().includes('/aprovar') && r.request().method() === 'PATCH',
  142 |         { timeout: 10_000 }
  143 |       ),
  144 |       page.getByRole('button', { name: /Aprovar/i }).click(),
  145 |     ]);
  146 |     expect(approveResp.status()).toBe(200);
  147 |     console.log('[FINANCEIRO] Aprovação OK (HTTP 200).');
  148 |   });
  149 | });
  150 | 
```