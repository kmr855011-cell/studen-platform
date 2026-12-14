import sys,json,os,re,importlib
sys.path.insert(0,'/home/user/study-site/build');sys.path.insert(0,'/home/user/study-site/build/content')
import qfinal
ROOT='/home/user/study-site'
OUT=ROOT+'/docs/data'
os.makedirs(OUT+'/json',exist_ok=True)
cur={c:json.load(open(f'{ROOT}/curriculum/ch{c}.json')) for c in (1,2,3,4)}
def write(name,obj):
    s=json.dumps(obj,ensure_ascii=False,indent=1)
    open(f'{OUT}/json/{name}.json','w').write(s)
    open(f'{OUT}/{name}.js','w').write(f"window.DATA=window.DATA||{{}};window.DATA[{json.dumps(name)}]={json.dumps(obj,ensure_ascii=False)};")
manifest={"chapters":[]}
for c in (1,2,3,4):
    ch=cur[c]['chapter']
    manifest["chapters"].append({"id":c,"title":ch['title'],"pages":ch['pages'],"ready":all(os.path.exists(f'{ROOT}/build/content/l{l["id"].replace("-","")}.py') for l in cur[c]['lessons']),
      "lessons":[{"id":l['id'],"title":l['title'],"pages":l['pages'],"ready":os.path.exists(f'{ROOT}/build/content/l{l["id"].replace("-","")}.py')} for l in cur[c]['lessons']]})
write('manifest',manifest)
RES={"2-x":None}
XL={"1-1":{"to":"2-1","why":"(ربط مقترح) الدفع غير النقدي والتجارة الإلكترونية يعتمدان على أمن الاتصال: التشفير وHTTPS/TLS والمصادقة."},
    "1-4":{"to":"2-1","why":"(ربط مقترح) حماية الخصوصية ↔ التشفير والمصادقة."}}
Q=qfinal.get()
bad=[]
import random
for lesson in [l for c in (1,2,3,4) for l in cur[c]['lessons'] if os.path.exists(f'{ROOT}/build/content/l{l["id"].replace("-","")}.py')]:
    lid=lesson['id'];u,n=map(int,lid.split('-'))
    m=importlib.import_module('l'+lid.replace('-',''))
    REMAP=getattr(m,'REMAP',{})
    L=dict(lesson)
    cl=[x for x in lesson['crossLinks'] if not x['to'].endswith('x')]
    if lid in XL: cl.append(XL[lid])
    L['crossLinks']=cl
    L.update(m.EXPL)
    write('lesson-'+lid,L)
    qs=[]
    for y in Q:
        if y['unit']!=u or y['lesson']!=n: continue
        t='e' if y['type']=='essay' else 'm'
        key=(f"w{y['form']}{t}{y['n']}" if y['part']=='weekly' else f"{y['part'][0]}{y['period']}{t}{y['n']}")
        a=m.A.get(key)
        y=dict(y,**getattr(m,'FIXQ',{}).get(key,{}))
        if not a: bad.append((lid,key,'no answer'));continue
        src={'weekly':'تقييم أسبوعي'+f" · نموذج {y['form']}",'perf':f"مهمة أدائية · الفترة {y['period']}",'home':f"أداء منزلي · الفترة {y['period']}"}[y['part']]
        item={"id":f"{lid}-{key}","lesson":lid,"src":"min","group":y['part'],"label":f"{src} · {'مقالي' if t=='e' else 'اختيار'} {y['n']} (ص{y['page']} من كتاب الأداءات والتقييمات)",
              "kind":y['type'],"pattern":(REMAP.get(key,'تصميم/رسم/اقتراح') if y.get('etype')=='أخرى' else (y.get('etype') or y.get('mtype'))),"bloom":y.get('bloom'),"stem":y['stem'],"page":a.get('page') or (a['points'][0]['pg'] if a.get('points') else None)}
        if y['type']=='mcq':
            item['options']=[(o.lstrip('( ') if o.startswith('(') and (')' not in o or o.startswith('( ')) else o).strip(' ,.') for o in y['options']];item['correct']=a['correct'];item['why']=a['why'];item['wrong']=a['wrong']
            if len(a['wrong'])!=3 or str(a['correct']) in a['wrong'] : bad.append((lid,key,'wrong dict'))
        else:
            item['model']=a['model'];item['points']=a['points'];item['marks']=len(a['points'])
            if not a['points']: bad.append((lid,key,'no points'))
        if a.get('note'): item['note']=a['note']
        qs.append(item)
    for i,d in enumerate(m.D,1):
        item={"id":f"{lid}-d{i}","lesson":lid,"src":"drill","group":"drill","label":"تدريب (من تأليفنا — مش من أسئلة الوزارة)","kind":d['kind'],"pattern":d['pattern'],"diff":d['diff'],"stem":d['stem'],"page":d['page']}
        if d['kind']=='mcq':
            idx=list(range(4));random.Random(item['id']).shuffle(idx)
            item.update(options=[d['options'][j] for j in idx],correct=idx.index(d['correct']),why=d['why'],wrong={str(idx.index(int(k))):v for k,v in d['wrong'].items()})
            if len(d['wrong'])!=3: bad.append((lid,f'd{i}','wrong dict'))
        else:
            item.update(model=d['model'],points=d['points'],marks=len(d['points']))
        qs.append(item)
    write('q-'+lid,qs)
    print(lid,len(qs),'questions',sum(1 for q in qs if q['src']=='min'),'ministry')
print('PROBLEMS',bad)
