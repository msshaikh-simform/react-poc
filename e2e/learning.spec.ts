import { expect, nav, signIn, test } from './helpers'

test('learning map shows the steps and Start opens that topic', async ({ page }) => {
  await signIn(page)
  await nav(page, 'Learning map')
  await page.getByRole('button', { name: 'Steps for Debounce with a custom hook' }).click()
  await expect(page.getByText('One request with search=plate, not five.')).toBeVisible()

  await page.getByRole('link', { name: 'Start Debounce with a custom hook' }).click()
  await expect(page).toHaveURL(/materials\?topic=debounce/)
  const topic = page.locator('details.concept[open]')
  await expect(topic).toContainText('Debounce with a custom hook')
  await topic.getByRole('button', { name: /Show code/ }).click()
  await expect(topic.locator('pre')).toContainText('export function useDebounce')
})

test('every screen opens from the menu and survives a deep-link refresh', async ({ page }) => {
  await signIn(page)
  for (const path of ['/', '/materials', '/materials/3/history', '/quotes/new', '/quotes', '/labs', '/ship', '/learn']) {
    await page.goto(path)
    await page.reload()
    await expect(page.locator('main h1')).toBeVisible()
  }
  await page.goto('/nope')
  await expect(page.getByText('404')).toBeVisible()
})
