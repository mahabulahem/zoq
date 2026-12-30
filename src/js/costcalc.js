/* ═════════════════ حاسبة كلفة الدزينة ═════════════════ */
/* الدزينة ١٢ فردة. توزّع الـ١٢ على الألوان، وكل لون له سعر خيط للكيلو.
   وزن الدزينة يتغيّر حسب النوع والطول — كله بصفحات الإعدادات. */
var COLORS = [
  ['black','أسود','#1b1b1b','priceBlack'],
  ['white','أبيض','#f4f4f4','priceWhite'],
  ['navy','كحلي','#1e2f5a','priceNavy'],
  ['jeans','جينز','#3c6ea5','priceNavy'],
  ['light','فواتح','#e6d5ae','priceLight'],
  ['grey','رمادي','#8b8f96','priceGrey']
];
var CKIND = [['رجالي','man','Men'],['نسواني','woman','Women'],
             ['ولادي','kid','Kids'],['فيزون','sock','Vizon']];
var CLEN  = [['قصير','S'],['طويل','L']];
/* الإعدادات مقسّمة ثلاث مجموعات — كل واحدة صفحتها تلقائياً
   [الاسم, المفتاح, الوحدة, الخطوة, الأدنى, الأعلى, الخانات العشرية] */
var CFGG = {
  week: { t:'المصاريف الأسبوعية', ic:'cal', f:[
    ['اجار المحل الأسبوعي','rent','$',5,0,5000,2],
    ['اجار العمال الأسبوعي','labor','$',5,0,10000,2],
    ['مستلزمات المعمل الأسبوعي','supplies','$',5,0,5000,2],
    ['الكهرباء الأسبوعي','power','$',5,0,5000,2],
    ['الإنتاج الأسبوعي','weekly','دزينة',50,1,100000,0],
    ['الامبلاج للدزينة','pack','$',0.05,0,50,2] ]},
  yarn: { t:'أسعار الخيوط', ic:'thread', f:[
    ['سعر الخيط أسود','priceBlack','$/كغ',0.05,0,100,2],
    ['سعر الخيط أبيض','priceWhite','$/كغ',0.05,0,100,2],
    ['سعر الخيط كحلي وجينز','priceNavy','$/كغ',0.05,0,100,2],
    ['سعر الخيط فواتح','priceLight','$/كغ',0.05,0,100,2],
    ['سعر الخيط رمادي','priceGrey','$/كغ',0.05,0,100,2],
    ['سعر السباندكس','priceSpandex','$/كغ',0.05,0,100,2],
    ['نسبة السباندكس من الوزن','spandexPct','٠٫٤ = ٤٠٪',0.01,0,1,2],
    ['سعر البوليستر','pricePoly','$/كغ',0.05,0,100,2],
    ['نسبة البوليستر من الوزن','polyPct','٠٫١ = ١٠٪ · صفر إن لم تستخدمه',0.01,0,1,2] ]},
  wt:   { t:'أوزان الدزينة', ic:'scale', f:[
    ['رجالي قصير','wMenS','غرام',10,0,5000,0],
    ['رجالي طويل','wMenL','غرام',10,0,5000,0],
    ['نسواني قصير','wWomenS','غرام',10,0,5000,0],
    ['نسواني طويل','wWomenL','غرام',10,0,5000,0],
    ['ولادي قصير','wKidsS','غرام',10,0,5000,0],
    ['ولادي طويل','wKidsL','غرام',10,0,5000,0],
    ['فيزون قصير','wVizonS','غرام',10,0,5000,0],
    ['فيزون طويل','wVizonL','غرام',10,0,5000,0] ]}
};
/* التوزيع الافتراضي: فردتين لكل لون — يعني نسبة متساوية بين الستة.
   المستخدم يستطيع يغيّره من زر «خلّيه الافتراضي» تحت جدول الألوان. */
var MIX_DEF = [2,2,2,2,2,2];
function mixFromDef(){
  var d=MIX_DEF, o={}, i;
  for(i=0;i<COLORS.length;i++) o[COLORS[i][0]]=Number(d[i]||0);
  return o;
}
/* ينقرا الإعداد المحفوظ عندما يفتح التطبيق */
function loadMixDef(){
  var raw=str((ST&&ST.mixDef)||'').trim();
  if(!raw) return;
  var p=raw.split(','), out=[], i, n;
  for(i=0;i<COLORS.length;i++){
    n=Number(str(p[i]).trim());
    out.push(isFinite(n)&&n>=0?n:0);
  }
  var tot=0; for(i=0;i<out.length;i++) tot+=out[i];
  if(tot>0) MIX_DEF=out;
}
var CT = { kind:'رجالي', len:'قصير', mix:{black:2,white:2,navy:2,jeans:2,light:2,grey:2},
           price:null, edit:null };
function ctType(){ return CT.kind+' '+CT.len; }
function wKeyOf2(kind,len){
  var k='Men';
  for(var i=0;i<CKIND.length;i++) if(CKIND[i][0]===kind) k=CKIND[i][2];
  return 'w'+k+(len==='طويل'?'L':'S');
}
/* النوع يُحفظ نص واحد مثل «رجالي طويل» — منفكّه لمفتاح الوزن */
function wKeyOf(t){
  var s=str(t), kind='رجالي', len='قصير';
  for(var i=0;i<CKIND.length;i++) if(s.indexOf(CKIND[i][0])>-1) kind=CKIND[i][0];
  if(s.indexOf('طويل')>-1) len='طويل';
  return wKeyOf2(kind,len);
}
function r4(x){ return Math.round((Number(x)||0)*10000)/10000; }
function usd4(x){
  if(x==null||x==='') return '—';
  var n=Number(x)||0, s=(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',
    {minimumFractionDigits:4, maximumFractionDigits:4});
  return '<bdi dir="ltr">'+s+'</bdi>';
}
function cfgN(k){ var C=(ST&&ST.cost)||{}; return Number(C[k]||0); }
/* نتيجة الحاسبة محفوظة أيضاً — نفس التوزيع ونفس النوع ما منعيد حسابه */
var _CC={}, _CCv=-1;
function costCalc(mix,type){
  if(_CCv!==_RENDN){ _CC={}; _CCv=_RENDN; }
  var sig=String(type)+'|';
  for(var ci=0;ci<COLORS.length;ci++) sig+=(Number(mix[COLORS[ci][0]]||0)+',');
  if(_CC[sig]) return _CC[sig];
  var out=costCalc_(mix,type); _CC[sig]=out; return out;
}
function costCalc_(mix,type){
  var W=cfgN(wKeyOf(type));
  var n=0; for(var k in mix) n+=Number(mix[k]||0);
  var pct=cfgN('spandexPct');
  if(pct<0) pct=0; if(pct>1) pct=pct/100;
  /* البوليستر مثل السباندكس — نسبة من وزن الدزينة، والباقي ينوزّع على الألوان */
  var pPct=cfgN('polyPct');
  if(pPct<0) pPct=0; if(pPct>1) pPct=pPct/100;
  if(pct+pPct>1){ var sc=1/(pct+pPct); pct*=sc; pPct*=sc; }   /* لا ينعدّى ١٠٠٪ */
  var wSp=W*pct, wPo=W*pPct, wY=W-wSp-wPo;
  if(wY<0) wY=0;
  var yarn=0, per={};
  var srcW=0, srcC=0;
  COLORS.forEach(function(c){
    var q=Number(mix[c[0]]||0);
    var g=n?(wY*q/n):0;
    var yp=yarnPrice(c[0]);
    var v=(g/1000)*yp.p;
    per[c[0]]={g:g, v:v, price:yp.p, src:yp.src};
    if(q>0){ if(yp.src==='المستودع') srcW++; else srcC++; }
    yarn+=v;
  });
  var spP=yarnPrice('spandex');
  var sp=(wSp/1000)*spP.p;
  var poP=yarnPrice('poly');
  var po=(wPo/1000)*poP.p;
  var wk=cfgN('weekly')||1;
  var fx=(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))/wk;
  var pk=cfgN('pack');
  return { W:W, n:n, wY:wY, wSp:wSp, wPo:wPo, per:per,
           spPrice:spP.p, spSrc:spP.src, poPrice:poP.p, poSrc:poP.src,
           srcW:srcW, srcC:srcC,
           yarn:r4(yarn), sp:r4(sp), poly:r4(po), fixed:r4(fx), pack:r4(pk),
           total:r4(yarn+sp+po+fx+pk) };
}
function setKind(k){ CT.kind=k; renderBody(); }
function setLen(l){ CT.len=l; renderBody(); }
function cAdd(k,d){
  var v=Number(CT.mix[k]||0)+d;
  if(v<0) v=0; if(v>24) v=24;
  CT.mix[k]=v; renderBody();
}
function cReset(){ CT={ kind:CT.kind, len:CT.len,
  mix:mixFromDef(), price:null, edit:null }; renderBody(); }
/* يخلّي التوزيع الذي على الشاشة هو الافتراضي لكل مرة جاي */
function cSetDef(){
  var arr=COLORS.map(function(c){ return Number(CT.mix[c[0]]||0); });
  var tot=0; arr.forEach(function(x){ tot+=x; });
  if(tot<=0){ toast('وزّع الفردات أولاً'); return; }
  MIX_DEF=arr;
  ST.mixDef=arr.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'توزيع الألوان الافتراضي',value:arr.join(',')}], function(){ busy(false); toast('أصبح هذا التوزيع هو الافتراضي ✓'); }, function(e){ busy(false); fail(e); });
}
function onCPrice(v){
  var n=parseNum(v);
  CT.price=(String(v).trim()===''?null:n);
  var C=costCalc(CT.mix,ctType());
  var box=$('cprof');
  if(!box) return;
  if(CT.price==null){ box.innerHTML='<span style="color:var(--mut)">أدخل سعر البيع لعرض الربح</span>'; return; }
  var p=r4(CT.price-C.total);
  box.innerHTML='الربح بالدزينة <b class="'+(p<0?'neg':'pos')+'">'+usd4(p)+'</b>'
    + ' · بالفردة <b>'+usd4(r4(p/12))+'</b>';
}
function scrCost(){
  var C=costCalc(CT.mix,ctType());
  var seg1='<div class="seg">'+CKIND.map(function(k){
    return '<button class="'+(k[0]===CT.kind?'on':'')+'" onclick="setKind(\'' +k[0]+ '\')">'
      + svg(k[1],2) + esc(k[0])+'</button>'; }).join('')+'</div>';
  var seg2='<div class="seg">'+CLEN.map(function(l){
    return '<button class="'+(l[0]===CT.len?'on':'')+'" onclick="setLen(\'' +l[0]+ '\')">'
      + esc(l[0])+'</button>'; }).join('')+'</div>';
  var cells=COLORS.map(function(c){
    var q=Number(CT.mix[c[0]]||0), g=C.per[c[0]].g;
    return '<div class="cc'+(q?'':' z')+'">'
      + '<div class="h"><span class="sw" style="background:'+c[2]+'"></span>'
      + '<span class="nm">'+esc(c[1])+'</span>'
      + '<span class="w">'+(q?(g.toFixed(0)+' غ · '+usdP(C.per[c[0]].price)):'')+'</span></div>'
      + '<div class="st"><button onclick="cAdd(\'' +c[0]+ '\',-1)"'+(q?'':' disabled')+'>−</button>'
      + '<span class="q">'+q+'</span>'
      + '<button onclick="cAdd(\'' +c[0]+ '\',1)">+</button></div></div>';
  }).join('');
  var bad=(C.n!==12);
  var h='';
  h+= sec('نوع الجورب',null,null,null,'cost') + seg1 + seg2
    + sec('توزيع الألوان','الدزينة ١٢ فردة',null,null,'drop')
    + '<div class="card"><div class="pad"><div class="cmix">'+cells+'</div></div>'
    + '<div class="crem'+(bad?' bad':'')+'"><span>مجموع الفردات</span>'
    + '<span><b>'+C.n+'</b> من ١٢'
    + (bad?(' — '+(C.n>12?'زيادة ':'ناقص ')+Math.abs(12-C.n)):'')+'</span></div>'
    + '<div class="cdef"><span>الافتراضي الآن: <bdi dir="ltr">'+esc(MIX_DEF.join(' · '))+'</bdi></span>'
    + '<button type="button" onclick="cSetDef()">اجعل هذا التوزيع هو الافتراضي</button></div>'
    + '</div>';
  h+= sec('إعدادات الحاسبة',null,null,null,'tools')
    + '<div class="tiles">'
    + tile('cal','المصاريف الأسبوعية','go(\'cfgWeek\')',
        money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))+' $ بالأسبوع')
    + tile('thread','أسعار الخيوط','go(\'cfgYarn\')','٦ ألوان + سباندكس وبوليستر')
    + tile('scale','أوزان الدزينة','goWt()','وزن نوعك المختار','big')
    + tile('box','حاسبة الطلبية','go(\'ord\')','طلبية فيها أنواع وألوان مختلفة')
    + '</div>';
  h+= sec('تفصيل الكلفة','وزن الدزينة '+C.W.toFixed(0)+' غ',null,null,'scale')
    + '<div class="card"><div class="brk">'
    + '<div class="l"><div class="k">كلفة الخيط<div class="sub">'
    +   C.wY.toFixed(0)+' غ خيط'
    +   (C.srcW?(' · '+C.srcW+' لون بسعر المستودع'):'')
    +   (C.srcC?(' · '+C.srcC+' بسعر الإعدادات'):'')
    +   '</div></div><div class="v">'+usd4(C.yarn)+'</div></div>'
    + '<div class="l"><div class="k">كلفة السباندكس<div class="sub">'
    +   C.wSp.toFixed(0)+' غ · '+(C.W?(C.wSp/C.W*100).toFixed(0):0)+'٪ من الوزن</div></div>'
    +   '<div class="v">'+usd4(C.sp)+'</div></div>'
    + (C.wPo>0
       ? ('<div class="l"><div class="k">كلفة البوليستر<div class="sub">'
          + C.wPo.toFixed(0)+' غ · '+(C.W?(C.wPo/C.W*100).toFixed(0):0)+'٪ من الوزن</div></div>'
          + '<div class="v">'+usd4(C.poly)+'</div></div>')
       : '')
    + '<div class="l"><div class="k">المصاريف الثابتة<div class="sub">'
    +   'أسبوعي '+money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))
    +   ' ÷ '+qty(cfgN('weekly'))+' دزينة</div></div><div class="v">'+usd4(C.fixed)+'</div></div>'
    + '<div class="l tot"><div class="k">كلفة الدزينة <span class="sub">بدون امبلاج</span></div>'
    +   '<div class="v">'+usd4(r4(C.total-C.pack))+'</div></div>'
    + '<div class="l"><div class="k">+ الامبلاج</div><div class="v">'+usd4(C.pack)+'</div></div>'
    + '<div class="l tot"><div class="k">كلفة الدزينة <span class="sub">مع الامبلاج</span></div>'
    +   '<div class="v">'+usd4(C.total)+'</div></div>'
    + '<div class="l"><div class="k">كلفة الفردة</div><div class="v">'
    +   usd4(r4((CPACK?C.total:(C.total-C.pack))/12))+'</div></div>'
    + '</div></div>';
  h+= sec('سعر البيع والربح',null,null,null,'cash')
    + '<div class="card pad">'
    + '<div class="fld" style="margin-bottom:9px"><label>سعر بيع الدزينة $</label>'
    + '<input type="text" inputmode="decimal" autocomplete="off" value="'
    +   (CT.price==null?'':esc(CT.price))+'" oninput="onCPrice(this.value)"></div>'
    + '<div id="cprof" style="font-size:14px">'
    + (CT.price==null?'<span style="color:var(--mut)">أدخل سعر البيع لعرض الربح</span>'
       :('الربح بالدزينة <b class="'+((CT.price-C.total)<0?'neg':'pos')+'">'
         +usd4(r4(CT.price-C.total))+'</b> · بالفردة <b>'+usd4(r4((CT.price-C.total)/12))+'</b>'))
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="cReset()">تصفير</button>'
    + '<button class="btn" onclick="askSaveCost()">'
    + (CT.edit?'حفظ التعديل':'احفظ هذه الكلفة')+'</button></div></div>';
  var L=(ST.costs||[]).filter(function(x){ return match(x,['name','type','note']); })
        .slice().reverse();
  h+= sec('الكلف المحفوظة', L.length+' كلفة',null,null,'save')
    + searchBar('ابحث باسم الكلفة…')
    + '<div class="card">'+(L.length?('<div class="rows">'+L.map(function(x){
        var pf=(x.price==null||x.total==null)?null:r4(x.price-x.total);
        return '<div class="r">'
          + '<div class="chip">'+svg(saleIcon(x.type))+'</div>'
          + '<button class="mbtn" type="button" data-open="cost:'+esc(x.id)+'"'
          + ' onclick="loadCost(this.getAttribute(\'data-open\').slice(5))">'
          + '<div class="t">'+esc(x.name||'بلا اسم')+'</div>'
          + '<div class="s">'+esc(x.type||'')+(x.date?(' · '+dmy(x.date)):'')
          +   (x.note?(' · '+esc(x.note)):'')+'</div></button>'
          + '<div class="x"><div class="a">'+usd4(x.total)+'</div>'
          + '<div class="s">'+(pf==null?'—':('ربح '+usd4(pf)))+'</div></div>'
          + '<button class="ck" style="border:0;background:none;color:var(--mut);width:30px"'
          + ' onclick="rowMenu(\'cst\',\'' +esc(x.id)+ '\')" aria-label="خيارات">'
          + svg('dots',2.4)+'</button>'
          + '</div>'; }).join('')+'</div>')
      : emp('save','لا يوجد كلف محفوظة','وزّع الألوان في الأعلى واضغط «احفظ هذه الكلفة»'))+'</div>';
  return h;
}
/* صفحة إعدادات واحدة — بعدّادات */
/* مفتاح الإعداد ← ألوان الخيط الذي يغطّيها */
var PRICE_COLS = {
  priceBlack:['black'], priceWhite:['white'], priceNavy:['navy','jeans'],
  priceLight:['light'], priceGrey:['grey'], priceSpandex:['sp']
};
/* متوسط سعر الكيلو من كل فواتير الشراء — موزون بالكميات */
function yarnAvgOf(colKey){
  var m=(colKey==='sp')?yarnMat('سباندكس',''):yarnMat('خيط',yiColorName(colKey));
  var q=0, v=0, n=0, last=null, lastP=null;
  if(m) (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(m.id)) return;
    if(str(x.dir).indexOf('صادر')>-1) return;
    var p=Number(x.price||0), qq=Number(x.qty||0);
    if(p>0&&qq>0){
      q+=qq; v+=qq*p; n++;
      if(!last||str(x.date)>last){ last=str(x.date); lastP=p; }
    }
  });
  return { avg:q>0?r4(v/q):null, kg:r2(q), n:n, last:last, lastP:lastP };
}
/* تبويب صغير يفتح تحت السعر — يعرض المتوسط بلا لا يطلّعك من الصفحة */
var AVGOPEN='';
function togAvg(k){ AVGOPEN=(AVGOPEN===k?'':k); renderBody(); }
function avgPanel(fkey){
  var cols=PRICE_COLS[fkey];
  if(!cols) return '';
  var open=(AVGOPEN===fkey);
  var any=false, rows='';
  cols.forEach(function(c){
    var a=yarnAvgOf(c);
    if(a.avg==null) return;
    any=true;
    rows+='<div class="avr"><span>'+esc(c==='sp'?'سباندكس':yiColorName(c))+'</span>'
      + '<b>'+usd4(a.avg)+'</b>'
      + '<i>'+qty(a.kg)+' كغ · '+a.n+' شراء'+(a.last?(' · آخرها '+dmy(a.last)+' بـ'+usdP(a.lastP)):'')
      + '</i></div>';
  });
  var btn='<button type="button" class="avb'+(open?' on':'')+'"'
    + ' onclick="togAvg(\'' +fkey+ '\')" aria-label="متوسط سعر الشراء">'
    + svg('chart',2.2)+'</button>';
  var panel='';
  if(open){
    panel='<div class="avp">'
      + (any?(rows+'<div class="avh">هذا متوسط شرائك الفعلي من الفواتير. '
             +'الحاسبة  تستعمله تلقائياً بدل السعر اليدوي.</div>')
            :'<div class="avh">لا توجد فواتير شراء لهذا اللون بعد — '
             +'سجّل فاتورة خيط ليظهر المتوسط هنا.</div>')
      + '</div>';
  }
  return { btn:btn, panel:panel };
}

/* ══════════════════════════════════════════════════════════════
   حاسبة الطلبية — طلبية واحدة فيها أنواع وألوان مختلفة
   ─────────────────────────────────────────────────────────────
   الزبون يطلب مثلاً ٧٥ أبيض و٧٥ أسود و٧٥ مشكّل. بدل لا تحسب كل
   بند تلقائياً، منحط كل بند بسطر ومنجمع. كل بند له نوعه وطوله
   وتوزيع ألوانه الخاص — نفس منتقي الحاسبة الأساسية بالضبط.
   ══════════════════════════════════════════════════════════════ */
var ORD = null, ORDOPEN = 0;      /* أي بند مفتوح توزيعه */
function ordNew(){ return { name:'', lines:[ ordLine() ] }; }
function ordLine(){
  var mix={};
  COLORS.forEach(function(c,i){ mix[c[0]]=Number(MIX_DEF[i])||0; });
  var n=0; for(var k in mix) n+=mix[k];
  if(n!==12){ COLORS.forEach(function(c){ mix[c[0]]=0; }); mix.white=12; }
  return { kind:(CT?CT.kind:'رجالي'), len:(CT?CT.len:'قصير'),
           mix:mix, doz:null, price:null };
}
function ordInit(){ if(!ORD) ORD=ordNew(); }
function ordAdd(){ ordInit(); ORD.lines.push(ordLine()); ORDOPEN=ORD.lines.length-1; renderBody(); }
function ordDel(i){ ordInit(); ORD.lines.splice(i,1);
  if(!ORD.lines.length) ORD.lines.push(ordLine());
  if(ORDOPEN>=ORD.lines.length) ORDOPEN=ORD.lines.length-1;
  renderBody(); }
function ordOpen(i){ ORDOPEN=(ORDOPEN===i?-1:i); renderBody(); }
function ordSel(i,k,v){ ordInit(); var L=ORD.lines[i]; if(L){ L[k]=v; renderBody(); } }
function ordName(v){ ordInit(); ORD.name=str(v); }
function ordReset(){ ORD=ordNew(); ORDOPEN=0; renderBody(); toast('أُلغيت الطلبية'); }
/* توزيع ألوان البند — مثل cAdd بالحاسبة */
function ordMix(i,key,d){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  var v=Number(L.mix[key]||0)+d;
  if(v<0) v=0; if(v>24) v=24;
  L.mix[key]=v; renderBody();
}
function ordMixOne(i,key){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  COLORS.forEach(function(c){ L.mix[c[0]]=0; });
  L.mix[key]=12; renderBody();
}
function ordMixDef(i){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  COLORS.forEach(function(c,j){ L.mix[c[0]]=Number(MIX_DEF[j])||0; });
  renderBody();
}
/* الأرقام تتحدّث بلا لا نعيد رسم الصفحة — وإلا يظهر المؤشّر من
   الخانة بعد كل حرف وما تستطيع تكمّل الرقم. */
function ordNum(i,k,v){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  var n=parseNum(v);
  L[k]=(str(v).trim()===''||n==null)?null:n;
  ordPaint();
}
/* منجمّع الكتابات السريعة برسمة واحدة — لا نحسب مع كل ضغطة حرف */
var _ORDP=0;
function ordPaint(){
  if(_ORDP) return;
  _ORDP=1;
  var run=function(){ _ORDP=0; ordPaint_(); };
  if(window.requestAnimationFrame) requestAnimationFrame(run);
  else setTimeout(run,16);
}
function ordPaint_(){
  var T=ordTotals(), el;
  function set(id,txt){ var e=$(id); if(e) e.innerHTML=txt; }
  set('ordCost','$'+money(T.cost));
  set('ordDoz', qty(T.doz));
  set('ordUnit', T.doz>0?('$'+money4(T.unit)):'—');
  set('ordSale', T.sale>0?('$'+money(T.sale)):'—');
  set('ordProf', T.sale>0?usd(T.prof):'—');
  set('ordMarg', T.marg==null?'—':(T.marg+'٪'));
  ORD.lines.forEach(function(L,i){
    var c=ordCalc(L);
    set('oc'+i, usd(c.cost));
    set('os'+i, c.sale==null?'—':usd(c.sale));
    set('op'+i, c.prof==null?'—':usd(c.prof));
  });
}
function money4(x){ return (Number(x)||0).toLocaleString('en-US',
  {minimumFractionDigits:4, maximumFractionDigits:4}); }

function ordCalc(L){
  var C=costCalc(L.mix, L.kind+' '+L.len);
  var doz=Number(L.doz)||0;
  var cost=r2(C.total*doz);
  var sale=(L.price==null)?null:r2(Number(L.price)*doz);
  return { C:C, doz:doz, unit:C.total, cost:cost, sale:sale,
           prof:(sale==null)?null:r2(sale-cost), n:C.n };
}
function ordTotals(){
  ordInit();
  var t={ doz:0, cost:0, sale:0, prof:0, noPrice:0, badMix:0 };
  ORD.lines.forEach(function(L){
    var c=ordCalc(L);
    t.doz+=c.doz; t.cost+=c.cost;
    if(c.n!==12) t.badMix++;
    if(c.sale==null){ if(c.doz>0) t.noPrice++; }
    else { t.sale+=c.sale; t.prof+=c.prof; }
  });
  t.cost=r2(t.cost); t.sale=r2(t.sale); t.prof=r2(t.prof);
  t.unit = t.doz>0 ? r4(t.cost/t.doz) : 0;
  t.marg = t.sale>0 ? Math.round(t.prof/t.sale*100) : null;
  return t;
}
function ordMixTxt(L){
  var p=[];
  COLORS.forEach(function(c){ var q=Number(L.mix[c[0]]||0); if(q) p.push(c[1]+' '+q); });
  return p.length?p.join(' · '):'لم توزّع';
}

function scrOrder(){
  ordInit();
  var T=ordTotals();
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'cost\')">‹ رجوع للحاسبة</button>';

  h+='<div class="card pad"><div class="fld" style="margin:0">'
   + '<label>اسم الطلبية أو الزبون</label>'
   + '<input type="text" value="'+esc(ORD.name)+'" oninput="ordName(this.value)" '
   + 'placeholder="مثلاً: طلبية أبو خالد"></div></div>';

  h+='<div class="hero"><div class="lab">كلفة الطلبية كاملة</div>'
   + '<div class="val" id="ordCost">$'+money(T.cost)+'</div>'
   + '<div class="split">'
   + '<div><div class="k">الدزينات</div><div class="v" id="ordDoz">'+qty(T.doz)+'</div></div>'
   + '<div><div class="k">كلفة الدزينة</div><div class="v" id="ordUnit">'
   +   (T.doz>0?('$'+money4(T.unit)):'—')+'</div></div>'
   + '<div><div class="k">إجمالي البيع</div><div class="v" id="ordSale">'
   +   (T.sale>0?('$'+money(T.sale)):'—')+'</div></div>'
   + '</div></div>';

  h+='<div class="grid">'
   + kpi('ربح الطلبية','<span id="ordProf">'+(T.sale>0?usd(T.prof):'—')+'</span>',
         T.prof>=0?'pos':'neg',null,'chart')
   + kpi('هامش الربح','<span id="ordMarg">'+(T.marg==null?'—':(T.marg+'٪'))+'</span>',
         (T.marg!=null&&T.marg>=15)?'pos':'amb',null,'chart')
   + '</div>';

  if(T.badMix) h+='<div class="card pad" style="border-right:3px solid var(--amb)">'
    + '<div style="font-size:12.5px;color:var(--mut)">'+T.badMix
    + ' بند توزيع ألوانه ليس ١٢ فردة — افتح البند وصحّحه.</div></div>';
  if(T.noPrice) h+='<div class="fhint" style="padding:2px 4px 8px">'
    + T.noPrice+' بند بلا سعر بيع — الربح محسوب على الباقي فقط.</div>';

  h+=sec('بنود الطلبية', ORD.lines.length+' بند','أضف بند','ordAdd()','box');
  h+='<div class="card"><div class="sps">'+ORD.lines.map(function(L,i){
    var c=ordCalc(L), open=(ORDOPEN===i);
    var seg1='<div class="seg sm">'+CKIND.map(function(k){
      return '<button class="'+(k[0]===L.kind?'on':'')+'" onclick="ordSel('+i+',\'kind\',\''
        + k[0]+'\')">'+esc(k[0])+'</button>'; }).join('')+'</div>';
    var seg2='<div class="seg sm">'+CLEN.map(function(l){
      return '<button class="'+(l[0]===L.len?'on':'')+'" onclick="ordSel('+i+',\'len\',\''
        + l[0]+'\')">'+esc(l[0])+'</button>'; }).join('')+'</div>';
    var cells=COLORS.map(function(c2){
      var q=Number(L.mix[c2[0]]||0), g=c.C.per[c2[0]].g;
      return '<div class="cc'+(q?'':' z')+'">'
        + '<div class="h"><span class="sw" style="background:'+c2[2]+'"></span>'
        + '<span class="nm">'+esc(c2[1])+'</span>'
        + '<span class="w">'+(q?(g.toFixed(0)+' غ'):'')+'</span></div>'
        + '<div class="st"><button onclick="ordMix('+i+',\''+c2[0]+'\',-1)"'+(q?'':' disabled')
        + '>−</button><span class="q">'+q+'</span>'
        + '<button onclick="ordMix('+i+',\''+c2[0]+'\',1)">+</button></div></div>';
    }).join('');
    var quick=COLORS.map(function(c2){
      return '<button type="button" class="chp" onclick="ordMixOne('+i+',\''+c2[0]+'\')">'
        + esc(c2[1])+' كامل</button>'; }).join('')
      + '<button type="button" class="chp" onclick="ordMixDef('+i+')">التوزيع الافتراضي</button>';

    return '<div class="spr" style="flex-direction:column;align-items:stretch;gap:9px">'
     + '<div style="display:flex;align-items:center;gap:8px">'
     +   '<button class="lnk" style="flex:1;text-align:right" onclick="ordOpen('+i+')">'
     +     '<b>بند '+(i+1)+'</b>'
     +     '<span class="spu">'+esc(L.kind+' '+L.len)+' · '+esc(ordMixTxt(L))
     +       ' · كلفة الدزينة $'+money4(c.unit)+'</span></button>'
     +   '<button class="bkb" onclick="ordOpen('+i+')">'+(open?'إخفاء':'تعديل')+'</button>'
     +   '<button class="bkb" onclick="ordDel('+i+')">حذف</button>'
     + '</div>'
     + (open
        ? ('<div>'+seg1+seg2
           + '<div class="cmix sm">'+cells+'</div>'
           + '<div class="crem'+(c.n!==12?' bad':'')+'"><span>مجموع الفردات</span>'
           + '<span><b>'+c.n+'</b> من ١٢'
           + (c.n!==12?(' — '+(c.n>12?'زيادة ':'ناقص ')+Math.abs(12-c.n)):'')+'</span></div>'
           + '<div class="chps" style="margin:8px 0 0">'+quick+'</div>'
           + '<div class="fhint">وزن الدزينة '+c.C.W.toFixed(0)+' غ · '
           + 'خيط '+c.C.wY.toFixed(0)+' غ · سباندكس '+c.C.wSp.toFixed(0)+' غ'
           + (c.C.wPo>0?(' · بوليستر '+c.C.wPo.toFixed(0)+' غ'):'')+'</div>'
           + '</div>')
        : '')
     + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'
     +   '<input class="ordf" id="odz'+i+'" type="text" inputmode="decimal" '
     +     'enterkeyhint="done" placeholder="عدد الدزينات"'
     +     ' value="'+esc(L.doz==null?'':L.doz)+'"'
     +     ' oninput="ordNum('+i+',\'doz\',this.value)">'
     +   '<input class="ordf" id="opr'+i+'" type="text" inputmode="decimal" '
     +     'enterkeyhint="done" placeholder="سعر بيع الدزينة $"'
     +     ' value="'+esc(L.price==null?'':L.price)+'"'
     +     ' oninput="ordNum('+i+',\'price\',this.value)">'
     + '</div>'
     + '<div class="brk">'
     +   '<div class="l"><div class="k">كلفة البند</div>'
     +     '<div class="v" id="oc'+i+'">'+usd(c.cost)+'</div></div>'
     +   '<div class="l"><div class="k">بيع البند</div>'
     +     '<div class="v" id="os'+i+'">'+(c.sale==null?'—':usd(c.sale))+'</div></div>'
     +   '<div class="l"><div class="k">ربح البند</div>'
     +     '<div class="v" id="op'+i+'">'+(c.prof==null?'—':usd(c.prof))+'</div></div>'
     + '</div></div>';
  }).join('')+'</div>'
   + '<div class="pad" style="display:flex;gap:8px">'
   +   '<button class="btn" onclick="ordAdd()">+ بند</button>'
   +   '<button class="btn g" onclick="ordReset()">إلغاء</button>'
   + '</div></div>';

  /* نفس إعدادات الحاسبة — متاحة من هنا أيضاً */
  h+= sec('إعدادات الحاسبة','تنطبق على كل البنود',null,null,'tools')
    + '<div class="tiles">'
    + tile('cal','المصاريف الأسبوعية','go(\'cfgWeek\')',
        money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))+' $ بالأسبوع')
    + tile('thread','أسعار الخيوط','go(\'cfgYarn\')','٦ ألوان + سباندكس وبوليستر')
    + tile('scale','أوزان الدزينة','go(\'cfgWt\')','٨ أوزان','big')
    + '</div>';
  h+='<div class="fhint" style="padding:6px 4px">كلفة كل بند تُحتسب بنفس معادلة '
   + 'الحاسبة — الخيط بألوانه، والسباندكس والبوليستر، والمصاريف الثابتة، والامبلاج.</div>';
  return h;
}

/* عندما تفتح «أوزان الدزينة» من الحاسبة ونوعك محدّد، منعرضلك وزن نوعك فقط.
   WTONLY = مفتاح الوزن المطلوب، أو فارغاً = اعرض كلها. */
var WTONLY='';
function goWt(){ WTONLY=wKeyOf(ctType()); go('cfgWt'); }
function wtAll(){ WTONLY=''; renderBody(); }
function scrCfgG(gk){
  var G=CFGG[gk];
  var flt=(gk==='wt' && WTONLY)
    ? G.f.filter(function(f){ return f[1]===WTONLY; }) : G.f;
  if(!flt.length) flt=G.f;
  var G={ t:G.t, ic:G.ic, f:flt, all:G.f };
  var rows=G.f.map(function(f){
    var a=(gk==='yarn')?avgPanel(f[1]):'';
    return '<div class="spr"><div class="spl">'+esc(f[0])
      + (f[2]?('<span class="spu">'+esc(f[2])+'</span>'):'')+'</div>'
      + (a?a.btn:'')
      + spin(f[1], cfgN(f[1]), f[3], f[4], f[5], '', f[6])+'</div>'
      + (a?a.panel:'');
  }).join('');
  return '<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="go(\'cost\')">‹ رجوع للحاسبة</button>'
    + sec(G.t, (gk==='wt'&&WTONLY) ? ('وزن '+esc(ctType())) : (G.f.length+' قيمة'),
          null,null,G.ic)
    + '<div class="card"><div class="sps">'+rows+'</div>'
    + '<div class="pad"><button class="btn" onclick="saveCfgG(\'' +gk+ '\')">حفظ</button></div>'
    + '</div>'
    + ((gk==='wt'&&WTONLY)
       ? ('<button class="btn g" style="width:100%;margin-top:10px" onclick="wtAll()">'
          + 'عرض كل الأوزان الثمانية</button>')
       : '')
    + '<div class="prange" style="margin-top:12px;text-align:center">'
    + 'اضغط − أو + لتغيير الرقم · اضغط مطوّلاً للتغيير السريع · أو اضغط على الرقم واكتبه</div>';
}
function saveCfgG(gk){
  var G=CFGG[gk], pairs={};
  var F=(gk==='wt' && WTONLY)
    ? G.f.filter(function(f){ return f[1]===WTONLY; }) : G.f;
  if(!F.length) F=G.f;
  for(var i=0;i<F.length;i++){
    var k=F[i][1], n=spGet(k);
    if(n==null){ toast('رقم غير صالح: '+F[i][0]); return; }
    pairs[k]=n;
  }
  for(var k2 in pairs) ST.cost[k2]=pairs[k2];
  busy(true);
  srv('mutate',['cfg', 'settings', {pairs:pairs}], function(){ busy(false); toast('حُفظت '+G.t); go('cost'); }, function(e){ busy(false); fail(e); });
}
function askSaveCost(){
  var C=costCalc(CT.mix,ctType());
  if(C.n<=0){ toast('وزّع الفردات على الألوان أولاً'); return; }
  var old=CT.edit?findRec('cst',CT.edit):null;
  $('modal').innerHTML='<h3>'+(old?'تعديل الكلفة':'حفظ الكلفة')+'</h3>'
    + '<div class="fld"><label>اسم الكلفة *</label><input id="csName" type="text" value="'
    +   esc(old?old.name:'')+'" placeholder="مثلاً: رجالي أسود ١٢"></div>'
    + '<div class="fld"><label>ملاحظة</label><input id="csNote" type="text" value="'
    +   esc(old&&old.note?old.note:'')+'"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    + '<div class="l"><div class="k">'+esc(ctType())+' · '+C.n+' فردة</div>'
    +   '<div class="v">'+usd4(C.total)+'</div></div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doSaveCost()">حفظ</button></div>';
  $('mask').style.display='flex';
}
function doSaveCost(){
  var nm=$('csName').value.trim();
  if(!nm){ toast('اكتب اسم للكلفة'); $('csName').focus(); return; }
  var C=costCalc(CT.mix,ctType());
  var rec={ name:nm, date:today(), type:ctType(),
    black:Number(CT.mix.black||0), white:Number(CT.mix.white||0),
    navy:Number(CT.mix.navy||0), jeans:Number(CT.mix.jeans||0),
    light:Number(CT.mix.light||0), grey:Number(CT.mix.grey||0),
    spandexCost:C.sp, yarnCost:C.yarn, fixedCost:C.fixed, packCost:C.pack,
    total:C.total, price:CT.price, profit:(CT.price==null?null:r4(CT.price-C.total)),
    note:$('csNote').value.trim()||null };
  closeM();
  if(CT.edit){
    rec.id=CT.edit; localUpd('cst',rec); CT.edit=null;
    render(); enqueue('cst','update',rec); toast('حُفظ التعديل');
  } else {
    var tmp=localAdd('cst',rec); render();
    var wire=JSON.parse(JSON.stringify(rec)); if(isTmp(wire.id)) delete wire.id;
    Q.push({key:'cst',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
    toast('حُفظت الكلفة');
  }
}
function loadCost(id){
  var x=findRec('cst',id); if(!x) return;
  var t=str(x.type)||'رجالي';
  CT.kind='رجالي';
  for(var i=0;i<CKIND.length;i++) if(t.indexOf(CKIND[i][0])>-1) CT.kind=CKIND[i][0];
  CT.len=(t.indexOf('طويل')>-1)?'طويل':'قصير';
  CT.mix={ black:Number(x.black||0), white:Number(x.white||0), navy:Number(x.navy||0),
           jeans:Number(x.jeans||0), light:Number(x.light||0), grey:Number(x.grey||0) };
  CT.price=(x.price==null?null:Number(x.price));
  CT.edit=isTmp(id)?null:id;
  VIEW='cost'; render(); window.scrollTo(0,0);
  toast('فُتحت: '+(x.name||'كلفة'));
}
