> **Moved 2026-11-28.** The bring-up's record is now in the repositories: the Flash Helper's session in AC6502-VCS `Bench/LOG.md` (2026-11-09), with these scripts, the diagnostic firmware and the bank test's sources in `Bench/tools/flash-cart-bringup/`; the runs on the ACE in AC6502-ACE `Bench/LOG.md` (2026-11-09), their captures in `logs/2026-11-09-flash-cart/`. The cart images stay here.

# Flash Cart bring-up, 2026-11-09

Working files from the first silicon session. Not in any repo.

- `fhdiag/` is the FH Programmer with three diagnostic commands added to `src/protocol.cpp`: `$40` runs a list
  of raw bus operations (write, read, `RESB` pulse, delay, held write, held read), and `$41` measures the Mega's supply
  against the 1.1 V bandgap. Build and upload it with `pio run -t upload` from that folder. Put the normal firmware back
  afterwards from AC6502-VCS `Firmware/FH Programmer`.
- `scripts/` holds the host-side tests. Run them from AC6502-VCS `Firmware/FH Programmer/host/src`, because they import
  `session.js` from the current directory. Most need the diagnostic firmware; their first lines say which. Some name the
  serial port directly, so check it first.
- `flash-cart-u1.html` is the pin map that was published as an artifact; `gen.py` and `page.tpl.html` build it.

See `PLAN.md` P2.2, *Bench notes*, for what was found.
