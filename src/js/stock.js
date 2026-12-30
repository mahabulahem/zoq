/* ═════════════════ المستودع والإنتاج ═════════════════ */
/* المواد الخام: رصيد افتتاحي + حركات وارد/صادر = الرصيد الحالي.
   البضاعة الجاهزة: مجموع الإنتاج ناقص الإخراج، مصنّفة حسب النوع والطول واللون. */
var MATC = [
  ['خيط','thread'], ['سباندكس','thread'], ['بوليستر','thread'], ['ليكرا','thread'], ['امبلاج','box'],
  ['قطع غيار','tools'], ['أخرى','dots']
];
function matIcon(c){
  var t=str(c);
  for(var i=0;i<MATC.length;i++) if(t.indexOf(MATC[i][0])>-1) return MATC[i][1];
  return 'box';
}
/* رصيد مادة = الافتتاحي + الوارد − الصادر */
function matStock(id){
  var m=findRec('mat',id);
  var o={ open:0, inQ:0, outQ:0, now:0, val:0, last:'', n:0 };
  if(!m) return o;
  o.open=Number(m.open||0);
  (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(id)) return;
    var q=Number(x.qty||0);
    if(str(x.dir).indexOf('صادر')>-1) o.outQ+=q; else o.inQ+=q;
    o.n++;
    if(x.date && x.date>o.last) o.last=x.date;
  });
  o.open=r2(o.open); o.inQ=r2(o.inQ); o.outQ=r2(o.outQ);
  o.now=r2(o.open+o.inQ-o.outQ);
  o.val=r2(o.now*Number(m.price||0));
  return o;
}
function matLow(){
  return (ST.materials||[]).filter(function(m){
    var mn=Number(m.minQty||0);
    if(!mn) return false;
    return matStock(m.id).now<=mn;
  });
}
function matTotalVal(){
  var t=0; (ST.materials||[]).forEach(function(m){ t+=matStock(m.id).val; });
  return r2(t);
}
/* أصناف البضاعة الجاهزة — النوع + الطول + اللون */
function goodsKey(p){
  return [str(p.kind)||'—', str(p.len)||'', str(p.color)||''].join(' ').replace(/\s+/g,' ').trim();
}
function goods(R,upTo){
  var m={}, order=[];
  function inW(d){
    if(upTo) return str(d) && str(d)<=upTo;
    return !R || inR(str(d),R);
  }
  (ST.production||[]).forEach(function(p){
    if(!inW(upTo?p.date:recDate(p))) return;
    var k=goodsKey(p);
    if(!m[k]){ m[k]={ k:k, kind:str(p.kind), len:str(p.len), color:str(p.color),
                      made:0, out:0, sold:0, now:0, wt:0, cost:0, n:0, last:'' }; order.push(m[k]); }
    var g=m[k], q=Number(p.dozens||0);
    if(str(p.dir).indexOf('إخراج')>-1) g.out+=q; else { g.made+=q; g.n++; }
    if(p.weight) g.wt=Number(p.weight);
    if(p.cost)   g.cost=Number(p.cost);
    if(p.date && p.date>g.last) g.last=p.date;
  });
  /* البيعات تنخصم من رصيد الإنتاج — كل بيعة نلاقيلها الصنف المطابق،
     واللي لا ينطابق منجمّعه تلقائياً حتى الإجمالي يبقى صح */
  var loose=0;
  var WF=whFrom();
  (ST.sales||[]).forEach(function(x){
    if(!inW(upTo?x.date:recDate(x))) return;
    /* المبيعات القديمة لا تنخصم — الرصيد يبلّش من تاريخ الجرد */
    if(WF && str(x.date) < WF) return;
    var dl=delivOf(x); if(!dl) return;
    var it=str(x.item).trim();
    var hit=null;
    if(it){
      for(var i=0;i<order.length;i++){
        var g=order[i];
        if(g.k===it || g.kind===it || (it&&g.k.indexOf(it)>-1) || (g.kind&&it.indexOf(g.kind)>-1)){
          hit=g; break;
        }
      }
    }
    if(hit) hit.sold+=dl; else loose+=dl;
  });
  order.forEach(function(g){
    g.made=r2(g.made); g.out=r2(g.out); g.sold=r2(g.sold);
    g.now=r2(g.made-g.out-g.sold);
    g.val=r2(g.now*g.cost);
  });
  order.sort(function(a,b){ return b.now-a.now; });
  order.loose=r2(loose);
  return order;
}
/* رصيد البضاعة الجاهزة وقيمتها حتى تاريخ معيّن — ينستعمل بإقفال الشهر */
function goodsAt(upTo){
  var G=goods(null, upTo), qtyN=0, val=0, cN=0, cS=0;
  G.forEach(function(g){
    qtyN+=g.now; val+=g.val;
    if(g.cost){ cS+=g.cost*Math.max(g.made,0); cN+=Math.max(g.made,0); }
  });
  var avg = cN ? r4(cS/cN) : 0;
  qtyN=r2(qtyN-(G.loose||0));
  if(G.loose) val=r2(val-(G.loose*avg));
  return { qty:qtyN, val:r2(Math.max(val,0)), avg:avg, loose:G.loose||0 };
}
/* ── صفحة المستودع ── */
/* أزرار الكشوف بصفحة المستودع */
function whStmBar(){
  return '<div class="cta" style="margin-bottom:12px;flex-wrap:wrap">'
   + '<button class="btn g" onclick="openStm(\'yarn\')">'+svg('thread')+'كشف حركة الخيط</button>'
   + '<button class="btn g" onclick="openMatStm()">'+svg('box')+'كشف حركة مادة</button>'
   + '</div>';
}
function openMatStm(){
  var L=(ST.materials||[]);
  if(!L.length){ toast('لا يوجد مواد مسجّلة بالمستودع'); return; }
  $('modal').innerHTML='<h3>كشف حركة مادة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">اختر المادة</div>'
    + '<div style="max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:11px">'
    + L.map(function(m){
        var st=matStock(m.id);
        return '<button class="r" type="button" onclick="closeM();openStm(\'mat\',\''
          + esc(m.id)+'\')">'
          + '<div class="chip">'+svg(matIcon(m.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(str(m.name))+'</div>'
          + '<div class="s">'+esc(str(m.cat)||'بلا تصنيف')+' · '+st.n+' حركة</div></div>'
          + '<div class="a">'+qty(st.now)+'</div></button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}

/* ══════════ رصيد خيط الجرد — أبيض · ملون · أسود ══════════
   الرصيد = آخر جرد + مشتريات خيط الألوان بعده − ما خرج حسب فواتير البيع بعده.
   استهلاك البيعة = الدزينات المسلّمة × وزن الدزينة × حصة الخيط من الوزن
   (بعد طرح نسبة السباندكس والبوليستر، كما في حاسبة الكلفة). */
var YC3=[['w','أبيض','#f4f4f4'],['c','ملون','#3c6ea5'],['b','أسود','#1b1b1b']];
var YCK={ 'أبيض':'w', 'ملون':'c', 'أسود':'b' };
var YCN={ w:'أبيض', c:'ملون', b:'أسود' };
function ycOfText(t){
  t=str(t);
  var p=t.lastIndexOf(' / '); if(p>-1){ var k0=ycOfText1(t.slice(p+3)); if(k0) return k0; }
  return ycOfText1(t);
}
function ycOfText1(t){
  if(/أبيض|ابيض|بيضاء/.test(t)) return 'w';
  if(/أسود|اسود|سوداء/.test(t)) return 'b';
  if(/ملون|ملونة|غوامق|فواتح|كحلي|جينز|رمادي|مشكّل|مشكل|ألوان|الوان/.test(t)) return 'c';
  return '';
}
function ycOfMat(m){
  var n=str(m&&m.name).trim();
  if(n.indexOf('خيط ')!==0) return '';
  return ycOfText1(n.slice(4))||'c';
}
/* وزن الدزينة التقديري من نوع الجورب — من «أوزان الدزينة» بإعدادات الحاسبة */
function ycWeight(t){
  t=str(t);
  var k=/فيزون/.test(t)?'Vizon':/ولادي|اطفال|أطفال|ولاد/.test(t)?'Kids'
       :/نسائي|نسواني|ستاتي/.test(t)?'Women':/رجالي|رجال/.test(t)?'Men':'';
  if(!k) return 0;
  return Number(cfgN('w'+k+(/طويل|طويلة|بشكير/.test(t)?'L':'S')))||0;
}
function ycShare(){
  var p=Number(cfgN('spandexPct'))||0; if(p<0) p=0; if(p>1) p=p/100;
  var q=Number(cfgN('polyPct'))||0; if(q<0) q=0; if(q>1) q=q/100;
  var s=1-p-q; return s>0?s:0;
}
/* ما تستهلكه بيعة من الخيط بالكيلو */
function ycSaleUse(x){
  var dl=delivOf(x), L=saleLines(x);
  if(!L.length) L=[{ item:x.item, doz:(numOf(x.dozens)||dl) }];
  var tot=L.reduce(function(a,l){ return a+(Number(l.doz)||0); },0);
  var f=tot>0?(dl/tot):0, sh=ycShare();
  var o={ w:0, c:0, b:0, miss:0, est:0 };
  L.forEach(function(l){
    var d=(Number(l.doz)||0)*f; if(!(d>0)) return;
    var k=YCK[str(l.clr)]||ycOfText(l.item);
    var g=Number(l.wg)||0, e=0;
    if(!g){ g=ycWeight(l.item); e=1; }
    if(!k||!g){ o.miss+=d; return; }
    if(e) o.est+=d;
    o[k]+=d*g*sh/1000;
  });
  return o;
}
function ycCounts(){
  var a=[]; try{ a=JSON.parse(str(ST.yarnCount)||'[]')||[]; }catch(e){ a=[]; }
  return a.filter(function(x){ return x && x.d; })
    .sort(function(p,q){ return str(p.d).localeCompare(str(q.d)); });
}
/* الرصيد المحسوب. upTo: حتى تاريخ معيّن، مع جرد أساس قبله (لحساب الفرق وقت تسجيل جرد جديد) */
var _YCC=null, _YCCv=-1;
function ycCalc(upTo){
  if(!upTo && _YCC && _YCCv===_RENDN) return _YCC;
  var C=ycCounts(), base=null;
  for(var i=C.length-1;i>=0;i--){ if(!upTo || str(C[i].d)<upTo){ base=C[i]; break; } }
  var r={ base:base, miss:[], est:0, k:{} };
  YC3.forEach(function(c){ r.k[c[0]]={ start:base?(Number(base[c[0]])||0):0, buy:0, out:0, use:0, now:0 }; });
  if(base){
    var d0=str(base.d), mk={};
    (ST.materials||[]).forEach(function(m){ var k=ycOfMat(m); if(k) mk[String(m.id)]=k; });
    (ST.matMoves||[]).forEach(function(x){
      var k=mk[String(x.matId)]; if(!k) return;
      var d=str(x.date); if(!(d>d0) || (upTo && d>upTo)) return;
      var q=Number(x.qty)||0;
      if(str(x.dir).indexOf('صادر')>-1) r.k[k].out+=q; else r.k[k].buy+=q;
    });
    (ST.sales||[]).forEach(function(x){
      var d=str(x.date); if(!(d>d0) || (upTo && d>upTo)) return;
      var u=ycSaleUse(x);
      YC3.forEach(function(c){ r.k[c[0]].use+=u[c[0]]; });
      r.est+=u.est;
      if(u.miss>0.001) r.miss.push({ s:x, doz:r2(u.miss) });
    });
  }
  YC3.forEach(function(c){ var o=r.k[c[0]];
    o.buy=r2(o.buy); o.out=r2(o.out); o.use=r2(o.use); o.now=r2(o.start+o.buy-o.out-o.use); });
  r.est=r2(r.est);
  if(!upTo){ _YCC=r; _YCCv=_RENDN; }
  return r;
}
function whCnt(){
  var R=ycCalc(), C=ycCounts(), h='';
  if(!R.base){
    h+='<div class="card">'+emp('scale','لا يوجد جرد مسجّل','سجّل الجرد الأول لخيط الأبيض والملون والأسود')+'</div>';
    if(canAdd()) h+='<button class="btn" style="width:100%;margin-top:10px" onclick="ycCountOpen()">'
      + svg('scale',2)+' تسجيل جرد</button>';
    return h;
  }
  var tot=0; YC3.forEach(function(c){ tot+=R.k[c[0]].now; });
  h+='<div class="grid">'
   + YC3.map(function(c){ var o=R.k[c[0]];
       return kpi('خيط '+c[1], qty(o.now)+' كغ', o.now<0?'neg':null, null, 'thread'); }).join('')
   + kpi('المجموع', qty(r2(tot))+' كغ', null, null, 'scale')
   + '</div>';
  h+=sec('منذ جرد '+dmy(R.base.d), null, null, null, 'scale')
   + '<div class="card"><div class="rows">'
   + YC3.map(function(c){ var o=R.k[c[0]];
       return '<div class="r"><div class="chip"><span class="sw" style="display:inline-block;width:16px;height:16px;'
         + 'border-radius:5px;border:1px solid var(--line);background:'+c[2]+'"></span></div>'
         + '<div class="m"><div class="t">خيط '+c[1]+'</div>'
         + '<div class="s">جرد '+qty(o.start)+' · مشتريات +'+qty(o.buy)
         +   ' · مبيعات −'+qty(o.use)+(o.out?(' · صادر −'+qty(o.out)):'')+'</div></div>'
         + '<div class="x"><div class="a'+(o.now<0?' out':'')+'">'+qty(o.now)+'</div>'
         + '<div class="s">كغ</div></div></div>'; }).join('')
   + '</div></div>';
  if(R.miss.length){
    var md=r2(R.miss.reduce(function(a,x){ return a+x.doz; },0));
    h+='<button class="card pad" type="button" style="display:block;width:100%;text-align:right;'
      + 'border:1px solid var(--amb);margin-top:10px;cursor:pointer" onclick="ycMissOpen()">'
      + '<b>'+R.miss.length+' بيعة بلا لون خيط أو وزن دزينة</b>'
      + '<div class="fhint" style="margin-top:4px">'+qty(md)+' دزينة لم تُخصم من الرصيد</div></button>';
  }
  if(R.est>0) h+='<div class="fhint" style="margin:8px 4px 0">'+qty(R.est)
    + ' دزينة خُصمت بوزن تقديري من «أوزان الدزينة».</div>';
  if(canAdd()) h+='<button class="btn" style="width:100%;margin-top:12px" onclick="ycCountOpen()">'
    + svg('scale',2)+' تسجيل جرد جديد</button>';
  h+=sec('سجل الجرد', C.length+' جرد', null, null, 'sheet')
   + '<div class="card"><div class="rows">'
   + C.slice().reverse().map(function(x,ri){
       var i=C.length-1-ri, e=x.e||null;
       var df=e?YC3.map(function(c){ var dd=r2((Number(x[c[0]])||0)-(Number(e[c[0]])||0));
                 return c[1]+' '+(dd>0?'+':'')+qty(dd); }).join(' · '):'';
       return '<div class="r"><div class="m"><div class="t">'+dmy(x.d)+'</div>'
         + '<div class="s">'+YC3.map(function(c){ return c[1]+' '+qty(Number(x[c[0]])||0); }).join(' · ')+' كغ'
         + (df?('<br>الفرق عن المحسوب: '+df):'')+(x.n?('<br>'+esc(str(x.n))):'')+'</div></div>'
         + (canEdit()?('<button class="btn g" type="button" style="flex:0 0 auto;padding:6px 10px;font-size:12px;'
             + 'color:var(--red)" onclick="ycCountDel('+i+')">حذف</button>'):'')
         + '</div>'; }).join('')
   + '</div></div>';
  return h;
}
function ycMissOpen(){
  var R=ycCalc();
  $('modal').innerHTML='<h3>بيعات بلا لون أو وزن</h3>'
    + '<div class="rows" style="max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:12px">'
    + R.miss.map(function(m){
        return '<button class="r" type="button" onclick="closeM();goRec(\'sal\',\''+esc(m.s.id)+'\')">'
          + '<div class="m"><div class="t">'+esc(str(m.s.customer))+' · #'+esc(m.s.id)+'</div>'
          + '<div class="s">'+dmy(m.s.date)+' · '+esc(str(m.s.item))+'</div></div>'
          + '<div class="x"><div class="a">'+qty(m.doz)+'</div><div class="s">دزينة</div></div></button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function ycCountOpen(){
  if(!canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var R=ycCalc(), has=!!R.base;
  $('modal').innerHTML='<h3>جرد الخيط</h3>'
    + '<div class="fld"><label>تاريخ الجرد</label><input id="ycD" type="date" value="'+today()+'"></div>'
    + YC3.map(function(c){
        return '<div class="fld"><label>خيط '+c[1]+' (كغ)</label>'
          + '<input id="yc_'+c[0]+'" type="text" inputmode="decimal" placeholder="'
          + (has?qty(R.k[c[0]].now):'0')+'"></div>'; }).join('')
    + '<div class="fld"><label>ملاحظة</label><input id="ycN" type="text"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="ycCountSave()">حفظ الجرد</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function ycSaveList(L, msg){
  var txt=JSON.stringify(L);
  busy(true);
  srv('mutate',['cfg', 'setting', { key:'جرد الخيط', value:txt }], function(){ busy(false); ST.yarnCount=txt; _YCC=null; closeM(); render(); if(msg) toast(msg); }, function(e){ busy(false); fail(e); });
}
function ycCountSave(){
  var d=str($('ycD')&&$('ycD').value)||today();
  var rec={ d:d }, bad='';
  YC3.forEach(function(c){
    var raw=str($('yc_'+c[0])&&$('yc_'+c[0]).value).trim();
    var n=raw===''?null:parseNum(raw);
    if(n==null||n<0) bad=bad||c[1];
    rec[c[0]]=n;
  });
  if(bad){ toast('اكتب وزن خيط '+bad); return; }
  var L=ycCounts();
  if(L.some(function(x){ return str(x.d)===d; })){ toast('يوجد جرد بهذا التاريخ'); return; }
  var E=ycCalc(d);
  if(E.base){ rec.e={}; YC3.forEach(function(c){ rec.e[c[0]]=E.k[c[0]].now; }); }
  var n=str($('ycN')&&$('ycN').value).trim(); if(n) rec.n=n;
  L.push(rec);
  L.sort(function(p,q){ return str(p.d).localeCompare(str(q.d)); });
  ycSaveList(L,'حُفظ الجرد ✓');
}
function ycCountDel(i){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var L=ycCounts(); var x=L[i]; if(!x) return;
  if(!window.confirm('حذف جرد '+dmy(x.d)+'؟')) return;
  L.splice(i,1);
  ycSaveList(L,'حُذف الجرد');
}

function scrWh(){
  var sub=SEG.wh||'cnt';
  var h='<div class="seg">'
    + '<button class="'+(sub==='cnt'?'on':'')+'" onclick="setSeg(\'wh\',\'cnt\')">'
    +   svg('scale',2)+'رصيد خيط الجرد</button>'
    + '<button class="'+(sub==='mat'?'on':'')+'" onclick="setSeg(\'wh\',\'mat\')">'
    +   svg('thread',2)+'رصيد خيط كامل</button>'
    + '<button class="'+(sub==='fin'?'on':'')+'" onclick="setSeg(\'wh\',\'fin\')">'
    +   svg('box',2)+'بضاعة جاهزة</button>'
    + '<button class="'+(sub==='inv'?'on':'')+'" onclick="setSeg(\'wh\',\'inv\')">'
    +   svg('sheet',2)+'فواتير الخيط</button>'
    + '</div>';
  h += whStmBar();
  if(sub==='inv') return h + periodBar() + searchBar('ابحث عن مورّد…',false) + yinvBlock();
  if(sub==='cnt') return h + whCnt();
  return h + (sub==='mat' ? whMat() : whFin());
}
function whMat(){
  var L=(ST.materials||[]).filter(function(x){ return match(x,['name','cat','note']); });
  var low=matLow();
  var h=searchBar('ابحث عن مادة…',false);
  h+='<div class="grid">'
   + kpi('قيمة المخزون', usd(matTotalVal()),null,null,'cash')
   + kpi('عدد المواد', (ST.materials||[]).length,null,null,'box')
   + kpi('تحت حد التنبيه', low.length, low.length?'neg':'pos',null,'pri')
   + '</div>';
  if(low.length){
    h+=sec('يجب شراؤها', low.length+' مادة',null,null,'pri')
     + '<div class="card"><div class="rows">'+low.map(function(m){
         var st=matStock(m.id);
         return '<button class="r" type="button" data-open="mat:'+esc(m.id)+'">'
           + '<div class="chip" style="background:color-mix(in srgb,var(--red) 14%,transparent);'
           +   'color:var(--red)">'+svg(matIcon(m.cat))+'</div>'
           + '<div class="m"><div class="t">'+esc(m.name)+'</div>'
           + '<div class="s">حد التنبيه '+qty(m.minQty)+' '+esc(str(m.unit))+'</div></div>'
           + '<div class="x"><div class="a out">'+qty(st.now)+'</div>'
           + '<div class="s">'+esc(str(m.unit)||'واحدة')+'</div></div></button>';
       }).join('')+'</div></div>';
  }
  h+=sec('المواد الخام', L.length+' مادة',null,null,'thread');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد مواد مطابقة':'لا يوجد مواد — اضغط + لإضافة مادة')+'</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(m){
    var st=matStock(m.id), mn=Number(m.minQty||0);
    var bad=mn&&st.now<=mn;
    return '<button class="r" type="button" data-open="mat:'+esc(m.id)+'">'
      + '<div class="chip">'+svg(matIcon(m.cat))+'</div>'
      + '<div class="m"><div class="t">'+esc(m.name)
      +   (bad?' <span class="pill bad">ناقص</span>':'')+'</div>'
      + '<div class="s">'+(m.cat?('<span class="tag">'+esc(m.cat)+'</span>'):'')
      +   usd(m.price)+' / '+esc(str(m.unit)||'واحدة')
      +   (st.n?(' · '+st.n+' حركة'):'')+'</div></div>'
      + '<div class="x"><div class="a'+(bad?' out':'')+'">'+qty(st.now)+'</div>'
      + '<div class="s">'+usd(st.val)+'</div></div></button>';
  }).join('')+'</div></div>';
  return h;
}
/* ══════════ جرد البضاعة الجاهزة ══════════
   الرصيد محسوب: المنتَج ناقص الخارج ناقص المباع. فلما المستخدم
   يعمل جرد فعلي ويطلع الرقم غير، ما منعدّل الرصيد بالإيد —
   نسجّل حركة تصحيح بالفرق، وهيك بيضل السجل مفهوم ومتتبَّع. */
function whCount(k, zero){
  if(!canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var g=goods(null).filter(function(x){ return x.k===k; })[0];
  if(!g){ toast('لم أجد الصنف'); return; }
  var now=r2(g.now), want=0;
  if(!zero){
    var a=window.prompt('جرد «'+k+'»\n\nالرصيد بالبرنامج: '+qty(now)+' دزينة'
      + '\nاكتب الرقم الذي ظهر لك في الجرد:', String(now));
    if(a==null) return;
    want=parseNum(str(a));
    if(want==null||want<0){ toast('رقم غير صالح'); return; }
  }
  var diff=r2(want-now);
  if(!(Math.abs(diff)>0.001)){ toast('الرصيد مطابق — لا يوجد ما يحتاج إلى تصحيح'); return; }
  var isOut=diff<0;
  if(!window.confirm((zero?'تصفير':'تصحيح')+' رصيد «'+k+'»\n\n'
    + 'من '+qty(now)+' لـ '+qty(want)+' دزينة\n'
    + 'ستُسجَّل حركة '+(isOut?'إخراج':'إنتاج')+' بـ '+qty(Math.abs(diff))+' دزينة'
    + '\nمكتوب عليها أنها تصحيح جرد.\n\nهل أنت متأكد؟')) return;

  var rec={ date:today(), dir:(isOut?'إخراج من المستودع':'إنتاج'),
            kind:str(g.kind), len:str(g.len), color:str(g.color),
            dozens:Math.abs(diff),
            weight:(g.wt||null), cost:(g.cost||null),
            note:'تصحيح جرد — كان '+qty(now)+' وصار '+qty(want) };
  var tmp=localAdd('prod',rec);
  undoPush({act:'add',key:'prod',id:tmp,lab:'جرد '+k});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'prod',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('صُحّح الرصيد إلى '+qty(want)+' دزينة ✓');
}
/* ══════════════════════════════════════════════════════════════
   حساب فواتير الخيط والمدفوع عليها
   ─────────────────────────────────────────────────────────────
   الفاتورة ذمّة على المعمل للمورّد — ليس خروج مصاري وقت لا تنكتب.
   الدفعة هي الذي تظهر من الصندوق. والدفعة «على الحساب» تتوزّع
   على أقدم فاتورة مفتوحة (أول داخل أول خارج).
   ══════════════════════════════════════════════════════════════ */
/* «قبضت منه» = المورّد دفعلنا — بتنحسب بالسالب على دفعاتنا إلو */
function mpIn(x){ return /قبض/.test(str(x&&x.dir)); }
function mpUsd(x){
  var a=(Number(x&&x.amount)||0)*(mpIn(x)?-1:1);
  if(str(x&&x.cur)==='ل.س'){
    var rt=Number(x.rate)||Number(ST.rate)||13100;
    return rt?r2(a/rt):0;
  }
  return r2(a);
}
function yinvTot(o){ return r2(Number(o&&o.total)||0); }
function yinvBatches(merch){
  var L=(ST.yarnInv||[]).filter(function(o){
      return invNew(o) && (!merch || sameName(o.merchant, merch)); })
    .sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
    var ALLINV={};
    (ST.yarnInv||[]).forEach(function(o){
      if(merch && !sameName(o.merchant, merch)) return;
      ALLINV[String(o.id)] = invNew(o) ? 1 : 0;
    });
  var M={}, out=[];
  L.forEach(function(o){
    M[String(o.id)]={ o:o, tot:yinvTot(o), paid:0, left:0 };
    out.push(M[String(o.id)]);
  });
  var loose=[];
  (ST.merchPays||[]).forEach(function(x){
    if(merch && !sameName(x.merchant, merch)) return;
    var r=str(x.invId).trim();
      if(r && M[r]){ M[r].paid+=mpUsd(x); return; }
      if(r && ALLINV[r]===0) return;   /* دفعة على فاتورة مقفلة */
      loose.push(x);
  });
  loose.forEach(function(x){
    var q=mpUsd(x), xd=str(x.date);
    for(var i=0;i<out.length && q>0.005;i++){
      var b=out[i], room=r2(b.tot-b.paid);
      if(room<=0.005) continue;
        if(xd && str(b.o.date) > xd) continue;
      var take=Math.min(room,q); b.paid=r2(b.paid+take); q=r2(q-take);
    }
  });
  out.forEach(function(b){ b.paid=r2(b.paid); b.left=r2(Math.max(b.tot-b.paid,0)); });
  return out;
}
function yinvOpen(merch){
  return yinvBatches(merch).filter(function(b){ return b.left>0.005; });
}
function mpTotals(merch){
  var t={ tot:0, paid:0, left:0, n:0, open:0 };
  yinvBatches(merch).forEach(function(b){
    t.tot+=b.tot; t.paid+=b.paid; t.left+=b.left; t.n++;
    if(b.left>0.005) t.open++;
  });
  t.tot=r2(t.tot); t.paid=r2(t.paid); t.left=r2(t.left);
  return t;
}
/* مجموع دفعات الموردين — بالدولار وبالليرة، كل واحدة على حسابها */
function mpFlow(){
  var o={ usd:0, syp:0, n:0 };
  (ST.merchPays||[]).forEach(function(x){
    var a=(Number(x.amount)||0)*(mpIn(x)?-1:1);
    if(str(x.cur)==='ل.س') o.syp+=a; else o.usd+=a;
    o.n++;
  });
  o.usd=r2(o.usd); o.syp=r2(o.syp);
  return o;
}
/* من هذا التاريخ صارت الفاتورة ذمّة على المعمل بدل لا تنسجّل مصروف.
   الذي قبله سُجّل مصروف وقتها — فمنحسبه من المصروف ليس من الفاتورة،
   وإلا ينعدّ مرتين. */
function invFrom(){ return '2026-09-11'; }
/* فواتير قديمة فتحها المستخدم كذمّة بإيده */
function invOpenIds(){
  var m={};
  str(ST&&ST.invOpen).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function invNew(o){
  if(!o) return false;
  if(invOpenIds()[String(o.id)]) return true;
  return str(o.date) >= invFrom();
}
/* المصروف التلقائي الذي سُجّل مع فاتورة قديمة — نلاقيه بالوصف والمبلغ */
function invAutoExp(v){
  var tot=Number(v&&v.total)||0, d=str(v&&v.date), mn=cnorm(str(v&&v.merchant));
  var best=null;
  (ST.expenses||[]).forEach(function(x){
    if(str(x.date)!==d) return;
    if(Math.abs((Number(x.amount)||0)-tot)>0.02) return;
    var ds=cnorm(str(x.desc));
    if(ds.indexOf(cnorm('فاتورة خيط'))<0) return;
    if(mn && ds.indexOf(mn)<0) return;
    if(!best) best=x;
  });
  return best;
}
/* يفتح فاتورة قديمة كذمّة على المعمل، وبيشيل مصروفها التلقائي */
function invReopen(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var v=findRec('yinv',id); if(!v){ toast('لم أجد الفاتورة'); return; }
  var ids=invOpenIds();
  if(ids[String(id)]){
    /* رجوع: منسكّرها ومنرجّع اعتبارها مدفوعة */
    if(!window.confirm('ترجيع فاتورة '+str(v.merchant)+' لحالة «مسدّدة»\n\n'
      + 'ستختفي من ذمم الموردين. وإذا كنت قد أزلت مصروفها عندما فتحتها، '
      + 'فيجب إعادته يدوياً من صفحة المصاريف.\n\nهل أنت متأكد؟')) return;
    delete ids[String(id)];
  } else {
    var ex=invAutoExp(v);
    var msg='فتح فاتورة '+str(v.merchant)+' — '+usd(v.total)+' كذمّة على المعمل\n\n'
      + 'ستظهر في ذمم الموردين ويمكنك تسجيل دفعات عليها.\n\n';
    if(ex) msg+='وسيُحذف المصروف الذي سُجّل معها وقتها:\n'
             + '«'+str(ex.desc)+'» · '+usd(ex.amount)+' · '+dmy(ex.date)+'\n\n'
             + 'لأنه سُجّل وكأنك دفعتها — ولو أبقيناه لاحتُسب خروج المال مرتين.\n';
    else msg+='⚠ لم أجد المصروف الذي سُجّل معها. إذا كان هناك مصروف بقيمتها '
            + 'في صفحة المصاريف فاحذفه يدوياً — وإلا سيُحتسب المبلغ مرتين.\n';
    if(!window.confirm(msg+'\nهل أنت متأكد؟')) return;
    if(ex){
      undoPush({act:'delete',key:'exp',id:ex.id,
        rec:JSON.parse(JSON.stringify(ex)), lab:'أزل مصروف فاتورة '+str(v.merchant)});
      localDel('exp',ex.id); enqueue('exp','delete',{id:ex.id});
    }
    ids[String(id)]=1;
  }
  var out=[]; for(var k in ids) out.push(k);
  var txt=out.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'فواتير قديمة مفتوحة',value:txt}], function(){
      busy(false); ST.invOpen=txt; render();
      toast(ids[String(id)]?'فُتحت كذمّة ✓':'عادت مسدّدة'); }, function(e){ busy(false); fail(e); });
}
function whFin(){
  var R=periodRange(PERIOD);
  var G=goods(null).filter(function(g){ return !QUERY || match({k:g.k},['k']); });
  var tot={made:0,out:0,now:0,val:0};
  G.forEach(function(g){ tot.made+=g.made; tot.out+=g.out; tot.now+=g.now; tot.val+=g.val; });
  var h=periodBar('الإنتاج بالفترة · الأرصدة تراكمية')+searchBar('ابحث عن صنف…',false);
  var madeR=0;
  (ST.production||[]).forEach(function(p){
    if(inRx(p,R) && str(p.dir).indexOf('إخراج')<0) madeR+=Number(p.dozens||0); });
  h+='<div class="grid">'
   + kpi('إنتاج الفترة', qty(r2(madeR))+' دزينة',null,null,'cost')
   + kpi('الموجود بالمستودع', qty(r2(tot.now))+' دزينة',null,null,'box')
   + kpi('قيمته بالكلفة', usd(r2(tot.val)),null,null,'cash')
   + kpi('عدد الأصناف', G.length,null,null,'sheet')
   + '</div>';
  h+=sec('الأصناف', G.length+' صنف','سجل الإنتاج','go(\'prod\')','box');
  if(!G.length) return h+'<div class="card"><div class="empty">'
    +'لا يوجد إنتاج مسجّل — افتح «سجل الإنتاج» وسجّل دفعة</div></div>';
  h+='<div class="card"><div class="rows">'+G.map(function(g){
    return '<div class="r">'
      + '<div class="chip">'+svg(saleIcon(g.kind))+'</div>'
      + '<div class="m"><div class="t">'+esc(g.k)+'</div>'
      + '<div class="s">أُنتج '+qtyi(g.made)+' · خرج '+qtyi(g.out)
      +   (g.wt?(' · '+qty(g.wt)+' غ'):'')
      +   (g.cost?(' · كلفة '+usd(g.cost)):'')+'</div>'
      + (canAdd()
         ? ('<div class="pkacts" style="margin-top:6px">'
            + '<button type="button" class="bkb" onclick="whCount(\''
            +   esc(g.k).replace(/'/g,"\\'")+'\',0)">جرد — عدّل الرصيد</button>'
            + '<button type="button" class="bkb" onclick="whCount(\''
            +   esc(g.k).replace(/'/g,"\\'")+'\',1)">صفّر</button>'
            + '</div>')
         : '')
      + '</div>'
      + '<div class="x"><div class="a'+(g.now<0?' out':'')+'">'+qty(g.now)+'</div>'
      + '<div class="s">دزينة</div></div></div>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">أُنتج '+qtyi(r2(tot.made))+' · خرج '+qtyi(r2(tot.out))+'</div></div>'
  + '<div class="x"><div class="a">'+qty(r2(tot.now))+'</div>'
  + '<div class="s">'+usd(r2(tot.val))+'</div></div></div>'
  + '</div></div>';
  return h;
}
/* ── صفحة مادة واحدة ── */
var MAT1=null;
function openMat(id){ navPush(); MAT1=id; VIEW='mat1'; render(); window.scrollTo(0,0); }
function scrMat1(){
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  var m=findRec('mat',MAT1);
  if(!m) return back+'<div class="card"><div class="empty">لم أجد هذه المادة</div></div>';
  var st=matStock(MAT1), unit=str(m.unit)||'واحدة';
  var mn=Number(m.minQty||0), bad=mn&&st.now<=mn;
  var h=back
   + '<div class="cta" style="margin-bottom:10px">'
   + '<button class="btn g" onclick="openStm(\'mat\',\''+esc(MAT1)+'\')">'
   +   svg('pdf')+'كشف حركة المادة</button>'
   + '<button class="btn g" onclick="openM(\'mmov\',null,{matId:\''+esc(MAT1)+'\'})">'
   +   svg('cap')+'حركة جديدة</button></div>';
  h+='<div class="hero"><div class="lab">'+esc(str(m.cat)||'مادة خام')+'</div>'
   + '<div class="val" style="font-size:25px;direction:rtl;text-align:right">'+esc(m.name)+'</div>'
   + '<div class="sub">الرصيد الحالي: '+qty(st.now)+' '+esc(unit)
   +   (bad?' — تحت حد التنبيه':'')+'</div>'
   + '<div class="split">'
   + '<div><div class="k">قيمة المخزون</div><div class="v">$'+money(st.val)+'</div></div>'
   + '<div><div class="k">سعر الوحدة</div><div class="v">$'+money(m.price)+'</div></div>'
   + '</div></div>';
  h+=sec('الحركة',null,null,null,'chart')+'<div class="grid">'
   + kpi('الرصيد الافتتاحي', qty(st.open)+' '+unit)
   + kpi('إجمالي الوارد', qty(st.inQ)+' '+unit,'pos')
   + kpi('إجمالي الصادر', qty(st.outQ)+' '+unit,'neg')
   + kpi('حد التنبيه', mn?(qty(mn)+' '+unit):'—', bad?'neg':'')
   + '</div>';
  var L=(ST.matMoves||[]).filter(function(x){ return String(x.matId)===String(MAT1); })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('حركات المستودع', L.length+' حركة',null,null,'sheet');
  h+='<div class="card">'+(L.length?('<div class="rows">'+L.map(function(x){
      var out=str(x.dir).indexOf('صادر')>-1;
      return '<button class="r" type="button" data-open="row:mmov:'+esc(x.id)+'">'
        + '<div class="chip" style="color:'+(out?'var(--red)':'var(--grn)')+'">'
        +   svg(out?'out':'cap')+'</div>'
        + '<div class="m"><div class="t">'+esc(str(x.dir)||'حركة')+'</div>'
        + '<div class="s">'+dmy(x.date)+(x.note?(' · '+esc(x.note)):'')+'</div></div>'
        + '<div class="a '+(out?'out':'in')+'">'+(out?'−':'+')+qty(x.qty)+'</div></button>';
    }).join('')+'</div>'):emp('cap','لا يوجد حركات على هذه المادة','اضغط + وسجّل وارد أو صادر'))
    +'</div>';
  h+=sec('إدارة',null,null,null,'tools')
   + '<div class="card"><div class="menu">'
   + '<button onclick="openM(\'mmov\',null,{matId:\''+esc(MAT1)+'\'})">'+svg('cap')
   +   '<span>تسجيل حركة لهذه المادة</span></button>'
   + '<button onclick="openM(\'mat\',\''+esc(MAT1)+'\')">'+svg('edit')
   +   '<span>تعديل بيانات المادة</span></button>'
   + '<button onclick="del(\'mat\',\''+esc(MAT1)+'\')" style="color:var(--red)">'
   +   svg('del')+'<span>حذف المادة</span></button>'
   + '</div></div>';
  return h;
}
/* ── سجل الإنتاج ── */
function scrProd(){
  var R=periodRange(PERIOD);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  var L=(ST.production||[]).filter(function(x){
      return inRx(x,R) && match(x,['kind','len','color','note']); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var made=0,out=0,wsum=0,csum=0,cn=0;
  L.forEach(function(p){
    var q=Number(p.dozens||0);
    if(str(p.dir).indexOf('إخراج')>-1) out+=q; else made+=q;
    if(p.cost){ csum+=Number(p.cost)*q; cn+=q; }
    if(p.weight) wsum+=Number(p.weight)*q;
  });
  var h=back+periodBar()+searchBar('ابحث بالنوع أو اللون…',false);
  h+='<div class="grid">'
   + kpi('إنتاج الفترة', qty(r2(made))+' دزينة',null,null,'cost')
   + kpi('الخارج', qty(r2(out))+' دزينة',null,null,'truck')
   + kpi('كلفة الإنتاج', usd(r2(csum)),null,null,'cash')
   + kpi('متوسط كلفة الدزينة', cn?usd(r2(csum/cn)):'—',null,null,'scale')
   + kpi('الخيط المستهلك', wsum?(qty(r2(wsum/1000))+' كغ'):'—',null,null,'thread')
   + kpi('عدد الدفعات', L.length,null,null,'sheet')
   + '</div>';
  h+=sec('الدفعات', L.length+' دفعة',null,null,'cost');
  if(!L.length) return h+'<div class="card"><div class="empty">لا توجد دفعات في هذه الفترة</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(p){
    var isOut=str(p.dir).indexOf('إخراج')>-1;
    return '<button class="r" type="button" data-open="row:prod:'+esc(p.id)+'">'
      + '<div class="chip" style="color:'+(isOut?'var(--red)':'var(--grn)')+'">'
      +   svg(saleIcon(p.kind))+'</div>'
      + '<div class="m"><div class="t">'+esc(goodsKey(p))+'</div>'
      + '<div class="s">'+dmy(p.date)+(p.weight?(' · '+qty(p.weight)+' غ'):'')
      +   (p.cost?(' · '+usd(p.cost)+'/دزينة'):'')
      +   (p.note?(' · '+esc(p.note)):'')+'</div></div>'
      + '<div class="x"><div class="a '+(isOut?'out':'in')+'">'
      +   (isOut?'−':'+')+qty(p.dozens)+'</div>'
      + '<div class="s">دزينة</div></div></button>';
  }).join('')+'</div></div>';
  return h;
}
/* ═════════════════ دفعة إنتاج — سطر لكل نوع، وبس العدد ═════════════════ */
var PRB={ date:null, rows:{}, note:'' };
function openProd(){
  var T=sockTypes(), i;
  if(!PRB.date) PRB.date=today();
  var rows=T.map(function(t,ix){
    var v=PRB.rows[t];
    return '<div class="pbr">'
      + '<div class="pbn"><i>'+svg(saleIcon(t),1.7)+'</i><span>'+esc(t)+'</span></div>'
      + '<div class="pbqt">'
      + '<button type="button" onclick="prbStep('+ix+',-1)">−</button>'
      + '<input type="text" inputmode="decimal" id="pb'+ix+'" value="'+esc(v==null?'':v)
      +   '" oninput="prbSet('+ix+',this.value)" placeholder="0">'
      + '<button type="button" onclick="prbStep('+ix+',1)">+</button>'
      + '</div></div>'; }).join('');
  var tot=prbTotal();
  $('modal').innerHTML='<h3>دفعة إنتاج</h3>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="pbDate" type="date" value="'+esc(PRB.date)+'" onchange="PRB.date=this.value"></div>'
    + '<div class="fld"><label>الكمية بالدزينة لكل نوع</label>'
    +   '<div class="pblt">'+rows+'</div></div>'
    + '<div class="fld"><label>ملاحظات</label>'
    +   '<input id="pbNote" type="text" value="'+esc(PRB.note)+'" oninput="PRB.note=this.value"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    +   '<div class="l tot"><div class="k">مجموع الدفعة</div>'
    +   '<div class="v" id="pbTot">'+qty(tot)+' دزينة</div></div></div>'
    + '<div class="fhint">ما له رقم يُسجَّل، والفارغ يُتجاهل. '
    +   'تؤخذ كلفة الدزينة ووزنها من حاسبة الكلفة تلقائياً.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doProd()">تسجيل الدفعة</button></div>';
  $('mask').style.display='flex';
}
function prbTotal(){
  var t=0, k;
  for(k in PRB.rows){ var n=Number(PRB.rows[k]); if(isFinite(n)) t+=n; }
  return r2(t);
}
function prbSet(ix,v){
  var t=sockTypes()[ix];
  var n=parseNum(v);
  if(str(v).trim()==='') delete PRB.rows[t];
  else if(n!=null&&n>=0) PRB.rows[t]=n;
  var el=$('pbTot'); if(el) el.textContent=qty(prbTotal())+' دزينة';
}
function prbStep(ix,d){
  var t=sockTypes()[ix];
  var n=Number(PRB.rows[t]||0)+d;
  if(n<0) n=0;
  if(n===0) delete PRB.rows[t]; else PRB.rows[t]=n;
  var inp=$('pb'+ix); if(inp) inp.value=(n===0?'':n);
  var el=$('pbTot'); if(el) el.textContent=qty(prbTotal())+' دزينة';
}
function doProd(){
  var T=sockTypes(), any=0, i, t, n, bad='';
  for(i=0;i<T.length;i++){
    t=T[i]; n=PRB.rows[t];
    if(n==null) continue;
    if(!(Number(n)>0)){ bad=t; break; }
    any++;
  }
  if(bad){ toast('رقم غير صالح عند: '+bad); return; }
  if(!any){ toast('اكتب كمية عند نوع واحد على الأقل'); return; }
  var d=str(PRB.date)||today(), note=str(PRB.note).trim()||null;
  closeM();
  var made=0;
  for(i=0;i<T.length;i++){
    t=T[i]; n=PRB.rows[t];
    if(n==null||!(Number(n)>0)) continue;
    var kind=t.split(' ')[0], len=t.split(' ')[1];
    var C=null;
    try { C=costCalc(mixFromDef(), t); } catch(e){ C=null; }
    var rec={ date:d, dir:'إنتاج', kind:kind, len:len, color:null,
              dozens:Number(n),
              weight:(C&&C.W)?r2(C.W):null,
              cost:(C&&C.total)?r4(C.total):null,
              note:note };
    var tmp=localAdd('prod',rec);
    var w=JSON.parse(JSON.stringify(rec));
    if(isTmp(w.id)) delete w.id;
    Q.push({key:'prod',act:'add',rec:w,tmpId:tmp});
    made+=Number(n);
  }
  setSync(); pump();
  PRB={ date:null, rows:{}, note:'' };
  render();
  toast('سُجّلت '+qty(r2(made))+' دزينة ✓');
}
