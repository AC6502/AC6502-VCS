// ID only (entry/exit). For each of N sessions: open (which resets the Mega),
// then 8 IDs in a row on U1. Prints a string of + (answered) and - ($FF).
const { openHelper } = await import(process.cwd() + '/session.js')
const sessions = Number(process.argv[2] ?? 4)
const firstVersion = process.argv[3] === 'version'
for (let s = 0; s < sessions; s++) {
  const h = await openHelper('/dev/cu.usbmodem8401')
  if (firstVersion) await h.device.version()
  let line = '', line2 = ''
  for (let i = 0; i < 8; i++) { line += (await h.device.id(0)).manufacturer === 0xbf ? "+" : "-"; line2 += (await h.device.id(1)).manufacturer === 0xbf ? "+" : "-" }
  console.log(`session ${s + 1}${firstVersion ? ' (VERSION first)' : ''}: U1 ${line}  U2 ${line2}`)
  await h.device.readPage(0, 0)
  h.close()
}
process.exit(0)
