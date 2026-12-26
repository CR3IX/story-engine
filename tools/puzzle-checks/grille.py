import random,sys
N=6
def rot(c): r,k=c; return (k, N-1-r)   # clockwise 90 deg
def orbits():
    seen=set(); out=[]
    for r in range(N):
        for k in range(N):
            if (r,k) in seen: continue
            o=[(r,k)]; c=(r,k)
            for _ in range(3): c=rot(c); o.append(c)
            seen|=set(o); out.append(o)
    return out
def make(msgs,seed):
    random.seed(seed)
    holes=[random.choice(o) for o in orbits()]
    grid=[['?']*N for _ in range(N)]
    cur=holes[:]
    for msg in msgs:
        cells=sorted(cur)
        assert len(msg)==9
        for (r,k),ch in zip(cells,msg): grid[r][k]=ch
        cur=[rot(c) for c in cur]
    return holes,grid
msgs=sys.argv[2:]; seed=int(sys.argv[1])
holes,grid=make(msgs,seed)
mask=[['.']*N for _ in range(N)]
for r,k in holes: mask[r][k]='O'
for a,b in zip(mask,grid): print(''.join(a),'   ',' '.join(b))
# verify
cur=holes[:]
for msg in msgs:
    got=''.join(grid[r][k] for r,k in sorted(cur)); print(got, got==msg); cur=[rot(c) for c in cur]
