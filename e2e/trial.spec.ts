import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const button = (page: Page, name: RegExp | string) => page.getByRole('button', { name, exact: typeof name === 'string' })
const summary = (page: Page) => page.getByRole('region', { name: 'Refund overview' })
const draft = (page: Page) => page.locator('.draft')
const pane = (page: Page) => page.getByRole('dialog')

async function enter(page: Page, id = 'E') {
  await page.goto('/#' + id)
  await expect(button(page, 'Demo cases')).toBeVisible()
  await expect(page.locator('.card-head svg').first()).toBeVisible()
}

async function record(page: Page, key = 'E') {
  return page.evaluate(id => new Promise<string>((resolve, reject) => {
    const open = indexedDB.open('refundthread-demo')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const request = db.transaction('cases').objectStore('cases').get(id)
      request.onsuccess = () => resolve(JSON.stringify(request.result ?? null))
      request.onerror = () => reject(request.error)
      db.close()
    }
  }), key)
}

async function save(page: Page) {
  await button(page, 'Save case').click()
  await expect(page.getByRole('status')).toContainText('Saved on this device')
}

async function confirmCredit(page: Page) {
  await button(page, 'Review credit').click()
  await expect(pane(page)).toContainText('POST-2')
  await button(page, 'Confirm credit').click()
  await expect(pane(page)).toHaveCount(0)
}

async function textFile(page: Page) {
  const download = page.waitForEvent('download')
  await button(page, 'Download message as text').click()
  return readFile(await (await download).path(), 'utf8')
}

test('E05–E07 • isolate preview from storage, clipboard and text export', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await enter(page)
  await expect(summary(page)).toContainText('₹1,000')
  await button(page, 'What if?').click()
  await expect(page.locator('.action')).toContainText('₹400')
  await expect(summary(page)).toContainText('₹1,000')
  await save(page)
  const saved = await record(page)
  expect(JSON.parse(saved).data.sources).toHaveLength(6)
  expect(JSON.stringify(JSON.parse(saved).data)).not.toMatch(/E07|POST-2|40000|difference|preview/)
  await button(page, 'Copy message').click()
  await expect(button(page, 'Copied')).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('₹1,000')
  expect(copied).not.toMatch(/E07|₹400|₹600/)
  expect(await textFile(page)).toBe(copied)
  await button(page, 'Discard').click()
  await expect(summary(page)).toContainText('₹1,000')
  await button(page, 'What if?').click()
  await page.reload()
  await expect(button(page, 'What if?')).toBeVisible()
  expect(await record(page)).toBe(saved)
  await confirmCredit(page)
  await expect(summary(page)).toContainText('₹4,599')
  await expect(draft(page)).toContainText('₹400 [E05, E06, E07]')
  expect(await textFile(page)).not.toContain('₹1,000')
  await save(page)
  await page.reload()
  await expect(summary(page)).toContainText('₹400')
  expect(JSON.parse(await record(page)).data.sources).toHaveLength(7)
  await button(page, /To clarify/).click()
  await expect(pane(page).locator('article')).toHaveCount(3)
  await expect(pane(page)).toContainText('POST-1')
  await expect(pane(page)).toContainText('POST-2')
  await page.keyboard.press('Escape')
  await button(page, 'Reset demo').click()
  await button(page, 'Restore original').click()
  await expect(summary(page)).toContainText('₹1,000')
  await expect(draft(page)).not.toContainText('E07')
  await button(page, 'Delete saved case').click()
  await button(page, 'Delete permanently').click()
  await expect(page.getByRole('status')).toContainText('deleted')
  expect(await record(page)).toBe('null')
  await page.reload()
  await expect(summary(page)).toContainText('₹1,000')
  await expect(button(page, 'Delete saved case')).toHaveCount(0)
})

for (const [key, balance, first, second] of [['A','₹1,000','A1','A4'],['B','₹600','B2','B4']]) {
  test(key + ' • require a decision and retain both citations on one posting', async ({ page }) => {
    await enter(page, key)
    await expect(summary(page)).toContainText('Unknown')
    await expect(button(page, 'Copy message')).toHaveCount(0)
    await button(page, 'Compare').click()
    await expect(pane(page).locator('article')).toHaveCount(2)
    await button(page, 'Close').click()
    await button(page, 'Count once').click()
    await expect(summary(page)).toContainText(balance)
    await button(page, /Received ₹/).click()
    for (const source of [first,second]) await expect(pane(page)).toContainText(source)
    await button(page, 'Remove source').first().click()
    await button(page, 'Confirm removal of ' + first).click()
    await expect(summary(page)).toContainText('Unknown')
    await button(page, 'Review edit').click()
    await button(page, 'Reconfirm amount').click()
    await expect(summary(page)).toContainText(balance)
    await expect(draft(page)).not.toContainText(first)
    await expect(draft(page)).toContainText(second)
    await save(page)
    await page.reload()
    await expect(summary(page)).toContainText(balance)
    expect(await record(page)).toBe('null')
  })
}

test('C • an initiation leaves the amount unknown after a case switch', async ({ page }) => {
  await enter(page)
  await button(page, 'What if?').click()
  await button(page, 'Demo cases').click()
  await button(page, /Desk lamp/).click()
  await expect(summary(page)).toContainText('Unknown')
  await expect(summary(page)).not.toContainText('₹0')
  await expect(draft(page)).toContainText('payment confirmation')
  await expect(draft(page)).not.toContainText('₹')
  await expect(page.locator('main')).not.toContainText('E07')
})

test('360 px • keyboard navigation, correction, removal and a network marker', async ({ page, baseURL }) => {
  const sent: string[] = []
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => {
    sent.push(r.url() + JSON.stringify(r.headers()) + (r.postData() || ''))
    if (new URL(r.url()).origin !== baseURL && !r.url().startsWith('blob:')) errors.push(r.url())
  })
  page.on('websocket', ws => ws.on('framesent', event => sent.push(String(event.payload))))
  await page.setViewportSize({width: 360, height: 800})
  await enter(page)
  const source = button(page, /Received ₹/)
  for (let step = 0; step < 12 && !await source.evaluate(el => document.activeElement === el); step++) {
    await page.keyboard.press('Tab')
  }
  await expect(source).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(pane(page)).toContainText('Line 1')
  await page.keyboard.press('Escape')
  await expect(source).toBeFocused()
  await page.keyboard.press('Enter')
  await button(page, 'Edit amount').click()
  const input = page.getByLabel('Amount in INR')
  await input.fill('100.123')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('two decimal')
  await input.fill('4732.19')
  await input.press('Enter')
  await expect(summary(page)).toContainText('Unknown')
  await expect(button(page, 'Copy message')).toHaveCount(0)
  await button(page, 'Review edit').click()
  await button(page, 'Reconfirm amount').click()
  await expect(summary(page)).toContainText('₹266.81')
  await expect(button(page, 'Copy message')).toHaveCount(0)
  await save(page)
  await page.reload()
  await expect(summary(page)).toContainText('₹266.81')
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 360)
  await button(page, /Received ₹/).click()
  await expect(pane(page)).toContainText('₹3,999')
  await button(page, 'Remove source').click()
  await button(page, 'Confirm removal of E06').click()
  await expect(summary(page)).toContainText('Unknown')
  await expect(draft(page)).toContainText('payment confirmation')
  await save(page)
  expect(JSON.parse(await record(page)).data.sources).toHaveLength(5)
  expect(sent.join(' ')).not.toMatch(/473219|4732\.19|POST-1|MQ-1042/)
  expect(errors).toEqual([])
})

test('denied storage leaves demo usable and retry saves it intact', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('deny-once')) {
      sessionStorage.setItem('deny-once', '1')
      const original = Object.getOwnPropertyDescriptor(window, 'indexedDB')!
      window.addEventListener('restore-storage', () =>
        Object.defineProperty(window, 'indexedDB', original), { once: true })
      Object.defineProperty(window, 'indexedDB', { configurable: true, get() {
        throw new DOMException('Blocked for test', 'SecurityError')
      } })
    }
  })
  await enter(page)
  await expect(page.getByRole('alert')).toContainText('storage unavailable')
  await confirmCredit(page)
  await button(page, 'Save case').click()
  await expect(page.getByRole('alert')).toContainText('storage unavailable')
  await expect(summary(page)).toContainText('₹400')
  await page.evaluate(() => window.dispatchEvent(new Event('restore-storage')))
  expect(await page.evaluate(() => typeof indexedDB.open)).toBe('function')
  await save(page)
  await page.reload()
  await expect(summary(page)).toContainText('₹400')
})

test('quota failure and transaction abort both preserve the last complete revision', async ({ page }) => {
  await enter(page)
  await save(page)
  const before = await record(page)
  await confirmCredit(page)
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    let first = true
    IDBObjectStore.prototype.put = function(value, key) {
      if (first) {
        first = false
        throw new DOMException('Full for test', 'QuotaExceededError')
      }
      const request = put.call(this, value, key)
      request.onsuccess = () => this.transaction.abort()
      IDBObjectStore.prototype.put = put
      return request
    }
  })
  for (const message of ['Storage full', 'storage unavailable']) {
    await button(page, 'Save case').click()
    await expect(page.getByRole('alert')).toContainText(message)
    expect(await record(page)).toBe(before)
    await expect(summary(page)).toContainText('₹400')
  }
  await save(page)
  expect(JSON.parse(await record(page)).data.sources).toHaveLength(7)
})

test('a stale tab cannot overwrite, copy, export or delete a newer revision', async ({ page, context }) => {
  await enter(page)
  await save(page)
  const other = await context.newPage()
  await enter(other)
  await expect(button(other, 'Delete saved case')).toBeVisible()
  await confirmCredit(page)
  await save(page)
  const latest = await record(page)
  for (const name of ['Save case', 'Copy message', 'Download message as text', 'Delete saved case']) {
    await button(other, name).click()
    if (name === 'Delete saved case') await button(other, 'Delete permanently').click()
    await expect(other.getByRole('alert')).toContainText('Another tab')
    expect(await record(page)).toBe(latest)
  }
  await button(other, 'Reload case').click()
  await expect(summary(other)).toContainText('₹400')
})

test('keyboard • complete the trial at 360 px, reset filters, review a correction and return focus', async ({page}) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await enter(page)
  // Exercise the actual tab order, including the native modal focus trap.
  async function activate(name: string | RegExp) {
    const target = button(page, name)
    await expect(target).toBeVisible()
    for (let i = 0; i < 32 && !(await target.evaluate(el => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab')
    }
    await expect(target).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await activate('What if?')
  await expect(page.locator('.action')).toContainText('₹400')
  await activate('Discard')
  await activate('Review credit')
  await activate('Confirm credit')
  await expect(summary(page)).toContainText('₹400')
  await activate(/Promised ₹/)
  await activate('Edit amount')
  const input = page.getByLabel('Amount in INR')
  await expect(input).toBeFocused()
  await input.fill('4599.00')
  await page.keyboard.press('Enter')
  await expect(button(page, 'Review edit')).toBeFocused()
  await activate('Review edit')
  await activate('Reconfirm amount')
  await expect(button(page, /Promised ₹/)).toBeFocused()
  await expect(summary(page)).toContainText('Settled')
  await expect(summary(page)).toContainText('₹0')
  await expect(button(page, 'Copy message')).toHaveCount(0)
  await page.getByLabel('Filter evidence').selectOption('pending')
  await expect(page.locator('.thread')).toContainText('No matching events')
  await activate('Reset demo')
  await activate('Restore original')
  await expect(page.locator('.thread .event')).toHaveCount(6)
  await expect(summary(page)).toContainText('₹1,000')
})

test('one paisa excess, restoration and two removals never leave stale claims', async ({ page }) => {
  await enter(page)
  await confirmCredit(page)
  for (const amount of ['4399.01', '3999.00']) {
    await button(page, /15 Dec Credit posted/).click()
    await button(page, 'Edit amount').click()
    await page.getByLabel('Amount in INR').fill(amount)
    await button(page, 'Apply edit').click()
    await button(page, 'Review edit').click()
    await button(page, 'Reconfirm amount').click()
    if (amount === '4399.01') {
      await expect(summary(page)).toContainText('Extra received')
      await expect(summary(page)).toContainText('₹0.01')
      await expect(button(page, 'Copy message')).toHaveCount(0)
    }
  }
  await expect(draft(page)).toContainText('₹400')
  for (const [day, id] of [['18', 'E07'], ['15', 'E06']]) {
    await button(page, new RegExp(day + ' Dec Credit posted')).click()
    await button(page, 'Remove source').click()
    await button(page, 'Confirm removal of ' + id).click()
    await expect(draft(page)).not.toContainText(id)
  }
  await expect(summary(page)).toContainText('Unknown')
  await expect(draft(page)).not.toContainText('₹')
})
