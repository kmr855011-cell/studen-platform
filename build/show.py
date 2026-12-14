import sys;sys.path.insert(0,'/home/user/study-site/build')
import qfinal
L=int(sys.argv[1]);P=sys.argv[2]
for y in qfinal.get():
    if y['lesson']==L and y['part']==P:
        print(f"[{y['form'] or ''}{y['type'][0]}{y['n']}|p{y['page']}]",y['stem'],('\n   '+' | '.join(f"{k}:{v}" for k,v in zip('أبجد',y['options']))) if y['type']=='mcq' else '')
