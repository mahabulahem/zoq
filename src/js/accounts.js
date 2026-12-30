/* ═════════════════ حسابات ═════════════════ */
/* رقم من أي شكل — يمسك السجلات القديمة التي حُفظت كنص */
function numOf(v){
  if(v===null||v===undefined||v==='') return null;
  if(typeof v==='number') return isFinite(v)?v:null;
  var n=parseNum(str(v));
  return (n==null||!isFinite(n))?null:n;
}
function delivOf(s){ return (s.deliv==null||s.deliv==='')?Number(s.dozens||0):(Number(s.deliv)||0); }
/* ═════════════════ الدفعات على الحساب ═════════════════ */
/* الدفعة التي ما رُبطت ببيعة معيّنة منوزّعها نسبة وتناسب على بيعات
   نفس الزبون الذي ما زال عليها باقي — الأكبر باقي ياخد الأكبر.
   لا نكتب شيء بالشيت: الدفعة بتضل سطر واحد كما صارت بالواقع،
   والتوزيع يُحتسب وقت العرض. هكذا لو عدّلت الدفعة ينعاد التوزيع تلقائياً. */

var _ALC=null, _ALCv=-1, _RENDN=0;

function isOnAcct(p){
  return p && (p.saleId==null || String(p.saleId).trim()==='');
}

function allocMap(){
  if(_ALC && _ALCv===_RENDN) return _ALC;
  var byCust={};

  /* ١ · المدفوع المربوط مباشرة لكل بيعة */
  var direct={};
  (ST.payments||[]).forEach(function(p){
    if(isOnAcct(p)) return;
    var k=String(p.saleId);
    direct[k]=(direct[k]||0)+(Number(p.amount)||0);
  });

  /* ٢ · مجموع الدفعات على الحساب لكل زبون */
  (ST.payments||[]).forEach(function(p){
    if(!isOnAcct(p)) return;
    var c=str(p.customer).trim(); if(!c) return;
    if(!byCust[c]) byCust[c]={ pool:0, sales:[] };
    byCust[c].pool+=(Number(p.amount)||0);
  });

  /* ٣ · بيعات كل زبون الذي ما زال عليها باقي */
  (ST.sales||[]).forEach(function(sl){
    var c=str(sl.customer).trim();
    if(!byCust[c]) return;
    if(sl.price==null) return;
    var dv=r2(delivOf(sl)*Number(sl.price));
    var own=Number(direct[String(sl.id)]||0);
    var left=r2(dv-own);
    if(left>0.004) byCust[c].sales.push({ id:String(sl.id), left:left });
  });

  /* ٤ · التوزيع — نسبة وتناسب، وما يتجاوز باقي أي بيعة */
  var out={};
  for(var c in byCust){
    var g=byCust[c], pool=r2(g.pool), L=g.sales;
    if(pool<=0 || !L.length) continue;
    var tot=0; L.forEach(function(x){ tot+=x.left; });
    tot=r2(tot);

    if(pool>=tot){                         /* يغطّي كل شيء — كل بيعة تنسدّد */
      L.forEach(function(x){ out[x.id]=x.left; });
      continue;
    }
    var used=0;
    L.forEach(function(x,i){
      var v;
      if(i===L.length-1) v=r2(pool-used);   /* الأخيرة تاخد الباقي — لا يضيع قرش */
      else { v=r2(pool*(x.left/tot)); used=r2(used+v); }
      if(v>x.left) v=x.left;
      if(v<0) v=0;
      out[x.id]=v;
    });
  }
  _ALC=out; _ALCv=_RENDN;
  return out;
}

/* ما صار بدفعة على الحساب — لعرضها بالتفصيل */
function acctSplit(pay){
  var c=str(pay.customer).trim();
  var pool=0;
  (ST.payments||[]).forEach(function(p){
    if(isOnAcct(p) && str(p.customer).trim()===c) pool+=(Number(p.amount)||0); });
  pool=r2(pool);
  var amt=Number(pay.amount)||0;
  var share = pool>0 ? amt/pool : 0;
  var A=allocMap(), out=[];
  (ST.sales||[]).forEach(function(sl){
    if(str(sl.customer).trim()!==c) return;
    var v=A[String(sl.id)];
    if(v>0.004) out.push({ id:sl.id, lab:saleLabel(sl), v:r2(v*share) });
  });
  var given=0; out.forEach(function(x){ given+=x.v; });
  return { lines:out, given:r2(given), extra:r2(amt-given) };
}

/* ── كلفة تقديرية للبيعات التي ما انكتبت كلفة دزينتها ──────────────
   منجيبها من متوسّط كلفة يعاتك المسجّلة — أول شيء من نفس النوع،
   وإذا لا يوجد نوع مطابق نستعمل متوسّط كل يعاتك.
   إذا لا يوجد ولا بيعة مسجّل كلفتها نستعيد null، وساعتها البيعة
   تُستبعد من حساب الربح كلياً بدلاً من احتساب ربحها كاملاً. */
var _CR=null, _CRv=-1;
function costRates(){
  if(_CR && _CRv===_RENDN) return _CR;
  var byIt={}, aQ=0, aC=0;
  (ST.sales||[]).forEach(function(x){
    var c=numOf(x.cost); if(c==null) return;
    var q=delivOf(x); if(!(q>0)) q=Number(x.dozens)||0;
    if(!(q>0)) return;
    var it=str(x.item).trim();
    if(it){ if(!byIt[it]) byIt[it]={q:0,c:0}; byIt[it].q+=q; byIt[it].c+=q*c; }
    aQ+=q; aC+=q*c;
  });
  var it={}; for(var k in byIt) if(byIt[k].q>0) it[k]=byIt[k].c/byIt[k].q;
  _CR={ item:it, all:(aQ>0?(aC/aQ):null) }; _CRv=_RENDN;
  return _CR;
}
function costRate(item){
  var R=costRates(), it=str(item).trim();
  if(it && R.item[it]!=null) return R.item[it];
  return R.all;
}
function saleCalc(s){
  var doz=(s.dozens==null)?null:Number(s.dozens), dl=delivOf(s), got=0;
  ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)!==''&&String(p.saleId)===String(s.id))
      got+=(p.amount||0)+(Number(p.disc)||0); });
  got+=Number(allocMap()[String(s.id)]||0);
  /* الخصم ينزّل قيمة البيعة — والمسلّم ياخد حصته منه بالنسبة والتناسب */
  var dsc=Number(s.disc)||0;
  var shr=(doz&&doz>0)?(dl/doz):(dl>0?1:0);
  var agr=(doz==null||s.price==null)?null:r2(doz*s.price-dsc);
  var dv=(s.price==null)?null:r2(dl*s.price-dsc);   /* الخصم بينحسب كامل من أول يوم */
  var cst=numOf(s.cost);
  var dc=(cst==null)?null:r2(dl*cst);
  /* الكلفة المعتمدة بالحساب: المكتوبة إذا موجودة، وإلا تقديرية */
  var est=0, dcU=dc;
  if(dc==null){
    var rt=costRate(s.item);
    if(rt!=null){ dcU=r2(dl*rt); est=1; }
  }
  return { doz:doz, dl:dl, rem:(doz==null)?null:r2(doz-dl), agr:agr, dv:dv, dc:dc,
           disc:r2(dsc), discDl:r2(dsc*shr),
           dcU:dcU, est:est,
           prf:(dv==null||dc==null)?null:r2(dv-dc),
           /* الربح المعتمد بالمجاميع — يشمل التقديري، وبيصير null إذا لا يوجد أي أساس */
           prfU:(dv==null||dcU==null)?null:r2(dv-dcU),
           got:r2(got), lft:(dv==null)?null:r2(dv-got) };
}
function saleLabel(s){
  var b=[]; if(s.item) b.push(s.item); if(s.date) b.push(dmy(s.date));
  return b.length?b.join(' · '):('بيعة #'+s.id);
}
/* الشركاء ودفعاتهم — من عمود «الشريك» بصفحة رأس المال */
var NOPTR='غير محدّد';
function partners(){
  var m={}, order=[];
  ST.capital.forEach(function(x){
    var n=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
    if(!m[n]){ m[n]={n:n, tot:0, cnt:0, last:''}; order.push(m[n]); }
    m[n].tot=r2(m[n].tot+(x.amount||0));
    m[n].cnt++;
    if(x.date && x.date>m[n].last) m[n].last=x.date;
  });
  order.sort(function(a,b){ return b.tot-a.tot; });
  var all=0; order.forEach(function(p){ all+=p.tot; });
  order.forEach(function(p){ p.pct = all? (p.tot/all*100) : 0; });
  return order;
}
/* مجموع شراء الخيط بالفترة — بالدولار وبالليرة معًا */
function threadSpend(R){
  function isThread(c){
    var t=String(c||'');
    return t.indexOf('خيط')>-1 || t.indexOf('خيوط')>-1 || t.indexOf('سباندكس')>-1
      || t.indexOf('بوليستر')>-1 || t.indexOf('ليكرا')>-1;
  }
  var usdT=0, sypT=0, n=0;
  ST.expenses.forEach(function(x){
    if(!isThread(x.cat)) return;
    if(!inRx(x,R)) return;
    usdT+=(x.amount||0); n++;
  });
  /* مصاريف الليرة لا تحمل تصنيف — نشوف البيان */
  ST.syp.forEach(function(x){
    if(!isThread(x.desc)) return;
    if(!inRx(x,R)) return;
    if(x.rate) { sypT+=(x.amount||0)/x.rate; n++; }
  });
  return { usd:r2(usdT), syp:r2(sypT), tot:r2(usdT+sypT), n:n };
}
function ptrTotal(){ var t=0; ST.capital.forEach(function(x){ t+=(x.amount||0); }); return r2(t); }
