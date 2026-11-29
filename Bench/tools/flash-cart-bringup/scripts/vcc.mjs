// Needs the DIAG firmware with command $41. Per session: the Mega's supply
// (which is the cart's VCC), then 8 software-ID attempts on U1, then the supply again.
// ID entry/exit and reads only.
import fs from 'node:fs'
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 6)
const port = fs.readdirSync('/dev').find((f) => f.startsWith('cu.usbmodem'))
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const D = (us) => [3, 0, 0, us]
const idOps = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0x90), D(2),
  W(0xe000, 0), R(0xc000), R(0xc001), W(0xc000, 0xf0), D(2)]
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/' + port)
  const vcc = async () => {
    const b = await h.device.link.send(0x41, Buffer.alloc(0))
    const r = []
    for (let i = 0; i < 32; i += 2) r.push(b[i] | (b[i + 1] << 8))
    const v = r.map((x) => (1.1 * 1023) / x)
    return `${(v.reduce((a, c) => a + c) / v.length).toFixed(2)} V (min ${Math.min(...v).toFixed(2)})`
  }
  const before = await vcc()
  let line = ''
  for (let i = 0; i < 8; i++) line += (await h.device.link.send(0x40, Buffer.from(idOps.flat())))[0] === 0xbf ? '+' : '-'
  const after = await vcc()
  console.log(`session ${s + 1}: VCC ${before}  ID ${line}  VCC ${after}`)
  await h.device.link.send(0x40, Buffer.from([W(0xe000, 0), R(0xc000)].flat()))
  h.close()
}
process.exit(0)
