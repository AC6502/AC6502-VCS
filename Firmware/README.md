# The VCS's firmware

This repository contains [PlatformIO](https://platformio.org/)-based firmware for the Input Board and the Flash Helper. The Output Board's pico9918 runs its own firmware, [Pico9918](https://github.com/visrealm/pico9918), and the ROM is [AC6502-BIOS](https://github.com/AC6502/AC6502-BIOS).

## Video card

The pico9918, U1 on the Output Board and U3 on the VCS Board, runs Troy Schrapel's [Pico9918](https://github.com/visrealm/pico9918) firmware, and the VCS runs BIOS 1.x. **The firmware has to be v1.0.3 or newer.** The VCS was tested with v1.3.0, the newest release. Earlier firmware sometimes clears the frame flag in the status register before the 65C02 has read it. A program that waits for that flag then loses a whole frame, so a game stalls now and then: a piece held down pauses as it falls, and a held direction stops for a moment.

1. **Check the version:** the pico9918 shows it on the screen for a moment at power-on.
2. **Update it if it's older:** download `pico9918-v1-3-0.uf2` from the [v1.3.0 release](https://github.com/visrealm/pico9918/releases/tag/v1.3.0) (SHA-256 `5763f25e27381e096d5f29d8fa2dc6bafb8b8aab77d73760c705810caf7c029f`). Hold the pico9918's BOOT button while you connect it to a computer by USB, and copy the file onto the drive that appears, `RPI-RP2`. The drive goes away when the pico9918 has taken the update. The [Pico9918 README](https://github.com/visrealm/pico9918#firmware) says more.
3. **Check the version again** at the next power-on.

For BIOS 2.x, a PICO9918 PRO running AC6502-PICOVDP takes the pico9918's place, set up as the AC6502-ACE firmware README's [Video card](https://github.com/AC6502/AC6502-ACE/blob/main/Firmware/README.md#video-card) section says.

## IB Controller
[`IB Controller/`](IB%20Controller/)

Firmware for the ATmega1284 on the Input Board. Provides:

- Matrix keyboard scanning and encoding
- PS/2 keyboard interface
- Atari 2600-compatible joystick input
- Parallel I/O to the AC6502 bus via 65C22 VIA

See [Firmware/IB Controller/README.md](IB%20Controller/README.md) for setup and usage instructions.

## FH Programmer
[`FH Programmer/`](FH%20Programmer/)

Firmware for the Arduino Mega 2560 R3 on the Flash Helper, the Flash Cart's programmer. It turns the Mega into a 65C02
on the far side of a cartridge slot, so a Flash Cart is programmed in circuit through the card edge, with no chip ever
removed. Its host side, `6502-flash`, is a command line tool in [`FH Programmer/host/`](FH%20Programmer/host/).

See [Firmware/FH Programmer/README.md](FH%20Programmer/README.md) for its bus interface, its serial protocol, what has
been proved and building it.
