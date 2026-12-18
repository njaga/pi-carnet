export type LocalCode = {
  id: string
  kind: 'own' | 'contact'
  label: string
  provider: string
  country?: string
  providerId?: string
  tag?: string
  alias: string
  qr: string | null
  favorite: boolean
  updatedAt: number
}

export const BACKUP_ACCEPT = ".picarnet,.pilinks,.json,application/json"

export function backupFilename(date = new Date()): string {
  return "pi-carnet-" + date.toISOString().slice(0, 10) + ".picarnet"
}

export const MAX_CODES = 300
export const MAX_BACKUP_BYTES = 32 * 1024 * 1024
const MAX_QR = 800_000
const ITERATIONS = 600_000
const STORE = 'codes'
const MARKER = 'pi-links-backup-v1'

function record(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Format invalide.')
  return v as Record<string, unknown>
}

function plain(v: unknown, max: number): string {
  if (typeof v !== 'string' || v.length > max || /[\u0000-\u001f\u007f-\u009f]/.test(v)) throw new Error('Texte invalide.')
  return v.trim()
}

function idValue(v: unknown): string {
  if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{1,96}$/.test(v)) throw new Error('Identifiant invalide.')
  return v
}

function base64Decode(text: string): Uint8Array<ArrayBuffer> {
  if (text.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(text)) throw new Error('Encodage invalide.')
  const binary = atob(text)
  if (btoa(binary) !== text) throw new Error('Encodage invalide.')
  return Uint8Array.from(binary, c => c.charCodeAt(0))
}

function base64Encode(bytes: Uint8Array): string {
  const strings: string[] = []
  for (let i = 0; i < bytes.length; i += 8192) strings.push(String.fromCharCode(...bytes.subarray(i, i + 8192)))
  return btoa(strings.join(''))
}

function imageValue(v: unknown): string | null {
  if (v === null) return null
  if (typeof v !== 'string' || v.length > MAX_QR) throw new Error('Image invalide ou trop volumineuse.')
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(v)
  if (!match) throw new Error('Seules les images PNG, JPEG et WebP sont acceptées.')
  const b = base64Decode(match[2])
  const u = new DataView(b.buffer)
  let width = 0, height = 0
  if (match[1] === 'png' && b.length >= 45 && b[0] === 137 && u.getUint32(1) === 0x504e470d && b[5] === 10 && b[6] === 26 && b[7] === 10 && u.getUint32(8) === 13 && u.getUint32(12) === 0x49484452 && u.getUint32(b.length - 12) === 0 && u.getUint32(b.length - 8) === 0x49454e44) {
    width = u.getUint32(16); height = u.getUint32(20)
  } else if (match[1] === 'jpeg' && b.length > 11 && b[0] === 255 && b[1] === 216 && b[b.length - 2] === 255 && b[b.length - 1] === 217) {
    let i = 2
    while (i + 4 <= b.length && b[i++] === 255) {
      while (b[i] === 255) i++
      const tag = b[i++]
      if (tag === 0xda || i + 2 > b.length) break
      const size = u.getUint16(i)
      if (size < 2 || i + size > b.length) break
      if (size >= 8 && tag >= 0xc0 && tag <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(tag)) {
        height = u.getUint16(i + 3); width = u.getUint16(i + 5); break
      }
      i += size
    }
  } else if (match[1] === 'webp' && b.length >= 30 && u.getUint32(0) === 0x52494646 && u.getUint32(4, true) + 8 === b.length && u.getUint32(8) === 0x57454250) {
    const chunk = u.getUint32(12)
    const len = u.getUint32(16, true)
    if (len + 20 > b.length) throw new Error('Image invalide.')
    if (chunk === 0x56503858 && len === 10 && !(b[20] & 2)) {
      width = 1 + (b[24] | b[25] << 8 | b[26] << 16)
      height = 1 + (b[27] | b[28] << 8 | b[29] << 16)
    } else if (chunk === 0x56503820 && len >= 10 && b[23] === 157 && b[24] === 1 && b[25] === 42) {
      width = u.getUint16(26, true) & 0x3fff; height = u.getUint16(28, true) & 0x3fff
    } else if (chunk === 0x5650384c && len >= 5 && b[20] === 47) {
      const bits = u.getUint32(21, true)
      width = 1 + (bits & 0x3fff); height = 1 + (bits >>> 14 & 0x3fff)
    }
  }
  if (!width || !height || width > 4096 || height > 4096 || width * height > 8_000_000) throw new Error('Image invalide ou dimensions trop grandes.')
  return v
}

function validate(v: unknown): LocalCode {
  const r = record(v)
  const id = idValue(r.id)
  const label = plain(r.label, 100), provider = plain(r.provider, 100), alias = plain(r.alias, 2000)
  const country=r.country === undefined ? "" : plain(r.country, 2); const tag=r.tag === undefined ? "" : plain(r.tag,48); const providerId=r.providerId === undefined ? "" : plain(r.providerId,96);
  if(country && !["BJ","BF","CI","GW","ML","NE","SN","TG"].includes(country)) throw new Error("Pays non pris en charge.");
  if(providerId && !/^[a-z0-9-]+$/.test(providerId))throw new Error("Établissement invalide.");
  const qr = imageValue(r.qr)
  if (!label || !(alias || qr) || (r.kind !== 'own' && r.kind !== 'contact') || typeof r.favorite !== 'boolean' ||
      typeof r.updatedAt !== 'number' || !Number.isSafeInteger(r.updatedAt) || r.updatedAt < 0) throw new Error('Code incomplet ou invalide.')
  return { id, kind:r.kind,label,provider,alias,qr,favorite:r.favorite,updatedAt:r.updatedAt,...(country?{country}:{}),...(tag?{tag}:{}),...(providerId?{providerId}:{}) }
}

function validateCodes(v: unknown): LocalCode[] {
  if (!Array.isArray(v) || v.length > MAX_CODES) throw new Error('Nombre de codes invalide.')
  return v.map(validate)
}

function bytesForBackup(codes: LocalCode[]): Uint8Array<ArrayBuffer> {
  // Base64 expands the payload, and GCM appends a 16-byte authentication tag.
  const plaintext = new TextEncoder().encode(JSON.stringify(codes))
  if (Math.ceil((plaintext.length + 16) / 3) * 4 + 1024 > MAX_BACKUP_BYTES) {
    throw new Error('Espace de sauvegarde atteint. Retirez des images ou des codes avant de réessayer.')
  }
  return plaintext
}

function openVault(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('Stockage local indisponible sur ce navigateur.'))
    const request = indexedDB.open('pi-links-local-vault', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onblocked = () => reject(new Error('Fermez les autres onglets PI CARNET puis réessayez.'))
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

async function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore, result: (v: T) => void, fail: (error: unknown) => void) => void): Promise<T> {
  const db = await openVault()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      let value: T
      let failure: unknown
      const fail = (error: unknown) => { failure = error; tx.abort() }
      tx.oncomplete = () => resolve(value)
      tx.onabort = () => reject(failure ?? tx.error ?? new Error('Écriture locale interrompue.'))
      try { action(tx.objectStore(STORE), v => { value = v }, fail) } catch (e) { fail(e) }
    })
  } finally { db.close() }
}

export function listCodes(): Promise<LocalCode[]> {
  return transaction('readonly', (store, result, fail) => {
    const get = store.getAll(undefined, MAX_CODES + 1)
    get.onsuccess = () => {
      try { result(validateCodes(get.result).sort((a, b) => b.updatedAt - a.updatedAt)) } catch (e) { fail(e) }
    }
  })
}

export async function saveCode(code: LocalCode): Promise<void> {
  const valid = validate(code)
  return transaction('readwrite', (store, result, fail) => {
    const get = store.getAll(undefined, MAX_CODES + 1)
    get.onsuccess = () => {
      try {
        const existing = validateCodes(get.result)
        const next = existing.filter(c => c.id !== valid.id)
        next.push(valid)
        if (next.length > MAX_CODES) throw new Error('Limite de codes atteinte.')
        bytesForBackup(next)
        store.put(valid)
        result()
      } catch (e) { fail(e) }
    }
  })
}

export async function deleteCode(id: string): Promise<void> {
  const key = idValue(id)
  return transaction('readwrite', (store, result) => { store.delete(key); result() })
}

function fingerprint(code: LocalCode): string {
  const norm = (s: string) => s.normalize('NFKC').toLocaleLowerCase('fr').replace(/\s+/g, ' ').trim()
  return JSON.stringify([code.kind, norm(code.provider), code.alias ? [norm(code.label), code.alias.normalize('NFC')] : code.qr])
}

export async function mergeCodes(codes: LocalCode[]): Promise<{ added: number, skipped: number }> {
  const incoming = validateCodes(codes)
  return transaction('readwrite', (store, result, fail) => {
    const get = store.getAll(undefined, MAX_CODES + 1)
    get.onsuccess = () => {
      try {
        const existing = validateCodes(get.result)
        const ids = new Set(existing.map(c => c.id))
        const fingerprints = new Set(existing.map(fingerprint))
        const additions: LocalCode[] = []
        for (const code of incoming) {
          const key = fingerprint(code)
          if (ids.has(code.id) || fingerprints.has(key)) continue
          ids.add(code.id); fingerprints.add(key); additions.push(code)
        }
        if (existing.length + additions.length > MAX_CODES) throw new Error('La sauvegarde dépasserait la limite de codes. Aucun code importé.')
        bytesForBackup(existing.concat(additions))
        for (const code of additions) store.add(code)
        result({ added: additions.length, skipped: incoming.length - additions.length })
      } catch (e) { fail(e) }
    }
  })
}

function passBytes(pass: string, create: boolean): Uint8Array<ArrayBuffer> {
  if (typeof pass !== 'string' || pass.length > 1024 || !pass.length || (create && [...pass].length < 10)) throw new Error('La phrase secrète doit contenir au moins 10 caractères.')
  return new TextEncoder().encode(pass)
}

async function keyFor(pass: Uint8Array<ArrayBuffer>, salt: Uint8Array<ArrayBuffer>, usage: 'encrypt' | 'decrypt'): Promise<CryptoKey> {
  if (!globalThis.crypto?.subtle) throw new Error('Le chiffrement nécessite une connexion HTTPS.')
  const material = await crypto.subtle.importKey('raw', pass, 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, [usage])
}

export async function encryptBackup(codes: LocalCode[], pass: string): Promise<string> {
  const valid = validateCodes(codes)
  const passphrase = passBytes(pass, true)
  const plaintext = bytesForBackup(valid)
  if (!globalThis.crypto?.subtle) throw new Error('Le chiffrement nécessite une connexion HTTPS.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await keyFor(passphrase, salt, 'encrypt')
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(MARKER) }, key, plaintext)
  return JSON.stringify({ format: MARKER, iterations: ITERATIONS, salt: base64Encode(salt), iv: base64Encode(iv), data: base64Encode(new Uint8Array(ciphertext)) })
}

export async function decryptBackup(raw: string, pass: string): Promise<LocalCode[]> {
  const passphrase = passBytes(pass, false)
  if (typeof raw !== 'string' || raw.length > MAX_BACKUP_BYTES || new TextEncoder().encode(raw).byteLength > MAX_BACKUP_BYTES) throw new Error('Sauvegarde trop volumineuse.')
  const envelope = record(JSON.parse(raw))
  if (Object.keys(envelope).length !== 5 || envelope.format !== MARKER || envelope.iterations !== ITERATIONS || typeof envelope.salt !== 'string' ||
     envelope.salt.length !== 24 || typeof envelope.iv !== 'string' || envelope.iv.length !== 16 || typeof envelope.data !== 'string' ||
     envelope.data.length < 24) throw new Error('Format de sauvegarde incompatible.')
  const salt = base64Decode(envelope.salt)
  const iv = base64Decode(envelope.iv)
  const data = base64Decode(envelope.data)
  if (salt.length !== 16 || iv.length !== 12 || data.length < 18) throw new Error('Format de sauvegarde incompatible.')
  const key = await keyFor(passphrase, salt, 'decrypt')
  let plainBytes: ArrayBuffer
  try {
    plainBytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(MARKER) }, key, data)
  } catch {
    throw new Error('Phrase secrète incorrecte ou sauvegarde endommagée.')
  }
  return validateCodes(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plainBytes)))
}
export async function clearCodes(): Promise<void> {
  return transaction('readwrite',(store,result)=>{store.clear();result()});
}
