import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { suggest } from '../web/pdf-text'
import { add, button, dialog, error, field, filesInStore, message, order, summary } from './case-helpers'

const handout = 'output/pdf/shopping-exercise.pdf'
const input = (page: Page) => page.locator('input[type=file]')
const checkbox = (page: Page) => page.getByRole('checkbox')
const suggestions = (page: Page) => page.getByRole('region', {name:'PDF suggestions'})
const upload = (page: Page, buffer: Buffer) =>
  input(page).setInputFiles({name:'example.pdf', mimeType:'application/pdf', buffer})

async function digital(page: Page, html: string) {
  const blank = await page.context().newPage()
  try {
    await blank.setContent('<style>body{font:14px Arial}</style>' + html)
    return await blank.pdf({format:'A4'})
  } finally { await blank.close() }
}

async function read(page: Page, file: Buffer | string) {
  await button(page, 'Read a PDF').click()
  if (typeof file === 'string') await input(page).setInputFiles(file)
  else await upload(page, file)
  await expect(suggestions(page)).toBeVisible()
}

async function confirm(page: Page, name: string) {
  const submit = button(page, name)
  await expect(submit).toBeDisabled()
  await checkbox(page).check()
  await submit.click()
  await expect(dialog(page)).toHaveCount(0)
}

test('only clear INR statements yield suggestions with exact paise, dates and transfer IDs', () => {
  const readLines = (...lines: string[]) => suggest(lines, 2, 'KEY-71', 'Bank account').suggestions
  const candidates = readLines('Order #KEY-71', 'We confirm a refund of Rs. 1,23,456.78 on 12 Dec 2026.',
    '2026-12-18 | Credit INR 1,999.09 posted. Reference TX.35.')
  expect(candidates).toMatchObject([
    {page:2, line:2, type:'promise', date:'2026-12-12', paise:12345678, order:'KEY-71'},
    {page:2, line:3, type:'refund', date:'2026-12-18', paise:199909, reference:'TX.35'},
  ])
  for (const value of ['0', '9.999', '2e6', '-50', '1,20', '1,,000', '1, 200', '1.30.12', '3,00,00',
    '1 to 100', '12 lakh', '500 or INR 400', '300 / USD 4', '90071992547409.92']) {
    expect(readLines('Refund confirmed INR ' + value), value).toEqual([])
  }
  for (const text of ['Credit INR 600 not posted', 'Credit INR 600 posted pending verification',
    'Your INR 600 refund has been initiated', 'We will be credited INR 500', 'Credit of INR 600 posted then reversed',
    'Invoice paid INR 600', 'Refund approved as a voucher INR 600', 'We may have credited INR 600',
    'Credit INR 600 posted to card', 'Credit INR 600 posted for order OTHER', 'Refund approved for USD 30 or INR 600',
    'Credit INR 600 posted?', 'Credit INR 600 posted\u202e', 'Credit posted INR 600 or 900', 'Please confirm a refund of INR 600', 'Credit INR 900 to be posted']) {
    expect(readLines(text), text).toEqual([])
  }
  expect(readLines('UPI', 'INR 800 credited')).toEqual([])
  expect(readLines('24 May 2026 | INR 800 credited')).toMatchObject([{date:'2026-05-24'}])
  expect(readLines('Refund confirmed INR 500', 'INR 800 credited to UPI')).toMatchObject([{paise:50000}])
  expect(readLines('Order KEY-71','Order OLD-2','INR 600 credited')).toEqual([])
  for (const date of ['02/03/2026', '31 Feb 2026', '2026-12-17 and 2026-12-18', '12 Dec']) {
    const [s] = readLines(date + ' | INR 600 credited Ref A1 Ref A2')
    expect(s.date).toBeUndefined()
    expect(s.reference).toBeUndefined()
  }
  expect(readLines(...Array(18).fill('INR 600 credited'))).toHaveLength(12)
})

test('page selection, cancellation, review and confirmation isolate unapproved amounts', async ({page}) => {
  await page.goto('/')
  await order(page, 'Wireless earbuds', 'A')
  await read(page, handout)
  await expect(suggestions(page).locator('.suggestion')).toHaveCount(3)
  await expect(button(page, 'Check credit')).toHaveCount(2)
  await button(page, 'Next page').click()
  await expect(suggestions(page)).toContainText('different or unclear order ID')
  await expect(button(page, 'Check promise')).toHaveCount(0)
  await button(page, 'Previous page').click()
  await button(page, /Show line/).nth(1).click()
  await expect(dialog(page).locator('.line-marker')).toBeVisible()
  await button(page, 'Check promise').click()
  await expect(field(page,'date')).toHaveValue('')
  await expect(field(page,'amount')).toHaveValue('4999.00')
  await expect(field(page,'location')).toHaveJSProperty('readOnly', true)
  await field(page,'date').fill('2026-12-10')
  await button(page, 'Review promise').click()
  await expect(button(page, 'Confirm promise')).toBeDisabled()
  await checkbox(page).check()
  await button(page, 'Back to edit').click()
  await button(page, 'Review promise').click()
  await expect(checkbox(page)).not.toBeChecked()
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(summary(page)).not.toContainText('₹4,999')
  await expect(message(page)).toContainText('confirm the refund amount')
  expect(await filesInStore(page)).toBe(0)
  await read(page, handout)
  await button(page, 'Check promise').click()
  await field(page,'date').fill('2026-12-10')
  await button(page, 'Review promise').click()
  await confirm(page, 'Confirm promise')
  await page.reload()
  await expect(summary(page)).toContainText('₹4,999')
  await expect(summary(page)).toContainText('Unknown')
  await button(page, /Refund promised/).click()
  await expect(dialog(page)).toContainText('We confirm a refund of ₹4,999 for order A.')
  await button(page, /View file.*Page 1/).click()
  await expect(dialog(page).locator('.line-marker')).toBeVisible()
  await expect(button(page,'Remove file')).toHaveCount(0)
  await button(page,'Next page').click()
  await button(page, 'Return to cited page 1').click()
  await expect(dialog(page).locator('.line-marker')).toBeVisible()
})

test('360 px • two matching lines require explicit linking and share a single original through deletion', async ({page}) => {
  await page.setViewportSize({width:360,height:800})
  await page.goto('/')
  await order(page, 'Wireless earbuds', 'A')
  await add(page, '4999')
  await read(page, handout)
  await button(page,'Check credit').first().click()
  await field(page,'date').fill('2026-12-15')
  await button(page,'Review credit').click()
  await confirm(page,'Confirm credit')
  await expect(summary(page)).toContainText('₹1,000')
  await button(page, '[C2]').click()
  await button(page, /View file/).click()
  await button(page, 'Find another record in this PDF').click()
  await expect(suggestions(page)).toContainText('Already saved as C2')
  await expect(button(page,'Check credit')).toHaveCount(1)
  await button(page,'Check credit').click()
  await field(page,'date').fill('2026-12-15')
  await button(page,'Review credit').click()
  await expect(error(page)).toContainText('Possible duplicate')
  await button(page,'Review as one credit').click()
  expect(await dialog(page).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await confirm(page,'Link and count once')
  await page.reload()
  await expect(message(page)).toContainText('[P1, C2, C3]')
  await expect(summary(page)).toContainText('₹1,000')
  expect(await filesInStore(page)).toBe(1)
  await button(page,'[C2, C3]').click()
  await button(page,'Remove record').first().click()
  await button(page,'Remove and reconfirm').click()
  await button(page,'[C3]').click()
  await button(page,/View file/).click()
  await expect(dialog(page).locator('.line-marker')).toBeVisible()
  await button(page,'Source details').click()
  await button(page,'Remove record').click()
  await button(page,'Confirm removal').click()
  await expect(summary(page)).toContainText('Unknown')
  expect(await filesInStore(page)).toBe(0)
})

test('corrections retain the original excerpt, pause sharing and require a fresh review to restore it', async ({page}) => {
  const traffic: string[] = []
  page.on('request', req => traffic.push(req.url() + (req.postData() ?? '') + JSON.stringify(req.headers())))
  page.on('websocket', socket => socket.on('framesent', event => traffic.push(String(event.payload))))
  await page.goto('/')
  await order(page)
  await add(page,'3200')
  const pdf = await digital(page, '<p>Order KEY-71</p><p>18 Dec 2026 | Credit INR 2,600.50 posted. Reference BANK-653.</p>' +
    '<p>PRIVATE-MARKER-9941 &lt;img src=https://invalid.example/test&gt;</p>')
  await read(page,pdf)
  await dialog(page).locator('summary').click()
  await expect(dialog(page).locator('ol')).toContainText('PRIVATE-MARKER-9941')
  await expect(dialog(page).locator('img,iframe,a,object')).toHaveCount(0)
  await button(page, 'Check credit').click()
  await expect(field(page,'date')).toHaveValue('2026-12-18')
  await expect(field(page,'reference')).toHaveValue('BANK-653')
  await field(page, 'amount').fill('2699')
  await button(page, 'Review credit').click()
  await expect(dialog(page)).toContainText('Sharing will pause')
  await confirm(page, 'Confirm credit')
  await expect(summary(page)).toContainText('₹501')
  await page.reload()
  await expect(message(page)).toContainText('Sharing paused')
  await expect(button(page, 'Copy message')).toHaveCount(0)
  await expect(button(page, 'Download message as text')).toHaveCount(0)
  await button(page,/Credit posted/).click()
  await expect(dialog(page)).toContainText('INR 2,600.50')
  await button(page,'Edit record').click()
  await field(page,'amount').fill('2600.50')
  await button(page,'Review credit').click()
  await confirm(page,'Confirm changes')
  await expect(summary(page)).toContainText('₹599.50')
  const download = page.waitForEvent('download')
  await button(page,'Download message as text').click()
  const text = await readFile(await (await download).path(),'utf8')
  expect(text).toContain('₹599.50 [P1, C2]')
  expect(text).not.toMatch(/PRIVATE-MARKER|BANK-653|2,699/)
  expect(traffic.join(' ')).not.toMatch(/PRIVATE-MARKER|BANK-653|invalid\.example/)
  const stored = await page.evaluate(() => new Promise<string>((resolve,reject) => {
    const req = indexedDB.open('refundthread-cases')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      const db = req.result
      const rows = db.transaction('cases').objectStore('cases').getAll()
      rows.onsuccess = () => { db.close(); resolve(JSON.stringify(rows.result)) }
    }
  }))
  expect(stored).toContain('BANK-653')
  expect(stored).not.toContain('PRIVATE-MARKER')
})

test('columns, other orders, page changes and page-specific locators stay separate', async ({page}) => {
  await page.goto('/')
  await order(page)
  const pdf = await digital(page,
    '<div style="break-after:page"><div style="display:flex;justify-content:space-between">' +
    '<span>Refund confirmed INR 900 for order KEY-71</span><span>2026-12-21</span></div>' +
    '<p>Credit INR 1500 posted for order WRONG.</p><p>Credit INR 300 posted to UPI.</p></div>' +
    '<p>Order KEY-71</p><p>2026-12-14 | We confirm a refund of INR 3,200.</p>')
  await read(page,pdf)
  await expect(suggestions(page).locator('.suggestion')).toHaveCount(1)
  await expect(suggestions(page)).toContainText('Date needed')
  await expect(button(page,'Check credit')).toHaveCount(0)
  await button(page,'Next page').click()
  await expect(suggestions(page)).toContainText('₹3,200')
  await button(page,'Check promise').click()
  await expect(field(page,'date')).toHaveValue('2026-12-14')
  await expect(button(page,'Previous page')).toBeDisabled()
  await button(page,'Review promise').click()
  await confirm(page,'Confirm promise')
  await page.reload()
  await button(page,/Refund promised/).click()
  await button(page,/View file.*Page 2/).click()
  await expect(dialog(page)).toContainText('Page 2 of 2')
  await expect(dialog(page).locator('.line-marker')).toBeVisible()
})

test('image-only pages and invalid PDFs keep manual entry available without inventing evidence', async ({page}) => {
  await page.goto('/')
  await order(page)
  const img = (await page.screenshot()).toString('base64')
  const pdf = await digital(page, '<div style="break-after:page"><img width="200" src="data:image/png;base64,' + img +
    '"></div><img width="400" src="data:image/png;base64,' + img + '">')
  await read(page,pdf)
  await expect(suggestions(page)).toContainText('No selectable text')
  await button(page,'Next page').click()
  await expect(suggestions(page)).toContainText('No selectable text')
  await upload(page, Buffer.from('%PDF-1.4\nmalformed'))
  await expect(error(page)).toContainText('Cannot preview')
  await expect(suggestions(page)).toHaveCount(0)
  await button(page,'Back to case').click()
  expect(await filesInStore(page)).toBe(0)
  await add(page,'1800')
  await expect(summary(page)).toContainText('Unknown')
})

test('an older tab cannot confirm a suggestion against a changed order or leave an orphan file', async ({page, context}) => {
  await page.goto('/')
  await order(page)
  const other = await context.newPage()
  await other.goto(page.url())
  const pdf = await digital(page, '<p>Refund approved INR 2,000.00 on 12 December 2026.</p>')
  await read(page,pdf)
  await button(page,'Check promise').click()
  await button(page,'Review promise').click()
  await checkbox(page).check()
  await add(other, '3200')
  await button(page,'Confirm promise').click()
  await expect(error(page)).toContainText('Another tab')
  expect(await filesInStore(page)).toBe(0)
  await button(page,'Reload cases').click()
  await expect(summary(page)).toContainText('₹3,200')
})

test('a dense page discards partial suggestions and a new file fully replaces the reading', async ({page}) => {
  await page.goto('/')
  await order(page)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  const dense = await digital(page, '<p>Refund confirmed INR 640</p><div style="font:4px/5px monospace">' +
    ('S'.repeat(150) + '<br>').repeat(128) + '</div>')
  await read(page,dense)
  await expect(suggestions(page)).toContainText('text limit')
  await expect(button(page,'Check promise')).toHaveCount(0)
  const next = await digital(page,'<p>18/12/2026 | Credit INR 800 posted</p>')
  await upload(page,next)
  await button(page, 'Check credit').click()
  await expect(field(page,'date')).toHaveValue('')
  await expect(field(page,'reference')).toHaveValue('')
  await expect(field(page,'amount')).toHaveValue('800.00')
  await button(page,'Back to PDF').click()
  await expect(suggestions(page)).not.toContainText('640')
  expect(errors).toEqual([])
  expect(await filesInStore(page)).toBe(0)
})
