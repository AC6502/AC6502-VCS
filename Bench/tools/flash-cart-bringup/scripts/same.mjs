// Needs the DIAG firmware. In one session each: 8 software-ID attempts on U1, then a
// full read of the cart compared with the image. Reads and ID entry/exit only.
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const [img, sessionsArg] = process.argv.slice(2)
const image = fs.readFileSync(img)
const sessions = Number(sessionsArg ?? 4)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const D = (us) => [3, 0, 0, us]
const idOps = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0x90), D(2),
  W(0xe000, 0), R(0xc000), R(0xc001), W(0xc000, 0xf0), D(2)]
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/' + port)
  let line = ''
  for (let i = 0; i < 8; i++) line += (await h.device.link.send(0x40, Buffer.from(idOps.flat())))[0] === 0xbf ? '+' : '-'
  let bad = 0, firstBad = null
  for (let a = 0; a < image.length; a += 256) {
    const p = await h.device.readPage(0, a)
    for (let i = 0; i < 256; i++) if (p[i] !== image[a + i]) { bad++; if (firstBad === null) firstBad = a + i }
  }
  console.log(`session ${s + 1}: ID ${line}  read-back: ${bad === 0 ? 'all 512 KB match' : `${bad} bytes differ, first at $${firstBad.toString(16)}`}`)
  await h.device.readPage(0, 0)
  h.close()
}
process.exit(0)
