import re,glob,json,collections
AR=re.compile(r'[ء-ي]+')
def norm(w): return re.sub(r'[ً-ْـ]','',w)
V=collections.Counter()
for f in glob.glob('/home/user/study-site/source/book-text/*.txt'):
    for w in AR.findall(norm(open(f).read())): V[w]+=1
PRE=['','و','ب','ل','ال','وال','بال','لل','ف','فال','كال','ك','س','وب','ول']
def known(w):
    if V[w]>=1: return True
    for p in PRE:
        if p and w.startswith(p) and V[w[len(p):]]>=1 and len(w)-len(p)>=3: return True
    return False
INS='يمنلتوا'
def fixword(w):
    if known(w) or len(w)<3: return w
    c=set()
    for i in range(1,len(w)+1):
        for ch in INS:
            x=w[:i]+ch+w[i:]
            if known(x): c.add(x)
    if len(c)>=1:
        return max(c,key=lambda x:(V[x] if V[x] else max((V[x[len(p):]] for p in PRE if p and x.startswith(p)),default=0)))
    return w
def fix(s):
    s=norm(s) if False else s
    # join split words
    toks=re.split(r'(\s+)',s)
    out=[];i=0
    words=[t for t in toks]
    res=[]
    j=0
    while j<len(toks):
        t=toks[j]
        if AR.fullmatch(norm(t) or 'x') and j+2<len(toks) and toks[j+1].strip()=='' and AR.fullmatch(norm(toks[j+2]) or 'x'):
            a,b=norm(t),norm(toks[j+2])
            if not known(a) or not known(b):
                if known(a+b) :
                    res.append(t+toks[j+2]);j+=3;continue
        res.append(t);j+=1
    s=''.join(res)
    s=re.sub(r'[ء-يً-ْ]+',lambda m:fixword(m.group()) if not re.search(r'[ً-ْ]',m.group()) else m.group(),s)
    return s
