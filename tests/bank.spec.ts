import { test, expect } from '@playwright/test';

test('customer and account CRUD flows work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sample Bank CRM' })).toBeVisible();

  await page.getByPlaceholder('Asha Rao').fill('Asha Rao');
  await page.getByPlaceholder('asha@example.com').fill('asha@example.com');
  await page.getByPlaceholder('9876543210').fill('9876543210');
  await page.getByPlaceholder('12, Main Road, Bengaluru').fill('12, Main Road, Bengaluru');
  await page.getByRole('button', { name: 'Register customer' }).click();

  await expect(page.getByText('Customer registered successfully')).toBeVisible();

  await page.getByRole('combobox', { name: 'Customer' }).selectOption({ label: 'Asha Rao' });
  await page.getByPlaceholder('SB-1001').first().fill('SB-1001');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText('Account created successfully')).toBeVisible();
  await expect(page.getByText('SB-1001').first()).toBeVisible();
});
