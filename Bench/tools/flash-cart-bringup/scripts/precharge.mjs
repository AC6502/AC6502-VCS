// Needs the DIAG firmware. Charges the floating data bus with a pattern by
// writing to $8000 (A14 = 0: nothing on the cart decodes it), then reads
// either $8000 (nobody drives: the charge is all there is) or a cart address.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')
const hex = (x) => '$' + x.toString(16).padStart(2, '0').toUpperCase()
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const raw = async (ops) => [...(await h.device.link.send(0x40, Buffer.from(ops.flat())))]

for (const bank of [0x00, 0x40]) {
  for (const pat of [0x00, 0x55, 0xaa, 0x0f]) {
    const out = await raw([
      W(0xe000, bank),
      W(0x8000, pat), R(0x8000),
      W(0x8000, pat), R(0xc000),
      W(0x8000, pat), R(0xc555),
      W(0x8000, pat), R(0xe000)
    ])
    console.log(`bank ${hex(bank)} charge ${hex(pat)} -> $8000 ${hex(out[0])}  $C000 ${hex(out[1])}  $C555 ${hex(out[2])}  $E000(fixed) ${hex(out[3])}`)
  }
}
await raw([W(0xe000, 0), R(0xc000)])
h.close()
process.exit(0)
