// Minimal promise-wrapped IndexedDB. No dependencies.

const DB_NAME = 'jamb300'
const DB_VERSION = 1

export const STORES = [
  'settings',
  'topicStates',
  'questions',
  'attempts',
  'sessions',
  'errorLog',
  'mocks',
]

let dbPromise = null

export function openDB() {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'))
      return
    }

    const req = indexedDB.open(DB_NAME, DB_VERSION)

    req.onupgradeneeded = () => {
      const db = req.result
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) {
          // topicStates keyed by topicId; everything else auto-increment unless given a key
          db.createObjectStore(name, { keyPath: name === 'topicStates' ? 'topicId' : 'id' })
        }
      }
    }

    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

  return dbPromise
}

function tx(db, store, mode) {
  return db.transaction(store, mode).objectStore(store)
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function idbGet(store, key) {
  const db = await openDB()
  return wrap(tx(db, store, 'readonly').get(key))
}

export async function idbGetAll(store) {
  const db = await openDB()
  return wrap(tx(db, store, 'readonly').getAll())
}

export async function idbPut(store, value) {
  const db = await openDB()
  return wrap(tx(db, store, 'readwrite').put(value))
}

export async function idbDelete(store, key) {
  const db = await openDB()
  return wrap(tx(db, store, 'readwrite').delete(key))
}

export async function idbClear(store) {
  const db = await openDB()
  return wrap(tx(db, store, 'readwrite').clear())
}

export async function idbClearAll() {
  for (const name of STORES) await idbClear(name)
}
