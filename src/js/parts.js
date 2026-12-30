/* ═════════════════ قطع مشتركة ═════════════════ */
/* اسم الفترة المختارة */
function periodLab(){
  for(var i=0;i<PERIODS.length;i++) if(PERIODS[i][0]===PERIOD) return PERIODS[i][1];
  return 'الفترة';
}
function periodBar(note){
  var R=periodRange(PERIOD);
  var sel='<select onchange="setPeriod(this.value)" aria-label="الفترة">'+PERIODS.map(function(p){
    return '<option value="'+p[0]+'"'+(p[0]===PERIOD?' selected':'')+'>'+esc(p[1])+'</option>';
  }).join('')+'</select>';
  var txt=R?('من '+dmy(R.from)+' لـ '+dmy(R.to)):'';
  var h='<div class="pbar"><i class="pi">'+svg('cal',1.9)+'</i>'+sel+'</div>';
  if(PERIOD==='cust'){
    h+='<div class="cust2">'
     + '<label>من<input type="date" value="'+esc(CUST.from)+'"'
     +   ' onchange="setCust(\'from\',this.value)"></label>'
     + '<label>لـ<input type="date" value="'+esc(CUST.to)+'"'
     +   ' onchange="setCust(\'to\',this.value)"></label>'
     + '</div>';
    if(!CUST.from && !CUST.to)
      return h+'<div class="prange">حدّد التاريخين لعرض النتائج</div>';
  }
  txt=[txt,note].filter(Boolean).map(esc).join(' · ');
  return h+(txt?'<div class="prange">'+txt+'</div>':'<div class="pgap"></div>');
}
function kpi(l,v,cls,hint,ic){
  return '<div class="kpi '+(cls||'')+'">'
    +'<div class="l">'+(ic?('<i class="ki">'+svg(ic,2)+'</i>'):'')+esc(l)+'</div>'
    +'<div class="v">'+v+'</div>'
    +(hint?'<div class="h">'+esc(hint)+'</div>':'')+'</div>';
}
function sec(t,sub,link,fn,ic){
  return '<div class="sec">'+(ic?('<i class="si">'+svg(ic,2)+'</i>'):'')
    +'<h2>'+esc(t)+'</h2>'+(sub?'<span>'+esc(sub)+'</span>':'')
    +(link?'<a role="button" tabindex="0" onclick="'+fn+'">'+esc(link)+'</a>':'')+'</div>';
}
/* ═══ سعر الدولار ═══
   يتحدّد من هنا، وبينحفظ بالإعدادات، وبينقترح تلقائياً بكل مصروف سوري.
   وإذا في تصريف عملة أحدث، سعره هو الافتراضي لأنه الأقرب للواقع. */
function fxLastRate(){
  var best=null;
  (ST.fx||[]).forEach(function(x){
    var r=Number(x.rate)||0; if(!r) return;
    if(!best || str(x.date)>str(best.date)) best={ date:str(x.date), rate:r };
  });
  return best;
}
function sypDefRate(){
  var f=fxLastRate();
  return f ? f.rate : (Number(ST.rate)||13100);
}
function rateBar(){
  var f=fxLastRate(), cur=Number(ST.rate)||13100;
  return '<div class="ratebar">'
   + '<i>'+svg('scale',2)+'</i>'
   + '<div class="rb-m"><div class="rb-t">سعر الدولار</div>'
   +   '<div class="rb-s">'+(f?('آخر تصريف '+qty(f.rate)+' بـ'+dmy(f.date))
        :'لا يوجد تصريف مسجّل')+'</div></div>'
   + '<input type="text" inputmode="decimal" id="rateIn" aria-label="سعر الدولار" value="'+esc(cur)+'" '
   +   'onchange="setRate(this.value)">'
   + '</div>';
}
function setRate(v){
  var n=parseNum(v);
  if(n==null||n<1000||n>1000000){ toast('سعر غير منطقي'); render(); return; }
  ST.rate=n;
  busy(true);
  srv('mutate',['cfg', 'setting', { key:'سعر الدولار', value:n }], function(){ busy(false); toast('حُفظ سعر الدولار ✓'); render(); }, function(e){ busy(false); fail(e); });
}
function searchBar(ph,withCat){
  var cats=withCat?('<select onchange="onCat(this.value)"><option value="">كل التصنيفات</option>'
    +ST.cats.map(function(c){ return '<option value="'+esc(c)+'"'+(c===CATF?' selected':'')+'>'
      +esc(c)+'</option>'; }).join('')+'</select>'):'';
  return '<div class="search"><input type="search" placeholder="'+esc(ph)+'" value="'+esc(QUERY)
    +'" oninput="onQuery(this.value)">'+cats+'</div>';
}
function match(rec,fields){
  if(!QUERY) return true;
  var q=QUERY.trim().toLowerCase();
  if(!q) return true;
  for(var i=0;i<fields.length;i++){
    var v=rec[fields[i]];
    if(v!=null && str(v).toLowerCase().indexOf(q)>-1) return true;
  }
  return false;
}
/* ═════════════════ المخططات ═════════════════ */
function chartMonthly(){
  var D=monthly();
  if(D.length<2) return '';
  var W=360, H=170, PB=26, PT=10, PL=34, PR=6;
  var plotW=W-PL-PR, plotH=H-PT-PB;
  var mx=0; D.forEach(function(d){ mx=Math.max(mx,d.inc,d.out); });
  if(mx<=0) mx=1;
  var step=Math.ceil(mx/3), top=step*3;
  var gw=plotW/D.length, bw=Math.min(15,(gw-10)/2), gap=2;
  var g='';
  for(var i=0;i<=3;i++){
    var y=PT+plotH-(plotH*i/3);
    g+='<line x1="'+PL+'" y1="'+y.toFixed(1)+'" x2="'+(W-PR)+'" y2="'+y.toFixed(1)
      +'" stroke="var(--grid)" stroke-width="1"/>'
      +'<text x="'+(PL-6)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end" font-size="9"'
      +' fill="var(--mut)" direction="ltr">'+kmoney(step*i)+'</text>';
  }
  var bars='', labs='';
  D.forEach(function(d,i){
    var cx=PL+gw*i+gw/2;
    var hi=plotH*(d.inc/top), ho=plotH*(d.out/top);
    var x1=cx-bw-gap/2, x2=cx+gap/2;
    if(hi>0) bars+='<rect x="'+x1.toFixed(1)+'" y="'+(PT+plotH-hi).toFixed(1)+'" width="'+bw
      +'" height="'+Math.max(hi,1.5).toFixed(1)+'" rx="3" fill="var(--s1)"/>';
    if(ho>0) bars+='<rect x="'+x2.toFixed(1)+'" y="'+(PT+plotH-ho).toFixed(1)+'" width="'+bw
      +'" height="'+Math.max(ho,1.5).toFixed(1)+'" rx="3" fill="var(--s2)"/>';
    bars+='<rect class="hit" x="'+(PL+gw*i).toFixed(1)+'" y="'+PT+'" width="'+gw.toFixed(1)
      +'" height="'+plotH+'" fill="transparent" onclick="mPick('+i+')" '
      +'onmouseenter="mPick('+i+')"/>';
    labs+='<text x="'+cx.toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle" font-size="9.5"'
      +' fill="var(--mut)" direction="ltr">'+esc(d.lab)+'</text>';
  });
  var cur = (MCUR>=0&&MCUR<D.length)?D[MCUR]:D[D.length-1];
  return '<div class="chart">'
    + '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="الوارد والمصاريف بالشهور">'
    + g + bars + labs
    + '<line x1="'+PL+'" y1="'+(PT+plotH)+'" x2="'+(W-PR)+'" y2="'+(PT+plotH)
    + '" stroke="var(--line)" stroke-width="1.4"/></svg>'
    + '<div class="legend"><span><i style="background:var(--s1)"></i>الوارد</span>'
    + '<span><i style="background:var(--s2)"></i>المصاريف</span></div>'
    + '<div class="readout">'+esc(cur.lab)+' — وارد <b>'+usdi(cur.inc)
    + '</b> · مصاريف <b>'+usdi(cur.out)+'</b></div></div>';
}
function mPick(i){ MCUR=i; renderBody(); }
function chartCats(R){
  var f=flows(R), all=[];
  for(var c in f.byCat) if(f.byCat[c]>0) all.push([c,r2(f.byCat[c])]);
  all.sort(function(a,b){ return b[1]-a[1]; });
  if(!all.length) return '<div class="empty">لا توجد مصاريف بالدولار في هذه الفترة</div>';
  var top=all.slice(0,7), restV=0;
  all.slice(7).forEach(function(x){ restV+=x[1]; });
  if(restV>0) top.push(['أخرى ('+(all.length-7)+')', r2(restV)]);
  var mx=top[0][1]||1, tot=f.exp||1;
  return '<div class="pad">'+top.map(function(c){
    return '<div style="display:flex;align-items:center;gap:9px;margin-bottom:11px">'
      + '<i class="ci">'+svg(catIcon(c[0]),2)+'</i>'
      + '<div style="flex:0 0 30%;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;'
      + 'white-space:nowrap">'+esc(c[0])+'</div>'
      + '<div class="bar" style="flex:1"><i style="width:'+(c[1]/mx*100).toFixed(1)+'%"></i></div>'
      + '<div class="n" style="flex:0 0 auto;font-size:12.5px;font-weight:700">'+money(c[1])+'</div>'
      + '<div class="n" style="flex:0 0 38px;font-size:11px;color:var(--mut)">'
      + (c[1]/tot*100).toFixed(0)+'%</div></div>';
  }).join('')+'</div>';
}
