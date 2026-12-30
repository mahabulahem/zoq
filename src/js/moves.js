/* ═══ كل حركات المال — مصاريف، دفعات، قبض، تصريف، أقساط، امبلاج… ═══ */
function scrMov(){
  var R=periodRange(PERIOD);
  var L=recent(R,0).filter(function(o){
    return !QUERY || match({a:o.t,b:o.s,c:dmy(o.d)},['a','b','c']);
  });
  var inn=0,outn=0;
  L.forEach(function(o){ if(o.amt==null) return;
    if(o.dir>0) inn+=o.amt; else if(o.dir<0) outn+=o.amt; });
  var h=periodBar()+baseBar()+searchBar('ابحث بالبيان أو الاسم أو التاريخ…',false);
  h+='<div class="grid">'
   + kpi('عدد الحركات', L.length,null,null,'sheet')
   + kpi('داخل', usd(r2(inn)),'pos',null,'in')
   + kpi('يظهر', usd(r2(outn)),'neg',null,'out')
   + kpi('الصافي', usd(r2(inn-outn)), (inn-outn)>=0?'pos':'neg',null,'cash')
   + '</div>';
  h+=sec('الحركات', L.length+' حركة · اضغط على أي منها لتعديلها أو حذفها',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد حركات مطابقة':'لا توجد حركات في هذه الفترة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(rowHtml).join('')+'</div></div>';
}
/* اسم نوع العملية — يظهر بكل سطر بصفحة الحركات */
var MOVT = {
  cap:  ['دفعة رأس مال','in'],   pay:  ['دفعة من زبون','in'],
  exp:  ['مصروف بالدولار','out'], syp: ['مصروف بالسوري','out'],
  sal:  ['بيعة جديدة','tl'],      fx:  ['تصريف عملة','tl'],
  opay: ['دفعة قسط','out'],       yinv:['فاتورة شراء خيط','out'],
  pri:  ['ذمة خارجية','tl'],      pack:['حركة امبلاج','tl'],
  mmov: ['حركة مستودع','tl'],     prod:['إنتاج','tl']
};
function movName(o){
  var d=MOVT[o.key];
  if(!d) return '';
  if(o.key==='pack') return pkOut(o.rec)?'استلام من الورشة':'تسليم للورشة';
  if(o.key==='pay')  return isOnAcct(o.rec)?'دفعة على الحساب':'دفعة من زبون';
  if(o.key==='fx')   return fxOut(o.rec)?'تصريف دولار ← سوري':'تصريف سوري ← دولار';
  return d[0];
}
function movCls(o){ var d=MOVT[o.key]; return d?d[1]:'tl'; }

function rowHtml(o){
  var amt = (o.amt==null) ? '—' : ((o.dir>0?'+':(o.dir<0?'−':''))+usd(o.amt));
  var cls = o.dir>0?'in':(o.dir<0?'out':'');
  var id = (o.rec && o.rec.id!=null) ? String(o.rec.id) : '';
  var tag = id ? (' data-open="rec:'+esc(o.key)+':'+esc(id)+'"') : '';
  var nm=movName(o);
  return '<'+(id?'button':'div')+' class="r" type="button"'+tag+'>'
    + '<div class="chip">'+svg(o.ic)+'</div>'
    + '<div class="m"><div class="t">'+esc(o.t)+'</div>'
    + (nm?('<div class="mtag '+movCls(o)+'">'+esc(nm)+'</div>'):'')
    + '<div class="s">'+esc(o.s)+' · '+dmy(o.d)+'</div></div>'
    + '<div class="a '+cls+'">'+amt+'</div></'+(id?'button':'div')+'>';
}
/* ═════════════════ نوع المصروف ═════════════════ */
/* فارغاً = ما زال غير مصنَّف، ومنعامله معاملة «جاري» بالحساب حتى لا يصنّفه. */
function expKind(x){
  /* تصنيف «أصول» = شراء أصل → تأسيسي دايماً، وبيطلع تلقائياً بصفحة الأصول */
  if(cnorm(str(x&&x.cat))===cnorm('أصول')) return 'تأسيسي';
  var k=str(x&&x.kind).trim(); return k==='تأسيسي'?'تأسيسي':'جاري';
}
function expNew(x){ return str(x&&x.kind).trim()===''; }

/* ═══════════ المسحوبات الشخصية للشركاء ═══════════
   «مصروف + اسم الشريك» ليس مصاريف معمل —
   هي مسحوبات شريك على حساب أرباحه. فما تنقّص ربح المعمل، فقط تنقّص
   السيولة، وبتنخصم من حصّته وقت التقاسم.
   منطابق الأسماء بالتطبيع (همزة/ألف) حتى لا يختلف الاسم بسبب الهمزة. */
var PTRN = [];
/* آخر كلمة من الاسم تكفي لمعرفة الشريك */
function ptrIn(t){
  var L=PTRN.slice(-1).concat(PTRN.slice(0,-1));
  for(var i=0;i<L.length;i++){ var w=cnorm(L[i].split(/\s+/).pop()); if(w && t.indexOf(w)>-1) return L[i]; }
  return '';
}
function drawOf(x){
  var c=cnorm(str(x&&x.cat));
  if(!c) return '';
  for(var i=0;i<PTRN.length;i++) if(c===cnorm('مصروف '+PTRN[i])) return PTRN[i];
  return '';
}
/* اسم الشريك مثل لا يكتبه المستخدم → الاسم الموحّد */
function ptrCanon(v){
  var t=cnorm(v);
  if(!t) return 'غير محدّد';
  return ptrIn(t) || str(v).trim();
}
/* صرف حصة شريك من أرباح فترة انتهت وانوثّقت.
   هذا ليس مسحوبات جديدة — هو دفع تسوية سابقة. فما يُحتسب
   بمسحوبات أي فترة جاية، وما ينقّص الربح، فقط ينقّص السيولة. */
function payoutOf(x){
  if(cnorm(str(x&&x.cat))!==cnorm('توزيع أرباح')) return '';
  var d=cnorm(str(x&&x.desc));
  for(var i=0;i<PTRN.length;i++) if(d.indexOf(cnorm(PTRN[i]))>-1) return PTRN[i];
  return ptrIn(d) || 'غير محدّد';
}
/* الدلو المحاسبي لأي مصروف */
function expBucket(x){
  if(payoutOf(x)) return 'توزيع';
  if(drawOf(x)) return 'مسحوبات';
  return expKind(x)==='تأسيسي' ? 'تأسيسي' : 'جاري';
}
/* مجاميع المصاريف بالثلاث دلاء — للدولار والسوري سوا */
function expBuckets(R){
  var o={ run:0, cap:0, draw:0, pay:0, runN:0, capN:0, drawN:0, payN:0, by:{}, payBy:{} };
  function add(x, a){
    var b=expBucket(x);
    if(b==='توزيع'){ var pw=payoutOf(x); o.pay+=a; o.payN++;
      o.payBy[pw]=r2((o.payBy[pw]||0)+a); return; }
    if(b==='مسحوبات'){ var w=drawOf(x); o.draw+=a; o.drawN++;
      o.by[w]=r2((o.by[w]||0)+a); return; }
    if(b==='تأسيسي'){ o.cap+=a; o.capN++; return; }
    o.run+=a; o.runN++;
  }
  (ST.expenses||[]).forEach(function(x){
    if(R && !inRx(x,R)) return; add(x, Number(x.amount)||0); });
  (ST.syp||[]).forEach(function(x){
    if(R && !inRx(x,R)) return;
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt); });
  o.run=r2(o.run); o.cap=r2(o.cap); o.draw=r2(o.draw); o.pay=r2(o.pay);
  return o;
}

/* ═══════════ نسب الشركاء ═══════════
   منخزّنهن نص بسيط بالإعدادات: «الأول:50 · الثاني:50».
   وفي نسب سابقة ونسب حالية مع تاريخ بداية — لأن الشراكة تتغيّر. */
function shrParse(t){
  var out=[];
  str(t).split(/[·،,\n]+/).forEach(function(part){
    var m=str(part).split(':');
    if(m.length<2) return;
    var nm=str(m[0]).trim(), pc=Number(str(m[1]).replace(/[^0-9.]/g,''));
    if(nm && pc>0) out.push({ n:nm, p:pc });
  });
  return out;
}
function shrFrom(){ return str(ST&&ST.shrFrom).trim(); }
function shrFor(date){
  var f=shrFrom();
  var t=(f && str(date)>=f) ? str(ST.shrNew) : str(ST.shrOld);
  var L=shrParse(t);
  return L.length?L:shrParse(ST.shrNew);
}
function shrTxt(L){
  return L.map(function(x){ return x.n+' '+(Math.round(x.p*100)/100)+'٪'; }).join(' · ');
}
function expUnset(){ return (ST.expenses||[]).filter(expNew); }

/* ═════════════════ المصاريف ═════════════════ */
var EXPG=0;                         /* ٠ = كل السجلات · ١ = مجموعات التصنيف */
var EXPO={};                        /* أي مجموعة مفتوحة */
function expGrp(v){ EXPG=v; EXPO={}; renderBody(); }
function expTog(c){ EXPO[c]=!EXPO[c]; renderBody(); }
function scrExp(){
  var sub=SEG.exp||'exp';
  var h='<div class="seg">'
    + '<button class="'+(sub==='exp'?'on':'')+'" onclick="setSeg(\'exp\',\'exp\')">'
    +   svg('cash',2)+'بالدولار</button>'
    + '<button class="'+(sub==='syp'?'on':'')+'" onclick="setSeg(\'exp\',\'syp\')">'
    +   svg('syp',2)+'بالسوري</button>'
    + '</div>' + periodBar() + baseBar();
  if(sub!=='exp') return h + rateBar() + searchBar('ابحث عن بيان…',false) + listBlock(sub);
  h+='<div class="seg">'
   + '<button class="'+(EXPG?'':'on')+'" onclick="expGrp(0)">'+svg('sheet',2)+'كل السجلات</button>'
   + '<button class="'+(EXPG?'on':'')+'" onclick="expGrp(1)">'+svg('chart',2)+'حسب التصنيف</button>'
   + '</div>';
  var un=expUnset().length;
  h+='<div class="cta" style="margin-bottom:12px">'
   + '<button class="btn g" onclick="go(\'excat\')">'+svg('edit')
   + 'مراجعة التصنيفات</button></div>';
  if(un) h+= '<button class="card pad" onclick="go(\'expk\')" style="display:block;width:100%;'
    + 'text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
    + '<div style="font-weight:750;font-size:14px;margin-bottom:3px">'
    +   un+' مصروف ما زال غير مصنَّف</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
    +   'صنّفها تأسيسية أو جارية ليظهر ربح الشهر صحيحاً · اضغط هنا</div></button>';
  /* المجاميع الثلاثة — أهم رقم بالصفحة: ما ينقّص الربح فعلاً وشو لأ */
  var R2=periodRange(PERIOD), B=expBuckets(R2);
  h+='<div class="grid" style="margin-bottom:12px">'
   + kpi('جارية — تُنقص الربح', usd(B.run), B.run>0.005?'neg':'', B.runN+' حركة','exp')
   + kpi('تأسيسية — أصول', usd(B.cap), null, B.capN+' حركة','box')
   + kpi('مسحوبات الشركاء', usd(B.draw), B.draw>0.005?'amb':'', B.drawN+' حركة','cust')
   + '</div>';
  if(B.draw>0.005){
    var by=[]; for(var _k in B.by) by.push(_k+' '+usd(B.by[_k]));
    h+='<div class="fhint" style="padding:0 4px 10px">المسحوبات: '+esc(by.join(' · '))
     + ' — هي على حساب أرباحهم وليست مصروفاً للمعمل، فلا تُنقص الربح. '
     + '<b>تقاسم الأرباح</b> بصفحة المزيد.</div>';
  }
  /* دفعات الأقساط — مصاري طلعت من الصندوق، يجب تبين وقت الجرد */
  var OP=(ST.oblPays||[]).filter(function(x){ return inRx(x,R2); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  if(OP.length){
    var opT=0; OP.forEach(function(x){ opT+=Number(x.amount)||0; });
    h+='<button type="button" class="r" onclick="opFold()" style="width:100%;'
     + 'background:var(--card);border:1px solid var(--line);border-radius:14px;'
     + 'margin:12px 0 0;box-shadow:var(--sh)">'
     + '<div class="chip">'+svg('obl')+'</div>'
     + '<div class="m"><div class="t">دفعات الأقساط</div>'
     + '<div class="s">'+OP.length+' دفعة · '+usd(r2(opT))+'</div></div>'
     + '<div class="x"><div class="s">'+(OPEN_OP?'إخفاء ▴':'عرض ▾')+'</div></div></button>';
    if(OPEN_OP)
    h+='<div class="card" style="margin-top:8px"><div class="rows">'+OP.slice(0,15).map(function(x){
         var o=oblById(x.oblId);
         return '<button class="r" type="button" data-open="row:opay:'+esc(x.id)+'">'
          + '<div class="chip">'+svg('obl')+'</div>'
          + '<div class="m"><div class="t">'+esc(o?str(o.title):'قسط')+'</div>'
          + '<div class="s">'+dmy(x.date)
          +   (x.method?(' · '+esc(str(x.method))):'')
          +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
          + '<div class="x"><div class="a out">−'+usd(x.amount)+'</div>'
          + '<div class="s">قسط</div></div></button>';
       }).join('')
     + (OP.length>15?('<div class="r"><div class="m"><div class="s">'
         + '…و'+(OP.length-15)+' دفعة — كلها بصفحة الالتزامات</div></div></div>'):'')
     + '</div></div>'
     + '<div class="fhint" style="padding:6px 4px">هذه الدفعات <b>تُنقص السيولة</b> '
     + 'ولا <b>تُنقص ربح الشهر</b> — لأنها تسديد دَين لا مصروف تشغيلي، '
     + 'وكلفة الأصل احتُسبت عند شرائه.</div>'
     + '<div class="cta" style="margin-top:4px"><button class="btn g" onclick="go(\'obl\')">'
     + 'صفحة الالتزامات</button></div>';
  }
  h+= rateBar();
  h+= searchBar('ابحث عن بيان أو تصنيف…',!EXPG);
  return h + (EXPG?expGroups():listBlock('exp'));
}

/* ═════════════════ تصنيف المصاريف القديمة ═════════════════ */
/* منجمع الاختيارات بالذاكرة ومنبعتهن دفعة واحدة — استدعاء واحد بدل عشرات. */
var OPEN_OP=0;
function opFold(){ OPEN_OP=OPEN_OP?0:1; render(); }

var EXPK = { pick:{}, only:1 };

function expkList(){
  var L=(ST.expenses||[]).slice();
  if(EXPK.only) L=L.filter(function(x){ return expNew(x) && EXPK.pick[x.id]===undefined; });
  L.sort(function(a,b){ return str(b.date)>str(a.date)?1:-1; });
  return L;
}
function expkSet(id,v){ EXPK.pick[id]=v; renderBody(); }
function expkAll(v){
  (ST.expenses||[]).forEach(function(x){ if(expNew(x)) EXPK.pick[x.id]=v; });
  renderBody(); toast('حُدّدت كلها — اضغط حفظ');
}
function expkOnly(v){ EXPK.only=v?1:0; renderBody(); }
function expkClear(){ EXPK.pick={}; renderBody(); }

function expkCount(){ var n=0; for(var k in EXPK.pick) n++; return n; }

/* ═══ مراجعة تصنيفات المصاريف ═══
   تعرضلك المصاريف القديمة وبتخليك تصنّفها بضغطة، بالدولار وبالسوري. */
var EXC={ pick:{}, only:1, cur:'all' };
function excSet(id,v){ EXC.pick[id]=v; renderBody(); }
function excOnly(v){ EXC.only=v; renderBody(); }
function excCur(v){ EXC.cur=v; renderBody(); }
/* تصنيف «معروف» = موجود بقائمة التصنيفات (الجاهزة + الذي أضفتها أنت).
   المصروف القديم الذي تصنيفه اسم ليس بالقائمة — مثل «مكنات» — يجب يظهر
   بصفحة المراجعة، لأنه هو بالضبط الذي التقرير لا يعرف يحطه بمكانه. */
function catKnown(c){
  var v=str(c).trim(); if(!v) return false;
  return catBand(v)!=null;      /* يعرف التقرير يحطه بمكانه؟ */
}
function excNeeds(x){ return !catKnown(x && x.cat); }
function excNeedN(){
  var n=0;
  (ST.expenses||[]).forEach(function(x){ if(excNeeds(x)) n++; });
  (ST.syp||[]).forEach(function(x){ if(excNeeds(x)) n++; });
  return n;
}
function excList(){
  var L=[];
  if(EXC.cur!=='syp') (ST.expenses||[]).forEach(function(x){ L.push({x:x,k:'exp'}); });
  if(EXC.cur!=='usd') (ST.syp||[]).forEach(function(x){ L.push({x:x,k:'syp'}); });
  if(EXC.only) L=L.filter(function(r){ return excNeeds(r.x); });
  L.sort(function(a,b){ return str(b.x.date)>str(a.x.date)?1:-1; });
  return L;
}
function excCount(){ var n=0; for(var k in EXC.pick) if(EXC.pick[k]) n++; return n; }
function excClear(){ EXC.pick={}; renderBody(); }
function excSave(){
  var n=excCount(); if(!n){ toast('لم تختر أي تصنيف'); return; }
  var jobs=[];
  ['expenses','syp'].forEach(function(list){
    (ST[list]||[]).forEach(function(x){
      var v=EXC.pick[x.id];
      if(!v) return;
      var rec=JSON.parse(JSON.stringify(x)); rec.cat=v;
      localUpd(list==='syp'?'syp':'exp', rec);
      jobs.push({ key:(list==='syp'?'syp':'exp'), rec:rec });
    });
  });
  EXC.pick={};
  render();
  jobs.forEach(function(j){ enqueue(j.key,'update',j.rec); });
  toast('حُفظ '+n+' تصنيف ✓');
}
function scrExcat(){
  var L=excList(), chosen=excCount();
  var noCat=excNeedN();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   +   'صنّف مصاريفك القديمة لتظهر في مكانها الصحيح في التقرير الشهري وحساب الربح. '
   +   'اضغط على المصروف واختر تصنيفه.'
   + '</div></div>'
   + '<div class="seg sm">'
   +   '<button class="'+(EXC.only?'on':'')+'" onclick="excOnly(1)">تحتاج تصنيف ('+noCat+')</button>'
   +   '<button class="'+(EXC.only?'':'on')+'" onclick="excOnly(0)">الكل</button>'
   + '</div>'
   + '<div class="seg sm">'
   +   '<button class="'+(EXC.cur==='all'?'on':'')+'" onclick="excCur(\'all\')">الاثنين</button>'
   +   '<button class="'+(EXC.cur==='usd'?'on':'')+'" onclick="excCur(\'usd\')">بالدولار</button>'
   +   '<button class="'+(EXC.cur==='syp'?'on':'')+'" onclick="excCur(\'syp\')">بالسوري</button>'
   + '</div>';

  if(chosen) h+='<div class="card pad">'
    + '<button class="btn" style="width:100%" onclick="excSave()">احفظ '+chosen+' تصنيف</button>'
    + '<button class="btn g" style="width:100%;margin-top:8px" onclick="excClear()">'
    + 'أزل الاختيارات</button></div>';

  h+=sec('المصاريف', L.length+' مصروف',null,null,'exp');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (EXC.only?'كل المصاريف تصنيفها معروف ✓ — اضغط «الكل» لتعديل أي مصروف'
              :'لا يوجد مصاريف')+'</div></div>';

  h+='<div class="card"><div class="rows">'+L.slice(0,150).map(function(r){
    var x=r.x, sel=EXC.pick[x.id]||str(x.cat);
    var amt = r.k==='syp' ? (qty(x.amount)+' ل.س') : usd(x.amount);
    return '<div class="r" style="flex-direction:column;align-items:stretch;gap:8px">'
     + '<div style="display:flex;align-items:center;gap:11px">'
     +   '<div class="chip">'+svg(catIco(sel))+'</div>'
     +   '<div class="m"><div class="t">'+esc(str(x.desc)||'مصروف')+'</div>'
     +     '<div class="s">'+dmy(x.date)+' · '+amt
     +       (str(x.cat)
              ? (' · <span class="tag"'+(catKnown(x.cat)?'':' style="color:var(--amb)"')+'>'
                 + esc(x.cat)+(catKnown(x.cat)?'':' — ليس بالقائمة')+'</span>')
              : ' · بلا تصنيف')+'</div></div>'
     +   '<button class="bkb" style="flex-shrink:0" onclick="openM(\''+r.k+'\',\''
     +     esc(x.id)+'\')">تعديل</button>'
     + '</div>'
     + '<div class="chps" style="margin:0">'+CATS.map(function(c){
         return '<button type="button" class="chp'+(sel===c[0]?' on':'')+'" '
           + 'onclick="excSet(\''+esc(x.id)+'\',\''+esc(c[0]).replace(/'/g,"\\'")+'\')">'
           + esc(c[0])+'</button>'; }).join('')+'</div>'
     + '</div>';
  }).join('')+'</div></div>';
  if(L.length>150) h+='<div class="fhint" style="padding:6px 4px"> نعرض ١٥٠ — صنّفها واحفظ ليظهر لك الباقي.</div>';
  return h;
}

function scrExpk(){
  var un=expUnset().length, chosen=expkCount(), L=expkList();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   +  '<b style="color:var(--ink)">مصروف جاري</b> = مصروف الشغل اليومي (خيط، كهرباء، أجور، '
   +  'إيجار) — يُحتسب ويُقلّل ربح الشهر.<br>'
   +  '<b style="color:var(--ink)">مصروف تأسيسي</b> = أنفقته مرة واحدة لتأسيس المعمل (آلات، '
   +  'تجهيزات، دهان المحل) — لا يُحتسب في ربح الشهر لأنه ليس مصروفاً شهرياً.'
   + '</div></div>'
   + sec('لم تُصنَّف بعد', un+' مصروف',null,null,'exp');

  if(!un && !chosen) return h + '<div class="empty">كل المصاريف مصنّفة ✓</div>';

  h += '<div class="card pad">'
    + '<div style="display:flex;gap:8px">'
    + '<button class="btn g" onclick="expkAll(\'جاري\')">حدّد الكل جاري</button>'
    + '<button class="btn g" onclick="expkAll(\'تأسيسي\')">حدّد الكل تأسيسي</button>'
    + '</div>'
    + (chosen? ('<button class="btn" style="width:100%;margin-top:10px" onclick="expkSave()">'
        + 'احفظ '+chosen+' تصنيف</button>'
        + '<button class="btn g" style="width:100%;margin-top:8px" onclick="expkClear()">'
        + 'تراجع عن الاختيارات</button>') : '')
    + '<div class="fhint">اضغط بجانب كل مصروف. لن يُحفظ شيء حتى تضغط «احفظ».</div>'
    + '</div>';

  if(chosen) h += '<div class="seg" style="margin-top:12px">'
    + '<button class="'+(EXPK.only?'on':'')+'" onclick="expkOnly(1)">الباقي فقط</button>'
    + '<button class="'+(EXPK.only?'':'on')+'" onclick="expkOnly(0)">كلها</button></div>';

  if(!L.length) return h + '<div class="empty">انتهت — اضغط «احفظ»</div>';

  h += '<div class="card">' + L.map(function(x){
      var cur = EXPK.pick[x.id]!==undefined ? EXPK.pick[x.id] : str(x.kind).trim();
      return '<div class="r">'
        + '<div class="chip">'+svg(catIcon(x.cat))+'</div>'
        + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
        +   '<div class="s">'+esc(dmy(x.date))+' · '+esc(x.cat||'بدون تصنيف')
        +   ' · '+usd(x.amount)+'</div></div>'
        + '<div class="x" style="display:flex;gap:5px;flex-shrink:0">'
        +   '<button class="bkb'+(cur==='جاري'?' on':'')+'" '
        +     'onclick="expkSet(\''+esc(x.id)+'\',\'جاري\')">جاري</button>'
        +   '<button class="bkb'+(cur==='تأسيسي'?' on':'')+'" '
        +     'onclick="expkSet(\''+esc(x.id)+'\',\'تأسيسي\')">تأسيسي</button>'
        + '</div></div>';
    }).join('') + '</div>';
  return h;
}

function expkSave(){
  var n=expkCount();
  if(!n){ toast('لم تختر شيئاً'); return; }
  busy(true);
  var map=EXPK.pick;
  srv('mutate',['exp', 'expkind', {map:map}], function(){
      busy(false);
      /* منحدّث النسخة التي بالذاكرة بدل لا نجيب الحالة كلها من جديد */
      (ST.expenses||[]).forEach(function(x){ if(map[x.id]!==undefined) x.kind=map[x.id]; });
      EXPK.pick={}; render(); toast('حُفظ تصنيف '+n+' مصروف');
    }, function(e){ busy(false); fail(e); });
}

/* ── تجميع المصاريف حسب التصنيف ── */
function catsOf(R){
  var L=(ST.expenses||[]).filter(function(x){
    return inRx(x,R) && match(x,['desc','cat']); });
  var m={}, tot=0;
  L.forEach(function(x){
    var c=str(x.cat).trim()||'بدون تصنيف';
    if(!m[c]) m[c]={ c:c, n:0, v:0, last:'' };
    m[c].n++; m[c].v+=Number(x.amount)||0;
    if(str(x.date)>m[c].last) m[c].last=str(x.date);
    tot+=Number(x.amount)||0;
  });
  var out=[]; for(var k in m){ m[k].v=r2(m[k].v); out.push(m[k]); }
  out.sort(function(a,b){ return b.v-a.v; });
  return { list:out, total:r2(tot), rows:L };
}
function expGroups(){
  var R=periodRange(PERIOD), G=catsOf(R);
  var h='<div class="grid">'
   + kpiT('exp','مجموع المصاريف', usd(G.total),null,'wallet')
   + kpi('عدد التصنيفات', G.list.length,null,null,'chart')
   + kpi('عدد الحركات', G.rows.length,null,null,'sheet')
   + kpi('أكبر تصنيف', G.list.length?esc(G.list[0].c):'—',null,
       G.list.length?('$'+money(G.list[0].v)):null,'debt')
   + '</div>' + sec('التصنيفات', G.list.length+' تصنيف',null,null,'chart');
  if(!G.list.length) return h+'<div class="card">'
    + emp('wallet','لا توجد مصاريف في هذه الفترة','غيّر المدة من الأعلى أو أضف مصروفاً من زر +')+'</div>';
  h+=G.list.map(function(g){
    var pctv=G.total?Math.round(g.v/G.total*100):0;
    var open=!!EXPO[g.c];
    var body='';
    if(open){
      var rows=G.rows.filter(function(x){
        return (str(x.cat).trim()||'بدون تصنيف')===g.c; }).slice().reverse();
      body='<div class="rows">'+rows.map(function(x){
        return '<button class="r" onclick="rowMenu(\'exp\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg(catIcon(x.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
          + '<div class="s">'+dmy(x.date)+'</div></div>'
          + '<div class="a out">−$'+money(x.amount)+'</div></button>'; }).join('')+'</div>'
        + '<div class="cdef"><span>'+g.n+' حركة · '+pctv+'٪ من مصاريف الفترة</span>'
        + '<button type="button" onclick="expCat(\'' +esc(g.c)+ '\')">اعرض حركة هذا التصنيف</button></div>';
    }
    return '<div class="cgrp">'
      + '<button class="cgh" type="button" onclick="expTog(\'' +esc(g.c)+ '\')">'
      + '<div class="chip">'+svg(catIcon(g.c))+'</div>'
      + '<div class="cgn"><b>'+esc(g.c)+'</b><span>'+g.n+' حركة · آخرها '+dmy(g.last)+'</span></div>'
      + '<div class="cga">−$'+money(g.v)+'</div>'
      + '<div class="cgc">'+(open?'▾':'‹')+'</div></button>'
      + '<div class="cgbar"><i style="width:'+pctv+'%"></i></div>'
      + body + '</div>';
  }).join('');
  return h;
}
/* ── صفحة حركة تصنيف واحد ── */
var CAT1='';
function expCat(c){ CAT1=c; VIEW='cat1'; render(); window.scrollTo(0,0); }
function scrCat1(){
  var c=CAT1;
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'exp\')">‹ المصاريف</button>';
  var all=(ST.expenses||[]).filter(function(x){
    return (str(x.cat).trim()||'بدون تصنيف')===c; });
  if(!all.length) return back+'<div class="card">'
    + emp('wallet','لا يوجد حركات على «'+c+'»','قد تكون حُذفت أو تغيّر تصنيفها')+'</div>';
  var R=periodRange(PERIOD);
  var L=all.filter(function(x){ return inRx(x,R); })
           .slice().sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
  var per=r2(L.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var lifetime=r2(all.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var before=r2(lifetime-per);
  var avg=L.length?r2(per/L.length):0;
  var h=back+periodBar();
  h+='<div class="grid">'
   + kpiT('exp','مصاريف الفترة', usd(per),null,'wallet')
   + kpi('عدد الحركات', L.length,null,null,'sheet')
   + kpi('متوسط الحركة', L.length?usd(avg):'—',null,null,'scale')
   + kpi('قبل الفترة', usd(before),null,null,'cal')
   + kpi('الرصيد الأخير', usd(lifetime),null,'من أول يوم لآخر الفترة','chart')
   + kpi('حصته من الفترة', catShare(R,c)+'٪',null,null,'debt')
   + '</div>';
  h+=sec('الحركة بالتسلسل', c,null,null,catIcon(c));
  if(!L.length) return h+'<div class="card">'
    + emp('cal','لا توجد حركة في هذه المدة','جرّب مدة أوسع من الأعلى')+'</div>';
  var run=0;
  h+='<div class="card"><div class="rows">'+L.map(function(x){
    run=r2(run+(Number(x.amount)||0));
    return '<button class="r" onclick="rowMenu(\'exp\',\'' +esc(x.id)+ '\')">'
      + '<div class="chip">'+svg(catIcon(c))+'</div>'
      + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
      + '<div class="s">'+dmy(x.date)+' · تراكمي '+usdi(run)+'</div></div>'
      + '<div class="a out">−$'+money(x.amount)+'</div></button>'; }).join('')
   + '</div></div>';
  return h;
}
function catShare(R,c){
  var tot=0, mine=0;
  (ST.expenses||[]).forEach(function(x){
    if(!inRx(x,R)) return;
    var v=Number(x.amount)||0; tot+=v;
    if((str(x.cat).trim()||'بدون تصنيف')===c) mine+=v;
  });
  return tot?Math.round(mine/tot*100):0;
}
