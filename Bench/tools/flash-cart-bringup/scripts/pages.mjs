// Read-only: every 256-byte page of the $C000-$DFFF window, in banks 0 and 63.
// For each page, how many bytes read $FF (a blank U1 answering gives 256).
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')

const hex4 = (x) => '$' + x.toString(16).padStart(4, '0').toUpperCase()

for (const bank of [0, 63]) {
  const line = []
  for (let page = 0; page < 32; page++) {
    const p = await h.device.readPage(0, bank * 0x2000 + page * 0x100)
    const ff = p.filter((x) => x === 0xff).length
    // Which byte offsets within the page float?
    const bad = []
    for (let i = 0; i < 256; i++) if (p[i] !== 0xff) bad.push(i)
    const cpu = 0xc000 + page * 0x100
    line.push(`${hex4(cpu)} ${String(ff).padStart(3)}` + (bad.length && bad.length < 256 ? `  first non-FF at +$${bad[0].toString(16)}` : ''))
  }
  console.log(`-- bank ${bank}`)
  console.log(line.join('\n'))
}
h.close()
process.exit(0)
