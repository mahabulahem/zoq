/* ═════════════════ صفحة تفاصيل البيعة ═════════════════ */
/* منتذكّر من أين إجا حتى زر الرجوع يرجّعه لنفس المكان */
var DET={ sal:null, pay:null, from:'sal' };

/* يوديك على السجل نفسه — البيعة والدفعة لهم صفحة، والباقي يفتح قائمته */
function goRec(key,id){
  if(!id) return;
  if(key==='sal') return openSal1(id);
  if(key==='pay') return openPay1(id);
  if(key==='yinv') return openYinv1(id);
  if(key==='merch') return openMerch(id);
  if(key==='mat')  return openMat(id);
  if(key==='cst')  return loadCost(id);
  rowMenu(key,id);
}

function openSal1(id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  navPush(); DET.sal=id; DET.from=(VIEW==='sal1'||VIEW==='pay1')?DET.from:VIEW;
  VIEW='sal1'; render(); window.scrollTo(0,0);
}
function openPay1(id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  navPush(); DET.pay=id; DET.from=(VIEW==='sal1'||VIEW==='pay1')?DET.from:VIEW;
  VIEW='pay1'; render(); window.scrollTo(0,0);
}
function detBack(){
  var v=DET.from||'sal';
  VIEW=v; render(); window.scrollTo(0,0);
}
function detBackLab(){
  var T={ sal:'كل المبيعات', cust:'الزبائن', cust1:'صفحة الزبون', merch1:'صفحة المورّد',
          home:'الرئيسية', sum:'الملخص' };
  return '‹ '+(T[DET.from]||'رجوع');
}

/* شريط الأزرار براس الصفحة */
function detBar(btns){
  return '<div class="cta" style="margin-bottom:12px;flex-wrap:wrap">'
    + btns.filter(Boolean).join('') + '</div>';
}
function detBtn(ic,lab,fn,cls){
  return '<button class="btn'+(cls?' '+cls:' g')+'" onclick="'+fn+'">'
    + svg(ic)+esc(lab)+'</button>';
}
function detRow(lab,val,cls){
  return '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="font-size:13.5px;color:var(--mut)">'+esc(lab)+'</div>'
    + '<div class="'+(cls||'')+'" style="font-size:14px;font-weight:700;direction:ltr;'
    + 'white-space:nowrap;font-variant-numeric:tabular-nums">'+val+'</div></div>';
}

/* ═══ دفعة تسليم من بيعة متفق عليها (v01.38) ═══
   البيعة تنسلّم على دفعات. كل دفعة تزيد «دزينات مسلّمة»،
   وبالتالي يُعدَّل «باقي للتسليم» وقيمة المسلّم وذمّة الزبون. */
function salDlv(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var s=findRec('sal',id); if(!s) return;
  var doz=Number(s.dozens)||0, dl=delivOf(s), rem=r2(doz-dl);
  if(!(rem>0.004)){ toast('البيعة مسلّمة كاملة'); return; }
  $('modal').innerHTML='<h3>دفعة تسليم — '+esc(str(s.customer))+'</h3>'
    + '<div class="fhint" style="margin-bottom:8px">متفق عليها '+qty(doz)+' · مسلّم '+qty(dl)
    + ' · باقي <b>'+qty(rem)+'</b> دزينة</div>'
    + '<div class="fld"><label>كم دزينة سلّمت هذه المرة؟</label>'
    + '<input id="dlvQ" type="number" inputmode="decimal" value="'+rem+'"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="salDlvDo(\''+esc(id)+'\')">سجّل التسليم</button></div>';
  $('mask').style.display='flex';
}
function salDlvDo(id){
  var s=findRec('sal',id); if(!s){ closeM(); return; }
  var q=Number(str($('dlvQ')&&$('dlvQ').value).replace(/,/g,''))||0;
  var doz=Number(s.dozens)||0, dl=delivOf(s), rem=r2(doz-dl);
  if(!(q>0)){ toast('اكتب عدد الدزينات'); return; }
  if(q>rem+0.004){ toast('أكثر من الباقي ('+qty(rem)+')'); return; }
  closeM();
  var up=JSON.parse(JSON.stringify(s));
  up.deliv=r2(dl+q);
  undoPush({act:'update',key:'sal',id:up.id, rec:JSON.parse(JSON.stringify(s)),
            lab:'تسليم '+qty(q)+' دزينة — '+str(s.customer)});
  localUpd('sal',up); enqueue('sal','update',up);
  render();
  toast('سُجّل تسليم '+qty(q)+' دزينة ✓'+(r2(rem-q)>0.004?(' · باقي '+qty(r2(rem-q))):' · انتهت'));
}
function scrSal1(){
  var s=findRec('sal',DET.sal);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="detBack()">'+esc(detBackLab())+'</button>';
  if(!s) return back+'<div class="card"><div class="empty">لم أجد هذه البيعة — قد حُذفت</div></div>';
  var c=saleCalc(s), can=canEdit();

  var h=back
   + detBar([
       detBtn('pdf','إصدار فاتورة',"openInv('"+esc(s.id)+"')",''),
       can?detBtn('edit','تعديل',"openM('sal','"+esc(s.id)+"')"):'',
       can?detBtn('del','حذف',"del('sal','"+esc(s.id)+"')",'g'):''
     ])
   + '<div class="hero"><div class="lab">'+esc(str(s.customer)||'زبون')+'</div>'
   + '<div class="val">'+(c.dv==null?'—':('$'+money(c.dv)))+'</div>'
   + '<div class="sub">بيعة رقم '+esc(s.id)+' · '+esc(dmy(s.date))+'</div>'
   + '<div class="split">'
   + '<div><div class="k">المقبوض</div><div class="v">$'+money(c.got)+'</div></div>'
   + '<div><div class="k">الباقي</div><div class="v">'
   +   (c.lft==null?'—':('$'+money(c.lft)))+'</div></div>'
   + '</div></div>';

  var _LN=saleLines(s);
  if(_LN.length>1){
    h+= sec('الأنواع', _LN.length+' نوع', null, null, 'box')
      + '<div class="card"><div class="rows">'
      + _LN.map(function(l){
          var d=Number(l.doz)||0;
          var pr=(l.price==null?null:Number(l.price));
          var cs=(l.cost==null?null:Number(l.cost));
          return '<div class="r"><div class="chip">'+svg('box')+'</div>'
           + '<div class="m"><div class="t">'+esc(str(l.item))+'</div>'
           + '<div class="s">'+qty(d)+' دزينة'
           +   ((str(l.clr)||YCN[ycOfText(l.item)])?(' · '+(str(l.clr)||YCN[ycOfText(l.item)])):'')
           +   (Number(l.wg)?(' · '+qty(l.wg)+' غ'):'')
           +   (pr==null?'':(' · سعر '+usd4(pr)))
           +   (cs==null?'':(' · كلفة '+usd4(cs)))+'</div></div>'
           + '<div class="x"><div class="t n">'+(pr==null?'—':usd(r2(d*pr)))+'</div>'
           + '<div class="s n">'+(cs==null?'—':('ربح '+usd(r2(d*(pr||0)-d*cs))))+'</div></div></div>';
        }).join('')
      + '</div></div>';
  }
  h+= sec('البضاعة',null,null,null,'box')
   + '<div class="card pad">'
   + detRow('البيان / النوع', esc(str(s.item)||'—'))
   + detRow('دزينات متفق عليها', qty(c.doz))
   + detRow('دزينات مسلّمة', qty(c.dl))
   + detRow('باقي للتسليم', qty(c.rem), c.rem>0?'amb':'')
   + (s.wt!=null&&s.wt!==''
      ? detRow('وزن الدزينة', qty(s.wt)+' غ')
      : '')
   + ((can && c.rem>0.004)
      ? ('<button class="btn" style="width:100%;margin-top:10px" '
         + 'onclick="salDlv(\''+esc(s.id)+'\')">'+svg('truck')+' إضافة دفعة تسليم</button>')
      : '')
   + '</div>';

  h+= sec('المال',null,null,null,'wallet')
   + '<div class="card pad">'
   + detRow('سعر بيع الدزينة', s.price==null?'—':usdP(s.price))
   + detRow('كلفة الدزينة', numOf(s.cost)==null
        ? (c.est?('~'+usdP(c.dcU/(c.dl||1))+' تقديري'):'— غير مسجّلة')
        : usdP(numOf(s.cost)), numOf(s.cost)==null?'amb':'')
   + detRow('إجمالي المتفق عليه', c.agr==null?'—':usd(c.agr))
   + detRow('قيمة المسلّم', c.dv==null?'—':usd(c.dv))
   + detRow('كلفة المسلّم', c.dc!=null?usd(c.dc)
        :(c.est?('~'+usd(c.dcU)+' تقديري'):'—'), c.dc==null?'amb':'')
   + detRow(c.est?'الربح (تقديري)':'الربح',
        c.prfU==null?'—':usd(c.prfU),
        c.prfU==null?'':(c.prfU>=0?'pos':'neg'))
   + detRow('المقبوض', usd(c.got), 'pos')
   + detRow('الباقي', c.lft==null?'—':usd(c.lft), (c.lft>0)?'neg':'')
   + '</div>';

  /* الدفعات التي وصلت لهالبيعة — مربوطة أو موزّعة */
  var A=allocMap(), rows=[];
  (ST.payments||[]).forEach(function(p){
    if(!isOnAcct(p) && String(p.saleId)===String(s.id))
      rows.push({ p:p, v:Number(p.amount)||0, how:'مرتبطة بهذه البيعة' });
  });
  var got=Number(A[String(s.id)]||0);
  if(got>0.004){
    var cust=str(s.customer).trim(), pool=0;
    (ST.payments||[]).forEach(function(p){
      if(isOnAcct(p) && str(p.customer).trim()===cust) pool+=(Number(p.amount)||0); });
    (ST.payments||[]).forEach(function(p){
      if(!isOnAcct(p) || str(p.customer).trim()!==cust) return;
      var share=pool>0?((Number(p.amount)||0)/pool):0;
      var v=r2(got*share);
      if(v>0.004) rows.push({ p:p, v:v, how:'على الحساب — حصّتها من هذه الدفعة' });
    });
  }
  h+= sec('دفعاتها', rows.length+' دفعة',null,null,'cash');
  h+= rows.length
    ? ('<div class="card"><div class="rows">'+rows.map(function(x){
        return '<button class="r" type="button" data-open="pay1:'+esc(x.p.id)+'">'
          + '<div class="chip">'+svg('cash')+'</div>'
          + '<div class="m"><div class="t">'+esc(dmy(x.p.date))+'</div>'
          + '<div class="s">'+esc(x.how)+'</div></div>'
          + '<div class="a in">+'+usd(x.v)+'</div></button>'; }).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد دفعات على هذه البيعة</div></div>';

  if(str(s.note).trim())
    h+= sec('ملاحظات')+'<div class="card pad" style="font-size:13.5px;line-height:1.9">'
      + esc(str(s.note))+'</div>';
  return h;
}

/* ═════════════════ صفحة تفاصيل الدفعة ═════════════════ */

/* ══════════════════════════════════════════════════
   استيراد فواتير المبيعات من برنامج الطلبيات
   ══════════════════════════════════════════════════ */
var ORD_ROWS=[];

function openOrdImport(){
  if(!ST.ordSsId){ toast('أضف معرّف جدول الطلبيات في الإعدادات أولاً'); return; }
  busy(true);
  srv('ordPending',[], function(j){
      busy(false);
      var r=JSON.parse(j);
      ORD_ROWS=r.rows||[];
      renderOrdImportModal();
    }, function(e){ busy(false); fail(e); });
}

function renderOrdImportModal(){
  var rows=ORD_ROWS;
  if(!rows.length){
    $('modal').innerHTML='<h3>استيراد من الطلبيات</h3>'
      + '<div class="card"><div class="empty">لا توجد طلبيات جاهزة للاستيراد —<br>'
      + 'يجب أن تكون الطلبيات بحالة «مصدّرة» في البرنامج الآخر</div></div>'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
    $('mask').style.display='flex';
    return;
  }
  var items=rows.map(function(o,ix){
    var miss=0;
    var lns=o.lines.map(function(l){
      var c=(l.cost==null||!(Number(l.cost)>0))?null:Number(l.cost); if(c==null) miss++;
      return esc(l.item)+' '+esc(l.size)+(l.color?' / '+esc(l.color):'')+' \u00d7 '+qty(l.qty)+' دز'
        +(c==null?' · <b style="color:var(--amb)">كلفة تقديرية</b>':(' · كلفة '+usd4(c)));
    }).join('<br>');
    var disc=o.rejects>0?('<span style="color:var(--red)"> \u2212 '+usd(o.rejects)+' نخب</span>'):'';
    return '<div class="card" style="margin-bottom:10px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
      + '<div><b>'+esc(o.cust)+'</b> <span class="tag">#'+esc(o.no)+'</span></div>'
      + '<div style="font-size:12px;color:var(--mut)">'+esc(o.date)+'</div></div>'
      + '<div style="font-size:13px;color:var(--mut);margin-bottom:8px">'+lns+'</div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center">'
      + '<div><b>'+usd(o.total)+'</b>'+disc+' \u2192 صافي <b>'+usd(o.net)+'</b></div>'
      + '<button class="btn" style="padding:6px 14px;font-size:13px" '
      + 'onclick="doOrdImport('+ix+')">تثبيت بيعة</button>'
      + '</div></div>';
  }).join('');
  $('modal').innerHTML='<h3>استيراد من الطلبيات — '+rows.length+' طلبية</h3>'
    + '<div style="font-size:13px;color:var(--mut);margin-bottom:12px">'
    + 'كل طلبية تتحوّل إلى بيعة جديدة وتُثبَّت في البرنامج الآخر.</div>'
    + items
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}

function doOrdImport(ix){
  var ord=ORD_ROWS[ix];
  if(!ord){ toast('لم أجد الطلبية'); return; }
  if(!window.confirm('تثبيت طلبية «'+ord.cust+'» رقم #'+ord.no+'؟\n\nصافي: '+usd(ord.net)+'\n\nستُنشأ بيعة جديدة وتُثبَّت الطلبية.')) return;
  busy(true);
  srv('importOrd',[JSON.stringify(ord)], function(j){
      busy(false);
      var r=JSON.parse(j);
      ORD_ROWS.splice(ix,1);
      toast('أُنشئت بيعة رقم '+r.id+' \u2713');
      closeM();
      srv('getState',[], function(j2){ ST=JSON.parse(j2); render(); });
    }, function(e){ busy(false); fail(e); });
}

function saveOrdSs(){
  var v=str(($('cfgOrdSs')||{}).value).trim();
  if(!v){ toast('اكتب معرّف الجدول'); return; }
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'معرّف شيت الطلبيات',value:v}], function(){
      busy(false);
      ST.ordSsId=v;
      render();
      toast('حُفظ المعرّف \u2713');
    }, function(e){ busy(false); fail(e); });
}

function scrPay1(){
  var p=findRec('pay',DET.pay);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="detBack()">'+esc(detBackLab())+'</button>';
  if(!p) return back+'<div class="card"><div class="empty">لم أجد هذه الدفعة — قد حُذفت</div></div>';
  var can=canEdit(), cust=str(p.customer).trim();
  var sl=(!isOnAcct(p)) ? findRec('sal',p.saleId) : null;

  var me=null;
  ledger(null).forEach(function(r){ if(sameName(r.name,cust)) me=r; });

  var h=back
   + detBar([
       detBtn('pdf','إصدار وصل',"openRcpt('pay','"+esc(p.id)+"')",''),
       can?detBtn('edit','تعديل',"openM('pay','"+esc(p.id)+"')"):'',
       can?detBtn('del','حذف',"del('pay','"+esc(p.id)+"')",'g'):''
     ])
   + '<div class="hero"><div class="lab">'+esc(cust||'زبون')+'</div>'
   + '<div class="val">$'+money(p.amount)+'</div>'
   + '<div class="sub">'+esc(dmy(p.date))
   +   (str(p.method).trim()?(' · '+esc(str(p.method))):'')+'</div>'
   + (me?('<div class="split">'
       + '<div><div class="k">'+balLab(me.left)+'</div><div class="v">$'+money(Math.abs(me.left))+'</div></div>'
       + '<div><div class="k">قيمة المسلّم له</div><div class="v">$'+money(me.dlvV)+'</div></div>'
       + '</div>'):'')
   + '</div>';

  h+= sec('التفاصيل',null,null,null,'sheet')
   + '<div class="card pad">'
   + detRow('الزبون', esc(cust||'—'))
   + detRow('التاريخ', esc(dmy(p.date)))
   + detRow('المبلغ', usd(p.amount), 'pos')
   + (paySyp(p)?detRow('المقبوض بالليرة', esc(qty(p.samt)+' ل.س · سعر التعادل '+qty(p.rate))):'')
   + detRow('طريقة القبض', esc(str(p.method)||'—'))
   + detRow('نوعها', sl ? ('مربوطة ببيعة #'+esc(sl.id)) : 'على الحساب')
   + '</div>';

  if(sl){
    var cc=saleCalc(sl);
    h+= sec('البيعة المربوطة',null,null,null,'sal')
     + '<div class="card"><div class="rows">'
     + '<button class="r" type="button" data-open="sal1:'+esc(sl.id)+'">'
     +   '<div class="chip">'+svg(saleIcon(sl.item))+'</div>'
     +   '<div class="m"><div class="t">'+esc(saleLabel(sl))+'</div>'
     +   '<div class="s"><span class="tag">#'+esc(sl.id)+'</span>'
     +     qtyi(cc.dl)+' من '+qtyi(cc.doz)+' دزينة</div></div>'
     +   '<div class="x"><div class="a">'+(cc.dv==null?'—':usd(cc.dv))+'</div>'
     +   '<div class="s">'+(cc.lft==null?'—':(cc.lft>0?'باقي '+usdi(cc.lft):'مسدّدة'))
     +   '</div></div></button></div></div>';
  } else {
    var sp=acctSplit(p);
    h+= sec('وُزّعت هكذا', sp.lines.length+' بيعة',null,null,'chart')
     + '<div class="card pad" style="padding-bottom:6px">'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85">'
     +   'الدفعة محفوظة سطراً واحداً. ويكون التوزيع بالتناسب على البيعات التي عليها باقٍ، '
     +   'ويُعاد الحساب تلقائياً كلما تغيّر شيء.</div></div>';
    h+= sp.lines.length
      ? ('<div class="card"><div class="rows">'+sp.lines.map(function(x){
          return '<button class="r" type="button" data-open="sal1:'+esc(x.id)+'">'
            + '<div class="chip">'+svg('sal')+'</div>'
            + '<div class="m"><div class="t">'+esc(x.lab)+'</div>'
            + '<div class="s"><span class="tag">#'+esc(x.id)+'</span>حصّتها من هذه الدفعة</div></div>'
            + '<div class="a in">+'+usd(x.v)+'</div></button>'; }).join('')+'</div></div>')
      : '<div class="card"><div class="empty">لا توجد بيعات عليها باقٍ — رصيد زائد للزبون</div></div>';
    if(sp.extra>0.004)
      h+='<div class="fhint" style="padding:0 4px">'+usd(sp.extra)
        + ' منها زائدة عن كامل الباقي — تبقى رصيداً له.</div>';
  }

  if(str(p.note).trim())
    h+= sec('ملاحظات')+'<div class="card pad" style="font-size:13.5px;line-height:1.9">'
      + esc(str(p.note))+'</div>';
  return h;
}

/* ═════════════════ تفصيل أرقام الملخص ═════════════════ */
/* كل رقم بالملخص ينضغط، وبتطلع النافذة فيها كل عملية دخلت بالمجموع
   تاريخها ومبلغها — ومنها تفوت على السجل نفسه. */

function sumDrill(k){
  var R=periodRange(PERIOD), b=balances();
  var T={}, rows=[], note='', tot=null, unit='usd';

  function add(d,t,s,v,open){ rows.push({ d:d, t:t, s:s, v:v, open:open||'' }); }

  if(k==='cap'){
    T.t='الوارد لرأس المال';
    (ST.capital||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.from)||'دفعة',
          (str(x.partner).trim()?str(x.partner)+' · ':'')+(str(x.method)||''),
          Number(x.amount)||0); });
  }
  else if(k==='pay'){
    T.t='المقبوض من الزبائن';
    (ST.payments||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var sl=(!isOnAcct(x))?findRec('sal',x.saleId):null;
      add(x.date, str(x.customer)||'زبون',
          sl?('بيعة #'+sl.id):'على الحساب', Number(x.amount)||0, 'pay1:'+x.id); });
  }
  else if(k==='income'){
    T.t='إجمالي الوارد'; note='رأس المال + المقبوض من الزبائن';
    (ST.capital||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.from)||'دفعة', 'رأس المال', Number(x.amount)||0); });
    (ST.payments||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.customer)||'زبون', 'دفعة زبون', Number(x.amount)||0, 'pay1:'+x.id); });
  }
  else if(k==='exp'){
    T.t='المصاريف بالدولار';
    (ST.expenses||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف',
          (str(x.cat)||'بدون تصنيف')+(expKind(x)==='تأسيسي'?' · تأسيسي':''),
          Number(x.amount)||0); });
  }
  else if(k==='syp'){
    T.t='مصاريف الليرة'; note='المعادل بالدولار حسب سعر الصرف يوم المصروف'; unit='usd';
    (ST.syp||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var v=x.rate?((Number(x.amount)||0)/Number(x.rate)):0;
      add(x.date, str(x.desc)||'مصروف',
          qty(x.amount)+' ل.س · صرف '+qty(x.rate), v); });
  }
  else if(k==='allExp'){
    T.t='إجمالي المصاريف'; note='بالدولار + معادل مصاريف الليرة';
    (ST.expenses||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف', str(x.cat)||'بدون تصنيف', Number(x.amount)||0); });
    (ST.syp||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف', qty(x.amount)+' ل.س',
          x.rate?((Number(x.amount)||0)/Number(x.rate)):0); });
  }
  else if(k==='dlvV'||k==='dlvC'||k==='agrV'||k==='profit'){
    var f2=flows(R);
    T.t={dlvV:'قيمة البضاعة المسلّمة', dlvC:'كلفة البضاعة المسلّمة',
         agrV:'إجمالي المتفق عليه', profit:'الربح'}[k];
    if(k==='profit') note='قيمة المسلّم − كلفة المسلّم، لكل بيعة'
      + (f2.noCostN?(' · '+f2.noCostN+' بيعة بلا كلفة ربحها محسوب كامل'):'');
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x), v=null;
      if(k==='dlvV') v=c.dv; else if(k==='dlvC') v=c.dc;
      else if(k==='agrV') v=c.agr; else v=(c.prf!=null?c.prf:c.dv);
      if(v==null) return;
      var noc=(k==='profit'&&c.dc==null);
      add(x.date, (noc?'⚠ ':'')+(str(x.customer)||'زبون'),
          saleLabel(x)+' · '+qty(c.dl)+' دزينة'
          + (noc?' · بلا كلفة — ربحها محسوب كامل':''), v, 'sal1:'+x.id); });
  }
  else if(k==='salN'){
    T.t='بيعات الفترة'; unit='qty';
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x);
      add(x.date, str(x.customer)||'زبون',
          saleLabel(x)+' · '+(c.dv==null?'':usd(c.dv)), 1, 'sal1:'+x.id); });
  }
  else if(k==='custN'){
    T.t='الزبائن'; unit='qty';
    ledger(R).forEach(function(r){
      add('', str(r.name), 'باقي عليه '+usd(r.left), 1, 'cust:'+r.name); });
  }
  else if(k==='pkBal'){
    T.t='رصيدي عند ورشات الامبلاج'; unit='qty'; note='دزينات سلّمتها ولم تعد';
    packShops().forEach(function(g){
      if(!g.bal) return;
      add('', g.n, 'سلّمتُه '+qty(g.sent)+' · أُعيد إليّ '+qty(g.back), g.bal, 'pk:'+g.n); });
  }
  else if(k==='pkDue'||k==='pkPaid'||k==='pkRem'){
    T.t={pkDue:'مستحقّات ورشات الامبلاج', pkPaid:'ما دفعته للورشات',
         pkRem:'الباقي للورشات'}[k];
    note='من التأسيس، ليس بالفترة';
    if(k==='pkPaid'){
      packShops().forEach(function(g){
        pkPays(g.n).forEach(function(e){
          add(e.r.date, g.n, str(e.r.desc)||'دفعة'+(e.dsc?(' · خصم '+usd(e.dsc)):''),
              e.usd, 'rec:'+(e.sy?'syp':'exp')+':'+e.r.id); });
      });
    } else {
      packShops().forEach(function(g){
        var v=(k==='pkDue')?g.due:g.rem;
        if(!v) return;
        add('', g.n, (k==='pkRem')
              ? ('مستحقّ '+usd(g.due)+' · دفعت '+usd(g.paid))
              : (qty(g.back)+' دزينة استلمتها'), v, 'pk:'+g.n); });
    }
  }
  else if(k==='nofx'){
    var SF3=b.sf||{};
    T.t='مصاريف بالسوري بلا رصيد ليرة'; unit='qty';
    note='خُصمت من رصيد الدولار · اضغط على أي منها لتعديلها';
    (SF3.unc||[]).forEach(function(u){
      add(u.d, u.desc||'مصروف', 'خُصم '+usd(u.usd)+' من الدولار', u.syp, 'rec:syp:'+u.id); });
  }
  else if(k==='nocost'){
    T.t='بيعات بلا كلفة دزينة';
    note='لا تحمل كلفة، فربحها يُحتسب كامل والربح يظهر أعلى من الحقيقة';
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x);
      if(c.dv==null||c.dc!=null) return;
      add(x.date, str(x.customer)||'زبون',
          saleLabel(x)+' · '+qty(c.dl)+' دزينة · سعر '
          + (x.price==null?'—':usdP(x.price)), c.dv, 'sal1:'+x.id); });
  }
  else if(k==='cash'){
    var F=fxTotals();
    T.t='سيولة الدولار'; note='من التأسيس، ليس بالفترة';
    tot=b.usd;
    rows.push({ d:'', t:'الوارد لرأس المال', s:'كل الدفعات', v:r2((ST.capital||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    rows.push({ d:'', t:'المقبوض من الزبائن', s:'كل الدفعات', v:r2((ST.payments||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    rows.push({ d:'', t:'المصاريف بالدولار', s:'كلها', v:-r2((ST.expenses||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    if(F.usdOut) rows.push({ d:'', t:'صرّفته لليرة', s:F.n+' عملية تصريف', v:-F.usdOut });
    if(F.usdIn)  rows.push({ d:'', t:'صرّفته من ليرة لدولار', s:'', v:F.usdIn });
    if(b.sf && b.sf.fromUsd)
      rows.push({ d:'', t:'مصاريف ليرة ما كان لها رصيد',
                  s:b.sf.nUnc+' مصروف · '+qty(b.sf.uncSyp)+' ل.س', v:-b.sf.fromUsd });
    if(b.opay)
      rows.push({ d:'', t:'دفعات الأقساط', s:b.opayN+' دفعة من '+dmy(opayFrom()),
                  v:-b.opay });
    if(b.ptrx)
      rows.push({ d:'', t:'تسويات بين الشركاء', s:'من صندوق المعمل', v:-b.ptrx });
    /* ملاحظة: ذمم الموردين ليس خروج مال — هي التزام ما زال ما سُدّد */
    if(b.mpay && b.mpay.usd)
      rows.push({ d:'', t:'دفعات للموردين بالدولار',
                  s:'على فواتير الخيط', v:-b.mpay.usd });
    if(b.debt && b.debt.usdIn)
      rows.push({ d:'', t:'ديون استدنتها بالدولار', s:'زادت سيولتك', v:b.debt.usdIn });
    if(b.debt && b.debt.usdOut)
      rows.push({ d:'', t:'ديون سدّدتها بالدولار', s:'', v:-b.debt.usdOut });
  }
  else if(k==='mowe'){
    T.t='الباقي عليّ لموردين الخيط'; note='فواتير لم تُسدَّد كاملة بعد';
    var OB=yinvBatches(null).filter(function(x){ return x.left>0.005; });
    tot=r2(OB.reduce(function(a,x){ return a+x.left; },0));
    OB.forEach(function(x){
      rows.push({ d:x.o.date, t:str(x.o.merchant)||'مورّد',
                  s:'فاتورة '+usd(x.tot)+' · دفعت '+usd(x.paid), v:-x.left });
    });
    if(!rows.length) rows.push({ d:'', t:'لا يوجد ذمم مفتوحة', s:'كل الفواتير مسدّدة ✓', v:0 });
  }
  else if(k==='csyp'){
    var F2=fxTotals(), SF2=b.sf||{};
    T.t='رصيد الليرة';
    note='ما صرّفته ناقص ما غطّاه من مصاريف الليرة'; unit='qty';
    tot=b.syp;
    if(F2.sypIn)  rows.push({ d:'', t:'دخلت من التصريف', s:'دولار ← سوري', v:F2.sypIn });
    if(F2.sypOut) rows.push({ d:'', t:'خرجت بالتصريف', s:'سوري ← دولار', v:-F2.sypOut });
    if(SF2.covSyp) rows.push({ d:'', t:'غطّت مصاريف بالليرة', s:'خُصمت من هذا الرصيد',
                               v:-SF2.covSyp });
    if(SF2.uncSyp) rows.push({ d:'', t:'مصاريف ما كان لها رصيد',
                               s:'خُصمت من الدولار ('+usd(SF2.fromUsd)+') ليس من هنا', v:0 });
  }
  else if(k==='dues'){
    T.t='الباقي على الزبائن'; note='رصيد سابق + قيمة المسلّم − المقبوض، لكل زبون';
    ledger(null).forEach(function(r){
      if(Math.abs(r.left)<0.005) return;
      add('', r.name, 'مسلّم '+usd(r.dlvV)+' · مقبوض '+usd(r.paid), r.left, 'cust:'+r.name); });
  }
  else if(k==='remQ'||k==='undeliv'){
    T.t=(k==='remQ')?'باقي للتسليم (دزينات)':'قيمة الباقي للتسليم';
    unit=(k==='remQ')?'qty':'usd';
    (ST.sales||[]).forEach(function(x){
      var c=saleCalc(x);
      if(c.rem==null||c.rem<=0.004) return;
      var v=(k==='remQ')?c.rem:((c.agr==null||c.dv==null)?0:r2(c.agr-c.dv));
      if(!v) return;
      add(x.date, str(x.customer)||'زبون', saleLabel(x), v, 'sal1:'+x.id); });
  }
  else return null;

  rows.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  if(tot==null){ tot=0; rows.forEach(function(r){ tot+=r.v; }); tot=r2(tot); }
  return { title:T.t, note:note, rows:rows, tot:tot, unit:unit, who:k==='dues' };
}

function sumShow(k){
  var D=sumDrill(k); if(!D) return;
  var fmt=function(v){ return D.unit==='qty' ? qty(v) : usd(v); };
  /* الذمم: من عليه لمن بالكلام، لا بإشارة ناقص */
  var who=function(v){ return fmt(Math.abs(v))+'<div class="s">'+balLab(v)+'</div>'; };
  var sums=[['المجموع',D.tot]];
  if(D.who){
    var up=0, dn=0; D.rows.forEach(function(r){ if(r.v>0) up+=r.v; else dn-=r.v; });
    if(dn) sums=[['لنا على الزبائن',r2(up)],['للزبائن علينا',r2(dn)],['الصافي '+(D.tot<0?'علينا':'لنا'),Math.abs(D.tot)]];
  }
  $('modal').innerHTML='<h3>'+esc(D.title)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'
    +   esc(periodLab())+' · '+D.rows.length+' عملية'
    +   (D.note?(' — '+esc(D.note)):'')+'</div>'
    + '<div style="background:var(--card2);border:1px solid var(--line);border-radius:10px;'
    +   'padding:11px 12px;margin-bottom:12px;display:grid;gap:6px">'
    +   sums.map(function(x){ return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">'
    +   '<span style="font-size:13px;font-weight:750">'+x[0]+'</span>'
    +   '<span style="font-size:17px;font-weight:800;direction:ltr">'+fmt(x[1])+'</span></div>'; }).join('')
    + '</div>'
    + (D.rows.length
       ? ('<div style="max-height:52vh;overflow:auto;border:1px solid var(--line);'
          + 'border-radius:11px">'+D.rows.map(function(r){
            var tag=r.open?(' data-open="'+esc(r.open)+'"'):'';
            return '<'+(r.open?'button':'div')+' class="r" type="button"'+tag+'>'
              + '<div class="m"><div class="t">'+esc(r.t)+'</div>'
              + '<div class="s">'+(r.d?(esc(dmy(r.d))+(r.s?' · ':'')):'')+esc(r.s)+'</div></div>'
              + '<div class="a '+(D.who?balCls(r.v):(r.v<0?'out':''))+'">'+(D.who?who(r.v):fmt(r.v))+'</div>'
              + '</'+(r.open?'button':'div')+'>'; }).join('')+'</div>')
       : '<div class="empty">لا توجد عمليات في هذه الفترة</div>')
    + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}

/* نفس بطاقة الرقم فقط تنضغط */
function kpiT(k,l,v,cls,ic){
  return '<button class="kpi tap '+(cls||'')+'" type="button" onclick="sumShow(\'' +k+ '\')">'
    + '<div class="l">'+(ic?('<i class="ki">'+svg(ic,2)+'</i>'):'')+esc(l)+'</div>'
    + '<div class="v">'+v+'</div></button>';
}
