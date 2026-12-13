import { expect, test } from '@playwright/test';
import { loginWithPassword, setLanguage } from './helpers/test-auth';
import { E2E_BASE_URL } from './helpers/urls';

test.use({ storageState: { cookies: [], origins: [] } });

test('Fire Edition inicia em português e preserva a marca no painel', async ({ page }) => {
  await page.goto(E2E_BASE_URL + '/auth/login/');
  await expect(page.getByText('CS Master Food', { exact: true }).first()).toBeVisible();
  await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();
  await loginWithPassword(page, 'owner@flo.local');
  try {
    await setLanguage(page, 'pt');
    await page.goto(E2E_BASE_URL + '/dashboard/');
    await expect(page.getByText('CS Master Food', { exact: true }).first()).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', /^pt/);
  } finally {
    await setLanguage(page, 'en');
  }
});
