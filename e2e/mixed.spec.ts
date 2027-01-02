import { test, expect, type Page } from '@playwright/test'
import { suggest } from '../web/pdf-text'
import { add, button, dialog, error, field, filesInStore, fillProof, message, order, summary } from './case-helpers'

async function term(page: Page, word: 'store credit' | 'deduction', amount: string) {
  await button(page, 'Add ' + word).click()
  await field(page, 'date').fill('2026-12-14')
  await field(page, 'amount').fill(amount)
  await field(page, 'label').fill('Return receipt')
  await field(page, 'location').fill('Line for ' + word)
  await button(page, 'Review ' + word).click()
  await button(page, 'Confirm ' + word).click()
  await expect(dialog(page)).toHaveCount(0)
}

async function decide(page: Page, choices: Record<string, string>, revisit = false) {
  await button(page, revisit ? 'Revisit terms' : 'Review terms').click()
  for (const [id, value] of Object.entries(choices)) await field(page,id).selectOption(value)
  await expect(button(page,'Confirm terms')).toBeDisabled()
  await page.locator('dialog textarea').fill('Seller agreement, 14 Dec.')
  await button(page,'Confirm terms').click()
  await expect(dialog(page)).toHaveCount(0)
}

test('payment wording and reference formats exclude unrelated or uncertain postings', () => {
  const read = (text: string) => suggest([text], 1, 'KEY-71', 'Bank account').suggestions
  for (const s of ['Refund request received', 'Credit card payment posted', 'Interest credited',
    'Credit posted on hold', 'Credit posted then recalled', 'Credit limit posted', 'Cash back credited',
    'Store credit pending', 'Refund credited to a wallet', 'Credit posted for salary', 'Credit posted to store account',
    'Credit posted after deduction', 'Refund approved less charges', 'Credit posted by mistake',
    'Credit posted to a gift card', 'Credit posted but not settled', 'Credit unposted', 'Refund initiated']) {
    expect(read(s + ' INR 456'), s).toEqual([])
  }
  for (const label of ['UTR No','RRN', 'UTR No.', 'Txn Ref', 'Transaction ID', 'Reference number']) {
    expect(read('Refund received INR 56.07 ' + label + ': TX-123')).toMatchObject([{type:'refund', paise:5607, reference:'TX-123'}])
  }
  for (const id of ['XXX1234','000','KEY-71','2026-12-19','TX-1 UTR TX-2','AB12 3456']) {
    expect(read('Credit posted INR 900 Ref ' + id)[0].reference).toBeUndefined()
  }
  expect(read('Refund credited to store-credit INR 456')).toMatchObject([{type:'store',paise:45600}])
  expect(read('Store credit of INR 90 issued')).toMatchObject([{type:'store'}])
  expect(read('Voucher issued INR 900')).toMatchObject([{type:'store'}])
  expect(read('INR 80 deducted')).toMatchObject([{type:'fee'}])
  expect(read('Refund confirmed INR 3200 including voucher INR 500')).toEqual([])
  expect(read('Refund credited INR 2200 and store credit issued INR 500')).toEqual([])
})

test('360 px • gross promise, agreed split, net fee and unagreed terms stay distinct after reload', async ({page}) => {
  await page.setViewportSize({width:360, height:800})
  await page.goto('/')
  await order(page)
  await add(page,'3200')
  await add(page,'2200','TX-35')
  await term(page,'store credit','500')
  await term(page,'deduction','100')
  await expect(summary(page)).toContainText('Review needed')
  await expect(button(page,'Copy message')).toHaveCount(0)
  await decide(page,{S3:'applied',D4:'applied'})
  await expect(summary(page)).toContainText('₹2,600')
  await expect(summary(page)).toContainText('₹400')
  await expect(message(page)).toContainText('remaining ₹400 [P1, S3, D4, C2]')
  await button(page,'[P1, S3, D4, C2]').click()
  await expect(dialog(page).locator('article')).toHaveCount(4)
  await page.keyboard.press('Escape')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(360)
  await decide(page,{S3:'separate', D4:'net'},true)
  await page.reload()
  await expect(summary(page)).toContainText('₹3,200')
  await expect(message(page)).toContainText('remaining ₹1,000 [P1, C2]')
  await decide(page,{S3:'awaiting', D4:'separate'},true)
  await expect(message(page)).toContainText('remaining ₹500 [P1, S3, C2]')
  await expect(message(page)).toContainText('confirm issuance')
  await button(page,'[S3]').click()
  await button(page,'Edit record').click()
  await field(page,'amount').fill('500.05')
  await button(page,'Review store credit').click()
  await button(page,'Confirm changes').click()
  await expect(button(page,'Copy message')).toHaveCount(0)
  await decide(page,{S3:'applied',D4:'applied'})
  await expect(summary(page)).toContainText('₹399.95')
  await button(page,'[D4]').click()
  await button(page,'Remove record').click()
  await button(page,'Confirm removal').click()
  await expect(button(page,'Review terms')).toBeVisible()
  await expect(message(page)).not.toContainText('₹399.95')
})

test('store-only outcome never invents a payment or hides pending issuance', async ({page}) => {
  await page.goto('/')
  await order(page)
  await term(page,'store credit','500')
  await expect(button(page,'Review terms')).toHaveCount(0)
  await add(page,'500')
  await decide(page,{S1:'awaiting'})
  await expect(summary(page)).toContainText('No cash due')
  await expect(message(page)).toContainText('confirm issuance')
  await expect(message(page)).not.toContainText('posted')
  await expect(button(page,'Add credit')).toHaveCount(0)
  await decide(page,{S1:'applied'},true)
  await expect(message(page)).not.toContainText('confirm issuance')
  await term(page,'deduction','1')
  await button(page,'Review terms').click()
  await field(page,'S1').selectOption('applied')
  await field(page,'D3').selectOption('applied')
  await expect(error(page)).toContainText('exceed the promise')
  await expect(button(page,'Confirm terms')).toBeDisabled()
})

test('reject missing transfer IDs and contradictory zero-cash decisions', async ({page}) => {
  await page.goto('/')
  await order(page)
  await add(page,'300')
  await fillProof(page,'200','N/A')
  for (const id of ['N/A','0000','KEY 71','unknown','XXXX9123','pending']) {
    await field(page,'reference').fill(id)
    await button(page,'Review credit').click()
    await expect(error(page)).toContainText('full posted transaction reference')
  }
  await page.keyboard.press('Escape')
  await add(page,'200','TX-10')
  await term(page,'store credit','300')
  await button(page,'Review terms').click()
  await field(page,'S3').selectOption('applied')
  await expect(error(page)).toContainText('posted payment exists')
  await expect(button(page,'Confirm terms')).toBeDisabled()
})

test('one PDF • wrap, tabular INR header, status, source highlights, confirmation and correction', async ({page}) => {
  const blank = await page.context().newPage()
  await blank.setContent(`<style>body{font:13px Arial;margin:28px}table{table-layout:fixed;width:100%;font:12px Arial}td,th{text-align:left;padding:5px;border-bottom:1px solid #dadada}</style>
<h2>Refund summary</h2><p>Order KEY-71</p>
<div>Refund approved:<br>INR 3,200</div><br>
<table><tr><th>Date</th><th>Description</th><th>Amount (INR)</th><th>Reference</th><th>Status</th></tr>
<tr><td>14 Dec 2026</td><td>Store credit</td><td>500</td><td>S-10</td><td>Issued</td></tr>
<tr><td>15 Dec 2026</td><td>Return fee</td><td>100</td><td>D-14</td><td>Deducted</td></tr>
<tr><td>18 Dec 2026</td><td>Credit</td><td>2,200.00</td><td>TX-35</td><td>Posted</td></tr>
<tr><td>19 Dec 2026</td><td>Credit</td><td>400</td><td>TX-36</td><td>Pending</td></tr>
<tr><td>20 Dec 2026</td><td>Credit</td><td>400</td><td>TX-37</td><td>Reversed</td></tr></table>`)
  const buffer = await blank.pdf({format:'A4'})
  await blank.close()
  await page.goto('/')
  await order(page)
  for (const [i,word] of ['promise','store credit','deduction','credit'].entries()) {
    await button(page,'Read a PDF').click()
    await page.locator('input[type=file]').setInputFiles({name:'example.pdf',mimeType:'application/pdf',buffer})
    await expect(page.locator('.suggestion')).toHaveCount(4)
    await expect(page.locator('.saved-pdf')).toHaveCount(i)
    const row = page.locator('.suggestion').nth(i)
    await expect(row).toContainText(i ? 'Table row' : 'Wrapped text')
    await row.locator('.line-link').click()
    await expect(dialog(page).locator('.line-marker')).toBeVisible()
    await button(page,'Check ' + word).click()
    if (!i) await field(page,'date').fill('2026-12-12')
    if (i === 3) {
      await expect(field(page,'date')).toHaveValue('2026-12-18')
      await expect(field(page,'reference')).toHaveValue('TX-35')
    }
    await button(page,'Review ' + word).click()
    await expect(button(page,'Confirm ' + word)).toBeDisabled()
    await page.getByRole('checkbox').check()
    await button(page,'Confirm ' + word).click()
    await expect(dialog(page)).toHaveCount(0)
  }
  expect(await filesInStore(page)).toBe(1)
  await decide(page,{S2:'applied',D3:'applied'})
  await page.reload()
  await expect(message(page)).toContainText('remaining ₹400 [P1, S2, D3, C4]')
  await button(page,'[D3]').click()
  await expect(dialog(page)).toContainText('15 Dec 2026 | Return fee | 100 | D-14 | Deducted')
  await button(page,'Edit record').click()
  await field(page,'amount').fill('120')
  await button(page,'Review deduction').click()
  await page.getByRole('checkbox').check()
  await button(page,'Confirm changes').click()
  await decide(page,{S2:'applied',D3:'applied'})
  await expect(summary(page)).toContainText('₹380')
  await expect(message(page)).toContainText('Sharing paused')
  await expect(button(page,'Copy message')).toHaveCount(0)
})

test('aligned bank statement excludes balance, debit, two-sided entries and unposted credits', async ({page}) => {
  const blank = await page.context().newPage()
  await blank.setContent(`<style>body{font:12px Arial;margin:24px}table{table-layout:fixed;width:100%;font:11px Arial}td,th{text-align:left;padding:5px;border-bottom:1px solid #ddd}td:nth-child(n+3):nth-child(-n+5),th:nth-child(n+3):nth-child(-n+5){text-align:right}</style>
<h2>Bank activity</h2><p>Order KEY-71</p>
<table><tr><th>Date</th><th>Details</th><th>Debit</th><th>Credit (INR)</th><th>Balance</th><th>RRN</th><th>Status</th></tr>
<tr><td>14 Dec 2026</td><td>Refund</td><td>-</td><td>1,250.50</td><td>90,000</td><td>TX-98</td><td>Posted</td></tr>
<tr><td>15 Dec 2026</td><td>Refund</td><td>23</td><td>99</td><td>90,076</td><td>TX-99</td><td>Posted</td></tr>
<tr><td>16 Dec 2026</td><td>Refund</td><td>0.00</td><td>150</td><td>90,226</td><td>TX-02</td><td>Pending</td></tr>
<tr><td>17 Dec 2026</td><td>Refund</td><td>42</td><td>-</td><td>90,184</td><td>TX-03</td><td>Posted</td></tr>
<tr><td>18 Dec 2026</td><td>Interest</td><td>-</td><td>18</td><td>90,202</td><td>TX-04</td><td>Posted</td></tr></table>`)
  const buffer = await blank.pdf({format:'A4'})
  await blank.close()
  await page.goto('/')
  await order(page)
  await button(page,'Read a PDF').click()
  await page.locator('input[type=file]').setInputFiles({name:'statement.pdf',mimeType:'application/pdf',buffer})
  const row = page.locator('.suggestion')
  await expect(row).toHaveCount(1)
  await expect(row).toContainText('₹1,250.50')
  await expect(row).toContainText('90,000')
  await button(page,'Check credit').click()
  await expect(field(page,'amount')).toHaveValue('1250.50')
  await expect(field(page,'reference')).toHaveValue('TX-98')
  await expect(field(page,'date')).toHaveValue('2026-12-14')
  expect(await filesInStore(page)).toBe(0)
})

test('a following status vetoes a wrapped credit and distant columns stay independent', () => {
  const box = (top: number, left = 10) => ({left,top,width:15,height:1})
  const rows = ['Credit posted:', 'INR 500','UTR 521','Status: Reversed','Credit posted:','INR 600',
    'Credit posted:', 'INR 700','RRN 7701','Credit posted INR 800','Pending']
  const bounds = [box(1),box(2),box(3),box(4),box(5),box(6,70),box(7),box(8),box(9),box(12),box(12,60)]
  expect(suggest(rows, 1, 'KEY-71', 'Bank account', bounds).suggestions).toMatchObject([
    {type:'refund', line:8, paise:70000, reference:'7701', layout:'Wrapped text'}
  ])
})

test('a changed seller promise requires a fresh decision before reusing an agreed fee', async ({page}) => {
  await page.goto('/')
  await order(page)
  await add(page,'3200')
  await add(page,'2600','TX-25')
  await term(page,'deduction','100')
  await decide(page,{D3:'applied'})
  await expect(message(page)).toContainText('remaining ₹500')
  await button(page,'Add another').click()
  await field(page,'date').fill('2026-12-15')
  await field(page,'label').fill('Seller email')
  await field(page,'location').fill('Row 3')
  await field(page,'amount').fill('3100')
  await button(page,'Review promise').click()
  await button(page,'Confirm promise').click()
  await expect(button(page,'Review terms')).toHaveCount(0)
  await button(page,'Compare promises').click()
  await field(page,'choice').last().check()
  await page.getByLabel('Why does this promise apply?').fill('Updated net amount.')
  await button(page,'Use selected promise').click()
  await expect(button(page,'Copy message')).toHaveCount(0)
  await decide(page,{D3:'net'})
  await expect(message(page)).toContainText('remaining ₹500 [P4, C2]')
  await expect(message(page)).not.toContainText('P1')
})
