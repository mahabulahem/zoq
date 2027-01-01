/* ═════════════════ سجل تصريف العملة ═════════════════ */
function scrFx(){
  var R=periodRange(PERIOD), b=balances(), F=fxTotals();
  var L=(ST.fx||[]).filter(function(x){ return inRx(x,R) && match(x,['note','dir']); })
        .slice().sort(function(a,c){ return str(c.date).localeCompare(str(a.date)); });

  var h=backBar()+periodBar()+searchBar('ابحث بالملاحظة…',false);

  var negS = b.syp<0;
  h+='<div class="hero"><div class="lab">'
   +   (negS?'عجز بسيولة الليرة':'سيولة الليرة')+'</div>'
   + '<div class="val">'+qty(Math.abs(b.syp))
   +   ' <span style="font-size:18px">ل.س</span></div>'
   + '<div class="sub">'
   +   (negS
      ? 'مصاريفك بالليرة أكثر مما صرّفته — سجّل عمليات التصريف ليُضبط الحساب'
      : ('≈ '+usd(b.sypUsd)+' · بسعر '+qty(ST.rate)))
   + '</div>'
   + '<div class="split">'
   + '<div><div class="k">سيولة الدولار</div><div class="v">$'+money(b.usd)+'</div></div>'
   + '<div><div class="k">الإجمالي بالدولار</div><div class="v">$'+money(b.cash)+'</div></div>'
   + '</div></div>';

  h+='<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + 'عندما تصرّف دولاراً إلى ليرة، يخرج الدولار من سيولة الدولار وتدخل الليرة في '
   + 'سيولة الليرة. وتُخصم مصاريفك بالليرة من سيولة الليرة لا من الدولار.'
   + '</div>'
   + '<button class="btn" style="width:100%;margin-top:12px" onclick="openM(\'fx\')">'
   +   svg('fx',2)+'<span>سجّل تصريف</span></button></div>';

  h+='<div class="grid">'
   + kpi('صرّفته لليرة', usd(F.usdOut),null,null,'wallet')
   + kpi('ما دخل', qty(F.sypIn)+' ل.س',null,null,'syp')
   + (F.usdIn?kpi('أعدته إلى الدولار', usd(F.usdIn),null,null,'cap'):'')
   + kpi('عدد العمليات', F.n,null,null,'sheet')
   + '</div>';

  h+=sec('العمليات', L.length+' عملية',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + 'لا توجد عمليات تصريف في هذه الفترة — اضغط «سجّل تصريف»</div></div>';

  h+='<div class="card"><div class="rows">'+L.map(function(x){
      var out=fxOut(x), sy=fxSyp(x);
      return '<button class="r" onclick="rowMenu(\'fx\',\''+esc(x.id)+'\')">'
        + '<div class="chip">'+svg('fx')+'</div>'
        + '<div class="m"><div class="t">'+(out?'دولار ← سوري':'سوري ← دولار')+'</div>'
        + '<div class="s">'+esc(dmy(x.date))+' · سعر '+qty(x.rate)
        +   (str(x.note).trim()?(' · '+esc(str(x.note))):'')+'</div></div>'
        + '<div class="x"><div class="a '+(out?'out':'in')+'">'
        +   (out?'−':'+')+usd(x.usd)+'</div>'
        + '<div class="s">'+(out?'+':'−')+qty(sy)+' ل.س</div></div></button>';
    }).join('')+'</div></div>';
  return h;
}

/* ═════════════════ كشوف الحركة ═════════════════ */
/* كشف = ترويسة + جدول حركات برصيد متدحرج + مجاميع.
   الطباعة تمرق من المتصفّح — «طباعة» ← «حفظ كـ PDF». هكذا ينقسّم
   لصفحات تلقائياً مهما طال الكشف، وبيشتغل على الآيفون والكمبيوتر. */

var STM=null;

var STMQ='';
function openStm(kind, id, mode){
  if(kind==='cust' && !mode){
    STMQ=str(id);
    $('modal').innerHTML='<h3>كشف حساب '+esc(STMQ)+'</h3>'
      + '<div style="display:flex;flex-direction:column;gap:10px;margin:6px 0 4px">'
      + '<button type="button" class="btn" style="display:flex;align-items:center;justify-content:center;gap:8px" onclick="closeM();openStm(\'cust\',STMQ,\'det\')">'+svg('pdf',2)+'<span>كشف تفصيلي</span></button>'
      + '<button type="button" class="btn g" style="display:flex;align-items:center;justify-content:center;gap:8px" onclick="closeM();openStm(\'cust\',STMQ,\'sum\')">'+svg('pdf',2)+'<span>كشف إجمالي</span></button>'
      + '</div>'
      + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button></div>';
    $('modal').className=''; $('mask').style.display='flex';
    return;
  }
  var D=null;
  if(kind==='cust') D=stmCust(id, mode);
  if(kind==='mat')  D=stmMat(id);
  if(kind==='yarn') D=stmYarn();
  if(!D){ toast('لم أجد بيانات للكشف'); return; }
  STM=D; DET.from=(VIEW==='stm')?DET.from:VIEW;
  VIEW='stm'; render(); window.scrollTo(0,0);
}

/* ── كشف حركة زبون ── */
function stmSaleDet(x){
  var L=saleLines(x), out=[], dl=delivOf(x);
  function ln(it,dz,p){
    out.push({ sub:1, t:str(it)||'صنف', s:qty(dz)+' دزينة × '+(p==null?'—':usdP(p))
      +(p==null?'':(' = '+usdP(r2(dz*p)))) });
  }
  if(L.length) L.forEach(function(l){ ln(l.item, numOf(l.doz)||0, numOf(l.price)); });
  else ln(x.item, dl, numOf(x.price));
  var od=Number(x.dozens)||0;
  if(od && od!==dl) out.push({ sub:1, t:'المطلوب '+qty(od)+' دزينة', s:'المسلّم '+qty(dl)+' دزينة' });
  if(dlvLog(x).length) dlvRows(x).forEach(function(r){ out.push({ sub:1, t:r.t+(r.d?(' · '+dmy(r.d)):''), s:qty(r.q)+' دزينة' }); });
  return out;
}
function stmCust(name, mode){
  var n=str(name).trim(); if(!n) return null;
  var det=(mode==='det');
  /* كشف موحّد: بيع وشراء وامبلاج وديون — كل شي بيخص هالشخص */
  var rows=[];
  partyRows(n).forEach(function(x){
    var s=x.s, sl=null, yi=null;
    if(x.key==='sal'){
      sl=findRec('sal',x.id);
      if(sl){ var dl=delivOf(sl), pr=numOf(sl.price);
        s=(det?(saleLabel(sl)+' · '):'')+qty(dl)+' دزينة'+((pr==null||saleLines(sl).length>1)?'':(' × '+usdP(pr))); }
    }
    rows.push({ d:x.d, t:x.t, s:s, dr:x.dr, cr:x.cr, open:x.open });
    if(!det) return;
    if(sl) stmSaleDet(sl).forEach(function(r){ rows.push(r); });
    if(x.key==='yinv'){
      yi=yinvRec(x.id);
      if(yi) yinvLines(yi).forEach(function(y){
        rows.push({ sub:1, t:y.n, s:qty(y.w)+' كغ × '+usdP(y.p)+' = '+usdP(y.v) }); });
    }
  });
  var rec=custRec(n), mr=merchByName(n);
  var ph=rec?str(rec.phone):(mr?str(mr.phone):''), wa=rec?str(rec.whats||rec.phone):(mr?str(mr.whats||mr.phone):'');
  var ad=rec?str(rec.address):(mr?str(mr.address):'');
  return { kind:'cust', key:n,
    title:det?'كشف حساب تفصيلي':'كشف حساب إجمالي', party:n, mode:(det?'det':'sum'),
    sub: [ph, ad].filter(String).join(' · '),
    cols:['التاريخ','البيان','التفاصيل','عليه','له','الرصيد'],
    rows:rows, unit:'usd',
    drLab:'مجموع ما عليه', crLab:'مجموع ما له', balLab:'الباقي عليه', balLabNeg:'الباقي له علينا',
    phone: ph, whats: wa };
}

/* ── كشف حركة مادة بالمستودع ── */
function stmMat(id){
  var m=findRec('mat',id); if(!m) return null;
  var rows=[];
  var open=Number(m.open||0);
  if(open) rows.push({ d:'', t:'رصيد افتتاحي', s:'', dr:open, cr:0 });
  (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(id)) return;
    var q=Number(x.qty||0), out=str(x.dir).indexOf('صادر')>-1;
    rows.push({ d:x.date, t:out?'صادر':'وارد',
                s:[str(x.note), (x.price?('سعر '+usdP(x.price)):'')].filter(String).join(' · '),
                dr:out?0:q, cr:out?q:0 });
  });
  rows.sort(function(a,b){ return str(a.d).localeCompare(str(b.d)); });
  return { kind:'mat', key:id,
    title:'كشف حركة مادة', party:str(m.name)||'مادة',
    sub:[str(m.cat), str(m.unit)?('الوحدة: '+str(m.unit)):''].filter(String).join(' · '),
    cols:['التاريخ','الحركة','التفاصيل','وارد','صادر','الرصيد'],
    rows:rows, unit:'qty',
    drLab:'إجمالي الوارد', crLab:'إجمالي الصادر', balLab:'الرصيد الحالي' };
}

/* ── كشف حركة الخيط كله ── */
function stmYarn(){
  var rows=[];
  /* الفواتير — وارد */
  (ST.yarnInv||[]).forEach(function(x){
    var ln=yinvLines(x);
    var kg=r2(ln.reduce(function(a,y){ return a+y.w; },0));
    rows.push({ d:x.date, t:'شراء خيط', s:str(x.merchant)+(x.kind?(' · '+str(x.kind)):'')
                  +' · '+usd(x.total), dr:kg, cr:0, open:'yinv1:'+x.id });
  });
  /* حركات المستودع على مواد الخيط */
  var yarnIds={};
  (ST.materials||[]).forEach(function(m){
    var c=str(m.cat).trim(), isY=false;
    yarnCats().forEach(function(y){ if(c===y) isY=true; });
    if(isY || /خيط|خيوط|غزل|سباندكس/.test(str(m.name))) yarnIds[String(m.id)]=str(m.name);
  });
  (ST.matMoves||[]).forEach(function(x){
    var nm=yarnIds[String(x.matId)];
    if(!nm) return;
    var q=Number(x.qty||0), out=str(x.dir).indexOf('صادر')>-1;
    rows.push({ d:x.date, t:out?'صادر للإنتاج':'وارد للمستودع',
                s:nm+(str(x.note)?(' · '+str(x.note)):''), dr:out?0:q, cr:out?q:0 });
  });
  rows.sort(function(a,b){ return str(a.d).localeCompare(str(b.d)); });
  return { kind:'yarn', key:'',
    title:'كشف حركة الخيط', party:'كل الخيوط',
    sub:'الوارد من فواتير الشراء وحركات المستودع · الصادر للإنتاج',
    cols:['التاريخ','الحركة','التفاصيل','وارد (كغ)','صادر (كغ)','الرصيد'],
    rows:rows, unit:'qty',
    drLab:'إجمالي الوارد', crLab:'إجمالي الصادر', balLab:'الرصيد الحالي' };
}

function stmFmt(D,v){ return D.unit==='qty' ? qty(v) : usd(v); }
