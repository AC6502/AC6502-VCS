// Leave the address bus at $C0FF (A10 low): one read of U1's first page.
const { openHelper } = await import(process.cwd() + '/session.js')
const h = await openHelper('/dev/cu.usbmodem8401')
const p = await h.device.readPage(0, 0)
console.log('parked; last address $C0FF; page FF count', p.filter((x) => x === 0xff).length)
h.close()
process.exit(0)
