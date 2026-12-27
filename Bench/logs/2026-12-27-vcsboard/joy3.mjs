// Waits for a reset's banner, runs the JOY loop, logs a heartbeat every 5 s and every change, and
// says when the readings stop. Ends when all of PORT A's eight have been seen, or after SECONDS.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { Ace } from '/Users/acwright/Developer/AC6502/AC6502-FORGE/bench/lib/ace.mjs'
const out = process.argv[2], secs = Number(process.argv[3])
writeFileSync(out, '')
const log = (s) => appendFileSync(out, `${new Date().toLocaleTimeString('sv')}  ${s}\n`)
const ace = Ace.open(); const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const names = ['A', 'B', 'X', 'Y', 'UP', 'DOWN', 'LEFT', 'RIGHT']
const held = (v) => names.filter((_, b) => !(v & (1 << b))).join('+') || 'none'
try {
  log('waiting for the reset')
  await ace.waitFor(/FREE[\s\S]*OK/, secs * 1000)
  log('banner: ' + JSON.stringify(ace.rx.toString('latin1')))
  await sleep(500)
  for (const l of readFileSync(new URL('probe.bas', import.meta.url), 'latin1').trim().split('\n')) { await ace.type(l + '\r'); await sleep(300) }
  ace.drain()
  await ace.type('RUN\r')
  let n = 0, last = '', sa = 0, sb = 0, beat = Date.now(), heard = Date.now(), raw = ''
  const end = Date.now() + secs * 1000
  while (Date.now() < end && sa !== 255) {
    await sleep(100)
    const text = ace.rx.toString('latin1'), cut = text.lastIndexOf('\n') + 1
    if (text.length) raw = (raw + text.slice(0, cut)).slice(-200)
    ace.rx = ace.rx.subarray(cut)
    for (const line of text.slice(0, cut).split('\n')) {
      const m = /^\s*(\d+)\s+(\d+)\s*$/.exec(line)
      if (!m) { if (line.trim() && line.trim() !== 'RUN') log('other text: ' + JSON.stringify(line)); continue }
      n++; heard = Date.now(); sb |= 255 ^ +m[1]; sa |= 255 ^ +m[2]
      if (`${m[1]} ${m[2]}` !== last) log(`PORT B ${m[1]} ${held(+m[1])} | PORT A ${m[2]} ${held(+m[2])}`)
      last = `${m[1]} ${m[2]}`
    }
    if (Date.now() - heard > 3000) { log(`STOPPED after ${n} readings; last text ${JSON.stringify(raw.slice(-60) + ace.rx.toString('latin1'))}`); break }
    if (Date.now() - beat > 5000) { log(`${n} readings`); beat = Date.now() }
  }
  log(`pressed on PORT B: ${held(255 ^ sb)} | on PORT A: ${held(255 ^ sa)}`)
} catch (e) { log('error: ' + e.message) } finally { ace.write([3]); await sleep(300); ace.close() }
