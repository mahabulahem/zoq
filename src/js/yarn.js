/* ═════════════════ شراء الخيط ═════════════════ */
/* زر واحد يسجّل: مادة بالمستودع (إذا ليس موجودة) + حركة وارد + مصروف بالدولار.
   ومن أسعار الشراء نحسب **متوسط سعر الكيلو لكل لون**، والحاسبة تاخده
   تلقائيًا بدل السعر اليدوي. */
var YCOL = [
  ['black','أسود','#1b1b1b'], ['white','أبيض','#f4f4f4'], ['navy','كحلي','#1e2f5a'],
  ['jeans','جينز','#3c6ea5'], ['light','فواتح','#e6d5ae'], ['grey','رمادي','#8b8f96']
];
/* خيوط بسطر واحد بالفاتورة — بلا ألوان (v01.47) */

var YSKEYS = { sp:'سباندكس', poly:'بوليستر', ly:'ليكرا' };
/* أنواع الخيوط الخاصة بالفاتورة — لكل نوع ٣ أصناف (مثلاً ليكرا ٤٠ · ٣٠ · ١٤٠) */
var YGRP = [['sp','سباندكس','#c9b6e4'], ['poly','بوليستر','#a9c7d9'],
            ['ly','ليكرا','#e7b7cf'], ['mx','متنوع','#d8c69c']];
var YGN = { sp:'سباندكس', poly:'بوليستر', ly:'ليكرا', mx:'متنوع' };
var YSLOTS = 3;
function matByName(n){
  n=str(n).trim(); var L=ST.materials||[];
  for(var i=0;i<L.length;i++) if(str(L[i].name).trim()===n) return L[i];
  return null;
}
/* آخر أسماء وأسعار الأصناف — محفوظة بالإعدادات «أصناف الخيط» */
function yvParse(){ var o={}; try{ o=JSON.parse(str(ST.yarnVars)||'{}')||{}; }catch(e){ o={}; } return o; }
function yiSlots(g, saved){
  var a=[];
  for(var i=0;i<YSLOTS;i++){ var s=(saved&&saved[i])||{};
    a.push({ n:str(s.n), w:null, p:(Number(s.p)>0?Number(s.p):null) }); }
  return a;
}
/* اسم المادة بالمستودع لكل لون/نوع */
function yarnName(kind,color){
  if(kind==='سباندكس'||kind==='بوليستر'||kind==='ليكرا') return kind;
  return 'خيط '+color;
}
function yarnMat(kind,color){
  var n=yarnName(kind,color);
  var L=ST.materials||[];
  for(var i=0;i<L.length;i++) if(str(L[i].name).trim()===n) return L[i];
  return null;
}
/* متوسط سعر الكيلو من حركات الشراء — وإذا لا يوجد، سعر المادة المسجّل.
   ─────────────────────────────────────────────────────────────
   كان كل نداء يمسح كل حركات المستودع من أول لآخر. وحاسبة الطلبية
   تنده عليه ٨ مرات لكل بند — فمع كم بند وكم ألف حركة، الموبايل
   يعلق مع كل حرف تكتبه. صرنا نمسح الحركات مرة واحدة بالرسمة
   ومنبني جدول جاهز، ومنقرا منه. */
var _MAG=null, _MAGv=-1;
function matAgg(){
  if(_MAG && _MAGv===_RENDN) return _MAG;
  var agg={};
  (ST.matMoves||[]).forEach(function(x){
    if(str(x.dir).indexOf('صادر')>-1) return;
    var p=Number(x.price||0), qq=Number(x.qty||0);
    if(!(p>0 && qq>0)) return;
    var k=String(x.matId);
    if(!agg[k]) agg[k]={q:0,v:0};
    agg[k].q+=qq; agg[k].v+=qq*p;
  });
  _MAG=agg; _MAGv=_RENDN;
  return agg;
}
function matAvgPrice(id){
  var g=matAgg()[String(id)];
  if(g && g.q>0) return r4(g.v/g.q);
  var m=findRec('mat',id);
  return m?Number(m.price||0):0;
}
/* سعر اللون الذي تستعمله الحاسبة — محفوظ بالرسمة الوحدة */
var _YP={}, _YPv=-1;
function yarnPrice(key){
  if(_YPv!==_RENDN){ _YP={}; _YPv=_RENDN; }
  if(_YP[key]) return _YP[key];
  var r=yarnPrice_(key); _YP[key]=r; return r;
}
function yarnPrice_(key){
  var map={ black:['خيط','أسود'], white:['خيط','أبيض'], navy:['خيط','كحلي'],
            jeans:['خيط','جينز'], light:['خيط','فواتح'], grey:['خيط','رمادي'],
            spandex:['سباندكس',''], poly:['بوليستر',''] };
  var m=map[key];
  if(m && !m[1]){
    /* سباندكس / بوليستر: متوسط كل أصنافه (سباندكس ٤٠، سباندكس ١٤٠ …) */
    var ag=matAgg(), q=0, vv=0;
    (ST.materials||[]).forEach(function(x){
      var nm=str(x.name).trim();
      if(nm!==m[0] && nm.indexOf(m[0]+' ')!==0) return;
      var g=ag[String(x.id)]; if(g){ q+=g.q; vv+=g.v; }
    });
    if(q>0) return { p:r4(vv/q), src:'المستودع' };
  }
  if(m){
    var mat=yarnMat(m[0],m[1]);
    if(mat){
      var p=matAvgPrice(mat.id);
      if(p>0) return { p:p, src:'المستودع' };
    }
  }
  var cfgKey={ black:'priceBlack', white:'priceWhite', navy:'priceNavy', jeans:'priceNavy',
               light:'priceLight', grey:'priceGrey', spandex:'priceSpandex',
               poly:'pricePoly' }[key];
  return { p:cfgN(cfgKey), src:'الإعدادات' };
}
/* ══════════ فاتورة شراء خيط ══════════
   سطر لكل لون: وزن بالكيلو وسعر الكيلو. الخصم ينوزّع على الألوان بالنسبة،
   فمتوسط سعر الكيلو يعكس الذي دفعتو فعليًا. وبتنسجّل تلات أشياء:
   حركة وارد بالمستودع لكل لون · مصروف بالدولار بالصافي · والفاتورة نفسها. */
var YI = null;      /* الفاتورة التي  تنكتب */
function yiNew(){
  var rows={}, i;
  for(i=0;i<YCOL.length;i++) rows[YCOL[i][0]]={ w:null, p:null };
  var sv=yvParse(), x={};
  YGRP.forEach(function(g){ x[g[0]]=yiSlots(g[0], sv[g[0]]); });
  return { date:today(), merchant:'', rows:rows, x:x, open:{},
           note:'', disc:null, paid:null, pmode:'', pcur:'$', prate:null, pmeth:'', pwal:'نقدي' };
}
/* كل أسطر الفاتورة: ألوان الخيط العادي، ثم أصناف كل نوع خاص */
function yiLines(){
  var L=YCOL.map(function(c){ return [c[0], c[1], c[2], '', 0]; });
  YGRP.forEach(function(g){
    var n=Math.max(YSLOTS, (YI&&YI.x&&YI.x[g[0]])?YI.x[g[0]].length:0);
    for(var i=0;i<n;i++) L.push([g[0]+':'+i, g[1], g[2], g[0], i]);
  });
  return L;
}
function yiRow(k){
  var s=String(k).split(':');
  if(s.length===2){
    var g=s[0], i=Number(s[1]);
    if(!YI.x) YI.x={};
    if(!YI.x[g]) YI.x[g]=yiSlots(g,null);
    if(!YI.x[g][i]) YI.x[g][i]={ n:'', w:null, p:null };
    return YI.x[g][i];
  }
  return YI.rows[k];
}
/* اسم السطر الكامل: «ليكرا ٤٠» — أو اسم اللون للخيط العادي */
function yiLabel(c){
  if(!c[3]) return c[1];
  var n=str(yiRow(c[0]).n).trim();
  return c[1]+(n?(' '+n):'');
}
function yiSetN(k,v){ yiRow(k).n=v; }
function yiTog(g,o){ if(YI){ YI.open=YI.open||{}; YI.open[g]=o; } }
/* يحوّل سجل فاتورة محفوظ لأسطر النموذج — يقرأ الأعمدة القديمة وعمود الأصناف */
function yiFromRec(v){
  var rows={};
  YCOL.forEach(function(c){
    rows[c[0]]={ w:(Number(v[c[0]+'W'])||null), p:(Number(v[c[0]+'P'])||null) }; });
  var x={};
  YGRP.forEach(function(g){ x[g[0]]=[];
    for(var i=0;i<YSLOTS;i++) x[g[0]].push({ n:'', w:null, p:null }); });
  function put(k,n,w,p){
    var a=x[k]; if(!a) return;
    for(var i=0;i<a.length;i++) if(!(Number(a[i].w)>0) && !str(a[i].n)){ a[i]={ n:n, w:w, p:p }; return; }
    a.push({ n:n, w:w, p:p });
  }
  ['sp','poly','ly'].forEach(function(k){
    var w=Number(v[k+'W'])||0, p=Number(v[k+'P'])||0;
    if(w>0||p>0) put(k,'',w||null,p||null);
  });
  var xl=[]; try{ xl=JSON.parse(str(v.xl)||'[]')||[]; }catch(e){ xl=[]; }
  xl.forEach(function(l){ put(str(l.k), str(l.n), Number(l.w)||null, Number(l.p)||null); });
  return { rows:rows, x:x };
}
function yiCalc(){
  var L=yiLines(), gross=0, any=0, kg=0;
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(w>0&&p>0){ gross+=w*p; any++; }
    if(w>0) kg+=w;
  });
  gross=r2(gross);
  var d=Number(YI.disc)||0;
  if(d<0) d=0;
  if(d>gross) d=gross;
  var net=r2(gross-d);
  var f=gross>0?(net/gross):1;      /* معامل الخصم — ينضرب بكل سعر */
  return { gross:gross, disc:r2(d), net:net, factor:f, lines:any, kg:r2(kg) };
}
/* يعبّي نموذج الفاتورة من سجل محفوظ — للتعديل */
function yiLoad(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var v=findRec('yinv',id);
  if(!v){ toast('لم أجد الفاتورة'); return; }
  var f=yiFromRec(v);
  YI={ edit:String(v.id), date:str(v.date)||today(), merchant:str(v.merchant),
       rows:f.rows, x:f.x, open:{},
       note:str(v.note), disc:(Number(v.disc)||null), discNote:str(v.discNote), paid:null };
  openYinv();
}
function openYinv(){
  if(!YI) YI=yiNew();
  var C=yiCalc();
  var rows=yiSections(C);
  var mlist=merchNames();
  $('modal').innerHTML='<h3>فاتورة شراء خيط</h3>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="yiDate" type="date" value="'+esc(YI.date)+'" onchange="YI.date=this.value"></div>'
    + '<div class="fld"><label>المورّد *</label>'
    +   '<input id="yiMerch" type="text" value="'+esc(YI.merchant)
    +   '" placeholder="اسم من اشتريت منه" oninput="YI.merchant=this.value">'
    +   (mlist.length?('<div class="chps">'+mlist.slice(0,8).map(function(n){
          return '<button type="button" class="chp'+(YI.merchant===n?' on':'')+'"'
            + ' onclick="yiMerch(this.getAttribute(\'data-v\'))" data-v="'+esc(n)+'">'
            + esc(n)+'</button>'; }).join('')+'</div>'):'')
    +   (mlist.length>8
         ? '<button type="button" class="chall" onclick="yiPickAll()">كل الموردين ('
           + mlist.length+')</button>' : '')
    +   '<div class="fhint">غير موجود؟ اكتب اسمه في الخانة وسنحفظه معك.</div>'
    + '</div>'
    + '<div class="fld"><label>الخيوط</label>'+rows+'</div>'
    + '<div class="fld"><label>ملاحظة</label>'
    +   '<input id="yiNote" type="text" value="'+esc(YI.note)
    +   '" placeholder="رقم الفاتورة، طريقة الدفع…" oninput="YI.note=this.value"></div>'
    + (YI.edit ? yiPaidBox() : yiPayBlock())
    + '<div class="fld"><label>الخصم $</label>'
    +   '<input id="yiDisc" type="text" inputmode="decimal" value="'
    +   esc(YI.disc==null?'':YI.disc)+'" placeholder="بدون خصم" oninput="yiSetDisc(this.value)">'
    +   '<div class="chps"><button type="button" class="chp" onclick="yiSetDisc(\'\',1)">'
    +   'بدون خصم</button></div></div>'
    + '<div class="fld"><label>ملاحظة الخصم</label>'
    +   '<input id="yiDiscNote" type="text" value="'+esc(str(YI.discNote))
    +   '" oninput="YI.discNote=this.value"></div>'
    + '<div class="brk" id="yiSum" style="border:1px solid var(--line);border-radius:12px;'
    +   'overflow:hidden">'+yiSumHtml(C)+'</div>'
    + '<div class="fhint">يُسجَّل: وارد في المستودع لكل لون + ذمّة للمورّد بالصافي '
    +   '+ الفاتورة في صفحة «فواتير الخيط». ويوزَّع الخصم على الألوان بالتناسب.</div>'
    + '<div class="mact"><button class="btn g" onclick="yiCancel()">إلغاء</button>'
    + '<button class="btn" onclick="doYinv()">تسجيل الفاتورة</button></div>';
  $('mask').style.display='flex';
}
function yiCard(c,C){
  var r=yiRow(c[0]);
  var w=Number(r.w)||0, p=Number(r.p)||0;
  var line=(w>0&&p>0)?r2(w*p*C.factor):0;
  var avg=yiAvg(c[0]);
  var nm=c[3]
    ? ('<input class="yinm" type="text" value="'+esc(str(r.n))+'" placeholder="'+esc(c[1])
       +' — الصنف '+(c[4]+1)+'" oninput="yiSetN(\''+c[0]+'\',this.value)">')
    : ('<span class="yin">'+esc(c[1])+'</span>');
  return '<div class="yir'+((w>0&&p>0)?' on':'')+'">'
    + '<div class="yih"><span class="sw" style="background:'+c[2]+'"></span>'+nm
    + '<span class="yiv">'+(line?('<bdi dir="ltr">$'+money(line)+'</bdi>'):'')+'</span></div>'
    + '<div class="yig">'
    +   '<div class="yif"><label>الوزن</label>'+yiSpin(c[0],'w',r.w,'كغ',1)+'</div>'
    +   '<div class="yif"><label>سعر الكيلو</label>'+yiSpin(c[0],'p',r.p,'$',0.05)+'</div>'
    + '</div>'
    + (avg!=null?('<div class="yia">متوسط شرائك: <bdi dir="ltr">$'+money(avg)+'</bdi> للكيلو</div>'):'')
    + '</div>';
}
function yiSecKg(L){
  var kg=0; L.forEach(function(c){ var w=Number(yiRow(c[0]).w)||0; if(w>0) kg+=w; });
  return kg>0?(qty(r2(kg))+' كغ'):'';
}
/* أقسام الفاتورة: خيط عادي (ألوان) + سباندكس + بوليستر + ليكرا + متنوع — كلها بنفس الفاتورة */
function yiSections(C){
  var L=yiLines(), op=YI.open||{};
  function sec(g,title,lines,open){
    return '<details class="yisec"'+(open?' open':'')+' ontoggle="yiTog(\''+g+'\',this.open)">'
      + '<summary><span>'+esc(title)+'</span><i>'+yiSecKg(lines)+'</i></summary>'
      + '<div class="yil">'+lines.map(function(c){ return yiCard(c,C); }).join('')+'</div></details>';
  }
  var cols=L.filter(function(c){ return !c[3]; });
  var h=sec('c','خيط عادي — الألوان',cols,(op.c!==undefined)?op.c:true);
  YGRP.forEach(function(g){
    var gl=L.filter(function(c){ return c[3]===g[0]; });
    var has=gl.some(function(c){ return Number(yiRow(c[0]).w)>0; });
    h+=sec(g[0],g[1],gl,(op[g[0]]!==undefined)?op[g[0]]:has);
  });
  return h;
}
function yiSumHtml(C){
  return '<div class="l"><div class="k">مجموع الأسطر<div class="sub">'
    + C.lines+' لون · '+qty(C.kg)+' كغ</div></div>'
    + '<div class="v">'+usdi(C.gross)+'</div></div>'
    + '<div class="l"><div class="k">الخصم</div><div class="v">'
    + (C.disc?('−'+usdi(C.disc)):'—')+'</div></div>'
    + '<div class="l tot"><div class="k">إجمالي الفاتورة</div>'
    + '<div class="v">'+usdi(C.net)+'</div></div>'
    + '<div class="l"><div class="k">متوسط سعر الكيلو في هذه الفاتورة</div>'
    + '<div class="v">'+(C.kg?usd4(r4(C.net/C.kg)):'—')+'</div></div>'
    + yiPaySum(C);
}
/* ═══ الدفع مع الفاتورة — مبلغ وعملة وطريقة ومحفظة (v01.47) ═══ */
function yiPaidUsd(){
  if(!YI || YI.edit || !YI.pmode) return 0;
  var a=Number(YI.paid)||0; if(a<=0) return 0;
  if(YI.pcur==='ل.س'){ var rt=Number(YI.prate)||Number(ST.rate)||0; return rt?r2(a/rt):0; }
  return r2(a);
}
function yiPaySum(C){
  var pu=yiPaidUsd(); if(!pu) return '';
  return '<div class="l"><div class="k">الدفعة مع الفاتورة'
    + (YI.pcur==='ل.س'?('<div class="sub">'+qty(Number(YI.paid)||0)+' ل.س</div>'):'')+'</div>'
    + '<div class="v">'+usdi(pu)+'</div></div>'
    + '<div class="l"><div class="k">الباقي ذمّة للمورّد</div>'
    + '<div class="v">'+usdi(r2(Math.max(C.net-pu,0)))+'</div></div>';
}
function yiPayMode(m){
  YI.pmode=m;
  if(m==='full'){ YI.pcur='$'; YI.paid=r2(yiCalc().net); }
  if(m==='') YI.paid=null;
  openYinv();
}
function yiPayBlock(){
  var m=YI.pmode||'';
  var B=[['','لم أدفع شيئاً'],['part','دفعة على الحساب'],['full','سدّدتها كاملة']];
  var h='<div class="fld"><label>الدفع مع الفاتورة</label>'
    + '<div class="seg" style="margin:0">'+B.map(function(b){
        return '<button type="button" class="'+(m===b[0]?'on':'')+'" onclick="yiPayMode(\''+b[0]+'\')">'
          + esc(b[1])+'</button>'; }).join('')+'</div>';
  if(m){
    h+='<div style="display:flex;gap:8px;margin-top:8px">'
      + '<input id="yiPaid" type="text" inputmode="decimal" style="flex:2;min-width:0" value="'
      +   esc(YI.paid==null?'':YI.paid)+'" placeholder="المبلغ المدفوع" oninput="yiSetPaid(this.value)">'
      + '<select style="flex:1;min-width:0" onchange="YI.pcur=this.value;openYinv()">'
      +   ['$','ل.س'].map(function(c){ return '<option'+(YI.pcur===c?' selected':'')+'>'+c+'</option>'; }).join('')
      + '</select></div>'
      + (YI.pcur==='ل.س'
         ? ('<input type="text" inputmode="decimal" style="margin-top:8px" value="'
            + esc(YI.prate==null?(ST.rate||''):YI.prate)+'" placeholder="سعر الدولار"'
            + ' oninput="YI.prate=parseNum(this.value);yiRefresh()">') : '')
      + '<div style="display:flex;gap:8px;margin-top:8px">'
      +   '<input type="text" style="flex:1;min-width:0" value="'+esc(YI.pmeth||'')
      +   '" placeholder="طريقة الدفع (اختياري)" oninput="YI.pmeth=this.value">'
      +   '<select style="flex:1;min-width:0" onchange="YI.pwal=this.value">'
      +     ['نقدي','شام كاش'].map(function(c){
              return '<option'+((YI.pwal||'نقدي')===c?' selected':'')+'>'+c+'</option>'; }).join('')
      +   '</select></div>'
      + '<div class="fhint">تُسجَّل دفعة مستقلة على هذه الفاتورة في صفحة المورّد، ويبقى الباقي ذمّةً عليك.</div>';
  }
  return h+'</div>';
}
function yiFill(o){
  var kinds=[], xl=[];
  YCOL.forEach(function(c){
    var r=YI.rows[c[0]], ok=(Number(r.w)>0 && Number(r.p)>0);
    o[c[0]+'W']=ok?Number(r.w):null;
    o[c[0]+'P']=ok?Number(r.p):null;
    if(ok && kinds.indexOf('عادي')<0) kinds.push('عادي');
  });
  ['sp','poly','ly'].forEach(function(k){ o[k+'W']=null; o[k+'P']=null; });
  YGRP.forEach(function(g){
    var used=0;
    (YI.x&&YI.x[g[0]]||[]).forEach(function(r){
      if(Number(r.w)>0 && Number(r.p)>0){
        xl.push({ k:g[0], n:str(r.n).trim(), w:Number(r.w), p:Number(r.p) }); used=1; }
    });
    if(used) kinds.push(g[1]);
  });
  o.xl=xl.length?JSON.stringify(xl):null;
  o.kind=kinds.join('، ')||'عادي';
}
/* يحفظ أسماء الأصناف وآخر أسعارها لتظهر جاهزة بالفاتورة الجاية */
function yvRemember(){
  try{
    var prev=yvParse(), o={};
    YGRP.forEach(function(g){
      o[g[0]]=(YI.x&&YI.x[g[0]]||[]).slice(0,YSLOTS).map(function(r,i){
        var pv=(prev[g[0]]||[])[i]||{}, n=str(r.n).trim();
        var p=(Number(r.w)>0 && Number(r.p)>0)?Number(r.p)
             :((str(pv.n)===n && Number(pv.p)>0)?Number(pv.p):null);
        return { n:n, p:p };
      });
    });
    var txt=JSON.stringify(o);
    if(txt===str(ST.yarnVars)) return;
    ST.yarnVars=txt;
    srv('mutate',['cfg', 'setting', {key:'أصناف الخيط',value:txt}]);
  }catch(e){}
}
function yiSpin(k,f,val,unit,step){
  var id='yi-'+k+'-'+f;
  return '<div class="yisp">'
    + '<button type="button" onclick="yiStep(\'' +k+ '\',\'' +f+ '\',-'+step+')">−</button>'
    + '<div class="yiin"><input type="text" inputmode="decimal" id="'+id+'"'
    +   ' value="'+esc(val==null?'':val)+'" placeholder="0"'
    +   ' oninput="yiSet(\'' +k+ '\',\'' +f+ '\',this.value)">'
    + '<span>'+esc(unit)+'</span></div>'
    + '<button type="button" onclick="yiStep(\'' +k+ '\',\'' +f+ '\','+step+')">+</button>'
    + '</div>';
}

function yiMerch(n){ YI.merchant=n; openYinv(); }
/* قائمة كل الموردين بنافذة — عندما يكونوا كتار */
function yiPickAll(){
  var L=merchNames();
  var el=document.createElement('div');
  el.className='pkov'; el.id='pkov';
  el.innerHTML='<div class="pkbox"><div class="pkgrab"></div>'
    + '<div class="pkh"><div><h3>كل الموردين</h3></div>'
    + '<button class="pkx" type="button" onclick="pickClose()" aria-label="إغلاق">✕</button></div>'
    + '<input class="pkq" type="search" placeholder="ابحث…" oninput="pickFilter(this.value)"'
    + ' autocomplete="off">'
    + '<div class="pkls" id="pkls">'+L.map(function(n){
        return '<button type="button" class="pkli" data-v="'+esc(n)+'"'
          + ' onclick="pickClose();yiMerch(this.getAttribute(\'data-v\'))">'
          + esc(n)+'</button>'; }).join('')+'</div></div>';
  document.body.appendChild(el);
}
function yiSet(k,f,v){
  var r=yiRow(k);
  if(str(v).trim()===''){ r[f]=null; }
  else { var n=parseNum(v); if(n!=null&&n>=0) r[f]=n; }
  yiRefresh();
}
function yiStep(k,f,d){
  var r=yiRow(k);
  var n=r4((Number(r[f])||0)+d);
  if(n<0) n=0;
  r[f]=(n===0?null:n);
  var el=$('yi-'+k+'-'+f); if(el) el.value=(r[f]==null?'':r[f]);
  yiRefresh();
}
function yiSetPaid(v,clear){
  if(clear){ YI.paid=null; renderBody(); return; }
  var nn=parseNum(str(v));
  YI.paid=(nn==null||nn<=0)?null:nn;
  var el=$('yiSum'); if(el) el.innerHTML=yiSumHtml(yiCalc());
}
/* بوضع التعديل — ملخّص المسدّد على الفاتورة وزر دفعة جديدة */
function yiPaidBox(){
  var id=str(YI.edit), paid=0, n=0;
  (ST.merchPays||[]).forEach(function(x){
    if(str(x.invId).trim()!==id) return;
    paid+=mpUsd(x); n++;
  });
  var tot=r2(Number(yiCalc?0:0)||0);
  try{ var v=findRec('yinv',id); tot=r2(Number(v&&v.total)||0); }catch(e){}
  var left=r2(Math.max(tot-paid,0));
  return '<div class="fld"><label>حالة التسديد</label>'
   + '<div class="card pad" style="font-size:13px;line-height:1.9">'
   +   'المسدّد: <b>'+usd(r2(paid))+'</b>'+(n?(' · '+n+' دفعة'):'')+'<br>'
   +   'الباقي ذمّة: <b style="color:'+(left>0.005?'var(--red)':'var(--grn)')+'">'+usd(left)+'</b>'
   + '</div>'
   + '<button type="button" class="btn g" style="width:100%;margin-top:8px" '
   +   'onclick="yiAddPay()">سجّل دفعة على هذه الفاتورة</button>'
   + '<div class="fhint">الدفعات تُسجَّل كسجلات مستقلة — عدّلها أو احذفها من صفحة المورّد.</div></div>';
}
function yiAddPay(){
  var id=str(YI.edit), mr='';
  try{ var v=findRec('yinv',id); mr=str(v&&v.merchant); }catch(e){}
  closeM();
  openM('mpay', null, { merchant:mr, invId:id });
}

function yiSetDisc(v,clear){
  if(clear||str(v).trim()===''){ YI.disc=null; var e=$('yiDisc'); if(e) e.value=''; }
  else { var n=parseNum(v); YI.disc=(n==null?null:n); }
  yiRefresh();
}
/* منحدّث المجاميع بلا لا نعيد رسم النموذج — لتضل الخانة التي  يكتب فيها شغّالة */
function yiRefresh(){
  var C=yiCalc(), box=$('yiSum');
  if(YI && !YI.edit && YI.pmode==='full' && YI.pcur==='$'){
    YI.paid=r2(C.net);
    var pe=$('yiPaid'); if(pe && document.activeElement!==pe) pe.value=YI.paid;
  }
  if(box) box.innerHTML=yiSumHtml(C);
  var L=yiLines(), cards=document.querySelectorAll('#modal .yir');
  for(var i=0;i<L.length&&i<cards.length;i++){
    var r=yiRow(L[i][0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    var line=(w>0&&p>0)?r2(w*p*C.factor):0;
    cards[i].className='yir'+((w>0&&p>0)?' on':'');
    var v=cards[i].querySelector('.yiv');
    if(v) v.innerHTML=line?('<bdi dir="ltr">$'+money(line)+'</bdi>'):'';
  }
}
function yiCancel(){ closeM(); }
/* متوسط سعر الكيلو المسجّل لهاللون (من كل الفواتير والحركات) */
function yiAvg(k){
  var s=String(k).split(':'), m;
  if(s.length===2) m=matByName(yiLabel([k, YGN[s[0]], '', s[0], Number(s[1])]));
  else m=YSKEYS[k]?yarnMat(YSKEYS[k],''):yarnMat('خيط',yiColorName(k));
  if(!m) return null;
  var p=matAvgPrice(m.id);
  return p>0?p:null;
}
function yiColorName(k){
  for(var i=0;i<YCOL.length;i++) if(YCOL[i][0]===k) return YCOL[i][1];
  return k;
}
/* قائمة الفواتير — تظهر بصفحة المستودع */
function yinvBlock(){
  var R=periodRange(PERIOD);
  var L=(ST.yarnInv||[]).filter(function(x){
      return inRx(x,R) && match(x,['merchant','note','kind']); })
    .slice().sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var tot=r2(L.reduce(function(a,x){ return a+(Number(x.total)||0); },0));
  var kgs=r2(L.reduce(function(a,x){
    return a+yinvLines(x).reduce(function(b,y){ return b+y.w; },0); },0));
  var h=sec('فواتير شراء الخيط', L.length+' فاتورة',null,null,'sheet');
  if(!L.length) return h+'<div class="card">'
    + emp('sheet','لا توجد فواتير في هذه الفترة','اضغط + واختر «فاتورة شراء خيط»')+'</div>';
  /* المدفوع والباقي على كل فاتورة — من دفعات الموردين */
  var BM={}; yinvBatches(null).forEach(function(b){ BM[String(b.o.id)]=b; });
  var AT=mpTotals(null);
  h='<div class="grid">'
   + kpi('قيمة المشتريات', usd(tot),null,null,'wallet')
   + kpi('الكمية', qty(kgs)+' كغ',null,null,'scale')
   + kpi('دفعت للموردين', usd(AT.paid),null,
         AT.n+' فاتورة مشمولة','wallet')
   + kpi('باقي عليّ للموردين', usd(AT.left), AT.left>0.005?'neg':'pos',
         AT.open+' فاتورة مفتوحة','debt')
   + kpi('عدد الفواتير', L.length,null,null,'sheet')
   + kpi('متوسط الكيلو', kgs?usd4(r4(tot/kgs)):'—',null,null,'thread')
   + '</div>' + h;
  h+='<div class="card"><div class="rows">'+L.map(function(x){
    var ln=yinvLines(x);
    var kg=r2(ln.reduce(function(a,y){ return a+y.w; },0));
    var b=BM[String(x.id)];
    var old=!invNew(x);
    return '<button class="r" type="button" onclick="openYinv1(\'' +esc(x.id)+ '\')">'
      + '<div class="chip"'+(b&&b.left<=0.005?' style="color:var(--grn)"':'')+'>'
      +   svg('thread')+'</div>'
      + '<div class="m"><div class="t">'+esc(x.merchant||'—')
      +   (old?'' : (b && b.left<=0.005
            ? ' <span class="pill ok">مسدّدة</span>'
            : ' <span class="pill bad">باقي '+usd(b?b.left:0)+'</span>'))+'</div>'
      + '<div class="s">'+dmy(x.date)+' · '+qty(kg)+' كغ'
      +   (Number(x.disc)?(' · خصم '+money(x.disc)+'$'):'')
      +   (old ? ' · سُجّلت مصروف وقتها'
             : (b?(' · دفعت '+usd(b.paid)+' من '+usd(b.tot)):''))+'</div></div>'
      + '<div class="a out">−$'+money(x.total)+'</div></button>'; }).join('')
   + '</div></div>'
   + '<div class="fhint" style="padding:6px 4px">اضغط على الفاتورة لعرض تفاصيلها '
   + 'والسداد عليها. وكل دفعاتك للموردين مجموعة في صفحة <b>الزبائن ← دفعات الموردين</b>.</div>';
  return h;
}
/* ── التسجيل ── */
function doYinv(){
  var C=yiCalc();
  var name=str(YI.merchant).trim();
  if(!name){ toast('اكتب اسم المورّد'); var e=$('yiMerch'); if(e) e.focus(); return; }
  if(!C.lines){ toast('املأ الوزن والسعر عند لون واحد على الأقل'); return; }
  var L=yiLines(), bad='';
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(w>0 && !(p>0)) bad=bad||yiLabel(c);
  });
  if(bad){ toast('ناقص وزن أو سعر عند: '+bad); return; }
  if(C.net<=0){ toast('إجمالي الفاتورة صفر'); return; }
  var d=str(YI.date)||today();
  var note=str(YI.note).trim()||null;
  var YIPAID=YI.edit?0:(YI.pmode?(Number(YI.paid)||0):0);
  if(YI.pmode && !YI.edit && !(YIPAID>0)){ toast('اكتب مبلغ الدفعة أو اختر «لم أدفع شيئاً»'); return; }
  if(YI.pmode && !YI.edit && YI.pcur==='ل.س' && !(Number(YI.prate)||Number(ST.rate))){
    toast('اكتب سعر الدولار للدفعة بالليرة'); return; }
  if(yiPaidUsd()>C.net+0.005){ toast('الدفعة أكبر من إجمالي الفاتورة'); return; }
  var YPAY={ cur:(YI.pcur==='ل.س'?'ل.س':'$'),
             rate:(YI.pcur==='ل.س'?(Number(YI.prate)||Number(ST.rate)||null):null),
             method:(str(YI.pmeth).trim()||null), wal:(YI.pwal||'نقدي') };

  /* ═══ تعديل فاتورة موجودة ═══
     منعدّل سطر الفاتورة فقط. حركات المستودع سُجّلت وقتها بأوزانها،
     وما منلمسها لحالنا — لأنه ممكن يكون استهلك منها إنتاج. فإذا
     تغيّرت الأوزان منقول للمستخدم بالضبط لا تغيّر ليصحّحها بإيده. */
  if(YI.edit){
    var oldRec=findRec('yinv',YI.edit);
    if(!oldRec){ toast('لم أجد الفاتورة'); return; }
    var chg=[], OF=yiFromRec(oldRec);
    L.forEach(function(c){
      var r=yiRow(c[0]);
      var s=String(c[0]).split(':');
      var orw=(s.length===2)?((OF.x[s[0]]||[])[Number(s[1])]||{}):(OF.rows[c[0]]||{});
      var nw=Number(r.w)||0, ow=Number(orw.w)||0;
      if(Math.abs(nw-ow)>0.001) chg.push(yiLabel(c)+': '+qty(ow)+' ← '+qty(nw)+' كغ');
    });
    var msg='تعديل فاتورة '+name+'\n\n'
      + 'الإجمالي: '+usd(Number(oldRec.total)||0)+' ← '+usd(C.net)+'\n';
    if(chg.length) msg+='\n⚠ الأوزان تغيّرت:\n' + chg.join('\n')
      + '\n\nحركات المستودع لا تُعدَّل تلقائياً — صحّحها من '
      + '«المستودع ← مواد خام» بعد الحفظ.\n';
    if(!window.confirm(msg+'\nهل أنت متأكد؟')) return;

    var up=JSON.parse(JSON.stringify(oldRec));
    up.date=d; up.merchant=name;
    up.gross=C.gross; up.disc=C.disc||null; up.total=C.net; up.note=note;
    up.discNote=(C.disc && str(YI.discNote).trim())?str(YI.discNote).trim():null;
    yiFill(up);
    yvRemember();
    closeM();
    undoPush({act:'update',key:'yinv',id:up.id,
      rec:JSON.parse(JSON.stringify(oldRec)), lab:'تعديل فاتورة '+name});
    localUpd('yinv',up); enqueue('yinv','update',up);
    YI=null; if(VIEW==='mtc') render(); else { YINV=up.id; VIEW='yinv1'; render(); }
    toast('عُدّلت الفاتورة ✓');
    return;
  }
  yvRemember();
  var inv={ date:d, merchant:name, kind:'',
            gross:C.gross, disc:C.disc||null, total:C.net, note:note,
            discNote:(C.disc && str(YI.discNote).trim())?str(YI.discNote).trim():null };
  yiFill(inv);
  closeM();
  busy(true);
  /* المواد الذي ما زال ليس معرّفة بالمستودع نعملها أول، وبعدين حركات الوارد */
  var need=[], plan=[];
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(!(w>0&&p>0)) return;
    var sg=c[3]?YGN[c[3]]:'';
    var mname=c[3]?yiLabel(c):('خيط '+yiColorName(c[0]));
    var mat=c[3]?matByName(mname):yarnMat('خيط',yiColorName(c[0]));
    var eff=r4(p*C.factor);         /* السعر بعد توزيع الخصم */
    plan.push({ name:mname, matId:mat?mat.id:null, w:w, price:eff, label:c[1],
                cat:(sg||'خيط') });
    if(!mat) need.push(plan[plan.length-1]);
  });
  function finish(){
    var t0=localAdd('yinv',inv);
    var w0=JSON.parse(JSON.stringify(inv));
    if(isTmp(w0.id)) delete w0.id;
    Q.push({key:'yinv',act:'add',rec:w0,tmpId:t0});
    plan.forEach(function(pl){
      var mv={ date:d, matId:pl.matId, dir:'وارد — شراء', qty:pl.w, price:pl.price,
               note:'فاتورة '+name+(note?(' · '+note):'') };
      var tm=localAdd('mmov',mv);
      var wm=JSON.parse(JSON.stringify(mv));
      if(isTmp(wm.id)) delete wm.id;
      Q.push({key:'mmov',act:'add',rec:wm,tmpId:tm});
    });
    /* الدفعة التي دفعها مع الفاتورة — إن وجدت */
    var pd=Number(YIPAID)||0;
    if(pd>0){
      var mp={ date:d, merchant:name, invId:String(t0),
               amount:pd, cur:YPAY.cur, rate:YPAY.rate,
               method:YPAY.method, note:'دفعة مع الفاتورة', wal:YPAY.wal };
      var tp=localAdd('mpay',mp);
      var wp=JSON.parse(JSON.stringify(mp));
      if(isTmp(wp.id)) delete wp.id;
      Q.push({key:'mpay',act:'add',rec:wp,tmpId:tp});
    }
    setSync(); pump();
    busy(false);
    YI=null;
    if(VIEW==='mtc') render(); else { YINV=t0; VIEW='yinv1'; render(); window.scrollTo(0,0); }
    toast('سُجّلت الفاتورة — '+usd(C.net));
  }
  if(!need.length){ finish(); return; }
  /* نعمل المواد الناقصة واحدة واحدة ومنستنى معرّفاتها من السيرفر */
  var k=0;
  function nextMat(){
    if(k>=need.length){ finish(); return; }
    var pl=need[k++];
    var rec={ name:pl.name, cat:(pl.cat||'خيط'), unit:'كغ',
              open:0, price:pl.price, minQty:null, note:null };
    srv('mutate',['mat', 'add', rec], function(j){
        var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
        if(res.id==null){ matFail({message:'لم يُرجَع رقم للمادة '+pl.name}); return; }
        rec.id=res.id;
        (ST.materials=ST.materials||[]).push(rec);
        pl.matId=rec.id;
        nextMat();
      }, matFail);
  }
  /* إذا ما انحفظت مادة جديدة: الفاتورة ما بتضيع — منرجع نفتحها متل ما كانت */
  function matFail(e){ busy(false); fail(e); try{ openYinv(); }catch(e2){} }
  nextMat();
}
/* ── صفحة الفاتورة (عرض · طباعة · PDF) ── */
var YINV=null;
function openYinv1(id){ YINV=id; VIEW='yinv1'; render(); window.scrollTo(0,0); }
/* حذف فاتورة — منبيّن لن يصير قبل أن نحذف */
function yiDel(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var v=findRec('yinv',id); if(!v) return;
  var b=yinvBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var msg='حذف فاتورة '+str(v.merchant)+' — '+usd(v.total)+'\n\n';
  if(b && b.paid>0.005)
    msg+='⚠ مدفوع عليها '+usd(b.paid)+'. الدفعات لا تُحذف، بل ستتحوّل '
       + '«على الحساب» وتتوزّع على فواتير أخرى مفتوحة.\n\n';
  msg+='⚠ حركات المستودع التي سُجّلت مع الفاتورة لا تُحذف تلقائياً — '
     + 'أزلها من «المستودع ← مواد خام» إذا تريد.\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  undoPush({act:'delete',key:'yinv',id:id,
    rec:JSON.parse(JSON.stringify(v)), lab:'حذف فاتورة '+str(v.merchant)});
  localDel('yinv',id); enqueue('yinv','delete',{id:id});
  YINV=null; go('wh'); toast('حُذفت الفاتورة');
}
function yinvRec(id){
  var L=ST.yarnInv||[];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) return L[i];
  return null;
}
function yinvLines(v){
  var out=[];
  YCOL.forEach(function(c){
    var w=Number(v[c[0]+'W'])||0, p=Number(v[c[0]+'P'])||0;
    if(w>0&&p>0) out.push({ n:c[1], w:w, p:p, v:r2(w*p) });
  });
  ['sp','poly','ly'].forEach(function(k){
    var sw=Number(v[k+'W'])||0, sp=Number(v[k+'P'])||0;
    if(sw>0&&sp>0) out.push({ n:YSKEYS[k], w:sw, p:sp, v:r2(sw*sp) });
  });
  var xl=[]; try{ xl=JSON.parse(str(v.xl)||'[]')||[]; }catch(e){ xl=[]; }
  xl.forEach(function(l){
    var w=Number(l.w)||0, p=Number(l.p)||0;
    if(w>0&&p>0) out.push({ n:(YGN[l.k]||'خيط')+(str(l.n).trim()?(' '+str(l.n).trim()):''), w:w, p:p, v:r2(w*p) });
  });
  return out;
}
function scrYinv1(){
  var v=yinvRec(YINV);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  if(!v) return back+'<div class="card">'+emp('sheet','لم أجد الفاتورة','قد حُذفت')+'</div>';
  var L=yinvLines(v);
  var kg=r2(L.reduce(function(a,x){ return a+x.w; },0));
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'wh\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printRcpt()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;justify-content:center;'
    +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareRcpt()">'
    +   svg('pdf',2.1)+'<span>مشاركة PDF</span></button>'
    + '</div>'
    + (canEdit()
       ? ('<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
          + '<button class="btn g" style="flex:1;padding:9px 12px;font-size:13.5px" '
          +   'onclick="yiLoad(\''+esc(v.id)+'\')">'+svg('edit')+' تعديل الفاتورة</button>'
          + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px;'
          +   'color:var(--red)" onclick="yiDel(\''+esc(v.id)+'\')">حذف</button>'
          + '</div>'
          + (str(v.date) < invFrom()
             ? ('<div class="card pad noprint" style="margin-bottom:14px;'
                + 'border:1px solid var(--amb)">'
                + '<div style="font-size:13px;line-height:1.9;color:var(--mut)">'
                + (invOpenIds()[String(v.id)]
                   ? 'هذه الفاتورة <b style="color:var(--ink)">مفتوحة كذمّة</b> — '
                     + 'تظهر في ذمم الموردين ويمكنك السداد عليها.'
                   : 'هذه الفاتورة من قبل <b style="color:var(--ink)">'+esc(dmy(invFrom()))
                     + '</b>، فيعدّها البرنامج مدفوعة (كان يُسجَّل معها مصروف بقيمتها). '
                     + 'إذا كانت ما تزال في ذمّتك للمورّد فافتحها كذمّة وسيُستبعد مصروفها.')
                + '</div>'
                + '<button class="btn'+(invOpenIds()[String(v.id)]?' g':'')
                +   '" style="width:100%;margin-top:10px" '
                +   'onclick="invReopen(\''+esc(v.id)+'\')">'
                +   (invOpenIds()[String(v.id)]
                      ? 'أعدها «مسدّدة»' : 'افتحها كذمّة على المعمل')
                + '</button></div>')
             : ''))
       : '');
  RCPT = {
    kind:'yinv', id:v.id,
    title:'فاتورة شراء خيط',
    no: str(v.id).slice(-6),
    date: v.date,
    partyLabel:'اشترينا من السّادة',
    party: str(v.merchant),
    lead:'تفاصيل البضاعة المستلمة:',
    info: L.map(function(x){
      return [x.n, qty(x.w)+' كغ × '+usdP(x.p)+' = '+usdP(x.v)]; })
      .concat(v.note?[['ملاحظات', str(v.note)]]:[])
      .concat((Number(v.disc)&&str(v.discNote).trim())?[['تفاصيل الخصم', str(v.discNote).trim()]]:[]),
    sums: [['إجمالي الأسطر', usdP(v.gross), 0]]
      .concat(Number(v.disc)?[['الخصم', '−'+usdP(v.disc), 0]]:[])
      .concat([['إجمالي الفاتورة', usdP(v.total), 1],
               ['متوسط سعر الكيلو', kg?usdP(r4(Number(v.total)/kg)):'—', 0]]),
    sign: ['توقيع المستلِم','توقيع البائع'],
    fileParty: str(v.merchant)
  };
  /* حالة السداد — تظهر بالشاشة فقط، لا تنطبع مع الفاتورة */
  (function(){
    var bb=yinvBatches(null).filter(function(x){ return String(x.o.id)===String(v.id); })[0];
    if(!bb){
      h+='<div class="card pad noprint" style="margin-bottom:14px">'
       + '<div style="font-size:13px;color:var(--mut);line-height:1.9">'
       + 'هذه الفاتورة سُجّل معها مصروف بقيمتها وقتها — فيعدّها البرنامج مدفوعة، '
       + 'وليست لها ذمّة مفتوحة.</div></div>';
      return;
    }
    var pct = bb.tot>0 ? Math.round(bb.paid/bb.tot*100) : 0;
    h+='<div class="card pad noprint" style="margin-bottom:14px">'
     + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;'
     +   'overflow:hidden;margin-bottom:10px">'
     + '<div class="l"><div class="k">إجمالي الفاتورة</div>'
     +   '<div class="v">'+usdP(bb.tot)+'</div></div>'
     + '<div class="l"><div class="k">المدفوع</div>'
     +   '<div class="v" style="color:var(--grn)">'+usdP(bb.paid)+'</div></div>'
     + '<div class="l"><div class="k">الباقي ذمّة</div>'
     +   '<div class="v" style="color:'+(bb.left>0.005?'var(--red)':'var(--grn)')+'">'
     +   usdP(bb.left)+'</div></div>'
     + '</div>'
     + '<div class="bar"><i style="width:'+pct+'%;background:var(--grn)"></i></div>'
     + '<div class="fhint" style="margin-top:6px">سُدّد '+pct+'٪ من الفاتورة</div>'
     + (bb.left>0.005 && canAdd()
        ? ('<button class="btn" style="width:100%;margin-top:10px" '
           + 'onclick="openM(\'mpay\',null,{merchant:\''
           +   esc(str(v.merchant)).replace(/'/g,"\\'")+'\',invId:\''+esc(v.id)+'\'})">'
           + 'سدّد '+usd(bb.left)+'</button>')
        : '');
    var PL=(ST.merchPays||[]).filter(function(x){
        return String(x.invId).trim()===String(v.id); })
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(PL.length) h+='<div class="fhint" style="margin-top:10px;line-height:1.9">'
      + '<b>الدفعات:</b><br>'
      + PL.map(function(x){
          return dmy(x.date)+' — '+usd(mpUsd(x))
            + (str(x.cur)==='ل.س'?(' ('+qty(Number(x.amount)||0)+' ل.س)'):'')
            + (x.method?(' · '+esc(str(x.method))):''); }).join('<br>')
      + '</div>';
    h+='</div>';
  })();
  h+='<div id="invoice" class="inv">';
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">فاتورة شراء خيط</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(RCPT.no)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(v.date))+'</div></div></div>';
  h+='<div class="invsec"><div class="invlbl">اشترينا من السّادة</div>'
   + '<div class="invcust">'+esc(v.merchant)+'</div>'
   + '<div class="invitem">'+esc(str(v.kind)==='سباندكس'?'سباندكس':'خيط')
   + ' · '+qty(kg)+' كغ</div></div>';
  /* الفاتورة بأعمدة: اللون · الوزن · سعر الكيلو · إجمالي السطر */
  h+='<table class="invt2 invg"><thead><tr>'
   + '<th>اللون / النوع</th><th class="n">الوزن (كغ)</th>'
   + '<th class="n">سعر الكيلو $</th><th class="n">الإجمالي $</th></tr></thead><tbody>'
   + L.map(function(x){
       return '<tr><td>'+esc(x.n)+'</td>'
         + '<td class="n"><bdi dir="ltr">'+esc(qty(x.w))+'</bdi></td>'
         + '<td class="n"><bdi dir="ltr">'+esc(usdP(x.p))+'</bdi></td>'
         + '<td class="n"><bdi dir="ltr">'+esc(usdP(x.v))+'</bdi></td></tr>';
     }).join('')
   + '<tr class="tot"><td>الإجمالي</td>'
   + '<td class="n"><bdi dir="ltr">'+esc(qty(kg))+'</bdi></td>'
   + '<td class="n"><bdi dir="ltr">'+esc(kg?usdP(r4(Number(v.gross)/kg)):'—')+'</bdi></td>'
   + '<td class="n"><bdi dir="ltr">'+esc(usdP(v.gross))+'</bdi></td></tr>'
   + '</tbody></table>'
   + (v.note?('<div class="invnote">ملاحظات: '+esc(str(v.note))+'</div>'):'');
  h+='<div class="invsum">'+RCPT.sums.map(function(r){
      return '<div class="invrow'+(r[2]?' tot':'')+'"><span>'+esc(r[0])+'</span>'
        + '<b>'+esc(r[1])+'</b></div>'; }).join('')+'</div>';
  h+='<div class="invsig"><div><div class="sigl"></div>توقيع المستلِم</div>'
   + '<div><div class="sigl"></div>توقيع البائع</div></div>';
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div></div>';
  h+='</div>';
  return h;
}
/* ── نموذج شراء الخيط ── */
var YB={ kind:'خيط', color:'أسود' };
function openBuyYarn(){
  var kb=['خيط','سباندكس'].map(function(k){
    return '<button type="button" class="'+(YB.kind===k?'on':'')+'" '
      + 'onclick="ybKind(\'' +k+ '\')">'+esc(k)+'</button>'; }).join('');
  var cb=YCOL.map(function(c){
    return '<button type="button" class="ycl'+(YB.color===c[1]?' on':'')+'" '
      + 'onclick="ybColor(\'' +c[1]+ '\')"><span class="sw" style="background:'+c[2]
      + '"></span>'+esc(c[1])+'</button>'; }).join('');
  var mat=yarnMat(YB.kind,YB.color);
  var cur=mat?matStock(mat.id):null;
  $('modal').innerHTML='<h3>شراء خيط</h3>'
    + '<div class="fld"><label>النوع</label>'
    +   '<div class="seg" id="ybk" style="margin:0">'+kb+'</div></div>'
    + '<div class="fld" id="ybcw"'+(YB.kind==='سباندكس'?' style="display:none"':'')+'>'
    +   '<label>اللون</label><div class="ycls">'+cb+'</div></div>'
    + '<div class="fld"><label>الكمية (كغ) *</label>'
    +   '<input id="ybQty" type="text" inputmode="decimal" oninput="ybCalc()"></div>'
    + '<div class="fld"><label>سعر الكيلو $ *</label>'
    +   '<input id="ybPrice" type="text" inputmode="decimal" oninput="ybCalc()"></div>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="ybDate" type="date" value="'+today()+'"></div>'
    + '<div class="fld"><label>ملاحظات</label><input id="ybNote" type="text"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    +   '<div class="l"><div class="k">إجمالي الشراء</div>'
    +   '<div class="v" id="ybTot">—</div></div>'
    +   '<div class="l"><div class="k">الرصيد بعد الشراء<div class="sub" id="ybNow">'
    +     (cur?('حالياً '+qty(cur.now)+' كغ'):'مادة جديدة')+'</div></div>'
    +   '<div class="v" id="ybAfter">—</div></div>'
    +   '<div class="l"><div class="k">متوسط سعر الكيلو بعدها</div>'
    +   '<div class="v" id="ybAvg">—</div></div>'
    + '</div>'
    + '<div class="fhint">يُسجَّل: وارد في المستودع + مصروف بالدولار بتصنيف «خيوط»</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doBuyYarn()">تسجيل الشراء</button></div>';
  $('mask').style.display='flex';
  ybCalc();
}
function ybKind(k){ YB.kind=k; openBuyYarn(); }
function ybColor(c){ YB.color=c; openBuyYarn(); }
function ybCalc(){
  var q=parseNum($('ybQty')?$('ybQty').value:''), p=parseNum($('ybPrice')?$('ybPrice').value:'');
  var mat=yarnMat(YB.kind,YB.color);
  var st=mat?matStock(mat.id):null;
  if($('ybTot')) $('ybTot').innerHTML=(q==null||p==null)?'—':usdi(r2(q*p));
  if($('ybAfter')) $('ybAfter').innerHTML=(q==null)?'—'
    :('<bdi dir="ltr">'+qty(r2((st?st.now:0)+q))+' كغ</bdi>');
  if($('ybAvg')){
    if(q==null||p==null){ $('ybAvg').innerHTML='—'; }
    else {
      var oq=0, ov=0;
      if(mat) (ST.matMoves||[]).forEach(function(x){
        if(String(x.matId)!==String(mat.id)) return;
        if(str(x.dir).indexOf('صادر')>-1) return;
        var pp=Number(x.price||0), qq=Number(x.qty||0);
        if(pp>0&&qq>0){ oq+=qq; ov+=qq*pp; }
      });
      var avg=(oq+q)>0 ? r4((ov+q*p)/(oq+q)) : p;
      $('ybAvg').innerHTML=usd4(avg);
    }
  }
}
function doBuyYarn(){
  var q=parseNum($('ybQty').value), p=parseNum($('ybPrice').value);
  if(q==null||q<=0){ toast('اكتب كمية صحيحة'); $('ybQty').focus(); return; }
  if(p==null||p<=0){ toast('اكتب سعر الكيلو'); $('ybPrice').focus(); return; }
  var d=str($('ybDate').value)||today();
  var note=str($('ybNote').value).trim()||null;
  var name=yarnName(YB.kind,YB.color);
  var mat=yarnMat(YB.kind,YB.color);
  closeM();
  function afterMat(matId){
    /* حركة وارد */
    var mv={ date:d, matId:matId, dir:'وارد — شراء', qty:q, price:p, note:note };
    var t1=localAdd('mmov',mv);
    var w1=JSON.parse(JSON.stringify(mv)); if(isTmp(w1.id)) delete w1.id;
    Q.push({key:'mmov',act:'add',rec:w1,tmpId:t1});
    /* مصروف بالدولار */
    var ex={ date:d, desc:'شراء '+name+' — '+qty(q)+' كغ', cat:'خيوط', amount:r2(q*p) };
    var t2=localAdd('exp',ex);
    var w2=JSON.parse(JSON.stringify(ex)); if(isTmp(w2.id)) delete w2.id;
    Q.push({key:'exp',act:'add',rec:w2,tmpId:t2});
    setSync(); pump();
    render();
    toast('سُجّل الشراء — '+usd(r2(q*p)));
  }
  if(mat){ afterMat(mat.id); return; }
  /* المادة ليس موجودة — نعملها أول ومنستنى معرّفها */
  busy(true);
  var rec={ name:name, cat:(YB.kind==='سباندكس'?'سباندكس':'خيط'), unit:'كغ',
            open:0, price:p, minQty:null, note:null };
  srv('mutate',['mat', 'add', rec], function(j){
      busy(false);
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(!res.id){ toast('لم أتمكن من إنشاء المادة'); return; }
      rec.id=res.id;
      ST.materials.push(rec);
      afterMat(res.id);
    }, function(e){ busy(false); logErr('إنشاء مادة',e); fail(e); });
}
