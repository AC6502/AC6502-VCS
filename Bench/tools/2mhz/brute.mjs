// For Bench/2MHZ.md (2026-12-16); how to run it is in README.md here.
import { CPU } from './cpu.mjs'
import fs from 'fs'
const prg = fs.readFileSync(process.argv[2]); const K = parseInt(process.argv[3]); const initMode = process.argv[4] || 'zero'
function run(V) {
  const mem = new Uint8Array(65536)
  for (let a = 0x1000; a < 0x8000; a++) mem[a] = initMode === 'p5' ? ((a >> 8) ^ (a & 255) ^ 0xFF) : 0
  prg.copy(mem, 0x0800)
  let out = '', nw = 0
  const cpu = new CPU(a => a === 0xA051 ? 0x60 : (a >= 0x8000 ? 0xEA : mem[a]), (a, d) => { if (a < 0x8000) mem[a] = d; if (a >= 0x1000 && a < 0x8000) { nw++; if (nw === K) mem[0x0874] = V } })
  cpu.reset(); cpu.pc = 0x080C; cpu.sp = 0xFD; mem[0x1FE] = 0xFF; mem[0x1FF] = 0x02; mem[0x300] = 0xDB
  let i = 0
  for (; i < 2e8; i++) { if (cpu.pc === 0xA051) out += String.fromCharCode(cpu.a); if (cpu.pc === 0x300) break; cpu.step() }
  const L = out.split(/\r?\n/)
  return { V, end: cpu.pc === 0x300, c: L.filter(l => l[0] === 'C').join(','), r: L.filter(l => l[0] === 'R').slice(0, 2).join(','), k: L.find(l => l[0] === "K"), p: L.find(l => l[0] === "P"), b: mem[0x0874].toString(16), ym: mem[0x3D].toString(16) }
}
const vs = process.argv[5] ? process.argv[5].split(',').map(x => parseInt(x, 16)) : [...Array(256).keys()]
for (const V of vs) { const r = run(V); console.log(JSON.stringify(r)) }
