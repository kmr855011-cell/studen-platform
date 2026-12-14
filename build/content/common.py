# helpers for compact authoring
def P(t,pg,inf=False): return {"t":t,"pg":pg,"inf":inf}
def E(pattern,diff,stem,model,points,page):
    return {"kind":"essay","pattern":pattern,"diff":diff,"stem":stem,"model":model,"points":[P(*p) if isinstance(p,tuple) else p for p in points],"page":page}
def M(pattern,diff,stem,opts,ok,why,wrong,page):
    return {"kind":"mcq","pattern":pattern,"diff":diff,"stem":stem,"options":opts,"correct":ok,"why":why,"wrong":{str(k):v for k,v in wrong.items()},"page":page}
# answers for ministry questions: keyed by qkey
def EA(model,points,note=None):
    d={"model":model,"points":[P(*p) if isinstance(p,tuple) else p for p in points]}
    if note: d["note"]=note
    return d
def MA(ok,why,wrong,page=None):
    return {"correct":ok,"why":why,"wrong":{str(k):v for k,v in wrong.items()},"page":page}
L='أبجد'
