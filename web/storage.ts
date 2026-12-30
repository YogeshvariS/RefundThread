import { checkScope, type Snapshot, type CaseId } from './model'

type RecordV1 = { version: 1; token: string; data: Snapshot }
type Action = 'read' | 'delete' | 'check' | Snapshot

export function openDatabase(name = 'refundthread-demo'): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('cases')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(Error('Close other RefundThread tabs and retry.'))
    request.onsuccess = () => resolve(request.result)
  })
}

// One key per synthetic case. Compare and write in the same transaction, including all sources.
// A successful put alone is insufficient: a later transaction abort must preserve the old revision.
export async function store(id: CaseId, action: Action, expected?: string): Promise<RecordV1 | undefined> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('cases', action === 'read' || action === 'check' ? 'readonly' : 'readwrite')
      const records = tx.objectStore('cases')
      const get = records.get(id)
      let result: RecordV1 | undefined
      let failure: unknown
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(failure ?? tx.error ?? Error('Save cancelled.'))
      get.onsuccess = () => {
        try {
          result = get.result
          if (result !== undefined) {
            if (result.version !== 1 || typeof result.token !== 'string') throw Error('Unrecognized saved version.')
            checkScope(id, result.data)
          }
          if (action === 'read') return
          if (result?.token !== expected) throw new Error('Another tab changed this case. Reload before continuing.')
          if (action === 'check') return
          if (action === 'delete') {
            records.delete(id)
            result = undefined
          } else {
            checkScope(id, action)
            result = { version: 1, token: crypto.randomUUID(), data: action }
            records.put(result, id)
          }
        } catch (error) {
          failure = error
          tx.abort()
        }
      }
    })
  } finally {
    db.close()
  }
}

export function storageMessage(error: unknown) {
  if (error instanceof Error && error.message.startsWith('Another tab')) return error.message
  if (error instanceof DOMException && error.name === 'QuotaExceededError') {
    return 'Storage full. Your changes are in memory. Free space and retry.'
  }
  return 'Local storage unavailable. Your changes are in memory only. Check browser permissions and retry.'
}
