/* ═════════════════ الوضع السهل ═════════════════
   أزرار كبيرة، وسؤال واحد في كل شاشة، ومراجعة قبل الحفظ.
   المستخدم يحدّد من الإعدادات الأزرار والشريط السفلي وشريط الأرقام، ومحفوظة في حسابه:
   ST.prefs.ez = { on, h:[الأزرار], b:[الشريط السفلي], f:[الأرقام], n:{مفتاح:اسم}, s:[البارزة], c:أعمدة, z:حجم الخط, t:[ترتيب صفحة الأدوات] } */
var EZDEF={ h:['a:sal','a:pay','a:exp','a:syp','a:prod','a:pkOut','a:pkIn','e:due','e:win','e:day','e:list','e:tools'], b:['e:home','e:list','e:cash','e:due','e:set'], f:['usd','syp','dues'], s:['a:sal'], n:{}, c:2, z:1 };
var EZZ=[['1','عادي'],['1.15','كبير'],['1.3','كبير جداً']];
/* شاشة كل أداة سهلة، ليضيء زرها في الشريط */
var EZV={ 'e:home':'home','e:list':'ezlist','e:cash':'ezcash','e:due':'ezdue','e:win':'ezwin','e:set':'ezset' };
var EZ=null, EZTAB='h', EZM='', EZN0=30;
/* v:2 = يعرف صفحة الأدوات. من حفظ أزراره قبلها يجدها في آخر القائمة، ويمكنه إزالتها */
function ezP(){
  var e=((ST&&ST.prefs)||{}).ez||{}, p=Object.assign({},EZDEF,e);
  if(e.h&&!e.v&&e.h.indexOf('e:tools')<0) p.h=e.h.concat('e:tools');
  return p;
}
function ezOn(){ return !!(ST&&ST.prefs&&ST.prefs.ez&&ST.prefs.ez.on); }
function ezSave(p){ return prefSave({ ez:Object.assign({},(ST.prefs||{}).ez,p) }); }
function ezTog(on){
  ezSave({ on:on?1:0 }); EZ=null; NAVH=[]; VIEW='home'; IOSV=''; NAVDIR=on?1:-1; closeM();
  buildNav(); render(); window.scrollTo(0,0); toast(on?'الوضع السهل ✓':'الوضع المتطور ✓');
}
/* الشكل العام: يُستدعى قبل كل رسم */
function ezBody(){
  var on=ezOn(), p=ezP(), b=document.body;
  if(VIEW!=='eztools') EZTM=0;
  b.classList.toggle('ez',on);
  b.style.setProperty('--ezz',on?p.z:1);
  $('ezset').style.display=on&&VIEW!=='ezset'?'grid':'none';
  $('ezhome').style.display=on&&VIEW!=='home'?'grid':'none';
}

/* ═══ كل ما يمكن وضعه زراً ═══ */
function ezTools(){
  var L=[['e:home','الرئيسية','home',openPage('home')],['e:list','ما سجّلته','sheet',openPage('ezlist')],['e:cash','الصندوق','wallet',openPage('ezcash')]];
  if(canSee('cust')) L.push(['e:due','من عليه لنا','debt',openPage('ezdue')]);
  if(canSee('mcl')) L.push(['e:win','كم ربحنا','chart',openPage('ezwin')]);
  L=L.concat(ezXs()); L.push(['e:tools','الأدوات','tools',openPage('eztools')]);
  L.push(['e:set','الإعدادات','cfg',openPage('ezset')]);
  return L.map(function(r){ return { g:'ez', k:r[0], n:r[1], ic:r[2], f:r[3] }; })
    .concat(tools().filter(function(t){ return ['ez','a:play','home','keys'].indexOf(t.k)<0; }));
}
function ezMap(){ var m={}; ezTools().forEach(function(t){ m[t.k]=t; }); return m; }
function ezNums(){
  var b=balances(), c=b.csh||{usd:0,syp:0}, m=ymNow(), rt=b.syp?b.sypUsd/b.syp:1/(Number(ST.rate)||13100), t=today();
  function sum(L,f){ return r2((ST[L]||[]).reduce(function(a,x){ return a+(Number(f(x))||0); },0)); }
  return [
    ['usd','الصندوق بالدولار','wallet',function(){ return usd(c.usd); },'e:cash'],
    ['syp','الصندوق بالليرة','syp',function(){ return qty(c.syp)+' ل.س'; },'e:cash'],
    ['tot','مجموع الصندوق','cash',function(){ return usd(r2(c.usd+c.syp*rt)); },'e:cash'],
    ['dues','الباقي على الزبائن','debt',function(){ return usd(b.dues); },'e:due'],
    ['remQ','باقي للتسليم','box',function(){ return qty(b.remQ)+' دزينة'; },'sal'],
    ['got','المقبوض هذا الشهر','cust',function(){ return usd(ezWin(m).got); },'e:win'],
    ['out','المدفوع هذا الشهر','exp',function(){ return usd(ezWin(m).out); },'e:win'],
    ['win','ربح هذا الشهر','chart',function(){ return usd(ezWin(m).win); },'e:win'],
    ['day','مبيعات اليوم','sal',function(){ return usd(sum('sales',function(x){ return x.date===t?saleCalc(x).dv:0; })); },'sal'],
    ['made','إنتاج هذا الشهر','machine',function(){ return qty(sum('production',function(x){ return inYM(x.date,m)&&str(x.dir).indexOf('إخراج')<0?x.dozens:0; }))+' دزينة'; },'prod']
  ].map(function(r){ return { g:'num', k:r[0], n:r[1], ic:r[2], v:r[3], to:r[4] }; });
}
/* عناصر قائمة بأسمائها التي اختارها المستخدم */
function ezItems(w){
  var p=ezP(), m={}; (w==='f'?ezNums():ezTools()).forEach(function(t){ m[t.k]=t; });
  return p[w].map(function(k){ return m[k]; }).filter(Boolean).map(function(t){ return Object.assign({},t,{ n0:t.n, n:p.n[t.k]||t.n }); });
}
function ezRun(k){ if(EZF[k]&&canAdd()) return ezStart(k); var t=ezMap()[k]; if(t) t.f(); }
function ezTap(k){ NAVDIR=0; ezRun(k); }
function ezNav(){
  return ezItems('b').map(function(t){ return '<button data-v="'+(EZV[t.k]||t.k)+'" onclick="ezTap(\''+t.k+'\')">'+svg(t.ic)+'<span>'+esc(t.n)+'</span></button>'; }).join('');
}

/* ═══ الشاشات ═══ */
function ezBtn(t,cls,fn){ return '<button class="ezb'+(cls?' '+cls:'')+'" onclick="'+fn+'">'+(t.ic?'<i>'+svg(t.ic,1.8)+'</i>':'')+'<span><b>'+esc(t.n)+'</b>'+(t.s?'<small>'+esc(t.s)+'</small>':'')+'</span></button>'; }
function ezHead(q,s){ return '<div class="ezq"><h1 id="ezh">'+esc(q)+'</h1>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>'; }
function ezHi(){
  var d=new Date(), h=d.getHours(), t=today();
  return '<div class="ezhi"><h1>'+(h>=4&&h<12?'صباح الخير':'مساء الخير')+'</h1><p>'+WDAY[d.getDay()]+' '+d.getDate()+' '+esc(ymLab(t.slice(0,7)))+'</p></div>';
}
function ezHome(){
  var p=ezP(), F=ezItems('f'), H=ezItems('h');
  return ezHi()+(F.length?'<div class="ezn">'+F.map(function(t){ return '<button onclick="ezRun(\''+t.to+'\')"><small>'+esc(t.n)+'</small><b>'+t.v()+'</b></button>'; }).join('')+'</div>':'')
    + '<div class="ezg c'+p.c+'">'+H.map(function(t){ return ezBtn(t,(p.s.indexOf(t.k)>=0?'star':'')+(t.k==='a:pay'||t.k==='a:exp'?' wht':''),"ezRun('"+t.k+"')"); }).join('')+'</div>'
    + (H.length?'':ezBtn({ n:'إضافة أزرار', ic:'plus' },'star',"EZTAB='h';go('ezcfg')"));
}
/* المقبوض ناقص المدفوع للتشغيل. التأسيس والمسحوبات خارج الربح */
function ezWin(m){
  var c=mclCalc(m,1), mp=0;
  (ST.merchPays||[]).forEach(function(x){ if(inYM(x.date,m)) mp+=mpUsd(x); });
  mp=r2(mp); var run=r2(c.runExp+c.sypExp), out=r2(run+mp);
  return { got:c.got, run:run, mp:mp, out:out, win:r2(c.got-out), found:c.founding, draw:r2(c.draw+c.payout) };
}
function scrEzWin(){
  var m=EZM||ymNow(), w=ezWin(m), now=ymNow();
  function l(n,v){ return '<div><span>'+n+'</span><b>'+usd(v)+'</b></div>'; }
  return '<div class="ezmon"><button onclick="ezMon(-1)">'+svg('ar')+'<span>'+esc(ymLab(ymPrev(m)))+'</span></button>'
    + '<button '+(m>=now?'disabled':'')+' onclick="ezMon(1)"><span>'+esc(ymLab(ymNext(m)))+'</span>'+svg('ar')+'</button></div>'
    + '<div class="ezwin'+(w.win<0?' bad':'')+'"><h2>'+esc(ymLab(m))+'</h2><p>'+(w.win<0?'خسارة':'ربح')+'</p><strong>'+usd(Math.abs(w.win))+'</strong></div>'
    + '<div class="ezsum">'+l('قبضنا من الزبائن',w.got)+l('دفعنا للموردين',w.mp)+l('دفعنا مصاريف',w.run)+'</div>'
    + (w.found||w.draw?'<div class="ezsum two">'+(w.found?l('التأسيس',w.found):'')+(w.draw?l('مسحوبات الشركاء',w.draw):'')+'</div>':'');
}
function ezMon(d){ var m=EZM||ymNow(); EZM=d<0?ymPrev(m):ymNext(m); IOSV=''; NAVDIR=d<0?-1:1; render(); }
function scrEzCash(){
  var b=balances(), c=b.csh||{usd:0,syp:0}, rt=b.syp?b.sypUsd/b.syp:1/(Number(ST.rate)||13100), h='';
  h='<div class="ezwin'+(c.usd<0?' bad':'')+'"><p>دولار</p><strong>'+usd(c.usd)+'</strong></div>'
   + '<div class="ezwin'+(c.syp<0?' bad':'')+'"><p>ليرة سورية</p><strong>'+qty(c.syp)+'</strong></div>'
   + '<div class="ezsum"><div><span>المجموع بالدولار</span><b>'+usd(r2(c.usd+c.syp*rt))+'</b></div></div><div class="ezg c1">';
  if(canAdd()) h+=ezBtn({ n:'تصريف عملة', ic:'fx' },'',"ezRun('a:fx')");
  if(REV.rev) h+=ezBtn({ n:'مطابقة الصندوق', ic:'task' },'','ccOpen()');
  return h+'</div>';
}
function scrEzDue(){
  var L=ledger(null).filter(function(r){ return r.left>0.005; }).sort(function(a,b){ return b.left-a.left; }), T=0;
  L.forEach(function(r){ T+=r.left; }); EZDUE=L.map(function(r){ return r.name; });
  return '<div class="ezwin"><p>الباقي على الزبائن</p><strong>'+usd(r2(T))+'</strong></div><div class="ezrows">'
    + L.map(function(r,i){ return '<div class="ezitem"><div><b>'+esc(r.name)+'</b></div><strong>'+usd(r.left)+'</strong><p><button onclick="openCust(EZDUE['+i+'])">'+svg('sheet')+'الكشف</button><button onclick="ezRemind('+i+')">'+svg('whats')+'تذكير</button></p></div>'; }).join('')
    + (L.length?'':emp('cust','لا يوجد باقٍ على أحد',''))+'</div>';
}
var EZDUE=[];
function scrEzList(){
  var L=recent(null,0), n=Math.min(EZN0,L.length), d='', h='<div class="ezrows">';
  L.slice(0,n).forEach(function(o){
    var id=o.rec&&o.rec.id!=null?String(o.rec.id):'';
    if(o.d!==d){ d=o.d; h+='<h2>'+(d===today()?'اليوم':(d?dmy(d):'بلا تاريخ'))+'</h2>'; }
    h+='<div class="ezitem"><div><span>'+esc(movName(o)||o.s)+'</span><b>'+esc(o.t)+'</b></div><strong class="'+(o.dir>0?'in':o.dir<0?'out':'')+'">'+(o.amt==null?'—':usd(o.amt))+'</strong>'
      + (id&&canEdit()?'<p><button onclick="openM(\''+o.key+'\',\''+esc(id)+'\')">'+svg('edit')+'تصحيح</button><button onclick="del(\''+o.key+'\',\''+esc(id)+'\')">'+svg('del')+'حذف</button></p>':'')+'</div>';
  });
  if(!L.length) h+=emp('sheet','لم يُسجّل شيء بعد','');
  return h+'</div>'+(n<L.length?ezBtn({ n:'عرض المزيد' },'mid','EZN0+=30;renderBody()'):'');
}
function scrEzSet(){
  var p=ezP();
  return '<div class="ezrows"><h2>حجم الخط</h2></div><div class="ezseg">'+EZZ.map(function(z){ return '<button aria-pressed="'+(String(p.z)===z[0])+'" onclick="ezSave({z:'+z[0]+'});render()">'+z[1]+'</button>'; }).join('')+'</div>'
    + '<div class="ezg c1">'+ezBtn({ n:'تعديل الأزرار والشرايط', ic:'edit' },'star',"go('ezcfg')")
    + ezBtn({ n:'الألوان', ic:'drop' },'',"go('look')")+'</div>'
    + '<div class="ezrows"><h2>بصمة الوجه أو الإصبع</h2></div><div class="ezform">'+pkCard()+'</div>'
    + '<div class="ezg c1">'+ezBtn({ n:'الوضع المتطور', ic:'out' },'','ezTog(0)')+ezBtn({ n:'خروج من الحساب', ic:'out' },'no','logout()')+'</div>';
}

/* ═══ تخصيص الأزرار والشرايط ═══ */
var EZW={ h:'الأزرار الكبيرة', b:'الشريط السفلي', f:'شريط الأرقام' };
function ezPut(w,L){ var o={}; o[w]=L; if(w==='h') o.v=2; if(ezSave(o)===false) return; if(w==='b') buildNav(); render(); }
function ezMove(w,i,d){ var L=ezItems(w).map(function(t){ return t.k; }), j=i+d; if(j<0||j>=L.length) return; var x=L[i]; L[i]=L[j]; L[j]=x; ezPut(w,L); }
function ezHas(w,k){ var L=ezItems(w).map(function(t){ return t.k; }), i=L.indexOf(k); if(i<0) L.push(k); else L.splice(i,1); ezPut(w,L); }
function ezName(k,v){
  var n=Object.assign({},ezP().n), t=ezTools().concat(ezNums()).filter(function(x){ return x.k===k; })[0]; v=v.trim().slice(0,30);
  if(!v||(t&&v===t.n)) delete n[k]; else n[k]=v;
  ezSave({ n:n }); buildNav(); render();
}
function ezStar(k){ var L=ezP().s.slice(), i=L.indexOf(k); if(i<0) L.push(k); else L.splice(i,1); ezSave({ s:L }); render(); }
function ezReset(){ var o={ n:{}, t:[] }; ['h','b','f','s','c'].forEach(function(k){ o[k]=EZDEF[k]; }); ezSave(o); buildNav(); render(); toast('عاد الترتيب الأصلي ✓'); }
function scrEzCfg(){
  var w=EZTAB, p=ezP(), L=ezItems(w), on={}, all=w==='f'?ezNums():ezTools(), G=Object.assign({ ez:'الوضع السهل', num:'الأرقام' },TOOLG);
  L.forEach(function(t){ on[t.k]=1; });
  var h='';
  if(!ezOn()) h+='<div class="ezgo"><button class="btn" onclick="ezTog(1)">'+svg('home')+'تشغيل الوضع السهل</button></div>';
  h+='<div class="seg">'+Object.keys(EZW).map(function(k){ return '<button class="'+(k===w?'on':'')+'" onclick="EZTAB=\''+k+'\';render()">'+EZW[k]+'</button>'; }).join('')+'</div>';
  if(w==='h') h+='<div class="seg">'+[[2,'زرّان في السطر'],[1,'زر في السطر']].map(function(c){ return '<button class="'+(p.c===c[0]?'on':'')+'" onclick="ezSave({c:'+c[0]+'});render()">'+c[1]+'</button>'; }).join('')+'</div>';
  h+=sec(EZW[w],String(L.length),'الترتيب الأصلي','ezReset()','edit')+'<div class="card ezed"><div class="rows">'
    + L.map(function(t,i){
        return '<div class="r"><div class="chip">'+svg(t.ic)+'</div><input value="'+esc(t.n)+'" maxlength="30" aria-label="اسم '+esc(t.n0)+'" onchange="ezName(\''+t.k+'\',this.value)"><div class="eza">'
          + (w==='h'?'<button class="bkb'+(p.s.indexOf(t.k)>=0?' on':'')+'" aria-pressed="'+(p.s.indexOf(t.k)>=0)+'" onclick="ezStar(\''+t.k+'\')" aria-label="إبراز '+esc(t.n)+'">★</button>':'')
          + '<button class="bkb" '+(i?'':'disabled')+' onclick="ezMove(\''+w+'\','+i+',-1)" aria-label="'+esc(t.n)+' إلى الأعلى">▲</button>'
          + '<button class="bkb" '+(i<L.length-1?'':'disabled')+' onclick="ezMove(\''+w+'\','+i+',1)" aria-label="'+esc(t.n)+' إلى الأسفل">▼</button>'
          + '<button class="bkb" onclick="ezHas(\''+w+'\',\''+t.k+'\')" aria-label="إزالة '+esc(t.n)+'">✕</button></div></div>'; }).join('')
    + (L.length?'':emp('plus','لا يوجد شيء هنا',''))+'</div></div>';
  Object.keys(G).forEach(function(g){
    var A=all.filter(function(t){ return t.g===g&&!on[t.k]; }); if(!A.length) return;
    h+=sec(G[g])+'<div class="keyadd">'+A.map(function(t){ return '<button onclick="ezHas(\''+w+'\',\''+t.k+'\')">'+svg(t.ic)+'<span>'+esc(p.n[t.k]||t.n)+'</span><i>+</i></button>'; }).join('')+'</div>';
  });
  return h;
}

/* ═══ التسجيل: سؤال واحد في كل شاشة ═══
   الخطوة: k الحقل، l اسمه في المراجعة، q السؤال، t النوع (num,name,opt,text)، ln من أسطر الأنواع،
   u الوحدة، L القائمة، def قيمة مقترحة، tip اختيارات سريعة، skip نص التخطّي، on شرط ظهورها */
function ezNames(f){ return function(){ return f().map(function(r){ return r[0]; }); }; }
function ezCats(){
  var L=ezNames(function(){ return pbCount(function(add){ ['expenses','syp'].forEach(function(l){ (ST[l]||[]).forEach(function(x){ add(x.cat); }); }); }); })(), s={};
  return L.concat((ST.cats||[]),CATS.map(function(c){ return c[0]; })).filter(function(c){ c=str(c).trim(); return c&&!s[c]&&(s[c]=1); });
}
function ezItemsAll(){ var s={}; return ezNames(pbItems)().concat(sockTypes()).filter(function(c){ return c&&!s[c]&&(s[c]=1); }); }
function ezLast(list,f){ var b=null; (ST[list]||[]).forEach(function(x){ if(f(x)&&(!b||str(x.date)>=str(b.date))) b=x; }); return b; }
/* أسطر البيعة، والبيعة ذات النوع الواحد سطر واحد */
function ezSaleL(s){ var L=saleLines(s); return L.length?L:[{ item:str(s.item), doz:s.dozens, price:s.price }]; }
function ezPrice(){
  var it=EZ.L[EZ.li].item, c=EZ.v.customer, out=[];
  [function(x){ return x.customer===c; },function(){ return true; }].forEach(function(ok){
    var x=ezLast('sales',function(s){ return ok(s)&&ezSaleL(s).some(function(l){ return l.item===it&&Number(l.price)>0; }); });
    if(x){ var p=Number(ezSaleL(x).filter(function(l){ return l.item===it&&Number(l.price)>0; })[0].price); if(out.indexOf(p)<0) out.push(p); }
  });
  return out;
}
function ezSyp(v){ return /ل\.س|سوري/.test(str(v.cur)); }
var EZS={
  cust:{ k:'customer', l:'الزبون', q:'من هو الزبون؟', t:'name', L:ezNames(function(){ return pbCusts(); }) },
  cur:{ k:'cur', l:'العملة', q:'دولار أم ليرة؟', t:'opt', L:function(){ return [['$','دولار'],['ل.س','ليرة سورية']]; } },
  cur2:{ k:'cur', l:'العملة', q:'دولار أم ليرة؟', t:'opt', L:function(){ return [['دولار','دولار'],['سوري','ليرة سورية']]; } },
  amt:{ k:'amount', l:'المبلغ', q:'كم المبلغ؟', t:'num', u:function(v){ return ezSyp(v)?'ل.س':'$'; } },
  rate:{ k:'rate', l:'سعر الدولار', q:'كم سعر الدولار؟', t:'num', u:'ل.س', on:ezSyp, def:function(){ return sypDefRate(); } },
  cat:{ k:'cat', l:'التصنيف', q:'على ماذا دفعت؟', t:'name', L:function(){ return ezCats(); }, ic:function(n){ return catIcon(n); } },
  desc:{ k:'desc', l:'البيان', q:'تريد كتابة تفصيل؟', t:'text', skip:'بلا تفصيل' },
  kind:{ k:'kind', l:'النوع', q:'أي نوع؟', t:'opt', ln:1, L:function(){ return CKIND.map(function(x){ return [x[0],x[0]]; }); } },
  len:{ k:'len', l:'الطول', q:'قصير أم طويل؟', t:'opt', ln:1, L:function(){ return CLEN.map(function(x){ return [x[0],x[0]]; }); } },
  doz:{ k:'dozens', l:'الدزينات', q:'كم دزينة؟', t:'num', u:'دزينة', ln:1 },
  shop:{ k:'shop', l:'الورشة', q:'أي ورشة؟', t:'name', L:ezNames(function(){ return pbShops(); }) },
  phone:{ k:'phone', l:'الهاتف', q:'كم رقم الهاتف؟', t:'text', tel:1, skip:'بلا رقم' }
};
function ezS(b,o){ return Object.assign({},EZS[b],o); }
function ezSale(v,L){
  var D=0, V=0, N=L.map(function(l){ D+=l.dozens; V+=l.dozens*l.price; return { item:l.item, doz:l.dozens, cost:null, price:l.price }; });
  return { customer:v.customer, date:v.date, deliv:null, disc:null, discNote:null, advance:v.advance, lines:JSON.stringify(N),
    item:N.map(function(l){ return l.item; }).join(' + '), dozens:r2(D), price:r4(V/D), cost:null };
}
function ezPack(dir){ return function(v,L){
  return L.map(function(l){ return { date:v.date, dir:dir, shop:v.shop, kind:l.kind, len:l.len, dozens:l.dozens, price:v.price==null?null:v.price, cur:v.cur||'$', rate:ezSyp(v)?v.rate:null, due:'', note:null, ref:v.ref||null, done:'' }; });
}; }
function ezBatches(){ return packBatches(null).filter(function(b){ return b.open; }); }
function ezDebt(dir){ return function(v){ return { date:v.date, dir:dir, party:v.party, cur:v.cur, amount:v.amount, rate:ezSyp(v)?v.rate:null, note:null }; }; }
var EZDEBT=[{ k:'party', l:'الشخص', q:'من هو؟', t:'name', L:ezNames(function(){ return pbCount(function(add){ (ST.debts||[]).forEach(function(x){ add(x.party); }); }); }) },EZS.cur2,EZS.amt,EZS.rate];
var EZF={
  'a:sal':{ key:'sal', n:'بيعة', more:'نوع آخر', st:[EZS.cust,
    { k:'item', l:'النوع', q:'ماذا بعت؟', t:'name', ln:1, L:function(){ return ezItemsAll(); } }, EZS.doz,
    { k:'price', l:'سعر الدزينة', q:'كم سعر الدزينة؟', t:'num', u:'$', ln:1, tip:ezPrice },
    { k:'advance', l:'دفع الآن', q:'هل دفع شيئاً الآن؟', t:'num', u:'$', vk:'amount', skip:'لم يدفع', tip:function(){ return [ezTot()]; } }], rec:ezSale },
  'a:pay':{ key:'pay', n:'دفعة من زبون', st:[EZS.cust,EZS.cur,EZS.amt,EZS.rate], sub:function(v){ return ezLeft(v.customer); },
    rec:function(v){ var s=ezSyp(v); return { customer:v.customer, cur:s?'ل.س':null, samt:s?v.amount:null, amount:s?r2(v.amount/v.rate):v.amount, rate:s?v.rate:null, saleId:null, date:v.date, disc:null, method:null, note:null, wal:'نقدي' }; } },
  'a:exp':{ key:'exp', n:'مصروف بالدولار', st:[EZS.cat,EZS.amt,EZS.desc], rec:function(v){ return { amount:v.amount, cat:v.cat, desc:v.desc||v.cat, date:v.date, kind:'جاري', wal:'نقدي' }; } },
  'a:syp':{ key:'syp', n:'مصروف بالسوري', pre:{ cur:'ل.س' }, st:[EZS.cat,EZS.amt,EZS.rate,EZS.desc], rec:function(v){ return { amount:v.amount, rate:v.rate, cat:v.cat, desc:v.desc||v.cat, date:v.date, kind:'جاري', wal:'نقدي' }; } },
  'a:mpay':{ key:'mpay', n:'دفعة لمورّد', st:[{ k:'merchant', l:'المورّد', q:'لمن دفعت؟', t:'name', L:ezNames(function(){ return pbMerch(); }) },EZS.cur,EZS.amt,EZS.rate],
    rec:function(v){ return { merchant:v.merchant, dir:'دفعت له', cur:v.cur, amount:v.amount, rate:ezSyp(v)?v.rate:null, invId:null, date:v.date, method:null, note:null, wal:'نقدي' }; } },
  'a:prod':{ key:'prod', n:'إنتاج', more:'نوع آخر', st:[EZS.kind,EZS.len,EZS.doz], rec:function(v,L){ return L.map(function(l){
    var C=null; try{ C=costCalc(mixFromDef(),l.kind+' '+l.len); }catch(e){}
    return { date:v.date, dir:'إنتاج', kind:l.kind, len:l.len, color:null, dozens:l.dozens, weight:C&&C.W?r2(C.W):null, cost:C&&C.total?r4(C.total):null, note:null }; }); } },
  'a:pkOut':{ key:'pack', n:'تسليم للورشة', more:'نوع آخر', st:[EZS.shop,EZS.kind,EZS.len,EZS.doz,
    ezS('cur',{ q:'أجرة الورشة دولار أم ليرة؟', l:'عملة الأجرة' }),
    { k:'price', l:'أجرة الدزينة', q:'كم أجرة الدزينة؟', t:'num', skip:'بلا أجرة', u:function(v){ return ezSyp(v)?'ل.س':'$'; }, tip:function(v){ var p=ezLast('packing',function(x){ return x.shop===v.shop&&pkCur(x)===v.cur&&Number(x.price)>0; }); return p?[Number(p.price)]:[]; } },EZS.rate], rec:ezPack('تسليم للورشة') },
  'a:pkIn':{ key:'pack', n:'استلام من الورشة', st:[{ k:'ref', l:'التسليم', q:'أي بضاعة رجعت؟', t:'opt', none:'لا توجد بضاعة عند الورشات',
      L:function(){ return ezBatches().map(function(b){ return [String(b.o.id),str(b.o.shop),pkItem(b.o)+' · باقي '+qty(b.left)+' دزينة · '+dmy(b.o.date)]; }); },
      set:function(v,x){ var o=findRec('pack',x), l=EZ.L[0]; v.shop=str(o.shop); v.cur=pkCur(o); v.rate=Number(o.rate)||null; v.price=Number(o.price)||null; l.kind=str(o.kind); l.len=str(o.len); delete l.dozens; } },
    ezS('doz',{ q:'كم دزينة رجعت؟', def:function(v){ var b=ezBatches().filter(function(x){ return String(x.o.id)===v.ref; })[0]; return b?b.left:null; } })], rec:ezPack('استلام من الورشة') },
  'a:fx':{ key:'fx', n:'تصريف عملة', st:[{ k:'dir', l:'العملية', q:'ماذا صرّفت؟', t:'opt', L:function(){ return [['دولار ← سوري','دولار إلى ليرة'],['سوري ← دولار','ليرة إلى دولار']]; } },
    { k:'usd', l:'المبلغ بالدولار', q:'كم المبلغ بالدولار؟', t:'num', u:'$' }, ezS('rate',{ on:null, q:'بأي سعر؟' })], rec:function(v){ return { dir:v.dir, usd:v.usd, rate:v.rate, date:v.date, note:null }; } },
  'a:wtr':{ key:'wtr', n:'تعبئة شام كاش', st:[{ k:'dir', l:'الاتجاه', q:'من أين إلى أين؟', t:'opt', L:function(){ return [['نقدي ← شام كاش','من النقدي إلى شام كاش'],['شام كاش ← نقدي','من شام كاش إلى النقدي']]; } },EZS.cur2,EZS.amt],
    rec:function(v){ return { dir:v.dir, cur:v.cur, amount:v.amount, date:v.date, note:null }; } },
  'a:cap':{ key:'cap', n:'دفعة رأس مال', st:[{ k:'partner', l:'الشريك', q:'من دفع؟', t:'name', L:function(){ return partners().map(function(p){ return p.n; }).filter(function(n){ return n!==NOPTR; }); } },EZS.amt],
    rec:function(v){ return { partner:v.partner, amount:v.amount, from:v.partner, date:v.date, method:null, note:null, wal:'نقدي' }; } },
  'a:opay':{ key:'opay', n:'دفعة قسط', st:[{ k:'oblId', l:'الالتزام', q:'عن أي التزام؟', t:'opt', none:'لا توجد أقساط باقية',
      L:function(){ return (ST.obligations||[]).map(function(o){ return [String(o.id),str(o.title),oblCalc(o).left]; }).filter(function(r){ return r[2]>0.005; }).map(function(r){ return [r[0],r[1],'باقي '+usd(r[2])]; }); } },
    ezS('amt',{ def:function(v){ var o=findRec('obl',v.oblId); return o?Math.min(Number(o.monthly)||0,oblCalc(o).left)||null:null; } })],
    rec:function(v){ return { oblId:v.oblId, amount:v.amount, date:v.date, method:null, note:null, wal:'نقدي' }; } },
  'a:pri':{ key:'pri', n:'ذمة خارجية', nodate:1, st:[EZS.cust,EZS.amt], rec:function(v){ return { customer:v.customer, amount:v.amount }; } },
  'a:dbtIn':{ key:'dbt', n:'استدانة من أحد', st:EZDEBT, rec:ezDebt('استدنت') },
  'a:dbtOut':{ key:'dbt', n:'تسديد دين', st:EZDEBT, rec:ezDebt('سدّدت') },
  'a:note':{ key:'note', n:'ملاحظة', st:[{ k:'title', l:'الملاحظة', q:'ماذا تريد أن تكتب؟', t:'text' }], rec:function(v){ return { title:v.title, folder:null, body:null, date:v.date }; } },
  'a:task':{ key:'task', n:'مهمة', st:[{ k:'title', l:'المهمة', q:'ما هي المهمة؟', t:'text' },{ k:'prio', l:'الأهمية', q:'هل هي مهمة؟', t:'opt', L:function(){ return [['مهمة جدًا','مهمة جداً'],['مهمة','مهمة'],['عادية','عادية']]; } }],
    rec:function(v){ return { title:v.title, prio:v.prio, due:null, note:null, date:v.date }; } },
  'a:cus':{ key:'cus', n:'زبون جديد', nodate:1, st:[{ k:'name', l:'الاسم', q:'ما اسم الزبون؟', t:'text' },EZS.phone], rec:function(v){ return { name:v.name, phone:v.phone, whats:null, address:null, note:null }; } },
  'a:merch':{ key:'merch', n:'مورّد جديد', nodate:1, st:[{ k:'name', l:'الاسم', q:'ما اسم المورّد؟', t:'text' },EZS.phone], rec:function(v){ return { name:v.name, phone:v.phone, whats:null, address:null, note:null }; } }
};
function ezLeft(n){ var r=n&&ledger(null).filter(function(x){ return sameName(x.name,n); })[0]; return r&&r.left>0.005?'باقي عليه '+usd(r.left):''; }
function ezTot(){ var t=0; EZ.L.forEach(function(l){ t+=(l.dozens||0)*(l.price||0); }); return r2(t); }

function ezStart(t,pre,L){
  if(!canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  EZ={ t:t, v:Object.assign({ date:today() },EZF[t].pre,pre), L:L&&L.length?L:[{}], li:0, h:[], k:'', s:'' };
  if(pre) ezSteps().forEach(function(s){ if(s.set&&pre[s.k]!==undefined) s.set(EZ.v,pre[s.k]); });
  EZ.k=ezFirst(); ezFill(); if(VIEW==='ezf'){ IOSV=''; render(); window.scrollTo(0,0); } else go('ezf');
}
function ezSteps(){ return EZF[EZ.t].st.filter(function(s){ return !s.on||s.on(EZ.v); }); }
function ezVal(s,i){ return s.ln?EZ.L[i==null?EZ.li:i][s.k]:EZ.v[s.k]; }
function ezCur(){ return ezSteps().filter(function(s){ return s.k===EZ.k; })[0]; }
/* أول سؤال بلا جواب، وإلا المراجعة */
function ezFirst(){ var s=ezSteps().filter(function(x){ return ezVal(x)===undefined; })[0]; return s?s.k:'rev'; }
function ezFill(){ var s=ezCur(), v; EZ.s=''; if(!s) return; v=ezVal(s); if(v===undefined&&s.def) v=s.def(EZ.v); if(v!=null) EZ.s=String(v); }
function ezShow(d){ ezFill(); IOSV=''; NAVDIR=d; render(); window.scrollTo(0,0); var h=$('ezh'); if(h){ h.tabIndex=-1; h.focus({ preventScroll:true }); } }
function ezTo(k){ EZ.h.push([EZ.k,EZ.li]); EZ.k=k; ezShow(1); }
function ezSet(x){ var s=ezCur(); if(!s) return; if(s.ln) EZ.L[EZ.li][s.k]=x; else EZ.v[s.k]=x; if(s.set) s.set(EZ.v,x); ezTo(ezFirst()); }
/* زر الرجوع داخل الأسئلة يرجع سؤالاً واحداً */
function ezBack(){
  if(VIEW!=='ezf'||!EZ||EZ.k==='done'||!EZ.h.length) return false;
  var b=EZ.h.pop(); EZ.k=b[0]; EZ.li=b[1]; if(EZ.k==='rev') ezTrim(); ezShow(-1); return true;
}
function ezTrim(){ var S=ezSteps().filter(function(s){ return s.ln; }); EZ.L=EZ.L.filter(function(l){ return S.every(function(s){ return l[s.k]!==undefined; }); }); EZ.li=Math.max(0,EZ.L.length-1); }
function ezEdit(k,i){ if(i!=null) EZ.li=i; ezTo(k); }
function ezMoreLn(){ EZ.h.push(['rev',EZ.li]); EZ.L.push({}); EZ.li=EZ.L.length-1; EZ.k=ezFirst(); ezShow(1); }
function ezDrop(i){ EZ.L.splice(i,1); EZ.li=EZ.L.length-1; render(); }

function ezU(s){ return typeof s.u==='function'?s.u(EZ.v):(s.u||''); }
function ezFmt(s,x){
  if(x==null||x==='') return '—';
  if(s.t==='num') return ezU(s)==='$'?usd(x):qty(x)+' '+ezU(s);
  if(s.t==='opt'){ var r=s.L(EZ.v).filter(function(o){ return o[0]===x; })[0]; return r?(r[2]?r[1]+' · '+r[2]:r[1]):x; }
  return x;
}
function scrEzf(){
  if(!EZ) return ezHome();
  if(EZ.k==='done') return ezDone();
  if(EZ.k==='rev') return ezRev();
  var s=ezCur(), F=EZF[EZ.t], h=ezHead(s.q,s.k!==F.st[0].k&&F.sub?F.sub(EZ.v):(EZ.L.length>1&&s.ln?F.more:F.n));
  if(s.t==='num'){
    var tip=(s.tip?s.tip(EZ.v):[]).filter(function(x){ return x>0; });
    h+='<div class="ezamt" id="ezamt" aria-live="polite"></div><div id="ezerr" role="alert"></div>'
      + (tip.length?'<div class="eztip">'+tip.map(function(x){ return '<button onclick="ezSetS('+x+')">'+ezFmt(s,x)+'</button>'; }).join('')+'</div>':'')
      + '<div class="ezpad" dir="ltr">'+['1','2','3','4','5','6','7','8','9','.','0','<'].map(function(c){ return '<button onclick="ezKey(\''+c+'\')" aria-label="'+(c==='<'?'مسح':c==='.'?'فاصلة':c)+'">'+(c==='<'?'⌫':c)+'</button>'; }).join('')+'</div>'
      + ezBtn({ n:'التالي' },'star mid','ezNum()');
    setTimeout(ezPaint,0);
  } else if(s.t==='text'){
    h+='<input class="ezin" id="ezin" '+(s.tel?'type="tel" dir="ltr"':'type="text"')+' maxlength="200" aria-label="'+esc(s.l)+'" value="'+esc(EZ.s)+'" onkeydown="if(event.key===\'Enter\')ezText()"><div id="ezerr" role="alert"></div>'+ezBtn({ n:'التالي' },'star mid','ezText()');
  } else if(s.t==='name'){
    h+='<input class="ezin" id="ezin" type="search" enterkeyhint="done" aria-label="بحث أو اسم جديد" placeholder="بحث أو اسم جديد" oninput="ezFind(this.value)" onkeydown="if(event.key===\'Enter\'&&document.querySelector(\'#ezopt .ezb\'))document.querySelector(\'#ezopt .ezb\').click()"><div class="ezg c2" id="ezopt">'+ezOpts('')+'</div>';
  } else {
    var O=s.L(EZ.v);
    h+='<div class="ezg c1">'+O.map(function(o,i){ return ezBtn({ n:o[1], s:o[2] },'mid','ezPick('+i+')'); }).join('')+'</div>'+(O.length?'':emp('box',s.none||'لا يوجد شيء',''));
  }
  return h+(s.skip?ezBtn({ n:s.skip },'mid','ezSet(null)'):'');
}
function ezPick(i){ var o=ezCur().L(EZ.v)[i]; if(o) ezSet(o[0]); }
/* قائمة الأسماء، وما كُتب ولا يوجد يُضاف كاسم جديد */
var EZO=[];
function ezOpts(q){
  var s=ezCur(), n=cnorm(q), L=s.L(EZ.v).filter(function(x){ return !n||cnorm(x).indexOf(n)>=0; }), same=L.some(function(x){ return cnorm(x)===n; });
  EZO=L.slice(0,n?20:12);
  var h=EZO.map(function(x,i){ return ezBtn({ n:x, ic:s.ic?s.ic(x):'' },s.ic?'':'mid','ezSet(EZO['+i+'])'); }).join('');
  if(n&&!same){ EZO.push(q.trim().slice(0,80)); h+=ezBtn({ n:EZO[EZO.length-1], s:'اسم جديد', ic:'plus' },'new','ezSet(EZO['+(EZO.length-1)+'])'); }
  return h;
}
function ezFind(q){ $('ezopt').innerHTML=ezOpts(q); }
function ezPaint(){
  var a=$('ezamt'), s=EZ&&ezCur(); if(!a||!s) return;
  var p=EZ.s.split('.'), t=EZ.s===''?'0':(p[0]||'0').replace(/\B(?=(\d{3})+$)/g,',')+(p.length>1?'.'+p[1]:'');
  a.innerHTML='<bdi dir="ltr">'+t+'</bdi> <i>'+esc(ezU(s))+'</i>'; a.classList.toggle('nil',EZ.s==='');
}
function ezKey(c){
  var v=EZ.s; $('ezerr').textContent='';
  if(EZ.fresh!==EZ.k){ EZ.fresh=EZ.k; if(c!=='<') v=''; }      /* أول رقم يحلّ محلّ القيمة المقترحة */
  if(c==='<') v=v.slice(0,-1); else if(c==='.'){ if(v.indexOf('.')<0) v=(v||'0')+'.'; }
  else if(v.length<12&&!/\.\d{4}$/.test(v)) v=v==='0'?c:v+c;
  EZ.s=v; ezPaint();
  var a=$('ezamt'); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop');
}
function ezSetS(x){ EZ.s=String(x); EZ.fresh=EZ.k; ezNum(); }
function ezErr(m){ var e=$('ezerr'); e.textContent=m; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
function ezNum(){
  var s=ezCur(), n=parseNum(EZ.s), k=s.vk||s.k;
  if(n==null||!(n>0)) return ezErr('اكتب الرقم');
  var er=vldNum(k,n,s.l,k!=='rate'&&ezU(s)==='ل.س'?1000:1); if(er) return ezErr(er);
  if(k==='rate'&&(n<1000||n>100000)) return ezErr('سعر الدولار غير منطقي');
  if(s.k==='advance'&&n>ezTot()+0.005) return ezErr('أكبر من قيمة البيعة '+usd(ezTot()));
  ezSet(n);
}
function ezText(){
  var s=ezCur(), v=$('ezin').value.trim();
  if(!v) return s.skip?ezSet(null):ezErr('اكتب هنا');
  if(s.tel&&!/^[+\d\s\-()]{6,}$/.test(v)) return ezErr('رقم هاتف غير صالح');
  ezSet(v);
}
document.addEventListener('keydown',function(e){
  if(VIEW!=='ezf'||!EZ||!$('ezamt')||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if(/^[\d.]$/.test(e.key)) ezKey(e.key); else if(e.key===',') ezKey('.'); else if(e.key==='Backspace') ezKey('<');
  else if(e.key==='Enter'&&e.target.tagName!=='BUTTON') ezNum(); else return;
  e.preventDefault();
});
function ezRev(){
  var F=EZF[EZ.t], S=ezSteps(), v=EZ.v, n=EZ.L.length, did=0;
  function row(s,i){ return '<button class="ezrow" onclick="ezEdit(\''+s.k+'\''+(s.ln?','+i:'')+')"><span><small>'+esc(s.l)+'</small><b>'+esc(ezFmt(s,ezVal(s,i)))+'</b></span><em>تغيير</em></button>'; }
  var h=ezHead('هل هذا صحيح؟',F.n)+'<div class="ezrows">';
  S.forEach(function(s){
    if(!s.ln){ h+=row(s); return; }
    if(did++) return;
    EZ.L.forEach(function(l,i){
      if(n>1) h+='<h2>'+(i+1)+' من '+n+' <button class="ezx" onclick="ezDrop('+i+')">'+svg('del')+'إزالة</button></h2>';
      S.forEach(function(x){ if(x.ln) h+=row(x,i); }); });
    if(n>1) h+='<h2></h2>';
  });
  if(!F.nodate) h+='<label class="ezrow"><span><small>التاريخ</small><b>'+(v.date===today()?'اليوم':dmy(v.date))+'</b></span><em>تغيير</em><input type="date" aria-label="التاريخ" value="'+v.date+'" max="'+today()+'" onclick="try{this.showPicker()}catch(e){}" onchange="ezDate(this.value)"></label>';
  h+='</div>';
  if(EZ.t==='a:sal') h+='<div class="ezsum"><div><span>المجموع</span><b>'+usd(ezTot())+'</b></div></div>';
  if(ezSyp(v)&&v.rate&&v.amount) h+='<div class="ezsum"><div><span>بالدولار</span><b>'+usd(r2(v.amount/v.rate))+'</b></div></div>';
  if(F.more) h+=ezBtn({ n:F.more, ic:'plus' },'','ezMoreLn()');
  return h+ezBtn({ n:'نعم، حفظ' },'star mid','ezOk()')+ezBtn({ n:'إلغاء' },'mid no','ezQuit()');
}
function ezDate(d){ var e=vldDate(d,'التاريخ'); if(!d||e){ toast(e||'اختر التاريخ'); return; } EZ.v.date=d; render(); }
function ezQuit(){ EZ=null; NAVDIR=-1; NAVH=[]; VIEW='home'; render(); window.scrollTo(0,0); }
function ezOk(){
  if(!EZ||EZ.k!=='rev') return;
  if(ezFirst()!=='rev') return ezTo(ezFirst());
  var F=EZF[EZ.t], R=F.rec(EZ.v,EZ.L), u=UNDO.length;
  EZ.k='done'; EZ.h=[];
  (Array.isArray(R)?R:[R]).forEach(function(r){ addRec(F.key,r); });
  EZ.n=UNDO.length-u; EZ.sum=EZ.t==='a:sal'?usd(ezTot()):'';
  ezShow(1); pump();
}
function ezDone(){
  var F=EZF[EZ.t], v=EZ.v, who=v.customer||v.merchant||v.shop||v.party||v.partner||v.cat||v.name||v.title||'';
  return '<div class="eztick"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><path d="M14 25l7 7 14-15"/></svg></div>'
    + '<div class="ezq mid"><h1 id="ezh">تم الحفظ</h1><p>'+esc([F.n,who,EZ.sum||(v.amount?ezFmt(EZS.amt,v.amount):'')].filter(Boolean).join(' · '))+'</p></div>'
    + '<div class="ezg c1">'+ezBtn({ n:'الرئيسية', ic:'home' },'star','ezQuit()')+ezBtn({ n:'إضافة '+F.n, ic:'plus' },'',"ezStart('"+EZ.t+"')")
    + (canEdit()&&EZ.n?ezBtn({ n:'تراجع عن الحفظ', ic:'edit' },'no','ezUndo()'):'')+'</div>';
}
function ezUndo(){
  var n=EZ.n, u; while(n>0){ u=UNDO.length; undoLast(1); if(UNDO.length===u) return; n--; EZ.n=n; }
  ezQuit();
}
