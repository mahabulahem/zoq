/* ═════════════════ أدوات الوضع السهل ═════════════════
   أداة جديدة = سطر في EZX هنا، وصفحتها في PAGES داخل state.js.
   see: الصفحة التي يجب أن يملك المستخدم صلاحية رؤيتها، add: تحتاج صلاحية الإضافة */
var EZX=[
  ['e:day','ملخص اليوم','cal','ezday'],
  ['e:again','تكرار بيعة','sal','ezagain',{ see:'sal', add:1 }],
  ['e:owe','ماذا علينا','debt','ezowe',{ see:'cust' }],
  ['e:lana','ماذا لنا','wallet','ezlana',{ see:'cust' }],
  ['e:ws','عند الورشات','truck','ezws',{ see:'pack' }],
  ['e:dates','مواعيد ومهام','task','ezdates',{ see:'notes' }],
  ['e:price','حساب سعر البيع','tag','ezprice',{ see:'cost' }],
  ['e:count','عدّ النقود','cash','ezcount'],
  ['e:calc','آلة حاسبة','cost','ezcalc']
];
EZX.forEach(function(x){ EZV[x[0]]=x[3]; });
EZV['e:tools']='eztools';
function ezXs(){ return EZX.filter(function(x){ var o=x[4]||{}; return (!o.see||canSee(o.see))&&(!o.add||canAdd()); }).map(function(x){ return [x[0],x[1],x[2],openPage(x[3])]; }); }
/* ترتيب صفحة الأدوات لكل مستخدم: ST.prefs.ez.t = [المفاتيح]. أداة جديدة لم تُرتَّب بعد تأتي في الآخر */
var EZTM=0, EZTD=null;
function ezTSort(){
  var t=ezP().t||[], X=ezXs(), m={}; X.forEach(function(x){ m[x[0]]=x; });
  return t.map(function(k){ var x=m[k]; delete m[k]; return x; }).filter(Boolean).concat(X.filter(function(x){ return m[x[0]]; }));
}
function ezTKeys(){ return ezTSort().map(function(x){ return x[0]; }); }
/* ما لا يراه هذا الحساب الآن يبقى محفوظاً في آخر القائمة */
function ezTSave(L){ return ezSave({ t:L.concat((ezP().t||[]).filter(function(k){ return L.indexOf(k)<0; })) }); }
function ezTMode(on){ EZTM=on; renderBody(); if(!on) toast('حُفظ الترتيب ✓'); }
function ezTReset(){ ezSave({ t:[] }); renderBody(); toast('عاد الترتيب الأصلي ✓'); }
function ezTMove(k,d){
  var L=ezTKeys(), i=L.indexOf(k), j=i+d; if(i<0||j<0||j>=L.length) return;
  L.splice(i,1); L.splice(j,0,k); var was=ezTRects(); ezTSave(L); renderBody(); ezTFlip(was);
  var b=document.querySelectorAll('.ezt[data-k="'+k+'"] button'), f=b[d<0?0:1]; if(f) (f.disabled?b[d<0?1:0]:f).focus({ preventScroll:true });
}
function ezTEls(){ return [].slice.call(document.querySelectorAll('.ezt')); }
function ezTRects(){ var o={}; ezTEls().forEach(function(e){ o[e.dataset.k]=[e.offsetLeft,e.offsetTop]; }); return o; }
/* بقية الأزرار تنزلق إلى مكانها الجديد */
function ezTFlip(was,skip){
  ezTEls().forEach(function(e){
    var w=was[e.dataset.k]; if(!w||e===skip||!e.animate) return;
    var x=w[0]-e.offsetLeft, y=w[1]-e.offsetTop; if(x||y) e.animate([{ transform:'translate('+x+'px,'+y+'px)' },{ transform:'none' }],{ duration:220, easing:'cubic-bezier(.23,1,.32,1)' });
  });
}
function scrEzTools(){
  var X=ezTSort(), n=X.length;
  if(!EZTM) return '<div class="ezg c2">'+X.map(function(x){ return ezBtn({ n:x[1], ic:x[2] },'',"ezRun('"+x[0]+"')"); }).join('')+'</div>'+(n>1?'<div class="ezg c1">'+ezBtn({ n:'ترتيب الأزرار' },'mid','ezTMode(1)')+'</div>':'');
  return '<div class="ezg c2 ezts">'+X.map(function(x,i){
      return '<div class="ezb ezt" data-k="'+x[0]+'"><i>'+svg(x[2],1.8)+'</i><span><b>'+esc(x[1])+'</b></span>'
        + '<button '+(i?'':'disabled')+' onclick="ezTMove(\''+x[0]+'\',-1)" aria-label="تقديم '+esc(x[1])+'">'+svg('ar',2.4)+'</button>'
        + '<button '+(i<n-1?'':'disabled')+' onclick="ezTMove(\''+x[0]+'\',1)" aria-label="تأخير '+esc(x[1])+'">'+svg('ar',2.4)+'</button></div>'; }).join('')+'</div>'
    + '<div class="ezg c1">'+ezBtn({ n:'تم' },'star mid','ezTMode(0)')+ezBtn({ n:'الترتيب الأصلي' },'mid','ezTReset()')+'</div>';
}
/* السحب: الترتيب يتغيّر بخاصية order أثناء السحب، ويُحفظ عند الإفلات */
function ezTDrag(){
  var D=EZTD; if(!D||!D.on) return;
  if(!D.el.isConnected){ EZTD=null; return; }
  var g=D.g.getBoundingClientRect(), z=g.width/D.g.offsetWidth||1, x=(D.x-g.left)/z, y=(D.y-g.top)/z;
  var hit=ezTEls().filter(function(e){ return x>=e.offsetLeft&&x<=e.offsetLeft+e.offsetWidth&&y>=e.offsetTop&&y<=e.offsetTop+e.offsetHeight; })[0];
  if(hit&&hit!==D.el){
    var was=ezTRects(), to=D.L.indexOf(hit.dataset.k); D.L.splice(D.L.indexOf(D.k),1); D.L.splice(to,0,D.k);
    ezTEls().forEach(function(e){ e.style.order=D.L.indexOf(e.dataset.k); }); ezTFlip(was,D.el);
  }
  D.el.style.transform='translate('+(x-D.gx-D.el.offsetLeft)+'px,'+(y-D.gy-D.el.offsetTop)+'px) scale(1.05)';
}
function ezTLoop(){
  var D=EZTD; if(!D||!D.on) return;
  var v=D.y<110?-8:D.y>innerHeight-120?8:0; if(v){ window.scrollBy(0,v); ezTDrag(); }
  requestAnimationFrame(ezTLoop);
}
function ezTEnd(e,ok){
  var D=EZTD; if(!D||e.pointerId!==D.id) return; EZTD=null; if(!D.on) return;
  if(ok) ezTSave(D.L);
  if(VIEW==='eztools') renderBody();
}
document.addEventListener('pointerdown',function(e){
  if(!EZTM||EZTD||!e.isPrimary||e.button||!e.target.closest||e.target.closest('button')) return;
  var el=e.target.closest('.ezt'); if(!el) return;
  var b=el.getBoundingClientRect(), z=b.width/el.offsetWidth||1;
  EZTD={ id:e.pointerId, el:el, g:el.parentNode, k:el.dataset.k, L:ezTKeys(), x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, gx:(e.clientX-b.left)/z, gy:(e.clientY-b.top)/z, on:0 };
});
document.addEventListener('pointermove',function(e){
  var D=EZTD; if(!D||e.pointerId!==D.id) return; D.x=e.clientX; D.y=e.clientY;
  if(!D.on){ if(Math.hypot(D.x-D.x0,D.y-D.y0)<6) return; D.on=1; D.el.classList.add('up'); if(navigator.vibrate) navigator.vibrate(8); requestAnimationFrame(ezTLoop); }
  ezTDrag();
});
document.addEventListener('pointerup',function(e){ ezTEnd(e,1); });
document.addEventListener('pointercancel',function(e){ ezTEnd(e,0); });
function ezNone(ic,t){ return emp(ic,t,''); }
function ezBig(t,v,s,id){ return '<div class="ezwin"><p>'+esc(t)+'</p><strong'+(id?' id="'+id+'" aria-live="polite"':'')+'>'+v+'</strong>'+(s?'<p>'+s+'</p>':'')+'</div>'; }
function ezLine(n,v,id){ return '<div><span>'+esc(n)+'</span><b'+(id?' id="'+id+'"':'')+'>'+v+'</b></div>'; }
function ezShare(t){
  function wa(){ window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank'); }
  if(navigator.share) navigator.share({ text:t })['catch'](function(e){ if(!e||e.name!=='AbortError') wa(); }); else wa();
}

/* ═══ ملخص اليوم ═══ */
var EZD='';
function ezDayOf(d){
  var o={ n:0, doz:0, val:0, got:0, out:0, made:0, sent:0, back:0 };
  function on(L,f){ (ST[L]||[]).forEach(function(x){ if(str(x.date)===d) f(x); }); }
  on('sales',function(x){ var c=saleCalc(x); o.n++; o.doz+=Number(x.dozens)||0; o.val+=c.dv||0; });
  on('payments',function(x){ o.got+=Number(x.amount)||0; });
  on('expenses',function(x){ o.out+=Number(x.amount)||0; });
  on('syp',function(x){ o.out+=(Number(x.amount)||0)/(Number(x.rate)||Number(ST.rate)||13100); });
  on('merchPays',function(x){ o.out+=mpUsd(x); });
  on('production',function(x){ if(str(x.dir).indexOf('إخراج')<0) o.made+=Number(x.dozens)||0; });
  on('packing',function(x){ o[pkOut(x)?'back':'sent']+=Number(x.dozens)||0; });
  for(var k in o) o[k]=r2(o[k]);
  return o;
}
function ezDayRows(o){
  return [['المبيعات',usd(o.val),o.n],['الدزينات المباعة',qty(o.doz),o.n],['المقبوض',usd(o.got),1],['المدفوع',usd(o.out),1],
    ['الإنتاج',qty(o.made)+' دزينة',o.made],['سُلّم للورشات',qty(o.sent)+' دزينة',o.sent],['رجع من الورشات',qty(o.back)+' دزينة',o.back]].filter(function(r){ return r[2]; });
}
function ezDayGo(n){ var p=(EZD||today()).split('-'), d=ymd(new Date(+p[0],p[1]-1,+p[2]+n)); if(d>today()) return; EZD=d; IOSV=''; NAVDIR=n<0?-1:1; render(); }
function ezDayLab(d){ return d===today()?'اليوم':dmy(d); }
function scrEzDay(){
  var d=EZD||today(), o=ezDayOf(d), net=r2(o.got-o.out);
  return '<div class="ezmon"><button onclick="ezDayGo(-1)">'+svg('ar')+'<span>اليوم السابق</span></button><button '+(d>=today()?'disabled':'')+' onclick="ezDayGo(1)"><span>اليوم التالي</span>'+svg('ar')+'</button></div>'
    + '<div class="ezwin'+(net<0?' bad':'')+'"><h2>'+ezDayLab(d)+'</h2><p>'+(net<0?'خرج من الصندوق':'دخل إلى الصندوق')+'</p><strong>'+usd(Math.abs(net))+'</strong></div>'
    + '<div class="ezsum">'+ezDayRows(o).map(function(r){ return ezLine(r[0],r[1]); }).join('')+'</div>'
    + '<div class="ezg c1">'+ezBtn({ n:'إرسال الملخص', ic:'share' },'star','ezShare(ezDayTxt())')+'</div>';
}
function ezDayTxt(){ var d=EZD||today(); return ['ملخص يوم '+dmy(d)].concat(ezDayRows(ezDayOf(d)).map(function(r){ return r[0]+': '+r[1]; })).join('\n'); }

/* ═══ تكرار بيعة سابقة: تُفتح المراجعة جاهزة بتاريخ اليوم ═══ */
var EZAG=[];
function scrEzAgain(){
  var seen={}; EZAG=[];
  (ST.sales||[]).slice().sort(function(a,b){ return str(b.date).localeCompare(str(a.date))||Number(b.id)-Number(a.id); }).forEach(function(s){
    var L=ezSaleL(s).map(function(l){ return { item:str(l.item), dozens:Number(l.doz)||0, price:Number(l.price)||0 }; }).filter(function(l){ return l.item&&l.dozens>0&&l.price>0; });
    var k=cnorm(s.customer)+JSON.stringify(L); if(!L.length||!str(s.customer).trim()||seen[k]||EZAG.length>=12) return;
    seen[k]=1; EZAG.push({ c:str(s.customer), d:s.date, L:L });
  });
  return '<div class="ezrows">'+EZAG.map(function(a,i){
      var t=0; a.L.forEach(function(l){ t+=l.dozens*l.price; });
      return '<button class="ezrow" onclick="ezAgain('+i+')"><span><b>'+esc(a.c)+'</b><small>'+esc(a.L.map(function(l){ return l.item+' '+qty(l.dozens)+' دزينة'; }).join('، '))+'</small></span><b>'+usd(r2(t))+'</b></button>'; }).join('')
    + (EZAG.length?'':ezNone('sal','لا توجد بيعات بعد'))+'</div>';
}
function ezAgain(i){ var a=EZAG[i]; if(a) ezStart('a:sal',{ customer:a.c, advance:null },a.L.map(function(l){ return Object.assign({},l); })); }

/* ═══ ماذا علينا: موردون وزبائن لهم رصيد وورشات وأقساط ═══ */
var EZOW=[];
function ezOweList(){
  var seen={}, L=[];
  function add(n,c){ n=str(n).trim(); var k=pcanon(n); if(!n||seen[k]) return; seen[k]=1; var b=partyBal(n); if(b<-0.005) L.push({ n:n, v:r2(-b), t:c?'cust':'a:mpay', s:c?'زبون':'' }); }
  merchNames().forEach(function(n){ add(n); }); (ST.debts||[]).forEach(function(x){ add(x.party); }); custHeads().forEach(function(h){ add(h.n,1); });
  packShops().forEach(function(g){ if(pkSplitHas(g.n)){ if(g.rem>0.005) L.push({ n:g.n, v:g.rem, s:'أجرة الورشة', t:'pack' }); } else if(!seen[pcanon(g.n)]&&g.rem>0.005){ seen[pcanon(g.n)]=1; L.push({ n:g.n, v:g.rem, s:'أجرة الورشة', t:'pack' }); } });
  L.sort(function(a,b){ return b.v-a.v; });
  (ST.obligations||[]).map(function(o){ return { o:o, c:oblCalc(o) }; }).filter(function(x){ return x.c.left>0.005; }).sort(function(a,b){ return str(a.c.next||'9').localeCompare(str(b.c.next||'9')); })
    .forEach(function(x){ L.push({ n:str(x.o.title), v:x.c.left, s:x.c.next?'القسط القادم '+dmy(x.c.next):'قسط', t:'a:opay', id:String(x.o.id) }); });
  return L;
}
function scrEzOwe(){
  var T=0; EZOW=ezOweList(); EZOW.forEach(function(r){ T+=r.v; });
  return ezBig('مجموع ما علينا',usd(r2(T)))+'<div class="ezrows">'+EZOW.map(function(r,i){
      return '<button class="ezrow" onclick="ezOwe('+i+')"><span><b>'+esc(r.n)+'</b>'+(r.s?'<small>'+esc(r.s)+'</small>':'')+'</span><b>'+usd(r.v)+'</b></button>'; }).join('')
    + (EZOW.length?'':ezNone('debt','لا شيء علينا'))+'</div>';
}
function ezOwe(i){
  var r=EZOW[i]; if(!r) return;
  if(r.t==='pack') return go('pack');
  if(r.t==='cust') return openCust(r.n);
  if(!canAdd()) return;
  if(r.t==='a:opay') ezStart(r.t,{ oblId:r.id }); else ezStart(r.t,{ merchant:r.n });
}

/* ═══ ماذا لنا: كل من عليه رصيد لنا، زبوناً كان أو مورّداً أو ورشة ═══ */
var EZLN=[];
function ezLanaList(){
  var once=oncePer(), L=[];
  function add(n,t,s){ n=str(n).trim(); if(!n||!once(n)) return; var b=partyBal(n); if(b>0.005) L.push({ n:n, v:b, t:t, s:t==='cust'?ezLastPay(n):s }); }
  custHeads().forEach(function(h){ add(h.n,'cust'); });
  merchNames().forEach(function(n){ add(n,'','مورّد'); });
  (ST.debts||[]).forEach(function(x){ add(x.party,'','دين'); });
  packShops().forEach(function(g){ if(!pkSplitHas(g.n)) add(g.n,'','ورشة'); else if(g.rem<-0.005) L.push({ n:g.n, v:r2(-g.rem), t:'pack', s:'ورشة' }); });
  return L.sort(function(a,b){ return b.v-a.v; });
}
function ezLastPay(n){ var x=ezLast('payments',function(p){ return sameName(p.customer,n)&&Number(p.amount)>0; }); return x&&x.date?'آخر دفعة '+dmy(x.date):'لم يدفع بعد'; }
function scrEzLana(){
  var T=0; EZLN=ezLanaList(); EZLN.forEach(function(r){ T+=r.v; });
  return ezBig('مجموع ما لنا',usd(r2(T)))+'<div class="ezrows">'+EZLN.map(function(r,i){
      return '<button class="ezrow" onclick="ezLana('+i+')"><span><b>'+esc(r.n)+'</b><small>'+esc(r.s)+'</small></span><b>'+usd(r.v)+'</b></button>'; }).join('')
    + (EZLN.length?'':ezNone('wallet','لا شيء لنا عند أحد'))+'</div>';
}
/* الزبون يفتح تسجيل دفعة منه، كما يفتح «ماذا علينا» الدفع للمورّد */
function ezLana(i){
  var r=EZLN[i]; if(!r) return;
  if(r.t==='pack') return go('pack');
  if(r.t==='cust'&&canAdd()) ezStart('a:pay',{ customer:r.n }); else openCust(r.n);
}

/* ═══ البضاعة عند الورشات: الضغط يفتح الاستلام ═══ */
var EZWS=[];
function ezDays(d){ var p=str(d).split('-'); return p.length<3?null:Math.max(0,Math.round((new Date(today())-new Date(p.join('-')))/864e5)); }
function scrEzWs(){
  var T=0; EZWS=ezBatches(); EZWS.forEach(function(b){ T+=b.left; });
  return ezBig('عند الورشات',qty(r2(T))+' دزينة')+'<div class="ezrows">'+EZWS.map(function(b,i){ var n=ezDays(b.o.date);
      return '<button class="ezrow" onclick="ezWsIn('+i+')"><span><b>'+esc(str(b.o.shop))+'</b><small>'+esc(pkItem(b.o))+(n===null?'':' · '+(n?'منذ '+n+' يوم':'اليوم'))+'</small></span><b>'+qty(b.left)+'</b></button>'; }).join('')
    + (EZWS.length?'':ezNone('truck','لا توجد بضاعة عند الورشات'))+'</div>'+(canAdd()?'<div class="ezg c1">'+ezBtn({ n:'تسليم للورشة', ic:'truck' },'star',"ezRun('a:pkOut')")+'</div>':'');
}
function ezWsIn(i){ var b=EZWS[i]; if(b&&canAdd()) ezStart('a:pkIn',{ ref:String(b.o.id) }); }

/* ═══ المواعيد والمهام ═══ */
function ezObl(id){ if(canAdd()) ezStart('a:opay',{ oblId:id }); }
function scrEzDates(){
  var t=today(), O=(ST.obligations||[]).map(function(o){ return { o:o, c:oblCalc(o) }; }).filter(function(x){ return x.c.next&&x.c.left>0.005; }).sort(function(a,b){ return a.c.next.localeCompare(b.c.next); }),
      K=(ST.tasks||[]).filter(function(x){ return !x.done; }), h='<div class="ezrows">';
  if(O.length) h+='<h2>الأقساط</h2>'+O.map(function(x){ var late=x.c.next<t;
    return '<button class="ezrow" onclick="ezObl(\''+esc(String(x.o.id))+'\')"><span><b>'+esc(str(x.o.title))+'</b><small'+(late?' class="late"':'')+'>'+(late?'فات موعده ':x.c.next===t?'اليوم ':'')+dmy(x.c.next)+'</small></span><b>'+usd(Math.min(Number(x.o.monthly)||x.c.left,x.c.left))+'</b></button>'; }).join('');
  if(K.length) h+='<h2>المهام</h2>'+K.map(function(x){
    return '<div class="ezitem"><div><b>'+esc(str(x.title))+'</b>'+(x.due?'<span>'+dmy(x.due)+'</span>':'')+'</div>'+(canEdit()?'<button class="ezok" onclick="toggleTask(\''+esc(String(x.id))+'\')">تمّت</button>':'')+'</div>'; }).join('');
  if(!O.length&&!K.length) h+=ezNone('task','لا توجد مواعيد أو مهام');
  return h+'</div>'+(canAdd()?'<div class="ezg c1">'+ezBtn({ n:'مهمة جديدة', ic:'plus' },'star',"ezRun('a:task')")+'</div>':'');
}

/* ═══ سعر البيع من الكلفة والربح ═══ */
var EZP={ t:'', c:'', p:'30', q:'' };
function ezPriceT(t){
  EZP.t=t; try{ var C=costCalc(mixFromDef(),t); EZP.c=C&&C.total?String(r2(C.total)):''; }catch(e){ EZP.c=''; }
  render();
}
function ezPriceUp(){
  ['c','p','q'].forEach(function(k){ EZP[k]=$('ezp'+k).value; });
  var c=parseNum(EZP.c), p=parseNum(EZP.p), q=parseNum(EZP.q), ok=c>0&&p!==null&&p>=0, s=ok?r2(c*(1+p/100)):null;
  $('ezpr').textContent=ok?usd(s):'—'; $('ezpz').textContent=ok?usd(r2(s/12)):'—'; $('ezpw').textContent=ok?usd(r2(s-c)):'—';
  $('ezpt').textContent=ok&&q>0?usd(r2(s*q)):'—'; $('ezpg').textContent=ok&&q>0?usd(r2((s-c)*q)):'—';
}
function scrEzPrice(){
  var T=[]; CKIND.forEach(function(k){ CLEN.forEach(function(l){ T.push(k[0]+' '+l[0]); }); });
  function f(k,l){ return '<label>'+l+'<input id="ezp'+k+'" inputmode="decimal" dir="ltr" autocomplete="off" value="'+esc(EZP[k])+'" oninput="ezPriceUp()"></label>'; }
  setTimeout(function(){ if(VIEW==='ezprice') ezPriceUp(); },0);
  return ezBig('سعر الدزينة','—','','ezpr')+'<div class="eztip two">'+T.map(function(t){ return '<button aria-pressed="'+(EZP.t===t)+'" onclick="ezPriceT(\''+esc(t)+'\')">'+esc(t)+'</button>'; }).join('')+'</div>'
    + '<div class="ezform">'+f('c','كلفة الدزينة بالدولار')+f('p','نسبة الربح %')+f('q','عدد الدزينات')+'</div>'
    + '<div class="ezsum">'+ezLine('سعر الزوج','—','ezpz')+ezLine('الربح في الدزينة','—','ezpw')+ezLine('مجموع البيعة','—','ezpt')+ezLine('مجموع الربح','—','ezpg')+'</div>';
}

/* ═══ عدّ النقود ومقارنتها بالدفتر ═══ */
var EZC={ cur:'$', n:{} }, EZCN={ '$':[100,50,20,10,5,1], 'ل.س':[50000,20000,10000,5000,2500,2000,1000,500] };
function ezCntCur(c){ EZC={ cur:c, n:{} }; render(); }
function ezCntSet(v,x){ EZC.n[v]=Math.max(0,Math.min(99999,Math.floor(Number(x)||0))); ezCntUp(); }
function ezCntAdd(v,d){ ezCntSet(v,(EZC.n[v]||0)+d); $('ezc'+v).value=EZC.n[v]||''; }
function ezCntUp(){
  var t=0, s=EZC.cur!=='$', b=(balances().csh||{ usd:0, syp:0 })[s?'syp':'usd'], f=function(x){ return s?qty(r2(x))+' ل.س':usd(r2(x)); };
  EZCN[EZC.cur].forEach(function(v){ var n=EZC.n[v]||0; t+=n*v; $('ezs'+v).textContent=n?f(n*v):''; });
  $('ezct').textContent=f(t); $('ezcb').textContent=f(b); $('ezcd').textContent=f(t-b); $('ezcd').className=r2(t-b)?'late':'';
}
function scrEzCount(){
  setTimeout(function(){ if(VIEW==='ezcount') ezCntUp(); },0);
  return '<div class="ezseg">'+[['$','دولار'],['ل.س','ليرة سورية']].map(function(c){ return '<button aria-pressed="'+(EZC.cur===c[0])+'" onclick="ezCntCur(\''+c[0]+'\')">'+c[1]+'</button>'; }).join('')+'</div>'
    + ezBig('المجموع','—','','ezct')+'<div class="ezsum">'+ezLine('المسجّل في الدفتر','—','ezcb')+ezLine('الفرق','—','ezcd')+'</div>'
    + '<div class="ezrows">'+EZCN[EZC.cur].map(function(v){ return '<div class="ezcnt"><b>'+qtyi(v)+'</b><small id="ezs'+v+'"></small><button onclick="ezCntAdd('+v+',-1)" aria-label="إنقاص فئة '+v+'">−</button><input id="ezc'+v+'" inputmode="numeric" dir="ltr" placeholder="0" aria-label="عدد أوراق فئة '+v+'" value="'+(EZC.n[v]||'')+'" oninput="ezCntSet('+v+',parseNum(this.value))"><button onclick="ezCntAdd('+v+',1)" aria-label="زيادة فئة '+v+'">+</button></div>'; }).join('')+'</div>';
}

/* ═══ آلة حاسبة، والنتيجة بالعملتين ═══ */
var EZK='';
function ezCalc(s){
  var T=s.match(/\d*\.?\d+|\d+\.|[+\-×÷]/g)||[], N=[], O=[], i, x;
  if(T.length&&/[+\-×÷]/.test(T[T.length-1])) T.pop();
  for(i=0;i<T.length;i++){
    if(/[+\-×÷]/.test(T[i])){ O.push(T[i]); continue; }
    x=Number(T[i]);
    if(O.length&&O.length===N.length&&/[×÷]/.test(O[O.length-1])){ if(O.pop()==='×') N.push(N.pop()*x); else N.push(N.pop()/x); } else N.push(x);
  }
  x=N[0]; for(i=0;i<O.length;i++) x=O[i]==='+'?x+N[i+1]:x-N[i+1];
  return x===undefined?0:x;
}
function ezCalcKey(c){
  var last=EZK.slice(-1), op=/[+\-×÷]/;
  if(c==='C') EZK=''; else if(c==='<') EZK=EZK.slice(0,-1);
  else if(c==='='){ var r=ezCalc(EZK); EZK=isFinite(r)&&r>0?String(r4(r)):''; }
  else if(op.test(c)){ if(EZK) EZK=(op.test(last)?EZK.slice(0,-1):EZK)+c; }
  else if(c==='.'){ if(!/\.\d*$/.test(EZK)) EZK+=(EZK&&!op.test(last)?'':'0')+'.'; }
  else if(EZK.length<40) EZK+=c;
  ezCalcUp();
}
function ezCalcUp(){
  if(!$('ezkr')) return;
  var r=ezCalc(EZK), rt=Number(sypDefRate())||Number(ST.rate)||13100, ok=isFinite(r);
  $('ezkx').textContent=EZK.replace(/([+\-×÷])/g,' $1 ')||'0'; $('ezkr').textContent=ok?r4(r).toLocaleString('en-US',{ maximumFractionDigits:4 }):'لا يُقسم على صفر';
  $('ezks').textContent=ok?qty(Math.round(r*rt))+' ل.س':'—'; $('ezku').textContent=ok?usd(r2(r/rt)):'—';
}
function scrEzCalc(){
  setTimeout(ezCalcUp,0);
  return '<div class="ezwin ezk"><p id="ezkx" dir="ltr"></p><strong id="ezkr" dir="ltr" aria-live="polite"></strong></div>'
    + '<div class="ezsum">'+ezLine('إذا كان دولاراً','—','ezks')+ezLine('إذا كان ليرة','—','ezku')+'</div>'
    + '<div class="ezpad four" dir="ltr">'+['7','8','9','÷','4','5','6','×','1','2','3','-','.','0','<','+','C','='].map(function(c){ return '<button'+(/[+\-×÷=]/.test(c)?' class="op"':'')+(c==='='?' style="grid-column:span 3"':'')+' onclick="ezCalcKey(\''+(c==='<'?'&lt;':c)+'\')" aria-label="'+({ '<':'مسح', 'C':'مسح الكل', '=':'يساوي', '÷':'تقسيم', '×':'ضرب', '-':'ناقص', '+':'زائد', '.':'فاصلة' }[c]||c)+'">'+(c==='<'?'⌫':c==='-'?'−':c)+'</button>'; }).join('')+'</div>';
}
document.addEventListener('keydown',function(e){
  if(VIEW!=='ezcalc'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  var k={ '*':'×', '/':'÷', 'Enter':'=', 'Backspace':'<', ',':'.', 'Delete':'C' }[e.key]||e.key;
  if(/^[\d.+\-×÷=<C]$/.test(k)){ e.preventDefault(); ezCalcKey(k); }
});

/* ═══ تذكير زبون بالباقي عليه: رسالة واتساب جاهزة يرسلها المستخدم ═══ */
function ezRemind(i){
  var n=EZDUE[i], r=ledger(null).filter(function(x){ return x.name===n; })[0]; if(!r) return;
  var c=custRec(n)||merchByName(n), ph=str(c&&(c.whats||c.phone)).trim(), f=str((profGet()||{}).name).trim();
  var t='السلام عليكم '+n+'،\nالباقي عليكم حتى '+dmy(today())+' هو '+usd(r.left)+'.\nشكراً لكم'+(f?'\n'+f:'');
  window.open((ph?waHref(ph):'https://wa.me/')+'?text='+encodeURIComponent(t),'_blank');
}
