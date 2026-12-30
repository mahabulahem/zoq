/* ═══════════ التقرير الشهري — ملحق (٣) بعقد الشراكة ═══════════
   يظهر بنفس بنود النموذج بالعقد، وبينطبع PDF بضغطة. */
var MREP=null;

/* ═══ تصنيفات المصاريف — نفس بنود التقرير الشهري ═══
   كل تصنيف مربوط ببند بالتقرير، فالأرقام تنزل بمكانها الصح تلقائياً. */
var CATS = [
  ['خيوط ومواد أولية',          'yarn',  'المواد الأولية', 'thread'],
  ['أجور عمال',                 'labor', 'كلفة إنتاج',     'cust'],
  ['أجور امبلاج',               'pack',  'كلفة إنتاج',     'truck'],
  ['صيانة وقطع غيار',           'maint', 'كلفة إنتاج',     'tools'],
  ['إيجارات وكهربا ومحروقات',   'util',  'كلفة إنتاج',     'bolt'],
  ['مصاريف متنوعة',             'other', 'إدارية',         'wallet'],
  ['توزيع أرباح',               'draw',  'مسحوبات شركاء',  'wallet'],
  ['أجور تأسيسية',              'other', 'تأسيسية',        'cap'],
  ['أصول',                      'other', 'تأسيسية',        'box']
];

/* البند الذي ينزل تحته التصنيف بالتقرير */
function catBand(c){
  for(var i=0;i<CATS.length;i++) if(CATS[i][0]===c) return CATS[i][2];
  return null;
}
/* ═══ كلفة الدزينة: مع الامبلاج أو بدونه ═══
   بعض البيعات تنسلّم مامبلجة وبعضها لأ، فالكلفة تفرق.
   الافتراضي «بدون امبلاج» — وأنت تختار. */
var CPACK=0;
try{ CPACK=(localStorage.getItem('daftarCPack')==='1')?1:0; }catch(e){}
function cPack(v){
  CPACK=v?1:0;
  try{ localStorage.setItem('daftarCPack', CPACK?'1':'0'); }catch(e){}
  var box=$('costChps');
  if(!box) return;
  /* منعيد رسم الأزرار بلا لا نغلق النموذج */
  var CL=(ST.costs||[]).filter(function(c){ return Number(c.total)>0; });
  box.innerHTML=CL.slice(0,10).map(function(c){
    var vv=CPACK?costWith(c):costNoPack(c);
    return '<button type="button" class="chp" onclick="setFld(\'cost\',\''
      +esc(r4(vv))+'\')">'+esc(str(c.name)||'كلفة')+' · '+usd4(vv)+'</button>';
  }).join('');
  var seg=box.previousElementSibling;
  if(seg && seg.className.indexOf('seg')>-1){
    var bs=seg.querySelectorAll('button');
    if(bs.length===2){
      bs[0].className=CPACK?'':'on';
      bs[1].className=CPACK?'on':'';
    }
  }
}
function costWith(c){ return r4(Number(c.total)||0); }
function costNoPack(c){
  var t=Number(c.total)||0, pk=Number(c.packCost)||0;
  return r4(Math.max(t-pk,0));
}
function catIco(c){
  for(var i=0;i<CATS.length;i++) if(CATS[i][0]===c) return CATS[i][3];
  return 'wallet';
}

/* تصنيف المصروف لبند من بنود التقرير */
function mrGroup(cat){
  var c=str(cat);
  for(var i=0;i<CATS.length;i++) if(CATS[i][0]===c) return CATS[i][1];
  function has(){ for(var i=0;i<arguments.length;i++) if(c.indexOf(arguments[i])>-1) return 1; return 0; }
  if(has('خيط','خيوط','سباندكس','غزل')) return 'yarn';
  if(has('أجور','اجور','عمال','ّال','رواتب','راتب','يومية','تأمينات')) return 'labor';
  if(has('امبلاج','أمبلاج','مبلج','تمبيج')) return 'pack';
  if(has('إيجار','ايجار','كهرباء','كهرباء','مازوت','محروقات','مولدة','مولّدة','بنزين','ماء','اشتراك'))
    return 'util';
  if(has('صيانة','قطع','تصليح','زيت','قطع غيار')) return 'maint';
  return 'other';
}

function mrepCalc(m){
  var o={ m:m, sales:0, salesN:0, got:0, gotN:0, disc:0,
          yarn:0, labor:0, pack:0, util:0, maint:0, other:0, sypAll:0,
          yarnEnd:null, goodsEnd:null, dues:0, packRem:0, profit:null, founding:0,
          draw:0, drawBy:{}, payout:0 };

  (ST.sales||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.salesN++;
    var c=saleCalc(x); if(c.dv!=null) o.sales+=c.dv;
  });
  (ST.payments||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.gotN++; o.got+=Number(x.amount)||0; o.disc+=Number(x.disc)||0;
  });
  (ST.yarnInv||[]).forEach(function(x){
    if(inYM(x.date,m) && invNew(x)) o.yarn+=Number(x.total)||0; });
  (ST.expenses||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    var a=Number(x.amount)||0;
    if(expKind(x)==='تأسيسي'){ o.founding+=a; return; }
    if(payoutOf(x)){ o.payout+=a; return; }
    var dw=drawOf(x);
    if(dw){ o.draw+=a; o.drawBy[dw]=r2((o.drawBy[dw]||0)+a); return; }
    var g=isYarnExp(x)?'yarn':mrGroup(x.cat);
    o[g]+=a;
  });
  /* مصاريف الليرة — منوزّعها على نفس البنود بمعادلها بالدولار */
  (ST.syp||[]).forEach(function(x){
    if(!inYM(x.date,m)||!x.rate) return;
    var v=(Number(x.amount)||0)/Number(x.rate);
    if(payoutOf(x)){ o.payout+=v; return; }
    var dw2=drawOf(x);
    if(dw2){ o.draw+=v; o.drawBy[dw2]=r2((o.drawBy[dw2]||0)+v); return; }
    o.sypAll+=v;
    o[str(x.cat)?mrGroup(x.cat):mrGroup(x.desc)]+=v;
  });
  /* أجرة الامبلاج المستحقة عن الدزينات التي استلمناها بالشهر */
  (ST.packing||[]).forEach(function(x){
    if(!inYM(x.date,m)||!pkOut(x)) return;
    var pr=pkPrice(x); if(pr>0) o.pack+=(Number(x.dozens)||0)*pr;
  });

  ['sales','got','disc','yarn','labor','pack','util','maint','other','sypAll','founding']
    .forEach(function(k){ o[k]=r2(o[k]); });

  var cur=mclRec(m);
  if(cur){
    if(cur.yarnEnd!=null&&cur.yarnEnd!=='')  o.yarnEnd=r2(Number(cur.yarnEnd)||0);
    if(cur.goodsEnd!=null&&cur.goodsEnd!=='') o.goodsEnd=r2(Number(cur.goodsEnd)||0);
  }
  var b=balances();
  o.dues=b.dues;
  o.packRem=packTotals().rem;
  o.profit=mclCalc(m).profit;
  o.totExp=r2(o.yarn+o.labor+o.pack+o.util+o.maint+o.other);
  return o;
}

function openMrep(m){
  MREP = m || (MCL.m || ymNow());
  VIEW='mrep'; render(); window.scrollTo(0,0);
}
function mrepPick(v){ MREP=v; render(); }

function scrMrep(){
  var m=MREP||ymNow(), o=mrepCalc(m);
  var months=mclMonths(); if(months.indexOf(m)<0) months.unshift(m);

  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">'
   + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
   +   ' onclick="detBack()">‹ رجوع</button>'
   + '<button class="btn" style="flex:1;min-width:130px;display:flex;align-items:center;'
   +   'justify-content:center;gap:7px;padding:9px 12px;font-size:13.5px" onclick="stmPrint()">'
   +   svg('pdf',2.1)+'<span>طباعة / حفظ PDF</span></button>'
   + '</div>'
   + '<div class="card pad noprint" style="display:flex;align-items:center;gap:8px;'
   +   'margin-bottom:12px">'
   + '<span style="font-size:13px;font-weight:700;flex:0 0 auto">الشهر</span>'
   + '<select style="flex:1;text-align:center" onchange="mrepPick(this.value)">'
   +   months.map(function(k){
         return '<option value="'+esc(k)+'"'+(k===m?' selected':'')+'>'+esc(ymLab(k))+'</option>';
       }).join('')
   + '</select></div>'
   + '<div class="fhint noprint" style="margin:-6px 0 14px">بشاشة الطباعة اختر '
   + '<b>«حفظ كـ PDF»</b>. هذا التقرير هو ملحق (٣) بعقد الشراكة.</div>';

  function row(lab, val, o2){
    o2=o2||{};
    return '<tr'+(o2.tot?' class="tot"':'')+'>'
      + '<td'+(o2.sub?' class="sub"':'')+'>'+esc(lab)+'</td>'
      + '<td class="n'+(o2.tot?' b':'')+'">'+val+'</td></tr>';
  }
  function head(lab){
    return '<tr class="grp"><td colspan="2">'+esc(lab)+'</td></tr>';
  }

  h+='<div id="invoice" class="inv stm">'
   + '<div class="invh">'
   +   '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   +   '<div><div class="invn">'+esc(FACT.name)+'</div>'
   +   '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   +   '<div class="invh-l"><div class="invt">التقرير الشهري</div>'
   +   '<div class="invno">ملحق (٣) بعقد الشراكة</div>'
   +   '<div class="invd">'+esc(arDate(today()))+'</div></div></div>'
   + '<div class="invsec"><div class="invlbl">عن شهر</div>'
   +   '<div class="invcust">'+esc(ymLab(m))+'</div>'
   +   '<div class="invitem">كل المبالغ بالدولار الأمريكي</div></div>';

  h+='<table class="invt2 mrt"><tbody>'
   + head('ما دخل')
   + row('المبيعات خلال الشهر (قيمة البضاعة المسلّمة)', usdP(o.sales), {sub:1})
   + row('المقبوض فعلياً من الزبائن', usdP(o.got), {sub:1})
   + (o.disc?row('خصومات ممنوحة للزبائن', '−'+usdP(o.disc), {sub:1}):'')

   + head('ما خرج')
   + row('مشتريات المواد الأولية (خيط وسباندكس)', usdP(o.yarn), {sub:1})
   + row('أجور العمّال والتأمينات', usdP(o.labor), {sub:1})
   + row('أجور الأمبلاج والعمليات الخارجية', usdP(o.pack), {sub:1})
   + row('الإيجارات والكهرباء والمحروقات', usdP(o.util), {sub:1})
   + row('الصيانة وقطع الغيار', usdP(o.maint), {sub:1})
   + row('مصاريف أخرى', usdP(o.other), {sub:1})
   + row('إجمالي مصاريف الشهر', usdP(o.totExp), {tot:1})

   + head('الجرد آخر الشهر')
   + row('جرد المواد الأولية (الخيط)',
       o.yarnEnd==null?'لم يُجرد بعد':usdP(o.yarnEnd), {sub:1})
   + row('جرد البضاعة الجاهزة',
       o.goodsEnd==null?'لم يُجرد بعد':usdP(o.goodsEnd), {sub:1})

   + head('الذمم — حتى تاريخ التقرير')
   + row('ذمم الزبائن (الباقي لنا)', usdP(o.dues), {sub:1})
   + row('مستحقات ورشات الأمبلاج (الباقي علينا)', usdP(o.packRem), {sub:1})

   + head('النتيجة')
   + row('ربح الشهر / خسارته',
       o.profit==null?'يحتاج إقفال الشهر':usdP(o.profit), {tot:1})
   + '</tbody></table>';

  if(o.founding)
    h+='<div class="invnote">مصاريف تأسيسية في هذا الشهر: '+usdP(o.founding)
      +' — لا تدخل في حساب ربح الشهر وفق المادة (٧/٥) من العقد.</div>';
  if(o.profit==null)
    h+='<div class="invnote">لحساب الربح يجب أن يُسجَّل جرد الخيط في آخر هذا الشهر وآخر الشهر '
      +'والذي قبله من صفحة «ربح الشهر».</div>';

  h+='<div class="invsig" style="margin-top:26px">'
   + '<div><div class="sigl"></div>الشريك المدير</div>'
   + '<div><div class="sigl"></div>اطّلاع الشركاء</div></div>';
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div></div>';
  h+='</div>';
  return h;
}

function scrStm(){
  var D=STM;
  if(!D) return '<div class="card"><div class="empty">لا يوجد كشف</div></div>';
  var bal=0, dr=0, cr=0;
  var body=D.rows.map(function(r){
    if(r.sub) return '<tr class="stsub"><td></td><td colspan="5">'
      + '<span class="stsb">'+esc(r.t)+'</span>'+(r.s?(' <span class="stsv">'+esc(r.s)+'</span>'):'')+'</td></tr>';
    bal=r2(bal+(r.dr||0)-(r.cr||0));
    dr=r2(dr+(r.dr||0)); cr=r2(cr+(r.cr||0));
    return '<tr'+(r.open?(' data-open="'+esc(r.open)+'" class="tapr"'):'')+'>'
      + '<td>'+(r.d?esc(dmy(r.d)):'—')+'</td>'
      + '<td>'+esc(r.t)+'</td>'
      + '<td class="sm">'+esc(r.s||'')+'</td>'
      + '<td class="n">'+(r.dr?stmFmt(D,r.dr):'')+'</td>'
      + '<td class="n">'+(r.cr?stmFmt(D,r.cr):'')+'</td>'
      + '<td class="n b">'+stmFmt(D,bal)+'</td></tr>';
  }).join('');

  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">'
   + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
   +   ' onclick="detBack()">‹ رجوع</button>'
   + (D.whats?('<a class="btn wa" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
       + ' href="'+esc(waHref(D.whats))+'" target="_blank" rel="noopener">'
       + svg('whats',2)+'واتساب</a>'):'')
   + '<button class="btn" style="flex:1;min-width:130px;display:flex;align-items:center;'
   +   'justify-content:center;gap:7px;padding:9px 12px;font-size:13.5px" onclick="stmPrint()">'
   +   svg('pdf',2.1)+'<span>طباعة / حفظ PDF</span></button>'
   + '<button class="btn g" style="flex:0 0 auto;display:flex;align-items:center;gap:7px;padding:9px 13px;font-size:13.5px"'
   +   ' onclick="xpXlsx(xpStm(STM))">'+svg('csv',2.1)+'<span>Excel</span></button>'
   + '</div>'
   + '<div class="fhint noprint" style="margin:-8px 0 14px">بشاشة الطباعة اختر '
   + '<b>«حفظ كـ PDF»</b> — الكشف ينقسّم لصفحات تلقائياً.</div>';

  h+='<div id="invoice" class="inv stm">'
   + '<div class="invh">'
   +   '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   +   '<div><div class="invn">'+esc(FACT.name)+'</div>'
   +   '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   +   '<div class="invh-l"><div class="invt">'+esc(D.title)+'</div>'
   +   '<div class="invd">'+esc(arDate(today()))+'</div></div></div>'
   + '<div class="invsec"><div class="invlbl">'
   +   (D.kind==='cust'?'الاسم':'البيان')+'</div>'
   +   '<div class="invcust">'+esc(D.party)+'</div>'
   +   (D.sub?('<div class="invitem">'+esc(D.sub)+'</div>'):'')+'</div>';

  if(!D.rows.length){
    h+='<div class="empty">لا يوجد حركات مسجّلة</div></div>';
    return h;
  }

  h+='<table class="stmt"><thead><tr>'
   + D.cols.map(function(c){ return '<th>'+esc(c)+'</th>'; }).join('')
   + '</tr></thead><tbody>'+body+'</tbody></table>'
   + '<div class="invsum">'
   +   '<div class="invrow"><span>'+esc(D.drLab)+'</span><b>'+stmFmt(D,dr)+'</b></div>'
   +   '<div class="invrow"><span>'+esc(D.crLab)+'</span><b>'+stmFmt(D,cr)+'</b></div>'
   +   '<div class="invrow tot"><span>'+esc((D.balLabNeg&&bal<-0.005)?D.balLabNeg:D.balLab)+'</span><b>'
   +     stmFmt(D,(D.balLabNeg&&bal<-0.005)?-bal:bal)+'</b></div>'
   + '</div>'
   + '<div class="invf">'
   +   '<img class="invflogo" src="'+LOGO+'" alt="">'
   +   '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   +   '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div></div>'
   + '</div>';
  return h;
}

function stmPrint(){
  try{ window.print(); }
  catch(e){ toast('لم أتمكن من فتح الطباعة'); }
}
