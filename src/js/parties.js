/* ═════════════════ أطراف التعامل ═════════════════ */
/* كل قائمة = المحفوظين بالأرشيف أولاً، وبعدهن الذي ظهروا بالسجلات
   وما انحفظوا. هكذا المعتادين يطلعوا فوق، وبنفس الوقت لا يضيع
   ولا اسم قديم من التاريخ. */
function mergeNames(saved, used){
  var seen={}, out=[];
  saved.forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ seen[n]=1; out.push(n); } });
  used.sort().forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ seen[n]=1; out.push(n); } });
  return out;
}
function fromRecs(L, f){
  return (L||[]).map(function(x){ return str(x[f||'name']).trim(); }).filter(String);
}

/* الزبائن */
/* ═══ مطابقة الأسماء ═══
   كان الربط بين البيعة والدفعة والذمة بمقارنة نصّية حرفية. فمسافة
   زايدة بالآخر أو «ام» بدل «أم» تخلّي الدفعة لا تنربط بالذمة،
   وبيضل الرصيد مفتوح رغم إنك سدّدت. هنا منطبّع الاسم قبل المقارنة:
   منشيل المسافات الزايدة ومنوحّد أشكال الألف والهاء والياء.
   ⚠ الاسم المخزّن لا ينتغيّر — التطبيع للمقارنة فقط. */
function cnorm(v){
  /* محارف الاتجاه المخفية (RLM/LRM/التضمين) بتجي ملزوقة بالأسماء من
     لوحة المفاتيح العربية ومن النسخ واللصق — منشيلها قبل أي مقارنة،
     وإلا «الكردي» و«‏الكردي» بينعدّوا اسمين مختلفين */
  var t=str(v).replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069\u061C\u00A0]/g,'')
              .replace(/\s+/g,' ').trim();
  var out='', i, c;
  for(i=0;i<t.length;i++){
    c=t.charAt(i);
    if(c==='أ'||c==='إ'||c==='آ'||c==='ٱ') c='ا';
    else if(c==='ى') c='ي';
    else if(c==='ة') c='ه';
    else if(c==='ؤ') c='و';
    else if(c==='ئ') c='ي';
    else if(c==='ء') continue;
    var cc=c.charCodeAt(0);
    if(cc>=0x064B && cc<=0x0652) continue;      /* تشكيل */
    if(cc===0x0640) continue;                    /* تطويل */
    out+=c;
  }
  return out;
}
/* ═══ ربط الأسماء: شخص واحد مكتوب بأكتر من اسم (زبون ومورّد مثلاً) ═══
   مخزّن بالإعدادات «ربط الأسماء» — كل سطر: الاسم التاني>الاسم الأساسي */
var _NLraw=null, _NLmap={};
function nlMap(){
  var raw=str(ST&&ST.nameLinks);
  if(raw===_NLraw) return _NLmap;
  var m={};
  raw.split(/\n+/).forEach(function(p){
    var a=p.split('>'); if(a.length<2) return;
    var k=cnorm(a[0]), v=cnorm(a.slice(1).join('>'));
    if(k && v && k!==v) m[k]=v;
  });
  /* سلسلة (أ←ب←ج) بتنتهي دايماً عند الاسم الأساسي */
  for(var k in m){ var v=m[k], g=0; while(m[v] && g++<20) v=m[v]; m[k]=v; }
  _NLraw=raw; _NLmap=m; return m;
}
var _PCN={};
function pcanon(v){
  var m=nlMap(), s=str(v);
  if(_PCN.__raw!==_NLraw){ _PCN={ __raw:_NLraw }; }
  var h=_PCN['k'+s]; if(h!==undefined) return h;
  var c=cnorm(s); c=m[c]||c;
  _PCN['k'+s]=c; return c;
}
function sameName(a,b){ return pcanon(a)===pcanon(b); }
function nlLines(){
  return str(ST&&ST.nameLinks).split(/\n+/).map(function(p){
    var a=p.split('>'); return (a.length<2)?null:{ a:str(a[0]).trim(), b:str(a.slice(1).join('>')).trim() };
  }).filter(function(x){ return x && x.a && x.b; });
}
function nlAll(){
  var seen={}, out=[];
  function p(n){ n=str(n).trim(); var k=cnorm(n); if(n && !seen[k]){ seen[k]=1; out.push(n); } }
  customers().forEach(p); merchNames().forEach(p);
  try{ shopNames().forEach(p); }catch(e){}
  (ST.debts||[]).forEach(function(x){ p(x.party); });
  return out.sort(function(a,b){ return a.localeCompare(b,'ar'); });
}
function nlGroup(name){
  return nlAll().filter(function(n){ return sameName(n,name) && cnorm(n)!==cnorm(name); });
}
function nlOpen(name){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var me=str(name).trim(); NLME=me;
  var grp=nlGroup(me), base=pcanon(me);
  var opts=nlAll().filter(function(n){ return !sameName(n,me); }).map(function(n){ return [n,0,'']; });
  $('modal').innerHTML='<h3>ربط اسم آخر بـ'+esc(me)+'</h3>'
    + (grp.length?('<div class="rows" style="border:1px solid var(--line);border-radius:12px;margin-bottom:12px">'
        + grp.map(function(n){
            var isBase=(cnorm(n)===base);
            return '<div class="r"><div class="m"><div class="t">'+esc(n)+'</div>'
              + (isBase?'<div class="s">الاسم الأساسي</div>':'')+'</div>'
              + (isBase?'':('<button type="button" class="btn g" style="flex:0 0 auto;padding:7px 12px" data-n="'+esc(n)+'"'
              +   ' onclick="nlDel(this.getAttribute(\'data-n\'))">فك الربط</button>'))+'</div>';
          }).join('')+'</div>'):'')
    + '<div class="fld"><label>نفس الشخص باسم</label>'+pbMake('nl','',opts,'الاسم')+'</div>'
    + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button type="button" class="btn" onclick="nlSave()">ربط</button></div>';
  $('mask').style.display='flex'; $('modal').className='';
}
var NLME='';
function nlSave(){
  pbCommitAll();
  var other=str(pbVal('nl')).trim(), me=NLME;
  if(!other){ toast('اختر الاسم'); return; }
  if(sameName(other,me)){ toast('مرتبطان مسبقاً'); return; }
  /* الاسمين وكل اللي مربوط فيهن بيصيروا مجموعة وحدة، الأساسي هو الاسم الحالي */
  var target=me, L=nlLines(), co=pcanon(other), cm=pcanon(me);
  var out=L.map(function(x){
    return (pcanon(x.b)===co || pcanon(x.b)===cm) ? { a:x.a, b:target } : x;
  }).filter(function(x){ return cnorm(x.a)!==cnorm(target); });
  if(cnorm(other)!==cnorm(target) && !out.some(function(x){ return cnorm(x.a)===cnorm(other); }))
    out.push({ a:other, b:target });
  /* الاسم الأساسي القديم للمجموعة التانية كمان بينربط */
  nlAll().forEach(function(n){
    if(cnorm(n)===co && cnorm(n)!==cnorm(target) && !out.some(function(x){ return cnorm(x.a)===cnorm(n); }))
      out.push({ a:n, b:target });
  });
  var txt=out.map(function(x){ return x.a+'>'+x.b; }).join('\n');
  closeM();
  astCfgSave('ربط الأسماء','nameLinks',txt,'تم الربط ✓');
}
function nlDel(n){
  var k=cnorm(n);
  var txt=nlLines().filter(function(x){ return cnorm(x.a)!==k; })
                   .map(function(x){ return x.a+'>'+x.b; }).join('\n');
  closeM();
  astCfgSave('ربط الأسماء','nameLinks',txt,'فُكّ الربط');
}

function customers(){
  var used=[], seen={};
  ['sales','payments','priors'].forEach(function(L){
    (ST[L]||[]).forEach(function(x){
      var n=str(x.customer).trim();
      if(n&&!seen[n]){ seen[n]=1; used.push(n); } }); });
  return mergeNames(fromRecs(ST.custRecs), used);
}
/* الموردين — الذي منشتري منهم */
function merchNames(){
  var used=[], seen={};
  (ST.yarnInv||[]).forEach(function(x){
    var n=str(x.merchant).trim(); if(n&&!seen[n]){ seen[n]=1; used.push(n); } });
  return mergeNames(fromRecs(ST.merchants), used);
}
/* ورشات الامبلاج */
function shopNames(){
  var used=[], seen={};
  (ST.packing||[]).forEach(function(x){
    var n=str(x.shop).trim(); if(n&&!seen[n]){ seen[n]=1; used.push(n); } });
  /* الموردين يطلعوا أيضاً لأن بعض الورشات محفوظة بأرشيف الموردين */
  return mergeNames(fromRecs(ST.merchants), used);
}
/* الزبون المحفوظ بالأرشيف — إذا موجود */
/* ═══ حساب الجهة الموحّد ═══
   كل حركة بتخص الشخص — كزبون، كمورّد، كورشة امبلاج، أو بدين خارجي — بكشف واحد.
   dr = بيزيد اللي عليه لنا · cr = بيزيد اللي إلو علينا.
   الرصيد = مجموع (dr − cr): موجب = عليه لنا · سالب = إلو علينا.
   الدفعات بالسوري بتنحسب على السعر اللي تم الحفظ معها يوم تسجيلها. */
var _PRC={}, _PRCv=-1;
function partyRows(name){
  if(_PRCv!==_RENDN){ _PRC={}; _PRCv=_RENDN; }
  var ck=pcanon(name);
  if(_PRC[ck]) return _PRC[ck];
  var n=str(name).trim(), R=[];
  if(!n) return R;
  _PRC[ck]=R;
  function add(o){ o.dr=r2(o.dr||0); o.cr=r2(o.cr||0); o._i=R.length; if(o.dr||o.cr) R.push(o); }
  (ST.priors||[]).forEach(function(x){
    if(!sameName(x.customer,n)) return;
    add({ key:'pri', id:String(x.id), d:'', t:'رصيد سابق', s:'ذمة قديمة', dr:Number(x.amount)||0 });
  });
  (ST.sales||[]).forEach(function(x){
    if(!sameName(x.customer,n)) return;
    var dl=delivOf(x), pr=numOf(x.price), dsc=Number(x.disc)||0;
    add({ key:'sal', id:String(x.id), d:str(x.date), t:'بيعة #'+x.id,
          s:saleLabel(x)+' · '+qty(dl)+' دزينة', dr:(pr==null?0:dl*pr), open:'sal1:'+x.id });
    if(dsc) add({ key:'sald', id:String(x.id), d:str(x.date), t:'خصم على بيعة #'+x.id,
                  s:'خصم ممنوح', cr:dsc, open:'sal1:'+x.id });
  });
  (ST.payments||[]).forEach(function(x){
    if(!sameName(x.customer,n)) return;
    var sl=(!isOnAcct(x))?findRec('sal',x.saleId):null;
    add({ key:'pay', id:String(x.id), d:str(x.date), t:'دفعة منه',
          s:(sl?('عن بيعة #'+sl.id):'على الحساب')+(str(x.method).trim()?(' · '+str(x.method)):'')+paySypTxt(x),
          cr:Number(x.amount)||0, open:'pay1:'+x.id });
    if(Number(x.disc)) add({ key:'payd', id:String(x.id), d:str(x.date), t:'خصم عند الدفع',
          s:(sl?('عن بيعة #'+sl.id):'على الحساب'), cr:Number(x.disc), open:'pay1:'+x.id });
  });
  (ST.yarnInv||[]).forEach(function(o){
    if(!sameName(o.merchant,n)) return;
    var ln=yinvLines(o), kg=r2(ln.reduce(function(a,y){ return a+y.w; },0));
    add({ key:'yinv', id:String(o.id), d:str(o.date), t:'فاتورة خيط منه',
          s:qty(kg)+' كغ'+(ln.length?(' · '+ln.map(function(y){ return y.n; }).join('، ')):'')
            +(Number(o.disc)?(' · بعد خصم '+money(o.disc)+'$'):''),
          cr:yinvTot(o), open:'yinv1:'+o.id });
    /* فاتورة قبل ١١.٠٩.٢٠٢٦ سُجّل معها مصروف بقيمتها وقتها — يعني مدفوعة.
       منعرضها بالكشف ومعها سطر التسديد، حتى ما تنعدّ دَين علينا */
    if(!invNew(o)) add({ key:'yinvx', id:String(o.id), d:str(o.date), t:'سُدّدت وقتها',
          s:'فاتورة قديمة سُجّل معها مصروف بقيمتها', dr:yinvTot(o), open:'yinv1:'+o.id });
  });
  (ST.merchPays||[]).forEach(function(x){
    if(!sameName(x.merchant,n)) return;
    /* دفعة على فاتورة قديمة مقفلة — الفاتورة محسوبة مدفوعة، فما منعدّ الدفعة مرتين */
    var ri=str(x.invId).trim();
    if(ri){ var io=yinvRec(ri); if(io && !invNew(io)) return; }
    var _mu=mpUsd(x);
    add({ key:'mpay', id:String(x.id), d:str(x.date), t:(mpIn(x)?'قبضت منه':'دفعة له'),
          s:(str(x.invId).trim()?'على فاتورة':'على الحساب')+(x.method?(' · '+str(x.method)):'')
            +(str(x.cur)==='ل.س'?(' · '+qty(Number(x.amount)||0)+' ل.س'):''),
          dr:(_mu>0?_mu:0), cr:(_mu<0?-_mu:0) });
  });
  var noPk=pkSplitHas(n);              /* حساب الامبلاج إلو لحاله (من صفحة الامبلاج) */
  (ST.packing||[]).forEach(function(p){
    if(noPk || !sameName(p.shop,n) || !pkOut(p)) return;
    var q=Number(p.dozens)||0, v=q*pkPrice(p);
    add({ key:'pack', id:String(p.id), d:str(p.date), t:'أجرة امبلاج',
          s:qty(q)+' دزينة · '+pkItem(p), cr:v });
  });
  function pkp(e,sy){
    if(noPk || !sameName(e.shop,n)) return;
    var rt=sy?(Number(e.rate)||Number(ST.rate)||13100):1;
    add({ key:(sy?'pks':'pke'), id:String(e.id), d:str(e.date), t:'دفعة لورشة امبلاج',
          s:str(e.desc)+(sy?(' · '+qty(Number(e.amount)||0)+' ل.س'):''), dr:(Number(e.amount)||0)/rt });
    if(Number(e.disc)) add({ key:(sy?'pksd':'pked'), id:String(e.id), d:str(e.date),
          t:'خصم من الورشة', s:'', dr:(Number(e.disc)||0)/rt });
  }
  (ST.expenses||[]).forEach(function(e){ pkp(e,0); });
  (ST.syp||[]).forEach(function(e){ pkp(e,1); });
  (ST.debts||[]).forEach(function(x){
    if(!sameName(x.party,n)) return;
    var a=Number(x.amount)||0, sy=dbtSyp(x);
    var v=sy?a/(Number(x.rate)||Number(ST.rate)||13100):a;
    var o={ key:'dbt', id:String(x.id), d:str(x.date), t:(dbtIn(x)?'استدنّا منه':'سدّدنا له'),
            s:(sy?(qty(a)+' ل.س'):'')+(x.note?((sy?' · ':'')+str(x.note)):'') };
    if(dbtIn(x)) o.cr=v; else o.dr=v;
    add(o);
  });
  R.sort(function(a,b){
    var c=str(a.d).localeCompare(str(b.d));
    return c || (a._i-b._i);            /* بنفس اليوم: السطر وبعده خصمه */
  });
  return R;
}
/* ═══ فصل الامبلاج: شخص زبون وورشة امبلاج بنفس الوقت، وحساب الامبلاج إلو لحاله ═══ */
function pkSplitList(){ return str(ST&&ST.pkSplit).split(/[\n,،]+/).map(function(x){ return str(x).trim(); }).filter(String); }
function pkSplitHas(n){ var c=pcanon(n); return pkSplitList().some(function(x){ return pcanon(x)===c; }); }
function pkHasPack(n){
  return (ST.packing||[]).some(function(p){ return sameName(p.shop,n); })
      || (ST.expenses||[]).some(function(e){ return e.shop && sameName(e.shop,n); })
      || (ST.syp||[]).some(function(e){ return e.shop && sameName(e.shop,n); });
}
function pkSplitToggle(n){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var L=pkSplitList(), on=pkSplitHas(n);
  var out=on ? L.filter(function(x){ return !sameName(x,n); }) : L.concat([str(n).trim()]);
  astCfgSave('فصل الامبلاج','pkSplit',out.join('\n'), on?'ضُمّ الامبلاج إلى حسابه':'فُصل حساب الامبلاج عنه');
}
/* رصيد الجهة: موجب = عليه لنا · سالب = إلو علينا */
function partyBal(name){
  var b=0; partyRows(name).forEach(function(r){ b+=r.dr-r.cr; });
  return r2(b);
}
/* الرصيد بالكلام واللون نفسه في كل الشاشات: أخضر = لنا عليه، أحمر = له علينا */
function balLab(v){ return v>0.005?'لنا عليه':(v<-0.005?'له علينا':'مسدّد'); }
function balCls(v){ return v>0.005?'in':(v<-0.005?'out':''); }
/* ═══ تعديل اسم زبون وحذفه ═══ */
/* كل الكتابات الفعلية لنفس الاسم (بهمزة أو بلا، بتشكيل أو بلا) — بلا الأسماء المربوطة */
function custVariants(n){
  var k=cnorm(n), seen={}, out=[];
  function p(v){ v=str(v).trim(); if(v && cnorm(v)===k && !seen[v]){ seen[v]=1; out.push(v); } }
  (ST.sales||[]).forEach(function(x){ p(x.customer); });
  (ST.payments||[]).forEach(function(x){ p(x.customer); });
  (ST.priors||[]).forEach(function(x){ p(x.customer); });
  (ST.custRecs||[]).forEach(function(x){ p(x.name); });
  p(n);
  return out;
}
function custTxCount(n){
  var k=cnorm(n), c=0;
  ['sales','payments','priors'].forEach(function(L){
    (ST[L]||[]).forEach(function(x){ if(cnorm(x.customer)===k) c++; }); });
  return c;
}
var CRN='';
function custRename(n){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  CRN=str(n).trim();
  $('modal').innerHTML='<h3>تعديل اسم الزبون</h3>'
    + '<div class="fld"><label>الاسم</label><input type="text" id="crnIn" value="'+esc(CRN)+'" autocomplete="off"></div>'
    + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button type="button" class="btn" onclick="custRenameDo()">حفظ</button></div>';
  $('mask').style.display='flex'; $('modal').className='';
  setTimeout(function(){ var e=$('crnIn'); if(e){ try{ e.focus(); e.select(); }catch(x){} } },60);
}
function custRenameDo(){
  var to=str(($('crnIn')||{}).value).trim(), from=CRN;
  if(!to){ toast('اكتب الاسم'); return; }
  if(to===from){ closeM(); return; }
  var clash=customers().filter(function(c){ return cnorm(c)===cnorm(to) && cnorm(c)!==cnorm(from); });
  if(clash.length && !window.confirm('يوجد زبون باسم «'+clash[0]+'». إذا تابعت سيصبح حساباهما حساباً واحداً. هل أتابع؟')) return;
  closeM();
  custRenameRun(from,to,0);
}
function custRenameRun(from,to,tries){
  /* لازم كل شي بالطابور يُحفظ قبل — وإلا بتنكتب عمليات بالاسم القديم بعد التغيير */
  if(Q.length || SENDING){
    if((tries||0)>40){ toast('هناك عمليات لم تُحفظ بعد — حاول بعد قليل'); return; }
    setTimeout(function(){ custRenameRun(from,to,(tries||0)+1); },700); return;
  }
  var vars=custVariants(from);
  busy(true);
  srv('mutate',['cus', 'rename', { from:vars, to:to }], function(){
      busy(false);
      var map={}; vars.forEach(function(v){ map[v]=1; });
      ['sales','payments','priors'].forEach(function(L){
        (ST[L]||[]).forEach(function(x){ if(map[str(x.customer).trim()]) x.customer=to; }); });
      (ST.custRecs||[]).forEach(function(x){ if(map[str(x.name).trim()]) x.name=to; });
      if(ST.nameLinks) ST.nameLinks=str(ST.nameLinks).split(/\n+/).map(function(line){
        var a=line.split('>'); if(a.length<2) return line;
        return a.map(function(x){ return map[str(x).trim()]?to:x; }).join('>'); }).join('\n');
      /* علامات المطابقة بتنتقل للاسم الجديد */
      try{
        var D=mtcDb(), ok='cust|'+cnorm(from), nk='cust|'+cnorm(to);
        if(D[ok] && !D[nk]){ D[nk]=D[ok]; delete D[ok]; mtcSave(); }
      }catch(e){}
      if(VIEW==='cust1') CUST1=to;
      render(); toast('تغيّر الاسم ✓');
    }, function(e){ busy(false); fail(e); });
}
function custDel(n){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  n=str(n).trim();
  var c=custTxCount(n);
  if(c){
    $('modal').innerHTML='<h3>لا يمكننا حذف «'+esc(n)+'»</h3>'
      + '<div style="line-height:1.9;font-size:14.5px;margin-bottom:6px">عليه '+c+' حركة (بيعات، دفعات أو ذمم). '
      + 'احذف حركاته أولاً، أو غيّر اسمه إلى اسم زبون آخر ليصبحا حساباً واحداً.</div>'
      + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">تمام</button>'
      + '<button type="button" class="btn" data-n="'+esc(n)+'" onclick="closeM();custRename(this.getAttribute(\'data-n\'))">تعديل الاسم</button></div>';
    $('mask').style.display='flex'; $('modal').className='';
    return;
  }
  var cr=custRec(n);
  if(!cr){ toast('لا توجد بطاقة لهذا الزبون'); return; }
  if(isTmp(cr.id)){ toast('انتظر حتى يتم الحفظ'); return; }
  del('cus', cr.id);
  if(!custRec(n)){ if(VIEW==='cust1') go('cust'); toast('حُذف الزبون'); }
}
function custRec(n){
  n=str(n).trim();
  var L=ST.custRecs||[];
  for(var i=0;i<L.length;i++) if(str(L[i].name).trim()===n) return L[i];
  return null;
}
/* الأسماء المربوطة حساب واحد: سطر واحد بالاسم الأساسي، وأسماؤه الأخرى في also */
function custHeads(){
  var by={}, out=[];
  customers().forEach(function(n){
    var k=pcanon(n), g=by[k];
    if(!g){ by[k]={ n:n, also:[] }; out.push(by[k]); }
    else if(cnorm(n)===k && cnorm(g.n)!==k){ g.also.push(g.n); g.n=n; }
    else g.also.push(n);
  });
  return out;
}
/* يمرّ على كل حساب مرة واحدة، حتى لا يُجمع رصيد الأسماء المربوطة مرتين */
function oncePer(){ var seen={}; return function(n){ var k=pcanon(n); if(seen[k]) return false; seen[k]=1; return true; }; }
function ledger(R){
  return custHeads().map(function(hd){
    var n=hd.n;
    var pri=0, agrQ=0, dlvQ=0, dlvV=0, pd=0, cA=0, cD=0, cV=0, cP=0;
    ST.priors.forEach(function(x){ if(sameName(x.customer,n)) pri+=(x.amount||0); });
    ST.sales.forEach(function(x){
      if(!sameName(x.customer,n)) return;
      var doz=Number(x.dozens||0), dl=delivOf(x), v=(x.price!=null)?r2(dl*x.price):0;
      cA+=doz; cD+=dl; cV+=v;
      if(inRx(x,R)){ agrQ+=doz; dlvQ+=dl; dlvV+=v; }
    });
    ST.payments.forEach(function(x){
      if(!sameName(x.customer,n)) return;
      cP+=(x.amount||0);
      if(inRx(x,R)) pd+=(x.amount||0);
    });
    return { name:n, also:hd.also.filter(function(a){ return cnorm(a)!==cnorm(n); }).join('، '), pri:r2(pri), agrQ:r2(agrQ), dlvQ:r2(dlvQ), dlvV:r2(dlvV), paid:r2(pd),
             remQ:r2(cA-cD), left:partyBal(n) };
  });
}
/* ── الالتزامات ── */
function addMonths(ymd,n,dueDay){
  if(!ymd) return '';
  var p=String(ymd).split('-'); if(p.length!==3) return '';
  var y=Number(p[0]), m=Number(p[1])-1+Number(n||0);
  y+=Math.floor(m/12); m=((m%12)+12)%12;
  var last=new Date(y,m+1,0).getDate(), d;
  if(dueDay==='أول الشهر')      d=1;
  else if(dueDay==='نص الشهر')  d=Math.min(15,last);
  else if(dueDay==='آخر الشهر') d=last;
  else { d=Number(p[2])||1; if(d>last) d=last; }
  return y+'-'+z2(m+1)+'-'+z2(d);
}
function oblCalc(o){
  var pre=Number(o.prePaid)||0, paid=pre;
  ST.oblPays.forEach(function(p){ if(String(p.oblId)===String(o.id)) paid+=(p.amount||0); });
  paid=r2(paid);
  var total=Number(o.total)||0, left=r2(total-paid), mo=Number(o.monthly)||0;
  var doneN=(mo>0)?Math.floor((paid+0.005)/mo):0;
  var months=Number(o.months)||0, next='';
  if(left>0.005 && (!months||doneN<months)){
    if(str(o.dueDay)==='تاريخ أحدّده' && str(o.dueDate)){
      /* تاريخ محدّد: القسط الأول تاريخه، واللي بعده كل شهر بنفس اليوم */
      next=addMonths(str(o.dueDate), doneN, '');
    } else {
      /* لا يوجد تاريخ بداية؟ منبلّش من هذا الشهر حتى التنبيه يشتغل */
      var st=str(o.start)||str(o.dueDate)||(ymNow()+'-01');
      next=addMonths(st,doneN,o.dueDay);
    }
  }
  return { paid:paid, pre:r2(pre), total:total, left:left, doneN:doneN, months:months, next:next,
           pct: total>0 ? Math.min(100, paid/total*100) : 0,
           leftN: months?Math.max(months-doneN,0):null };
}
function oblById(id){
  for(var i=0;i<ST.obligations.length;i++)
    if(String(ST.obligations[i].id)===String(id)) return ST.obligations[i];
  return null;
}
function folders(){
  var seen={},out=[];
  ST.notes.forEach(function(n){ if(n.folder&&!seen[n.folder]){ seen[n.folder]=1; out.push(n.folder); } });
  return out.sort();
}
function telHref(v){ return 'tel:'+str(v).replace(/[^+\d]/g,''); }
function waHref(v){ return 'https://wa.me/'+str(v).replace(/\D/g,''); }
/* ── إحصاء المورّد من مبيعاته ── */
function merchStats(name){
  var st={n:0,doz:0,dlv:0,val:0,prof:0,paid:0,left:0};
  ST.sales.forEach(function(x){
    if(!sameName(x.customer,name)) return;
    var c=saleCalc(x);
    st.n++; st.doz+=(c.doz||0); st.dlv+=c.dl;
    st.val+=(c.dv||0); st.prof+=(c.prf||0); st.paid+=c.got;
  });
  var pri=0; ST.priors.forEach(function(x){ if(sameName(x.customer,name)) pri+=(x.amount||0); });
  var pd=0;  ST.payments.forEach(function(x){ if(sameName(x.customer,name)) pd+=(x.amount||0); });
  st.left=r2(pri+st.val-pd);
  ['doz','dlv','val','prof','paid'].forEach(function(k){ st[k]=r2(st[k]); });
  return st;
}
function periodRange(p){
  var n=new Date(), y=n.getFullYear(), m=n.getMonth();
  if(p==='cust'){
    if(!CUST.from && !CUST.to) return null;
    return { from: CUST.from || '2000-01-01', to: CUST.to || ymd(n) };
  }
  if(p==='cur')  return {from:ymd(new Date(y,m,1)),     to:ymd(n)};
  if(p==='prev') return {from:ymd(new Date(y,m-1,1)),   to:ymd(new Date(y,m,0))};
  if(p.charAt(1)===':'){
    var v=p.slice(2), q=v.split('-').map(Number);
    if(p[0]==='d') return {from:v, to:v};
    if(p[0]==='m') return {from:v+'-01', to:ymd(new Date(q[0],q[1],0))};
    if(p[0]==='y') return {from:v+'-01-01', to:v+'-12-31'};
  }
  if(p==='m3')   return {from:ymd(new Date(y,m-2,1)),   to:ymd(n)};
  if(p==='m6')   return {from:ymd(new Date(y,m-5,1)),   to:ymd(n)};
  if(p==='y1')   return {from:ymd(new Date(y-1,m+1,1)), to:ymd(n)};
  return null;
}
function inR(d,R){ if(!R) return true; if(!d) return false; return d>=R.from&&d<=R.to; }
