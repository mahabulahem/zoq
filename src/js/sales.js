/* ═════════════════ المبيعات ═════════════════ */
function scrSal(){
  var R=periodRange(PERIOD);
  var h='';
  if(ST.ordSsId) h+='<div style="margin-bottom:10px"><button class="btn" style="width:100%" onclick="openOrdImport()">\u2b07 استيراد بيعات من برنامج الطلبيات</button></div>';
  var L=ST.sales.filter(function(s){ return inRx(s,R) && match(s,['customer','item','id']); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var t={agr:0,dv:0,prf:0,got:0,lft:0,rem:0,doz:0,dl:0,estN:0,bareN:0,prfV:0};
  L.forEach(function(s){ var c=saleCalc(s);
    t.agr+=(c.agr||0); t.dv+=(c.dv||0); t.got+=c.got;
    /* الربح: المسجّل إذا في كلفة، والتقديري إذا الكلفة ناقصة.
       البيعة التي ما لها ولا أساس تُستبعد من البسط والمقام سوا. */
    if(c.prfU!=null){ t.prf+=c.prfU; t.prfV+=(c.dv||0); if(c.est) t.estN++; }
    else if(c.dv!=null) t.bareN++;
    t.lft+=(c.lft||0); t.rem+=(c.rem||0); t.doz+=(c.doz||0); t.dl+=c.dl; });
  t.prf=r2(t.prf);
  var tmg = t.prfV>0 ? Math.round(t.prf/t.prfV*100) : null;
  h=ghead({ top:periodBar(), l:'قيمة المبيعات المسلّمة', v:usd(t.dv), k:'dlvV', s:L.length+' بيعة · '+qty(t.dl)+' دزينة', f:[
      ['المقبوض منها', usd(r2(t.got)), 'pay'], ['الباقي على الزبائن', usd(t.lft), 'dues', t.lft>0?'pos':'']] })
   + searchBar('ابحث عن زبون أو نوع…',false)+h;
  var x=baseBar()+'<div class="grid">'
   + kpiT('profit','الربح',usd(t.prf), t.prf>=0?'pos':'neg','chart')
   + kpiT('marg','هامش الربح', (tmg==null?'—':tmg+'٪'),
          (tmg==null?'':(tmg>=15?'pos':(tmg>=0?'amb':'neg'))),'chart')
   + kpiT('remQ','باقي للتسليم', qty(t.rem)+' دزينة', t.rem>0?'amb':'','box')
   + kpiT('agrV','المتفق عليه',usd(t.agr),null,'obl')
   + '</div>';
  if(t.estN||t.bareN){
    x+='<div class="card note" style="border-right:3px solid var(--amb)">'
     + '<div style="font-weight:800;margin-bottom:4px">كلفة ناقصة ببعض البيعات</div>'
     + '<div style="font-size:13px;line-height:1.9">'
     + (t.estN?('<b>'+t.estN+' بيعة</b> لم تُكتب كلفة دزينتها — حسبتُ ربحها '
        + 'بمتوسط كلفة مبيعاتك المسجّلة، فالرقم أعلاه تقديري لهذه البيعات.<br>'):'')
     + (t.bareN?('<b>'+t.bareN+' بيعة</b> لا يوجد لها أي أساس كلفة — أزلتها من '
        + 'حساب الربح والهامش كلياً بدلاً من احتساب ربحها كاملاً خطأً.<br>'):'')
     + '<span style="opacity:.8">لتصحيح الرقم: افتح البيعة ← تعديل ← اكتب كلفة الدزينة.</span>'
     + '</div></div>';
  }
  h+=fold('sal','التفاصيل','الربح '+usd(t.prf),x);
  h+=sec('البيعات', L.length+' سجل',null,null,'sal');
  if(!L.length) return h+'<div class="card"><div class="empty">لا يوجد بيعات مطابقة</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(s){
    var c=saleCalc(s);
    return '<button class="r" type="button" data-open="sal1:'+esc(s.id)+'">'
      + '<div class="chip">'+svg(saleIcon(s.item))+'</div>'
      + '<div class="m"><div class="t">'+esc(s.customer||'—')+'</div>'
      + '<div class="s"><span class="tag">#'+esc(s.id)+'</span>'+esc(saleLabel(s))
      + (c.rem>0?' · باقي تسليم '+qty(c.rem):'')+'</div></div>'
      + '<div class="x"><div class="a">'+(c.dv==null?'—':usd(c.dv))+'</div>'
      + '<div class="s">'+(c.lft==null?'—':(c.lft>0?'باقي '+usdi(c.lft):'مسدّدة'))+'</div></div>'
      + '</button>';
  }).join('')+'</div></div>';
  return h;
}
/* ═════════════════ الزبائن ═════════════════ */
/* شريط قوائم كبير — كل قائمة نافذة فيها أيقونة واسم واضح، وبيضل مكانه فوق */
function bigSeg(scr,cur,items){
  return '<div class="bseg">'+items.map(function(it){
    return '<button type="button" class="bsg'+(it[0]===cur?' on':'')+'"'
      + ' onclick="setSeg(\'' +scr+ '\',\'' +it[0]+ '\')">'
      + '<i class="bsi">'+svg(it[1],1.7)+'</i>'
      + '<span class="bst">'+esc(it[2])+'</span>'
      + (it[3]?('<span class="bss">'+esc(it[3])+'</span>'):'')
      + '</button>'; }).join('')+'</div>';
}
function scrCust(){
  var sub=SEG.cust||'led';
  var nCust=ledger(null).length,
      nPay=(ST.payments||[]).length,
      nPri=(ST.priors||[]).length;
  var nMp=(ST.merchPays||[]).length;
  var h=bigSeg('cust',sub,[
    ['led','sheet','السجل', nCust+' زبون'],
    ['pay','cash','الدفعات', nPay+' دفعة'],
    ['mpay','wallet','دفعات الموردين', nMp+' دفعة'],
    ['pri','debt','ذمم خارجية', nPri+' ذمة']
  ]);
  if(sub==='led') return ledBlock(h);
  if(sub==='mpay') return ghead({ top:h+periodBar() }) + baseBar()
    + searchBar('ابحث عن مورّد…',false) + mpayBlock();
  return ghead({ top:h+periodBar() }) + baseBar() + searchBar('ابحث عن زبون…',false) + listBlock(sub);
}
/* ══════════ دفعات الموردين — كلها بمكان واحد ══════════ */
function mpayBlock(){
  var R=periodRange(PERIOD);
  var L=(ST.merchPays||[]).filter(function(x){
      return inRx(x,R) && match(x,['merchant','method','note']); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var tU=0, tS=0;
  L.forEach(function(x){
    var _sg=mpIn(x)?-1:1;
    if(str(x.cur)==='ل.س') tS+=_sg*(Number(x.amount)||0); else tU+=_sg*(Number(x.amount)||0); });
  /* الذمم المفتوحة على كل الموردين */
  var open=yinvBatches(null).filter(function(b){ return b.left>0.005; });
  var owe=0; open.forEach(function(b){ owe+=b.left; });

  var h='<div class="grid">'
   + kpi('دفعت بالفترة', usd(r2(tU)), null, L.length+' دفعة','wallet')
   + (tS?kpi('منها بالسوري', qty(r2(tS))+' ل.س',null,null,'syp'):'')
   + kpi('باقي على الفواتير', usd(r2(owe)), owe>0.005?'neg':'pos',
         open.length+' فاتورة مفتوحة','debt')
   + '</div>';

  if(canAdd()) h+='<div class="cta" style="margin-bottom:12px">'
   + '<button class="btn" onclick="openM(\'mpay\')">'+svg('cash')
   + 'دفعة لمورّد</button>'
   + '<button class="btn g" onclick="openM(\'mpay\',null,{dir:\'قبضت منه\'})">'+svg('cash')
   + 'قبض من مورّد</button></div>';

  if(open.length){
    h+=sec('فواتير مفتوحة', open.length+' فاتورة',null,null,'sheet')
     + '<div class="card"><div class="rows">'
     + open.slice(0,10).map(function(b){
         return '<div class="r">'
          + '<div class="chip">'+svg('sheet')+'</div>'
          + '<div class="m"><div class="t">'+esc(str(b.o.merchant))+'</div>'
          + '<div class="s">'+dmy(b.o.date)+' · فاتورة '+usd(b.tot)
          +   ' · دفعت '+usd(b.paid)+'</div>'
          + (canAdd()
             ? ('<div class="pkacts" style="margin-top:6px">'
                + '<button type="button" class="bkb on" onclick="openM(\'mpay\',null,'
                +  '{merchant:\''+esc(str(b.o.merchant)).replace(/'/g,"\\'")+'\','
                +  'invId:\''+esc(b.o.id)+'\'})">سدّد '+usd(b.left)+'</button></div>')
             : '')
          + '</div>'
          + '<div class="x"><div class="a out">'+usd(b.left)+'</div>'
          + '<div class="s">باقي</div></div></div>';
       }).join('')+'</div></div>';
  }

  h+=sec('الدفعات', L.length+' دفعة',null,null,'wallet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY?'لا يوجد دفعات مطابقة':'لا توجد دفعات للموردين في هذه الفترة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var iv=str(x.invId).trim();
    return '<button class="r" type="button" data-open="row:mpay:'+esc(x.id)+'">'
     + '<div class="chip">'+svg('cash')+'</div>'
     + '<div class="m"><div class="t">'+esc(str(x.merchant)||'مورّد')+'</div>'
     + '<div class="s">'+dmy(x.date)+' · '+(mpIn(x)?'قبضت منه · ':'')+(iv?'على فاتورة':'على الحساب')
     +   (x.method?(' · '+esc(str(x.method))):'')
     +   (str(x.cur)==='ل.س'?(' · '+qty(Number(x.amount)||0)+' ل.س'):'')+'</div></div>'
     + '<div class="x"><div class="a '+(mpIn(x)?'in':'out')+'">'+(mpIn(x)?'+':'−')+usd(Math.abs(mpUsd(x)))+'</div>'
     + '<div class="s">'+(str(x.cur)==='ل.س'?'بالسوري':'بالدولار')+'</div></div></button>';
  }).join('')+'</div></div>';
}
function ledBlock(top){
  var R=periodRange(PERIOD);
  var L=ledger(R).filter(function(r){ return !QUERY || match(r,['name','also']); });
  var t=L.reduce(function(a,r){ a.pri+=r.pri; a.agrQ+=r.agrQ; a.dlvQ+=r.dlvQ;
    a.dlvV+=r.dlvV; a.paid+=r.paid; a.remQ+=r.remQ; a.left+=r.left; return a; },
    {pri:0,agrQ:0,dlvQ:0,dlvV:0,paid:0,remQ:0,left:0});
  var h=ghead({ top:top+periodBar(), l:'صافي الزبائن — '+(t.left<0?'علينا':'لنا'), v:usd(Math.abs(t.left)), k:'dues', s:L.length+' زبون', f:[
      ['المقبوض بالفترة', usd(t.paid), 'pay'], ['باقي للتسليم', qty(t.remQ)+' <i>دزينة</i>', 'remQ']] })
    + searchBar('ابحث عن زبون…',false)
    + sec('سجل الزباين',null,null,null,'cust');
  if(!L.length) return h+'<div class="card"><div class="empty">لا يوجد زبائن مطابقين</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(r){
    var bits=[];
    if(r.also)   bits.push('يشمل '+esc(r.also));
    if(r.dlvQ)   bits.push('مسلّم '+qtyi(r.dlvQ));
    if(r.paid)   bits.push('مقبوض '+usdi(r.paid));
    if(r.pri)    bits.push('سابق '+usdi(r.pri));
    if(r.remQ>0) bits.push('باقي تسليم '+qtyi(r.remQ));
    return '<button class="r" type="button" data-open="cust:'+esc(r.name)+'"'
      + ' onclick="openCust(this.getAttribute(\'data-open\').slice(5))">'
      + '<div class="chip">'+svg('cust')+'</div>'
      + '<div class="m"><div class="t">'+esc(r.name)+'</div>'
      + '<div class="s">'+(bits.length?bits.join(' · '):'لا توجد حركة في هذه الفترة')+'</div></div>'
      + '<div class="x"><div class="a '+balCls(r.left)+'">'
      + usd(Math.abs(r.left))+'</div><div class="s">'
      + balLab(r.left)+'</div></div></button>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">مسلّم '+qtyi(t.dlvQ)+' · مقبوض '+usdi(t.paid)
  + (t.remQ>0?' · باقي تسليم '+qtyi(t.remQ):'')+'</div></div>'
  + '<div class="x"><div class="a '+balCls(t.left)+'">'+usd(Math.abs(t.left))+'</div>'
  + '<div class="s">الصافي '+(t.left<0?'علينا':'لنا')+'</div></div></div>'
  + '</div></div>';
  return h;
}
/* ═════════════════ قائمة سجلات عامة ═════════════════ */
function listBlock(key){
  var F=FORMS[key], R=periodRange(PERIOD), dated=(key!=='pri');
  var SF={ cap:['from','method','note'], exp:['desc','cat'], syp:['desc'],
           pay:['customer','method','note'], pri:['customer'] }[key];
  var L=ST[F.list].filter(function(x){
    if(dated && !inRx(x,R)) return false;
    if(key==='exp' && CATF && x.cat!==CATF) return false;
    return match(x,SF);
  });
  /* الترتيب بالتاريخ فعلياً — ليس ترتيب الإدخال بالشيت.
     قبل هكذا كنا منعكس القائمة وبس، فلو سجّل مصروف بتاريخ قديم
     بعد واحد جديد كان يطلع بالمكان الغلط. والأساس المختار
     (تاريخ العملية / تاريخ الإضافة) هو الذي يحدّد الترتيب. */
  if(dated){
    var _ord={}; L.forEach(function(x,i){ _ord[String(x.id)]=i; });
    L.sort(function(a,b){
      var c=str(recDate(b)).localeCompare(str(recDate(a)));
      if(c!==0) return c;
      return (_ord[String(b.id)]||0)-(_ord[String(a.id)]||0);
    });
  }
  var sum=r2(L.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var eq=(key==='syp')?r2(L.reduce(function(a,x){ return a+(x.rate?(x.amount||0)/x.rate:0); },0)):null;
  var TT={ cap:'مجموع الوارد', exp:'مجموع المصاريف', syp:'مجموع المصاريف (ل.س)',
           pay:'مجموع المقبوض', pri:'مجموع الذمم' };
  var DK={ cap:'cap', exp:'exp', syp:'syp', pay:'pay', pri:'dues' }[key];
  var h='<div class="grid">'
    + (DK?kpiT(DK,TT[key], (key==='syp'?qty(sum):usd(sum)))
        :kpi(TT[key], (key==='syp'?qty(sum):usd(sum))))
    + (eq!=null?kpiT('syp','المعادل بالدولار',usd(eq)):'')
    + kpi('عدد السجلات', L.length)
    + (dated?'':kpi('ملاحظة','—',null,'هذه الصفحة بلا تواريخ — تظهر كاملة دائماً'))
    + '</div>' + sec('السجلات', L.length+' سجل');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY||CATF?'لا يوجد سجلات مطابقة':(dated?'لا توجد سجلات في هذه الفترة':'لا يوجد سجلات بعد'))
    + '</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var o=recRow(key,x), tmp=isTmp(x.id);
    /* الذمم لها سطر خاص فيه زر تسكير — وما ينفع زر جوّا زر */
    if(key==='pri'){
      var st=custStats(str(x.customer)), open=(st.left>0.005);
      return '<div class="r">'
       + '<div class="chip">'+svg(o.ic)+'</div>'
       + '<button class="lnk" style="flex:1;min-width:0;text-align:right" '
       +   'onclick="rowMenu(\'pri\',\''+esc(x.id)+'\')">'
       +   '<div class="t">'+esc(o.t)
       +     (open?'':' <span class="pill">مسدَّدة ✓</span>')+'</div>'
       +   '<div class="s">'+esc(o.s)+(tmp?' ·  يُحفظ':'')
       +     (open?(' · باقي عليه '+usd(st.left)):'')+'</div></button>'
       + (open&&!tmp&&canEdit()
          ? ('<button class="bkb on" style="flex-shrink:0" onclick="priClose(\''
             +esc(x.id)+'\')">سُدّدت</button>')
          : '')
       + '<div class="a">'+o.amt+'</div></div>';
    }
    var act=(key==='pay')?('data-open="pay1:'+esc(x.id)+'"')
                        :('onclick="rowMenu(\''+key+'\',\''+esc(x.id)+'\')"');
    return '<button class="r" type="button" '+act+'>'
      + '<div class="chip">'+svg(o.ic)+'</div>'
      + '<div class="m"><div class="t">'+esc(o.t)+'</div><div class="s">'+esc(o.s)
      + (tmp?' ·  يُحفظ':'')+'</div></div>'
      + '<div class="a '+(o.dir>0?'in':(o.dir<0?'out':''))+'">'+o.amt+'</div></button>';
  }).join('')+'</div></div>';
}

/* ══════════ إغلاق ذمة خارجية ══════════
   تسجّل دفعة «على الحساب» باسم الزبون بقيمة الباقي عليه — يعني
   المصاري تدخل صندوقك فعليًا كما صار بالواقع. لا نحذف الذمة
   ولا منغيّرها: بتضل بالسجل، وبيصير مقابلها دفعة. */
function priClose(id){
  var x=findRec('pri',id); if(!x) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var n=str(x.customer).trim();
  var st=custStats(n), amt=r2(st.left);
  if(!(amt>0.005)){ toast('حساب هذا الزبون مسدَّد أصلاً'); return; }
  var own=r2(Number(x.amount)||0);
  if(!window.confirm('إغلاق ذمة ' + n + '\n\n'
    + 'ستُسجَّل دفعة «على الحساب» بقيمة ' + money(amt) + ' دولار.\n'
    + (Math.abs(amt-own)>0.005
       ? ('ملاحظة: الذمة ' + money(own) + ' فقط الباقي عليه ' + money(amt)
          + ' (فيها بيعات أيضاً) — سيُسجَّل الباقي كاملاً.\n')
       : '')
    + '\nتبقى الذمة في السجل، وتُسجَّل مقابلها دفعة.\n\nهل أنت متأكد؟')) return;
  var rec={ date:today(), customer:n, saleId:null, amount:amt,
            method:'', note:'تسديد ذمة سابقة' };
  var tmp=localAdd('pay',rec);
  undoPush({act:'add',key:'pay',id:tmp,lab:'تسديد ذمة '+n});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'pay',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('سُجّلت دفعة '+usd(amt)+' ✓');
}
function recRow(key,x){
  if(key==='cap') return {ic:'cap',t:x.from||'—',
    s:(str(x.partner).trim()?(str(x.partner).trim()+' · '):'')
      +dmy(x.date)+(x.method?' · '+x.method:''), amt:'+$'+money(x.amount), dir:1};
  if(key==='exp') return {ic:catIcon(x.cat),t:x.desc||'—',
    s:dmy(x.date)+' · '+(x.cat||'بدون تصنيف'), amt:'−$'+money(x.amount), dir:-1};
  if(key==='syp') return {ic:'syp',t:x.desc||'—',
    s:dmy(x.date)+' · ل.س '+qty(x.amount)+' · سعر '+qty(x.rate),
    amt:(x.rate?'−$'+money(x.amount/x.rate):'—'), dir:-1};
  if(key==='pay'){
    var sl=null;
    if(x.saleId!=null) for(var i=0;i<ST.sales.length;i++)
      if(String(ST.sales[i].id)===String(x.saleId)){ sl=ST.sales[i]; break; }
    return {ic:'cust',t:x.customer||'—',
      s:dmy(x.date)+' · '+(sl?saleLabel(sl):'على الحساب'+(x.note?(' · '+x.note):''))+paySypTxt(x),
      amt:'+$'+money(x.amount), dir:1};
  }
  return {ic:'pri',t:x.customer||'—', s:'ذمة خارجية', amt:usd(x.amount), dir:0};
}
/* لمس الصف يفتح قائمة تعديل/حذف — أنضف من زرّين صغار بكل سطر */
function rowMenu(key,id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var rec=findRec(key,id); if(!rec) return;
  var o;
  if(key==='sal')        o={t:rec.customer||'بيعة', s:'#'+rec.id+' · '+saleLabel(rec)};
  else if(key==='obl'){  var c=oblCalc(rec);
                         o={t:rec.title, s:'باقي '+usd(c.left)+' من '+usd(c.total)
                            +(c.next?' · القسط القادم '+dmy(c.next):' · مسدّدة')}; }
  else if(key==='opay'){ var ob=oblById(rec.oblId);
                         o={t:(ob?ob.title:'قسط'), s:dmy(rec.date)+' · '+usd(rec.amount)}; }
  else if(key==='note')  o={t:rec.title, s:(rec.folder?rec.folder+' · ':'')+dmy(rec.date)};
  else if(key==='task')  o={t:rec.title, s:(rec.prio||'')+(rec.due?' · '+dmy(rec.due):'')};
  else if(key==='merch') o={t:rec.name, s:rec.phone||rec.address||''};
  else if(key==='fx')    o={t:(fxOut(rec)?'دولار ← سوري':'سوري ← دولار'),
                            s:dmy(rec.date)+' · '+usd(rec.usd)+' · '+qty(fxSyp(rec))+' ل.س'};
  else if(key==='mat')   o={t:rec.name||'مادة',
                            s:str(rec.cat)+' · '+qty(matStock(rec.id).now)+' '+str(rec.unit)};
  else if(key==='mmov'){ var mm=findRec('mat',rec.matId);
                         o={t:(mm?str(mm.name):'حركة'),
                            s:str(rec.dir)+' · '+qty(rec.qty)+' · '+dmy(rec.date)}; }
  else if(key==='pack')  o={t:str(rec.shop)+' · '+pkItem(rec),
                            s:str(rec.dir)+' · '+qty(rec.dozens)+' دزينة · '+dmy(rec.date)};
  else if(key==='prod')  o={t:goodsKey(rec),
                            s:str(rec.dir)+' · '+qty(rec.dozens)+' دزينة · '+dmy(rec.date)};
  else if(key==='cst')   o={t:rec.name||'كلفة',
                            s:(rec.type||'')+' · كلفة $'+Number(rec.total||0).toFixed(4)};
  else                   o=recRow(key,rec);
  var extra='';
  if(key==='obl') extra='<button onclick="closeM();openM(\'opay\')">'+svg('cap')
    +'<span>تسجيل دفعة قسط</span></button>';
  if(key==='sal') extra='<button onclick="closeM();openInv(\''+esc(id)+'\')">'+svg('pdf')
    +'<span>إصدار فاتورة</span></button>';
  if(key==='pay'){
    extra='<button onclick="closeM();openRcpt(\'pay\',\''+esc(id)+'\')">'
      +svg('pdf')+'<span>إصدار وصل استلام</span></button>';
    if(isOnAcct(rec)){
      var sp=acctSplit(rec);
      o.s += ' · على الحساب';
      extra += '<button onclick="closeM();acctShow(\''+esc(id)+'\')">'+svg('chart')
        + '<span>اعرض كيف وُزّعت ('+sp.lines.length+' بيعة)</span></button>';
    }
  }
  if(key==='pack'){
    extra='<button onclick="closeM();openRcpt(\'pack\',\''+esc(id)+'\')">'
      +svg('pdf')+'<span>إصدار وصل</span></button>';
    /* التسكير بلا استلام صار هنا — بعيد عن الأزرار السريعة حتى
       لا ينضغط عن طريق الخطأ بدل «استلمت الكل». */
    if(!pkOut(rec) && str(rec.done)!=='إيه'){
      var bb=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
      if(bb && bb.open) extra+='<button onclick="closeM();pkShut(\''+esc(id)+'\')">'
        +svg('out')+'<span>إغلاق دون استلام (لن تعود)</span></button>';
    }
  }
  /* الكلف تُعدَّل بالحاسبة نفسها، ليس بنموذج */
  var editBtn = (key==='cst')
    ? '<button onclick="closeM();loadCost(\''+esc(id)+'\')">'+svg('edit')
      +'<span>افتحها بالحاسبة وعدّلها</span></button>'
    : '<button onclick="closeM();openM(\''+key+'\',\''+esc(id)+'\')">'+svg('edit')
      +'<span>تعديل</span></button>';
  var can=canEdit();
  $('modal').innerHTML='<h3>'+esc(o.t)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">'+esc(o.s)+'</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + extra
    + (can ? (editBtn
        + '<button onclick="closeM();del(\''+key+'\',\''+esc(id)+'\')" style="color:var(--red)">'
        + svg('del')+'<span>حذف</span></button>') : '')
    + '</div>'
    + (can?'':('<div class="fhint" style="margin-top:10px">حسابك لا يملك صلاحية التعديل أو الحذف — '
        + 'راجع صاحب الصلاحية الكاملة.</div>'))
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}
/* نافذة توري توزيع دفعة على الحساب */
function acctShow(id){
  var rec=findRec('pay',id); if(!rec) return;
  var sp=acctSplit(rec);
  $('modal').innerHTML='<h3>توزيع الدفعة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'
    +   esc(str(rec.customer))+' · '+dmy(rec.date)+' · '+usd(rec.amount)+'</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85;margin-bottom:12px">'
    +   'الدفعة محفوظة سطراً واحداً كما تمّت. ويُحتسب التوزيع تلقائياً بالتناسب '
    +   'على البيعات التي عليها باقٍ، ويُعاد الحساب كلما تغيّر شيء.'
    + '</div>'
    + (sp.lines.length
       ? ('<div style="background:var(--card2);border:1px solid var(--line);border-radius:10px;'
          + 'padding:11px">'+sp.lines.map(function(x){
             return '<div style="display:flex;justify-content:space-between;gap:10px;'
               + 'font-size:13px;padding:5px 0;border-bottom:1px solid var(--line)">'
               + '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;'
               +   'white-space:nowrap">'+esc(x.lab)+'</span>'
               + '<span style="direction:ltr;font-weight:700;white-space:nowrap">'
               +   usd(x.v)+'</span></div>'; }).join('')
          + '</div>')
       : '<div class="empty">لا توجد بيعات عليها باقٍ — الدفعة رصيد زائد للزبون</div>')
    + (sp.extra>0.004
       ? ('<div class="fhint" style="color:var(--amb);margin-top:9px">'
          + usd(sp.extra)+' منها زائدة عن كامل الباقي — تبقى رصيداً له.</div>')
       : '')
    + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}

/* ═════════════════ صفحة مفردة (رأس المال) ═════════════════ */
function scrOne(key){
  return backBar() + periodBar() + baseBar() + searchBar('ابحث…',false) + listBlock(key);
}
function backBar(){
  if(NAVH.length) return '';                      /* زر الرجوع في الشريط العلوي يكفي */
  return '<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="navBack()">‹ رجوع</button>';
}
