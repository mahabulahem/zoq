/* ═════════════════ الشركاء ═════════════════ */
/* كل دفعة رأس مال لها شريك. الصفحة تجمع دفعات كل واحد،
   وبتبيّن حصّته من مجموع رأس المال، وبتخليك تنسب الدفعات القديمة بضغطة. */
var PTRC = ['#2a78d6','#eb6834','#146c2e','#8a5a00','#7A2E3B','#0E6E68'];

/* ══════════════════════════════════════════════════════════════
   حساب رأس مال الشركاء
   ─────────────────────────────────────────────────────────────
   جهتين منفصلتين تماماً، وهاد أهم شيء:

   ١ · جهة الأصول — من دفع كلفة التأسيس ومين المفروض يتحمّلها.
       المكنات القديمة على شركاء المرحلة الأولى، والتوسعة على
       الذي متفقين عليها. واللي دفع أكثر من حصّته يصبح له دين
       على الباقيين، وبينسدّد تسويات يناتهن.

   ٢ · جهة التشغيل — الأرباح تتقسم بنسب أخرى خالص (صفحة تقاسم
       الأرباح). ما لها علاقة بمين دفع المكنات.

   لو خلطنا الجهتين يظهر الشريك الجديد «مدين» بمكنات ما له
   علاقة فيها — ولهيك مفصولين.
   ══════════════════════════════════════════════════════════════ */

/* دفعات رأس المال الذي راحت على كلفة التأسيس */
function capPayIds(){
  var m={};
  str(ST&&ST.capPayIds).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function isCapPay(x){ return !!capPayIds()[String(x&&x.id)]; }
function capPayToggle(id){
  var ids=capPayIds();
  if(ids[id]) delete ids[id]; else ids[id]=1;
  var out=[]; for(var k in ids) out.push(k);
  var txt=out.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'دفعات رأس مال للتأسيس',value:txt}], function(){ busy(false); ST.capPayIds=txt; render(); }, function(e){ busy(false); fail(e); });
}
/* مصاريف التوسعة المعلّمة بالإيد — قائمة معرّفات بالإعدادات */
function expIdSet(){
  var m={};
  str(ST&&ST.expIds).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function expFrom(){ return str(ST&&ST.expFrom).trim(); }
/* التزامات اشترينا فيها أصل (مكنات بالتقسيط) — أقساطها المدفوعة
   تُحتسب كلفة تأسيس مثل أي مصروف تأسيسي.
   منخزّن: «معرّف:المجموعة» مفصولين بفاصلة. */
function oblCapMap(){
  var m={};
  str(ST&&ST.oblCap).split(/[,\n]+/).forEach(function(part){
    var a=str(part).split(':');
    if(a.length<2) return;
    var id=str(a[0]).trim(), g=str(a[1]).trim();
    if(id && g) m[id]=g;
  });
  return m;
}
function oblCapOf(o){ return oblCapMap()[String(o&&o.id)] || ''; }
function oblCapSet(id,g){
  var m=oblCapMap();
  if(g) m[String(id)]=g; else delete m[String(id)];
  var out=[]; for(var k in m) out.push(k+':'+m[k]);
  var txt=out.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'التزامات تأسيسية',value:txt}], function(){ busy(false); ST.oblCap=txt; render(); }, function(e){ busy(false); fail(e); });
}
/* أقساط مدفوعة على التزامات تأسيسية — بند بند */
function oblCapPays(){
  var m=oblCapMap(), out=[];
  if(!Object.keys(m).length) return out;
  (ST.oblPays||[]).forEach(function(x){
    var g=m[String(x.oblId)]; if(!g) return;
    var o=oblById(x.oblId);
    out.push({ id:'opay:'+String(x.id), d:str(x.date),
               t:'قسط — '+(o?str(o.title):'التزام'),
               cat:(o?(str(o.title)||'أقساط'):'أقساط'),
               v:r2(Number(x.amount)||0), cur:'$', g:g, kind:'opay' });
  });
  /* المدفوع سابقاً — سُجّل بخانة «مدفوع سابقاً» ليس كدفعة */
  (ST.obligations||[]).forEach(function(o){
    var g=m[String(o.id)]; if(!g) return;
    var pre=Number(o.prePaid)||0; if(!(pre>0.005)) return;
    out.push({ id:'pre:'+String(o.id), d:str(o.start)||str(o.dueDate)||'',
               t:'مدفوع سابقاً — '+str(o.title),
               cat:str(o.title)||'أقساط', v:r2(pre), cur:'$', g:g, kind:'pre' });
  });
  return out;
}
/* لأي مجموعة تحمّل ينتمي هذا المصروف التأسيسي */
function capGroup(x){
  if(expBucket(x)!=='تأسيسي') return '';
  var ids=expIdSet();
  if(ids[String(x.id)]) return 'توسعة';
  var f=expFrom();
  if(f && str(x.date)>=f) return 'توسعة';
  return 'تأسيس أول';
}
/* مجاميع التأسيس حسب المجموعة */
function capGroups(){
  var o={ first:0, exp:0, firstN:0, expN:0, list:[] };
  function add(x,a,cur){
    var g=capGroup(x); if(!g) return;
    if(g==='توسعة'){ o.exp+=a; o.expN++; } else { o.first+=a; o.firstN++; }
    o.list.push({ id:String(x.id), d:str(x.date), t:str(x.desc),
                  cat:str(x.cat), v:a, g:g, cur:cur });
  }
  (ST.expenses||[]).forEach(function(x){ add(x, Number(x.amount)||0, '$'); });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt, 'ل.س'); });
  /* أقساط الالتزامات التأسيسية — مصاري طلعت واشترت أصل */
  oblCapPays().forEach(function(x){
    if(x.g==='توسعة'){ o.exp+=x.v; o.expN++; } else { o.first+=x.v; o.firstN++; }
    o.list.push(x);
  });
  o.first=r2(o.first); o.exp=r2(o.exp);
  o.list.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  return o;
}
/* حساب كل شريك: دفع ↔ المفروض يتحمّل */
function capAcct(){
  var G=capGroups();
  var F=shrParse(ST&&ST.capFirst), E=shrParse(ST&&ST.capExp);
  var fs=0, es=0;
  F.forEach(function(x){ fs+=x.p; });
  E.forEach(function(x){ es+=x.p; });

  var A={}, order=[];
  function who(nm){
    nm=ptrCanon(nm);
    if(!A[nm]){ A[nm]={ n:nm, paid:0, bear:0, bearF:0, bearE:0,
                        gave:0, got:0, bal:0 }; order.push(A[nm]); }
    return A[nm];
  }
  F.forEach(function(x){ who(x.n).bearF = fs>0 ? r2(G.first*x.p/fs) : 0; });
  E.forEach(function(x){ who(x.n).bearE = es>0 ? r2(G.exp*x.p/es)   : 0; });
  /* دفعات رأس المال — منفصلين: الذي للتأسيس واللي رأس مال تشغيلي */
  (ST.capital||[]).forEach(function(x){
    var w=who(x.partner), a=Number(x.amount)||0;
    w.all=r2((w.all||0)+a);
    if(isCapPay(x)) w.paid += a; else w.work=r2((w.work||0)+a);
  });
  /* التسويات بين الشركاء — الذي يدفع تزيد مساهمته واللي ياخد تنقص */
  (ST.ptrTx||[]).forEach(function(x){
    var a=Number(x.amount)||0; if(!(a>0)) return;
    var fromP=who(x.from), toP=who(x.to);
    fromP.gave=r2(fromP.gave+a); toP.got=r2(toP.got+a);
    /* من صندوق المعمل: المعمل هو الذي دفع، فما تزيد مساهمة الدافع */
    if(str(x.src)!=='صندوق المعمل') fromP.paid += a;
    toP.paid -= a;
  });
  order.forEach(function(x){
    x.paid=r2(x.paid); x.all=r2(x.all||0); x.work=r2(x.work||0);
    x.bear=r2(x.bearF+x.bearE);
    x.bal=r2(x.paid-x.bear);      /* موجب = دفع أكثر من حصته */
  });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return { rows:order, first:G.first, exp:G.exp, tot:r2(G.first+G.exp),
           fPct:F, ePct:E, groups:G };
}
/* من صندوق المعمل — ينقّص السيولة */
function ptrxCash(){
  var t=0;
  (ST.ptrTx||[]).forEach(function(x){
    if(str(x.src)==='صندوق المعمل') t+=Number(x.amount)||0; });
  return r2(t);
}

/* تسوية: الشريك الذي عليه يدفع للشريك الذي له */
function ptrxPay(name){
  if(!canAdd()){ toast('حسابك لا يضيف'); return; }
  var CA=capAcct(), me=null, cred=[];
  CA.rows.forEach(function(r){
    if(r.n===name) me=r;
    else if(r.bal>0.005) cred.push(r);
  });
  if(!me || me.bal>=-0.005){ toast('ليس عليه شيء'); return; }
  if(!cred.length){ toast('لا يوجد شريك له رصيد'); return; }
  /* منقترح أكبر دائن — والمستخدم يغيّره من النموذج */
  cred.sort(function(a,b){ return b.bal-a.bal; });
  openM('ptrx',null,{ from:name, to:cred[0].n,
                      amount:r2(Math.min(-me.bal, cred[0].bal)) });
}

/* ══════════════════════════════════════════════════════════════
   كشف المرحلة الأولى
   ─────────────────────────────────────────────────────────────
   يعرض مصاريف فترة كاملة مفروزة تأسيسية/جارية، وبتختار منها
   الذي تريد تدوّره على المرحلة الجديدة. المجموع المختار ينسجّل
   دفعة رأس مال باسمك — لأنك إنت الذي دفعتها، فبتصير مساهمتك
   بالمرحلة الجديدة.
   ══════════════════════════════════════════════════════════════ */
var PH1 = { from:'', to:'', pick:{}, seg:'cap' };
function ph1From(){
  if(PH1.from) return PH1.from;
  var mn='';
  [ST.expenses,ST.syp].forEach(function(L){
    (L||[]).forEach(function(x){ var d=str(x.date);
      if(d && (!mn || d<mn)) mn=d; }); });
  return mn || today();
}
function ph1To(){
  if(PH1.to) return PH1.to;
  var f=expFrom();
  if(f){
    /* اليوم الذي قبل بداية التوسعة */
    var d=new Date(f+'T00:00:00'); d.setDate(d.getDate()-1);
    return ymd(d);
  }
  return today();
}
function ph1Set(k,v){ PH1[k]=str(v); render(); }
function ph1Seg(v){ PH1.seg=v; renderBody(); }
function ph1Pick(id){ if(PH1.pick[id]) delete PH1.pick[id]; else PH1.pick[id]=1;
  renderBody(); }
function ph1Rows(){
  var f=ph1From(), t=ph1To(), out=[];
  function add(x,a,cur){
    var d=str(x.date); if(!(d>=f && d<=t)) return;
    var b=expBucket(x);
    if(b==='مسحوبات'||b==='توزيع') return;
    out.push({ id:String(x.id), d:d, t:str(x.desc), cat:str(x.cat),
               v:a, cur:cur, b:b });
  }
  (ST.expenses||[]).forEach(function(x){ add(x, Number(x.amount)||0, '$'); });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt, 'ل.س'); });
  out.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  return out;
}
function ph1Totals(){
  var o={ cap:0, run:0, capN:0, runN:0, selCap:0, selRun:0, selN:0 };
  ph1Rows().forEach(function(x){
    if(x.b==='تأسيسي'){ o.cap+=x.v; o.capN++; if(PH1.pick[x.id]) { o.selCap+=x.v; o.selN++; } }
    else { o.run+=x.v; o.runN++; if(PH1.pick[x.id]) { o.selRun+=x.v; o.selN++; } }
  });
  ['cap','run','selCap','selRun'].forEach(function(k){ o[k]=r2(o[k]); });
  o.sel=r2(o.selCap+o.selRun);
  return o;
}
function ph1All(kind,on){
  ph1Rows().forEach(function(x){
    if(kind && x.b!==kind) return;
    if(on) PH1.pick[x.id]=1; else delete PH1.pick[x.id];
  });
  renderBody();
}
function ph1Roll(){
  var T=ph1Totals();
  if(!(T.sel>0.005)){ toast('لم تختر أي مصروف'); return; }
  openM('cap',null,{
    date: today(),
    amount: T.sel,
    from: 'تدوير مصاريف المرحلة الأولى — '+T.selN+' حركة',
    note: 'تأسيسي '+usd(T.selCap)+' · جاري '+usd(T.selRun)
        + ' · من '+dmy(ph1From())+' لـ '+dmy(ph1To())
  });
}
function scrPh1(){
  var T=ph1Totals(), L=ph1Rows();
  var sub=PH1.seg;
  var LS=L.filter(function(x){
    return sub==='all' ? true : (sub==='cap' ? x.b==='تأسيسي' : x.b==='جاري'); });
  var h=backBar()
   + '<div class="card pad">'
   + '<div class="fld"><label>من تاريخ</label>'
   + '<input type="date" value="'+esc(ph1From())+'" onchange="ph1Set(\'from\',this.value)"></div>'
   + '<div class="fld"><label>لتاريخ</label>'
   + '<input type="date" value="'+esc(ph1To())+'" onchange="ph1Set(\'to\',this.value)"></div>'
   + '<div class="fhint">الافتراضي: من أول يوم بالدفتر لليوم الذي قبل بداية التوسعة.</div>'
   + '</div>'
   + '<div class="grid">'
   + kpi('مصاريف تأسيسية', usd(T.cap), null, T.capN+' حركة','box')
   + kpi('مصاريف جارية', usd(T.run), null, T.runN+' حركة','exp')
   + kpi('المجموع', usd(r2(T.cap+T.run)), null, (T.capN+T.runN)+' حركة','cash')
   + '</div>';

  if(T.selN) h+='<div class="card pad" style="border:1px solid var(--acc);margin-top:12px">'
   + '<div style="font-weight:750;font-size:14px;margin-bottom:4px">'
   +   'المختار للتدوير: '+usd(T.sel)+'</div>'
   + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
   +   T.selN+' حركة · تأسيسي '+usd(T.selCap)+' · جاري '+usd(T.selRun)+'</div>'
   + (canAdd()
      ? ('<button class="btn" style="width:100%;margin-top:10px" onclick="ph1Roll()">'
         + 'سجّلها دفعة رأس مال</button>')
      : '')
   + '<button class="btn g" style="width:100%;margin-top:8px" onclick="ph1All(\'\',0)">'
   + 'ألغِ الاختيار</button>'
   + '</div>';

  h+='<div class="seg" style="margin-top:12px">'
   + '<button class="'+(sub==='cap'?'on':'')+'" onclick="ph1Seg(\'cap\')">'
   +   'تأسيسية ('+T.capN+')</button>'
   + '<button class="'+(sub==='run'?'on':'')+'" onclick="ph1Seg(\'run\')">'
   +   'جارية ('+T.runN+')</button>'
   + '<button class="'+(sub==='all'?'on':'')+'" onclick="ph1Seg(\'all\')">الكل</button>'
   + '</div>'
   + '<div class="cta" style="margin:10px 0">'
   + '<button class="btn g" onclick="ph1All(\''
   +   (sub==='all'?'':(sub==='cap'?'تأسيسي':'جاري'))+'\',1)">اختر كل المعروض</button>'
   + '</div>';

  if(!LS.length) return h+'<div class="card"><div class="empty">'
   + 'لا توجد مصاريف في هذه الفترة</div></div>';
  h+='<div class="card">'+LS.slice(0,250).map(function(x){
      var on=!!PH1.pick[x.id];
      return '<button class="r" type="button" onclick="ph1Pick(\''+esc(x.id)+'\')"'
       + (on?' style="background:color-mix(in srgb,var(--acc) 10%,transparent)"':'')+'>'
       + '<div class="chip"'+(on?' style="background:var(--acc);color:#fff"':'')+'>'
       +   (on?'✓':svg(catIco(x.cat)))+'</div>'
       + '<div class="m"><div class="t">'+esc(x.t||'—')+'</div>'
       + '<div class="s">'+dmy(x.d)+' · '+esc(x.cat||'بلا تصنيف')+' · '
       +   (x.b==='تأسيسي'?'تأسيسي':'جاري')+(x.cur==='ل.س'?' · بالسوري':'')+'</div></div>'
       + '<div class="x"><div class="a">'+usd(x.v)+'</div></div></button>';
    }).join('')+'</div>';
  if(LS.length>250) h+='<div class="fhint" style="padding:6px 4px">'
   + ' نعرض ٢٥٠ من '+LS.length+'</div>';
  return h;
}

/* ══════════ شاشة فرز مصاريف التوسعة ══════════ */
var CAPK = { pick:{} };
function capkSet(id,g){ CAPK.pick[id]=g; renderBody(); }
function capkCount(){ return Object.keys(CAPK.pick).length; }
function capkClear(){ CAPK.pick={}; render(); }
function capkSave(){
  var ids=expIdSet();
  for(var k in CAPK.pick){
    if(CAPK.pick[k]==='توسعة') ids[k]=1; else delete ids[k];
  }
  var out=[]; for(var k2 in ids) out.push(k2);
  var txt=out.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'مصاريف التوسعة',value:txt}], function(){
      busy(false); ST.expIds=txt; CAPK.pick={}; render();
      toast('حُفظ الفرز ✓'); }, function(e){ busy(false); fail(e); });
}
function scrCapk(){
  var G=capGroups();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + '<b style="color:var(--ink)">تأسيس أول</b> = مكنات وتجهيزات المرحلة الأولى — '
   + 'يتحمّلها شركاء المرحلة الأولى.<br>'
   + '<b style="color:var(--ink)">توسعة</b> = المكنات والتجهيزات الجديدة — '
   + 'يتحمّلها كل الشركاء حسب نسبهن.<br>'
   + 'الفرز الافتراضي حسب التاريخ، وهنا تصحّحه يدوياً لأي مصروف.'
   + '</div></div>'
   + '<div class="grid">'
   + kpi('تأسيس أول', usd(G.first), null, G.firstN+' حركة','box')
   + kpi('توسعة', usd(G.exp), null, G.expN+' حركة','cost')
   + '</div>';
  if(capkCount()) h+='<div class="cta" style="margin:12px 0">'
   + '<button class="btn" onclick="capkSave()">احفظ '+capkCount()+' تعديل</button>'
   + '<button class="btn g" onclick="capkClear()">تراجع</button></div>';
  /* الالتزامات — أي واحدة منها اشترت أصل؟ */
  var OB=(ST.obligations||[]).slice();
  if(OB.length){
    h+=sec('الالتزامات والأقساط','أي التزام اشترى أصل؟',null,null,'obl')
     + '<div class="card">'+OB.map(function(o){
         var cur=oblCapOf(o), c=oblCalc(o);
         return '<div class="r">'
          + '<div class="chip">'+svg('obl')+'</div>'
          + '<div class="m"><div class="t">'+esc(str(o.title))+'</div>'
          + '<div class="s">'+usd(c.total)+' · مدفوع '+usd(c.paid)
          +   (o.party?(' · '+esc(str(o.party))):'')+'</div>'
          + '<div class="pkacts" style="margin-top:6px">'
          + '<button type="button" class="bkb'+(cur?'':' on')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'\')">ليس أصل</button>'
          + '<button type="button" class="bkb'+(cur==='تأسيس أول'?' on':'')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'تأسيس أول\')">تأسيس أول</button>'
          + '<button type="button" class="bkb'+(cur==='توسعة'?' on':'')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'توسعة\')">توسعة</button>'
          + '</div></div></div>';
       }).join('')+'</div>'
     + '<div class="fhint" style="padding:6px 4px">عندما تعلّم التزام إنه اشترى أصل '
     + '(مثلاً مكنات بالتقسيط)، <b>الأقساط المدفوعة عليه</b> تُحتسب كلفة تأسيس '
     + 'وبتظهر بصفحة الأصول وبحساب تحمّل الشركاء.</div>';
  }
  if(!G.list.length) return h+'<div class="card"><div class="empty">'
   + 'لا يوجد مصاريف تأسيسية مسجّلة</div></div>';
  h+=sec('المصاريف التأسيسية', G.list.length+' حركة',null,null,'sheet')
   + '<div class="card">'+G.list.slice(0,200).map(function(x){
      var cur=(CAPK.pick[x.id]!==undefined)?CAPK.pick[x.id]:x.g;
      return '<div class="r">'
       + '<div class="chip">'+svg(catIco(x.cat))+'</div>'
       + '<div class="m"><div class="t">'+esc(x.t||'—')+'</div>'
       + '<div class="s">'+dmy(x.d)+' · '+esc(x.cat||'بلا تصنيف')+' · '+usd(x.v)
       +   (x.cur==='ل.س'?' (ل.س)':'')+'</div>'
       + '<div class="pkacts" style="margin-top:6px">'
       + '<button type="button" class="bkb'+(cur==='تأسيس أول'?' on':'')+'" '
       +   'onclick="capkSet(\''+esc(x.id)+'\',\'تأسيس أول\')">تأسيس أول</button>'
       + '<button type="button" class="bkb'+(cur==='توسعة'?' on':'')+'" '
       +   'onclick="capkSet(\''+esc(x.id)+'\',\'توسعة\')">توسعة</button>'
       + '</div></div></div>';
     }).join('')+'</div>';
  if(G.list.length>200) h+='<div class="fhint" style="padding:6px 4px">'
   + ' نعرض ٢٠٠ — احفظ ليظهر لك الباقي.</div>';
  return h;
}

function scrPtr(){
  var P=partners(), tot=ptrTotal();
  var real=P.filter(function(p){ return p.n!==NOPTR; });
  var none=P.filter(function(p){ return p.n===NOPTR; })[0];
  var h='';
  h+= sec('مجموع رأس المال',null,null,null,'cap')
    + '<div class="hero"><div class="lab">إجمالي الدفعات لرأس المال</div>'
    + '<div class="val">$'+money(tot)+'</div>'
    + '<div class="sub">'+real.length+' شريك · '+ST.capital.length+' دفعة</div></div>';
  /* شريط الحصص */
  if(tot>0){
    var seg='';
    P.forEach(function(p,i){
      if(p.tot<=0) return;
      seg+='<span style="width:'+(p.tot/tot*100).toFixed(2)+'%;background:'
        + (p.n===NOPTR?'var(--line)':PTRC[i%PTRC.length])+'"></span>';
    });
    h+='<div class="shb">'+seg+'</div>';
  }
  /* ── حساب التحمّل: من دفع كلفة التأسيس ومين المفروض يتحمّلها ── */
  var CA=capAcct();
  if(CA.tot>0.005){
    h+= sec('تحمّل كلفة التأسيس', usd(CA.tot),'فرز','go(\'capk\')','box')
      + '<div class="cta" style="margin-bottom:10px">'
      + '<button class="btn g" onclick="go(\'ph1\')">'+svg('sheet')
      + 'كشف المرحلة الأولى</button></div>'
      + '<div class="grid">'
      + kpi('تأسيس أول', usd(CA.first), null, shrTxt(CA.fPct),'box')
      + kpi('توسعة', usd(CA.exp), null, shrTxt(CA.ePct),'cost')
      + '</div>'
      + '<div class="card"><div class="rows">'
      + CA.rows.map(function(r){
          return '<div class="r">'
           + '<div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(r.n)+'</div>'
           + '<div class="s">دفع على التأسيس '+usd(r.paid)
           +   ' · المفروض يتحمّل '+usd(r.bear)
           +   (r.bearE?(' (منها توسعة '+usd(r.bearE)+')'):'')
           +   (r.work?(' · ورأس مال تشغيلي '+usd(r.work)):'')+'</div>'
           + (canAdd() && r.bal<-0.005
              ? ('<div class="pkacts" style="margin-top:6px">'
                 + '<button type="button" class="bkb on" onclick="ptrxPay(\''
                 +   esc(r.n).replace(/'/g,"\\'")+'\')">سدّد '+usd(-r.bal)+'</button>'
                 + '</div>')
              : '')
           + '</div>'
           + '<div class="x"><div class="a'+(r.bal<-0.005?' out':(r.bal>0.005?' in':''))+'">'
           +   usd(Math.abs(r.bal))+'</div>'
           + '<div class="s">'+(r.bal<-0.005?'عليه':(r.bal>0.005?'له':'متعادل'))
           +   '</div></div></div>';
        }).join('')
      + '</div></div>'
      + '<div class="fhint" style="padding:6px 4px">«له» يعني دفع أكثر من حصّته '
      + 'من كلفة التأسيس، والباقون مدينون له. «عليه» يعني أنه لم يدفع حصّته كاملة بعد. '
      + 'هذا الحساب <b>لا علاقة له بتقاسم الأرباح</b> — الأرباح تتقسم بنسبها تلقائياً.</div>';
    /* أي دفعة رأس مال راحت على المكنات؟ — بضغطة */
    var CP=(ST.capital||[]).slice()
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(CP.length){
      var onN=CP.filter(isCapPay).length;
      h+= sec('دفعات رأس المال — ما الذي منها للتأسيس؟',
              onN+' من '+CP.length,null,null,'cap')
        + '<div class="card">'+CP.slice(0,40).map(function(x){
            var on=isCapPay(x);
            return '<div class="r">'
             + '<div class="chip">'+svg('cap')+'</div>'
             + '<div class="m"><div class="t">'+esc(ptrCanon(x.partner))+'</div>'
             + '<div class="s">'+dmy(x.date)+' · '+usd(x.amount)
             +   (x.from?(' · '+esc(str(x.from)).slice(0,40)):'')+'</div>'
             + (canEdit()
                ? ('<div class="pkacts" style="margin-top:6px">'
                   + '<button type="button" class="bkb'+(on?' on':'')+'" '
                   +   'onclick="capPayToggle(\''+esc(x.id)+'\')">'
                   +   (on?'✓ للتأسيس':'اجعلها للتأسيس')+'</button></div>')
                : '')
             + '</div></div>';
          }).join('')+'</div>'
        + '<div class="fhint" style="padding:6px 4px">الدفعة المعلّمة «للتأسيس» '
        + 'تُحتسب على كلفة المكنات. وغير المعلّمة تُحتسب رأس مال تشغيلي '
        + '(خيط وأجور) وما تدخل بحساب التحمّل.</div>';
    }
    var TX=(ST.ptrTx||[]).slice()
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(TX.length){
      h+= sec('تسويات بين الشركاء', TX.length+' تسوية',null,null,'scale')
        + '<div class="card"><div class="rows">'+TX.map(function(x){
            return '<button class="r" type="button" data-open="row:ptrx:'+esc(x.id)+'">'
             + '<div class="chip">'+svg('scale')+'</div>'
             + '<div class="m"><div class="t">'+esc(str(x.from))+' ← '+esc(str(x.to))+'</div>'
             + '<div class="s">'+dmy(x.date)+' · '+esc(str(x.src)||'خاص')
             +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
             + '<div class="x"><div class="a">'+usd(x.amount)+'</div></div></button>';
          }).join('')+'</div></div>';
    }
  }

  h+= sec('حصّة كل شريك', real.length+' شريك',null,null,'cust');
  if(!P.length){
    h+='<div class="card"><div class="empty">لا يوجد دفعات رأس مال بعد</div></div>';
  } else {
    h+='<div class="card"><div class="rows">'+P.map(function(p,i){
      var col=(p.n===NOPTR)?'var(--mut)':PTRC[i%PTRC.length];
      return '<button class="r" type="button" data-open="ptr:'+esc(p.n)+'"'
        + ' onclick="openPtr(this.getAttribute(\'data-open\').slice(4))">'
        + '<div class="chip" style="background:color-mix(in srgb,'+col+' 15%,transparent);color:'
        +   col+'">'+svg(p.n===NOPTR?'pri':'cust')+'</div>'
        + '<div class="m"><div class="t">'+esc(p.n)+'</div>'
        + '<div class="s">'+p.cnt+' دفعة'+(p.last?(' · آخرها '+dmy(p.last)):'')+'</div>'
        + '<div class="bar" style="margin-top:6px"><i style="width:'+p.pct.toFixed(1)
        +   '%;background:'+col+'"></i></div></div>'
        + '<div class="x"><div class="a">'+usd(p.tot)+'</div>'
        + '<div class="s">'+p.pct.toFixed(1)+'٪</div></div></button>';
    }).join('')+'</div></div>';
  }
  /* الدفعات التي ما زال بلا شريك — نسبها بضغطة */
  if(none && none.cnt){
    var un=ST.capital.filter(function(x){
      return str(x.partner).trim()===''; });
    h+= sec('دفعات بلا شريك', un.length+' دفعة — انسبها إلى شريك',null,null,'pri')
      + '<div class="card"><div class="rows">'+un.map(function(x){
          return '<div class="r"><div class="chip">'+svg('cap')+'</div>'
            + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
            + '<div class="s">'+dmy(x.date)+' · '+usd(x.amount)+'</div></div>'
            + '<button class="btn g" style="flex:0 0 auto;padding:7px 12px;font-size:12.5px"'
            + ' onclick="askPtr(\'' +esc(x.id)+ '\')">انسبها</button></div>';
        }).join('')+'</div></div>';
  }
  h+= sec('كل الدفعات', ST.capital.length+' دفعة','إدارة','go(\'cap\')','sheet')
    + '<div class="card"><div class="rows">'+ST.capital.slice().reverse().map(function(x){
        var pn=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
        return '<button class="r" onclick="rowMenu(\'cap\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg('cap')+'</div>'
          + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
          + '<div class="s"><span class="tag">'+esc(pn)+'</span>'+dmy(x.date)+'</div></div>'
          + '<div class="a in">+'+usd(x.amount)+'</div></button>';
      }).join('')+'</div></div>';
  return h;
}
/* صفحة شريك واحد */
var PTR1=null;
function openPtr(n){ PTR1=n; VIEW='ptr1'; render(); window.scrollTo(0,0); }
function scrPtr1(){
  var n=PTR1, tot=ptrTotal();
  var L=ST.capital.filter(function(x){
    var p=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
    return p===n; });
  var t=0; L.forEach(function(x){ t+=(x.amount||0); }); t=r2(t);
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="go(\'ptr\')">‹ رجوع للشركاء</button>';
  h+='<div class="hero"><div class="lab">'+esc(n)+'</div>'
    + '<div class="val">$'+money(t)+'</div>'
    + '<div class="sub">'+L.length+' دفعة · '+(tot?(t/tot*100).toFixed(1):0)+'٪ من رأس المال</div></div>';
  h+= sec('دفعاته', L.length+' دفعة',null,null,'cap')
    + '<div class="card">'+(L.length?('<div class="rows">'+L.slice().reverse().map(function(x){
        return '<button class="r" onclick="rowMenu(\'cap\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg('cap')+'</div>'
          + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
          + '<div class="s">'+dmy(x.date)+(x.method?(' · '+esc(x.method)):'')
          + (x.note?(' · '+esc(x.note)):'')+'</div></div>'
          + '<div class="a in">+'+usd(x.amount)+'</div></button>';
      }).join('')+'</div>'):'<div class="empty">لا يوجد دفعات</div>')+'</div>';
  return h;
}
/* نسب دفعة لشريك بضغطة */
function askPtr(id){
  var P=partners().filter(function(p){ return p.n!==NOPTR; });
  var rec=findRec('cap',id);
  $('modal').innerHTML='<h3>لمن هذه الدفعة؟</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'+esc(rec?rec.from:'')+' · '
    +   usd(rec?rec.amount:0)+'</div>'
    + (P.length?('<div class="picks">'+P.map(function(p){
        return '<button onclick="setPtr(\'' +esc(id)+ '\',\'' +esc(p.n)+ '\')">'+svg('cust')
          + '<span>'+esc(p.n)+'</span></button>'; }).join('')+'</div>'):'')
    + '<div class="fld" style="margin-top:12px"><label>أو اكتب اسم شريك</label>'
    + '<input id="ptrNew" type="text" placeholder="الاسم"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="setPtr(\'' +esc(id)+ '\',null)">حفظ</button></div>';
  $('mask').style.display='flex';
}
function setPtr(id,n){
  if(n==null){
    var el=$('ptrNew'); n=el?el.value.trim():'';
    if(!n){ toast('اكتب اسم الشريك'); return; }
  }
  var rec=findRec('cap',id);
  if(!rec) return;
  var copy=JSON.parse(JSON.stringify(rec));
  copy.partner=n;
  closeM();
  localUpd('cap',copy); render(); enqueue('cap','update',copy);
  toast('نُسبت إلى '+n);
}
function showErrs(){
  $('modal').innerHTML='<h3>سجل الأخطاء</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">نسخة '+esc(BUILD)
    + ' · صوّر هذه الشاشة وأرسلها</div>'
    + (ERRLOG.length
       ? ERRLOG.slice().reverse().map(function(x){
           return '<div style="background:var(--card2);border:1px solid var(--line);'
             + 'border-radius:10px;padding:10px;margin-bottom:8px">'
             + '<div style="font-size:12px;font-weight:700">'+esc(x.t)+' · '+esc(x.w)+'</div>'
             + '<div dir="ltr" style="font-size:11px;font-family:monospace;margin-top:5px;'
             + 'white-space:pre-wrap;word-break:break-word">'+esc(x.m)+'\n'+esc(x.s)+'</div></div>';
         }).join('')
       : '<div class="empty">لا يوجد أخطاء مسجّلة ✓</div>')
    + '<div class="mact"><button class="btn g" onclick="ERRLOG=[];'
    + "document.getElementById('errbar').style.display='none';closeM()\">مسح</button>"
    + '<button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}
