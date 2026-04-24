import { test, expect } from '@playwright/test';

test.describe('Jornadas Reais do Usuário', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    if (page.url().includes('login') || (await page.locator('input[type="email"]').count() > 0)) {
       await page.locator('input[type="email"]').fill('admin@admin.com');
       await page.locator('input[type="password"]').fill('admin123');
       await page.getByRole('button', { name: /Entrar|Login/i }).click();
       await page.waitForLoadState('networkidle');
    }
  });

  test('Jornada Financeira: Validação de Dashboard de Extras', async ({ page }) => {
    // Acessar a tela do dashboard
    await page.goto('/extras/dashboard');
    await page.waitForLoadState('networkidle');

    // Captura snapshot da api 
    const dashPromise = page.waitForResponse(res => res.url().includes('/api/extras/dashboard') && res.request().method() === 'GET');
    
    // Refresh forçar busca para ler response
    await page.reload();
    const dashResponse = await dashPromise;
    
    expect(dashResponse.status()).toBe(200);
    const body = await dashResponse.json();
    
    // Garantir estrutura correta de retorno
    expect(body).toHaveProperty('pendentes');
    expect(body).toHaveProperty('aprovados');
    expect(body).toHaveProperty('valor_pago');
    expect(body).toHaveProperty('valor_faturar');

    console.log('[FINANCEIRO] Dashboard métricas:', body);
  });

});
