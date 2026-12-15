// Offline practice word pack (app R3-01 / db F-008, `T-011`/`T-012`), read from the APK under test itself
// (`assets/practice/words.json`): the suite plays the same words the build carries, never a copy that can
// drift. Minimal ZIP reader (central directory + raw inflate), no dependency.
import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { selectApk } from './apk.js'

const ENTRY = 'assets/practice/words.json'

function readZipEntry(buffer, name) {
  // End of central directory: signature 0x06054b50 within the last 64 KiB.
  let eocd = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) throw new Error('practice pack: not a ZIP (no end of central directory)')
  const entries = buffer.readUInt16LE(eocd + 10)
  let p = buffer.readUInt32LE(eocd + 16)
  for (let n = 0; n < entries; n++) {
    const method = buffer.readUInt16LE(p + 10)
    const size = buffer.readUInt32LE(p + 20)
    const nameLen = buffer.readUInt16LE(p + 28)
    const extraLen = buffer.readUInt16LE(p + 30)
    const commentLen = buffer.readUInt16LE(p + 32)
    const local = buffer.readUInt32LE(p + 42)
    if (buffer.toString('utf8', p + 46, p + 46 + nameLen) === name) {
      const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28)
      const data = buffer.subarray(start, start + size)
      return method === 0 ? data : inflateRawSync(data)
    }
    p += 46 + nameLen + extraLen + commentLen
  }
  throw new Error(`practice pack: ${name} not found in the APK`)
}

let cache = null

// [{ category, word, difficulty, hints: [..] }]
export function practiceWords() {
  if (!cache) cache = JSON.parse(readZipEntry(readFileSync(selectApk().path), ENTRY).toString('utf8')).words
  return cache
}

// Pack words of `category` ("Categoria: X" → X) with `length` letters whose first hints are `hints`, in order
// (first hints repeat inside a category: the caller takes more free hints until one word is left).
export function practiceCandidates(category, length, hints) {
  return practiceWords().filter((w) => w.category === category
    && [...w.word.replace(/[^\p{L}]/gu, '')].length === length
    && hints.every((h, i) => w.hints[i] === h))
}
