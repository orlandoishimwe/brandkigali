import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill(
    route.request().method() === 'POST' ? { status: 201 } : { status: 503 },
  ))
  await page.goto('/')
})

test('menu opens and closes with Escape', async ({ page }) => {
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('search filters the services', async ({ page }) => {
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByLabel('Search services').fill('voice')
  await expect(page.locator('#list li')).toHaveCount(1)
})

test('carousel moves with the arrows', async ({ page }) => {
  await page.getByRole('button', { name: 'Next project' }).click()
  await expect(page.locator('#stage [aria-live]')).toHaveText('Kwita Izina 25')
})

test('dark mode is remembered', async ({ page }) => {
  const toggle = page.getByRole('switch', { name: 'Dark mode' })
  await toggle.click()
  const theme = await page.locator('html').getAttribute('data-theme')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
})

test('an enquiry can be sent', async ({ page }) => {
  await page.getByLabel('Your name').fill('Test')
  await page.getByLabel('Your email').fill('test@example.com')
  await page.getByLabel('Your message').fill('Hello')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('button', { name: 'Enquiry sent' })).toBeVisible()
})

test('nothing scrolls sideways', async ({ page }) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(extra).toBe(0)
})

test('the circle reaches the Gmail button and returns', async ({ page }) => {
  const gmail = page.locator('#gmail')
  await expect(page.locator('#stage')).toBeVisible()
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect(gmail).toHaveAttribute('data-filled', 'true')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(gmail).toHaveAttribute('data-filled', 'false')
})

for (const scheme of ['light', 'dark']) {
  test(`no serious accessibility problems in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.reload()
    await expect(page.locator('#stage')).toHaveAttribute('aria-busy', 'false')
    const { violations } = await new AxeBuilder({ page }).analyze()
    const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact))
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
  })
}
