import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/race-probe', route => route.fulfill({
    contentType: 'text/html',
    body: '<div id="root"></div><script type="module" src="/tests/request-races.js"></script>',
  }))
  await page.goto('/race-probe')
  await page.waitForFunction(() => window.requests?.length === 2)
})

async function deliver(page, url, data, index = 0) {
  await page.waitForFunction(([url, index]) =>
    window.requests.filter(r => r.url === url).length > index, [url, index])
  await page.evaluate(async ([url, data, index]) => {
    const request = window.requests.filter(r => r.url === url)[index]
    request.resolve({ ok: true, json: async () => data })
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }, [url, data, index])
}

test('account switches and repeated fetches reject obsolete responses', async ({ page }) => {
  const first = '/api/snapshots?account_id=1'
  const second = '/api/snapshots?account_id=2'
  await page.getByRole('button', { name: 'Switch' }).click()
  await page.waitForFunction(() => window.requests.length === 4)
  await page.getByText('Refresh').click()
  await deliver(page, second, ['current'], 1)
  await deliver(page, first, ['other account'])
  await deliver(page, second, ['old'])
  await expect(page.locator('output')).toContainText('"snapshots":["current"]')
  await expect(page.locator('output')).toContainText('"loading":false')
  expect(await page.evaluate(() => window.requests
    .filter(r => r.url.startsWith('/api/snapshots')).map(r => r.signal.aborted)))
    .toEqual([true, true, false])
})

test('a pending History page cannot append to another filter', async ({ page }) => {
  await deliver(page, '/api/events?', { events: ['first'], next_cursor: 'next' })
  await expect(page.locator('output')).toContainText('first')
  await page.getByText('More', { exact: true }).click()
  await expect(page.locator('output')).toContainText('"loadingMore":true')
  await page.getByRole('button', { name: 'Switch' }).click()
  await deliver(page, '/api/events?all=true', { events: ['filtered'] })
  await deliver(page, '/api/events?cursor=next', { events: ['late'] })
  await expect(page.locator('output')).toContainText('"events":["filtered"]')
  await expect(page.locator('output')).toContainText('"loadingMore":false')
})
