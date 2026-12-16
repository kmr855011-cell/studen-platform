/* ui components: question card, concept map, flashcards, timers */
const REL={leads_to:{c:'#0f6b6e',n:'يؤدي إلى'},needs:{c:'#0f6b6e',n:'يحتاج/يعتمد على'},supports:{c:'#0f6b6e',n:'يدعم'},solves:{c:'#0f6b6e',n:'يحل'},part_of:{c:'#7a5ab0',n:'جزء من'},example_of:{c:'#7a5ab0',n:'مثال على'},similar:{c:'#2f8f4e',n:'شبيه'},opposite:{c:'#c0392b',n:'عكس/مقابل'},contrast:{c:'#c0392b',n:'يختلف عن'}};
const relGroup=t=>({leads_to:'leads',needs:'leads',supports:'leads',solves:'leads',part_of:'part',example_of:'part',similar:'similar',opposite:'opp',contrast:'opp'}[t]||'leads');
const GROUPS={leads:'يؤدي إلى',part:'جزء من / مثال',similar:'شبيه',opp:'عكس / يختلف'};
const pgChip=p=>p?h('span',{class:'chip pg'},'ص'+p):null;

function renderQuestion(q,{exam=false,onDone=null,idx=null}={}){
  const box=h('div',{class:'card q '+(q.src==='drill'?'drill':'min')});
  const head=h('div',{class:'row small'},h('span',{class:'chip '+(q.src==='drill'?'drill':'min')},q.src==='drill'?'تدريب':'من التقييمات'),h('span',{class:'chip'},q.label.replace('تدريب (من تأليفنا — مش من أسئلة الوزارة)','مش من أسئلة الوزارة')),q.pattern&&h('span',{class:'chip'},q.pattern),q.diff&&h('span',{class:'chip'},'صعوبة '+['','سهل','متوسط','صعب'][q.diff]),q.kind==='essay'&&h('span',{class:'chip'},q.marks+' درجات'));
  box.append(head,h('div',{class:'stem'},(idx!=null?idx+'. ':'')+q.stem));
  const out=h('div');const tools=h('div',{class:'row',style:'margin-top:8px'});
  const confBtn=h('button',{class:'btn sec sm',onclick:()=>{const c=Store.d.confused;if(c[q.id])delete c[q.id];else c[q.id]=1;Store.save();upd()}});
  const upd=()=>{confBtn.textContent=Store.d.confused[q.id]?'✓ محفوظ في «أسئلتي» (اضغط للإلغاء)':'😵 اتلخبطت — احفظها في «أسئلتي»'};upd();
  let result=null;
  if(q.kind==='mcq'){
    let sel=null;const opts=q.options.map((o,i)=>{const lab=h('label',{class:'opt'},h('input',{type:'radio',name:'o'+q.id+(exam?'x':''),value:i,onchange:()=>{sel=i;opts.forEach((l,j)=>l.classList.toggle('sel',j===i));btn.disabled=false}}),h('span',{},h('b',{},'أبجد'[i]+') '),o));return lab});
    const btn=h('button',{class:'btn',disabled:true,onclick:()=>{
      if(exam){result={sel,s:sel===q.correct?1:0,m:1};opts.forEach(l=>l.style.pointerEvents='none');btn.disabled=true;btn.textContent='تم الحفظ';onDone&&onDone(result);return}
      opts.forEach((l,j)=>{l.style.pointerEvents='none';l.classList.remove('sel');const right=j===q.correct;if(right)l.classList.add('right');else if(j===sel)l.classList.add('wrong');const why=right?q.why:q.wrong[String(j)];if(why)l.querySelector('span').append(h('span',{class:'why'},(right?'✔ لماذا صحيحة؟ ':'✘ لماذا خاطئة؟ ')+why))});
      btn.disabled=true;const ok=sel===q.correct;logAttempt(q,ok?1:0,1);
      out.append(h('div',{class:ok?'okbox':'warnbox'},ok?'إجابة صحيحة 👏':'مش دي — راجع شرح كل اختيار فوق، وإنت لسه تقدر تضغط «اتلخبطت».'),q.page&&h('div',{class:'small'},'المرجع: ',pgChip(q.page)),q.note&&h('div',{class:'note'},q.note));
      onDone&&onDone({sel,s:ok?1:0,m:1})}},'تأكيد الاختيار');
    box.append(...opts,h('div',{class:'row'},btn,confBtn));box.append(out);
    if(exam)confBtn.style.display='none';
  }else{
    const ta=h('textarea',{placeholder:exam?'اكتب إجابتك…':'اكتب إجابتك بأسلوبك الأول (الزر تحت هيفتح بعد ما تكتب)…',oninput:()=>{show.disabled=ta.value.trim().length<15;}});
    const show=h('button',{class:'btn',disabled:true,onclick:()=>{
      show.disabled=true;ta.readOnly=true;
      if(exam){result={text:ta.value,s:null,m:q.points.length};onDone&&onDone(result);show.textContent='تم الحفظ';return}
      const pts=q.points.map((p,i)=>h('label',{},h('input',{type:'checkbox'}),h('span',{},p.t+' ',pgChip(p.pg),p.inf&&h('span',{class:'inf'},' ⚠️ مستنتج'))));
      const res=h('div',{class:'small'},'علّم على النقاط اللي جابتها إجابتك بصراحة، وبعدين احفظ درجتك.');
      const save=h('button',{class:'btn warn',onclick:()=>{const n=pts.filter(l=>l.querySelector('input').checked).length;logAttempt(q,n,q.points.length);save.disabled=true;res.innerHTML='درجتك: <b>'+n+' / '+q.points.length+'</b> ('+pct(n/q.points.length)+') — اتسجلت.';onDone&&onDone({s:n,m:q.points.length})}},'احفظ درجتي');
      out.append(h('div',{class:'model'},h('b',{},'الإجابة النموذجية: '),q.model),h('div',{class:'pts'},h('b',{},'نقاط التصحيح (المصحّح بيدوّر عليها):'),...pts),res,save,q.note&&h('div',{class:'note'},q.note))}},'اعرض الإجابة النموذجية');
    box.append(ta,h('div',{class:'row',style:'margin-top:8px'},show,confBtn),out);
    box._ta=ta;if(exam)confBtn.style.display='none';
  }
  box._q=q;return box}

/* concept map */
function conceptMap(L){
  const wrap=h('div');const W=920,Hh=640;const n=L.concepts.length;const cx=W/2,cy=Hh/2,rx=W/2-110,ry=Hh/2-60;
  const pos={};L.concepts.forEach((c,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;pos[c.id]={x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)}});
  const NS='http://www.w3.org/2000/svg';const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  const svg=mk('svg',{viewBox:`0 0 ${W} ${Hh}`,class:'map'});
  const defs=mk('defs',{});Object.entries(REL).forEach(([k,v])=>{const m=mk('marker',{id:'ar-'+k,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});m.append(mk('path',{d:'M0 0L10 5L0 10z',fill:v.c}));defs.append(m)});svg.append(defs);
  const eg=mk('g',{});svg.append(eg);const ng=mk('g',{});svg.append(ng);let hidden=false;
  const info=h('div',{class:'card'},'اضغط على أي مفهوم لتشوف تعريفه.');
  function drawEdges(){eg.innerHTML='';if(hidden)return;const grp={},seen={};L.relations.forEach(r=>{const k=[r.from,r.to].sort().join('|');grp[k]=(grp[k]||0)+1});L.relations.forEach(r=>{const gk=[r.from,r.to].sort().join('|');const gi=seen[gk]=(seen[gk]||0)+1;const gc=grp[gk];const a=pos[r.from],b=pos[r.to];if(!a||!b||r.from===r.to)return;const t=REL[r.type]||REL.leads_to;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;const sx=a.x+dx/d*52,sy=a.y+dy/d*22*(Math.abs(dy)>Math.abs(dx)?1.6:0.5),ex=b.x-dx/d*56,ey=b.y-dy/d*(Math.abs(dy)>Math.abs(dx)?34:20);
    let mx=(a.x+b.x)/2-dy*.08,my=(a.y+b.y)/2+dx*.08;if(gc>1){const sg=[r.from,r.to].join('|')===gk?1:-1;const off=(gi-1-(gc-1)/2)*84*sg;mx=(a.x+b.x)/2-dy/d*off;my=(a.y+b.y)/2+dx/d*off}const p=mk('path',{d:`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`,stroke:t.c,'stroke-width':2,fill:'none','stroke-dasharray':relGroup(r.type)==='opp'?'6 4':relGroup(r.type)==='similar'?'2 3':'',...(relGroup(r.type)==='opp'||relGroup(r.type)==='similar'?{'marker-start':`url(#ar-${r.type})`}:{}),'marker-end':`url(#ar-${r.type})`});eg.append(p);
    const full=r.label;const mxc=Math.max(10,Math.min(34,Math.floor(Math.max(Math.abs(dx)-200,(Math.abs(dy)-70)*3)/6.4)));const lab=full.length>mxc?full.slice(0,mxc-1)+'…':full;const lx=.25*sx+.5*mx+.25*ex,ly=.25*sy+.5*my+.25*ey;const bw=Math.min(300,lab.length*6.4+16);const lg=mk('g',{style:'cursor:pointer'});const tt=mk('title',{});tt.textContent=full;lg.append(tt);lg.append(mk('rect',{x:lx-bw/2,y:ly-14,width:bw,height:18,rx:6,fill:'#fffdf8','fill-opacity':.94,stroke:t.c,'stroke-opacity':.35}));const tx=mk('text',{x:lx,y:ly-1,'font-size':12,fill:t.c,'text-anchor':'middle','font-weight':600});tx.textContent=lab;lg.append(tx);const nmOf=id=>(L.concepts.find(c=>c.id===id)||{}).name||id;lg.addEventListener('click',()=>{info.innerHTML='';info.append(h('p',{},h('b',{},nmOf(r.from)+' '+t.n+' '+nmOf(r.to)),': '+full))});eg.append(lg)})}
  L.concepts.forEach(c=>{const p=pos[c.id];const g=mk('g',{style:'cursor:pointer'});const nm=c.name.length>26?c.name.slice(0,25)+'…':c.name;const w=Math.max(96,Math.min(190,nm.length*9+24));
    const conf=(Store.d.concConf[L.id]||{})[c.id];g.append(mk('rect',{x:p.x-w/2,y:p.y-20,width:w,height:40,rx:12,fill:conf?'#fdeceb':'#eaf3f2',stroke:conf?'#c0392b':'#0f6b6e','stroke-width':2}));
    const t=mk('text',{x:p.x,y:p.y+5,'font-size':15,'text-anchor':'middle',fill:'#1f2a2e','font-weight':600});t.textContent=nm;g.append(t);
    g.addEventListener('click',()=>{info.innerHTML='';const cc=(Store.d.concConf[L.id]=Store.d.concConf[L.id]||{});info.append(h('h3',{},c.name,' ',pgChip(c.page)),h('p',{},c.def),h('button',{class:'btn sec sm',onclick:()=>{if(cc[c.id])delete cc[c.id];else cc[c.id]=1;Store.save();wrap.replaceWith(conceptMap(L))}},cc[c.id]?'✓ مش واضح عندي (إلغاء)':'😵 اتلخبطت في المفهوم ده'))});ng.append(g)});
  drawEdges();
  const leg=h('div',{class:'legend small'},...Object.entries(GROUPS).map(([k,v])=>h('span',{},({leads:'←',part:'◆',similar:'≈',opp:'⇄'})[k]+' '+v)));
  const tg=h('button',{class:'btn sec sm',onclick:()=>{hidden=!hidden;drawEdges();tg.textContent=hidden?'إظهار الأسهم':'إخفاء الأسهم (تدرّب على استرجاع العلاقات)';quiz.style.display=hidden?'block':'none'}},'إخفاء الأسهم (تدرّب على استرجاع العلاقات)');
  const quiz=h('div',{class:'card',style:'display:none'});
  function nextQ(){quiz.innerHTML='';const rs=L.relations.filter(r=>pos[r.from]&&pos[r.to]&&r.from!==r.to);const r=rs[Math.floor(Math.random()*rs.length)];const nm=id=>L.concepts.find(c=>c.id===id).name;
    quiz.append(h('b',{},'ما نوع العلاقة بين «'+nm(r.from)+'» و«'+nm(r.to)+'»؟'),h('div',{class:'row',style:'margin:8px 0'},...Object.entries(GROUPS).map(([k,v])=>h('button',{class:'btn sec sm',onclick:()=>{const ok=relGroup(r.type)===k;quiz.append(h('div',{class:ok?'okbox':'warnbox'},(ok?'صح! ':'مش بالظبط. ')+'العلاقة: '+r.label+' ('+REL[r.type].n+')'),h('button',{class:'btn sm',onclick:nextQ},'التالي'))}},v))))}
  nextQ();wrap.append(h('div',{class:'row'},tg,leg),h('div',{class:'mapwrap'},svg),quiz,info);return wrap}

/* flashcards */
function flashcards(L,cards){let i=0,flip=false;const box=h('div');
  function draw(){box.innerHTML='';if(!cards.length){box.append('لا توجد بطاقات.');return}
    const c=cards[i];const k=L.id+'|'+i;const st=Store.d.flash[k];
    const fc=h('div',{class:'fc'+(flip?' back':''),onclick:()=>{flip=!flip;draw()}},flip?h('div',{},c.a,h('div',{class:'small'},pgChip(c.page))):c.q);
    box.append(h('div',{class:'small'},'بطاقة '+(i+1)+' من '+cards.length+(st?(st.ok?' — ✓ عرفتها':' — ✗ محتاجة مراجعة'):'')),h('div',{class:'flash'},fc),
      h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn sec',onclick:()=>{i=(i-1+cards.length)%cards.length;flip=false;draw()}},'السابقة'),h('button',{class:'btn',onclick:()=>{Store.d.flash[k]={ok:1,t:Date.now()};Store.save();i=(i+1)%cards.length;flip=false;draw()}},'عرفتها'),h('button',{class:'btn warn',onclick:()=>{Store.d.flash[k]={ok:0,t:Date.now()};Store.save();i=(i+1)%cards.length;flip=false;draw()}},'مش عارفها')))}
  draw();return box}

/* countdown timer */
function timer(sec,{onTick,onEnd}={}){let left=sec,iv=null;const disp=h('div',{class:'timer'});
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');disp.textContent=fmt(left);
  const api={el:disp,start(){if(iv)return;iv=setInterval(()=>{left--;disp.textContent=fmt(Math.max(0,left));onTick&&onTick(left);if(left<=0){api.stop();onEnd&&onEnd()}},1000)},stop(){clearInterval(iv);iv=null},get left(){return left},get running(){return !!iv}};return api}
