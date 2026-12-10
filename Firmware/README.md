# The VCS's firmware

This repository contains [PlatformIO](https://platformio.org/)-based firmware for the Input Board and the Flash Helper. The Output Board's pico9918 runs its own firmware, [Pico9918](https://github.com/visrealm/pico9918), and the ROM is [AC6502-BIOS](https://github.com/AC6502/AC6502-BIOS).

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
