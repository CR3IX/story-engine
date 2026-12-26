import sys,json
# args: json spec {n, rows, cols, blocked, must, start, end(optional; None=loop)}
spec=json.loads(open(sys.argv[1]).read())
n=spec['n']; R=spec['rows']; C=spec['cols']
blocked={tuple(x) for x in spec.get('blocked',[])}
must={tuple(x) for x in spec.get('must',[])}
start=tuple(spec['start']); ANY=spec.get('end')=='any'
end=None if ANY or not spec.get('end') else tuple(spec['end'])
rc=[0]*n; cc=[0]*n; sols=[]
path=[start]; used={start}; rc[start[0]]+=1; cc[start[1]]+=1
def ok_partial():
    return all(rc[i]<=R[i] for i in range(n)) and all(cc[i]<=C[i] for i in range(n))
def done():
    return rc==R and cc==C and must<=used
def nb(c):
    r,k=c
    for dr,dk in((1,0),(-1,0),(0,1),(0,-1)):
        a,b=r+dr,k+dk
        if 0<=a<n and 0<=b<n and (a,b) not in blocked: yield (a,b)
def dfs(c):
    if len(sols)>50: return
    for x in nb(c):
        if end is None and not ANY and x==start and len(path)>=4:
            if done(): sols.append(path[:])
            continue
        if x in used: continue
        # no touching: simple path in cell graph; disallow adjacency to earlier path cells (except prev) to avoid ambiguous routes
        used.add(x); path.append(x); rc[x[0]]+=1; cc[x[1]]+=1
        if ok_partial():
            if ANY:
                if done(): sols.append(path[:])
                dfs(x)
            elif end is not None and x==end:
                if done(): sols.append(path[:])
            else: dfs(x)
        used.discard(x); path.pop(); rc[x[0]]-=1; cc[x[1]]-=1
dfs(start)
print("solutions:",len(sols)); print("distinct cell sets:",len({frozenset(x) for x in sols}))
for s in sols[:3]:
    g=[['.']*n for _ in range(n)]
    for b in blocked: g[b[0]][b[1]]='~'
    for i,(r,k) in enumerate(s): g[r][k]='#'
    for row in g: print(''.join(row))
    print()
