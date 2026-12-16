# The scripts behind 2MHZ.md

The scripts [2MHZ.md](../../2MHZ.md) used, kept so its numbers can be remade. Written 2026-12-16.

- `netlist.py FILE.xml MODE ...` reads a netlist exported from KiCad:
  `kicad-cli sch export netlist --format kicadxml -o Main.xml "Hardware/Main Board/Rev 1.0/Main Board.kicad_sch"`.
  `comps` lists every part, `part U5 U2` lists each pin of the parts named and what it connects to, and `net PHI2 WB`
  lists the nets named (each name a regular expression).
- `pcb.py FILE.kicad_pcb path NET REF PIN` adds up a net's copper from the board file, then gives the shortest track
  length from the pad named to every other pad on the net: `pcb.py "Main Board.kicad_pcb" path PHI2 X1 8`. On Main
  Board Rev 1.0 start from `JP6 2`, since X1's output reaches `PHI2` through JP6. `zones` lists the copper pours.
- `sim.mjs PRG VALUE K [FILL]` runs a `ramwrites` build in the emulator's CPU core and, at the K-th write to the test
  region, puts VALUE (hex) into `$0874`, the `INY` after `sta (PTR),y`. FILL (hex) is what the region holds at the
  start. It prints the program's report as the machine would.
- `brute.mjs PRG K [zero|p5] [VALUES]` does the same for every value from `$00` to `$FF`, or the comma-separated
  values given, one JSON line each.

The `.prg` is forge's `work/bench/ramwrites.prg` (`forge bench build`). Both `.mjs` scripts need the CPU core from
AC6502-EMULATOR bundled beside them as `cpu.mjs`:

```sh
cd ../AC6502-EMULATOR
node_modules/.bin/esbuild src/core/CPU.ts --bundle --format=esm --platform=node --outfile=../AC6502-VCS/Bench/tools/2mhz/cpu.mjs
```

`cpu.mjs` is a build product, so git ignores it.
