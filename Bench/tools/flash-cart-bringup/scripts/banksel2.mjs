// Read-only. Learns a full-page fingerprint for banks 0-3 of U1 from the majority of reads,
// then, across sessions, reports for each requested bank which bank's data actually came back.
// A request for bank 3 that returns bank 2's data means FA13 (B0) dropped; bank 1's data means
// FA14 (B1) dropped; bank 0's means both.
import fs from 'node:fs'
import crypto from 'node:crypto'
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 8)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const PAGE = 0x0000 // first page of each bank; pick one where the four banks differ
const hash = (p) => crypto.createHash('sha1').update(p).digest('hex').slice(0, 8)
const log = []
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/' + port)
  const row = []
  for (let t = 0; t < 8; t++) for (const bank of [0, 1, 2, 3]) row.push([bank, hash(await h.device.readPage(0, bank * 0x2000 + PAGE))])
  log.push(row)
  h.close()
}
// Majority fingerprint per bank
const ref = {}
for (const bank of [0, 1, 2, 3]) {
  const m = new Map()
  for (const row of log) for (const [b, k] of row) if (b === bank) m.set(k, (m.get(k) ?? 0) + 1)
  ref[bank] = [...m].sort((a, b) => b[1] - a[1])[0][0]
}
const name = Object.fromEntries(Object.entries(ref).map(([b, k]) => [k, b]))
console.log('fingerprints:', JSON.stringify(ref), new Set(Object.values(ref)).size === 4 ? '(all four differ)' : '(NOT all distinct: pick another PAGE)')
log.forEach((row, s) => {
  const tally = {}
  for (const [b, k] of row) {
    const got = name[k] ?? '?'
    if (String(got) !== String(b)) tally[`asked ${b} got ${got}`] = (tally[`asked ${b} got ${got}`] ?? 0) + 1
  }
  console.log(`session ${s + 1}:`, Object.keys(tally).length ? JSON.stringify(tally) : 'every bank correct (32 reads)')
})
process.exit(0)
