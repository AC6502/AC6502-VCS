// Needs the DIAG firmware (raw bus command $40). Writes only $AA, $55, $90, $F0
// and bank-register values: nothing that can program or erase.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')
const link = h.device.link
const hex = (x) => '$' + x.toString(16).padStart(2, '0').toUpperCase()

const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const DELAY = (us) => [3, 0, 0, us]
const BANK = 0xe000

async function raw(ops) {
  return [...(await link.send(0x40, Buffer.from(ops.flat())))]
}

console.log('firmware', (await h.device.version()).name)

// Plain reads first: bank 0, $C000 and $C001, so the baseline is on record.
console.log('baseline', (await raw([W(BANK, 0), R(0xc000), R(0xc001)])).map(hex).join(' '))

const hits = []
for (const hi of [0x00, 0x40]) {           // U1, then U2 (B6)
  for (let b1 = 0; b1 < 4; b1++) for (let b2 = 0; b2 < 4; b2++) for (let b3 = 0; b3 < 4; b3++) {
    const ops = [
      W(BANK, hi | b1), W(0xd555, 0xaa),
      W(BANK, hi | b2), W(0xcaaa, 0x55),
      W(BANK, hi | b3), W(0xd555, 0x90),
      DELAY(2)
    ]
    for (let rb = 0; rb < 4; rb++) ops.push(W(BANK, hi | rb), R(0xc000), R(0xc001))
    ops.push(W(BANK, hi), W(0xc000, 0xf0), DELAY(2))
    const out = await raw(ops)
    if (out.some((x) => x !== 0xff)) hits.push(`chip ${hi ? 'U2' : 'U1'} banks ${b1},${b2},${b3}: ${out.map(hex).join(' ')}`)
  }
}
console.log(hits.length ? hits.join('\n') : 'no combination answered: every read $FF')
await raw([W(BANK, 0), R(0xc000)]) // park, A10 low
h.close()
process.exit(0)
