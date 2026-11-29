// Read-only probe: READ_PAGE from U1 and from the empty U2 position.
// The only bus writes are bank-register writes; nothing reaches a flash command.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')

const hex = (x) => '$' + x.toString(16).padStart(2, '0')
const hist = (b) => {
  const m = new Map()
  for (const x of b) m.set(x, (m.get(x) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${hex(k)}x${v}`).join(' ')
}

const probes = [
  [0, 0x00000, 'U1 $00000 (bank 0)'],
  [0, 0x04000, 'U1 $04000 (bank 2)'],
  [0, 0x7ff00, 'U1 $7FF00 (bank 63)'],
  [1, 0x00000, 'U2 $00000 (not fitted)'],
  [1, 0x7ff00, 'U2 $7FF00 (not fitted)']
]

for (const [chip, addr, label] of probes) {
  const p = await h.device.readPage(chip, addr)
  console.log(label.padEnd(26), hist(p), ' first:', [...p.slice(0, 8)].map(hex).join(' '))
}

h.close()
process.exit(0)
