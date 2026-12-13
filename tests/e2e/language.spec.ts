import { expect, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

test('English cards, language selection and shared study progress', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Start studying' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'de', exact: true })).toHaveAttribute('lang', 'nl');
  const translation = page.getByText('The woman lives in the city.');
  await expect(translation).toHaveCount(0);
  await page.getByRole('button', { name: 'Show answer' }).click();
  await expect(translation).toBeVisible();
  await expect(page.getByRole('region', { name: 'Answer' })).toContainText('definite article');
  await page.getByRole('button', { name: 'Good' }).click();
  await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible();

  await page.getByRole('link', { name: 'Today', exact: true }).click();
  const english = page.getByRole('radio', { name: 'English' });
  const chinese = page.getByRole('radio', { name: '中文' });
  await expect(english).toBeChecked();
  await chinese.click();
  await expect(page.getByLabel('今日概况')).toContainText('1今日已复习');
  await page.reload();
  await expect(chinese).toBeChecked();
  await english.click();
  await expect(page.getByLabel('Today at a glance')).toContainText('1Reviewed today');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(english).toBeChecked();
  await page.getByRole('link', { name: 'Words', exact: true }).click();
  await page.getByRole('searchbox').fill('bicycle');
  await page.getByRole('link', { name: /^de fiets / }).click();
  await expect(page.getByText('In the Netherlands almost everyone gets around by bike.')).toBeVisible();
});
