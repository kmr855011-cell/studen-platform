import json,re
def clean(s):
    s=re.sub(r'⟦\|⟧','',s)
    s=re.sub(r'\s*\d*\s*الفصل الدراس[يى] الأول\s*','',s)
    s=s.replace('ـ','')
    s=s.replace(' و»',' و«')
    s=re.sub(r'\)\s*([^()]{1,90}?)\s*\(',lambda m:'('+m.group(1).strip()+')',s)
    s=re.sub(r'([\u0621-\u064AA-Za-z؟])\(',r'\1 (',s)
    s=re.sub(r'\.?\s*الصف الثان[يى] الثانوي\s*\d*','',s)
    s=re.sub(r'[ \t]+',' ',s).strip()
    s=re.sub(r'ا([.،\s]*)ً',lambda m:'ًا'+m.group(1),s)
    s=re.sub(r'\s+([.،؟:)])',r'\1',s)
    return s
def opts(raw):
    t=' '.join(raw)
    t=clean(t)
    parts=re.split(r'(?:^|\s)([أبجد])(?:\s*-\s*|\s+)',t)
    out={};
    i=1
    while i<len(parts)-1:
        out[parts[i]]=parts[i+1].strip(' .');i+=2
    return [out.get(k,'') for k in 'أبجد']
def load(unit=1):
    q=json.load(open('/home/user/study-site/source/assess/questions.json'))
    r=[]
    for x in q:
        if x['unit']!=unit: continue
        y=dict(x);y['stem']=clean(x['stem'])
        if x['type']=='mcq': y['options']=opts(x['opts'])
        r.append(y)
    return r
if __name__=='__main__':
    import sys
    L=int(sys.argv[1]);P=sys.argv[2]
    for y in load():
        if y['lesson']==L and y['part']==P:
            print(f"[{y['form'] or ''}{y['type'][0]}{y['n']}|p{y['page']}]",y['stem'],('\n   '+' | '.join(f"{k}:{v}" for k,v in zip('أبجد',y['options']))) if y['type']=='mcq' else '')
