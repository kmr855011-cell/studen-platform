import sys,re,json
sys.path.insert(0,'/home/user/study-site/build')
import repair2,clean_q
PATCH=json.load(open('/home/user/study-site/build/patch.json')) if __import__('os').path.exists('/home/user/study-site/build/patch.json') else {}
def get(unit=None):
    out=[]
    for y in (clean_q.load(unit) if unit else sum([clean_q.load(u) for u in (1,2,3,4)],[])):
        y['stem']=repair2.fix(y['stem'])
        if y['type']=='mcq': y['options']=[repair2.fix(o) for o in y['options']]
        for k,v in PATCH.items():
            y['stem']=y['stem'].replace(k,v); y['options']=[o.replace(k,v) for o in y.get('options',[])]
        out.append(y)
    return out
