// For Bench/2MHZ.md (2026-12-16); how to run it is in README.md here.
import { CPU } from './cpu.mjs'
import fs from 'fs'
const prg = fs.readFileSync(process.argv[2])
const V = parseInt(process.argv[3], 16)          // value forced into $0874
const K = parseInt(process.argv[4])            // inject after the K-th region write (0 = never)
const mem = new Uint8Array(65536)
const init = process.argv[5] ? parseInt(process.argv[5],16) : 0
for (let a = 0x1000; a < 0x8000; a++) mem[a] = init
prg.copy(mem, 0x0800)
let out = ''
let nw = 0, done = false
const read = (a) => {
  if (a === 0xA051) return 0x60
  return mem[a]
}
const write = (a, d) => {
  if (a < 0x8000) mem[a] = d
  if (a >= 0x1000 && a < 0x8000) { nw++; if (K && nw === K) mem[0x0874] = V }
}
const cpu = new CPU(read, write)
cpu.reset?.()
cpu.pc = 0x080C; cpu.sp = 0xFD; mem[0x01FE] = 0xFF; mem[0x01FF] = 0x02 // RTS -> $0300
mem[0x0300] = 0xDB // STP
let steps = 0
while (steps < 4e9) {
  if (cpu.pc === 0xA051) out += String.fromCharCode(cpu.a)
  if (cpu.pc === 0x0300) { out += `\n[end sp ${cpu.sp}]`; break }
  cpu.step(); steps++
  if (cpu.pc < 0x0800 && cpu.pc !== 0x0300 && cpu.pc > 0x0400) { out += `\n[PC ${cpu.pc.toString(16)}]`; break }
}
const lines = out.split(/\r?\n/)
console.log(lines.filter(l => !l.startsWith('R')).join('\n'))
console.log(lines.filter(l => l.startsWith('R')).slice(0,6).join('\n'))
console.log('code $0874 =', mem[0x0874].toString(16), 'nw', nw)
