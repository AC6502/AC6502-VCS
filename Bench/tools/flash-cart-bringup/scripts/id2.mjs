// Software ID on both chips, three tries each. ID entry/exit only; nothing is programmed.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')
const hex = (x) => '$' + x.toString(16).padStart(2, '0').toUpperCase()
console.log('firmware', (await h.device.version()).version)
for (const chip of [0, 1]) {
  for (let i = 0; i < 3; i++) {
    const r = await h.device.id(chip)
    console.log(`U${chip + 1} try ${i + 1}:`, JSON.stringify(r, (k, v) => (typeof v === 'number' ? hex(v) : v)))
  }
}
await h.device.readPage(0, 0)
h.close()
process.exit(0)
