import { CaseError, snapshotOf, transferKey, type ManualCase } from './manual'

export type Upload = { sourceId: string; blob: Blob }
type Request =
  | { action: 'list' }
  | { action: 'read'; id: string }
  | { action: 'check'; item: ManualCase }
  | { action: 'delete'; item: ManualCase }
  | { action: 'save'; item: ManualCase; upload?: Upload }

function indexed(item: ManualCase) {
  const transfers = item.records.filter(p => p.type === 'refund' && !p.sameAs)
    .map(p => p.destination + '/' + transferKey(p.reference))
  return { ...item, transfers, sellerOrder: [item.seller.toLowerCase(), item.order.toLowerCase()] }
}
type Stored = ReturnType<typeof indexed>

function openCases(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('refundthread-cases', 2)
    let blocked = false
    request.onupgradeneeded = ({oldVersion}) => {
      const db = request.result
      const orders = oldVersion === 0 ? db.createObjectStore('cases') : request.transaction!.objectStore('cases')
      db.createObjectStore('files')
      orders.createIndex('order', 'sellerOrder')
      orders.createIndex('payments', 'transfers', {multiEntry: true})
      if (oldVersion === 1) {
        const cursor = orders.openCursor()
        cursor.onsuccess = () => {
          if (!cursor.result) return
          cursor.result.update(indexed(cursor.result.value))
          cursor.result.continue()
        }
      }
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      blocked = true
      reject(new CaseError('Close other RefundThread tabs and reload to finish updating storage.'))
    }
    request.onsuccess = () => {
      if (blocked) return request.result.close()
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
  })
}

function current(row: Stored | undefined, item: ManualCase) {
  if ((row?.revision ?? '') !== item.revision) {
    throw new CaseError('Another tab changed this case. Reload cases before continuing.')
  }
}

// Older attachments remain keyed by source. New PDF excerpts can share a
// single original inside their order, even when they cite different pages.
function storageId(item: ManualCase, id: string) {
  const digest = item.files?.[id]?.sharedPdf
  return digest ? 'pdf/' + digest : id
}

function storedFiles(item?: ManualCase) {
  return new Set(item ? Object.keys(item.files ?? {}).map(id => storageId(item, id)) : [])
}

export async function readFile(item: ManualCase, id: string): Promise<Blob> {
  const db = await openCases()
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const tx = db.transaction(['cases', 'files'])
      const order = tx.objectStore('cases').get(item.id)
      const file = tx.objectStore('files').get([item.id, storageId(item, id)])
      tx.onabort = () => reject(tx.error)
      tx.oncomplete = () => {
        try {
          current(order.result, item)
          if (!(file.result instanceof Blob)) throw new CaseError('This file is missing. Attach it again.')
          resolve(file.result)
        } catch (error) { reject(error) }
      }
    })
  } finally { db.close() }
}

// Directory reads list only the case documents. Individual reads, edits and revision
// checks use primary keys. Binary source files never enter a directory result.
export async function caseStore(command: Request): Promise<ManualCase[]> {
  const db = await openCases()
  try {
    return await new Promise((resolve, reject) => {
      const write = command.action === 'save' || command.action === 'delete'
      const tx = db.transaction(write ? ['cases','files'] : ['cases'], write ? 'readwrite' : 'readonly')
      const table = tx.objectStore('cases')
      let rows: ManualCase[] = []
      let failure: unknown
      tx.onabort = () => reject(failure ?? tx.error)
      tx.oncomplete = () => resolve(rows)
      function abort(reason: unknown) {
        if (failure) return
        failure = reason
        tx.abort()
      }
      if (command.action === 'list') {
        const request = table.getAll()
        request.onsuccess = () => {
          try {
            rows = request.result
            rows.forEach(snapshotOf)
            rows.sort((a, b) => b.updated - a.updated)
          } catch (error) { abort(error) }
        }
        return
      }
      const request = table.get(command.action === 'read' ? command.id : command.item.id)
      request.onsuccess = () => {
        try {
          const old: Stored | undefined = request.result
          if (old) {
            if (!old.id || !old.revision) throw new CaseError('Missing saved case identity.')
            snapshotOf(old)
            rows = [old]
          }
          if (command.action === 'read') return
          const item = command.item
          current(old, item)
          if (command.action === 'check') return
          const files = tx.objectStore('files')
          const previousFiles = storedFiles(old)
          const keep = storedFiles(command.action === 'delete' ? undefined : item)
          for (const id of previousFiles) {
            if (!keep.has(id)) files.delete([item.id, id])
          }
          if (command.action === 'delete') {
            table.delete(item.id)
            rows = []
            return
          }
          snapshotOf(item)
          const previousSources = new Map(old?.records.map(record => [record.id, record.pdf]))
          for (const record of item.records) {
            const original = previousSources.get(record.id)
            if (!record.pdf && !original) continue
            const changed = original && (JSON.stringify(original) !== JSON.stringify(record.pdf) ||
              old?.files?.[record.id]?.sharedPdf !== item.files?.[record.id]?.sharedPdf)
            if (changed || (original ? command.upload?.sourceId === record.id : command.upload?.sourceId !== record.id)) {
              throw new CaseError('The linked PDF is required. Review the source again.')
            }
          }
          const saved = indexed({ ...item, updated: Date.now(), revision: crypto.randomUUID() })
          const check = (index: string, key: IDBValidKey, conflict: string) => {
            const matches = table.index(index).getAllKeys(key)
            matches.onsuccess = () => {
              if (matches.result.some(id => id !== item.id)) abort(new CaseError(conflict))
            }
          }
          check('order', saved.sellerOrder, 'You already have this seller and order ID. Open the existing case instead.')
          const prior = new Set(old?.transfers)
          for (const key of saved.transfers) {
            if (!prior.has(key)) check('payments', key,
              'This transfer reference already appears on another order with the same destination. Check both orders before adding it.')
          }
          if (command.upload) {
            const { sourceId, blob } = command.upload
            const info = item.files?.[sourceId]
            if (!info || blob.size !== info.bytes || blob.type !== info.type ||
                (sourceId !== 'O1' && !item.records.some(p => p.id === sourceId))) {
              throw new CaseError('Check the file and source before attaching.')
            }
            const key = storageId(item, sourceId)
            if (info.sharedPdf && !item.records.some(p => p.id === sourceId && p.pdf?.documentId === info.sharedPdf)) {
              throw new CaseError('Check the PDF source before saving.')
            }
            if (!info.sharedPdf || !previousFiles.has(key)) files.put(blob, [item.id, key])
          }
          table.put(saved, saved.id)
          rows = [saved]
        } catch (reason) { abort(reason) }
      }
    })
  } finally { db.close() }
}
