import { expect, nav, row, signIn, test } from './helpers'

// Chrome stops an idle service worker and forgets which tabs it was mocking.
// The app must keep working when that happens.
test('keeps working after the browser stops the mock service worker', async ({ context, page }) => {
  await signIn(page)
  const cdp = await context.newCDPSession(page)
  await cdp.send('ServiceWorker.enable')
  await cdp.send('ServiceWorker.stopAllWorkers')

  await nav(page, 'Materials')

  await expect(row(page, 'AC-001')).toBeVisible()
  await expect(page.getByText('is not valid JSON')).toHaveCount(0)
})

test('writes still work after a stop, and the worker takes over again', async ({ context, page }) => {
  await signIn(page)
  const cdp = await context.newCDPSession(page)
  await cdp.send('ServiceWorker.enable')
  await cdp.send('ServiceWorker.stopAllWorkers')

  // sign out and in again are both POSTs: the web server alone would answer 404
  await page.getByRole('button', { name: /Sign out/ }).click()
  await page.getByRole('button', { name: 'Sign in as Admin' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

  const list = page.waitForResponse((res) => res.url().includes('/api/materials?'))
  await nav(page, 'Materials')
  expect((await list).fromServiceWorker()).toBe(true)
})
