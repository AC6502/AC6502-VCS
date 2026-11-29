// Needs the DIAG firmware. Per session: 4 normal software-ID attempts, then 4 with
// every write cycle's PHI2 (and so WE#) held high for ~200 us. ID entry/exit only.
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 6)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const D = (us) => [3, 0, 0, us]
const HW = (a, d) => [4, a & 0xff, a >> 8, d] // releases any held cycle, then holds this write
const HR = (a) => [5, a & 0xff, a >> 8, 0]    // releases, then holds a read (harmless)
const normal = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0x90), D(2),
  W(0xe000, 0), R(0xc000), R(0xc001), W(0xc000, 0xf0), D(2)]
const slow = [HW(0xe000, 2), D(200), HW(0xd555, 0xaa), D(200), HW(0xe000, 1), D(200), HW(0xcaaa, 0x55), D(200),
  HW(0xe000, 2), D(200), HW(0xd555, 0x90), D(200), HW(0xe000, 0), D(200), HR(0xc000), D(5),
  R(0xc000), R(0xc001), W(0xc000, 0xf0), D(2)]
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/' + port)
  const run = async (ops) => ((await h.device.link.send(0x40, Buffer.from(ops.flat())))[0] === 0xbf ? '+' : '-')
  let a = '', b = ''
  for (let i = 0; i < 4; i++) a += await run(normal)
  for (let i = 0; i < 4; i++) b += await run(slow)
  console.log(`session ${s + 1}: normal ${a}  long WE ${b}`)
  await h.device.link.send(0x40, Buffer.from([W(0xe000, 0), R(0xc000)].flat()))
  h.close()
}
process.exit(0)
