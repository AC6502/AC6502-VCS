// Needs the DIAG firmware. Alternates, every PERIOD seconds, between:
//   L LED on : a write to $D555 (U1, bank 2) held with PHI2 high -> WEB should be LOW
//   L LED off: the bus idle                                      -> WEB should be HIGH
// The held data is $FF and no unlock sequence precedes it, so the flash
// treats it as an invalid command and stays in read mode.
// Usage: node cycle.mjs [minutes=20] [period=20]
const { openHelper } = await import(process.cwd() + '/session.js')
const minutes = Number(process.argv[2] ?? 20)
const period = Number(process.argv[3] ?? 20)
const h = await openHelper('/dev/cu.usbmodem8401')
const raw = (ops) => h.device.link.send(0x40, Buffer.from(ops.flat()))
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const HOLDW = (a, d) => [4, a & 0xff, a >> 8, d]

const end = Date.now() + minutes * 60_000
let on = false
const stop = async () => { await raw([W(0xe000, 0)]); h.close(); process.exit(0) }
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
while (Date.now() < end) {
  on = !on
  if (on) await raw([W(0xe000, 2), HOLDW(0xd555, 0xff)])
  else await raw([W(0xe000, 0)]) // any command releases the hold first
  console.log(new Date().toLocaleTimeString(), on ? 'HOLD write $D555 (L on, WEB low)' : 'idle (L off, WEB high)')
  await new Promise((r) => setTimeout(r, period * 1000))
}
await stop()
