"""Fill every bank of the linked BankTest .crt except the fixed one with a pattern
unique to that bank, and print the sum BankTest should report for each bank value.
Usage: make-image.py <linked.crt> <out.crt> <expected.txt>"""
import random, sys, zlib

src, out, exp = sys.argv[1:4]
d = bytearray(open(src, 'rb').read())
assert len(d) == 0x100000, len(d)

BANK = 0x2000
FIXED = 0x3F  # U1's last bank: code and vectors, left as linked


def offset(value):
    """File offset of bank value $00-$7F: U1 is the first half, U2 the second."""
    chip, bank = value >> 6, value & 0x3F
    return chip * 0x80000 + bank * BANK


for value in range(0x80):
    if value == FIXED:
        continue
    base = offset(value)
    rng = random.Random(0xF1C2 + value)  # pseudo-random but fixed: same image every build
    d[base:base + BANK] = bytes(rng.randrange(256) for _ in range(BANK))

sums = {v: sum(d[offset(v):offset(v) + BANK]) & 0xFFFF for v in range(0x80)}
dupes = len(sums) - len(set(sums.values()))
open(out, 'wb').write(d)
with open(exp, 'w') as f:
    for v in range(0x80):
        f.write(f'{v:02X} {sums[v]:04X}\n')
print(f'{out}: crc32 {zlib.crc32(d):08x}, {dupes} duplicate sums among 128 banks')
