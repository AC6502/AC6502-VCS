// Read-only. U1 now holds different data in banks 0, 1 and 2 (a partial program).
// Fingerprints the first 16 bytes of each bank as read through the window, many times
// per session, to see whether selecting a bank actually reaches the chip (B0 -> FA13, B1 -> FA14).
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 4)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const fp = (p) => Buffer.from(p.subarray(0, 16)).toString('hex').slice(0, 12)
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/' + port)
  const seen = { 0: new Map(), 1: new Map(), 2: new Map(), 3: new Map() }
  for (let t = 0; t < 10; t++) {
    for (const bank of [0, 1, 2, 3]) {
      const k = fp(await h.device.readPage(0, bank * 0x2000))
      seen[bank].set(k, (seen[bank].get(k) ?? 0) + 1)
    }
  }
  const show = (m) => [...m].map(([k, v]) => `${k}x${v}`).join(' / ')
  console.log(`session ${s + 1}: bank0 ${show(seen[0])} | bank1 ${show(seen[1])} | bank2 ${show(seen[2])} | bank3 ${show(seen[3])}`)
  h.close()
}
process.exit(0)
