import re, sys, collections
raw = open(sys.argv[1], 'rb').read().decode('latin1')
runs = raw.split('READ-TWICE TEST')
which = int(sys.argv[2]) if len(sys.argv) > 2 else -1
seg = runs[which]
errs = re.findall(r'! ([0-9A-F]{2}) ([0-9A-F]{4}) ([0-9A-F]{2}) ([0-9A-F]{2})', seg)
passes = re.findall(r'P ([0-9A-F]{4}) I (\d) ([0-9A-F]{4})', seg)
print(f'run {which} of {len(runs)-1}: passes {len(passes)}, mismatches {len(errs)}')
for m in '01':
    p = [int(e, 16) for _, i, e in passes if i == m]
    print(f'  IRQs {"on " if m == "1" else "off"}: {len(p)} passes, {sum(p)} errors')
print('  pages:', dict(collections.Counter(a[:2] for _, a, _, _ in errs).most_common()))
print('  chips:', dict(collections.Counter('U1' if int(b, 16) < 0x40 else 'U2' for b, _, _, _ in errs)))
