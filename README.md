AC6502-VCS
========

![6502-VCS.png](./Images/6502-VCS.png)

*A render of the VCS Board Rev 1.0, the single-board VCS, with two GPIO Helpers as joysticks and a ROM Cart. Photos of real builds are under [Photos](#photos).*

An **AC6502** retro-style 8-bit computer based on the **65C02** microprocessor.

> 📖 **Guide:** [AC6502 Documentation](https://acwright.github.io/6502-DOCS/) — the user's and programmer's guide for the whole family.
> See [VCS's page in the family appendix](https://acwright.github.io/6502-DOCS/family/vcs).

---

**Building one? Every part you need, with supplier numbers and known issues, is in [BOM.md](BOM.md).**

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Systems](#systems)
- [Software](#software)
- [Hardware](#hardware)
  - [VCS Board](#vcs-board)
  - [Main Board](#main-board)
  - [Input Board](#input-board)
  - [Output Board](#output-board)
  - [ROM Cart](#rom-cart)
  - [Flash Cart](#flash-cart)
  - [Flash Helper](#flash-helper)
- [Which revision to make](#which-revision-to-make)
- [Works with the stock BIOS](#works-with-the-stock-bios)
- [Firmware](#firmware)
  - [IB Controller](#ib-controller)
- [Photos](#photos)
- [CAD](#cad)
- [Production](#production)
- [Schematics](#schematics)
- [Shared lines](#shared-lines)
- [Extra pins: `EXP0`–`EXP3` and `HRDB`](#extra-pins-exp0exp3-and-hrdb)
- [Jumpers](#jumpers)
- [Off-board headers](#off-board-headers)
- [Docs](#docs)
- [Bench](#bench)
- [Libraries](#libraries)
- [Bill of Materials](#bill-of-materials)
- [License](#license)

---

## Overview

The AC6502 ecosystem is a family of open-source, 65C02-based computers sharing a common architecture, memory map, and [BIOS](https://github.com/AC6502/AC6502-BIOS). Each computer in the family is purpose-built for a different use case but runs the same software and firmware.

The **VCS** is a cartridge-based retro gaming console. It features a real 65C02 CPU, swappable ROM cartridges, VGA video output via [Pico9918](https://github.com/visrealm/pico9918), SID audio via ARMSID, and support for PS/2 keyboards, matrix keyboards, and Atari 2600-compatible joysticks.

## Architecture

All AC6502 computers share:

- **CPU**: 65C02 (or accurate emulation)
- **Memory**: 32KB RAM + 32KB ROM, with optional banked RAM expansion
- **Memory Map**: Standardized across the ecosystem — zero page, stack, I/O space ($8000–$9FFF), system ROM, and interrupt vectors at $FFFA–$FFFF
- **Bus**: 16-bit address bus, 8-bit bidirectional data bus, standard 65C02 control signals (RW, PHI2, RESET, IRQ, NMI, RDY, SYNC)
- **BIOS**: A common [BIOS](https://github.com/AC6502/AC6502-BIOS) provides the kernel, monitor, and BASIC interpreter across all systems

## Systems

| Project | Description |
|---------|-------------|
| [AC6502-ACE](https://github.com/AC6502/AC6502-ACE) | All-in-one Computer Experience — A single board computer |
| [AC6502-COB](https://github.com/AC6502/AC6502-COB) | Computer On a Backplane — Modular desktop computer with expandable card slots |
| [AC6502-DEV](https://github.com/AC6502/AC6502-DEV) | Development Environment Vehicle — Emulation-based dev system |
| [AC6502-KIM](https://github.com/AC6502/AC6502-KIM) | Keypad Input Monitor - KIM-1 inspired minimal computer |
| [AC6502-VCS](https://github.com/AC6502/AC6502-VCS) | Video Computer System — Cartridge-based retro gaming console (YOU ARE HERE) |

## Software

| Project | Description |
|---------|-------------|
| [AC6502-BIOS](https://github.com/AC6502/AC6502-BIOS) | The shared BIOS (kernel, monitor, BASIC) for all AC6502 computers |
| [6502-EMULATOR](https://github.com/acwright/6502-EMULATOR) | Emulator for the whole family — desktop app, browser build, and a command line for scripted runs |
| [AC6502-PRG](https://github.com/AC6502/AC6502-PRG) | Template project for writing assembly language programs |
| [AC6502-CRT](https://github.com/AC6502/AC6502-CRT) | Template project for writing assembly language cartridges |
| [AC6502-ASM](https://github.com/AC6502/AC6502-ASM) | Assembly language example programs and demos |
| [AC6502-BAS](https://github.com/AC6502/AC6502-BAS) | BASIC program listings |
| [AC6502-WOZMON](https://github.com/AC6502/AC6502-WOZMON) | Wozmon as a standalone ROM |
| [AC6502-NOP](https://github.com/AC6502/AC6502-NOP) | An all-NOP ROM, for probing a board during bring-up |
| [6502-DOCS](https://github.com/acwright/6502-DOCS) | The documentation site — the guide, the printable reference cards, branding and label artwork |
| [cffs](https://github.com/AC6502/AC6502-CFFS) | Builds CompactFlash disk images for the BIOS filesystem |
| [bastok](https://github.com/AC6502/AC6502-BASTOK) | Tokenizes BASIC listings into `.prg` images, and back |
| [bin2woz](https://github.com/acwright/bin2woz) | Converts a binary into a Wozmon serial upload |

## Hardware

This repository contains KiCad 7.0+ PCB designs for the boards that make up the VCS system. A VCS is built one of two ways:

- **The three-board build**, the Main Board, the Input Board and the Output Board joined by ribbon cable. It is the VCS as built and tested, and it has a keyboard controller.
- **The VCS Board**, the whole console on one through-hole board, without the keyboard controller. It's ordered and not yet built or tested.

Both play the same cartridges, the ROM Cart and the Flash Cart.

### VCS Board
`Hardware/VCS Board/`

The whole VCS on one 210 × 100 mm through-hole board: the Main Board, the Output Board and the Input Board's 65C22, without the Input Board's keyboard controller. Where the three boards and the ACE Board differ, it follows the ACE Board Rev 1.1. Provides:

- **CPU**: W65C02S at 1 MHz, from a 1 MHz DIP-14 can oscillator (X1)
- **RAM and ROM**: a 32KB Hitachi HM62256LP-70 (U4) and a 32KB AT28C256 (U5), which holds the BIOS
- **Cartridges**: a card edge slot (`CART`, J9) facing the front, and the 6502 bus on a 2×20 box header (`BUS`, J10)
- **Video**: a pico9918 (U3) in IO 8 (`$9C00`), under a notch for the ACE Board's printed VGA Adapter. `A1` reaches its `MODE1`, so a PICO9918 PRO running [6502-PICOVDP](https://github.com/AC6502/AC6502-PICOVDP) runs BIOS 2.x, set up as the AC6502-ACE README's [Video card](https://github.com/AC6502/AC6502-ACE#video-card) section says
- **Audio**: an ARMSID (U6) in IO 7 (`$9800`), on two RCA jacks that carry the same signal, and `PADDLES` (J3), the SID's two paddle inputs
- **GPIO**: a W65C22N (U2) in IO 6 (`$9400`), with `PORT A` (J1) and `PORT B` (J2) on box headers wired as the COB's GPIO Card's are
- **Power**: 5 V DC through a barrel jack (J8), center-positive only, straight to the power switch (SW1), so `VCC` gets the full 5 V. Nothing protects the board from a reversed supply
- **Reset**: a button (SW3) and a power-on reset

**Joysticks and keyboards.** The VCS's default joystick is the **GPIO Helper** from [AC6502-COB](https://github.com/AC6502/AC6502-COB), in its printed enclosure: its D-pad and its four buttons, `Y`, `X`, `B` and `A` from left to right, are wired to the bits `JOY()` reads, with their pull-ups. Join its J1 (PORT A) to a port header with a 12-way ribbon cable, one helper for each player, and leave its J2 empty: that side and its eight LEDs are for experimenting with the 65C22, and the BIOS doesn't use them. The COB's Joystick Helper takes a DB-9 stick instead, with its pull-ups. `JOY(1)` reads PORT B and `JOY(2)` reads PORT A. For a machine with a keyboard, as the ACE is, add the COB's Keyboard Encoder Helper, which takes both ports.

**No I/O switches or jumpers.** The video chip, the SID and the 65C22 are wired to the windows where the BIOS looks for them. The one jumper, JP1, ships as the board needs it; see [Jumpers](#jumpers).

**The support under the middle.** The board has a screw hole at each corner and none in the middle. It's drawn to rest there on one **nylon** standoff on the base plate, under the CPU. Don't use a metal one: tracks and vias run under its face, with only the solder mask between. Its plate, the `VCS Single-Board Plate`, has a hole for that standoff; [CAD](#cad) has the plate, the top panel and the printed parts.

### Main Board
`Hardware/Main Board/`

The core board containing the 65C02 CPU, 32KB SRAM, 32KB EEPROM, clock, and reset circuitry. Runs at 1 MHz and provides the bus connection for the Input and Output boards.

### Input Board
`Hardware/Input Board/`

Unified input board supporting a matrix keyboard, PS/2 keyboard, and Atari 2600-compatible joysticks. Uses a 65C22 VIA and an ATmega1284 microcontroller as the keyboard encoder controller.

The joysticks share the VIA ports with the keyboard encoder rather than having connectors of their own: they come in on the `J1` PORT B and `J2` PORT A box headers, with `JOY(1)` reading PORT B and `JOY(2)` reading PORT A. The default joystick is the COB's GPIO Helper, as on the VCS Board. See [Joystick Interface](./Firmware/IB%20Controller/README.md#joystick-interface) for the wiring options and the bitmask the BIOS returns.

### Output Board
`Hardware/Output Board/`

Combined VGA video output (via Raspberry Pi Pico running [Pico9918](https://github.com/visrealm/pico9918)) and SID audio output (via ARMSID). Provides TMS9918A-compatible graphics modes at 640×480 VGA and 3-voice SID synthesis.

### ROM Cart
`Hardware/ROM Cart/`

Swappable ROM cartridge for the VCS system. Rev 1.0 came in two versions, one for each ROM chip:

- **Rev 1.0a** — Uses the **28C256** 32KB EEPROM (electrically erasable, no UV eraser required).
- **Rev 1.0b** — Uses the **27C256** 32KB EPROM (UV-erasable).

**Rev 1.1** (drawn, not yet made) takes either chip. Two solder jumpers, JP1 and JP2, ship set for the 28C256
(`28C`); cut and re-bridge both to `27C` for a 27C256. It also has an option for tinkerers, not fitted:
J2, `ROM BANK`, picks the chip's upper 16K (`HI`, as made) or its lower 16K (`LO`), so one chip can hold two
programs. See *Jumpers* below and the build notes in `BOM.md`.

### Flash Cart
`Hardware/Flash Cart/`

Banked flash cartridge, and the successor to the fixed 16K ROM Cart. One all-SMD board covers 128KB to 1MB,
depending on which parts are populated, and the flash is programmed in circuit through the card edge, either by
the Flash Helper (an Arduino Mega 2560 shield with one connector on it) or by the 6502 itself.

- `$C000–$DFFF` is a switchable 8K window, selected by a write-only bank register at `$E000–$FFFF`.
- `$E000–$FFFF` is fixed to the last 8K of the primary flash, so the vectors and the bank-switching code can
  never be mapped out.
- Existing 16K cart images run unmodified.
- **Tested in the 512KB and 1MB builds** (2026-11-09): programmed through the Flash Helper, and run on an ACE,
  banking into both chips and saving across a power cycle. The 128KB and 256KB builds (SST39SF010A, SST39SF020A)
  use the same board but haven't been built yet.
- Its 0.5 mm TSOP parts make it the hardest board in the family to build by hand: having JLCPCB assemble it is the
  preferred way to get one. See the build notes in [BOM.md](BOM.md#build-notes).

See [DESIGN.md](./Hardware/Flash%20Cart/Rev%201.0/DESIGN.md) for the memory map, the logic, the programming
sequences and the build variants.

### Flash Helper
`Hardware/Flash Helper/`

The programmer for the Flash Cart: an Arduino Mega 2560 R3 shield with a cartridge slot on it, and
nothing else. It pretends to be the 65C02 on the far side of the card edge, so a cart is programmed
in circuit with no chip ever removed — which matters, because the flash is a soldered-down TSOP part.

- Two parts: the Arduino, and the same TE card edge connector the Main Board fits as J9.
- Thirty-seven of the forty card edge pins: `A0–A15`, `D0–D7`, `RWB`, `PHI2`, `RESB`, `IRQB`, `NMIB`,
  `VCC` and `GND`.
- `EXP0` and `EXP1` are deliberately **not** connected. Cartridges tie them to GND to disable the
  system ROM, so driving them would be a short.
- Host side is `6502-flash`, a Node CLI. See [DESIGN.md](./Hardware/Flash%20Cart/Rev%201.0/DESIGN.md).

**As a card tester.** Every card in the AC6502 family — the [COB](https://github.com/AC6502/AC6502-COB)
cards, the [KIM](https://github.com/AC6502/AC6502-KIM) Keypad Card and both VCS carts — carries the same
`6502 Card Edge` fingers and drops into this socket. `IRQB` and `NMIB` are wired for that reason rather
than for programming: the GPIO, LCD, Serial and Serial Card Pro cards all assert `IRQB`, and a tester
that could not see it would miss most of what they do. That firmware is a separate build and does not
exist yet.

<!-- Which revision to make: generated by Tools/revision-audit/register.py from Tools/data/orders.json. Edit that file, not this section. -->
## Which revision to make

**Make the newest revision of a board, and check its label first.** The table below gives each board's newest revision. A newer revision fixes what was found on the older ones. Every revision, old and new, is in [REVISIONS.md](REVISIONS.md), with what changed in each.

Each revision carries one of three labels:

- **Tested:** This revision was built and tested.
- **Proven design:** Not built at this revision, but its circuit is proven. Either it is a tested revision's circuit, or each change copies a circuit built and tested on another board or on the bench, or is a textbook circuit that leaves everything the tested revision does as it was. Any other change is silkscreen text, part values, mounting holes, outline clean-up, parts moved a fraction of a millimetre onto their grid, capacitor pitch, socket outlines, a footprint swap with the same holes, a solder jumper's default, the solder mask or paste at a card edge, or tracks rerouted or pours refilled with DRC and the netlist check passing. A builder can treat it as tested.
- **Untested:** The circuit, the power path or the layout changed in a way that only a built board proves, or the board has never been built at all.

[BOM.md](BOM.md) has the parts for every revision, and its known issues.

| Board | Newest revision | Label | Why |
|---|---|---|---|
| Flash Cart | 1.1 | **Proven design** | The bare card edge and the shell's holes at their nominal places. |
| Flash Helper | 1.1 | **Proven design** | J1's reference resized and the logo moved; silkscreen only. |
| Input Board | 1.1 | **Proven design** | Silkscreen text, and 10k pull-ups on the PS/2 lines, a textbook circuit not yet tried on these lines. |
| Main Board | 1.1 | **Proven design** | 10k pull-ups, small part moves and tracks rerouted. The jumpers are gone, and `HRDB` is wired as it is on the tested Rev 1.0 with them fitted. |
| Output Board | 1.1 | **Proven design** | `A1` wired to the pico9918's `MODE1`, so the VCS can run BIOS 2.x, as the tested ACE is wired; a second RCA jack beside J2, on the same signal, as on the ACE; ordinary sockets in place of ZIF, on the ACE's footprints; silkscreen text, the `VDD` header removed, JP1 ships open, and JP2 and JP3 removed and wired as Rev 1.0 ships them. |
| ROM Cart | 1.1 | **Proven design** | Either ROM chip through two solder jumpers, each setting a tested board's wiring; a ROM bank option, not fitted, whose pull-up reads the half Rev 1.0 reads; capacitor pitch; the bare card edge and the shell's holes at their nominal places. |
| VCS Board | 1.0 | **Untested** | A new board: the Main Board, the Output Board and the Input Board's 65C22 joined on one through-hole board, without the keyboard controller. Its circuits are the ACE Board 1.1's, with the KIM Board 1.1's reset circuit and 1 MHz can. Not yet made. |
<!-- End of which revision to make -->

<!-- Stock BIOS: generated by Tools/bios/gen.py from Tools/data/bios.json. Edit that file, not this section. -->
## Works with the stock BIOS

Whether each board works with the stock BIOS, and what it takes if not. The stock BIOS for the VCS is **BIOS 1.x**, from the `v1.x` branch of [AC6502-BIOS](https://github.com/AC6502/AC6502-BIOS). The ACE runs BIOS 2.x, for a 6502-PICOVDP. A VCS can also run BIOS 2.x with an Output Board 1.1, or an Output Board 1.0 with the optional wire in its build note, carrying a PICO9918 PRO running 6502-PICOVDP, set up as the [ACE's video card](https://github.com/AC6502/AC6502-ACE#video-card) is. Today's VCSs, built with an Output Board 1.0, stay on BIOS 1.x. The BIOS looks for each card in its own 1 KB window at boot, and uses only what it finds.

- **Compatible:** the BIOS finds the board and uses it, built from its parts list with the jumpers the [Jumpers](#jumpers) table gives. A card counts only on the window the BIOS expects; on another window it's the builder's experiment.
- **After a step:** it works once the builder does what the entry names, beyond the parts list and the jumpers.
- **Not used by the BIOS:** safe beside it, but your own software drives it.
- **Nothing to support:** the board has no registers for the BIOS to find, such as a backplane, a helper behind a card, or a cartridge's programmer.

| Board | Rev | Stock BIOS | Why | Source |
|---|---|---|---|---|
| Flash Cart | 1.0, 1.1 | **Compatible** | A cartridge: with one in, `HRDB` gives it `$C000`–`$FFFF` and the reset vector, and its program calls the BIOS's Kernal, which stays at `$A000`–`$B7FF`. | README [Extra pins](#extra-pins-exp0exp3-and-hrdb); bench, 2026-11-09 |
| Flash Helper | 1.0, 1.1 | **Nothing to support** | A programmer for the Flash Cart, on an Arduino Mega: it's never in a machine. | Schematic |
| Input Board | 1.0, 1.1 | **Compatible** | Its 65C22 VIA answers in IO 6 (`$9400`), where the BIOS looks for the keyboard and joystick VIA. | BIOS 1.x `Kernal.asm` `ProbeGPIO` |
| Main Board | 1.0, 1.1 | **Compatible** | The 65C02, RAM and the ROM that holds the BIOS. Rev 1.0 needs its power, clock and `HRDB` jumpers set, as the [Jumpers](#jumpers) table says; Rev 1.1 has them wired. | Schematic; README [Jumpers](#jumpers) |
| Output Board | 1.0 | **After a step** | Cut JP1, as its build note says: bridged, as made, it lets the pico9918 hold `IRQB` high, so the Input Board's interrupts don't reach the 65C02. Then the BIOS finds the SID in IO 7 (`$9800`) and the pico9918, a TMS9918A to BIOS 1.x, in IO 8 (`$9C00`). For BIOS 2.x, the build note also has an optional wire from `A1` to the pico9918's `MODE1`. | BIOS 1.x `Kernal.asm` `ProbeSID`, `ProbeVideo`; BOM.md build notes |
| Output Board | 1.1 | **Compatible** | The BIOS finds the SID in IO 7 (`$9800`) and the pico9918, a TMS9918A to BIOS 1.x, in IO 8 (`$9C00`). JP1 ships open. Rev 1.1 also lets a VCS run BIOS 2.x: `A1` reaches the pico9918's `MODE1`, so a PICO9918 PRO running 6502-PICOVDP answers on both its port pairs, as on the ACE. | BIOS 1.x `Kernal.asm` `ProbeSID`, `ProbeVideo`; BIOS 2.x `Kernal.asm` `ProbeVideo` |
| ROM Cart | 1.0a, 1.0b, 1.1 | **Compatible** | A cartridge: with one in, `HRDB` gives it `$C000`–`$FFFF` and the reset vector, and its program calls the BIOS's Kernal, which stays at `$A000`–`$B7FF`. | README [Extra pins](#extra-pins-exp0exp3-and-hrdb) |
| VCS Board | 1.0 | **Compatible** | The BIOS finds the 65C22 in IO 6 (`$9400`), the SID in IO 7 (`$9800`) and the pico9918, a TMS9918A to BIOS 1.x, in IO 8 (`$9C00`): the board wires each to its window, so there are no I/O jumpers. `A1` reaches the pico9918's `MODE1`, so it also runs BIOS 2.x with a PICO9918 PRO running 6502-PICOVDP, as the ACE does. There is no keyboard controller on the board: a keyboard needs the COB's Keyboard Encoder Helper on the port headers. No VCS Board has been built yet. | Schematic; BIOS 1.x `Kernal.asm` `ProbeGPIO`, `ProbeSID`, `ProbeVideo`; BIOS 2.x `Kernal.asm` `ProbeVideo` |

<!-- End of stock BIOS -->

## Firmware

This repository contains [PlatformIO](https://platformio.org/)-based firmware for the Input Board.

### IB Controller
`Firmware/IB Controller/`

Firmware for the ATmega1284 on the Input Board. Provides:

- Matrix keyboard scanning and encoding
- PS/2 keyboard interface
- Atari 2600-compatible joystick input
- Parallel I/O to the AC6502 bus via 65C22 VIA

See [Firmware/IB Controller/README.md](./Firmware/IB%20Controller/README.md) for setup and usage instructions.

## Photos

Photos of the VCS as it was built, as three boards (the VCS Board isn't built yet). They're in `Images/Photos/`, a folder for each revision, and each is named for the build it shows, since some are of builds that have changed since. The picture at the top of this README is a render.

- **[VCS with ROM Cart](Images/Photos/Rev%201.0/VCS%20with%20ROM%20Cart.png)** (Rev 1.0): The VCS Rev 1.0 as built: three boards (Output, Main and Input), with a ROM Cart in the slot.
- **[VCS with Keyboard Helper](Images/Photos/Rev%201.0/VCS%20with%20Keyboard%20Helper.png)** (Rev 1.0): The VCS Rev 1.0 with a Keyboard Helper, on a monitor, running an older BIOS 1.x.

## CAD
`CAD/`

3D-printable enclosure parts and laser-cut top panels for the VCS system.

**Board images** are in `CAD/Images/<Board>/Rev X/`, all on white, and show a board in up to three states. `Front.png` and `Back.png` show it fully populated, with every part fitted. `Front SMD.png` and `Back SMD.png` show it as it comes from the factory, with only the surface-mount parts JLCPCB fits (the parts its `bom.csv` gives an LCSC number); a board with none has no SMD images. `Front PCB.png` and `Back PCB.png` show the bare board with no parts. All are framed the same way, so each lines up with its `Front.png` or `Back.png`. Every image is a 3D render at the same size, with the black solder mask and white silkscreen the boards are made with.

**Top panels are versioned by board revision**, like `Hardware/`: `CAD/Tops/<Board>/Rev X/`. Each revision has its own complete folder, even when two revisions share the same files. `Parts/` holds the parts for a whole computer, not for one board, each in its own folder (`Parts/VCS Multi-Board Plate/`, `Parts/VCS Single-Board Plate/`, `Parts/Corner/`), so it isn't versioned; a part kept in more than one repository, such as the Corner, is the same file in each. `Drawings/` holds the drawings: each plate's mounting drawing and the parts' dimensioned drawings.

The VCS has a base plate for each way it's built. Each is a stack of three 3 mm acrylic layers.

- The **VCS Multi-Board Plate**, in [`CAD/Parts/VCS Multi-Board Plate/`](CAD/Parts/VCS%20Multi-Board%20Plate/), is for the three-board build, the Output Board, the Main Board and the Input Board: [mounting drawing](CAD/Drawings/VCS%20Multi-Board%20Plate%20Mounting%20Drawing.png) ([SVG](CAD/Drawings/VCS%20Multi-Board%20Plate%20Mounting%20Drawing.svg)), [dimensioned drawing](CAD/Drawings/VCS%20Multi-Board%20Plate%20Drawing.png) ([SVG](CAD/Drawings/VCS%20Multi-Board%20Plate%20Drawing.svg)).
- The **VCS Single-Board Plate**, in [`CAD/Parts/VCS Single-Board Plate/`](CAD/Parts/VCS%20Single-Board%20Plate/), is for the VCS Board: 230 × 120 mm, with holes for the board's four corners, the printed Corners and the nylon standoff under the middle of the board: [mounting drawing](CAD/Drawings/VCS%20Single-Board%20Plate%20Mounting%20Drawing.png) ([SVG](CAD/Drawings/VCS%20Single-Board%20Plate%20Mounting%20Drawing.svg)), [dimensioned drawing](CAD/Drawings/VCS%20Single-Board%20Plate%20Drawing.png) ([SVG](CAD/Drawings/VCS%20Single-Board%20Plate%20Drawing.svg)).

A plate's mounting drawing shows where the boards mount, with every hole's position and the hardware the build needs. Its dimensioned drawing is the plate as it is cut: its outline, every hole's position and size, and the material.

**The pico9918's video adapter** is held by a printed part, which depends on the board and on the adapter:

- On the **VCS Board**, whose back edge has the ACE Board's notch, the ACE's parts: the **VGA Adapter**, in `CAD/Parts/VGA Adapter/`, for the VGA adapter, or the **HDMI SCART Adapter**, in `CAD/Parts/HDMI SCART Adapter/`, in its place on the same screws, for the HDMI adapter (Digital A/V v1.1) or the SCART adapter (v1.3). The HDMI adapter is deeper than the notch, so it stands 5.5 mm past the board's edge.
- On the **Output Board**, 1.0 or 1.1, the COB VGA Card's parts, on the two M3 holes beside the notch in the board's edge: the **Card VGA Adapter**, in `CAD/Parts/Card VGA Adapter/`, under the board, for the VGA adapter v1.3, or the **Card HDMI SCART Adapter**, in `CAD/Parts/Card HDMI SCART Adapter/`, on top of the board, for the HDMI or SCART adapter.

The HDMI and SCART adapters have the same screw holes, so one part holds either. All four parts have been printed and fitted, the HDMI SCART parts with the HDMI adapter. The SCART adapter hasn't been tried in them.

The **Cart Shell**, in `CAD/Parts/Cart Shell/`, is a printed case for a cart, in two halves ([drawing](CAD/Drawings/Cart%20Shell%20Drawing.png), [`Cart Shell Back.stl`](CAD/Parts/Cart%20Shell/Cart%20Shell%20Back.stl), [`Cart Shell Front.stl`](CAD/Parts/Cart%20Shell/Cart%20Shell%20Front.stl)). It fits every revision of the ROM Cart and the Flash Cart. Lay the cart in the back half, component side up, with its two small holes on the pins; press the front half on until the snap tabs at the sides catch; and drive two M2.5 × 12 countersunk self-tapping screws in from the back, through the cart's two large holes. They cut their own thread, so there are no nuts. Print each half with its outside face down, with support under the sleeve. Closed, it's 89 × 61.95 × 25 mm. **Test-fitted:** it has been printed, and every dimension fits, the label's groove included.

A **cartridge label** is 76.2 × 38.1 mm (3 × 1½ inches) with 3 mm corners, and goes inside the groove in the front half. The [label template](CAD/Parts/Cart%20Shell/Cart%20Label%20Template.pdf) ([SVG](CAD/Parts/Cart%20Shell/Cart%20Label%20Template.svg)) shows where to cut, how far to run the background past the cut, and where to keep the words.

The white strip along the label's bottom edge is for the **cartridge symbols**, in [`CAD/Parts/Cart Shell/Symbols/`](CAD/Parts/Cart%20Shell/Symbols/): tiles, 7.2 mm square, that say what hardware the program expects. Centre them in the strip, 0.6 mm apart; nine fit. They come in three styles:

- **Solid** (`SID.svg`): the program needs it.
- **Outline** (`SID outline.svg`): the program uses it if it's fitted, and works without it.
- **Joined** (`JOY or KEY.svg`): any one of them will do. `TMS or VDP or SER.svg` is for a program that needs a console: a screen on either video card, or the serial port.

| Symbol | What the program expects |
|---|---|
| `1 MHZ`, `2 MHZ` | Requires 1 MHz, or requires 2 MHz. No clock symbol means it was made for 1 MHz, the standard speed; the two joined mean it was tested at both. |
| `TMS`, `VDP` | A TMS9918A with BIOS 1.x, or a 6502-PICOVDP with BIOS 2.x |
| `BIOS 1.6` to `BIOS 2.2` | That BIOS release, or a later one with the same first number. Only for a program that needs it. |
| `RAM 256`, `RAM 512` | Banked RAM: the low window, or both windows, each with its own bank latch. It isn't the size of a Flash Cart. |
| `RTC` | The real-time clock, or its NVRAM |
| `CF` | Storage: a CompactFlash card, or an SD card that the BIOS sees as one |
| `SER` | The serial port |
| `SID` | Sound |
| `JOY`, `KEY` | A joystick, or a keyboard |
| `VIA` | A circuit of your own on the VIA's ports |

The **printed parts** of the computer: the **Corner** ([drawing](CAD/Drawings/Corner%20Drawing.png), [STL](CAD/Parts/Corner/Corner.stl)), the **Reset Button** ([drawing](CAD/Drawings/Reset%20Button%20Drawing.png), [STL](CAD/Parts/Reset%20Button/Reset%20Button.stl)), the **SMD Reset Button** ([drawing](CAD/Drawings/SMD%20Reset%20Button%20Drawing.png); its STL is made once its drawing is approved), over the Main Board's low surface-mount reset button, the **Center Support** ([drawing](CAD/Drawings/Center%20Support%20Drawing.png), [STL](CAD/Parts/Center%20Support/Center%20Support.stl)), the **Center Support Retainer** ([drawing](CAD/Drawings/Center%20Support%20Retainer%20Drawing.png), [STL](CAD/Parts/Center%20Support/Center%20Support%20Retainer.stl)) the **VGA Adapter** ([drawing](CAD/Drawings/VGA%20Adapter%20Drawing.png), [STL](CAD/Parts/VGA%20Adapter/VGA%20Adapter.stl)), the **HDMI SCART Adapter** ([drawing](CAD/Drawings/HDMI%20SCART%20Adapter%20Drawing.png), [STL](CAD/Parts/HDMI%20SCART%20Adapter/HDMI%20SCART%20Adapter.stl)), the **Card VGA Adapter** ([drawing](CAD/Drawings/Card%20VGA%20Adapter%20Drawing.png), [STL](CAD/Parts/Card%20VGA%20Adapter/Card%20VGA%20Adapter.stl)) and the **Card HDMI SCART Adapter** ([drawing](CAD/Drawings/Card%20HDMI%20SCART%20Adapter%20Drawing.png), [STL](CAD/Parts/Card%20HDMI%20SCART%20Adapter/Card%20HDMI%20SCART%20Adapter.stl)). Each is made from the data file beside its STL, which lists its shape step by step.

**Each plate's data** is a file beside its cut file (`<Plate>.json`): which boards go on the plate, at which revision, where each sits and which way round, and where the printed parts go. Each top's data is a file beside its cut file (`<Board> Top.json`, or an enclosure's `Top.json`): the top as it is cut, opening by opening, and when its drawing was approved. Each board's outline, holes and parts are in `CAD/Boards/`, measured once by `Tools/forge/forge measure "Board/Rev"`. `Tools/forge/forge make NAME` makes a part's cut file, STL, mock-up and drawing from that data. Edit the data, not the generated files. Beside each top is its mock-up, `<Board> Top Mockup.png`: the board rendered from above, to scale, with the top drawn over it as frosted acrylic, to see how the top lines up before cutting it. The SVGs are what a laser cutter takes. Beside each is its STL, the same part as one 3 mm layer, for a builder who prints the plate or a top instead (stretch it in the slicer for a thicker part). LightBurn and slicer files (`.lbrn2`, `.3mf`, `.bgcode`) are set up for one maker's machines and aren't kept in this repository.

## Production
`Production/`

[REVISIONS.md](REVISIONS.md) lists every board revision: whether it was made, its JLCPCB order, the commit it was made from, and what fits it.

JLCPCB-ready Gerber files and BOM/CPL for PCB fabrication and assembly.

## Schematics
`Schematics/`

PDF schematics for each board.

## Shared lines

Five lines of the 6502 bus are shared by every board on it: `RESB`, `IRQB`, `NMIB`, `RDY` and `BE`. A board may pull one of these lines low, and nothing drives one high. Each line is held high by one 10kΩ pull-up resistor to VCC, on the board with the CPU: the ACE Board, the KIM Board, the VCS Board, the VCS Main Board, the COB CPU Card or CPU Card Pro, or the DEV Board. No other board has one. Two pull-ups on the same line would sit in parallel and lower its resistance, so a card that adds its own pull-up changes the machine for every other board. The VIAs and PIAs in the BOMs, the W65C22N and W65C21N, have open-drain interrupt outputs for this reason.

**Interrupt outputs.** Whatever drives `IRQB` or `NMIB` may only pull it low. Every board is drawn for the parts in its BOM and works as shipped, with no jumper to cut or bridge:

- **A part whose interrupt output is open-drain** (the W65C22N, W65C21N, W65C21S, R6551AP, DS1511Y, DS1501 and TMS9918A) drives the line directly, or through a diode with a solder jumper across it that ships bridged. The diode is fitted either way. To use a part that drives its interrupt high as well as low instead, such as a W65C22S or a replacement of your own, cut the jumper: the diode then lets the part only pull the line low. A board with no diode in the line can't take such a part. Of the two WDC port chips, only the VIA changes with its suffix: the W65C22S drives its interrupt both ways, but the W65C21S's two interrupt outputs are open-drain, as the W65C21N's are, so a PIA needs no diode.
- **A part that drives its interrupt high as well as low** (the pico9918, the VERA module, and a microcontroller such as the ATmega1284 or a Raspberry Pi Pico) reaches the line through a diode, a BAT85 or a 1N914, with its cathode toward the part. Where a solder jumper sits across that diode, it ships open. The diode is then the only path to the line, so fit it, and never bridge the jumper, because the part would then hold the line high against every other interrupt source.
- **A microcontroller wired to the line directly,** as on the ACE Board, the Mega Helper and the Flash Helper, drives it open-drain in its firmware: it sets the pin low or leaves it as an input, and never drives it high.

The *Jumpers* section below gives each board's interrupt jumper.

The same holds where a board has its own reset circuit. A reset switch, its timer and the transistor that pulls `RESB` low can be on any board, such as the COB Backplane Pro or the Clock Card, but the `RESB` pull-up is only ever on the board with the CPU. Each of those boards draws its pull-ups together, in one group on its schematic.

The DEV Board is the exception on `RESB`. It stands in for a Main Board, so it owns reset: its Reset button goes to the Teensy, and the Teensy drives `RESB` onto the bus through U3, a level shifter that only sends signals out, as it drives `PHI2`. U3 holds `RESB` high or low, so the DEV Board has no `RESB` pull-up, and nothing else on its bus may pull `RESB` low. Connect a DEV only to a passive backplane, never to the COB Backplane Pro, whose reset circuit would pull against U3.

**Not compatible with the DEV Board** (all COB boards, every revision):

- **RTC Card:** its clock chip can pull `RESB` low against U3. The DEV's clock is the Teensy's own.
- **Clock Card:** it drives `PHI2` and pulls `RESB` low, and U3 drives both.
- **Clock Helper:** it halts and steps a real CPU through `RDY`. The DEV Board has its own Run/Stop and Step buttons.
- **Blinkenlights Card:** the DEV's CPU and memory are inside the Teensy and their traffic stays there, so the LEDs wouldn't show the program running.
- **Mega Helper:** its Arduino Mega is wired to drive the bus, and the DEV Board can't let go of it.

The DEV Board can't release the bus, so `BE` is unsupported.

`SOB` is a CPU pin that isn't on the bus. It is tied to VCC, directly or through a 10kΩ resistor.

A few chips have a pull-up of their own inside the chip, such as an ATmega's reset pin. Where such a pin is wired to `RESB`, its pull-up of 30–60kΩ sits in parallel with the 10kΩ one. That's harmless, because whatever pulls `RESB` low can sink the extra current many times over.

A revision that doesn't follow this yet says so in its known issues in [BOM.md](BOM.md), with what to fit or remove.

## Extra pins: `EXP0`–`EXP3` and `HRDB`

`EXP` stands for "extra pin". Four pins of the 6502 bus are left for a builder's own use: pin 4 is `EXP1`, pin 6 is `EXP0`, pin 19 is `EXP3` and pin 21 is `EXP2`.

Pins 4 and 6 have a second job. A cartridge ties both of them to GND. That pulls `HRDB` ("High ROM disable bar", active low) low on the board with the ROM, which takes `$C000–$FFFF` away from the ROM so that the cartridge answers there instead. So in a build that uses cartridges, pins 4 and 6 are reserved for `HRDB`, and nothing else may drive them. They are free as `EXP1` and `EXP0` only in a build that never uses cartridges. `EXP2` and `EXP3` are always free.

How the boards treat pins 4 and 6:

- **The ACE Board, the KIM Board and the VCS Board** join them to their ROM's `HRDB` input, and their silk says `HRDB`. The VCS Main Board joins them the same way from Rev 1.1.
- **The COB Memory Card** joins them to its `HRDB` only through jumpers: fit two shunts on J2, or bridge JP1 and JP2, in a COB that takes cartridges. It is the only board with these jumpers, because the COB is the experimenter's build. The VCS Main Board Rev 1.0 had them too (J5, or JP3 and JP4); fit them, because the VCS always takes cartridges.
- **A cartridge** (the ROM Cart, the Flash Cart, the KIM Keypad Card) ties them to GND.
- **A board that only carries the bus through**, such as a backplane or a helper, calls them `EXP1` and `EXP0`, as its silk does, and a note on its schematic says what they carry.

<!-- Jumpers: generated by Tools/jumpers/gen.py from Tools/data/jumpers.json. Edit that file, not this section. -->
## Jumpers

Some boards have solder jumpers, and pin headers that take a shunt. The tables below give every one: what it's for, how the board is shipped, and what to do with it. The **Needed** column marks the ones that matter:

- **To run**: the board doesn't work until this is set. Set it before the first power-up.
- **For serial**, **For interrupts**, **For cartridges**: the board runs without it, but that feature doesn't.
- Blank: leave it as shipped unless you want what it offers.

Where a header needs a shunt, the board's BOM lists it.

**Input Board**

| Rev | Jumper | What it's for | As shipped | What to do | Needed |
|---|---|---|---|---|---|
| 1.0, 1.1 | J6 | I/O window: one shunt picks the 1 KB window the board answers in. | No shunt. | Fit the shunt beside `$9400`: IO 6, where the BIOS looks for the Input Board. | To run |
| 1.0, 1.1 | JP1 | Across D1, the diode in the W65C22N's interrupt line. | Bridged. | Leave it. The W65C22N's interrupt output is open-drain: it only pulls the line low, so the board works as shipped and D1 isn't needed. To fit a part that drives its interrupt high as well as low, such as a W65C22S, cut JP1 so the interrupt goes through D1. |  |

**Main Board**

| Rev | Jumper | What it's for | As shipped | What to do | Needed |
|---|---|---|---|---|---|
| 1.0 | J5, JP3, JP4 | `HRDB EN`: joins the bus's `EXP1` and `EXP0` to the ROM's High ROM disable. | Open, no shunts. | Fit two shunts on J5, or bridge JP3 and JP4: without them a cartridge can't take `$C000–$FFFF`, and the VCS always takes cartridges. Rev 1.1 wires them. | For cartridges |
| 1.0 | J8 | `EXP EN`: shunts here join CPU signals (`VPB`, `MLB`, `SOB`, `PHI1O`, `PHI2O`) to the bus's extra pins. | No shunts. | Leave it empty: the VCS takes cartridges, which ground `EXP0` and `EXP1`. Rev 1.1 has no J8. |  |
| 1.0 | JP1, J2 | `ROM WE`: joins the ROM's `/WE` to the write strobe, so a program can write the EEPROM in circuit. | Open, no shunt. | Leave it open: R1 holds `/WE` high. Rev 1.1 ties `/WE` to VCC. |  |
| 1.0 | JP2, J1 | Power: JP2 is across J1 (`PWR_SW`), the header for a power switch. | Open. | Bridge JP2, or wire a switch to J1. Until one is done the board has no power. Rev 1.1 has neither. | To run |
| 1.0 | JP5, J7 | Original 6502: grounds pin 1, which is `VSS` on an NMOS 6502 and `VPB` on a 65C02. | Open, no shunt. | Leave both open for a 65C02. Rev 1.1 has neither. |  |
| 1.0 | JP6, J6 | Clock: JP6 is across J6 (`CLOCK_ENBL_SW`), the header for a switch that stops the clock. | Open. | Bridge JP6, or wire a switch to J6. Until one is done there is no clock on `PHI2`. Rev 1.1 has neither. | To run |

**Output Board**

| Rev | Jumper | What it's for | As shipped | What to do | Needed |
|---|---|---|---|---|---|
| 1.0, 1.1 | J6 | Interrupt: one shunt sends the board's interrupt to `IRQB` or `NMIB`. | No shunt. | Fit the shunt on `IRQB`, which the BIOS expects. With no shunt the interrupt reaches neither. | For interrupts |
| 1.0, 1.1 | J7 | I/O windows: two shunts pick the windows for the sound chip and the video chip. | No shunts. | Fit one shunt beside `$9800` (IO 7) for the sound chip and one beside `$9C00` (IO 8) for the video chip, where the BIOS looks for them. | To run |
| 1.0 | JP1 | Across D1, the diode in the pico9918's interrupt line. | Bridged. | Cut JP1. The pico9918 drives its interrupt high as well as low, and only D1 stops it holding `IRQB` high against every other interrupt source. Rev 1.1 ships it open. | For interrupts |
| 1.0 | JP3, JP2 | JP3 feeds `PHI2` to an enable of U3, a 74HC138, so the board is selected only while `PHI2` is high. JP2 would tie that enable high instead. | JP3 bridged, JP2 open. | Leave them. With `PHI2` on the decoder's enable, the card's read and write strobes last only while `PHI2` is high, when the 6502's address and data are valid, as the chips need. Tied high, the strobes would run through the whole cycle and glitch while the address settles. Rev 1.1 has no jumpers here: `PHI2` goes straight to the enable. |  |
| 1.1 | JP1 | Across D1, the diode in the pico9918's interrupt line. | Open. | Leave it open. The pico9918 drives its interrupt high as well as low, and D1 lets it only pull `IRQB` low. Bridged, JP1 would let it hold the line high against every other interrupt source. Never bridge it. Fit D1, which the BOM lists: with the jumper open it is the only path to the line, so without it the board never interrupts. |  |

**ROM Cart**

| Rev | Jumper | What it's for | As shipped | What to do | Needed |
|---|---|---|---|---|---|
| 1.1 | J2 | ROM bank: which 16K half of the ROM chip the cart reads. An option for tinkerers, not fitted. | Not fitted. R1 holds the ROM on its upper 16K (`HI`). | Nothing, for a one-program cart. To read the lower 16K, fit a 3-pin header and a shunt on `LO`; on `HI`, or with no shunt, it reads the upper 16K. Keep R1 fitted either way. |  |
| 1.1 | JP1, JP2 | ROM chip: two three-pad solder jumpers set U1 for an AT28C256 EEPROM (`28C`) or an AT27C256 EPROM (`27C`). JP1 puts `A14` or VPP's `VCC` on pin 1; JP2 puts `VCC`, holding the EEPROM's `/WE` high, or `A14` on pin 27. | Bridged 1–2 on both, `28C`, for the AT28C256. | Leave both on `28C` for the AT28C256 the parts list orders. For an AT27C256, cut the bridge between pads 1 and 2 on both, check with a meter that they no longer connect, and bridge pads 2 and 3 (`27C`) on both. Never fit an AT28C256 with the jumpers on `27C`: its `/WE` would be on `A14`, so a write to the cart's addresses could overwrite it. |  |

**VCS Board**

| Rev | Jumper | What it's for | As shipped | What to do | Needed |
|---|---|---|---|---|---|
| 1.0 | JP1 | Across D2, the diode in the W65C22N's interrupt line. | Bridged. | Leave it. The W65C22N's interrupt output is open-drain: it only pulls the line low, so the board works as shipped and D2 isn't needed. To fit a part that drives its interrupt high as well as low, such as a W65C22S, cut JP1 so the interrupt goes through D2. |  |

<!-- End of jumpers -->

<!-- Off-board headers: generated by Tools/offboard/gen.py from Tools/offboard/offboard.json, Tools/data/offboard.json and the PCB files. Edit those, not this section. -->
## Off-board headers

Some boards have small headers, such as `RESET SW`, `CLOCK ENBL SW`, `POWER LED` and `VCC`, that a standard build leaves empty. They are for a machine built into a full enclosure, which AC6502 doesn't offer today. In such a build, the parts a person handles are mounted on the case and wired to the board through these headers: the power jack, the switches, the LEDs and the keyboard. The matching parts on the board are then left off. For example, an ACE Board can sit inside a case with its power jack, power switch and key switches left off, and a Keyboard Helper as its keyboard.

To build a board for a case:

1. Fit the header, and wire the part on the case to it. The table says what goes on each pin.
2. Leave off the parts on the board that the table names. A button on the case can work beside the board's own button, but some parts, such as an LED that shares the board's resistor, can't share.
3. Set any jumper the table mentions. The [Jumpers](#jumpers) section has the rest.

The connector follows the kind of build. A single-board machine, the ACE Board, the KIM Board or the VCS Board, uses plain 2.54 mm pin headers, which are simpler and cheaper. A board in a multi-board machine, every COB board and the separate boards of the VCS, the DEV and the KIM, uses JST XH, the family's standard for these headers.

The table lists every off-board header on each board's newest revision, read from the board's PCB file.

| Board | Rev | Header | Label | Connector | What it's for | Leave off |
|---|---|---|---|---|---|---|
| Main Board | 1.1 | J4 | `RESET SW` | JST XH, 2 pins | A reset button on the case. The header is wired across SW1, the board's own reset button. | SW1, if the case covers it. Both buttons reset the machine if it stays. |
| VCS Board | 1.0 | J6 | `AUDIO` | Pin header, 1×2, 2.54 mm | Audio to a jack or an amplifier on the case: the same signal as J4, J5, on pin 1, with ground on pin 2. | J4, J5, if the case has its own jack. They can stay fitted beside it. |
| VCS Board | 1.0 | J7 | `RESET SW` | Pin header, 1×2, 2.54 mm | A reset button on the case. The header is wired across SW3, the board's own reset button. | SW3, if the case covers it. Both buttons reset the machine if it stays. |
| VCS Board | 1.0 | J11 | `VCC` | Pin header, 1×2, 2.54 mm | Power from a jack and a switch on the case: 5 V on pin 1, ground on pin 2. The header is on `VCC` itself, past SW1, the power switch. | J8, the barrel jack, and SW1, the power switch. Nothing on the board protects this header, so the case's supply must be a regulated 5 V, wired the right way around. |
| VCS Board | 1.0 | J12 | `POWER LED` | Pin header, 1×2, 2.54 mm | A power LED on the case: anode to pin 1 (`VCC`), cathode to pin 2, which runs through R14 to ground. | D3, the board's own power LED. It shares R14, so with both fitted each gets half the current. |

<!-- End of off-board headers -->

## Docs
`Docs/`

**Build guides** (PDF, for printing), one for each revision of the VCS, for the computer you are assembling:
- **[VCS Rev 1.0 Build Guide](Docs/Build%20Guide/Rev%201.0/VCS%20Build%20Guide.pdf)**: the Main Board, Input Board and Output Board at Rev 1.0, the ROM Cart 1.0a and 1.0b, the Flash Cart and the Flash Helper, with the ten changes the Rev 1.0 boards take: the Main Board's pull-ups and the jumpers Rev 1.1 wires in, the Output Board's interrupt jumper, and the optional ones. Then the jumpers, the programmed parts, the meter checks and the first power-on.
- **[VCS Rev 1.1 Build Guide](Docs/Build%20Guide/Rev%201.1/VCS%20Build%20Guide.pdf)**: the same boards at Rev 1.1. Rev 1.1 needs no hand work, and the guide says so: it gives the parts that matter, the jumpers, the programmed parts, the meter check and the first power-on.

`Tools/forge/forge make guides` builds both (with `Tools/build-notes/`) from the boards' PCB files and the guides' sources in `Tools/data/build-notes/`.

## Bench

**[Bench](Bench/README.md)**: the log of every bench session on the VCS, with the sessions' raw logs, and a pointer to each session on another machine that used a board from this repository.

## Libraries
`Libraries/`

Shared KiCad symbol and footprint libraries used across all AC6502 hardware projects, with their 3D models in `Models/`. A part is named for what it is and its shape, such as `RJ45 Jack LED` or `CR2032 Holder`, never for a manufacturer's part number, so a replacement part with the same footprint fits without renaming anything. The part numbers to buy are in [BOM.md](BOM.md). Every AC6502 repository carries the same copy of each part. The modules that plug into a chip's socket, the pico9918 and the ARMSID, have no model anywhere, so theirs are made from the data file beside each (`Models/VDP Module DIP-40.json` and `Models/SID Module DIP-28.json`): their measurements, and their names written in the project's font.

## Bill of Materials

Every part for every board, by revision, is in **[BOM.md](BOM.md)**, with supplier numbers, known issues, build notes and files to upload to Digi-Key and Mouser. What changed in each revision, and what is known about each one, is in **[REVISIONS.md](REVISIONS.md)**.

## License

Hardware designs are released under the [CERN Open Hardware Licence Version 2 – Permissive](https://ohwr.org/cern_ohl_p_v2.txt).  
Firmware is released under the [MIT License](./Firmware/IB%20Controller/LICENSE).
