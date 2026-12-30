import { CaseError, snapshotOf, type ManualCase } from './manual'
import { openDatabase } from './storage'

type Request =
  | { action: 'list' }
  | { action: 'check' | 'save' | 'delete'; item: ManualCase }

// The manual workspace has its own database. Never enumerate demo examples as buyer cases.
// Read and validate the expected revision in the transaction that will replace it.
export async function caseStore(command: Request): Promise<ManualCase[]> {
  const db = await openDatabase('refundthread-cases')
  try {
    return await new Promise((resolve, reject) => {
      const write = command.action === 'save' || command.action === 'delete'
      const tx = db.transaction('cases', write ? 'readwrite' : 'readonly')
      const table = tx.objectStore('cases')
      const request = table.getAll()
      let rows: ManualCase[]
      let error: unknown
      tx.onabort = () => reject(error ?? tx.error)
      tx.oncomplete = () => resolve(rows.sort((a, b) => b.updated - a.updated))
      request.onsuccess = () => {
        try {
          rows = request.result
          for (const row of rows) {
            if (!row.revision || !row.id) throw new CaseError('Missing saved case identity.')
            snapshotOf(row)
          }
          if (command.action === 'list') return
          const { item } = command
          const old = rows.find(c => c.id === item.id)
          if ((old?.revision ?? '') !== item.revision) {
            throw new CaseError('Another tab changed this case. Reload cases before continuing.')
          }
          if (command.action === 'check') return
          rows = rows.filter(c => c.id !== item.id)
          if (command.action === 'delete') {
            table.delete(item.id)
            return
          }
          snapshotOf(item)
          if (rows.some(c => c.seller.toLowerCase() === item.seller.toLowerCase() &&
              c.order.toLowerCase() === item.order.toLowerCase())) {
            throw new CaseError('You already have this seller and order ID. Open the existing case instead.')
          }
          const saved = { ...item, updated: Date.now(), revision: crypto.randomUUID() }
          table.put(saved, saved.id)
          rows.push(saved)
        } catch (reason) {
          error = reason
          tx.abort()
        }
      }
    })
  } finally { db.close() }
}
