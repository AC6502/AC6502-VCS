// Runs fill.prg three times and reads $1000-$7FFF back whole each time, listing every byte that isn't $00.
import { readFileSync, writeFileSync } from 'node:fs'
import { Ace } from '/Users/acwright/Developer/AC6502/AC6502-FORGE/bench/lib/ace.mjs'

const here = (f) => new URL(f, import.meta.url)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const h = (n, w = 4) => n.toString(16).toUpperCase().padStart(w, '0')
const ace = Ace.open()
try {
  ace.write('\r')
  await sleep(800)
  ace.drain()
  await ace.load(readFileSync(here(process.argv[2])))
  for (let k = 1; k <= 2; k++) {
    await ace.type('RUN\r')
    await sleep(2500)
    const m = Buffer.from(await ace.bsave(0x1000, 0x7000))
    writeFileSync(here(`${process.argv[2]}-${k}.bin`), m)
    const runs = []
    const vals = {}
    let bad = 0
    for (let i = 0; i < m.length; i++) {
      if (m[i] === 0) continue
      bad++
      vals[h(m[i], 2)] = (vals[h(m[i], 2)] ?? 0) + 1
      const last = runs[runs.length - 1]
      if (last && last[1] === i - 1) last[1] = i
      else runs.push([i, i])
    }
    const list = runs.slice(0, 12).map(([a, b]) => `$${h(a + 0x1000)}-$${h(b + 0x1000)}`).join(' ')
    console.log(`fill ${k}: ${m.length} bytes read, ${bad} not 00, in ${runs.length} runs: ${list}`)
    console.log('  values:', JSON.stringify(vals).slice(0, 300))
    await sleep(500)
  }
} finally {
  ace.close()
}
