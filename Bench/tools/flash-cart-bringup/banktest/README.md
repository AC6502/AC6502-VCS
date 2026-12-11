# Flash Cart bank test (1 MB)

For an ACE with an AC6502-PICOVDP on BIOS 2.x. At reset it selects each bank value
$00–$7F, sums the 8 KB window, and prints `BB SSSS` per bank over serial, then
`DONE`. Press reset to run it again.

Build (from this folder):

    cl65 -t none --asm-include-dir ../../../../../AC6502-FORGE/bench/lib \
      -C ../../../../../AC6502-FORGE/bench/lib/6502-1M.cfg -l BankTest.lst \
      -o BankTest-linked.crt BankTest.asm
    python3 make-image.py BankTest-linked.crt BankTest-1M.crt expected.txt

`make-image.py` fills every bank except $3F (the fixed region, holding the code)
with seeded pseudo-random data, chosen so that all 128 sums differ, and writes
`expected.txt`. `emu-out.txt` is the AC6502-EMULATOR run that matched it.

## Also here (2026-11-09, on the ACE)

- `ReadTwice.asm` / `ReadTwice-1M.crt`: every byte of all 128 banks read twice; prints `! BB AAAA X1 X2` on a
  mismatch, and `P NNNN I M EEEE` per pass, alternating interrupts off and on.
- `ReadModes.asm` / `ReadModes-1M.crt`: pages `$CF` and `$D7` of every bank, read with `(zp),y` and with `abs,y`,
  counting mismatches per mode. The `(zp),y` reads fail and the `abs,y` reads never do.
- `ace-out2.txt`, `rt-ace.txt`, `rm-ace.txt`: the raw serial captures. `rt-ace.txt` holds two runs, with and without
  the CF card; `python3 rtstats.py rt-ace.txt 1` (or `-1`) summarises one.
- `reader.py`: the serial reader (19200 8N1, raw, keeps waiting where `cat` gives up).

What they found is in [`../../../LOG.md`](../../../LOG.md) and AC6502-ACE's `Bench/LOG.md` (2026-11-09), and in
[`../../../FLASH-CART-READS.md`](../../../FLASH-CART-READS.md).
