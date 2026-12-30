/* ═════════════════ الامبلاج ═════════════════ */
/* تسلّم دزينات لورشة الامبلاج، وبتستلمها مامبلجة.
   الفرق بين المسلَّم والمستلَم = رصيدك عند الورشة.
   والمستحقّات = المستلَم × سعر امبلاج الدزينة. */
function pkOut(x){ return str(x.dir).indexOf('استلام')>-1; }   /* استلام = رجعت من الورشة */
function pkItem(p){
  return [str(p.kind)||'—', str(p.len)||''].join(' ').replace(/\s+/g,' ').trim();
}
/* ═════ سعر الامبلاج — بالدولار أو بالسوري ═════ */
/* الاتفاق مع الورشة ممكن يكون بالسوري. منخزّن السعر كما اتفقتوا
   ومعه سعر الدولار يوم الحركة، ومنحوّل للدولار وقت الحساب. تثبيت
   سعر الصرف مهم — وإلا مستحقّ ورشة من قبل شهرين يتغيّر عندما يتحرّك الصرف. */
function pkCur(p){ return str(p&&p.cur).trim()==='ل.س' ? 'ل.س' : '$'; }
function pkRate(p){
  var r=Number(p&&p.rate)||0;
  return r>0 ? r : (Number(ST&&ST.rate)||13100);
}
/* السعر بالدولار مهما كانت العملة المكتوبة */
function pkPrice(p){
  var v=Number(p&&p.price)||0;
  if(!v) return 0;
  return pkCur(p)==='ل.س' ? r4(v/pkRate(p)) : v;
}
/* نص للعرض — يبيّن الأصل إذا كان بالسوري */
function pkPriceTxt(p){
  var v=Number(p&&p.price)||0;
  if(!v) return '';
  if(pkCur(p)==='ل.س')
    return qty(v)+' ل.س ('+usdP(pkPrice(p))+')';
  return usdP(v);
}

/* كل الورشات مع أرصدتها */
function packShops(){
  var m={}, order=[];
  (ST.packing||[]).forEach(function(p){
    var n=str(p.shop).trim()||'بلا اسم';
    if(!m[n]){ m[n]={ n:n, sent:0, back:0, bal:0, due:0, paid:0, disc:0, rem:0, paidQ:0, nextDue:'', late:0, n2:0 };
               order.push(m[n]); }
    var g=m[n], q=Number(p.dozens||0), pr=pkPrice(p);
    g.n2++;
    if(pkOut(p)){ g.back+=q; if(pr>0) g.due+=q*pr; }
    else {
      g.sent+=q;
      if(p.due){
        if(!g.nextDue || p.due<g.nextDue) g.nextDue=p.due;
      }
    }
  });
  /* المدفوع للورشة — أي مصروف (دولار أو ليرة) مربوط باسمها */
  function _mk(n){ if(!m[n]){ m[n]={ n:n, sent:0, back:0, bal:0, due:0, paid:0, disc:0, rem:0,
      paidQ:0, nextDue:'', late:0, n2:0 }; order.push(m[n]); } return m[n]; }
  (ST.expenses||[]).forEach(function(e){
    var n=str(e.shop).trim(); if(!n) return; _mk(n);
    m[n].paid+=(Number(e.amount)||0)+(Number(e.disc)||0);
    m[n].disc+=Number(e.disc)||0;
  });
  (ST.syp||[]).forEach(function(e){
    var n=str(e.shop).trim(); if(!n) return; _mk(n);
    var rt=Number(e.rate)||Number(ST.rate)||13100;
    m[n].paid+=((Number(e.amount)||0)+(Number(e.disc)||0))/rt;
    m[n].disc+=(Number(e.disc)||0)/rt;
  });
  var TD=today();
  order.forEach(function(g){
    g.sent=r2(g.sent); g.back=r2(g.back); g.bal=r2(g.sent-g.back);
    g.due=r2(g.due); g.paid=r2(g.paid); g.disc=r2(g.disc); g.rem=r2(g.due-g.paid);
    g.late = 0;   /* تنبيه التأخير متوقّف بطلب المستخدم */
  });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return order;
}
/* رصيد الورشة مفصّل حسب النوع */
function packByItem(shop){
  var m={}, order=[];
  (ST.packing||[]).forEach(function(p){
    if(shop && str(p.shop).trim()!==shop) return;
    var k=pkItem(p);
    if(!m[k]){ m[k]={ k:k, sent:0, back:0, bal:0 }; order.push(m[k]); }
    var q=Number(p.dozens||0);
    if(pkOut(p)) m[k].back+=q; else m[k].sent+=q;
  });
  order.forEach(function(g){ g.sent=r2(g.sent); g.back=r2(g.back); g.bal=r2(g.sent-g.back); });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return order;
}
/* دفعات الورشة — من المصاريف بالدولار وبالسوري، مرتّبة بالتاريخ */
function pkPays(n){
  var out=[];
  (ST.expenses||[]).forEach(function(e){
    if(str(e.shop).trim()!==n) return;
    out.push({ r:e, sy:0, usd:r2(Number(e.amount)||0), dsc:r2(Number(e.disc)||0) });
  });
  (ST.syp||[]).forEach(function(e){
    if(str(e.shop).trim()!==n) return;
    var rt=Number(e.rate)||Number(ST.rate)||13100;
    out.push({ r:e, sy:1, usd:r2((Number(e.amount)||0)/rt), dsc:r2((Number(e.disc)||0)/rt) });
  });
  out.sort(function(a,b){ return str(b.r.date).localeCompare(str(a.r.date)); });
  return out;
}
function packTotals(){
  var t={ sent:0, back:0, bal:0, due:0, paid:0, rem:0, shops:0, late:0 };
  packShops().forEach(function(g){
    t.sent+=g.sent; t.back+=g.back; t.bal+=g.bal; t.due+=g.due;
    t.paid+=g.paid; t.rem+=g.rem; t.shops++; t.late+=g.late; });
  t.sent=r2(t.sent); t.back=r2(t.back); t.bal=r2(t.bal);
  t.due=r2(t.due); t.paid=r2(t.paid); t.rem=r2(t.rem);
  return t;
}
/* دفعات متأخرة — سُلّمت وفات موعدها وما رجعت كاملة */
/* ═══ دفعات التسليم ═══
   كل تسليم صار له سجل تلقائياً: كم سلّمت، كم رجع عنه، وشو الباقي.
   الاستلام ينربط تسليم معيّن بحقل ref. واللي بلا ربط منوزّعه
   على أقدم تسليم مفتوح لنفس الورشة (طريقة أول داخل أول خارج). */
function packBatches(shop){
  var outs=[], ins=[];
  (ST.packing||[]).forEach(function(p){
    if(shop && str(p.shop).trim()!==str(shop).trim()) return;
    if(pkOut(p)) ins.push(p); else outs.push(p);
  });
  outs.sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
  ins.sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });

  var M={};
  outs.forEach(function(o){
    M[String(o.id)]={ o:o, sent:Number(o.dozens)||0, back:0, left:0,
                      done:(str(o.done)==='إيه'||str(o.done)==='1'), rec:[] };
  });
  var loose=[];
  ins.forEach(function(i){
    var r=str(i.ref).trim();
    if(r && M[r]){ M[r].back+=Number(i.dozens)||0; M[r].rec.push(i); }
    else loose.push(i);
  });
  /* الاستلامات غير المربوطة — منحطّها على الأقدم المفتوح */
  loose.forEach(function(i){
    var q=Number(i.dozens)||0;
    for(var k=0;k<outs.length && q>0.001;k++){
      var b=M[String(outs[k].id)];
      if(!b || b.done) continue;
      var room=(b.sent-b.back);
      if(room<=0.001) continue;
      var take=Math.min(room,q);
      b.back+=take; q-=take;
      if(b.rec.indexOf(i)<0) b.rec.push(i);
    }
  });
  var L=[];
  for(var k in M){
    var b=M[k];
    b.sent=r2(b.sent); b.back=r2(b.back);
    b.left=b.done?0:r2(Math.max(b.sent-b.back,0));
    b.open=b.left>0.001;
    L.push(b);
  }
  L.sort(function(a,b2){ return str(a.o.date).localeCompare(str(b2.o.date)); });
  return L;
}
/* التسليمات المفتوحة لورشة — للاختيار وقت الاستلام */
function packOpen(shop){
  return packBatches(shop).filter(function(b){ return b.open; });
}
/* التأخير ما عاد يتعرض — بطلب المستخدم. نستعيد فارغاً حتى
   لا نكسر أي مكان ما زال يناديها. */

/* إقفال دفعة بإيدك — «تم التسليم» */
/* ══════════ «تم التسليم» ══════════
   معناها الورشة رجّعتلك الباقي. فبدل لا نعلّم الدفعة مقفولة وبس —
   وهيك بيضل رصيدك عند الورشة كما هو — نسجّل حركة استلام
   حقيقية بالباقي، وبناخد بتفاصيلها من نفس دفعة التسليم:
   الورشة والنوع والطول والسعر المتّفق عليه وعملته وسعر صرفه.
   وهيك ينخصم الرصيد وبينحسب المستحقّ تلقائياً. */
function pkDone(id){
  var p=findRec('pack',id); if(!p) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var b=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var left=r2(b?b.left:0);
  if(!(left>0.001)){ toast('لم يبقَ شيء في هذه الدفعة'); return; }
  var pr=pkPrice(p), val=pr?r2(left*pr):0;
  if(!window.confirm('استلام '+qty(left)+' دزينة من '+str(p.shop)+'\n\n'
    + (pr?('السعر المتّفق: '+pkPriceTxt(p)+' للدزينة\n'
           + 'مستحقّ الورشة عن هذا الاستلام: '+usd(val)+'\n')
        :'لا يوجد سعر مسجّل في دفعة التسليم — سجّله لاحقاً من السجل.\n')
    + '\nستُسجَّل حركة استلام ويُخصم الرصيد.\n\nهل أنت متأكد؟')) return;

  var rec={ date:today(), dir:'استلام من الورشة', shop:str(p.shop),
            kind:str(p.kind), len:str(p.len), dozens:left,
            price:(Number(p.price)||null), cur:str(p.cur), rate:(Number(p.rate)||null),
            due:'', note:'استلام كامل الدفعة', ref:str(p.id), done:'' };
  var tmp=localAdd('pack',rec);
  undoPush({act:'add',key:'pack',id:tmp,lab:'استلام دفعة '+str(p.shop)});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'pack',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('سُجّل استلام '+qty(left)+' دزينة ✓');
}
/* تسكير بلا استلام — للدفعة التي لن يُستعاد منها شيء */
function pkShut(id){
  var p=findRec('pack',id); if(!p) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var b=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var left=r2(b?b.left:0);
  if(!window.confirm('إغلاق الدفعة دون استلام\n\n'
    + (left>0.001?('باقي منها '+qty(left)+' دزينة — ستُغلق كما هي '
        + 'ولن تُخصم من رصيدك عند الورشة.\n'):'')
    + '\nاستخدمها إذا ضاعت الدفعة أو اتفقتما على شطبها.\n\nهل أنت متأكد؟')) return;
  var rec=JSON.parse(JSON.stringify(p));
  rec.done='إيه';
  undoPush({act:'update',key:'pack',id:rec.id,
    rec:JSON.parse(JSON.stringify(p)), lab:'إغلاق دفعة '+str(p.shop)});
  localUpd('pack',rec); render(); enqueue('pack','update',rec);
  toast('أُغلقت الدفعة ✓');
}
function pkReopen(id){
  var p=findRec('pack',id); if(!p) return;
  var rec=JSON.parse(JSON.stringify(p)); rec.done='';
  localUpd('pack',rec); render(); enqueue('pack','update',rec);
  toast('فُتحت الدفعة من جديد');
}
/* ── الصفحة الرئيسية للامبلاج ── */
function scrPack(){
  var R=periodRange(PERIOD), t=packTotals();
  var S=packShops().filter(function(g){ return !QUERY || match({n:g.n},['n']); });
  var h=periodBar('الحركة بالفترة · الأرصدة تراكمية')+baseBar()+searchBar('ابحث عن ورشة…',false);
  h+='<div class="grid">'
   + kpiT('pkBal','رصيدي عند الورشات', qty(t.bal)+' دزينة', t.bal>0?'amb':'','box')
   + kpiT('pkRem','باقي للورشات', usd(t.rem), t.rem>0.005?'neg':'pos','cash')
   + kpiT('pkPaid','دفعت للورشات', usd(t.paid),null,'wallet')
   + kpiT('pkDue','إجمالي المستحقّ', usd(t.due),null,'sheet')
   + kpi('عدد الورشات', t.shops,null,null,'merch')
   + kpi('إجمالي المسلَّم', qty(t.sent)+' دزينة',null,null,'truck')
   + kpi('إجمالي المستلَم', qty(t.back)+' دزينة',null,null,'cost')
   + '</div>';
  /* كل الدفعات التي ما زال ما رجعت */
  var open=packBatches(null).filter(function(b){ return b.open; });
  if(open.length){
    var openQ=0; open.forEach(function(b){ openQ+=b.left; });
    h+=sec('دفعات عند الورشات', open.length+' دفعة · '+qty(r2(openQ))+' دزينة',
           null,null,'truck')
     + '<div class="card"><div class="rows">'+open.map(pkBatchRow).join('')+'</div></div>'
     + '<div class="fhint" style="padding:2px 4px 0">اضغط <b>تم التسليم</b> لإغلاق دفعة '
     + 'اضغط <b>استلمت الكل</b> عندما تعود إليك الدفعة كاملة — يُسجَّل استلام بالباقي، '
     + 'ويُخصم من رصيدك، ويؤخذ السعر والنوع من دفعة التسليم. '
     + 'و<b>استلام جزئي</b> إذا عاد جزء فقط.</div>';
  }
  h+=sec('الورشات', S.length+' ورشة',null,null,'merch');
  if(!S.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد ورشات مطابقة':'لا توجد حركات — اضغط + لتسليم دفعة')+'</div></div>';
  h+='<div class="card"><div class="rows">'+S.map(function(g){
    return '<button class="r" type="button" data-open="pk:'+esc(g.n)+'">'
      + '<div class="chip">'+svg('merch')+'</div>'
      + '<div class="m"><div class="t">'+esc(g.n)
      +   (g.late?' <span class="pill bad">متأخّر</span>':'')+'</div>'
      + '<div class="s">سلّمتُه '+qtyi(g.sent)+' · أُعيد إليّ '+qtyi(g.back)
      +   '</div></div>'
      + '<div class="x"><div class="a'+(g.bal>0?' amb':'')+'">'+qty(g.bal)+'</div>'
      + '<div class="s">'+(g.rem>0.005?('له '+usd(g.rem))
      :   (g.due>0?'مسدَّد ✓':'دزينة'))+'</div></div></button>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">سلّمت '+qtyi(t.sent)+' · استلمت '+qtyi(t.back)+'</div></div>'
  + '<div class="x"><div class="a">'+qty(t.bal)+'</div>'
  + '<div class="s">باقي '+usd(t.rem)+'</div></div></div>'
  + '</div></div>';
  var L=(ST.packing||[]).filter(function(x){ return inRx(x,R); })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('آخر الحركات', L.length+' حركة',null,null,'sheet')
   + '<div class="card">'+(L.length?('<div class="rows">'+L.slice(0,12).map(pkRow).join('')+'</div>')
     :'<div class="empty">لا توجد حركات في هذه الفترة</div>')+'</div>';
  return h;
}
/* سطر دفعة تسليم — مع زر تسكيرها */
function pkBatchRow(b){
  var pr=pkPrice(b.o), val=pr?r2(b.left*pr):0;
  return '<div class="r">'
   + '<div class="chip">'+svg('box')+'</div>'
   + '<div class="m">'
   +   '<button type="button" class="lnk" data-open="row:pack:'+esc(b.o.id)+'">'
   +     esc(str(b.o.shop))+' <span class="pill">عند الورشة</span>'
   +   '</button>'
   +   '<div class="s">'+esc(pkItem(b.o))+' · سلّمت '+qty(b.sent)
   +     (b.back?(' · رجع '+qty(b.back)):'')
   +     (pr?(' · '+pkPriceTxt(b.o)+'/دزينة'):'')+'</div>'
   +   '<div class="pkacts" style="flex-direction:column;align-items:stretch">'
   +     '<button type="button" class="bkb on" style="padding:10px;font-size:13px" '
   +       'onclick="pkDone(\''+esc(b.o.id)+'\')">'
   +       '✓ استلمت الكل — '+qty(b.left)+' دزينة</button>'
   +     '<button type="button" class="bkb" onclick="openM(\'pack\',null,{dir:\'استلام من الورشة\','
   +       'shop:\''+esc(str(b.o.shop))+'\',ref:\''+esc(b.o.id)+'\'})">استلام جزئي</button>'
   +   '</div>'
   + '</div>'
   + '<div class="x"><div class="a out">'+qty(b.left)+'</div>'
   + '<div class="s">'+(pr?usd(val):'دزينة')+'</div></div></div>';
}
function pkRow(p){
  var out=pkOut(p);
  return '<button class="r" type="button" data-open="row:pack:'+esc(p.id)+'">'
    + '<div class="chip" style="color:'+(out?'var(--grn)':'var(--amb)')+'">'
    +   svg(out?'cap':'truck')+'</div>'
    + '<div class="m"><div class="t">'+esc(str(p.shop))+' · '+esc(pkItem(p))+'</div>'
    + '<div class="s">'+esc(str(p.dir))+' · '+dmy(p.date)
    +   (p.due&&!out?(' · موعد '+dmy(p.due)):'')
    +   (p.price?(' · '+pkPriceTxt(p)+'/دزينة'):'')+'</div></div>'
    + '<div class="x"><div class="a '+(out?'in':'out')+'">'
    +   (out?'+':'−')+qty(p.dozens)+'</div>'
    + '<div class="s">دزينة</div></div></button>';
}
/* ── صفحة ورشة واحدة ── */
var PK1=null;
function openPk(n){ navPush(); PK1=n; VIEW='pk1'; render(); window.scrollTo(0,0); }
function scrPk1(){
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'pack\')">‹ كل الورشات</button>';
  var n=PK1;
  var g=packShops().filter(function(x){ return x.n===n; })[0];
  if(!g) return back+'<div class="card"><div class="empty">لم أجد هذه الورشة</div></div>';
  var h=back;
  h+='<div class="hero"><div class="lab">ورشة امبلاج</div>'
   + '<div class="val" style="font-size:25px;direction:rtl;text-align:right">'+esc(n)+'</div>'
   + '<div class="sub">رصيدي عنده: '+qty(g.bal)+' دزينة'
   +   '</div>'
   + '<div class="split">'
   + '<div><div class="k">سلّمتُه</div><div class="v">'+qty(g.sent)+'</div></div>'
   + '<div><div class="k">أُعيد إليّ</div><div class="v">'+qty(g.back)+'</div></div>'
   + '</div></div>';
  /* أزرار التواصل إذا مسجّل بالموردين */
  var m=merchByName(n);
  if(m && (m.phone||m.whats)){
    var wa=str(m.whats||m.phone).trim(), tel=str(m.phone||m.whats).trim();
    h+='<div class="cta">'
     + (wa?('<a class="btn wa" href="'+esc(waHref(wa))+'" target="_blank" rel="noopener">'
         +svg('whats')+'<span>واتساب</span></a>'):'')
     + (tel?('<a class="btn" href="'+esc(telHref(tel))+'">'+svg('phone')+'<span>اتصال</span></a>'):'')
     + '</div>';
  }
  h+=sec('الحساب',null,null,null,'cash')+'<div class="grid">'
   + kpi('الباقي عليّ', usd(g.rem), g.rem>0.005?'neg':'pos',null,'cash')
   + kpi('دفعت له', usd(g.paid),null,null,'wallet')
   + kpi('إجمالي المستحقّ', usd(g.due),null,null,'sheet')
   + kpi('عدد الحركات', g.n2,null,null,'sheet')
   + kpi('نسبة الإنجاز', g.sent>0?(Math.round(g.back/g.sent*100)+'٪'):'—',null,null,'chart')
   + '</div>';
  var B=packByItem(n);
  h+=sec('الرصيد حسب النوع', B.length+' صنف',null,null,'box')
   + '<div class="card"><div class="rows">'+B.map(function(x){
       return '<div class="r"><div class="chip">'+svg(saleIcon(x.k))+'</div>'
         + '<div class="m"><div class="t">'+esc(x.k)+'</div>'
         + '<div class="s">سلّمت '+qtyi(x.sent)+' · استلمت '+qtyi(x.back)+'</div></div>'
         + '<div class="x"><div class="a'+(x.bal>0?' amb':'')+'">'+qty(x.bal)+'</div>'
         + '<div class="s">دزينة</div></div></div>';
     }).join('')+'</div></div>';
  var PY=pkPays(n);
  h+=sec('الدفعات المسدَّدة', PY.length?(PY.length+' دفعة · '+usd(g.paid)):null,
         null,null,'wallet')
   + '<div class="card">'+(PY.length?('<div class="rows">'+PY.map(function(e){
       return '<button class="r" type="button" data-open="row:'+(e.sy?'syp':'exp')
         + ':'+esc(e.r.id)+'">'
         + '<div class="chip" style="color:var(--grn)">'+svg('wallet')+'</div>'
         + '<div class="m"><div class="t">'+esc(str(e.r.desc)||'دفعة')+'</div>'
         + '<div class="s">'+dmy(e.r.date)
         +   (e.sy?(' · '+qty(Number(e.r.amount)||0)+' ل.س'):'')
         +   (e.dsc?(' · خصم '+usd(e.dsc)):'')+'</div></div>'
         + '<div class="x"><div class="a out">−'+usd(e.usd)+'</div>'
         + '<div class="s">'+(e.sy?'بالسوري':'بالدولار')+'</div></div></button>';
     }).join('')+'</div>'):'<div class="empty">لم تدفع له شيئاً حتى الآن</div>')+'</div>';
  /* الدفعات المفتوحة عند هذه الورشة */
  var OB=packBatches(n);
  var OP=OB.filter(function(b){ return b.open; });
  h+=sec('الدفعات', OP.length+' مفتوحة من '+OB.length,null,null,'truck')
   + '<div class="card">'+(OB.length?('<div class="rows">'
     + OB.slice().reverse().map(function(b){
         if(b.open) return pkBatchRow(b);
         return '<div class="r"><div class="chip" style="color:var(--grn)">'
           + svg('cap')+'</div>'
           + '<div class="m"><div class="t">'+esc(pkItem(b.o))
           +   ' <span class="pill ok">سُلّمت</span></div>'
           + '<div class="s">سلّمت '+qty(b.sent)+' · رجع '+qty(b.back)
           +   ' · '+dmy(b.o.date)+'</div></div>'
           + '<div class="x"><button type="button" class="bkb" onclick="pkReopen(\''
           +   esc(b.o.id)+'\')">افتحها</button></div></div>';
       }).join('')+'</div>'):'<div class="empty">لا يوجد دفعات</div>')+'</div>';

  var L=(ST.packing||[]).filter(function(x){ return str(x.shop).trim()===n; })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('كل الحركات', L.length+' حركة',null,null,'sheet')
   + '<div class="card"><div class="rows">'+L.map(pkRow).join('')+'</div></div>';
  h+=sec('إدارة',null,null,null,'tools')
   + '<div class="card"><div class="menu">'
   + '<button onclick="openM(\'pack\',null,{shop:\''+esc(n)+'\',dir:\'تسليم للورشة\'})">'
   +   svg('truck')+'<span>تسليم دفعة جديدة</span></button>'
   + '<button onclick="openM(\'pack\',null,{shop:\''+esc(n)+'\',dir:\'استلام من الورشة\'})">'
   +   svg('cap')+'<span>استلام دفعة</span></button>'
   + '<button onclick="openM(\'pkpay\',null,{shop:\''+esc(n)+'\'})">'
   +   svg('cash')+'<span>تسديد دفعة على الحساب</span></button>'
   + '</div></div>';
  return h;
}
