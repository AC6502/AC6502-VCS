// Read-only. For the given pages of U1, lists differing bytes and which bits differ.
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const [img, ...pages] = process.argv.slice(2)
const image = fs.readFileSync(img)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const h = await openHelper('/dev/' + port)
const hex = (x, n = 2) => x.toString(16).padStart(n, '0')
const bitTally = new Array(8).fill(0)
for (const pg of pages) {
  const a = parseInt(pg, 16)
  const p = await h.device.readPage(0, a)
  const diffs = []
  for (let i = 0; i < 256; i++) if (p[i] !== image[a + i]) {
    const x = p[i] ^ image[a + i]
    for (let b = 0; b < 8; b++) if (x & (1 << b)) bitTally[b]++
    diffs.push(`${hex(a + i, 5)}: want ${hex(image[a + i])} got ${hex(p[i])}`)
  }
  console.log(`page $${pg}: ${diffs.length} bytes differ`)
  console.log('  ' + diffs.slice(0, 10).join('\n  '))
}
console.log('bits differing, D0..D7:', bitTally.join(' '))
h.close()
process.exit(0)
