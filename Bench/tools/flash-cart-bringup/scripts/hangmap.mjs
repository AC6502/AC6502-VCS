// Read-only. Reads each page of the $C000-$DFFF window (bank 0, U1), reconnecting
// after any timeout, and reports which pages answer, float, or hang the Helper.
const { openHelper } = await import(process.cwd() + '/session.js')
const hex4 = (x) => '$' + x.toString(16).padStart(4, '0').toUpperCase()
let h = await openHelper('/dev/cu.usbmodem8401')
const rows = []
for (let page = 0; page < 32; page++) {
  const cpu = 0xc000 + page * 0x100
  try {
    const p = await h.device.readPage(0, page * 0x100)
    const ff = p.filter((x) => x === 0xff).length
    rows.push(`${hex4(cpu)} ${ff === 256 ? 'FF' : `float ${ff}/256`}`)
  } catch (e) {
    rows.push(`${hex4(cpu)} HANG (${e.name})`)
    try { h.close() } catch {}
    h = await openHelper('/dev/cu.usbmodem8401')
  }
}
try { await h.device.readPage(0, 0) } catch {}
h.close()
console.log(rows.join('\n'))
process.exit(0)
