// Read-only: the first page of each of U1's 64 banks, and of a few U2 banks.
// A blank, answering U1 gives 256 x $FF; a floating bus gives a mixture.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')

const hex = (x) => '$' + x.toString(16).padStart(2, '0').toUpperCase()

const rows = []
for (const chip of [0, 1]) {
  for (let bank = 0; bank < 64; bank++) {
    if (chip === 1 && bank % 9 !== 0) continue
    const p = await h.device.readPage(chip, bank * 0x2000)
    const ff = p.filter((x) => x === 0xff).length
    const reg = bank | (chip ? 0x40 : 0)
    rows.push({ chip, bank, reg, ff })
  }
}
h.close()

for (const r of rows) {
  const bits = r.reg.toString(2).padStart(7, '0')
  const verdict = r.ff === 256 ? 'FF (answers)' : `float (${r.ff}/256 FF)`
  console.log(`U${r.chip + 1} bank ${String(r.bank).padStart(2)}  reg ${hex(r.reg)} B6..B0 ${bits}  ${verdict}`)
}
process.exit(0)
