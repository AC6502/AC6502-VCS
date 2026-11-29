// Needs the DIAG firmware. ID entry/exit, resets and reads only.
// For each session: try ID; if it fails, try in turn a long-form exit, a RESB
// pulse, a pause, and a reconnect-free bank-register reset, retrying ID after each.
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 8)
const W = (a, d) => [0, a & 0xff, a >> 8, d]
const R = (a) => [1, a & 0xff, a >> 8, 0]
const D = (us) => [3, 0, 0, us]
const RESB = [2, 0, 0, 0]
const idOps = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0x90), D(2),
  W(0xe000, 0), R(0xc000), R(0xc001), W(0xc000, 0xf0), D(2)]
const longExit = [W(0xe000, 2), W(0xd555, 0xaa), W(0xe000, 1), W(0xcaaa, 0x55), W(0xe000, 2), W(0xd555, 0xf0), D(2)]
const shortExit = [W(0xe000, 0), W(0xc000, 0xf0), D(2)]
for (let s = 0; s < sessions; s++) {
  const t0 = Date.now()
  const h = await openHelper('/dev/cu.usbmodem8401')
  const raw = async (ops) => [...(await h.device.link.send(0x40, Buffer.from(ops.flat())))]
  const id = async () => ((await raw(idOps))[0] === 0xbf ? '+' : '-')
  let log = `session ${s + 1}: first ${await id()}`
  if (log.endsWith('-')) {
    await raw(longExit); log += `  after long exit ${await id()}`
    await raw([RESB, ...shortExit]); log += `  after RESB+F0 ${await id()}`
    await new Promise((r) => setTimeout(r, 1500)); log += `  after 1.5 s ${await id()}`
    let n = 0, ok = '-'
    while (ok === '-' && n < 40) { ok = await id(); n++ }
    log += `  retries until ok: ${ok === '+' ? n : '40+ (never)'}`
  }
  console.log(log, ` (${Date.now() - t0} ms)`)
  await raw([W(0xe000, 0), R(0xc000)])
  h.close()
}
process.exit(0)
