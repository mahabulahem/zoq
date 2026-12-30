/* ═════════════════ الإقفال الشهري ═════════════════ */
/* المشكلة التي تواجه كل معمل: الخيط الذي تشتريه بالشهر ليس هو الخيط
   الذي استهلكته. الذي بقي بالمستودع يُفقد للشهر القادم.

   فمنستعمل معادلة المعامل المعروفة:
     الخيط المستهلك = مخزون أول الشهر + مشتريات الشهر − مخزون آخر الشهر

   يعني كل شهر يتحمّل خيطه هو فقط. واللي بقي يُحتسب على الشهر القادم.
   المصاريف التأسيسية (مكنات، تجهيزات) لا تدخل — هي مصروف تأسيس. */

var MCL = { m:'', end:null, gEnd:null, openBal:null, yOpen:null, gOpen:null, note:'' };

function ymNow(){ var d=new Date(); return d.getFullYear()+'-'+z2(d.getMonth()+1); }
function ymPrev(m){
  var p=str(m).split('-'), y=Number(p[0]), mm=Number(p[1])-1;
  if(mm<1){ mm=12; y--; }
  return y+'-'+z2(mm);
}
function ymNext(m){
  var p=str(m).split('-'), y=Number(p[0]), mm=Number(p[1])+1;
  if(mm>12){ mm=1; y++; }
  return y+'-'+z2(mm);
}
function ymLab(m){
  var p=str(m).split('-');
  var MN=['','كانون الثاني','شباط','آذار','نيسان','أيار','حزيران',
          'تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
  return (MN[Number(p[1])]||p[1])+' '+p[0];
}
function inYM(d,m){ return str(d).slice(0,7)===m; }

/* الشهور الذي فيها أي حركة */
function mclMonths(){
  var seen={};
  ['sales','expenses','syp','yarnInv','payments','capital'].forEach(function(L){
    (ST[L]||[]).forEach(function(x){ var k=str(x.date).slice(0,7); if(k) seen[k]=1; });
  });
  (ST.closes||[]).forEach(function(c){ var k=str(c.month).trim(); if(k) seen[k]=1; });
  var out=[]; for(var k in seen) out.push(k);
  return out.sort().reverse();
}
function mclRec(m){
  var L=ST.closes||[];
  for(var i=0;i<L.length;i++) if(str(L[i].month).trim()===m) return L[i];
  return null;
}
/* تصنيفات المصاريف الذي منعتبرها شراء خيط */
function yarnCats(){
  return str(ST.yarnCats||'خيوط').split(',').map(function(x){ return x.trim(); }).filter(String);
}
function isYarnExp(x){
  var c=str(x.cat).trim(), L=yarnCats();
  for(var i=0;i<L.length;i++) if(c===L[i]) return true;
  return false;
}

/* ═══════════════════════════════════════════════════════════════
   حساب ربح الشهر — بنظام الجرد الدوري، مثل أي برنامج محاسبة:

     المبيعات
   − كلفة البضاعة المباعة  =  مجمل الربح
   − المصاريف الإدارية      =  صافي ربح الشهر

   وكلفة البضاعة المباعة =
     بضاعة جاهزة أول الشهر + كلفة الإنتاج − بضاعة جاهزة آخر الشهر
   وكلفة الإنتاج = خيط مستهلك + أجور + امبلاج + مصاريف تشغيل
   والخيط المستهلك = مخزون أول + مشتريات − مخزون آخر

   المهم: إذا ما جردت بإيدك، البرنامج يقدّر الجرد من المستودع
   والإنتاج، فالربح يظهر دايماً ولا يوقف الشهر بلا نتيجة.
   ═══════════════════════════════════════════════════════════════ */

/* أساس الحساب: محاسبي (البضاعة المسلّمة) أو نقدي (المقبوض فعلياً) */
var MBASE='acc';
try{ var _mb=localStorage.getItem('daftarMBase'); if(_mb) MBASE=_mb; }catch(e){}
function setMBase(v){
  MBASE=v;
  try{ localStorage.setItem('daftarMBase',v); }catch(e){}
  render();
}

/* ═══ أساس كلفة البضاعة المباعة ═══
   'sale' = من كلفة الدزينة التي تكتبها بكل بيعة — يطابق هامشك الحقيقي،
            وبينفع عندما لا تجرد المستودع كل شهر.
   'inv'  = من الجرد (مخزون أول + مشتريات − مخزون آخر) — أدقّ فقط يحتاج جرد فعلي. */
var MCOGS='sale';
try{ var _mc=localStorage.getItem('daftarMCogs'); if(_mc) MCOGS=_mc; }catch(e){}
function setMCogs(v){
  MCOGS=v;
  try{ localStorage.setItem('daftarMCogs',v); }catch(e){}
  render();
}

/* أول شهر فيه بيانات — هو الشهر التأسيسي */
function mclFirst(){
  var ms=mclMonths();          /* مرتّبة من الأحدث للأقدم */
  return ms.length ? ms[ms.length-1] : ymNow();
}
function isFirstM(m){ return m===mclFirst(); }
/* آخر يوم بالشهر */
function ymEnd(m){
  var y=Number(str(m).slice(0,4)), mo=Number(str(m).slice(5,7));
  return ymd(new Date(y, mo, 0));
}

function mclCalc(m, skipBal){
  var o={ m:m, first:isFirstM(m),
          sales:0, salesN:0, got:0, gotN:0, disc:0, deliv:0, delivN:0,
          yarnBuy:0, yarnInvN:0, yarnExpN:0,
          openYarn:null, endYarn:null, endYarnAuto:0, used:null,
          openGoods:null, endGoods:null, endGoodsAuto:0, endGoodsQty:0,
          labor:0, packC:0, oper:0, admin:0, adminN:0,
          prodCost:null, cogs:null, gross:null, profit:null,
          founding:0, foundingN:0, unclassified:0, runExp:0, runExpN:0, sypExp:0,
          draw:0, drawBy:{}, payout:0,
          openBal:null, endBal:null, prevClosed:false };

  /* ═ ١ · المبيعات والمقبوض ═ */
  (ST.sales||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.delivN++;
    var c=saleCalc(x);
    if(c.dv!=null) o.deliv+=c.dv;
  });
  o.deliv=r2(o.deliv); o.salesN=o.delivN;
  (ST.payments||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.gotN++; o.got+=Number(x.amount)||0; o.disc+=Number(x.disc)||0;
  });
  o.got=r2(o.got); o.disc=r2(o.disc);
  /* الأساس المختار: محاسبي (المسلّم) أو نقدي (المقبوض) */
  o.sales = (MBASE==='cash') ? o.got : o.deliv;

  /* ═ ٢ · المصاريف مصنّفة حسب بنود التقرير ═ */
  (ST.yarnInv||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    /* الفواتير القديمة سُجّل معها مصروف «خيوط» — نحسبها من المصروف
       ليس من الفاتورة حتى لا تنعدّ مرتين */
    if(!invNew(x)) return;
    o.yarnInvN++; o.yarnBuy+=Number(x.total)||0;
  });
  (ST.expenses||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    var a=Number(x.amount)||0;
    if(expKind(x)==='تأسيسي'){ o.founding+=a; o.foundingN++; return; }
    if(payoutOf(x)){ o.payout+=a; return; }
    var _dw=drawOf(x);
    if(_dw){ o.draw+=a; o.drawBy[_dw]=r2((o.drawBy[_dw]||0)+a); return; }
    if(expNew(x)) o.unclassified++;
    var g = isYarnExp(x) ? 'yarn' : mrGroup(x.cat);
    if(g==='yarn'){ o.yarnBuy+=a; o.yarnExpN++; }
    else if(g==='labor') o.labor+=a;
    else if(g==='pack')  o.packC+=a;
    else if(g==='util'||g==='maint') o.oper+=a;
    else { o.admin+=a; o.adminN++; }
    o.runExp+=a; o.runExpN++;
  });
  (ST.syp||[]).forEach(function(x){
    if(!inYM(x.date,m)||!x.rate) return;
    if(expKind(x)==='تأسيسي'){ o.founding+=(Number(x.amount)||0)/Number(x.rate); return; }
    var _dw2=drawOf(x), _v2=(Number(x.amount)||0)/Number(x.rate);
    if(payoutOf(x)){ o.payout+=_v2; return; }
    if(_dw2){ o.draw+=_v2; o.drawBy[_dw2]=r2((o.drawBy[_dw2]||0)+_v2); return; }
    var v=_v2;
    o.sypExp+=v;
    var g=str(x.cat)?mrGroup(x.cat):mrGroup(x.desc);
    if(g==='yarn') o.yarnBuy+=v;
    else if(g==='labor') o.labor+=v;
    else if(g==='pack')  o.packC+=v;
    else if(g==='util'||g==='maint') o.oper+=v;
    else o.admin+=v;
  });
  /* أجرة الامبلاج المستحقة عن الدزينات المستلمة بالشهر */
  (ST.packing||[]).forEach(function(x){
    if(!inYM(x.date,m)||!pkOut(x)) return;
    var pr=pkPrice(x); if(pr>0) o.packC+=(Number(x.dozens)||0)*pr;
  });
  ['yarnBuy','labor','packC','oper','admin','founding','runExp','sypExp','draw','payout']
    .forEach(function(k){ o[k]=r2(o[k]); });

  /* ═ ٣ · الجرد: أول الشهر من إقفال الشهر السابق، وآخره يدوي أو مقدّر ═ */
  var cur=mclRec(m), prev=mclRec(ymPrev(m));

  if(o.first){
    /* الشهر التأسيسي: المخزون الافتتاحي الذي كتبه، وإلا صفر */
    o.openYarn  = (cur && cur.yarnOpen!=null && cur.yarnOpen!=='')  ? r2(Number(cur.yarnOpen)) : 0;
    o.openGoods = (cur && cur.goodsOpen!=null && cur.goodsOpen!=='')? r2(Number(cur.goodsOpen)): 0;
  } else {
    if(prev && prev.yarnEnd!=null && prev.yarnEnd!==''){
      o.openYarn=r2(Number(prev.yarnEnd)||0); o.prevClosed=true;
    } else {
      o.openYarn=mclEstYarn(); o.openYarnAuto=1;
    }
    if(prev && prev.goodsEnd!=null && prev.goodsEnd!==''){
      o.openGoods=r2(Number(prev.goodsEnd)||0);
    } else {
      /* بضاعة أول الشهر = بضاعة آخر الشهر الذي قبله، محسوبة بنفس الطريقة */
      var pc=null;
      try{ pc=mclCalc(ymPrev(m),1); }catch(e){}
      o.openGoods = pc ? pc.endGoods : 0;
      o.openGoodsAuto=1;
    }
  }

  if(cur && cur.yarnEnd!=null && cur.yarnEnd!==''){ o.endYarn=r2(Number(cur.yarnEnd)||0); }
  else { o.endYarn=mclEstYarn(); o.endYarnAuto=1; }

  /* ═ ٤ · الكلف ═ */
  o.used     = r2(o.openYarn + o.yarnBuy - o.endYarn);
  o.prodCost = r2(o.used + o.labor + o.packC + o.oper);

  /* البضاعة الجاهزة تتقيّم بالكلفة الفعلية للشهر ليس بكلفة مكتوبة بالإيد:
     كلفة الدزينة = (بضاعة أول الشهر + كلفة الإنتاج) ÷ (دزينات أول الشهر + المنتَج).
     هكذا كلفة المباع تظهر صح وما تتناقض مع مصاريفك الفعلية. */
  var qEnd=goodsAt(ymEnd(m)).qty;
  var qOpen=o.first ? 0 : goodsAt(ymEnd(ymPrev(m))).qty;
  var made=0;
  (ST.production||[]).forEach(function(x){
    if(inYM(x.date,m) && str(x.dir).indexOf('إخراج')<0) made+=Number(x.dozens)||0; });
  made=r2(made);
  o.madeQty=made; o.openGoodsQty=r2(qOpen); o.endGoodsQty=r2(qEnd);
  var avail=r2(qOpen+made);
  o.unitCost = avail>0 ? r4((o.openGoods+o.prodCost)/avail) : 0;

  if(cur && cur.goodsEnd!=null && cur.goodsEnd!==''){ o.endGoods=r2(Number(cur.goodsEnd)||0); }
  else if(avail>0){ o.endGoods=r2(Math.max(qEnd,0)*o.unitCost); o.endGoodsAuto=1; }
  else { o.endGoods=0; o.endGoodsAuto=1; }

  o.cogsInv  = r2(o.openGoods + o.prodCost - o.endGoods);

  /* كلفة البيعات المسجّلة — مجموع (دزينات مسلّمة × كلفة الدزينة) */
  o.saleCost=0; o.noCostN=0; o.estN=0; o.bareV=0;
  (ST.sales||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    var c=saleCalc(x);
    if(c.dcU!=null){ o.saleCost+=c.dcU; if(c.est) o.estN++; }
    else if(c.dv!=null){ o.noCostN++; o.bareV+=c.dv; }
  });
  o.saleCost=r2(o.saleCost); o.bareV=r2(o.bareV);
  /* بالأساس النقدي منعدّل الكلفة بنسبة المقبوض من المسلّم */
  if(MBASE==='cash' && o.deliv>0) o.cogsSale=r2(o.saleCost*(o.got/o.deliv));
  else o.cogsSale=o.saleCost;

  o.cogs  = (MCOGS==='inv') ? o.cogsInv : o.cogsSale;
  /* بأساس «الكلفة من مبيعاتك»: البيعة التي ما لها ولا أساس كلفة منشيل قيمتها
     من المبيعات أيضاً — بلا هكذا تظهر ربح كامل وبتكسر الهامش.
     بأساس الجرد ما منشيل شيء، لأنه كلفة الجرد تغطّي كل المباع أصلاً. */
  o.salesU = (MCOGS==='inv') ? o.sales : r2(o.sales - o.bareV);
  o.gross = r2(o.salesU - o.cogs);
  o.margin = o.salesU>0 ? Math.round(o.gross/o.salesU*100) : null;
  /* بأساس كلفة البيعات، مصاريف الإنتاج مطروحة أصلاً جوّا الكلفة —
     فما منطرحها آخر، منطرح الإدارية فقط. */
  o.profit   = r2(o.gross - o.admin - (MBASE==='cash' ? o.disc : 0));
  /* الفرق بين مصاريفك الفعلية وكلفة البيعات — مخزون زايد أو كلف ما انحسبت */
  o.gap = r2(o.prodCost - o.cogsSale);
  /* بالأساس المحاسبي الخصم مطروح أصلاً من قيمة البيعة */

  /* ═ ٥ · رصيد المدة ═ */
  if(!skipBal){
    o.openBal=mclOpenBal(m);
    if(o.openBal!=null) o.endBal=r2(o.openBal+o.profit);
  }

  /* ═ ٦ · التدفّق النقدي — منفصل عن الربح ═ */
  o.cashIn  = o.got;
  o.cashOut = r2(o.runExp + o.sypExp + o.founding + o.draw + o.payout);
  o.cashNet = r2(o.cashIn - o.cashOut);
  return o;
}

/* قيمة الخيط الموجود بالمستودع — تقدير بسيط بلا دوران */
function mclEstYarn(){
  var yarn=0;
  (ST.materials||[]).forEach(function(mm){
    var st=matStock(mm.id);
    yarn += (Number(st.now)||0) * (Number(mm.price)||0);
  });
  return r2(yarn);
}
/* تقدير الجرد آخر شهر معيّن — للعرض بشاشة الإقفال */
function mclEstEnd(m){
  var g=goodsAt(ymEnd(m));
  var c=null;
  try{ c=mclCalc(m,1); }catch(e){}
  return { yarn:mclEstYarn(), goods:(c?c.endGoods:g.val), qty:g.qty,
           unit:(c?c.unitCost:g.avg) };
}

/* رصيد أول الشهر: إذا الشهر نفسه مكتوب فيه رصيد بداية مدة نعتمده،
   وإلا نرجع لورا شهر شهر: رصيد الشهر السابق + ربحه.
   منوقف عند أول شهر مكتوب فيه رصيد — هذا رصيد التأسيس. */
function mclOpenBal(m,depth){
  depth=depth||0;
  if(depth>60) return 0;
  var r=mclRec(m);
  /* رصيد بداية المدة ينكتب بالشهر التأسيسي فقط */
  if(r && r.openBal!=null && str(r.openBal)!=='') return r2(Number(r.openBal)||0);
  if(isFirstM(m)) return 0;
  var pm=ymPrev(m);
  var po=mclOpenBal(pm,depth+1);
  return r2(po + mclProfitOnly(pm));
}
/* ربح شهر بلا سلسلة الأرصدة — حتى لا ندور بحلقة.
   نستعمل نفس المحرك فقط بلا حساب الرصيد. */
function mclProfitOnly(m){
  var r=null;
  try{ r=mclCalc(m,1).profit; }catch(e){ r=null; }   /* بلا حساب الرصيد — لا يوجد دوران */
  return (r==null)?0:r;
}

/* اقتراح لقيمة مخزون الخيط — من المواد الخام المسجّلة بالمستودع */
function mclSuggest(){
  var t=0;
  (ST.materials||[]).forEach(function(mm){
    var c=str(mm.cat).trim();
    var isY=false; yarnCats().forEach(function(y){ if(c===y) isY=true; });
    if(isY || /خيط|خيوط|غزل/.test(str(mm.name))) t+=matStock(mm.id).val;
  });
  return r2(t);
}

function mclOpen(m){
  MCL.m=m;
  var r=mclRec(m);
  MCL.end  = (r && r.yarnEnd!=null && r.yarnEnd!=='')  ? Number(r.yarnEnd)  : null;
  MCL.gEnd = (r && r.goodsEnd!=null && r.goodsEnd!=='')? Number(r.goodsEnd) : null;
  MCL.openBal = (r && r.openBal!=null && r.openBal!=='') ? Number(r.openBal) : null;
  MCL.yOpen = (r && r.yarnOpen!=null && r.yarnOpen!=='') ? Number(r.yarnOpen) : null;
  MCL.gOpen = (r && r.goodsOpen!=null && r.goodsOpen!=='') ? Number(r.goodsOpen) : null;
  MCL.note = r ? str(r.note) : '';
  VIEW='mcl'; render(); window.scrollTo(0,0);
}

function mclLine(lab, val, cls, note){
  return '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="min-width:0"><div style="font-size:13.5px">'+lab+'</div>'
    + (note?('<div style="font-size:11.5px;color:var(--mut);margin-top:2px">'+note+'</div>'):'')
    + '</div>'
    + '<div class="'+(cls||'')+'" style="font-variant-numeric:tabular-nums;direction:ltr;'
    + 'white-space:nowrap;font-weight:700;font-size:14px">'+val+'</div></div>';
}

function scrMcl(){
  var months=mclMonths();
  if(!MCL.m) MCL.m = months.length?months[0]:ymNow();
  var m=MCL.m, o=mclCalc(m), first=o.first;

  var h=backBar();

  /* اختيار الشهر */
  h+='<div class="card pad" style="display:flex;align-items:center;gap:8px">'
   + '<button class="bkb" onclick="mclGo(-1)">‹ السابق</button>'
   + '<select style="flex:1;text-align:center" onchange="mclPick(this.value)">'
   +   months.map(function(k){
         return '<option value="'+esc(k)+'"'+(k===m?' selected':'')+'>'+esc(ymLab(k))
           + (isFirstM(k)?' — التأسيس':'')+'</option>';
       }).join('')
   + '</select>'
   + '<button class="bkb" onclick="mclGo(1)">التالي ›</button>'
   + '</div>';

  /* أساس الحساب */
  h+='<div class="seg sm">'
   + '<button class="'+(MBASE==='acc'?'on':'')+'" onclick="setMBase(\'acc\')">'
   +   'محاسبي — البضاعة المسلّمة</button>'
   + '<button class="'+(MBASE==='cash'?'on':'')+'" onclick="setMBase(\'cash\')">'
   +   'نقدي — المقبوض فعلياً</button>'
   + '</div>'
   + '<div class="seg sm">'
   + '<button class="'+(MCOGS==='sale'?'on':'')+'" onclick="setMCogs(\'sale\')">'
   +   'الكلفة من مبيعاتك</button>'
   + '<button class="'+(MCOGS==='inv'?'on':'')+'" onclick="setMCogs(\'inv\')">'
   +   'الكلفة من الجرد</button>'
   + '</div>';

  /* تنبيه الفرق — أهم سطر بالصفحة عندما الهامش يطلع غريب */
  if(Math.abs(o.gap)>1 || o.noCostN){
    var big=(o.gap>1);
    h+='<button class="card pad" onclick="go(\'mcl\')" style="display:block;width:100%;'
     + 'text-align:right;border:1px solid var(--amb);margin-bottom:12px;cursor:default">'
     + '<div style="font-weight:800;font-size:14px;margin-bottom:5px">'
     +   (big?'مصاريفك أكثر من كلفة ما بعته':'كلفة مبيعاتك أكثر من مصاريفك')+'</div>'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9">'
     +   'مصاريف الإنتاج في هذا الشهر <b>'+usd(o.prodCost)+'</b> · '
     +   'وكلفة ما بعته <b>'+usd(o.cogsSale)+'</b> · الفرق <b>'+usd(Math.abs(o.gap))+'</b>.<br>'
     +   (big
        ? ('غالباً اشتريت خيطاً أو مواد ما تزال في المستودع ولم تُستهلك. '
           + 'إذا اخترت «الكلفة من الجرد» دون أن تجري جرداً، يحسب البرنامج كل ما اشتريته '
           + 'مستهلكاً — فيظهر الهامش أقل من الحقيقة.')
        : 'قد تكون هناك مصاريف لم تُسجَّل بعد، أو أن كلفة الدزينة المسجّلة أعلى من الواقع.')
     +   (o.estN?('<br><b>'+o.estN+' بيعة</b> كلفتها مقدّرة بمتوسط كلفة مبيعاتك.'):'')
     +   (o.noCostN?('<br><b>'+o.noCostN+' بيعة</b> ليس لها أي أساس كلفة — '
          + 'أزلتها من المبيعات ومن الكلفة معاً (قيمتها '+usd(o.bareV)+') '
          + 'بدلاً من احتساب ربحها كاملاً.'):'')
     + '</div></button>';
  }

  if(o.unclassified) h+='<button class="card pad" onclick="go(\'expk\')" style="display:block;'
    + 'width:100%;text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
    + '<div style="font-weight:750;font-size:14px">'+o.unclassified+' مصروف في هذا الشهر غير مصنَّف</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8;margin-top:3px">'
    + 'نحسبها جارية حتى تصنّفها · اضغط هنا</div></button>';

  /* النتيجة */
  h+='<div class="hero"><div class="lab">صافي ربح '+esc(ymLab(m))+'</div>'
   + '<div class="val">$'+money(o.profit)+'</div>'
   + '<div class="sub">'+(MBASE==='cash'?'على أساس المقبوض':'على أساس البضاعة المسلّمة')+'</div>'
   + '<div class="split">'
   + '<div><div class="k">المبيعات</div><div class="v">$'+money(o.salesU)+'</div></div>'
   + '<div><div class="k">كلفة المباع</div><div class="v">$'+money(o.cogs)+'</div></div>'
   + '<div><div class="k">مجمل الربح</div><div class="v">$'+money(o.gross)+'</div></div>'
   + '</div></div>';

  var mg = o.margin;
  var nm = o.salesU>0 ? Math.round(o.profit/o.salesU*100) : null;
  var sm = (o.deliv-o.bareV)>0
           ? Math.round(((o.deliv-o.bareV)-o.saleCost)/(o.deliv-o.bareV)*100) : null;
  h+='<div class="grid">'
   + kpi('هامش مجمل الربح', mg==null?'—':(mg+'٪'), mg!=null&&mg>=20?'pos':'',null,'chart')
   + kpi('هامش الصافي', nm==null?'—':(nm+'٪'), (nm!=null&&nm>=0)?'pos':'neg',null,'chart')
   + kpi('هامش مبيعاتك', sm==null?'—':(sm+'٪'), (sm!=null&&sm>=20)?'pos':'',
       'من كلفة الدزينة التي تكتبها','sal')
   + kpi('بيعات بلا كلفة', o.noCostN, o.noCostN?'neg':'pos',
       o.noCostN?'مُزالة من الحساب':null,'pri')
   + kpi('كلفتها تقديرية', o.estN, o.estN?'amb':'pos',
       o.estN?'بمتوسط كلفة مبيعاتك':null,'pri')
   + '</div>';

  /* ═══ قائمة الدخل ═══ */
  h+= sec('قائمة الدخل','من أين جاء الرقم',null,null,'sheet')
   + '<div class="card pad">'

   + '<div class="mclg">المبيعات</div>'
   + mclLine(MBASE==='cash'?'المقبوض من الزبائن':'قيمة البضاعة المسلّمة',
       '$'+money(o.sales), 'pos',
       MBASE==='cash'?(o.gotN+' دفعة'):(o.delivN+' بيعة'))
   + (MBASE==='cash'&&o.disc?mclLine('خصومات ممنوحة','$'+money(o.disc),'neg'):'')

   + '<div class="mclg">كلفة البضاعة المباعة</div>'
   + (MCOGS==='sale'
      ? (mclLine('كلفة الدزينات المسلّمة', '$'+money(o.cogsSale), 'neg',
            'من كلفة الدزينة التي كتبتها بكل بيعة')
       + mclLine('للمقارنة: من الجرد', '$'+money(o.cogsInv), '',
            'مصاريف الإنتاج معدّلة بالمخزون'))
      : (mclLine('بضاعة جاهزة أول الشهر', '$'+money(o.openGoods), '',
            first?'مخزون التأسيس':(o.openGoodsAuto?'مقدّر من الإنتاج':'من إقفال '+ymLab(ymPrev(m))))
       + mclLine('+ كلفة الإنتاج بالشهر', '$'+money(o.prodCost), 'neg', 'التفصيل تحت')
       + mclLine('− بضاعة جاهزة آخر الشهر', '$'+money(o.endGoods), '',
            o.endGoodsAuto?('مقدّرة · '+qty(o.endGoodsQty)+' دزينة'):'جردتها يدوياً')
       + mclLine('للمقارنة: من مبيعاتك', '$'+money(o.cogsSale), '',
            'كلفة الدزينة التي كتبتها')))
   + '<div class="mcls">'
   + mclLine('<b>= كلفة البضاعة المباعة</b>', '$'+money(o.cogs), 'neg')
   + mclLine('<b>= مجمل الربح</b>', '$'+money(o.gross), o.gross>=0?'pos':'neg')
   + '</div>'

   + '<div class="mclg">المصاريف الإدارية والأخرى</div>'
   + mclLine('مصاريف إدارية وغيرها', '$'+money(o.admin), 'neg', o.adminN+' مصروف')
   + (MCOGS==='sale'
      ? '<div class="fhint" style="margin-top:6px">مصاريف الخيط والأجور والامبلاج '
        + 'مطروحة أصلاً ضمن كلفة الدزينة، فلا نطرحها مرتين.</div>' : '')

   + '<div class="mclt">'
   + mclLine('<b>صافي ربح الشهر</b>', '$'+money(o.profit), o.profit>=0?'pos':'neg')
   + '</div>'
   + (o.founding?('<div class="fhint" style="margin-top:8px">مصاريف تأسيسية في هذا الشهر: $'
       +money(o.founding)+' — لا تدخل بالربح (المادة ٧/٥ بالعقد)</div>'):'')
   + '</div>';

  /* ═══ كلفة الإنتاج ═══ */
  h+= sec('كلفة الإنتاج بالتفصيل',null,null,null,'cost')
   + '<div class="card pad">'
   + '<div class="mclg">الخيط المستهلك</div>'
   + mclLine('مخزون الخيط أول الشهر', '$'+money(o.openYarn), '',
       first?'مخزون التأسيس':(o.openYarnAuto?'مقدّر من المستودع':'من إقفال '+ymLab(ymPrev(m))))
   + mclLine('+ اشتريت بالشهر', '$'+money(o.yarnBuy), 'neg',
       o.yarnInvN+' فاتورة · '+o.yarnExpN+' مصروف خيط')
   + mclLine('− مخزون الخيط آخر الشهر', '$'+money(o.endYarn), '',
       o.endYarnAuto?'مقدّر من المستودع':'جردته يدوياً')
   + mclLine('<b>= خيط مستهلك</b>', '$'+money(o.used), 'neg')
   + '<div class="mclg">وباقي كلف الإنتاج</div>'
   + mclLine('أجور العمّال', '$'+money(o.labor), 'neg')
   + mclLine('أجور الامبلاج', '$'+money(o.packC), 'neg')
   + mclLine('كهرباء ومحروقات وصيانة', '$'+money(o.oper), 'neg')
   + '<div class="mclt">'
   + mclLine('<b>كلفة الإنتاج</b>', '$'+money(o.prodCost), 'neg')
   + '</div></div>';

  /* ═══ رصيد المدة ═══ */
  h+= sec('رصيد المدة',null,null,null,'cash')
   + '<div class="card pad">'
   + mclLine('رصيد أول '+ymLab(m), '$'+money(o.openBal), '',
       first?'رصيد التأسيس — تكتبه تحت':'من رصيد آخر '+ymLab(ymPrev(m)))
   + mclLine((o.profit>=0?'+ ربح الشهر':'− خسارة الشهر'),
       '$'+money(Math.abs(o.profit)), o.profit>=0?'pos':'neg')
   + '<div class="mclt">'
   + mclLine('<b>رصيد آخر '+ymLab(m)+'</b>', '$'+money(o.endBal),
       o.endBal>=0?'pos':'neg', 'يصبح رصيد أول الشهر القادم')
   + '</div></div>';

  /* ═══ التدفّق النقدي ═══ */
  h+= sec('الحركة النقدية','غير الربح — هذا ما دخل وخرج فعلاً',null,null,'wallet')
   + '<div class="card pad">'
   + mclLine('قبضت من الزبائن', '$'+money(o.cashIn), 'pos', o.gotN+' دفعة')
   + mclLine('دفعت (كل المصاريف)', '$'+money(o.cashOut), 'neg',
       o.founding?('منها $'+money(o.founding)+' تأسيسية'):null)
   + '<div class="mclt">'
   + mclLine('<b>صافي النقد</b>', '$'+money(o.cashNet), o.cashNet>=0?'pos':'neg')
   + '</div></div>';

  /* ═══ التقرير ═══ */
  h+= sec('التقرير الشهري','ملحق (٣) بعقد الشراكة',null,null,'pdf')
   + '<div class="card pad"><button class="btn" style="display:flex;align-items:center;'
   + 'justify-content:center;gap:8px" onclick="openMrep(\'' + esc(m) + '\')">'
   + svg('pdf',2.1)+'<span>اعرض تقرير '+esc(ymLab(m))+' واطبعه PDF</span></button>'
   + '<div class="fhint">بنفس بنود النموذج المرفق بالعقد، جاهز للشركاء.</div></div>';

  /* ═══ الجرد والإقفال ═══ */
  var est=mclEstEnd(m);
  h+= sec('جرد آخر الشهر','اكتبه يدوياً لتصبح الأرقام دقيقة',null,null,'save')
   + '<div class="card pad">'
   + '<div class="fhint" style="margin:0 0 12px">البرنامج  يقدّر الجرد تلقائياً من المستودع '
   + 'والإنتاج، فيظهر الربح دائماً. لكن الجرد الفعلي أدق — اكتبه عندما تعدّه.</div>'

   + '<div class="fld"><label>مخزون الخيط آخر '+esc(ymLab(m))+' ($)</label>'
   +   '<input id="mclEnd" type="text" inputmode="decimal" autocomplete="off" value="'
   +   esc(MCL.end==null?'':MCL.end)+'" placeholder="مقدّر: '+money(est.yarn)+'" '
   +   'oninput="prev(this)"><div class="prev"></div>'
   +   (est.yarn>0?('<div class="chps"><button type="button" class="chp" '
       + 'onclick="mclUseSug(\'mclEnd\','+est.yarn+')">اعتمد التقدير: $'+money(est.yarn)
       + '</button></div>'):'')
   +   '</div>'

   + '<div class="fld"><label>بضاعة جاهزة آخر '+esc(ymLab(m))+' ($)</label>'
   +   '<input id="mclGEnd" type="text" inputmode="decimal" autocomplete="off" value="'
   +   esc(MCL.gEnd==null?'':MCL.gEnd)+'" placeholder="مقدّر: '+money(est.goods)+'" '
   +   'oninput="prev(this)"><div class="prev"></div>'
   +   '<div class="chps"><button type="button" class="chp" '
   +     'onclick="mclUseSug(\'mclGEnd\','+est.goods+')">من الإنتاج ناقص المبيعات: $'
   +     money(est.goods)+' ('+qty(est.qty)+' دزينة)</button></div>'
   +   '<div class="fhint">التقدير = كل ما أنتجته ناقص ما بعته، بكلفة الدزينة.</div></div>';

  if(first){
    h+='<div class="mclg">مخزون التأسيس — بالشهر الأول فقط</div>'
     + '<div class="fld"><label>مخزون خيط كان موجوداً قبل أن تبدأ ($)</label>'
     +   '<input id="mclYOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.yOpen==null?'':MCL.yOpen)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div></div>'
     + '<div class="fld"><label>بضاعة جاهزة كانت موجودة قبل أن تبدأ ($)</label>'
     +   '<input id="mclGOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.gOpen==null?'':MCL.gOpen)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div></div>'
     + '<div class="fld"><label>رصيد بداية المدة ($)</label>'
     +   '<input id="mclOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.openBal==null?'':MCL.openBal)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div>'
     +   '<div class="fhint">يُكتب مرة واحدة في شهر التأسيس، والأشهر التي بعده '
     +   'تُبنى عليه تلقائياً.</div></div>';
  }

  h+= '<div class="fld"><label>ملاحظة</label>'
   +   '<input id="mclNote" type="text" value="'+esc(MCL.note)+'"></div>'
   + '<button class="btn" onclick="mclSave()">'
   +   (mclRec(m)?'حدّث الإقفال':'أقفل الشهر')+'</button>'
   + (mclRec(m)?('<button class="btn g" style="width:100%;margin-top:9px" onclick="mclDel()">'
       + 'أزل الإقفال</button>'):'')
   + '</div>';

  /* الشهور المقفولة */
  var CL=(ST.closes||[]).slice().sort(function(a,b){ return str(b.month)>str(a.month)?1:-1; });
  if(CL.length){
    h+= sec('الشهور المقفولة', CL.length+' شهر',null,null,'sheet')
     + '<div class="card">'+CL.map(function(c){
         var cm=str(c.month).trim(), cc=mclCalc(cm);
         return '<button class="r" onclick="mclOpen(\''+esc(cm)+'\')">'
           + '<div class="chip">'+svg('sheet')+'</div>'
           + '<div class="m"><div class="t">'+esc(ymLab(cm))+'</div>'
           + '<div class="s">خيط '+usd(Number(c.yarnEnd)||0)
           +   ' · رصيد آخر الشهر '+usd(cc.endBal)+'</div></div>'
           + '<div class="x"><div class="a '+(cc.profit>=0?'in':'out')+'">'
           + usd(cc.profit)+'</div>'
           + '<div class="s">الربح</div></div></button>';
       }).join('')+'</div>';
  }
  return h;
}

function mclPick(v){ mclOpen(v); }
function mclGo(d){
  var months=mclMonths(), i=months.indexOf(MCL.m);
  /* القائمة من الأحدث للأقدم — «السابق» يعني أقدم */
  var to = i + (d<0 ? 1 : -1);
  if(to<0 || to>=months.length){
    mclOpen(d<0 ? ymPrev(MCL.m) : ymNext(MCL.m));
    return;
  }
  mclOpen(months[to]);
}
function mclUseSug(id,v){ setVal(id, String(v)); }
function setVal(id,v){
  var e=$(id); if(!e) return; e.value=v;
  try{ e.dispatchEvent(new Event('input')); }catch(err){}
}

function mclSave(){
  var end=parseNum(($('mclEnd')||{}).value);
  var g=parseNum(($('mclGEnd')||{}).value);
  var ob=parseNum(($('mclOpen')||{}).value);
  var yo=parseNum(($('mclYOpen')||{}).value);
  var go=parseNum(($('mclGOpen')||{}).value);
  if(end!=null && end<0){ toast('مخزون الخيط لا يصح بالسالب'); return; }
  var rec={ month:MCL.m, yarnEnd:(end==null?'':end), goodsEnd:(g==null?'':g),
            openBal:(ob==null?'':ob),
            yarnOpen:(yo==null?'':yo), goodsOpen:(go==null?'':go),
            note:str(($('mclNote')||{}).value) };
  var old=mclRec(MCL.m);
  busy(true);
  srv('mutate',['mcl', old?'update':'add', old?Object.assign({id:old.id},rec):rec], function(j){
      busy(false);
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(old){ for(var k in rec) old[k]=rec[k]; }
      else { rec.id=res.id||('m-'+Math.random().toString(36).slice(2,8));
             (ST.closes=ST.closes||[]).push(rec); }
      MCL.end=end; MCL.gEnd=g; MCL.openBal=ob; MCL.yOpen=yo; MCL.gOpen=go;
      render(); toast('أُقفل '+ymLab(MCL.m));
    }, function(e){ busy(false); fail(e); });
}

function mclDel(){
  var old=mclRec(MCL.m); if(!old) return;
  if(!window.confirm('إزالة إقفال '+ymLab(MCL.m)+'؟\nسيفقد الشهر القادم مخزون أول المدة.')) return;
  busy(true);
  srv('mutate',['mcl', 'delete', {id:old.id}], function(){
      busy(false);
      ST.closes=(ST.closes||[]).filter(function(x){ return x.id!==old.id; });
      MCL.end=null; MCL.gEnd=null; MCL.openBal=null; MCL.yOpen=null; MCL.gOpen=null; render(); toast('أُزيل الإقفال');
    }, function(e){ busy(false); fail(e); });
}
