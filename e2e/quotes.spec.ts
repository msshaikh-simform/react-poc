import { expect, fillMaterial, nav, row, signIn, simulate, test } from './helpers'

async function addLine(page: import('@playwright/test').Page, code: string, qty: string) {
  const select = page.getByLabel('Add material')
  const label = (await select.locator('option', { hasText: code }).textContent())!
  await select.selectOption({ label })
  await page.getByLabel(`Quantity for ${code}`).fill(qty)
}

test('quote totals are exact, saved, and status changes persist', async ({ page }) => {
  await signIn(page)
  await nav(page, 'New quote')
  await page.getByLabel('Customer').fill('Test Co-op')
  await addLine(page, 'PL-001', '1000') // 1000 x 0.60 = 600.00
  await addLine(page, 'BT-001', '10') //     10 x 7.90 =  79.00
  // cost 679.00, margin 18% = 122.22, total 801.22
  for (const amount of ['$679.00', '$122.22', '$801.22']) {
    await expect(page.getByText(amount, { exact: true })).toBeVisible()
  }

  await page.getByRole('button', { name: 'Save quote' }).click()
  await expect(row(page, 'Test Co-op')).toContainText('$801.22')
  const saved = page.waitForResponse((r) => r.request().method() === 'PATCH')
  await page.getByLabel('Status of Q-1045').selectOption('Sent')
  await saved // reload only after the server has answered
  await page.reload()
  await expect(page.getByLabel('Status of Q-1045')).toHaveValue('Sent')
  await nav(page, 'Dashboard') // 40,301.84 waiting + 801.22
  await expect(page.locator('.stat').filter({ hasText: 'waiting' })).toContainText('$41,103.06')
})

test('a failed status change rolls back', async ({ page }) => {
  await signIn(page)
  await nav(page, 'Quotes')
  const status = page.getByLabel('Status of Q-1040')
  await expect(status).toHaveValue('Draft')
  await simulate(page, /Server down/)
  await status.selectOption('Won')
  await expect(page.getByText('Rolled back')).toBeVisible()
  await expect(status).toHaveValue('Draft')
})

test('an old draft notices changed prices and deleted materials', async ({ page }) => {
  await signIn(page)
  await nav(page, 'New quote')
  await page.getByLabel('Customer').fill('Stale Draft Ltd')
  await addLine(page, 'PL-001', '100')

  await nav(page, 'Materials')
  await page.getByRole('searchbox').fill('PL-001')
  await page.getByRole('button', { name: 'Edit PL-001' }).click()
  await fillMaterial(page, { price: '2' })
  await expect(row(page, 'PL-001')).toContainText('$2.00')

  await nav(page, 'New quote')
  await expect(page.getByRole('alert')).toContainText('Price changed: PL-001')
  await expect(page.getByRole('button', { name: 'Save quote' })).toBeDisabled()
  await page.getByRole('button', { name: 'Use current prices' }).click()
  await expect(page.getByText('$236.00', { exact: true })).toBeVisible() // 200 + 18%

  await nav(page, 'Materials')
  await page.getByRole('searchbox').fill('PL-001')
  await page.getByRole('button', { name: 'Delete PL-001' }).click()
  await expect(page.getByText('No materials match')).toBeVisible()
  await nav(page, 'New quote')
  await expect(page.getByRole('alert')).toContainText('No longer in the catalog: PL-001')
  await expect(page.getByRole('button', { name: 'Save quote' })).toBeDisabled()
})

test('a damaged draft does not crash the screen', async ({ page }) => {
  await signIn(page)
  await page.evaluate(() => localStorage.setItem('steeldesk-draft', '{not json'))
  await nav(page, 'New quote')
  await expect(page.getByText('No lines yet')).toBeVisible()
})
