# The VCS at 2 MHz with a board on the ribbon

Every AC6502 is drawn, labeled and tested for a 1 MHz clock. On 2026-12-16 the three-board VCS was tried at 2 MHz as
well, and it ran only with nothing on the Main Board's J10 ribbon. This file works through why, on paper: the
records, BIOS 1.8 and the test programs, the netlists and the copper. It ends with the bench tests that will decide,
each with its rule written before it runs. It was tracked in
[issue #4](https://github.com/AC6502/AC6502-VCS/issues/4), closed on 2027-01-01.

**Read this first (2027-01-01): it was the oscillator can.** Every 2 MHz run below used one can, since found bad. On
2027-01-01 the four-board KIM, set up as it failed (K-help), ran `ramwrites` clean with a good can of the same type and
stopped again with the bad one. With the good can back, KillTheBit and Dice kept their code (K-keypad). So the can explains
the KIM's rows. The three-board VCS had the same Main Board, the same can and the same pattern, so the can is the likely
cause there too, but that machine was never run with the good can. What is wrong with the can wasn't measured. The runs
are in AC6502-KIM's [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md).

**The tests below won't be run.** The three-board VCS no longer exists: its parts went into the VCS Board. The question
went on with the four-board KIM, in [AC6502-KIM issue #4](https://github.com/AC6502/AC6502-KIM/issues/4), and the good can
answered it. So the fix at the end isn't needed either.

The rest of this file is the paper work as it stood before that. Its mechanisms are hypotheses that were never tested. The scripts behind the numbers are in
[tools/2mhz/](tools/2mhz/).

## The results to explain

At 2 MHz, with the Hitachi HM62256LP-70 in the Main Board's RAM socket, unless a row says otherwise:

| Key | Machine and setup | Result |
|---|---|---|
| V-both | VCS: Input Board and Output Board on the ribbon | boots into the Monitor, `BRK AT $32A6`, `SP=FC`, `-V-BDI--`, every boot (3, and the same after the A/B/A) |
| V-off | VCS: ribbon off J10 | `romreads` 0, 0; `ramwrites` clean ×2 |
| V-bare | VCS: ribbon on J10, nothing on its other plugs | `ramwrites` clean ×2 |
| V-out | VCS: Output Board only | `romreads` 0, 0; `ramwrites` changed one byte of its own code, ×2 |
| V-in | VCS: Input Board only | `romreads` ends in the Monitor within a second of `RUN`, ×2 |
| V-1M | VCS: both boards, the 1 MHz can | `romreads` 0, 0; `ramwrites` clean ×2 |
| K-help | KIM (another Main Board): Serial Card on the Backplane Helper at the far end of the ribbon | `ramwrites` stops, 10 times in 10 over the A/B/As |
| K-j9 | KIM: Serial Card in J9, ribbon and an empty Helper connected | `ramwrites` clean ×2 |
| K-alone | KIM: Serial Card in J9, ribbon off | `ramwrites` clean ×2 |
| K-keypad | KIM: Keypad Card fitted, Serial Card on the Helper | KillTheBit `$083B` `$80`→`$FF` and Dice `$083A` `$8D`→`$FF`, every run; Dice once `$0804` `$A5`→`$00` |
| KB | KIM Board Rev 1.0, one board, nothing on J5 | clean at 2 MHz |

The VCS rows are from [LOG.md](LOG.md#2026-12-16--the-three-board-vcs-at-1-mhz-and-2-mhz-the-alliance-and-the-hitachi)
and its [NOTES.md](logs/2026-12-16-threeboard/NOTES.md). The KIM rows are from AC6502-KIM's
[four-board NOTES.md](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/logs/2026-12-15-fourboard/NOTES.md) and
[issue #4](https://github.com/AC6502/AC6502-KIM/issues/4), and the KIM Board's from its
[NOTES.md](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/logs/2026-12-15-kimboard/NOTES.md).

## What the records say, checked

- **The changed byte is at `$0874`.** BASIC's program text starts at `$0800` on BIOS 1.8, and forge's 12-byte
  `BasicStub` puts the program's start at `$080C`. The readback first labeled every address one too high, so the
  session's first records say `$0875`. The byte is the `INY` straight after `sta (PTR),y`, at offset `$74` in forge's
  `ramwrites.lst`. The image sent matches the fresh readback byte for byte.
- **One bad byte gives V-out's counts.** The exact image was run in the emulator's CPU core with `$0874` changed to `$7D`
  at the first write of the first pass ([tools/2mhz/sim.mjs](tools/2mhz/sim.mjs)). It gives the record's counts for
  patterns 2–5 (`C 02 E400`, `C 03 E400`, `C 04 C800`, `C 05 C800`) and its code-sum count (`K 0180`). `$7D` is
  `ADC $F6D0,X`, which swallows the `BNE` after it, so the loop writes one byte a page. So the `INY` was already
  changed during the first pass's first pattern.
- **Two things in V-out don't fit "the CPU's own data landed at the next address":**
  1. Pattern 0 writes `$00`. A `$00` at `$0874` is `BRK`, and the program would have stopped. It didn't, so the first
     value that landed there wasn't the data the CPU was writing.
  2. The records (`R 10 02 00 02 00 00` and the like) show pattern 0's expected value as `y AND $5E` (or `$DE`; no
     record has y at `$80` or above). So `YM`, at `$003D`, held `$5E` or `$DE` during that check, though the program's
     table gives `$00`, and the only store to `$3D` is `sta YM` from that table. So a second byte, in zero page, was
     written wrongly too. The simulation can't give the `C 00` and `C 01` counts without modeling that second write
     and what the region held at the start, which isn't recorded.
- **K-keypad's addresses are each program's busiest zero-page store, with A11 set.** KillTheBit's `Seed` is `$3B` and
  its changed byte `$083B`. Dice's `Seed` is `$3A` and its changed byte `$083A` (AC6502-ASM's listings). Both programs
  run `inc Seed` in their wait loop, whose next fetch is `$0804`, and Dice's other changed byte is `$0804`. So the
  write to `$003A` ends while the address moves to `$0804`, and `$083A` is that move half done: A11 already high, the
  low byte not yet changed. The value, `$FF` every run in both programs, isn't the incrementing `Seed`, and nothing
  here explains it.
- **What every hypothesis has to meet:** each byte that changed sits at the address on the bus in the cycle after a
  write, or at a bit-by-bit mix of the write's address and that next address. None is the write's own target: V-out's
  test region reads back as written, twice.

## Software first: BIOS 1.8 and the two programs

The source is AC6502-BIOS at the `v1.8` tag, the image in the VCS's EEPROM (SHA-256 `0343d53e…`).

**What the interrupt and `BRK` handlers write** (`Kernal.asm`: `Irq`, `Break`, `Nmi`, `WriteBufferRing`, `ScRts`,
`ScRtsWrite`):

- `Irq`: the stack (A, Y, X and the CPU's three bytes), `WRITE_PTR` at `$01`, `INPUT_BUFFER,x` at `$0200`–`$02FF`
  (indexed by `WRITE_PTR`, so it can't leave that page), and the ACIA's command register. It reads the ACIA's status and
  data, and the VIA's flags and ports. Nothing else.
- `Break`, only on a `BRK`: `$0310`–`$0316`, then the Monitor.
- `Nmi`: `RTI`.
- `SerialChrout`, which both programs print through: it pushes A, X and P, sets the interrupt flag while it sends,
  polls the ACIA, may call `WriteBuffer`, and restores P with `plp`. It writes nothing the handlers above don't.

None of them writes the programs' zero page (`$3A`–`$41`), the program at `$0800`–`$0D4E`, or `$1000`–`$7FFF`, and
none stores through a pointer that could reach them.

**What can interrupt in each setup.** `InitVideo` writes `$D0` to the VDP's register 1: interrupt off. So under BIOS
1.8 the VDP never pulls `/INT` low, unless the pico9918's firmware does so with its interrupt off, which hasn't been
checked. `InitKB` turns on only the VIA's CA1 and CB1 interrupts, and the handler clears both by reading the port. The
ACIA interrupts only on a received byte, and the runner sends nothing while a program runs. So in V-out nothing could
interrupt during `ramwrites`, and it failed anyway. The Output Board's JP1 was cut (the owner, 2026-12-16).

**Code that depends on the clock.** `SysDelay` counts loops, or the VIA's timer 1 with a 1 MHz constant, so at 2 MHz
it waits half as long. Neither program calls it, and no handler counts cycles. ACIA polling waits on a hardware flag.
The R6551AP is rated for 2 MHz (AC6502-ACE's
[2MHZ.md](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/2MHZ.md), *The ACIA*).

| Software mechanism | What it predicts | Verdict |
|---|---|---|
| S1. A handler writes into the program or its zero page | V-out needs an interrupt, and none was active. K-help and K-j9 have the same interrupt sources, but only K-help fails | **Dropped**, from the code, V-out and K-j9 |
| S2. Interrupt timing, or a BIOS path that depends on the clock | It would have to depend on the interrupt rate, and no handler shares memory or timing with the programs | **Dropped** |
| S3. Stray keys from the IB Controller | Could stop BASIC, but can't make the CPU run a `BRK` in RAM, and can't act in V-out or K-help | **Dropped** |
| S4. The test or the tools | V-out: two readbacks agree, a fresh load reads back clean twice, and one bad byte gives the counts. K-keypad: two reads agree | **Dropped** (only the `$0875` label was wrong) |
| S5. A handler's bus cycles opening the window for a hardware fault | An interrupt ends with three stack pushes and then a vector read from ROM, and `RTI` ends on a read: nothing new of the write-then-fetch-from-RAM kind | **Dropped** as a separate cause |

The two VCS boards that fail are the two that can interrupt. But the KIM's failing card is the same Serial Card that
passes in J9, and V-out failed with nothing to interrupt it. Software doesn't fit. A cheap software test is still
first in line (T0), because the test and the code are suspected before the hardware.

## What the boards put on the bus

From the Rev 1.0 netlists, exported with KiCad and read with [tools/2mhz/netlist.py](tools/2mhz/netlist.py):

- **The Main Board's strobes.** U5 is a 74HC00. Gate 3 (pins 9 and 10 to 8) inverts `RWB`. Gate 2 (pin 4 `PHI2`, pin 5
  from pin 8, out on pin 6) makes `WB` = NAND(`PHI2`, NOT `RWB`), the RAM's `/WE` at U2 pin 27. Gate 1 (pin 1 `RWB`,
  pin 2 `PHI2`, out on pin 3) makes `RB`, the `/OE` of U2 and U3. U2's `/CE` is `A15`.
- **`PHI2`** runs from X1 pin 8 through JP6 (or J6) to U6 pin 37 (the CPU), U5 pins 2 and 4, J9 pin 17 and J10 pin 17,
  with no buffer.
- **Input Board:** `PHI2` goes to U1, the 65C22, pin 25, and nowhere else. `RWB`, D0–D7 and A0–A3 go to U1. A10–A15
  go to U3, a 74HC138, whose outputs reach J6, and J6's shunt picks U1's `CS2B`.
- **Output Board:** `PHI2` goes to U2, the SID socket (a 6581 in the Rev 1.0 schematic; the DEV's bench records name an
  ARMSID on this board), and through JP3 to U3's `E2`. U3, a 74HC138, has `RWB` on `A0` and `CSBV` on `A1`; its `Y0`
  is the pico9918's `/CSW` and `Y1` its `/CSR`, so the pico9918's strobes need `PHI2` high. U4, a 74HC138, decodes
  A10–A15, and J7 picks the SID's `/CS` and `CSBV`. D0–D7 go to the pico9918 and the SID.
- **Serial Card:** `PHI2` goes to U3, the 6551, pin 27, and nowhere else.
- **Every board off the Main Board needs A15 high to be selected**, and each drives the data bus only on a read in its
  own window. While `ramwrites` runs its loops, nothing but the RAM and the Serial Card in J9 is ever selected.

## The copper

The Rev 1.0 boards' tracks, added up from the board files by [tools/2mhz/pcb.py](tools/2mhz/pcb.py):

- **The Main Board's `PHI2` is one chain, 145 mm of track.** X1 pin 8 → 28 mm → JP6 → 33 mm → U5 pin 4 (pin 2 on a
  13 mm branch) → 17 mm → the CPU, U6 pin 37 → 60 mm → J9 pin 17 → 16 mm → J10 pin 17. U5 is nearest the can, and J10
  is the open end, 125 mm from JP6. The ribbon and whatever is on it hang off that end. Both copper layers carry ground
  pours. (AC6502-ACE's scope write-up gives the same board's `PHI2` as 145 mm.)
- `WB` runs 84 mm from U5 pin 6 to U2 pin 27. `RWB` runs 17 mm from the CPU to U5, and 73 mm to J10. `A11` runs 13 mm
  from the CPU to J9, 14 mm on to J10, and 58 mm to U2.
- **On the boards at the far end**, `PHI2` runs 55 mm to the 65C22 (Input Board), 31 mm to the SID and 103 mm to U3's
  `E2` (Output Board), and 44 mm to the 6551 (Serial Card). All three have ground pours on both layers.
- **The ribbon** carries ground only on pins 1 and 40, with `PHI2` (pin 17) between A11 (16) and A10 (18). Its length
  isn't recorded.
- **Main Board Rev 1.1** has the same unbuffered chain in another order, 147.5 mm in all, with no JP6 or J6: X1 → 21 mm
  → the CPU → 38 mm → U5 pin 4 (pin 2 at 50 mm) → J9 at 76 mm → J10 at 92 mm, still the open end. The Rev 1.1 Input
  and Output Boards have the same `PHI2` loads as Rev 1.0, the Output Board's without JP3.
- **KIM Board Rev 1.0:** the same unbuffered `PHI2` and the same gate (U5, `WB` from pin 11), with 409 mm of `PHI2`
  track. The gate is 17–22 mm from X1, the CPU 38 mm, and J4, J6 and J5 104–122 mm. Every `PHI2` load is on the board.
- **VCS Board Rev 1.0:** the same again. X1 → U8 (the gate) at 22–27 mm → J9 and J10 at 71 mm → the CPU at 100 mm →
  the VIA at 153 mm → the ARMSID and U11's `E2` at about 234 mm, 303 mm in all. Every load is on the board.

So a long `PHI2` isn't the problem on its own: the KIM Board (409 mm, clean at 2 MHz) and the ACE (a 500–600 mm
tree, proven at 2 MHz) carry longer ones. What only the failing setups have is a `PHI2` load at the far end of a
ribbon, with its return current on two ground wires.

## The timing the gate has to meet

- The W65C02S holds the address and `RWB` for `tAH`, 10 ns minimum, after `PHI2` falls, and its write data for
  `tDHW`, 10 ns. These figures are as AC6502-ACE's scope write-up cites them; the datasheet wasn't reopened for this.
- Measured on the ACE's 74HC00s, the strobe rises 5–10 ns after `PHI2` falls, depending on the lot (7.88 and 5.14 ns
  at 2.5 V; 9.5 and 6.5 ns in the first table). The 74HC00's datasheet maximum is about twice its typical; that
  figure is from memory and wasn't re-read.
- So the end of every write already races the CPU's address hold by a few nanoseconds, on every AC6502 board. It passes
  with typical parts. Anything that delays `PHI2`'s fall at U5, or brings `PHI2` back above U5's threshold for a few
  nanoseconds after the fall, takes `WB` low again while the address is moving. The RAM then writes into the addresses
  it passes through: the next address, and mixes of the two, which is the pattern in the records.
- On the ACE, `PHI2` undershot to about −3 V and rang back to about +0.7 V at the probe, with 15 cm ground leads that
  exaggerate both. The 74HC00 has no hysteresis, so a ring-back past about 2 V would do it.

## The hardware mechanisms

For each, what it predicts for every result, and the verdict.

**H1. `PHI2` at U5: `WB` ends late, or pulses again, as the address moves.** The load at the far end of the ribbon (a
few pF of chip input plus 30–100 mm of track, returning through two ground wires) makes `PHI2`'s falling edge pause or
ring at U5 and the CPU.

- V-out, V-in, V-both: fits. The changed bytes land at the next address or a mix (V-out's `$0874` and `$003D`). In
  ROM code the next fetch has A15 high, but while A15 is still rising the RAM is selected, and the mixed addresses
  (`$03xx` with `$Bxxx`) are RAM. So ROM code can change RAM vectors and variables: the boot crash (V-both, `SP=FC`, a
  jump into RAM from stack level `$FF`, as from the reset code's main line) and the `BRK`s in RAM (V-in, the D flag
  set by running garbage).
- V-off and K-alone: fits, clean, with no far load.
- V-bare and K-j9: clean if a bare, open ribbon (no chip at the end, no return current) rings less. Plausible, not
  shown.
- K-help and K-keypad: fits. `$083A` and `$083B` are the mix at the end of `inc Seed`.
- KB: fits, clean, with no ribbon.
- **V-1M doesn't fit.** Ringing at an edge doesn't depend on the clock period. H1 survives only if the 2 MHz can's
  edges are faster or stronger than the 1 MHz can's. The cans are different parts, and the 2 MHz can's part isn't
  recorded. **Unverified, and the first thing to measure.**
- That the Input Board alone fails worse than the Output Board alone isn't predicted either way; it depends on each
  board's resonance and return path.
- **Verdict: kept, the leading hypothesis,** pending V-1M.

**H2. The return current through the ribbon's two grounds.** The far board's input current, and its own supply
current, return on pins 1 and 40, so its ground bounces against the Main Board's at each edge.

- Fits V-off, V-bare, K-j9 and K-alone (no far-end current) and the failures. On its own it doesn't make `WB` misbehave
  on the Main Board: it acts through H1, since the loop that rings is `PHI2` plus that return. The 10 µF tried at the
  KIM's breadboard settled the bulk supply there, not the return's inductance.
- V-1M: no period term, as in H1.
- **Verdict: kept, as part of H1's loop.** Test T2 splits it off.

**H3. `RWB` on its own.** `WB` = NAND(`PHI2`, NOT `RWB`). `RWB` changes only while `PHI2` is low, moving with the
address after `PHI2` falls, and with `PHI2` low the gate holds `WB` high whatever `RWB` does. A slow or ringing `RWB`
can only lengthen a `WB` that H1 has already made wrong.

- **Verdict: dropped as a cause**, from the netlist and the gate's logic.

**H4. A far board driving the data bus at the wrong time.** Wrong data would land at the write's own target, but
V-out's targets read back as written. No far part is selected during the loops, and the pico9918's strobes need
`PHI2` high. The pico9918 lets go of the bus late (35–70 ns after `/CSR` rises, AC6502-ACE's scope write-up), but
only after a VDP read, and `ramwrites` never makes one. K-help's far part is the same 6551 that passes in J9.

- **Verdict: dropped.** It could still explain which value lands, an open question below.

**H5. The address lines.** `/WE` is low only while `PHI2` is high, 200 ns or more after the address last moved, long
after any ringing on the address lines has died. The address timing matters only at the end of a write, which is H1.

- **Verdict: dropped on its own; part of H1**, where it decides which mixed address is hit.

**H6. A far part used beyond its rating at 2 MHz**, such as a 6581, a 1 MHz part. The Input Board and the Serial Card
fail too, with no SID on them. The R6551AP is rated for 2 MHz and the W65C22 for far more.

- **Verdict: dropped.**

## Would the VCS Board share it?

The VCS Board has the same unbuffered `PHI2` and the same `WB` gate, near X1. But every load is on the one board,
with pours on both layers, like the KIM Board, which runs clean at 2 MHz. Under H1 it is exposed only if something
hangs off J10 on a ribbon at 2 MHz. At 1 MHz, its rated speed, V-1M shows even the three-board VCS is clean. That is no
reason to change the VCS Board now. Its first build will be tried at both clock speeds
([issue #1](https://github.com/AC6502/AC6502-VCS/issues/1)).

**Tried on 2026-12-27: it is clean at both speeds, with a good can.** With the first 2 MHz can it failed `ramwrites`, and
the fault grew with the chips on the bus. A second can of the same type and lot ran clean, the first failed again, and
the second ran clean again, with nothing else changed. So one can was at fault. **It is the can every
earlier 2 MHz run had, the three-board VCS's and the KIM's among them** (owner, 2026-12-27), so every row of the table at
the top was measured with it. Before T0 or any scope work, V-both and V-out run again with the good can. [Issue #7](https://github.com/AC6502/AC6502-VCS/issues/7) has it, and
[LOG.md](LOG.md#2026-12-27--the-first-vcs-board-at-1-mhz-and-2-mhz) the runs.

## What the paper work can't settle

- Why 1 MHz is clean (V-1M). Nothing found depends on the clock period. The cans differ, and that is untested.
- The values that land: `$7D` and `$5E` or `$DE` in V-out, none of them the pattern-0 data, and `$FF` every run in
  K-keypad. A write that ends well after the CPU stops driving would take whatever the bus holds then, and what that
  is isn't known.
- The ribbon's length; the markings on the 2 MHz and 1 MHz cans; whether an ARMSID or a 6581 was in the Output
  Board's SID socket on 2026-12-16; whether the pico9918 pulls `/INT` low with its interrupt off.
- The datasheet figures above: `tAH` and `tDHW` are as the ACE's scope write-up cites them, and the 74HC00's maximum is
  from memory.

## The tests

Each rule is written before its runs. All run at 2 MHz with the Hitachi in the Main Board's RAM socket and the Serial
Card in J9, except where a state says otherwise. Programs run unattended with forge's bench runner, and scope captures
are scripted.

**T0. The software split (no scope).** `ramwrites` built with interrupts off, `--define NOIRQ=1` in forge: `php` and
`sei` first and `plp` before the return. `SerialChrout` restores P, so the flag stays set for the whole run. Proved in
the emulator on BIOS 1.8: 64 passes, no mismatches and no code-sum failures. The normal build is unchanged byte for
byte. Setup: V-out, the Output Board alone on the ribbon. Runs: normal ×2, `NOIRQ` ×2, normal ×2.

- The `NOIRQ` build's loops sit two bytes higher, so its changed byte, if any, lands at another address. The rule
  counts failures, not where they land: a run fails if it reports any mismatch or any code-sum failure, or doesn't
  finish.
- Rule: **interrupts are implicated** if both `NOIRQ` runs pass and both normal pairs fail. **Interrupts are cleared**
  if both `NOIRQ` runs fail, as the normal ones do. Any other split decides nothing, and each state gets two more runs.
- Predicted: the `NOIRQ` runs fail.

**T1. The scope: does the far board change `PHI2` at U5, and the end of `WB`?** Probes left in place throughout: CH1
on `PHI2` at U5 pin 4, CH2 on `WB` at U2 pin 27, with two channels on at 500 MS/s. Ground clips at the CPU end, as
usual. `ramwrites` runs throughout (it keeps writing even after it breaks). Trigger on CH2 rising, 5 ns/div, 200
captures per state. States, in order: (A) Output Board on the ribbon, 2 MHz can; (B) the bare ribbon, 2 MHz can; (A)
again; (C) the Output Board, the 1 MHz can (one can swap).

Measured in each capture: the delay from `PHI2` crossing 2.5 V falling to `WB` crossing 1.5 V rising; the highest
`PHI2` reaches in the 50 ns after its fall; and whether `WB` falls below 1.5 V again within 80 ns.

- With two channels on, the scope takes a sample every 2 ns, so one capture can't resolve 1 ns. **The delays and
  peaks are compared as the medians of each state's 200 captures.**
- Rule: **H1 is supported** if, in both A states against B, the median `PHI2` ring-back peak after the fall is at
  least 0.5 V higher, or the median `WB` delay at least 2 ns longer, or any capture shows a second `WB` low and B shows
  none. **H1 is dropped** if A and B agree within 0.3 V and 1 ns, with no second `WB` low in either. **The can explains
  V-1M** if C's median ring-back is at least 0.5 V lower than A's, or C's edge at least 2 ns slower; if C matches A,
  the 1 MHz result needs another explanation, and H1 alone doesn't fit.
- These readings can be trusted here because they are A/B comparisons with the probes unmoved, and a second `WB` low is
  a full logic swing at a gate output, not ground-lead ringing. The absolute height of the ringing can't be trusted.
- A rare event can be missed in 200 captures, which is why the rule weighs the steady shift, not only a caught pulse.

**T2. The return path (no scope).** One short, heavy ground wire from the Main Board's TP3 (GND) to the Output Board's
ground, for example the AUDIO jack's ground, J2 pin 1. Runs: wire on ×2, off ×2, on ×2, `ramwrites` each.

- Rule: two passes with the wire both times, and two failures without it, name the return path (H2). Failures with
  the wire drop H2, leaving `PHI2` itself (H1).

**T3. The far `PHI2` load alone (optional; it spoils one spare ribbon).** A spare ribbon with conductor 17 cut next to
the far board's plug. With the Output Board on it, the board's parts lose their clock, so the VDP and the SID may
misbehave, but nothing on it is selected during `ramwrites`. Runs: cut ribbon ×2, whole ribbon ×2, cut ×2.

- Rule: two passes on the cut ribbon both times, with failures on the whole one, name the far `PHI2` load. Failures on
  the cut ribbon say the load on the other lines matters.
- Only with the owner's agreement: a floating `PHI2` at the SID and at U3's `E2` is outside how the board is meant to
  run.

**The order:** T0 first, to close the software question on the bench as well as on paper (the owner, 2026-12-16).
Then T1, which answers H1 and the 1 MHz question together. T2 and T3 only if T1 supports H1, to say which part of the
loop to fix.

## A fix to try, only after T1 supports H1

- **Damp `PHI2` at its source.** A 33–47 Ω resistor in series between X1 and the `PHI2` net. On Main Board Rev 1.0
  that is the J6 position (J6 is across JP6): if the board runs with a shunt on J6 and JP6 open, the resistor goes
  into J6 with no soldering. Rev 1.1 has no such place. The rule, as usual: two passes of `ramwrites` with it, two
  failures without, two passes with it again, in V-out and then V-both. Then measure the `WB` delay again with T1's
  probes: a series resistor also slows the edge, and the `WB` end must still come before the address moves.
- **For a later revision, not now:** give the bus connectors their own buffered, series-terminated `PHI2`, so the
  ribbon can't reach U5 and the CPU, and put grounds beside `PHI2` on the ribbon. Only after the bench says which.
