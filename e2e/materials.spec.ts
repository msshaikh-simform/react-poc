import { expect, fillMaterial, nav, row, signIn, simulate, test } from './helpers'

const stat = (page: import('@playwright/test').Page, label: string) =>
  page.locator('.stat').filter({ hasText: label }).locator('strong')

test('create, read, update, delete: data stays correct and survives reload', async ({ page }) => {
  await signIn(page)
  await expect(stat(page, 'Materials')).toHaveText('25')
  await expect(stat(page, 'Stock value')).toHaveText('$204,005.00')

  // Create (lower-case code is normalised)
  await nav(page, 'Materials')
  await page.getByRole('button', { name: 'Add material' }).click()
  await fillMaterial(page, { code: 'pl-090', name: 'Demo plate', price: '2.50', stock: '10' })
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByRole('searchbox').fill('PL-090')
  await expect(row(page, 'PL-090')).toContainText('$2.50 / lb')
  await nav(page, 'Dashboard')
  await expect(stat(page, 'Materials')).toHaveText('26')
  await expect(stat(page, 'Stock value')).toHaveText('$204,030.00')

  // Update, then reload: still there
  await nav(page, 'Materials')
  await page.getByRole('searchbox').fill('PL-090')
  await page.getByRole('button', { name: 'Edit PL-090' }).click()
  await fillMaterial(page, { price: '4', stock: '100' })
  await expect(row(page, 'PL-090')).toContainText('$4.00 / lb')
  await page.reload()
  await expect(row(page, 'PL-090')).toContainText('$4.00 / lb')
  await nav(page, 'Dashboard')
  await expect(stat(page, 'Stock value')).toHaveText('$204,405.00')

  // Delete
  await nav(page, 'Materials')
  await page.getByRole('searchbox').fill('PL-090')
  await page.getByRole('button', { name: 'Delete PL-090' }).click()
  await expect(page.getByText('No materials match')).toBeVisible()
  await nav(page, 'Dashboard')
  await expect(stat(page, 'Materials')).toHaveText('25')
  await expect(stat(page, 'Stock value')).toHaveText('$204,005.00')
})

test('rejects invalid and duplicate input', async ({ page }) => {
  await signIn(page)
  await nav(page, 'Materials')
  await page.getByRole('button', { name: 'Add material' }).click()
  await fillMaterial(page, { code: 'abc', name: 'x', price: '1.234', stock: '-1' })
  for (const message of ['Use 2 letters', 'At least 3', 'At most 2 decimals', 'Cannot be negative']) {
    await expect(page.getByRole('dialog').getByText(message)).toBeVisible()
  }
  await fillMaterial(page, { code: 'pl-001', name: 'Test plate', price: '5', stock: '1' })
  await expect(page.getByText('Code PL-001 already exists.')).toBeVisible()
})

test('two tabs cannot silently overwrite each other', async ({ page, context }) => {
  await signIn(page)
  await page.goto('/materials?search=PL-001')
  const second = await context.newPage()
  await second.goto('/materials?search=PL-001')

  await page.getByRole('button', { name: 'Edit PL-001' }).click()
  await second.getByRole('button', { name: 'Edit PL-001' }).click()
  await fillMaterial(page, { price: '9' })
  await expect(page.getByRole('dialog')).toBeHidden()
  await fillMaterial(second, { name: 'Renamed in tab two' })

  await expect(second.getByText('Someone else changed this material')).toBeVisible()
  await page.reload()
  await expect(row(page, 'PL-001')).toContainText('$9.00')
  await expect(row(page, 'PL-001')).not.toContainText('Renamed')
})

test('paging, filtering and the search box stay in step with the URL', async ({ page }) => {
  await signIn(page)
  await nav(page, 'Materials')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Page 4 of 4')).toBeVisible()

  // deleting the only row on the last page moves back a page
  await expect(page.getByRole('button', { name: /^Delete / })).toHaveCount(1) // page 4 has loaded
  await page.getByRole('button', { name: /^Delete / }).click()
  await expect(page.getByText('Page 3 of 3')).toBeVisible()

  await page.getByRole('searchbox').fill('plate')
  await expect(page).toHaveURL(/search=plate/)
  await nav(page, 'Materials') // menu click clears the URL, the box must follow
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await page.waitForTimeout(600)
  await expect(page).not.toHaveURL(/search=/)

  await page.goto('/materials?page=abc&sort=nope&category=Nope')
  await expect(page.getByText('Page 1 of 3')).toBeVisible()
})

test('a viewer can read but not change', async ({ page }) => {
  await signIn(page, 'Viewer')
  await nav(page, 'Materials')
  await expect(page.getByRole('cell', { name: 'AC-001', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /^(Add|Edit|Delete)/ })).toHaveCount(0)
  await page.goto('/quotes/new')
  await expect(page.getByRole('alert')).toContainText('403')
})

test('server outage: readable error, typed note is kept, then recovery', async ({ page }) => {
  await signIn(page)
  await page.goto('/materials/1/notes')
  await page.getByLabel('New note').fill('Checked with supplier')
  await page.getByRole('button', { name: 'Add note' }).click()
  await expect(page.getByRole('listitem').filter({ hasText: 'Checked with supplier' })).toContainText('demo admin')
  await expect(page.getByText('(sending…)')).toBeHidden() // saved, not just shown optimistically

  await simulate(page, /Server down/)
  await page.getByLabel('New note').fill('Second note')
  await page.getByRole('button', { name: 'Add note' }).click()
  await expect(page.getByRole('alert')).toContainText('The server had a problem')
  await expect(page.getByLabel('New note')).toHaveValue('Second note')

  await simulate(page, /Server down/, false)
  await page.getByRole('button', { name: 'Add note' }).click()
  await expect(page.getByRole('listitem').filter({ hasText: 'Second note' })).toBeVisible()
})

test('an expired token refreshes without the user noticing', async ({ page }) => {
  await signIn(page)
  await nav(page, 'Materials')
  await simulate(page, /Expire token/)
  await page.getByRole('button', { name: 'Refetch screen' }).click()
  await expect(page.locator('.log')).toContainText('POST /auth/refresh')
  await expect(page.getByRole('cell', { name: 'AC-001', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Materials' })).toBeVisible()
})
