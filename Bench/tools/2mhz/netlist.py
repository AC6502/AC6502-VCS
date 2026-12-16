# For Bench/2MHZ.md (2026-12-16); how to run it is in README.md here.
import sys,xml.etree.ElementTree as ET
f=sys.argv[1]
r=ET.parse(f).getroot()
comps={c.get('ref'):c.findtext('value') for c in r.iter('comp')}
nets={}
pins={}
for n in r.iter('net'):
    nm=n.get('name')
    nets[nm]=[(x.get('ref'),x.get('pin'),x.get('pinfunction') or '') for x in n.iter('node')]
    for ref,p,fn in nets[nm]: pins.setdefault(ref,{})[p]=(nm,fn)
mode=sys.argv[2]
if mode=='comps':
    for k in sorted(comps): print(k,comps[k])
elif mode=='part':
    for ref in sys.argv[3:]:
        print('==',ref,comps.get(ref))
        for p in sorted(pins.get(ref,{}),key=lambda s:int(s) if s.isdigit() else 999):
            nm,fn=pins[ref][p]; print(f'  {p:>3} {fn:<10} {nm:<20}', ' '.join(f'{a}.{b}' for a,b,c in nets[nm] if a!=ref)[:200])
elif mode=='net':
    import re
    for nm in nets:
        if any(re.fullmatch(s,nm.lstrip('/')) for s in sys.argv[3:]):
            print(nm, ' '.join(f'{a}.{b}({c};{comps.get(a)})' for a,b,c in nets[nm]))