import re,glob,collections,sys
sys.path.insert(0,'/home/user/study-site/build')
import repair
from repair import AR,norm,V
O=collections.Counter()
for f in glob.glob('/home/user/study-site/source/assess/ocr/*.txt'):
    t=norm(open(f).read()).replace('ً','')
    for w in AR.findall(t): O[w]+=1
ALL=collections.Counter(); 
for w,c in V.items(): ALL[w]+=c
for w,c in O.items(): ALL[w]+=c
FIX={'غر':'غير','عى':'على','تغرها':'تغيرها','مالمقصود':'ما المقصود','الاصطناعى':'الاصطناعي','الالى':'الآلي','التوليدى':'التوليدي','الثانى':'الثاني','النقدى':'النقدي','فى':'في','التى':'التي','الى':'إلى','ان':'أن'}
def issub(a,b):
    it=iter(b); return all(ch in it for ch in a)
def fixw(w):
    if w in FIX: return FIX[w]
    n=norm(w).replace('ً','')
    if n in ALL: return w
    cands=[c for c in ALL if 0<len(c)-len(n)<=3 and issub(n,c) and ALL[c]>=1 and len(n)>=2]
    cands=[c for c in cands if c[0]==n[0] or True]
    if not cands: return w
    best=max(cands,key=lambda c:(-(len(c)-len(n)),ALL[c]))
    return best if (n not in ALL) else w
def fix(s):
    s=repair.fix(s)
    return re.sub(r'[\u0621-\u0652]+',lambda m:m.group() if re.search(r'[\u064B-\u0652]',m.group()) else fixw(m.group()),s)
