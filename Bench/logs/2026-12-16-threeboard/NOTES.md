# 2026-12-16: the three-board VCS, notes made at the bench

The VCS as built: the Main Board, the Input Board and the Output Board, joined by one ribbon cable with the Main
Board's J10 (`BUS`) in its middle, the Input Board on one end and the Output Board on the other. The Serial Card is
in the Main Board's J9 (`CART`), the slot where today's KIM completed every run on 2026-12-15 (AC6502-KIM issue #4).
This is the VCS's own Main Board, not the one in today's KIM. The same series as the KIM's of 2026-12-15 was asked
for: 1 MHz, 2 MHz, and the Hitachi.

Each run's summary was decoded against BIOS 1.8 (`git -C AC6502-BIOS show v1.8:BIOS.bin`, SHA-256 `0343d53e…`, the
image in the VCS's EEPROM), given with `--bios`; forge's `work/bench/BIOS.bin` is 2.2.0. Each decision rule below
was written down before its runs.

## The runs, in order

| Step | Clock, RAM | On the ribbon | Result |
|---|---|---|---|
| A | 1 MHz, the Alliance | both boards | `romreads` 153 and 127 misses; `ramwrites` completed ×2 |
| B | 2 MHz, the Alliance | both boards | two boots, the same: the splash's letters doubled (`ESC=MONNIITTOORR`), no BASIC prompt. Nothing could be run |
| C | 2 MHz, the Hitachi | both boards | three boots, the same: into the Monitor with `BRK AT $32A6`, `PC=32A8 A=00 X=00 Y=18 SP=FC -V-BDI--` |
| | 2 MHz, the Hitachi | nothing (the ribbon off J10) | boots; `romreads` 0, 0; `ramwrites` completed ×2 |
| | 2 MHz, the Hitachi | both boards again | `BRK AT $32A6` again: the A/B/A closed |
| | 2 MHz, the Hitachi | the Input Board only | boots and loads; within a second of `RUN`, `romreads` ends in the Monitor, ×2 (`BRK AT $0100` and `$5900`, then `BRK AT $0008`, D set each time) |
| | 2 MHz, the Hitachi | the Output Board only | clean splash, BASIC; `romreads` 0, 0; `ramwrites`: its own code changed, ×2 (below) |
| | 2 MHz, the Hitachi | the ribbon on J10, both ends loose | `ramwrites` completed ×2 |
| D | 1 MHz, the Hitachi | both boards | `romreads` 0, 0; `ramwrites` completed ×2 |
| E | 1 MHz, the Alliance again | both boards | `romreads` 43 and 39 misses, all on `$F3` |

"Completed" is 64 passes, 0 wrong, the code sum intact. A board was taken off at its own end of the ribbon, so the
ribbon stayed on J10 in every split but the first.

## Step A: the 1 MHz misses with the Alliance

Only pages `$F2` and `$F3` missed; the other 62 pages read clean in both runs. About half the records are a wrong
first read (`lda`), and every one of those (78 in run 1, 68 in run 2) is exactly the ROM byte at the same offset in
page `$F0` or `$F1`: the pointer's high byte, read from zero page `$3C`, came back with D1 cleared. The rest are a
right `lda` and a wrong `cmp`. One third read in run 2 was wrong too. The `A13-flipped` column of the records
doesn't match any of them. `ramwrites` never reads a pointer high byte of `$F2` or `$F3` (its pages are `$10`–`$7F`).

## Step D: the Hitachi at 1 MHz

The same build as Step A with the RAM the one change: both `romreads` runs read 0 misses, and both `ramwrites` runs
completed. By the rule written first, the 1 MHz misses follow the Alliance.

## Step E: the Alliance again, the A/B/A closed

The Alliance went back in U2 (it stays in the VCS for now; the Hitachi goes to the VCS Board's build, owner,
2026-12-16). Rule written first: misses again close the A/B/A; two clean runs would leave Step A resting on one sitting.
`romreads` missed 43 and 39 times, every one on `$F3`, none on `$F2`. Every wrong first read (11 and 18) is the ROM
byte from page `$F1`, D1 read as 0, as in Step A. The 1 MHz misses follow the Alliance; the count and the values
moved between the sittings, as the paper review in AC6502-ACE's `Bench/ALLIANCE-RAM.md` describes.

## The Main Board alone at 2 MHz

The ribbon off J10 left the CPU, the RAM, the ROM, the glue logic and the Serial Card: every run clean, as today's
KIM's Main Board alone on 2026-12-15.

## The Output Board only: `ramwrites`' own code changed

Both runs reported about 45,000 wrong bytes and 384 code-sum failures (64 passes × 6 patterns: every pattern from the
first). The records aren't RAM misses: each byte read back twice the same and matched what was written (pattern `$00`
wrote `$00` and read `$00`); the expected values the program computed were wrong.

`readback.mjs` (this folder) read the program back over XMODEM with BASIC's bare `SAVE`, twice
(`readback-afterrun.log`): in the code (`$080C`–`$0AD3`) one byte differs, `$0874` `$C8`→`$7D`; the rest of the
differences are the program's own counters and records, from `$0AD4` on. The two logs label every address one too
high (`$0875` for `$0874`): the script counted from `$0801`, and BASIC's program text, where `LOAD` puts the `.prg`,
starts at `$0800` (its `CodeStart`, `$080C`, is file offset 12). The script here is corrected; the logs stay as
written. `$0874` is the `INY` straight after
`sta (PTR),y`, the instruction that writes the patterns: one of the program's writes also landed on the address the
CPU fetched next. The program loaded fresh and not run read back with no difference, twice (`readback-fresh.log`), so
the load is clean.

The first readback attempt typed `BSAVE 2049,1359`: on BIOS 1.8 a bare `BSAVE` means the CF card, and the screen
showed `?NO DEVICE ERROR` twice. Nothing was changed by it.

## What it adds up to

At 2 MHz with the Hitachi, this Main Board runs clean on its own and with the bare ribbon, and breaks with either
board on the ribbon, worst with both. Today's KIM, on 2026-12-15, broke at 2 MHz only with a card at the ribbon's far
end. At 1 MHz with both boards, `ramwrites` is clean. What each board puts on the bus, and how it moves the RAM's
write and read timing, is still to be worked out from the netlists (this repository's issue #4); no mechanism is
named here.
