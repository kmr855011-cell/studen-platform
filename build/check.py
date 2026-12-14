import json,sys,collections
for lid in sys.argv[1:]:
    q=json.load(open(f'../site/data/json/q-{lid}.json'))
    mp=collections.Counter(x['pattern'] for x in q if x['src']=='min');dp=collections.Counter(x['pattern'] for x in q if x['src']=='drill')
    print(lid,'MISSING:',[(p,dp[p]) for p in mp if dp[p]<3],'| drills',sum(dp.values()))
    for x in q:
        if x['src']=='min' and x['kind']=='mcq': print(' ',x['id'][-6:],'→',x['options'][x['correct']][:50],'||',x['stem'][:45])
