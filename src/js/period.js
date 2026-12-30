/* ═══ أساس التاريخ ═══
   «تاريخ العملية» = التاريخ الذي كتبه المستخدم بالسجل.
   «تاريخ الإضافة» = عندما حُفظ فعلياً بالشيت (بيجي من السيرفر).
   نستعملهم حتى تشوف مثلاً مصروف قديم أُضيف مبارح. */
var DBASE='op';
try{ var _db=localStorage.getItem('daftarDBase'); if(_db) DBASE=_db; }catch(e){}
function setDBase(v){
  DBASE=v;
  try{ localStorage.setItem('daftarDBase',v); }catch(e){}
  renderBody();
}
/* تاريخ السجل حسب الأساس المختار */
function recDate(x){
  if(DBASE==='add'){
    var a=addDay(x&&x.addedAt);
    return a || str(x&&x.date);                  /* السجلات القديمة بلا ختم */
  }
  return str(x&&x.date);
}
/* ختم الوقت بيجي yyyy-MM-dd HH:mm:ss — وإذا رجع بصيغة أخرى نحوّله */
function addDay(v){
  var a=str(v).trim(); if(!a) return '';
  if(/^\d{4}-\d{2}-\d{2}/.test(a)) return a.slice(0,10);
  var m=a.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);
  if(m) return m[3]+'-'+z2(m[2])+'-'+z2(m[1]);
  var d=new Date(a);
  return isNaN(d.getTime()) ? '' : ymd(d);
}
function inRx(x,R){ return inR(recDate(x),R); }
/* شريط الاختيار — يظهر بالصفحات التي فيها سجلات تواريخ */
function baseBar(){
  return '<div class="seg sm" style="margin-bottom:10px">'
   + '<button class="'+(DBASE==='op'?'on':'')+'" onclick="setDBase(\'op\')">'
   +   'حسب تاريخ العملية</button>'
   + '<button class="'+(DBASE==='add'?'on':'')+'" onclick="setDBase(\'add\')">'
   +   'حسب تاريخ الإضافة</button>'
   + '</div>';
}
function flows(R){
  var f={cap:0,exp:0,syp:0,pay:0,dlvV:0,dlvC:0,agrV:0,byCat:{}};
  ST.capital.forEach(function(x){ if(inRx(x,R)) f.cap+=(x.amount||0); });
  ST.expenses.forEach(function(x){
    if(!inRx(x,R)) return;
    var a=x.amount||0; f.exp+=a;
    var c=x.cat||'بدون تصنيف'; f.byCat[c]=(f.byCat[c]||0)+a;
  });
  ST.syp.forEach(function(x){ if(inRx(x,R)&&x.rate) f.syp+=(x.amount||0)/x.rate; });
  f.payDisc=0;
  ST.payments.forEach(function(x){
    if(!inRx(x,R)) return;
    f.pay+=(x.amount||0);
    f.payDisc+=Number(x.disc)||0;
  });
  f.payDisc=r2(f.payDisc);
  f.noCostN=0; f.noCostV=0; f.estN=0; f.estV=0;
  ST.sales.forEach(function(x){
    if(!inRx(x,R)) return;
    var c=saleCalc(x);
    if(c.dv!=null){
      f.dlvV+=c.dv;
      /* الكلفة المعتمدة — المسجّلة أو التقديرية. الذي ما لها أساس منشيلها
         من قيمة المسلّم أيضاً حتى لا يطلع ربحها كامل غلط. */
      if(c.dcU!=null){ f.dlvC+=c.dcU; if(c.est){ f.estN++; f.estV+=c.dv; } }
      else { f.noCostN++; f.noCostV+=c.dv; f.dlvV-=c.dv; }
    }
    if(c.agr!=null) f.agrV+=c.agr;
  });
  f.noCostV=r2(f.noCostV); f.estV=r2(f.estV); f.dlvV=r2(f.dlvV); f.dlvC=r2(f.dlvC);
  f.allExp=r2(f.exp+f.syp); f.income=r2(f.cap+f.pay);
  f.net=r2(f.income-f.allExp);
  /* قيمة المسلّم صار فيها خصم البيعة أصلاً — وخصومات الدفعات تنطرح أيضاً */
  f.profit=r2(f.dlvV-f.dlvC-f.payDisc);
  return f;
}
