# Bench log

Every bench session on the VCS, and on this repository's boards tested on their own, newest first, one entry per
session. Each entry gives the machine or rig and its boards, the parts that matter with their date codes or lots, the
clock, the ROM, the program, the result, the session's log folder, and a one-line conclusion. A session on another
machine that used a board from this repository has a one-line pointer under *Sessions on other machines*. How the
folders are laid out is in [README.md](README.md), and what the Flash Cart's sessions found together is in
[FLASH-CART-READS.md](FLASH-CART-READS.md).

---

## 2026-12-29 · The VCS Board's EEPROM to BIOS 2.3 before its release

- **Machine:** no machine: the first VCS Board's AT28C256, U5, in the TL866II+.
- **Program:** `minipro`: read twice first, then written, verified, and read back twice.
- **Result:** BIOS 2.2.0 (SHA-256 `ff71d418…`) → BIOS 2.3 before its release, SHA-256 `b123322b…`,
  every read-back matching.
- **Log:** none; the reads are binary and stay on the bench machine.
- **Conclusion:** the chip is ready for the board. It hasn't been started in it yet.

## 2026-12-27 · The VCS Board's own EEPROM to BIOS 2.2.0

- **Machine:** no machine: the AT28C256 that will stay in the first VCS Board's U5, in the TL866II+. It came out of the
  three-board VCS, which has no BIOS chip until another is written.
- **Program:** `minipro`: read twice first, then written, verified, and read back three times.
- **Result:** BIOS 1.8 (SHA-256 `0343d53e…`) → 2.2.0, SHA-256 `ff71d418…`, every read-back matching.
- **Log:** none; the reads are binary and stay on the bench machine.
- **Conclusion:** the chip is ready for the board. It hasn't been started in the board yet.

## 2026-12-27 · The first VCS Board at 2 MHz, with a second 2 MHz can
<!-- bench session: logs/2026-12-27-vcsboard-second-can/ -->

- **Machine:** VCS: the VCS Board Rev 1.0, the first one built; the Serial Card Rev 1.0 (AC6502-COB), in the cartridge slot, J9, for the serial runs
- **Parts:** U4 the VCS's own Hitachi HM62256LP-70, JAPAN 2005, 00003MM0; U2 the W65C22N6TPG-14, date code 2146; U6 the ARMSID; U8 a TI CD74HC00E, 3CA1S7M G4; U3 empty
- **Supply:** the ACE's brick, in J8; not measured
- **Jumpers and switches:** nothing on PORT A or PORT B; the Serial Card's J3 and J4 as in the session before
- **Clock:** X1, in a socket: two cans with the same markings, MCO-1510A 2.0000MHz TQG 9H. The one that failed in the sessions before now carries a mark
- **ROM:** BIOS 2.2.0, the same chip as in the sessions before
- **Program:** `ramwrites`; `many.asm`, from the session before: 40 fills, counted on the board
- **Result**, run by run in order:
  - The second can: `many.asm`, 0 failed of 40; `ramwrites` ×1: 0 failures (2mhz-can2-run1)
  - The first can, marked: `many.asm`, 40 failed of 40, 766 to 1,024 bytes skipped each time
  - The second can again: `many.asm`, 0 failed of 40
- **Log:** [`logs/2026-12-27-vcsboard-second-can/`](logs/2026-12-27-vcsboard-second-can/)
- **Conclusion:** the 2 MHz fault of the sessions before is one oscillator can. With a second can of the same type and lot the board runs clean at 2 MHz; with the first one back every fill fails; with the second again it is clean. Only the can changed between those three. What is wrong with it wasn't measured. Closes issue #7.

## 2026-12-27 · The first VCS Board at 2 MHz, with the ARMSID and the 65C22 in and out
<!-- bench session: logs/2026-12-27-vcsboard-chips-out/ -->

- **Machine:** VCS: the VCS Board Rev 1.0, the first one built; the Serial Card Rev 1.0 (AC6502-COB), in the cartridge slot, J9, for the serial runs
- **Parts:** U4 the ACE's Hitachi, as in the session before, then the VCS's own Hitachi again for the last runs; U2 a W65C22N6TPG-14, date code 2146; U6 the ARMSID; each in or out as the result says, moved 2026-12-27; U3 empty
- **Supply:** the ACE's brick, in J8; not measured
- **Jumpers and switches:** nothing on PORT A or PORT B; the Serial Card's J3 and J4 as in the session before
- **Clock:** X1 the 2 MHz can, in a socket; the 1 MHz can for the last run
- **ROM:** BIOS 2.2.0, the same chip as in the session before
- **Program:** `fill.asm` with `fillmap.mjs`, from the first session of the day; `many.asm`; `ramwrites`
- **Result**, in order, two fills in each state unless it says more:
  - ARMSID out, 65C22 in: 767 and 767 bytes skipped, 3 blocks each
  - both out: 0 and 0; `ramwrites` 0 failures in 32 passes of 64, cut short by the next power-off
  - ARMSID out, 65C22 back in: 767 and 767, 3 blocks each
  - ARMSID in, 65C22 out: 256 and 255, 1 block each (the owner thinks the board may not have started properly)
  - the same chips, with the VCS's own Hitachi back in U4 and a power cycle: 0 and 0; then `many.asm`, which counts 40
    fills on the board itself, 4 failed, 1 block each (40 fills in 29.4 s, which is 2 MHz)
  - put back together, both chips in, the VCS's own Hitachi and the 1 MHz can: `many.asm`, 0 failed of 40 (58.8 s)
- **Log:** [`logs/2026-12-27-vcsboard-chips-out/`](logs/2026-12-27-vcsboard-chips-out/)
- **Conclusion:** at 2 MHz the fault follows the chips on the bus. With neither the ARMSID nor the 65C22 it is clean; with the ARMSID alone it is intermittent: 2 failing fills of 2 with the ACE's RAM, a start the owner doubts, and 4 of 42 with the first Hitachi after a power cycle; with the 65C22 alone every fill fails, 4 of 4, 3 blocks each; with both every fill failed too, 9 of 9, 4 to 6 blocks (the two sessions before). The 65C22 was taken out and put back with the ARMSID out: fail, clean, fail. So it isn't one bad chip. Tracked in issue #7.

## 2026-12-27 · The first VCS Board at 2 MHz, with the ACE's RAM
<!-- bench session: logs/2026-12-27-vcsboard-ram-swap/ -->

- **Machine:** VCS: the VCS Board Rev 1.0, the first one built; the Serial Card Rev 1.0 (AC6502-COB), in the cartridge slot, J9, for the serial runs
- **Parts:** U4 the ACE's RAM, the Hitachi HM62256LP-70 marked JAPAN 0432 03225993 as the ACE's log has it, in place of the Hitachi of the session before; U3 empty; the rest as in that session
- **Supply:** the ACE's brick, in J8; not measured
- **Jumpers and switches:** nothing on PORT A or PORT B; the Serial Card's J3 and J4 as in the session before
- **Clock:** X1 the 2 MHz can, in a socket
- **ROM:** BIOS 2.2.0, the same chip as in the session before
- **Program:** `ramwrites`; `fill.asm` with `fillmap.mjs`, from the session before
- **Result**, run by run in order:
  - `ramwrites` ×1: 57,860 failures (2mhz-ace-hitachi-run1)
  - `fill.asm` ×2: blocks of 255 or 256 bytes skipped, 1,280 and 1,534 bytes in all (`fillmap-2mhz.txt`)
- **Log:** [`logs/2026-12-27-vcsboard-ram-swap/`](logs/2026-12-27-vcsboard-ram-swap/)
- **Conclusion:** the RAM chip isn't the cause: with the ACE's Hitachi in U4 the fill skips blocks in the same pages, and `ramwrites` fails. This run also failed its code sum 5 times and printed its banner twice more partway through, which the first chip's run didn't. The GPIO Helper isn't the cause either: it was unplugged. Tracked in issue #7.

## 2026-12-27 · The first VCS Board, at 1 MHz and 2 MHz
<!-- bench session: logs/2026-12-27-vcsboard/ -->

- **Machine:** VCS: the VCS Board Rev 1.0, the first one built; the Serial Card Rev 1.0 (AC6502-COB), in the cartridge slot, J9, for the serial runs; the GPIO Helper Rev 1.0 (AC6502-COB), on PORT B, J2, then on PORT A, J1, from the 2 MHz runs on
- **Parts:** U4 the RAM, a Hitachi HM62256LP-70; U5 the ACE's AT28C256; U3 empty for the serial runs, because the ACE's PICO9918 PRO stack, borrowed for this session, is too tall to sit beside the Serial Card
- **Supply:** the ACE's brick, in J8; not measured
- **Jumpers and switches:** JP1 not checked this session; the Serial Card's J3 and J4 as the setup step asked, at $9000 and on ground
- **Clock:** X1 a 1 MHz can, then a 2 MHz can, then 1 MHz again, in a socket
- **ROM:** BIOS 2.2.0, read back over serial from $A000 to $FFFF: 0 bytes differ from the release
- **Program:** `ramwrites`, `romreads`; in the log folder, `viairq.asm` (the 65C22's interrupt), `joy3.mjs` with
  `probe.bas` (the port, and false keys) and `fill.asm` with `fillmap.mjs` (which bytes of a fill don't land); by hand
- **Result**, run by run in order:
  - Before the serial runs, with the PICO9918 PRO in U3 (owner): BASIC at the first power-on, with the 65C22, the SID
    and the video chip found; Wizards Lab from its cartridge, with picture, sound and a GPIO Helper on PORT B; both RCA
    jacks. The top fits, and the VGA adapter seats in its holder.
  - With the Serial Card in: `PEEK(781)` 112, the serial port, the 65C22 and the SID.
  - `ramwrites` ×2: 0 failures (1mhz-run1), 47,482 failures (2mhz-run1)
  - `romreads` ×2: 0 failures (1mhz-run1), 0 failures (2mhz-run1)
  - `viairq` at 1 MHz: 0 interrupts with the timer's interrupt off, 100 with it on, as in the emulator.
  - PORT A at 2 MHz: all eight of the GPIO Helper's buttons read, one line each. The reset button restarts it.
  - False keys: five calls of `JOY(2)` put 144 bytes of `$FF` in the input buffer at 2 MHz, and 126, 87 and 139 at 1 MHz;
    0 with the CA1 and CB1 interrupts off. This silenced the serial console twice before it was understood.
  - `fill.asm` at 2 MHz: blocks of 255 or 256 bytes skipped, 7 fills of 7, two of them with interrupts off
    (`fillmap-2mhz.txt`). At 1 MHz: clean, 2 of 2.
- **Log:** [`logs/2026-12-27-vcsboard/`](logs/2026-12-27-vcsboard/)
- **Conclusion:** at 1 MHz the first VCS Board passes everything run on it, and is recorded as Tested. At 2 MHz `romreads` is clean but `ramwrites` fails, and a plain fill skips the same blocks of RAM in 7 fills of 7, with interrupts on or off(issue #7; traced later the same day to the 2 MHz can). `JOY()` adds false keys when no keyboard encoder is fitted, at both speeds (AC6502-BIOS issue #6); masking the key interrupts round it stops them.

## 2026-12-16 · The three-board VCS at 1 MHz and 2 MHz, the Alliance and the Hitachi
<!-- bench session: logs/2026-12-16-threeboard/ -->

- **Machine:** VCS: the Main Board Rev 1.0, the VCS's own, not the one in the KIM on 2026-12-15; the Input Board Rev 1.0; the Output Board Rev 1.0, pico9918 v1.3.0, VGA monitor; JP1 cut; the Output Board the DEV's bench sessions used (owner, 2026-12-16); the Serial Card Rev 1.0 (AC6502-COB), in the Main Board's J9 (CART)
- **Parts:** The Main Board's RAM: an Alliance AS6C62256 (date code not readable in place), then the Hitachi HM62256LP-70 used in the KIM on 2026-12-15, then the Alliance again, moved 2026-12-16
- **Supply:** USB-C; not measured
- **Jumpers and switches:** the recommended defaults on all three boards
- **Clock:** 1 MHz can, then a 2 MHz can, then 1 MHz again
- **ROM:** BIOS 1.8
- **Program:** `romreads`, `ramwrites`; `readback.mjs` (in the log folder) to read a program back over XMODEM
- **Result**, run by run in order (the setup behind each label in `NOTES.md`; at 2 MHz with the Alliance and both
  boards the VCS didn't reach BASIC, 2 boots, so nothing was run):
  - `romreads` ×12: 153 failures (1mhz-alliance-run1), 127 failures (1mhz-alliance-run2), 0 failures (2mhz-hitachi-mainonly-run1), 0 failures (2mhz-hitachi-mainonly-run2), error: nothing from the machine for 3 minutes (2mhz-hitachi-inputonly-run1), error: nothing from the machine for 3 minutes (2mhz-hitachi-inputonly-run2), 0 failures (2mhz-hitachi-outputonly-run1), 0 failures (2mhz-hitachi-outputonly-run2), 0 failures (1mhz-hitachi-run1), 0 failures (1mhz-hitachi-run2), 43 failures (1mhz-alliance-again-run1), 39 failures (1mhz-alliance-again-run2)
  - `ramwrites` ×10: 0 failures (1mhz-alliance-run1), 0 failures (1mhz-alliance-run2), 0 failures (2mhz-hitachi-mainonly-run1), 0 failures (2mhz-hitachi-mainonly-run2), 45,198 failures (2mhz-hitachi-outputonly-run1), 45,075 failures (2mhz-hitachi-outputonly-run2), 0 failures (2mhz-hitachi-ribbononly-run1), 0 failures (2mhz-hitachi-ribbononly-run2), 0 failures (1mhz-hitachi-run1), 0 failures (1mhz-hitachi-run2)
- **Log:** [`logs/2026-12-16-threeboard/`](logs/2026-12-16-threeboard/), with the notes made at the bench in `NOTES.md`
- **Conclusion:** at 1 MHz with both boards, the Alliance missed on the pointer `$F2` and `$F3` (D1 read as 0), 153 and 127 times; the Hitachi read clean; the Alliance back in missed 43 and 39 times, on `$F3`, closing the A/B/A. `ramwrites` was clean with both. At 2 MHz the VCS breaks with a board on the ribbon: with both boards it doesn't reach BASIC (the Alliance) or crashes at boot (the Hitachi), and with either board alone a program breaks or changes its own code. It runs clean with the ribbon off J10 or bare. The same pattern as today's KIM of 2026-12-15, on a second Main Board; the paper work is in [2MHZ.md](2MHZ.md), tracked in issue #4 (the likely cause, from the KIM on 2027-01-01, is the bad 2 MHz can). Left: the Alliance in U2, the 1 MHz can, both boards on the ribbon, the Serial Card in J9.

## 2026-12-16 · Wizards Lab's stalls: the pico9918 from v1.0.2 to v1.3.0

- **Machine:** the three-board VCS (Main, Input and Output Boards), BIOS 1.8, 1 MHz, the Wizards Lab cartridge. For
  the firmware steps, the Input Board's ATmega1284 (the IB Controller) out of its socket in the TL866II+, and the
  Output Board's pico9918 (v1.3 board) on USB in its bootloader.
- **Symptom:** in Wizards Lab, a piece held down with the stick sometimes paused as it fell, where the emulator moves
  it smoothly every time. Left, right and rotate stalled the same way. A piece falling on its own at level 1 showed
  no pause in a couple of games, but at that speed one lost frame can't be seen.
- **Program and results, in order:**
  - The ATmega: read three times, all matching the image built from today's source (hex `383f6179…`, flash image
    `e17ecace…`), fuses `ff/ff/ff`. Each code commit since May was rebuilt with the pinned versions; the older build
    read on 2026-11-23 (`813ba0b4…`) is 8d412d8 (2026-07-31, the ports released for the joysticks), byte for byte.
    That build (hex `25e0a1bd…`) was written and verified, three reads matched `813ba0b4…`, and the owner played
    with it: the stalls were the same. The current firmware was written back: verified, three reads matched
    `e17ecace…`, fuses `ff/ff/ff` (the fuses are the same in both builds and were never rewritten).
  - The stick: an Atari stick on the Keyboard Helper's port and a GPIO Helper wired to the Input Board stalled the
    same way.
  - The emulator, headless (BIOS 1.x, TMS9918A, 1 MHz, the released cartridge): the game finishes a frame's work in
    about 1,000 of the frame's 16,667 cycles and spends the rest reading the status register for the frame flag,
    every 9 cycles. Its few frames over budget fall at a lock or a cascade, and they are the same cycles on the
    hardware.
  - The pico9918 showed v1.0.2 on its splash. In v1.0.2, in TMS9918A mode, every status read clears the frame flag,
    even when the value the CPU read was taken before the flag was set; that frame is lost, and the game waits a
    whole frame more. v1.0.3 clears only the flags the CPU read (visrealm/pico9918 57da27e). The emulator's flag is
    set between instructions, so no read can lose it. The pico9918 was updated to v1.3.0
    (`pico9918-v1-3-0.uf2` from the release, SHA-256 `5763f25e…`), and its splash shows v1.3.0.
  - On v1.3.0 the owner played again: no stalls.
- **Log:** none; the chip reads are binary and stay on the bench machine.
- **Conclusion:** the stalls were frames the pico9918's firmware v1.0.2 lost, not the IB Controller or the sticks.
  The VCS runs pico9918 v1.3.0, and the ATmega holds the current firmware.

## 2026-11-23 · The EEPROM to BIOS 1.8, and the Input Board's firmware

- **Machine:** no machine: the VCS's AT28C256 and the Input Board's ATmega1284 (the IB Controller), each out of its
  socket, in the TL866II+.
- **Program:** `minipro`: each written and verified; the EEPROM read back to its image twice, the ATmega three times.
- **Result:** the EEPROM BIOS 1.6 → 1.8, SHA-256 `0343d53e…`. The ATmega (chip ID `1E9706`, fuses `ff/ff/ff`) from an
  older build (read as `813ba0b4…`) to the keyboard controller's firmware with the joystick-port fixes (hex
  `383f6179…`, flash image `e17ecace…`). Every read-back matched.
- **Log:** none; the reads are binary and stay on the bench machine.
- **Conclusion:** the VCS runs BIOS 1.8. The new firmware hasn't been tried on a VCS yet: typing, a key with a stick
  held, and the PS/2 keyboard.

## 2026-11-10 · The 1 MB Flash Cart on the Flash Helper, after a reflow

- **Machine:** the Flash Helper Rev 1.0, an Arduino Mega running FH Programmer 1.0.1, the 1 MB cart in its slot.
- **Boards:** the Flash Helper Rev 1.0 and the Flash Cart Rev 1.0, 1 MB build.
- **Parts:** the cart after the owner's second reflow of U5–U7 and the flash chips, and another clean.
- **Program:** `6502-flash verify` against `CartReads-1M.crt`, six times: two hands off, four with the cart tapped.
- **Result:** every verify that finished matched byte for byte. Two stopped with `READ_PAGE: no reply`, about 43 and
  50 s into a 50 s read, one hands off and one tapped; the cause isn't known.
- **Log:** [`logs/2026-11-10-helper/`](logs/2026-11-10-helper/)
- **Conclusion:** the cart holds its image while tapped. In the ACE straight after, it still misread (6502-ACE's log).

## 2026-11-09 · The Flash Cart and the Flash Helper, brought up

- **Machine:** the Flash Helper Rev 1.0 on an Arduino Mega, FH Programmer 1.0.1 (the build that drives `RESB`
  open-drain), and for the diagnosis a build with raw bus commands added (`tools/flash-cart-bringup/fhdiag/`).
- **Boards:** the Flash Helper Rev 1.0; the Flash Cart Rev 1.0 in both builds, 512 KB (U1 only) and 1 MB (U1 and U2),
  both assembled by hand.
- **Parts:** SST39SF040-70-4C-TU flash chips.
- **Supply:** the Mega's USB: VCC read 5.21 V against the Mega's bandgap, steady through the session.
- **Program:** `6502-flash id`, `program --verify` and `verify`, then the diagnostic scripts in
  `tools/flash-cart-bringup/scripts/`.
- **Result:**
  - The 512 KB cart: `U1 $BF $B7 SST39SF040`. A U1 pin 30–31 bridge (CE1B to A10) blanked every page with A10 high,
    and a write-path fault blocked every command until U1 and U5 were reflowed. Then `BankedDemo-512K.crt` (crc32
    `06ceaff4`) programmed and the whole 512 KB read back identical, in 31 s. 24 sessions in a row passed `id` after
    the rework, and 64 of 64 IDs over 8 sessions after a second, thorough cleaning.
  - The 1 MB cart: FA13 was floating, which broke every command (the unlock needs FA13 low at `$5555` and high at
    `$2AAA`) and made whole sessions good or bad; reflowing U3 and U6 fixed it. Commands then still worked in only 1
    session in 8, until a last reflow and clean around U1 and U2's pins 6–8. After that: 128 of 128 IDs over 8
    sessions, `BankedDemo-1M.crt` (crc32 `b6ec6677`) programmed and verified, and U2 proven with a test image (an
    address pattern over all 512 KB of U2, crc32 `01d1499b`): 2,147 pages programmed and the whole 1 MB read back
    identical.
  - Five times, the Mega came up with no serial port after a cart was seated, until it was replugged; each time it was
    behind a USB hub, and never once it was plugged straight into the computer.
- **Log:** none kept but the results above; the tools are in [`tools/flash-cart-bringup/`](tools/flash-cart-bringup/)
- **Conclusion:** every fault was a joint, not the design: both builds and the Helper work, and were recorded as
  Tested. One passing `id` isn't enough on a hand-built cart: run it in several sessions.

## Sessions on other machines

Sessions logged in another machine's repository that used a board from this one, newest first.

- **2027-01-01 · Main Board Rev 1.0:** used on the KIM for "The four-board KIM at 2 MHz with the Alliance and the good can". See AC6502-KIM [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2027-01-01--the-four-board-kim-at-2-mhz-with-the-alliance-and-the-good-can). <!-- pointer: AC6502-KIM logs/2027-01-01-fourboard-alliance-2mhz/ -->
- **2027-01-01 · Main Board Rev 1.0:** used on the KIM for "The four-board KIM at 2 MHz with the good can". See AC6502-KIM [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2027-01-01--the-four-board-kim-at-2-mhz-with-the-good-can). <!-- pointer: AC6502-KIM logs/2027-01-01-fourboard-good-can/ -->
- **2026-12-15 · Main Board Rev 1.0:** used on the KIM for "Today's KIM on BIOS 1.8, and at 2 MHz with the Hitachi". See AC6502-KIM [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-12-15--todays-kim-on-bios-18-and-at-2-mhz-with-the-hitachi). <!-- pointer: AC6502-KIM logs/2026-12-15-fourboard/ -->
- **2026-12-08 · Output Board Rev 1.0:** used on the DEV for "DB Controller sitting 3, cut down: the bench test on the release build". See 6502-DEV [`Bench/LOG.md`](https://github.com/AC6502/AC6502-DEV/blob/main/Bench/LOG.md#2026-12-08--db-controller-sitting-3-cut-down-the-bench-test-on-the-release-build). <!-- pointer: 6502-DEV logs/2026-12-08-dbc-sitting3/ -->
- **2026-12-08 · Output Board Rev 1.0:** used on the DEV for "DB Controller sitting 1, taken up again: the Teensy, then the bus with real cards". See 6502-DEV [`Bench/LOG.md`](https://github.com/AC6502/AC6502-DEV/blob/main/Bench/LOG.md#2026-12-08--db-controller-sitting-1-taken-up-again-the-teensy-then-the-bus-with-real-cards). <!-- pointer: 6502-DEV logs/2026-12-08-dbc-sitting1/ -->
- **2026-12-07 · Output Board Rev 1.0:** used on the DEV for "DB Controller sitting 1: the Teensy, then the bus with real cards". See 6502-DEV [`Bench/LOG.md`](https://github.com/AC6502/AC6502-DEV/blob/main/Bench/LOG.md#2026-12-07--db-controller-sitting-1-the-teensy-then-the-bus-with-real-cards). <!-- pointer: 6502-DEV logs/2026-12-07-dbc-sitting1/ -->
- **2026-11-26 to 27 · Flash Cart Rev 1.0, 1 MB build:** in the ACE's J17 for the build-up's VCC sweep, after the
  Flash Helper Rev 1.0 verified it. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-26-to-27--the-build-up-the-vcc-sweep-on-0cfr).
- **2026-11-26 · Flash Cart Rev 1.0, 1 MB build:** in the ACE's J17 for the build-up's third sitting, after the Flash
  Helper Rev 1.0 verified it. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-26--the-build-up-third-sitting-the-base-alone-again-then-0cfr).
- **2026-11-25 to 26 · Flash Cart Rev 1.0, 1 MB and 512 KB builds:** in the ACE's J17 for the build-up's second
  sitting, each verified on the Flash Helper Rev 1.0, the 512 KB reprogrammed with `CartReads-512K.crt` first. See
  6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-25-to-26--the-build-up-second-sitting-down-to-the-base).
- **2026-11-24 · Flash Cart Rev 1.0, 1 MB build:** in the ACE's J17 for the build-up's first sitting. Read on the
  Flash Helper Rev 1.0, it had one byte rewritten; it was reprogrammed and verified there. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-24--the-build-up-first-sitting-the-positive-control-and-the-rams-aba).
- **2026-11-23 · Flash Cart Rev 1.0, 1 MB build:** in the COB, as built, for the read fault and the supply. See
  6502-COB [`Bench/LOG.md`](https://github.com/AC6502/AC6502-COB/blob/main/Bench/LOG.md#2026-11-23--the-read-fault-as-built-at-1-mhz-and-the-supply).
- **2026-11-23 · Flash Cart Rev 1.0, 1 MB build:** in the ACE's J17 for the one-wire fix at 2 MHz, the supply
  voltage and the banked RAM. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-23--the-one-wire-fix-at-2-mhz-the-supply-voltage-and-the-banked-ram).
- **2026-11-22 · Flash Cart Rev 1.0, 1 MB build, and Flash Helper Rev 1.0:** the cart verified on the Helper, then
  in the ACE's J17 for the three-hour soak. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-22--the-one-wire-fix-soaked-for-three-hours-at-1-mhz).
- **2026-11-22 · ROM Cart Rev 1.0a, Flash Cart Rev 1.0, 512 KB build:** in the ACE, with Wizards Lab and BankedDemo,
  for the joysticks and the keyboard encoder's ports. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-22--the-joysticks-and-the-keyboard-encoders-ports).
- **2026-11-21 · Flash Cart Rev 1.0, 1 MB build, and Flash Helper Rev 1.0:** the cart verified on the Helper, then in
  the ACE's J17: cleared of its misreads, which need the ACE's Alliance RAM. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-21--the-1-mb-carts-reads-the-cf-card-the-ram-and-the-cart).
- **2026-11-21 · Flash Cart Rev 1.0, 512 KB build:** in the ACE, with BankedDemo, for its input. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-21--bankeddemos-input).
- **2026-11-15 · Main Board Rev 1.0:** in today's KIM, with the COB's Clock Card. See 6502-KIM
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-11-15--the-clock-card-rev-10).
- **2026-11-11 · Flash Cart Rev 1.0, 1 MB and 512 KB builds:** in the ACE's J17 at 1 MHz with the 74HCT00, and the
  1 MB cart again after an ultrasonic clean. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-11--the-flash-carts-at-1-mhz-with-the-74hct00-the-other-writes-and-an-r65c51p2).
- **2026-11-11 · Main Board Rev 1.0:** in today's KIM for BIOS 1.7 and the KC Monitor v1.1. See 6502-KIM
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-11-11--bios-17-and-the-kc-monitor-v11).
- **2026-11-10 · Main Board Rev 1.0:** in today's KIM at 2 MHz. See 6502-KIM
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-11-10--the-read-fault-at-2-mhz).
- **2026-11-10 · Main Board Rev 1.0, Flash Cart Rev 1.0, 1 MB build:** the cart in today's KIM: 0 in every condition.
  See 6502-KIM [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-11-10--the-1-mb-flash-cart-in-the-kim).
- **2026-11-10 · Flash Cart Rev 1.0, 1 MB and 512 KB builds:** in the ACE's J17 from power-on, cooled, tapped and
  reflowed. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-10--the-1-mb-carts-reads-the-bisections-first-state-a-cold-cart-and-the-tap-test).
- **2026-11-09 · Flash Cart Rev 1.0, 1 MB and 512 KB builds:** in the ACE's J17 for the read tests, steps 1 to 6. See
  6502-ACE [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-09--the-1-mb-carts-reads-steps-1-to-6).
- **2026-11-09 · Flash Cart Rev 1.0, 512 KB and 1 MB builds:** their first runs on a machine, the ACE: BankedDemo, the
  bank test and a save. See 6502-ACE
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md#2026-11-09--the-flash-cart-on-the-ace-bankeddemo-the-bank-test-and-a-save).
- **2026-11-03 · Main Board Rev 1.0:** in today's KIM for its baseline against KIMULATOR 1.3.0. See 6502-KIM
  [`Bench/LOG.md`](https://github.com/AC6502/AC6502-KIM/blob/main/Bench/LOG.md#2026-11-03--a-baseline-against-kimulator-130).
