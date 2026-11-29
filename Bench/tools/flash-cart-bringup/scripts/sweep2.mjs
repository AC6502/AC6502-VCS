// Read-only: every page of the $C000-$DFFF window in bank 0, for U1 and U2,
// then bank-start pages across all 64 banks of each chip. Ends parked at $C0FF.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')

const hex4 = (x) => '$' + x.toString(16).padStart(4, '0').toUpperCase()
const ffs = (p) => p.filter((x) => x === 0xff).length

for (const chip of [0, 1]) {
  const bad = []
  for (let page = 0; page < 32; page++) {
    const n = ffs(await h.device.readPage(chip, page * 0x100))
    if (n !== 256) bad.push(`${hex4(0xc000 + page * 0x100)}:${n}`)
  }
  const badBanks = []
  for (let bank = 0; bank < 64; bank++) {
    const n = ffs(await h.device.readPage(chip, bank * 0x2000))
    if (n !== 256) badBanks.push(`${bank}:${n}`)
  }
  console.log(`U${chip + 1} window pages not all-FF: ${bad.length ? bad.join(' ') : 'none'}`)
  console.log(`U${chip + 1} bank starts not all-FF:  ${badBanks.length ? badBanks.join(' ') : 'none'}`)
}
await h.device.readPage(0, 0) // park with A10 low
h.close()
process.exit(0)
