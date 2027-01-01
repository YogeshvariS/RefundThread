import { expect, type Page } from '@playwright/test'

export const button = (page: Page, name: string | RegExp) => page.getByRole('button', {name, exact: typeof name === 'string'})
export const field = (page: Page, name: string) => page.locator('dialog [name="' + name + '"]')
export const dialog = (page: Page) => page.getByRole('dialog')
export const summary = (page: Page) => page.getByRole('region', {name: 'Refund overview'})
export const message = (page: Page) => page.locator('.draft')
export const error = (page: Page) => page.getByRole('alert')

export async function order(page: Page, title = 'Travel keyboard', id = 'KEY-71', submit = true) {
  await button(page, 'New case').click()
  await field(page, 'title').fill(title)
  await field(page, 'seller').fill('Example seller')
  await field(page, 'order').fill(id)
  await field(page, 'date').fill('2026-12-01')
  await field(page, 'amount').fill('3500')
  await field(page, 'destination').selectOption('Bank account')
  if (submit) {
    await button(page, 'Create case').click()
    await expect(button(page, 'Add promise')).toBeVisible()
  }
}

export async function fillProof(page: Page, amount: string, reference?: string) {
  await button(page, reference ? 'Add credit' : 'Add promise').click()
  await field(page, 'date').fill(reference ? '2026-12-18' : '2026-12-12')
  await field(page, 'amount').fill(amount)
  await field(page, 'label').fill(reference ? 'Bank activity' : 'Seller chat')
  await field(page, 'location').fill(reference ? 'Line ' + reference : '12 Dec, line 3')
  if (reference) await field(page, 'reference').fill(reference)
}

export async function add(page: Page, amount: string, reference?: string) {
  const noun = reference ? 'credit' : 'promise'
  await fillProof(page, amount, reference)
  await button(page, 'Review ' + noun).click()
  await expect(dialog(page)).toContainText('Compare this entry')
  await button(page, 'Confirm ' + noun).click()
  await expect(dialog(page)).toHaveCount(0)
}

export async function list(page: Page) {
  await page.locator('main .back').click()
  await expect(button(page, 'New case')).toBeVisible()
}

export async function filesInStore(page: Page) {
  return page.evaluate(() => new Promise<number>((resolve, reject) => {
    const request = indexedDB.open('refundthread-cases')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const query = db.transaction('files').objectStore('files').count()
      query.onsuccess = () => { db.close(); resolve(query.result) }
      query.onerror = () => reject(query.error)
    }
  }))
}
