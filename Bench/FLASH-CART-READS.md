# The 1 MB Flash Cart's misreads in the ACE

From its first night on the ACE, the hand-built 1 MB Flash Cart now and then read back the wrong byte, while the 512 KB
cart in the same slot didn't. Was it the cart's build, the 1 MB design, or the ACE? This file says what the sessions of
2026-11-09 to 2026-11-21 found. The sessions are in AC6502-ACE's
[`Bench/LOG.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/LOG.md), the KIM's in AC6502-KIM's, and the
Flash Helper's in [LOG.md](LOG.md).

**The answer (2026-11-21): the cart is cleared.** Its misreads needed an Alliance AS6C62256 RAM in the ACE's U7: with
a Hitachi HM62256LP-70 there, the full ACE read the 1 MB cart cleanly, A/B/A. The cart also read cleanly in the KIM and
byte for byte on the Flash Helper. The fault is the ACE's, and its record is AC6502-ACE's
[`Bench/ALLIANCE-RAM.md`](https://github.com/AC6502/AC6502-ACE/blob/main/Bench/ALLIANCE-RAM.md). A factory-built 1 MB
cart isn't needed to tell build from design.

## What the misreads were (2026-11-09)

The cart was run with a loader image whose bytes say where they came from (`CartReads-1M.crt`, built by
forge's `bench/build.mjs`):

- **Every bad read came from the wrong address, with A13 set** (and now and then A12): a read meant for `$CFxx` got
  the byte at `$EFxx` or `$FFxx`, and one meant for `$D7xx` got `$F7xx`. Bits only ever went from 0 to 1.
- **Only `lda (zp),y` failed,** and only with the pointer at a few places in zero page; `abs,y` reads of the same
  bytes never did. The CPU was latching the pointer's high byte, read from RAM the cycle before, with D5 set: `$CF`
  as `$EF`. That pointed away from the cart and towards the ACE's RAM, a week before it was proven.
- **The CF card's select moved the failures** from `$CF` to `$D7` and back: on the ACE, a change to the bus's load
  moved them.

## What was tried on the cart

| When | What | Result |
|---|---|---|
| 2026-11-09 | The 512 KB cart, with the same U1 data, in the same ACE | 0 in every run |
| 2026-11-09 | The 1 MB cart's fingers cleaned with IPA, reseated | still failing |
| 2026-11-10 | The 1 MB cart in today's KIM, at 1 MHz | 0 in every condition |
| 2026-11-10 | Cooled outdoors and put in cold | 1,019 in the first run, then 0 in seven |
| 2026-11-10 | Tapped round U5–U7 and A13; the 512 KB cart tapped the same way | 559 then 542 hands off; the 512 KB cart 0 |
| 2026-11-10 | The owner reflowed U5–U7 and the flash chips; verified on the Helper while tapped | every finished verify matched; in the ACE, 2,247 |
| 2026-11-11 | With the 74HCT00 in the ACE's U14, which cured the ACE's no-cart fault at 2 MHz | 1,134 rising to 2,298 a run: no change |
| 2026-11-11 | An ultrasonic clean (flux remover, then IPA in a jar in the bath) | 1,016 rising to 2,505: no change, so not flux |
| 2026-11-21 | The Hitachi in the ACE's U7 | 0, 0; the Alliance back, 668 |

The tap test looked at first like a bad joint on the cart. It wasn't established: later sessions found the ACE's
failure rate swings tenfold with power cycles and refitting alone.

## For builders

Every fault the two hand-built carts had at bring-up was a joint, not the design (2026-11-09, [LOG.md](LOG.md)):

- **A marginal joint on a floating input can pass for a whole session and then fail.** The 1 MB cart's FA13 floated
  and made whole sessions good or bad. Run `6502-flash id` in several sessions, not once: each run is a fresh session.
- **A blank chip reads `$FF` whatever its address and `WE#` pins do,** so a clean read sweep proves only the control
  pins: `id` is the first test of the write path.
- **Clean thoroughly round the TSOPs.** The owner credits the cleaning more than the reflows: the microscope showed a
  film of flux round U1's and U2's bottom rows, and no bridges.

The Flash Cart is hard to assemble by hand, and JLCPCB assembly is the way the parts list recommends.
