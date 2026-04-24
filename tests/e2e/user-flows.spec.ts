import { test, expect } from '@playwright/test';

test.describe('Jornadas Reais do Usuário', () => {

  test('Jornada Uber: Fluxo Completo de Gestão Operacional', async ({ page }) => {
    const randomId = Math.floor(Math.random() * 1000);
    const deviceName = `Celular ${randomId}`;
    const phoneNumber = `(11) 9${randomId}${randomId}-0000`;

    console.log(`[UBER] Iniciando: ${deviceName}`);

    // 1. Cadastrar Aparelho
    await page.goto('/aparelhos');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: /Novo Aparelho/i }).click();
    await expect(page.locator('h3', { hasText: 'Novo Aparelho' })).toBeVisible();

    await page.getByLabel('Nome / Modelo').fill(deviceName);
    await page.getByLabel('Número / Linha').fill(phoneNumber);
    await page.getByLabel('Responsável').fill('João Motorista');
    await page.getByLabel('Setor').selectOption('Operacional');
    await page.getByRole('button', { name: 'Salvar Aparelho' }).click();

    await expect(page.locator('h3', { hasText: 'Novo Aparelho' })).not.toBeVisible({ timeout: 10000 });
    console.log('[UBER] Aparelho OK.');

    // 2. Lançar Corrida
    await page.goto('/corridas');
    await page.waitForLoadState('networkidle');

    // Espera o select carregar e seleciona o aparelho pelo texto
    const selectDevice = page.locator('select').first();
    await expect(selectDevice).toBeVisible();
    await page.waitForTimeout(1000);
    await selectDevice.selectOption({ label: new RegExp(deviceName) });

    // Valor
    await page.locator('input[type="number"]').fill('52.75');

    // Passageiro
    await page.getByPlaceholder(/Selecione ou digite.../i).fill('Passageiro Real');

    // Origem e Destino (Usando seletores mais específicos)
    await page.locator('input[placeholder="Avenida Paulista, 1000"]').fill('Avenida Paulista, 1000');
    await page.locator('input[placeholder="Rua Funchal, 500"]').fill('Rua Funchal, 500');

    // Motivo e Centro de Custo
    await page.getByPlaceholder(/Selecione ou digite um novo.../i).fill('Entrega de Documentos');
    await page.locator('input[placeholder="CENTRO-UBER-01"]').fill('CENTRO-UBER-01');

    await page.getByRole('button', { name: /Confirmar Lançamento/i }).click();
    await expect(page.locator('body')).toContainText(/sucesso|registrado/i, { timeout: 15000 });
    console.log('[UBER] Corrida OK.');

    // 3. Verifica Histórico
    await page.goto('/listar-corridas');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Passageiro Real').first()).toBeVisible();
  });

  test('Jornada Financeira: Ciclo de Lançamento e Aprovação de Extra', async ({ page }) => {
    const colaborador = `Colab ${Math.floor(Math.random() * 1000)}`;
    console.log(`[FINANCEIRO] Iniciando: ${colaborador}`);

    await page.goto('/extras/novo');
    await page.waitForLoadState('networkidle');

    // Valor
    await page.locator('input[type="number"]').first().fill('125.50');

    // Colaborador
    await page.getByPlaceholder(/Selecione ou digite novo.../i).fill(colaborador);

    // Seleciona Condomínio e Motivo (Usando labels do SEED)
    const selectCondo = page.locator('select').first();
    const selectReason = page.locator('select').last();

    await expect(selectCondo.locator('option', { hasText: 'Condomínio Vista Alegre' })).toBeVisible({ timeout: 5000 });
    await selectCondo.selectOption({ label: 'Condomínio Vista Alegre' });
    await selectReason.selectOption({ label: 'Cobertura de Falta' });

    // Horários
    await page.locator('input[type="time"]').first().fill('08:00');
    await page.locator('input[type="time"]').last().fill('12:00');

    await page.getByRole('button', { name: /Confirmar Lançamento/i }).click();
    await expect(page.locator('body')).toContainText(/sucesso|registrado/i);
    console.log('[FINANCEIRO] Extra OK.');

    // Aprovação
    await page.goto('/extras/aprovacao');
    await page.waitForLoadState('networkidle');

    const row = page.locator('tr', { hasText: colaborador }).first();
    await row.click();

    await page.getByRole('button', { name: /Aprovar/i }).click();
    await expect(row).not.toBeVisible({ timeout: 10000 });
    console.log('[FINANCEIRO] Aprovação OK.');
  });

});
