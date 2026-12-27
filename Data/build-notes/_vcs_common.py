"""What both VCS build guides print: the boards, the jumpers, the programmed parts and the first power-on."""
from guide import *  # noqa: F401,F403

NEEDS = {
    ('Main Board', '1.0'): 'Changes 2–6; 1 and 7 are optional',
    ('Main Board', '1.1'): 'Nothing by hand: Rev 1.1 wires in what Rev 1.0 sets with jumpers',
    ('Input Board', '1.0'): 'Nothing. Change 10 is optional and untried',
    ('Input Board', '1.1'): 'Nothing by hand',
    ('Output Board', '1.0'): 'Change 8. Change 9 is optional and untried',
    ('Output Board', '1.1'): 'Nothing by hand',
    ('ROM Cart', '1.0a'): 'Nothing: it takes an AT28C256',
    ('ROM Cart', '1.0b'): 'Nothing: it takes an AT27C256',
    ('ROM Cart', '1.1'): 'Nothing for the AT28C256 its parts list orders; JP1 and JP2 re-bridged for an AT27C256',
    ('Flash Cart', '1.0'): 'Nothing beyond its parts list, but its 0.5 mm parts make JLCPCB assembly the way to get one',
    ('Flash Cart', '1.1'): 'Nothing beyond its parts list, but its 0.5 mm parts make JLCPCB assembly the way to get one',
    ('Flash Helper', '1.0'): 'Nothing: build it from its parts list',
    ('Flash Helper', '1.1'): 'Nothing by hand',
    ('VCS Board', '1.0'): 'Nothing by hand: build it from its parts list, then the last two pages',
}


def boards_page(G):
    rev = G['rev']
    one = [b for b in G['boards'] if b[1] == 'VCS Board']
    three = [b for b in G['boards'] if b[1] != 'VCS Board']
    other = ('A Rev 1.1 board is in the VCS Rev 1.1 guide. The boards plug into each other the same way at either revision, so a VCS can mix them: each board follows its own revision\'s guide.' if rev == '1.0' else
             'A Rev 1.0 board is in the VCS Rev 1.0 guide: the Main Board 1.0 and the Output Board 1.0 need hand work this guide doesn\'t cover. The boards plug into each other the same way at either revision, so a VCS can mix them: each board follows its own revision\'s guide.')
    return f'''
{h2(None, "The boards in this build")}
<p>The VCS is three boards, the <b>Main Board</b>, the <b>Input Board</b> and the <b>Output Board</b>, and the cartridges it plays: the <b>ROM Cart</b> and the <b>Flash Cart</b>. The <b>Flash Helper</b> programs a Flash Cart from a computer, through an Arduino Mega 2560. {'The <b>VCS Board</b> is the other way to build one: the whole console on one board, with the same cartridges.' if one else 'The VCS Board, the whole console on one board, is in the VCS Rev 1.0 guide.'}</p>
{boards_table(G, NEEDS, three)}
{'<h3>The VCS Board build</h3>' + boards_table(G, NEEDS, one) if one else ''}
<p style="margin-top:4pt">{other} {LABEL_NOTE}</p>
<h3>Joysticks</h3>
<p>The Input Board has no joystick connector of its own. The joysticks share its VIA's ports with the keyboard encoder and connect through J1, PORT B, and J2, PORT A, through a helper from AC6502-COB: the GPIO Helper, the VCS's default joystick, or the Joystick Helper for a DB-9 stick. Both have their pull-ups. Join the GPIO Helper's J1 (PORT A) to a port header with a 12-way ribbon cable, one helper for each player, and leave its J2 empty: that side and its eight LEDs are for experimenting with the 65C22, and the BIOS doesn't use them.</p>
'''


def jumpers_page(G):
    return f'''
{h2(None, "Jumpers to set before the first power-on")}
{jumper_table(G['boards'])}
'''


def programmed_and_power_on(G, power):
    rev = G['rev']
    return f'''
{h2(None, "The programmed parts")}
{table(["Part", "Program it with", "How"], [
    ["U3 on the Main Board, AT28C256", "BIOS 1.x, from the <code>v1.x</code> branch of AC6502-BIOS, the VCS's BIOS", "An EEPROM programmer, such as a TL866, before the chip goes in its socket"],
    ["U2 on the Input Board, ATmega1284", "The IB Controller firmware in this repository", "Out of its socket, in a TL866-class programmer, with PlatformIO, in <code>Firmware/IB Controller/</code>: <code>pio run -e atmega1284 -t upload</code>. It writes the fuses too"],
    ["U1 on the Output Board, the pico9918", "Its own firmware, as it comes, for BIOS 1.x", "For BIOS 2.x" + (" on Rev 1.0, with change 9" if rev == "1.0" else "") + ": a PICO9918 PRO running AC6502-PICOVDP, set up as the AC6502-ACE firmware README's <i>Video card</i> section says"],
    ["A ROM Cart's ROM", "A cartridge image, such as one built with AC6502-CRT", "The EEPROM programmer. The program sits in the chip's upper 16K"],
    ["A Flash Cart", "A cartridge image, through the Flash Helper", "In the Flash Helper, with <code>6502-flash</code>, the host tool in <code>Firmware/FH Programmer/host/</code>. The Helper's Arduino takes <code>Firmware/FH Programmer/</code>: <code>pio run -t upload</code> over its own USB"],
], ["116pt", "150pt", None])}
{h2(None, "First power-on")}
{boxes("A VGA monitor on the Output Board's video adapter, and a PS/2 or matrix keyboard on the Input Board.", "No cartridge in the slot, J9, for the first run.", power)}
<p>The screen shows the BIOS's start screen, <code>-- 6502 BIOS v1.8 --</code> and <code>ENTER=BASIC  ESC=MONITOR</code>, and the sound chip beeps. After about five seconds, or ENTER, BASIC starts.</p>
<h3>Which cards did the BIOS find?</h3>
<p>Type <code>PRINT PEEK(781)</code> at BASIC. A VCS with all three boards prints <b>224</b>: the Input Board's VIA (32), the SID (64) and the video chip (128). A value missing from that total is a board the BIOS didn't find: check its <code>IO SELECT</code> jumper in the jumper table.</p>
{boxes("The keyboard types at BASIC.", "Switch off, fit a cartridge, and switch on: the cartridge's program starts in place of the start screen.")}
'''
