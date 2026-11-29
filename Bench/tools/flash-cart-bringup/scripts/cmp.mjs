// Read-only. Compares U1's pages against an image, page by page, for the first N KB,
// and reports per page: = (matches), F (still blank, image has data), x (differs otherwise), . (both blank).
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const [img, kbArg] = process.argv.slice(2)
const image = fs.readFileSync(img)
const kb = Number(kbArg ?? 64)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const h = await openHelper('/dev/' + port)
let row = '', out = []
for (let a = 0; a < kb * 1024; a += 256) {
  const p = await h.device.readPage(0, a)
  const want = image.subarray(a, a + 256)
  const blankWant = want.every((x) => x === 0xff)
  const same = p.every((x, i) => x === want[i])
  const blankGot = p.every((x) => x === 0xff)
  row += same ? (blankWant ? '.' : '=') : blankGot ? 'F' : 'x'
  if (row.length === 32) { out.push(`$${(a - 31 * 256).toString(16).padStart(5, '0')} ${row}`); row = '' }
}
h.close()
console.log(out.join('\n'))
process.exit(0)
