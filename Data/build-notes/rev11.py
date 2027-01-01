"""The VCS Rev 1.1 build guide: the Main Board, Input Board and Output Board at Rev 1.1, the ROM Cart 1.1, the Flash
Cart 1.1 and the Flash Helper 1.1. Rev 1.1 needs no hand work, so the guide gives the parts that matter, the jumpers,
the programmed parts, the meter check and the first power-on. forge's build-notes/guides.py builds it into
Docs/Build Guide/Rev 1.1/VCS Build Guide.pdf."""
from guide import *  # noqa: F401,F403
from _vcs_common import boards_page, jumpers_page, programmed_and_power_on

GUIDE = {
    'computer': 'VCS',
    'rev': '1.1',
    'boards': [('VCS', 'Main Board', '1.1'), ('VCS', 'Input Board', '1.1'), ('VCS', 'Output Board', '1.1'),
               ('VCS', 'ROM Cart', '1.1'), ('VCS', 'Flash Cart', '1.1'), ('VCS', 'Flash Helper', '1.1')],
    'svgs': {},
}

NONE_ = none("<b>Hand work: none.</b> Build each board from its Rev 1.1 parts list in <code>BOM.md</code>, set the jumpers in the jumper table, and program the parts on the last page. The Main Board 1.1 wires in what Rev 1.0 sets with jumpers, and its pull-ups are 10 kΩ.")
NOT_MADE = info("<b>No Rev 1.1 board has been made yet.</b> This guide comes from Rev 1.1's files and the tested Rev 1.0 boards they copy. Each board's label, on page 2, says how far it is proven.")
PARTS = [
    ['Main Board U2, the RAM', 'Hitachi HM62256LP-70, from Jameco (82472)', 'The parts list orders it, and the silkscreen names it. Don\'t substitute an Alliance AS6C62256: it has misread on the family\'s machines.'],
    ['Main Board U6, X1', 'W65C02S, and a 1 MHz can', 'The VCS runs at 1 MHz. The can drives <code>PHI2</code> directly. A faster oscillator may not work in every build. With the Hitachi RAM, a Main Board Rev 1.0 ran our tests clean at 2 MHz, in a KIM.'],
    ['Output Board U2', 'ARMSID', 'Rev 1.1 has no <code>VDD</code> header: the ARMSID needs nothing at pin 28.'],
    ['Output Board J2, J3', 'Two RCA jacks', 'Both carry the SID\'s one output, so a stereo amplifier\'s two inputs each get the sound. Either alone gives all of it, so one can be left off.'],
    ['Output Board U1', 'A pico9918', 'Its own firmware runs BIOS 1.x. Rev 1.1 wires <code>A1</code> to its <code>MODE1</code>, so a PICO9918 PRO running AC6502-PICOVDP, with a pin in its <code>MDE1</code> pad, runs BIOS 2.x. JP1 ships open, so its interrupt passes only through D1.'],
    ['Input Board U2', 'ATmega1284', 'R2 and R3, 10 kΩ pull-ups on the PS/2 lines, are fitted on Rev 1.1.'],
    ['ROM Cart U1', 'AT28C256, or an AT27C256', 'JP1 and JP2 ship bridged on <code>28C</code>. For an AT27C256 (AT27C256R-70PU), cut both between pads 1 and 2, check with a meter, and bridge pads 2 and 3 (<code>27C</code>). Never fit an AT28C256 on <code>27C</code>: a write to the cart\'s addresses could overwrite it.'],
]


def pages(G):
    p1 = f'''
<h1>VCS Rev 1.1: Build Guide</h1>
<p class="sub">How to build a VCS from Rev 1.1 boards. Rev 1.1 makes on its PCBs every change the Rev 1.0 guide makes by hand: the Main Board powers on when USB is plugged in, its clock and cartridge lines are wired, and the Output Board's interrupt jumper ships open.</p>
{NONE_}
{NOT_MADE}
{render('VCS', 'Main Board', '1.1', width='70%')}
<div class="cap" style="text-align:center"><b>The Main Board Rev 1.1,</b> rendered from its PCB.</div>
{warn("<b>Power:</b> a 5 V USB supply, into the Main Board's USB-C port, J3. Rev 1.1 has no diode in the power path, so <code>VCC</code> gets the full 5 V. Power the machine from one USB port at a time.")}
'''
    parts = f'''
<h2>The parts that matter</h2>
{table(["Where", "Fit", "Why"], PARTS, ["104pt", "140pt", None])}
'''
    last = f'''
<h2>Check the Main Board with the meter, with no power on</h2>
{table(["From", "To", "What this checks", "Expect"], [
    ["U6 pin 8 (VCC)", "U6 pin 21 (GND)", "VCC and GND not shorted", "<b>No steady beep.</b> A short chirp is the capacitors charging"],
], ["86pt", "92pt", None, "150pt"])}
{programmed_and_power_on(G, "A 5 V USB supply in the Main Board's USB-C port, J3: Rev 1.1 powers on when it is plugged in.")}
'''
    return [p1, boards_page(G) + parts, jumpers_page(G), last]
