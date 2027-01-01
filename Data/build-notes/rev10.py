"""The VCS Rev 1.0 build guide: the Main Board, Input Board and Output Board at Rev 1.0, the ROM Cart 1.0a and 1.0b,
the Flash Cart and the Flash Helper, and the VCS Board 1.0, the whole console on one board. forge's build-notes/guides.py builds it into Docs/Build Guide/Rev 1.0/VCS Build
Guide.pdf. The text follows BOM.md's build notes; the figures are drawn from the boards' PCB files."""
from guide import *  # noqa: F401,F403
from figs import marked
from _vcs_common import boards_page, jumpers_page, programmed_and_power_on

GUIDE = {
    'computer': 'VCS',
    'rev': '1.0',
    'boards': [('VCS', 'Main Board', '1.0'), ('VCS', 'Input Board', '1.0'), ('VCS', 'Output Board', '1.0'),
               ('VCS', 'ROM Cart', '1.0a'), ('VCS', 'ROM Cart', '1.0b'), ('VCS', 'Flash Cart', '1.0'),
               ('VCS', 'Flash Helper', '1.0'), ('VCS', 'VCS Board', '1.0')],
    'svgs': {'main': ('VCS', 'Main Board', '1.0'), 'out': ('VCS', 'Output Board', '1.0'),
             'in': ('VCS', 'Input Board', '1.0')},
}
BLUE_ = '#1f5fbf'
W = 'width:3.4in'

PARTS = [
    ['Main Board U2, the RAM', 'Hitachi HM62256LP-70, from Jameco (82472)', 'The parts list orders it; the silkscreen says AS6C62256. The Alliance AS6C62256 has misread on the family\'s machines, now and then returning a byte with one bit wrong.'],
    ['Main Board U6, X1', 'W65C02S, and a 1 MHz can', 'The VCS runs at 1 MHz. A faster oscillator may not work in every build. With the Hitachi RAM, a Main Board Rev 1.0 ran our tests clean at 2 MHz, in a KIM.'],
    ['Main Board J10', 'A 2×20 box header', 'The parts list orders it; the silkscreen shows a plain header with the same holes. Pin 1 is the square pad, and the notch faces the even-numbered pins.'],
    ['Output Board U2', 'ARMSID', 'The silkscreen says 6581. Leave J1, <code>VDD</code>, empty: it is only for a real SID\'s 12 V supply.'],
    ['Output Board U1, U2', 'ZIF sockets, or ordinary ones', 'The parts list orders ZIF sockets; ordinary 40-pin and 28-pin sockets fit the same holes.'],
    ['Input Board U2', 'ATmega1284', 'The silkscreen says ATmega1284-P; fit the ATmega1284 the parts list orders.'],
    ['ROM Cart 1.0a, 1.0b', 'AT28C256 on a 1.0a, AT27C256 on a 1.0b', 'Each takes only its own chip; U1\'s label tells them apart.'],
]


VB_PARTS = [
    ['U4, the RAM', 'Hitachi HM62256LP-70, from Jameco (82472)', 'The parts list orders it, and the silkscreen names it. Don\'t substitute an Alliance AS6C62256: it has misread on the family\'s machines.'],
    ['U1, X1', 'W65C02S, and a 1 MHz can', 'The VCS runs at 1 MHz. The can drives <code>PHI2</code> directly. Solder it in, with no socket. A faster oscillator may not work in every build. With the Hitachi RAM, the first VCS Board ran our tests clean at 2 MHz.'],
    ['U3', 'A pico9918', 'Its own firmware runs BIOS 1.x. <code>A1</code> reaches its <code>MODE1</code>, so a PICO9918 PRO running AC6502-PICOVDP, with a pin in its <code>MDE1</code> pad, runs BIOS 2.x.'],
    ['D1', 'BAT85', 'Always fit it: it is the only path from the pico9918\'s interrupt to <code>IRQB</code>.'],
    ['U2, D2, JP1', 'W65C22N, BAT85, JP1 left bridged', 'For a W65C22S, cut JP1.'],
    ['U6', 'ARMSID', 'It needs nothing at pin 28.'],
    ['J4, J5', 'Two RCA jacks', 'Both carry the SID\'s one output. Either alone gives all of it, so one can be left off.'],
    ['J6, J7, J11, J12', 'Nothing', 'Headers for a case with its own jacks, switch or LED. A standard build leaves them empty.'],
]


def vcs_board():
    a = f'''
{h2(None, "The VCS Board")}
<p>The whole VCS on one board: the Main Board, the Output Board and the Input Board's 65C22, without the keyboard controller. It needs no hand work, and it is all through-hole.</p>
{info("<b>The VCS Board Rev 1.0 is built and tested,</b> at 1 MHz, with BIOS 2.2.0 and a PICO9918 PRO.")}
{render('VCS', 'VCS Board', '1.0', width='88%')}
<div class="cap" style="text-align:center"><b>The VCS Board Rev 1.0,</b> rendered from its PCB.</div>
{warn("<b>Power:</b> a regulated 5 V DC supply, <b>center positive</b>, in the barrel jack, J8. It goes straight to the power switch, SW1, and nothing protects the board from a reversed supply.")}
<h3>The parts that matter</h3>
{table(["Where", "Fit", "Why"], VB_PARTS, ["80pt", "140pt", None])}
'''
    b = f'''
{h2(None, "The VCS Board: check it with the meter, with no power on")}
<p>Use the continuity beep, with every chip in its socket.</p>
{table(["From", "To", "What this checks", "Expect"], [
    ["U1 pin 8 (VCC)", "U1 pin 21 (GND)", "VCC and GND not shorted", "<b>No steady beep.</b> A short chirp is the capacitors charging"],
    ["U1 pin 8 (VCC)", "SW1 pin 1", "The CPU has power through the switch", "Beep"],
    ["D1, the banded end", "U3 pin 16", "D1 the right way round", "Beep"],
], ["96pt", "92pt", None, "150pt"])}
<div class="warn" style="margin-top:6pt"><b>A steady beep from VCC to GND:</b> don't power the board. Look for a chip in its socket the wrong way round, a solder bridge, or a part in the wrong holes.</div>
{h2(None, "The VCS Board: the programmed parts")}
{table(["Part", "Program it with", "How"], [
    ["U5, AT28C256", "BIOS 1.x, from the <code>v1.x</code> branch of AC6502-BIOS, the VCS's BIOS", "An EEPROM programmer, such as a TL866, before the chip goes in its socket"],
    ["U3, the pico9918", "Its own firmware, as it comes, for BIOS 1.x", "For BIOS 2.x: a PICO9918 PRO running AC6502-PICOVDP, set up as the AC6502-ACE firmware README's <i>Video card</i> section says"],
], ["96pt", "170pt", None])}
{h2(None, "The VCS Board: joysticks and a keyboard")}
<p>J1, PORT A, and J2, PORT B, are box headers, wired as the COB's GPIO Card's are. The default joystick is the <b>GPIO Helper</b> from AC6502-COB, with its D-pad and four buttons. Join its J1 (PORT A) to a port header with a 12-way ribbon cable, one helper for each player, and leave its J2 empty: that side and its eight LEDs are for experimenting with the 65C22, and the BIOS doesn't use them. The <b>Joystick Helper</b> takes a DB-9 stick instead. Both have their pull-ups. <code>JOY(1)</code> reads PORT B and <code>JOY(2)</code> PORT A. For a keyboard, add the COB's <b>Keyboard Encoder Helper</b>, which takes both ports.</p>
<p style="margin-top:4pt"><b>The plate:</b> the screws, the nylon standoffs, the one under the middle of the board included, and the feet are in <code>CAD/Drawings/VCS Single-Board Plate Mounting Drawing</code>.</p>
{h2(None, "The VCS Board: first power-on")}
{boxes("A VGA monitor on the pico9918's video adapter.", "No cartridge in the slot, J9, for the first run.", "The supply in J8. Switch on with SW1: the power LED, D3, lights.")}
<p>The screen shows the BIOS's start screen, <code>-- 6502 BIOS v1.9 --</code> and <code>ENTER=BASIC  ESC=MONITOR</code>, and the sound chip beeps. After about five seconds BASIC starts.</p>
{boxes("The reset button, SW3, brings back the start screen.", "With a keyboard: <code>PRINT PEEK(781)</code> prints <b>224</b>, the 65C22 (32), the SID (64) and the video chip (128).", "Switch off, fit a cartridge, and switch on: the cartridge's program starts in place of the start screen.")}
'''
    return [a, b]


def pages(G):
    p1 = f'''
<h1>VCS Rev 1.0: Build Guide</h1>
<p class="sub">How to build a VCS from Rev 1.0 boards. The Main Board 1.0 sets with jumpers what Rev 1.1 wires in, and the Output Board 1.0 needs one cut; the other boards need nothing beyond their parts lists. The VCS Board, the whole console on one board, has its own two pages at the end. Rev 1.1 makes these changes on the PCB.</p>
{changes_table([
    ("Optional: 10 kΩ at R4 and R10–R14 in place of 1 kΩ", "Main Board 1.0", "Nobody has to: the board runs with either"),
    ("Cartridges: two shunts on J5, or bridge JP3 and JP4", "Main Board 1.0", "Every board"),
    ("Power: bridge JP2, or a switch on J1", "Main Board 1.0", "Every board"),
    ("Clock: bridge JP6, or a switch on J6", "Main Board 1.0", "Every board"),
    ("Leave J8 empty, and J7, JP5, J2 and JP1 open", "Main Board 1.0", "Every board"),
    ("A box header at J10", "Main Board 1.0", "Every board"),
    ("Optional: D1 off and its pads bridged, for a full 5 V", "Main Board 1.0", "A machine that needs a full 5 V"),
    ("Cut JP1", "Output Board 1.0", "Every board"),
    ("Optional, untried: wire A1 to the pico9918's MODE1", "Output Board 1.0", "Only for BIOS 2.x"),
    ("Optional, untried: PS/2 pull-ups", "Input Board 1.0", "Nobody, with this repository's firmware"),
])}
{render('VCS', 'Main Board', '1.0', width='70%')}
<div class="cap" style="text-align:center"><b>The Main Board Rev 1.0,</b> rendered from its PCB.</div>
{warn("<b>Power:</b> a 5 V USB supply, into the Main Board's USB-C port, J3. D1 drops <code>VCC</code> to about 4.6 V on Rev 1.0; change 7 removes it.")}
'''
    parts = f'''
<h2>The parts that matter</h2>
{table(["Where", "Fit", "Why"], PARTS, ["104pt", "140pt", None])}
'''
    p4 = f'''
{h2(1, "Optional: 10 kΩ at R4 and R10–R14 on the Main Board")}
<p>These pull up the shared lines: <code>RESB</code>, <code>RDY</code>, <code>IRQB</code>, <code>NMIB</code>, <code>BE</code> and <code>SOB</code>. The boards came with 1 kΩ there and run with it. We recommend 10 kΩ, which the parts list has. 10 kΩ is a softer pull-up: a device that pulls <code>IRQB</code> low sinks 0.5 mA instead of 5 mA, and the W65C22's and W65C21's IRQ outputs are rated for 3.2 mA. R4 isn't part of the reset circuit's timing: the circuit only pulls <code>RESB</code> low, through Q1.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': r, 'grow': 1.2, 'at': 'left'} for r in ('R4', 'R10', 'R11', 'R12', 'R13', 'R14')], margin=5, size=3.2, max_h='2.6in'), "<b>Figure 1.</b> R4 and R10–R14 on the Main Board.")}</div>
<div>{boxes("If you make the change, all six read 10 kΩ (103 on an 0805 part) in place of 1 kΩ (102).")}</div></div>
'''
    p4 += f'''
{h2(2, "Main Board: cartridges, through J5 or JP3 and JP4")}
<p>Without these a cartridge can't take <code>$C000</code>–<code>$FFFF</code>, and the VCS always takes cartridges. Rev 1.1 wires bus pins 4 and 6 to <code>HRDB</code>. Either fit two shunts on J5, or bridge JP3 and JP4 with solder.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': 'J5', 'at': 'right'}, {'ref': 'JP3', 'at': 'left'}, {'ref': 'JP4', 'at': 'left'}], margin=3, size=1.3, max_h='1.8in'), "<b>Figure 2.</b> J5, and the solder jumpers JP3 and JP4.")}</div>
<div>{boxes("Two shunts on J5, or JP3 and JP4 bridged.")}</div></div>
'''
    p5 = f'''
{h2(3, "Main Board: power, through JP2 or a switch on J1")}
<p>Until one is done the board has no power. Rev 1.1 powers on when USB is plugged in. Bridge JP2 to power the VCS whenever USB is in, or wire a switch on a case to J1.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': 'JP2'}, {'ref': 'J1', 'at': 'below'}], margin=4, size=1.3), "<b>Figure 3.</b> JP2, and J1 for a switch.")}</div>
<div>{boxes("JP2 bridged, or a switch wired to J1.")}</div></div>
{h2(4, "Main Board: the clock, through JP6 or a switch on J6")}
<p>Until one is done there is no clock on <code>PHI2</code>. Rev 1.1's oscillator drives <code>PHI2</code> directly. Bridge JP6, or wire a switch to J6 to stop and start the clock.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': 'JP6'}, {'ref': 'J6', 'at': 'below'}], margin=4, size=1.3), "<b>Figure 4.</b> JP6, and J6 for a switch.")}</div>
<div>{boxes("JP6 bridged, or a switch wired to J6.")}</div></div>
'''
    p5 += f'''
{h2(5, "Main Board: leave J8 empty, and J7, JP5, J2 and JP1 open")}
<p>J8, <code>EXP EN</code>, would join CPU signals to the pins a cartridge grounds. J7 and JP5 are for an original 6502, not the 65C02. J2 and JP1 would let a program write the ROM, which R1 holds write-protected. Rev 1.1 has none of them.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': 'J8'}, {'ref': 'J7'}, {'ref': 'JP5', 'at': 'right'}, {'ref': 'J2'}, {'ref': 'JP1', 'at': 'right'}], margin=4, size=1.6), "<b>Figure 5.</b> J8, J7 and JP5, J2 and JP1: all left as they come.")}</div>
<div>{boxes("No shunts on J8, J7 or J2.", "JP5 and JP1 open.")}</div></div>
'''
    p6 = f'''
{h2(6, "Main Board: a box header at J10")}
<p>J10 is the 6502 BUS header. Rev 1.0's silkscreen shows a plain 2×20 header with the same holes; Rev 1.1's draws the box header. Fit the box header the parts list orders, with its notch toward the even-numbered pins.</p>
{boxes("J10 is a box header, notch toward the even-numbered pins.")}
{h2(7, "Optional: D1 off, for a full 5 V")}
<p>D1 is the 1N5819 that JLCPCB fits between the USB-C port and <code>VCC</code>. It drops <code>VCC</code> to about 4.6 V; Rev 1.1 has none. For a full 5 V, remove D1 and bridge its two pads with solder. Then power the machine from one USB port at a time: a board that feeds <code>VCC</code> from its own USB would otherwise feed back into the Main Board's USB supply.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('main', [{'ref': 'D1'}], margin=4, size=1.3), "<b>Figure 6.</b> D1, beside the USB-C port.")}</div>
<div>{boxes("D1 removed, and its two pads bridged.")}</div></div>
'''
    p6 += f'''
{h2(8, "Output Board: cut JP1")}
<p>The pico9918 drives its <code>/INT</code> high as well as low. D1 is meant to let it only pull <code>IRQB</code> (or <code>NMIB</code>, through J6) low, but JP1, a solder jumper bridged on the board as made, shorts across D1. Bridged, JP1 lets the pico9918 hold <code>IRQB</code> high against the Input Board's VIA, so the VIA's interrupts don't reach the 65C02. Rev 1.1 ships JP1 open.</p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('out', [{'ref': 'JP1'}, {'ref': 'D1', 'at': 'below', 'color': BLUE_}], margin=4, size=1.3), "<b>Figure 7.</b> JP1, across D1.")}</div>
<div>{boxes("Cut the trace between JP1's pads with a sharp blade.", "With the meter, power off: JP1's two pads no longer beep.")}</div></div>
'''
    p7 = f'''
{h2(9, "Optional, for BIOS 2.x: A1 to the pico9918's MODE1")}
<p>Rev 1.1 joins <code>A1</code> to U1 pin 11 (<code>MODE1</code>), which opens the pico9918's second port pair; with a PICO9918 PRO running AC6502-PICOVDP, a VCS can then run BIOS 2.x. A Rev 1.0's U1 pin 11 connects to nothing, but <code>A1</code> already reaches the SID, at U2 pin 10. Without the wire a VCS with a Rev 1.0 runs BIOS 1.x. <b>This wire hasn't been tried on a board yet.</b></p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('out', [{'pad': 'U2:10', 'label': 'U2 pin 10', 'at': 'below'}, {'pad': 'U1:11', 'label': 'U1 pin 11', 'at': 'above'}, {'wire': ('U2:10', 'U1:11')}], side='B', margin=4, size=1.6), "<b>Figure 8.</b> The wire on the underside, from U2 pin 10 (<code>A1</code>) to U1 pin 11 (<code>MODE1</code>), seen from below, so the board is mirrored.")}</div>
<div>{boxes("An insulated wire on the back from U2 pin 10 to U1 pin 11.", "With the meter, power off: U1 pin 11 beeps to U2 pin 10, and to neither U1 pin 10 nor pin 12.", "On the PICO9918 PRO, a header pin soldered into its <code>MDE1</code> pad, so <code>MODE1</code> reaches the module.", "JP1 cut, as change 8.")}</div></div>
{h2(10, "Optional, untried: the Input Board's PS/2 pull-ups")}
<p>Rev 1.1 adds R2 and R3, 10 kΩ pull-ups from <code>PS2CLK</code> and <code>PS2DATA</code> to VCC. A Rev 1.0 needs nothing with the IB Controller firmware from this repository, which ignores the false clock edges they guard against. To add them anyway, the same circuit: <b>untried.</b></p>
<div class="side" style="grid-template-columns:{W.split(':')[1]} 1fr"><div>{fig(marked('in', [{'pad': 'J3:5', 'label': '5: PS2CLK', 'at': 'above'}, {'pad': 'J3:4', 'label': '4: VCC', 'at': 'right'}, {'pad': 'J3:1', 'label': '1: PS2DATA', 'at': 'below'}], side='B', margin=4, size=1.4), "<b>Figure 9.</b> J3's pins on the underside, mirrored.")}</div>
<div>{boxes("An axial 10 kΩ (YAGEO MFR-12FTF52-10K) across J3 pins 5 and 4.", "Another across J3 pins 1 and 4.")}</div></div>
'''
    p8 = f'''
<h2>Check the Main Board with the meter, with no power on</h2>
{table(["From", "To", "What this checks", "Expect"], [
    ["U6 pin 8 (VCC)", "U6 pin 21 (GND)", "VCC and GND not shorted", "<b>No steady beep.</b> A short chirp is the capacitors charging"],
    ["JP2 pad 1", "JP2 pad 2", "Change 3: power", "Beep, if JP2 is bridged"],
    ["JP6 pad 1", "JP6 pad 2", "Change 4: the clock", "Beep, if JP6 is bridged"],
], ["86pt", "92pt", None, "150pt"])}
{programmed_and_power_on(G, "A 5 V USB supply in the Main Board's USB-C port, J3, and the switch on J1 on, if change 3 wired one.")}
'''
    return [p1, boards_page(G) + parts, jumpers_page(G), p4, p5, p6, p7, p8, *vcs_board()]
