// Needs the DIAG firmware. ID entry/exit and reads only.
// Per session: enter ID on U1, read address 0, 1, and 2^k for k = 1..12 (CPU $C000 | 2^k,
// bank 0), then exit. A line that does not reach the chip aliases to 0 or 1.
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 6)
const hex = (x) => x.toString(16).padStart(2, '0').toUpperCase()
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const D = (us) => [3, 0, 0, us]
const enter = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0x90), D(2), W(0xe000, 0)]
const exit = [W(0xe000, 0), W(0xc000, 0xf0), D(2)]
const offs = [0, 1, ...Array.from({ length: 12 }, (_, k) => 1 << (k + 1))]
console.log('reads at offset:', offs.map((o) => o.toString(16)).join(' '))
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/cu.usbmodem8401')
  const raw = async (ops) => [...(await h.device.link.send(0x40, Buffer.from(ops.flat())))]
  for (let t = 0; t < 3; t++) {
    const out = await raw([...enter, ...offs.map((o) => R(0xc000 | o)), ...exit])
    console.log(`session ${s + 1}.${t + 1}:`, out.map(hex).join(' '))
  }
  await raw([W(0xe000, 0), R(0xc000)])
  h.close()
}
process.exit(0)
