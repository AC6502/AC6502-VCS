# For Bench/2MHZ.md (2026-12-16); how to run it is in README.md here.
import sys, re, math, heapq
def parse(s):
    toks = re.findall(r'\(|\)|"(?:[^"\\]|\\.)*"|[^\s()]+', s)
    stack=[[]]
    for t in toks:
        if t=='(':
            stack.append([])
        elif t==')':
            x=stack.pop(); stack[-1].append(x)
        else:
            stack[-1].append(t[1:-1] if t.startswith('"') else t)
    return stack[0][0]
def find(n,key): return [c for c in n if isinstance(c,list) and c and c[0]==key]
def one(n,key):
    r=find(n,key); return r[0] if r else None
pcb=parse(open(sys.argv[1]).read())
netnames={c[1]:c[2] for c in find(pcb,'net') if len(c)>2}
NN=lambda x: netnames.get(x,x)
fps={}
pads=[]  # (ref,pin,net,x,y,layer-ish,size)
for fp in find(pcb,'footprint'):
    at=one(fp,'at'); fx,fy=float(at[1]),float(at[2]); rot=float(at[3]) if len(at)>3 else 0.0
    ref=None
    for p in find(fp,'property'):
        if p[1]=='Reference': ref=p[2]
    if ref is None:
        ft=find(fp,'fp_text'); ref=[f[2] for f in ft if f[1]=='reference'][0]
    layer=one(fp,'layer')[1]
    fps[ref]=(fx,fy,rot,layer)
    for pd in find(fp,'pad'):
        pat=one(pd,'at'); px,py=float(pat[1]),float(pat[2])
        r=math.radians(-rot)  # KiCad rotation
        x=fx+px*math.cos(r)-py*math.sin(r); y=fy+px*math.sin(r)+py*math.cos(r)
        net=one(pd,'net'); sz=one(pd,'size')
        pads.append((ref,pd[1],NN(net[1]) if net else None,x,y,pd[2],float(sz[1]) if sz else 1.0, float(sz[2]) if sz else 1.0))
segs=[]
for s in find(pcb,'segment'):
    a=one(s,'start'); b=one(s,'end'); n=NN(one(s,'net')[1])
    segs.append((float(a[1]),float(a[2]),float(b[1]),float(b[2]),n,one(s,'layer')[1],float(one(s,'width')[1])))
vias=[(float(one(v,'at')[1]),float(one(v,'at')[2]),NN(one(v,'net')[1])) for v in find(pcb,'via')]
zones=[(NN(one(z,'net')[1]) if one(z,'net') else None, [l for l in (one(z,'layer') or one(z,'layers'))[1:]]) for z in find(pcb,'zone')]
mode=sys.argv[2]
if mode=='zones': print(zones); sys.exit()
if mode=='fp':
    for r in sys.argv[3:]: print(r, fps.get(r))
    sys.exit()
net=sys.argv[3]
S=[s for s in segs if s[4]==net]; P=[p for p in pads if p[2]==net]; V=[v for v in vias if v[2]==net]
key=lambda x,y:(round(x,2),round(y,2))
G={}
def add(a,b,w):
    G.setdefault(a,[]).append((b,w)); G.setdefault(b,[]).append((a,w))
layerlen={}
for x1,y1,x2,y2,n,l,w in S:
    L=math.hypot(x2-x1,y2-y1); add(key(x1,y1),key(x2,y2),L); layerlen[l]=layerlen.get(l,0)+L
pts=set(G)
for p in P:
    k=('PAD',p[0],p[1]); 
    for q in pts:
        if abs(q[0]-p[3])<=p[6]/2+0.05 and abs(q[1]-p[4])<=p[7]/2+0.05: add(k,q,0)
for v in V:
    for q in pts:
        if math.hypot(q[0]-v[0],q[1]-v[1])<0.3: add(('VIA',v[0],v[1]),q,0)
print('net',net,'segments',len(S),'total length mm %.1f'%sum(layerlen.values()),{k:round(v,1) for k,v in layerlen.items()},'vias',len(V))
src=('PAD',sys.argv[4],sys.argv[5]) if len(sys.argv)>5 else None
if src:
    D={src:0}; h=[(0,src)]
    while h:
        d,u=heapq.heappop(h)
        if d>D.get(u,1e9): continue
        for v,w in G.get(u,[]):
            if d+w<D.get(v,1e9): D[v]=d+w; heapq.heappush(h,(d+w,v))
    for p in P:
        k=('PAD',p[0],p[1]); print('  %-4s %-4s %s'%(p[0],p[1], ('%.1f mm'%D[k]) if k in D else 'NOT REACHED'))