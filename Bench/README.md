# Bench

The VCS's bench record: every bench session on the VCS, and on this repository's boards tested on their own (a
Flash Cart on the Flash Helper), what it ran on, what it found, and where its logs and tools are.

- **[LOG.md](LOG.md):** the running log, newest first, one entry per session, and a pointer to each session on
  another machine that used a board from this repository: the Flash Carts, the ROM Cart, and the Main Board in
  today's KIM.
- **[FLASH-CART-READS.md](FLASH-CART-READS.md):** what the sessions of 2026-11-09 to 2026-11-21 found about the 1 MB
  Flash Cart's misreads in the ACE, and what the bring-up taught about building a cart.
- **[2MHZ.md](2MHZ.md):** why the three-board VCS failed at 2 MHz with a board on the J10 ribbon, worked through on
  paper on 2026-12-16. The likely cause is a bad oscillator can, as the four-board KIM showed on 2027-01-01.
- **`logs/<date>-<label>/`:** each session's raw logs, as the tools wrote them.
- **`tools/`:** the tools those sessions used, as source.

## What a log entry holds

The date; the machine or rig and its boards, with their revisions; the parts that matter (chip, maker, date code or
lot); the jumpers and switches; the clock; the ROM; the program; the result; the log folder; and a one-line
conclusion. A session is logged in the repository of the machine it ran on, so a cart run in the ACE has its session
in AC6502-ACE and a pointer here.

The bench tools in forge's `bench/` write this log themselves: each run needs a session and its setup, saves its raw
text and summary in the session's `logs/<date>-<label>/`, rewrites the session's entry at the top of `LOG.md`, and
adds the pointers ([forge's `bench/README.md`](https://github.com/AC6502/AC6502-FORGE/blob/main/bench/README.md)). `6502-flash`, the Flash Helper's host tool,
writes no log of its own: add its session's entry by hand, in the same form.

## The folders

| Folder | What it holds |
|---|---|
| `logs/2026-11-10-helper/` | The 1 MB cart verified on the Flash Helper while tapped, after the reflow |
| `tools/flash-cart-bringup/scripts/` | The bring-up's host scripts. They import `session.js` from the current directory, so run them from `Firmware/FH Programmer/host/src`; most need the diagnostic firmware, and their first lines say which. Some name the serial port directly: check it first |
| `tools/flash-cart-bringup/fhdiag/` | The FH Programmer with three diagnostic commands added to `src/protocol.cpp`: `$40` runs a list of raw bus operations (write, read, a `RESB` pulse, a delay, a held write, a held read), and `$41` measures the Mega's supply against its 1.1 V bandgap. Build and upload it with `pio run -t upload` from that folder, and put the normal firmware back afterwards from `Firmware/FH Programmer` |
| `tools/flash-cart-bringup/banktest/` | The bank test and the read tests the Flash Cart first ran on the ACE (`BankTest`, `ReadTwice`, `ReadModes`), with their image maker and readers; their README has the build. Their serial captures are in AC6502-ACE's `Bench/logs/2026-11-09-flash-cart/` |
| `tools/2mhz/` | The scripts behind [2MHZ.md](2MHZ.md): a netlist reader, a track-length adder for the board files, and a simulation of `ramwrites` with one byte of its code changed. [Its README](tools/2mhz/README.md) says how to run them |
| `writeups/` | The bring-up's working notes, copied unchanged on 2026-11-29 so none of their reasoning is lost; [its README](writeups/README.md) says how to read them |

Only plain text goes in git. The cart images and the EEPROM and ATmega reads are kept off the repository, on the
owner's Mac.
