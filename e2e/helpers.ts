import { expect, test as base, type Page } from '@playwright/test'

/** Every test gets: a stubbed rates API, auto-accepted confirms, and a "no script errors" check. */
export const test = base.extend<{ guard: void }>({
  guard: [async ({ context, page }, use) => {
    const errors: string[] = []
    await context.route('https://open.er-api.com/**', (route) =>
      route.fulfill({ json: { rates: { USD: 1, INR: 80, EUR: 0.9, CAD: 1.4, GBP: 0.8 }, time_last_update_utc: 'test' } }))
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('dialog', (dialog) => void dialog.accept())
    await use()
    expect(errors, 'uncaught errors in the page').toEqual([])
  }, { auto: true }],
})

export { expect }

export async function signIn(page: Page, role: 'Admin' | 'Viewer' = 'Admin') {
  await page.goto('/')
  await page.getByRole('button', { name: `Sign in as ${role}` }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
}

export const nav = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click()

export const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text })

export async function simulate(page: Page, label: RegExp, on = true) {
  const panel = page.locator('.simulator')
  if (!(await panel.isVisible())) await page.getByRole('button', { name: 'API simulator' }).click()
  await panel.getByLabel(label).setChecked(on)
}

export async function fillMaterial(page: Page, values: Partial<Record<'code' | 'name' | 'price' | 'stock', string>>) {
  const dialog = page.getByRole('dialog')
  if (values.code !== undefined) await dialog.getByLabel(/^Code/).fill(values.code)
  if (values.name !== undefined) await dialog.getByLabel('Name').fill(values.name)
  if (values.price !== undefined) await dialog.getByLabel('Price (USD)').fill(values.price)
  if (values.stock !== undefined) await dialog.getByLabel('Stock').fill(values.stock)
  await dialog.getByRole('button', { name: 'Save' }).click()
}
