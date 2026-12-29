import { expect, test } from '@playwright/test'

test('live assessment and population journey', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('API Connected')).toBeVisible()
  await expect(page.locator('.recharts-wrapper').first()).toBeVisible()
  await page.getByRole('link', { name: 'Assessment', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Patient assessment' })).toBeVisible()
  await page.getByRole('button', { name: 'Submit assessment' }).click()
  await expect(page.getByRole('heading', { name: 'Assessment inputs' })).toBeVisible()

  // Synthetic values used solely for software verification.
  for (const [label, value] of [
    ['Age (years)', '40'], ['Total bilirubin', '1'], ['Direct bilirubin', '0.3'],
    ['Alkaline phosphatase', '100'], ['ALT (SGPT)', '25'], ['AST (SGOT)', '24'],
    ['Total proteins', '7'], ['Albumin', '4'], ['Albumin / globulin ratio', '1.3'],
  ]) await page.getByLabel(label, { exact: true }).fill(value)
  await page.getByLabel('Gender (dataset category)').selectOption('Female')
  await page.getByRole('button', { name: 'Submit assessment' }).click()
  await expect(page.getByRole('heading', { name: 'Classification result' })).toBeVisible({ timeout: 90_000 })
  await expect(page.getByText('Liver-patient class probability', { exact: false })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Model contribution explanation' })).toBeVisible()
  await expect(page.getByText('SHAP explains model output', { exact: false })).toBeVisible()

  await page.getByRole('link', { name: 'Population', exact: true }).click()
  await page.getByRole('combobox', { name: 'Country', exact: true }).selectOption('IND')
  await expect(page.getByRole('heading', { name: 'Country ranking · estimated deaths' })).toBeVisible()
  await expect(page.getByText('India', { exact: true }).last()).toBeVisible()
  await page.getByRole('combobox', { name: 'Chart measure' }).selectOption('crude_rate')
  await expect(page.getByRole('heading', { name: 'Country ranking · crude rate per 100,000' })).toBeVisible()
})

test('workspace navigation on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Research dashboard' })).toBeVisible()
  await page.getByRole('link', { name: 'Performance', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Held-out model evaluation' })).toBeVisible()
  await page.getByRole('link', { name: 'History', exact: true }).click()
  await expect(page.getByText('History is disabled', { exact: false })).toBeVisible()
})
