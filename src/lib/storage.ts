import { type IDBPDatabase, openDB } from 'idb'
import type { HubDoc } from './types'

const DB_NAME = 'career-track'
const DOC_KEY = 'doc'
let connection: Promise<IDBPDatabase> | null = null

function db() {
  connection ??= openDB(DB_NAME, 2, {
    upgrade(database, oldVersion) {
      if (oldVersion < 1) database.createObjectStore('kv')
      if (oldVersion < 2) database.createObjectStore('files')
    },
  })
  return connection
}

export async function loadDoc() {
  return (await db()).get('kv', DOC_KEY) as Promise<HubDoc | undefined>
}

export async function saveDoc(doc: HubDoc) {
  await (await db()).put('kv', doc, DOC_KEY)
}

/** Resume files, stored on this device by version id. */
export async function putFile(id: string, blob: Blob) {
  await (await db()).put('files', blob, id)
}
export async function getFile(id: string) {
  return (await db()).get('files', id) as Promise<Blob | undefined>
}
export async function deleteFile(id: string) {
  await (await db()).delete('files', id)
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistentStorage() {
  try {
    if (await navigator.storage?.persisted?.()) return true
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
