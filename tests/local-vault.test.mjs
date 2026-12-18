import test from 'node:test'
import assert from 'node:assert/strict'
import { encryptBackup, backupFilename, BACKUP_ACCEPT, decryptBackup, MAX_CODES, MAX_BACKUP_BYTES } from '../src/lib/local-vault.ts'

const pass = 'ma phrase secrète !'
const code = {
  id: 'valid_123', kind: 'own', label: 'Mon compte', provider: 'Wave', alias: '+221770000000',
  qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD2cAAAAASUVORK5CYII=',
  favorite: true, updatedAt: 1700000000000,
}

test('backup round-trip, no plaintext, independent salt and IV', async () => {
  const a = await encryptBackup([code], pass)
  const b = await encryptBackup([code], pass)
  assert.equal(a.includes(code.alias), false)
  assert.notEqual(JSON.parse(a).salt, JSON.parse(b).salt)
  assert.notEqual(JSON.parse(a).iv, JSON.parse(b).iv)
  assert.equal(JSON.parse(a).iterations, 600_000)
  assert.deepEqual(await decryptBackup(a, pass), [code])
})

test('wrong passphrase and tampering never restore', async () => {
  const a = await encryptBackup([code], pass)
  await assert.rejects(decryptBackup(a, 'incorrect passphrase'))
  const altered = JSON.parse(a)
  altered.data = (altered.data.startsWith('A') ? 'B' : 'A') + altered.data.slice(1)
  await assert.rejects(decryptBackup(JSON.stringify(altered), pass))
  altered.iterations = 900000000
  await assert.rejects(decryptBackup(JSON.stringify(altered), pass), /incompatible/)
})

test('prohibits short passphrases, active image media, invalid images and abusive imports', async () => {
  await assert.rejects(encryptBackup([code], '123456789'))
  await assert.rejects(encryptBackup([{ ...code, qr: 'data:image/svg+xml;base64,PHN2Zz4=' }], pass))
  await assert.rejects(encryptBackup([{ ...code, qr: 'data:image/png;base64,PHN2Zz4=' }], pass))
  await assert.rejects(encryptBackup([{ ...code, qr: code.qr.replace('png', 'jpeg') }], pass))
  await assert.rejects(encryptBackup([{ ...code, label: 'not\u0000text' }], pass))
  await assert.rejects(encryptBackup(Array(MAX_CODES + 1).fill(code), pass))
  await assert.rejects(decryptBackup('x'.repeat(MAX_BACKUP_BYTES + 1), pass), /volumineuse/)
})

test("exports use the PI CARNET extension without excluding older backups", () => {
  assert.equal(backupFilename(new Date("2026-12-18T00:00:00Z")), "pi-carnet-2026-12-18.picarnet")
  assert.ok(BACKUP_ACCEPT.split(",").includes(".picarnet"))
  assert.ok(BACKUP_ACCEPT.split(",").includes(".pilinks"))
})
