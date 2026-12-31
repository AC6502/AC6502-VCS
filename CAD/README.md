# The VCS's case and printed parts

Laser-cut plates and top panels, and 3D-printed parts, for the VCS system.

**Board images** are in `CAD/Images/<Board>/Rev X/`, all on white, and show a board in up to three states. `Front.png` and `Back.png` show it fully populated, with every part fitted. `Front SMD.png` and `Back SMD.png` show it as it comes from the factory, with only the surface-mount parts JLCPCB fits (the parts its `bom.csv` gives an LCSC number); a board with none has no SMD images. `Front PCB.png` and `Back PCB.png` show the bare board with no parts. All are framed the same way, so each lines up with its `Front.png` or `Back.png`. Every image is a 3D render at the same size, with the black solder mask and white silkscreen the boards are made with.

**Photos** of real builds are in [`Images/Photos/`](../Images/Photos/), in a folder for each revision (`Images/Photos/Rev 1.0/`). A photo is named for the build it shows, never for the repository, with no commas in the name: `VCS with ROM Cart.png`. Wherever a photo is shown, its caption names the build and its revision, and says so when that build is no longer the one recommended. If the DOCS show a new photo, it also needs an entry in AC6502-DOCS `scripts/import-photos.mjs`.

**Top panels are versioned by board revision**, like `Hardware/`: `CAD/Tops/<Board>/Rev X/`. Each revision has its own complete folder, even when two revisions share the same files. `Parts/` holds the parts for a whole computer, not for one board, each in its own folder (`Parts/VCS Multi-Board Plate/`, `Parts/VCS Single-Board Plate/`, `Parts/Corner/`), so it isn't versioned; a part kept in more than one repository, such as the Corner, is the same file in each. `Drawings/` holds the drawings: each plate's mounting drawing and the parts' dimensioned drawings.

The VCS has a base plate for each way it's built. Each is a stack of three 3 mm acrylic layers.

- The **VCS Multi-Board Plate**, in [`CAD/Parts/VCS Multi-Board Plate/`](Parts/VCS%20Multi-Board%20Plate/), is for the three-board build, the Output Board, the Main Board and the Input Board: [mounting drawing](Drawings/VCS%20Multi-Board%20Plate%20Mounting%20Drawing.png) ([SVG](Drawings/VCS%20Multi-Board%20Plate%20Mounting%20Drawing.svg)), [dimensioned drawing](Drawings/VCS%20Multi-Board%20Plate%20Drawing.png) ([SVG](Drawings/VCS%20Multi-Board%20Plate%20Drawing.svg)).
- The **VCS Single-Board Plate**, in [`CAD/Parts/VCS Single-Board Plate/`](Parts/VCS%20Single-Board%20Plate/), is for the VCS Board: 230 × 120 mm, with holes for the board's four corners, the printed Corners and the nylon standoff under the middle of the board: [mounting drawing](Drawings/VCS%20Single-Board%20Plate%20Mounting%20Drawing.png) ([SVG](Drawings/VCS%20Single-Board%20Plate%20Mounting%20Drawing.svg)), [dimensioned drawing](Drawings/VCS%20Single-Board%20Plate%20Drawing.png) ([SVG](Drawings/VCS%20Single-Board%20Plate%20Drawing.svg)).

A plate's mounting drawing shows where the boards mount, with every hole's position and the hardware the build needs. Its dimensioned drawing is the plate as it is cut: its outline, every hole's position and size, and the material.

**The pico9918's video adapter** is held by a printed part, which depends on the board and on the adapter:

- On the **VCS Board**, whose back edge has the ACE Board's notch, the ACE's parts: the **VGA Adapter**, in `CAD/Parts/VGA Adapter/`, for the VGA adapter, or the **HDMI SCART Adapter**, in `CAD/Parts/HDMI SCART Adapter/`, in its place on the same screws, for the HDMI adapter (Digital A/V v1.1) or the SCART adapter (v1.3). The HDMI adapter is deeper than the notch, so it stands 5.5 mm past the board's edge.
- On the **Output Board**, 1.0 or 1.1, the COB VGA Card's parts, on the two M3 holes beside the notch in the board's edge: the **Card VGA Adapter**, in `CAD/Parts/Card VGA Adapter/`, under the board, for the VGA adapter v1.3, or the **Card HDMI SCART Adapter**, in `CAD/Parts/Card HDMI SCART Adapter/`, on top of the board, for the HDMI or SCART adapter.

The HDMI and SCART adapters have the same screw holes, so one part holds either. All four parts have been printed and fitted, the HDMI SCART parts with the HDMI adapter. The SCART adapter hasn't been tried in them.

The **Cart Shell**, in `CAD/Parts/Cart Shell/`, is a printed case for a cart, in two halves ([drawing](Drawings/Cart%20Shell%20Drawing.png), [`Cart Shell Back.stl`](Parts/Cart%20Shell/Cart%20Shell%20Back.stl), [`Cart Shell Front.stl`](Parts/Cart%20Shell/Cart%20Shell%20Front.stl)). It fits every revision of the ROM Cart and the Flash Cart. Lay the cart in the back half, component side up, with its two small holes on the pins; press the front half on until the snap tabs at the sides catch; and drive two M2.5 × 12 countersunk self-tapping screws in from the back, through the cart's two large holes. They cut their own thread, so there are no nuts. Print each half with its outside face down, with support under the sleeve. Closed, it's 89 × 61.95 × 25 mm. A cutout along the back half's lower edge, 61 mm long, 2.5 mm deep and 2.5 mm high, clears the plug of a ribbon cable in the bus header beside the slot, which is on the back's side on the ACE, the Main Board and the VCS Board. **Test-fitted:** it has been printed, and every dimension fits, the label's groove included. The back half with the cutout was printed on 2026-12-16 and clears the plug beside the slot.

A **cartridge label** is 76.2 × 38.1 mm (3 × 1½ inches) with 3 mm corners, and goes inside the groove in the front half. The [label template](Parts/Cart%20Shell/Cart%20Label%20Template.pdf) ([SVG](Parts/Cart%20Shell/Cart%20Label%20Template.svg)) shows where to cut, how far to run the background past the cut, and where to keep the words.

The white strip along the label's bottom edge is for the **cartridge symbols**, in [`CAD/Parts/Cart Shell/Symbols/`](Parts/Cart%20Shell/Symbols/): tiles, 7.2 mm square, that say what hardware the program expects. Center them in the strip, 0.6 mm apart; nine fit. They come in three styles:

- **Solid** (`SID.svg`): the program needs it.
- **Outline** (`SID outline.svg`): the program uses it if it's fitted, and works without it.
- **Joined** (`JOY or KEY.svg`): any one of them will do. `TMS or VDP or SER.svg` is for a program that needs a console: a screen on either video card, or the serial port.

| Symbol | What the program expects |
|---|---|
| `1 MHZ`, `2 MHZ` | Requires 1 MHz, or requires 2 MHz. No clock symbol means it was made for 1 MHz, the standard speed; the two joined mean it was tested at both. |
| `TMS`, `VDP` | A TMS9918A with BIOS 1.x, or an AC6502-PICOVDP with BIOS 2.x |
| `BIOS 1.6` to `BIOS 2.3` | That BIOS release, or a later one with the same first number. Only for a program that needs it. |
| `RAM 256`, `RAM 512` | Banked RAM: the low window, or both windows, each with its own bank latch. It isn't the size of a Flash Cart. |
| `RTC` | The real-time clock, or its NVRAM |
| `CF` | Storage: a CompactFlash card, or an SD card that the BIOS sees as one |
| `SER` | The serial port |
| `SID` | Sound |
| `JOY`, `KEY` | A joystick, or a keyboard |
| `PAD` | A pair of paddles, on a Paddle Helper. The symbol beside it says what reads them: `SID` for the SID, or `VIA` for the helper's own chip on a GPIO port. |
| `VIA` | A circuit of your own on the VIA's ports |

The **printed parts** of the computer: the **Corner** ([drawing](Drawings/Corner%20Drawing.png), [STL](Parts/Corner/Corner.stl)), the **Reset Button** ([drawing](Drawings/Reset%20Button%20Drawing.png), [STL](Parts/Reset%20Button/Reset%20Button.stl)), the **SMD Reset Button** ([drawing](Drawings/SMD%20Reset%20Button%20Drawing.png); its STL is made once its drawing is approved), over the Main Board's low surface-mount reset button, the **Center Support** ([drawing](Drawings/Center%20Support%20Drawing.png), [STL](Parts/Center%20Support/Center%20Support.stl)), the **Center Support Retainer** ([drawing](Drawings/Center%20Support%20Retainer%20Drawing.png), [STL](Parts/Center%20Support/Center%20Support%20Retainer.stl)) the **VGA Adapter** ([drawing](Drawings/VGA%20Adapter%20Drawing.png), [STL](Parts/VGA%20Adapter/VGA%20Adapter.stl)), the **HDMI SCART Adapter** ([drawing](Drawings/HDMI%20SCART%20Adapter%20Drawing.png), [STL](Parts/HDMI%20SCART%20Adapter/HDMI%20SCART%20Adapter.stl)), the **Card VGA Adapter** ([drawing](Drawings/Card%20VGA%20Adapter%20Drawing.png), [STL](Parts/Card%20VGA%20Adapter/Card%20VGA%20Adapter.stl)) and the **Card HDMI SCART Adapter** ([drawing](Drawings/Card%20HDMI%20SCART%20Adapter%20Drawing.png), [STL](Parts/Card%20HDMI%20SCART%20Adapter/Card%20HDMI%20SCART%20Adapter.stl)). Each is made from the data file beside its STL, which lists its shape step by step.

**Each plate's data** is a file beside its cut file (`<Plate>.json`): which boards go on the plate, at which revision, where each sits and which way round, and where the printed parts go. Each top's data is a file beside its cut file (`<Board> Top.json`, or an enclosure's `Top.json`): the top as it is cut, opening by opening, and when its drawing was approved. Each board's outline, holes and parts are in `CAD/Boards/`, measured once by `forge measure "Board/Rev"`. `forge make NAME` makes a part's cut file, STL, mock-up and drawing from that data. Edit the data, not the generated files. Beside each top is its mock-up, `<Board> Top Mockup.png`: the board rendered from above, to scale, with the top drawn over it as frosted acrylic, to see how the top lines up before cutting it. The SVGs are what a laser cutter takes. Beside each is its STL, the same part as one 3 mm layer, for a builder who prints the plate or a top instead (stretch it in the slicer for a thicker part). LightBurn and slicer files (`.lbrn2`, `.3mf`, `.bgcode`) are set up for one maker's machines and aren't kept in this repository.
