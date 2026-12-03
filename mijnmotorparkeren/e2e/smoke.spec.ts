import { test, expect, waitForMap } from './fixtures'

test.describe('Smoke', () => {
  test('home page loads', async ({ page }) => {
    await page.goto('/')
    await waitForMap(page)
    await expect(page).toHaveTitle(/MijnMotorParkeren/i)
  })

  test('header visible', async ({ page }) => {
    await page.goto('/')
    await waitForMap(page)
    await expect(page.locator('header').first()).toBeVisible()
    await expect(page.getByText('MijnMotorParkeren.nl')).toBeVisible()
    await expect(page.getByText('Even snel je motor parkeren')).toBeVisible()
  })

  test('PromoBar visible and dismissable', async ({ page }) => {
    await page.goto('/')
    await waitForMap(page)
    const closeBtn = page.getByRole('button', { name: /sluit/i }).first()
    await expect(closeBtn).toBeVisible()
    await closeBtn.click()
    await expect(closeBtn).not.toBeVisible()
  })

  test('map container renders', async ({ page }) => {
    await page.goto('/')
    await waitForMap(page)
    await expect(page.locator('.leaflet-container')).toBeVisible()
  })

  test('/gemeente/amsterdam loads panel', async ({ page }) => {
    await page.goto('/gemeente/amsterdam')
    await waitForMap(page)
    await expect(
      page.getByRole('heading', { name: 'Gemeente Amsterdam', exact: true })
    ).toBeVisible()
  })

  test('unknown route shows branded 404', async ({ page }) => {
    const response = await page.goto('/bestaat-niet')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Deze pagina staat niet op de kaart'
    )
    await page.getByRole('link', { name: 'Terug naar de kaart' }).click()
    await waitForMap(page)
  })

  for (const path of ['/gemeente/amsterdam', '/stad/abcoude']) {
    test(`${path} keeps the article below the fold before the app mounts`, async ({ page }) => {
      await page.route(/\/src\/App\.tsx/, async (r) => {
        await new Promise((resolve) => setTimeout(resolve, 3000))
        await r.continue()
      })
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const article = page.locator('article')
      await expect(article).toBeAttached()
      const box = await article.boundingBox()
      expect(box!.y).toBeGreaterThanOrEqual(page.viewportSize()!.height)
    })

    test(`${path} hides the article and locks page scroll once mounted`, async ({ page }) => {
      await page.goto(path)
      await waitForMap(page)
      await expect(page.locator('article')).toBeAttached()
      await expect(page.locator('article')).toBeHidden()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollHeight - document.documentElement.clientHeight
      )
      expect(overflow).toBe(0)
    })
  }

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    for (const path of ['/gemeente/amsterdam', '/stad/abcoude']) {
      test(`${path} still shows the article`, async ({ page }) => {
        await page.goto(path)
        await expect(page.locator('article')).toBeVisible()
      })
    }
  })
})

test.describe('Richtlijnen page', () => {
  test('renders article with source and map links', async ({ page }) => {
    await page.goto('/p/richtlijnen')
    await expect(page).toHaveTitle(/Richtlijnen/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Motor parkeren in Nederland')
    await expect(page.getByRole('link', { name: /AVROTROS Radar/ })).toBeVisible()
    await page.getByRole('link', { name: /Volgende/ }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('header links reach it on desktop and mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await waitForMap(page)
    await expect(page.getByRole('link', { name: 'Richtlijnen' })).toHaveAttribute(
      'href',
      '/p/richtlijnen'
    )
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .locator('#mobile-menu')
      .getByRole('link', { name: /Richtlijnen/ })
      .click()
    await expect(page).toHaveURL(/\/p\/richtlijnen$/)
  })

  test('search on the page opens spotlight on the map', async ({ page }) => {
    await page.goto('/p/richtlijnen')
    await page.getByRole('link', { name: 'Zoek gemeente of stad' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page).toHaveURL(/\/$/)
  })

  test('page options menu offers copy, markdown and edit', async ({ page }) => {
    await page.goto('/p/richtlijnen')
    const toggle = page.getByRole('button', { name: 'Pagina-opties' })
    const menu = page.getByRole('menu')
    await expect(async () => {
      await toggle.click()
      await expect(menu).toBeVisible({ timeout: 500 })
    }).toPass()
    await expect(menu.getByRole('menuitem')).toHaveCount(3)
    await expect(menu.getByRole('menuitem', { name: /Bekijk als Markdown/ })).toHaveAttribute(
      'href',
      '/p/richtlijnen.md'
    )
    await page.keyboard.press('Escape')
    await expect(menu).not.toBeVisible()
    await expect(toggle).toBeFocused()
  })

  test('markdown route returns page source without frontmatter', async ({ request }) => {
    const response = await request.get('/p/richtlijnen.md')
    expect(response.status()).toBe(200)
    const text = await response.text()
    expect(text.startsWith('# Motor parkeren in Nederland')).toBe(true)
    expect(text).not.toContain('layout:')
    expect((await request.get('/p/bestaat-niet.md')).status()).toBe(404)
  })
})
