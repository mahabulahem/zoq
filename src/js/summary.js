/* ═════════════════ الملخص التفصيلي ═════════════════ */
function scrSum(){
  var R=periodRange(PERIOD), f=flows(R), b=balances();
  var h=backBar()+periodBar('كل رقم قابل للضغط — يُظهر لك العمليات التي كوّنته');
  h+=sec('حركة الفترة',null,null,null,'chart')+'<div class="grid">'
   + kpiT('cap','الوارد لرأس المال',usd(f.cap),null,'cap')
   + kpiT('pay','المقبوض من الزبائن',usd(f.pay),null,'cust')
   + kpiT('income','إجمالي الوارد',usd(f.income),null,'cap')
   + kpiT('exp','مصاريف بالدولار',usd(f.exp),null,'cash')
   + kpiT('syp','مصاريف بالسوري (بالدولار)',usd(f.syp),null,'syp')
   + kpiT('allExp','إجمالي المصاريف',usd(f.allExp),null,'exp')
   + '</div>';
  h+=sec('بيعات الفترة')+'<div class="grid">'
   + kpiT('dlvV','قيمة البضاعة المسلّمة',usd(f.dlvV),null,'truck')
   + kpiT('dlvC','كلفة البضاعة المسلّمة',usd(f.dlvC),null,'box')
   + kpiT('profit','الربح',usd(f.profit), f.profit>=0?'pos':'neg','chart')
   + kpiT('agrV','إجمالي المتفق عليه',usd(f.agrV),null,'obl')
   + '</div>';
  h+=sec('تفصيل المصاريف بالدولار',null,null,null,'exp')+'<div class="card">'+chartCats(R)+'</div>';
  h+=sec('أرصدة','حتى اليوم — لا تتأثر بالفترة')+'<div class="grid">'
   + kpiT('cash','سيولة الدولار',usd(b.usd), b.usd>=0?'pos':'neg','wallet')
   + kpiT('csyp','سيولة الليرة', qty(b.syp)+' ل.س', b.syp>=0?'pos':'neg','syp')
   + kpiT('dues','الباقي على الزبائن (ذمم)',usd(b.dues), b.dues>0?'neg':'','debt')
   + (function(){ var M=mpTotals(null);
       return M.left>0.005
         ? kpiT('mowe','الباقي عليّ للموردين', usd(M.left),'neg','debt')
         : ''; })()
   + kpiT('remQ','باقي للتسليم (دزينات)', qty(b.remQ), b.remQ>0?'amb':'','box')
   + kpiT('undeliv','قيمة الباقي للتسليم',usd(b.undeliv), b.undeliv>0?'amb':'','obl')
   + kpi('سعر الدولار', Number(ST.rate).toLocaleString('en-US'))
   + '</div>';
  h+=sumAnalysis(R,f,b);
  return h;
}

/* ═══ التحليل التجاري — النِسب الذي تقول إذا المعمل ماشي صح ═══ */
function anaCalc(R){
  var f=flows(R), b=balances(), a={};
  a.rev=f.dlvV; a.cogs=f.dlvC; a.gross=r2(f.dlvV-f.dlvC);
  a.gm = f.dlvV>0 ? r2(a.gross/f.dlvV*100) : null;      /* هامش الربح الإجمالي */
  a.opex=r2(f.allExp);
  a.net=r2(a.gross-a.opex);
  a.nm = f.dlvV>0 ? r2(a.net/f.dlvV*100) : null;
  /* نقطة التعادل: كم يجب تبيع بالشهر لتغطّي مصاريفك */
  a.be = (a.gm && a.gm>0) ? r2(a.opex/(a.gm/100)) : null;
  /* الدزينات والأسعار */
  var doz=0, val=0, cst=0, n=0, cust={}, item={};
  (ST.sales||[]).forEach(function(x){
    if(!inRx(x,R)) return;
    var c=saleCalc(x); n++;
    doz+=c.dl; if(c.dv!=null) val+=c.dv; if(c.dc!=null) cst+=c.dc;
    var cn=str(x.customer)||'بلا اسم';
    if(!cust[cn]) cust[cn]={n:cn,v:0,p:0,q:0};
    cust[cn].v+=(c.dv||0); cust[cn].p+=(c.prf||0); cust[cn].q+=c.dl;
    var it=str(x.item)||'بلا نوع';
    if(!item[it]) item[it]={n:it,v:0,p:0,q:0};
    item[it].v+=(c.dv||0); item[it].p+=(c.prf||0); item[it].q+=c.dl;
  });
  a.doz=r2(doz); a.saleN=n;
  a.avgPrice = doz>0 ? r4(val/doz) : null;              /* متوسط سعر الدزينة */
  a.avgCost  = doz>0 ? r4(cst/doz) : null;
  a.avgProfit= (a.avgPrice!=null&&a.avgCost!=null) ? r4(a.avgPrice-a.avgCost) : null;
  a.avgSale  = n>0 ? r2(val/n) : null;
  a.costPerDoz = doz>0 ? r4(a.opex/doz) : null;         /* حصة الدزينة من المصاريف */
  a.trueProfit = (a.avgProfit!=null&&a.costPerDoz!=null)
                 ? r4(a.avgProfit-a.costPerDoz) : null; /* ربح الدزينة بعد كل شيء */
  function top(m){ var L=[]; for(var k in m) L.push(m[k]);
    L.forEach(function(x){ x.v=r2(x.v); x.p=r2(x.p); x.q=r2(x.q); });
    L.sort(function(x,y){ return y.v-x.v; }); return L; }
  a.cust=top(cust); a.item=top(item);
  /* تركّز الزبائن — كم بالمية من مبيعاتك عند أكبر زبون */
  a.conc = (val>0 && a.cust.length) ? r2(a.cust[0].v/val*100) : null;
  /* التحصيل: قبضت قديش من الذي سلّمتُه */
  a.collect = f.dlvV>0 ? r2(f.pay/f.dlvV*100) : null;
  a.dues=b.dues;
  /* دوران المصاريف بالتصنيف */
  a.byCat=f.byCat;
  a.days = R ? Math.max(1, Math.round((new Date(R.to)-new Date(R.from))/86400000)+1) : null;
  a.burn = a.days ? r2(a.opex/a.days) : null;           /* حرق يومي */
  a.runway = (a.burn>0) ? Math.floor(b.usd/a.burn) : null;
  return a;
}
function anaRow(lab,val,note,cls){
  return '<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="min-width:0"><div style="font-size:13.5px;font-weight:650">'+lab+'</div>'
    + (note?('<div style="font-size:11.5px;color:var(--mut);line-height:1.7;margin-top:2px">'
        +esc(note)+'</div>'):'')
    + '</div><div style="font-size:15px;font-weight:800;direction:ltr;white-space:nowrap'
    + (cls==='pos'?';color:var(--grn)':(cls==='neg'?';color:var(--red)':''))+'">'
    + val+'</div></div>';
}
function sumAnalysis(R,f,b){
  var a=anaCalc(R);
  var h=sec('التحليل — ربحية','هامش الربح وكم تجني من كل دزينة',null,null,'chart')
   + '<div class="card pad">'
   + anaRow('هامش الربح الإجمالي', a.gm==null?'—':(a.gm+'٪'),
       'قيمة المسلّم ناقص كلفتها، نسبة من المبيعات', a.gm>=25?'pos':(a.gm==null?'':'neg'))
   + anaRow('صافي الربح بعد المصاريف', usd(a.net),
       'الربح الإجمالي ناقص كل مصاريف الفترة', a.net>=0?'pos':'neg')
   + anaRow('هامش الصافي', a.nm==null?'—':(a.nm+'٪'), 'من كل دولار مبيعات', a.nm>=0?'pos':'neg')
   + anaRow('نقطة التعادل', a.be==null?'—':usd(a.be),
       'يجب أن تبيع بهذه القيمة لتغطي مصاريف الفترة بالضبط')
   + '</div>';

  h+=sec('التحليل — الدزينة','كل رقم لوحده على الدزينة الوحدة',null,null,'box')
   + '<div class="card pad">'
   + anaRow('دزينات مسلّمة', qty(a.doz)+' دزينة', a.saleN+' بيعة بالفترة')
   + anaRow('متوسط سعر البيع', a.avgPrice==null?'—':usdP(a.avgPrice),'للدزينة الوحدة')
   + anaRow('متوسط كلفة الإنتاج', a.avgCost==null?'—':usdP(a.avgCost),'خيط وسباندكس وامبلاج')
   + anaRow('ربح الدزينة قبل المصاريف', a.avgProfit==null?'—':usdP(a.avgProfit),'',
       a.avgProfit>0?'pos':'neg')
   + anaRow('حصة الدزينة من المصاريف', a.costPerDoz==null?'—':usdP(a.costPerDoz),
       'مصاريف الفترة مقسّمة على الدزينات المسلّمة')
   + anaRow('<b>ربح الدزينة الصافي</b>', a.trueProfit==null?'—':usdP(a.trueProfit),
       'هذا هو الرقم الحقيقي الذي يبقى لك من كل دزينة', a.trueProfit>0?'pos':'neg')
   + '</div>';

  h+=sec('التحليل — التحصيل والمخاطر',null,null,null,'debt')
   + '<div class="card pad">'
   + anaRow('نسبة التحصيل', a.collect==null?'—':(a.collect+'٪'),
       'كم قبضت من قيمة ما سلّمتُه في الفترة', a.collect>=80?'pos':'neg')
   + anaRow('ذمم على الزبائن', usd(a.dues), 'حتى اليوم', a.dues>0?'neg':'pos')
   + anaRow('تركّز الزبائن', a.conc==null?'—':(a.conc+'٪'),
       a.cust.length?('أكبر زبون: '+a.cust[0].n+' — كلما زاد الرقم زاد الخطر'):'',
       (a.conc!=null&&a.conc>50)?'neg':'pos')
   + anaRow('الحرق اليومي', a.burn==null?'—':usd(a.burn),'متوسط مصاريفك باليوم')
   + anaRow('الرصيد يكفي', a.runway==null?'—':(a.runway+' يوم'),
       'بسيولتك الحالية وبنفس معدّل الإنفاق', (a.runway!=null&&a.runway<30)?'neg':'pos')
   + '</div>';

  if(a.cust.length){
    h+=sec('أفضل الزبائن', 'حسب قيمة المسلّم',null,null,'cust')
     + '<div class="card"><div class="rows">'+a.cust.slice(0,6).map(function(c){
         return '<button class="r" type="button" data-open="cust:'+esc(c.n)+'">'
           + '<div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(c.n)+'</div>'
           + '<div class="s">'+qty(c.q)+' دزينة · ربح '+usd(c.p)+'</div></div>'
           + '<div class="x"><div class="a">'+usd(c.v)+'</div>'
           + '<div class="s">'+(a.rev>0?Math.round(c.v/a.rev*100):0)+'٪</div></div></button>';
       }).join('')+'</div></div>';
  }
  if(a.item.length){
    h+=sec('أفضل الأصناف','أي نوع يحقق ربحاً أكبر',null,null,'box')
     + '<div class="card"><div class="rows">'+a.item.slice(0,6).map(function(c){
         var mg=c.v>0?Math.round(c.p/c.v*100):0;
         return '<div class="r"><div class="chip">'+svg(saleIcon(c.n))+'</div>'
           + '<div class="m"><div class="t">'+esc(c.n)+'</div>'
           + '<div class="s">'+qty(c.q)+' دزينة · هامش '+mg+'٪</div></div>'
           + '<div class="x"><div class="a">'+usd(c.v)+'</div>'
           + '<div class="s">ربح '+usd(c.p)+'</div></div></div>';
       }).join('')+'</div></div>';
  }
  return h;
}
