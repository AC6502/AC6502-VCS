// Types probe.bas at BASIC's prompt, runs it, and prints the three false-key counts (C, J, D).
import { readFileSync } from 'node:fs'
import { Ace } from '/Users/acwright/Developer/AC6502/AC6502-FORGE/bench/lib/ace.mjs'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const ace = Ace.open()
try {
  ace.write('\r')
  await sleep(500)
  for (const l of readFileSync(new URL('probe.bas', import.meta.url), 'latin1').trim().split('\n')) {
    await ace.type(l + '\r')
    await sleep(300)
  }
  for (let k = 1; k <= 3; k++) {
    await ace.type('POKE 37902,146\r')
    await sleep(500)
    ace.drain()
    await ace.type('RUN\r')
    await ace.waitFor(/D +\d+ +\d+/, 15000)
    const text = ace.rx.toString('latin1')
    console.log(`run ${k}:`, [...text.matchAll(/^([CJD]) +(\d+) +(\d+)(?: +(\d+))?/gm)].map((m) => `${m[1]} ${(m[3] - m[2] + 256) % 256}${m[4] ? ` (first byte ${m[4]})` : ''}`).join(', '))
    ace.write([3])
    await sleep(1000)
  }
} finally {
  ace.close()
}
