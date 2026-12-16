// Read ramwrites' image back from the machine and compare with the .prg sent.
// usage: node readback.mjs [--load]   (--load: LOAD the .prg fresh first, without RUN)
// The .prg loads at $0800, BASIC's program text; the logs of 2026-12-16 were made before this
// was corrected and label every address one too high.
import { readFileSync, writeFileSync } from 'node:fs'
import { Ace } from '/Users/acwright/Developer/AC6502/AC6502-FORGE/bench/lib/ace.mjs'

const prg = readFileSync('/Users/acwright/Developer/AC6502/AC6502-FORGE/work/bench/ramwrites.prg')
const S = '/private/tmp/claude-501/s/486281784067/scratchpad'
const fresh = process.argv.includes('--load')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0')

const ace = Ace.open()
// BIOS 1.8: only a bare SAVE goes over XMODEM; it sends the BASIC program area
const typeRaw = ace.type.bind(ace)
ace.type = (line) => typeRaw(line.startsWith('BSAVE') ? 'SAVE\r' : line)
try {
  ace.write([0x18, 0x18, 0x18])
  await sleep(2000)
  ace.write('\r')
  await sleep(800)
  ace.drain()
  if (fresh) {
    await ace.load(prg)
    console.log('loaded fresh, not run')
  }
  for (let k = 1; k <= 2; k++) {
    await sleep(1000)
    const all = await ace.bsave(0x0800, 65536)
    const off = all[0] === prg[0] && all[1] === prg[1] ? 0 : 1
    console.log(`SAVE sent ${all.length} bytes (with padding); the .prg starts at offset ${off}`)
    const got = all.subarray(off, off + prg.length)
    writeFileSync(`${S}/readback-${fresh ? 'fresh' : 'afterrun'}-${k}.bin`, got)
    const diffs = []
    for (let i = 0; i < prg.length; i++) {
      if (got[i] !== prg[i]) diffs.push(`$${(0x0800 + i).toString(16).toUpperCase()} ${hex(prg[i])}->${got[i] === undefined ? '--' : hex(got[i])}`)
    }
    console.log(`read ${k}: ${got.length} bytes, ${diffs.length} differ: ${diffs.slice(0, 80).join(' ')}`)
  }
} finally {
  ace.close()
}
