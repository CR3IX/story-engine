import sys, itertools
def clues(line):
    out=[];c=0
    for v in line:
        if v: c+=1
        elif c: out.append(c); c=0
    if c: out.append(c)
    return out or [0]
def gen(cl,n):
    if cl==[0]:
        yield [0]*n; return
    def rec(i,pos):
        if i==len(cl):
            yield [0]*(n-pos); return
        for s in range(pos, n-(sum(cl[i:])+len(cl)-i-1)+1):
            head=[0]*(s-pos)+[1]*cl[i]
            if i<len(cl)-1: head+= [0]
            for rest in rec(i+1, s+cl[i]+(1 if i<len(cl)-1 else 0)):
                yield head+rest
    yield from rec(0,0)
def solve(rc,cc,n,m,limit=2):
    rows=[list(gen(c,m)) for c in rc]; cols=[list(gen(c,n)) for c in cc]
    sols=[]
    grid=[[None]*m for _ in range(n)]
    def prop(rows,cols):
        changed=True
        while changed:
            changed=False
            for i in range(n):
                rows[i]=[r for r in rows[i] if all(grid[i][j] is None or grid[i][j]==r[j] for j in range(m))]
                if not rows[i]: return False
                for j in range(m):
                    if grid[i][j] is None:
                        vs={r[j] for r in rows[i]}
                        if len(vs)==1: grid[i][j]=vs.pop(); changed=True
            for j in range(m):
                cols[j]=[c for c in cols[j] if all(grid[i][j] is None or grid[i][j]==c[i] for i in range(n))]
                if not cols[j]: return False
                for i in range(n):
                    if grid[i][j] is None:
                        vs={c[i] for c in cols[j]}
                        if len(vs)==1: grid[i][j]=vs.pop(); changed=True
        return True
    def rec(rows,cols):
        nonlocal grid
        saved=[r[:] for r in grid]
        if not prop(rows,cols):
            grid=saved; return
        cell=next(((i,j) for i in range(n) for j in range(m) if grid[i][j] is None),None)
        if cell is None:
            sols.append([r[:] for r in grid]); grid=saved; return
        i,j=cell
        for v in (1,0):
            if len(sols)>=limit: break
            g2=[r[:] for r in grid]; grid[i][j]=v
            rec([r[:] for r in rows],[c[:] for c in cols])
            grid=g2
        grid=saved
    rec(rows,cols)
    return sols
pic=[l for l in open(sys.argv[1]).read().split('\n') if l]
g=[[1 if ch=='#' else 0 for ch in l] for l in pic]
n=len(g); m=len(g[0])
rc=[clues(r) for r in g]; cc=[clues([g[i][j] for i in range(n)]) for j in range(m)]
s=solve(rc,cc,n,m)
print("solutions:",len(s))
print("rows:", ' | '.join(' '.join(map(str,c)) for c in rc))
print("cols:", ' | '.join(' '.join(map(str,c)) for c in cc))
if len(s)>1:
    for r1,r2 in zip(s[0],s[1]): print(''.join('#' if v else '.' for v in r1),'  ',''.join('#' if v else '.' for v in r2))
