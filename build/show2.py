import sys;sys.path.insert(0,'/home/user/study-site/build')
import qfinal
U=int(sys.argv[1]);L=int(sys.argv[2])
for y in qfinal.get():
    if y['unit']==U and y['lesson']==L:
        k=(y['form'] or '')+y['type'][0]+str(y['n']) if y['part']=='weekly' else f"{y['part'][0]}{y['period']}{y['type'][0]}{y['n']}"
        print(f"[{'w' if y['part']=='weekly' else ''}{k}|p{y['page']}|{y.get('etype') or y.get('mtype') or ''}]",y['stem'],('\n   '+' | '.join(f"{a}:{b}" for a,b in zip('أبجد',y['options']))) if y['type']=='mcq' else '')
