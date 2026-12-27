// Runs many.prg and prints each fill's misses, and the time the forty took (the clock speed shows in it).
import { readFileSync } from 'node:fs'
import { Ace } from '/Users/acwright/Developer/AC6502/AC6502-FORGE/bench/lib/ace.mjs'
const ace = Ace.open()
try {
  ace.write('\r'); await new Promise((r) => setTimeout(r, 800)); ace.drain()
  await ace.load(readFileSync(new URL('many.prg', import.meta.url)))
  ace.drain(); await ace.type('RUN\r')
  const t0 = Date.now()
  await ace.waitFor('!', 100000)
  const n = [...ace.rx.toString('latin1').matchAll(/\b[0-9A-F]{4}\b/g)].map((m) => parseInt(m[0], 16))
  console.log(`${n.length} fills in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${n.filter((x) => x).length} failed; misses: ${n.join(' ')}`)
} finally { ace.close() }
