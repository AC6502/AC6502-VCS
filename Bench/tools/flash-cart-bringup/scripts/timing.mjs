// Time 20 READ_PAGEs, then ID both chips. Nothing is programmed.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')
const hex = (x) => '$' + x.toString(16).padStart(2, '0').toUpperCase()
const t0 = performance.now()
for (let i = 0; i < 20; i++) await h.device.readPage(0, 0)
console.log('ms per READ_PAGE:', ((performance.now() - t0) / 20).toFixed(1))
for (const chip of [0, 1]) {
  const r = await h.device.id(chip)
  console.log(`U${chip + 1}: ${hex(r.manufacturer)} ${hex(r.device)}`)
}
await h.device.readPage(0, 0)
h.close()
process.exit(0)
