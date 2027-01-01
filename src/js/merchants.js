/* ═════════════════ الزبائن والموردين ═════════════════ */
/* الأرشيف = تبويبين: تجار وزبائن. الاثنين نفس الشكل ونفس الأزرار. */
function scrMerch(){
  var sub=SEG.merch||'merch';
  var h='<div class="seg">'
    + '<button class="'+(sub==='merch'?'on':'')+'" onclick="setSeg(\'merch\',\'merch\')">'
    +   svg('merch',2)+'الموردين</button>'
    + '<button class="'+(sub==='cus'?'on':'')+'" onclick="setSeg(\'merch\',\'cus\')">'
    +   svg('cust',2)+'الزبائن</button>'
    + '</div>' + backBar();
  return h + (sub==='cus' ? merchTabCus() : merchTabMer());
}

function merchTabMer(){
  var h=searchBar('ابحث عن مورّد…',false);
  var L=ST.merchants.filter(function(x){ return match(x,['name','phone','address','note']); })
                    .slice().sort(function(a,b){ return String(a.name||'').localeCompare(String(b.name||'')); });
  /* المورّد يبيعنا — فالرقم المهم هو الذي باقي علينا إلو، ليس يعاتنا له */
  var AT=mpTotals(null);
  var one=oncePer();
  AT.left=r2(ST.merchants.filter(function(m){ return one(m.name); }).reduce(function(a,m){ var b=-partyBal(m.name); return a+(b>0?b:0); },0));
  h+='<div class="grid">'
   + kpi('عدد الموردين', ST.merchants.length,null,null,'merch')
   + kpi('الباقي عليّ للموردين', usd(AT.left), AT.left>0.005?'neg':'pos',
         AT.open+' فاتورة مفتوحة','debt')
   + '</div>';
  h+=sec('الموردين', L.length+' مورّد', 'أضف مورّد', "openM('merch')", 'merch');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد موردين مطابقين':'لا يوجد موردين — اضغط «أضف مورّد»')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var t=mpTotals(x.name);
    t.left=-partyBal(x.name);            /* الحساب الموحّد: موجب = إلو علينا */
    return '<button class="r" type="button" data-open="merch:'+esc(x.id)+'"'
      + ' onclick="openMerch(this.getAttribute(\'data-open\').slice(6))">'
      + '<div class="chip"'+(t.left>0.005
          ?' style="background:color-mix(in srgb,var(--red) 14%,transparent);color:var(--red)"'
          :'')+'>'+svg('merch')+'</div>'
      + '<div class="m"><div class="t">'+esc(x.name)+'</div>'
      + '<div class="s">'+(x.address?esc(x.address)+' · ':'')
      + (t.n ? (t.n+' فاتورة · دفعت له '+usdi(t.paid))
             : 'لا يوجد فواتير مسجّلة')+'</div></div>'
      + '<div class="x"><div class="a'+(t.left>0.005?' out':'')+'">'+usd(Math.abs(t.left))+'</div>'
      + '<div class="s">'+(t.left>0.005?'باقٍ عليّ له':(t.left<-0.005?'باقي عليه لنا':'مسدّد'))+'</div></div></button>';
  }).join('')+'</div></div>';
}

/* تبويب الزبائن: المحفوظين + الذي  يتعاملوا معنا وما انحفظوا بعد */
function merchTabCus(){
  var h=searchBar('ابحث عن زبون…',false);
  var recs=(ST.custRecs||[]).slice();
  var savedN={}; recs.forEach(function(x){ savedN[str(x.name).trim()]=1; });
  var loose=customers().filter(function(n){ return !savedN[n]; });

  var L=recs.filter(function(x){ return match(x,['name','phone','address','note']); })
            .sort(function(a,b){ return String(a.name||'').localeCompare(String(b.name||'')); });
  var LL=loose.filter(function(n){ return match({name:n},['name']); });

  h+='<div class="grid">'
   + kpi('زبائن محفوظين', recs.length,null,null,'cust')
   + kpi('بلا بطاقة', loose.length,null,null,'pri')
   + '</div>';

  h+=sec('الزبائن المحفوظين', L.length+' زبون', 'أضف زبون', "openM('cus')", 'cust');
  h+= L.length
    ? ('<div class="card"><div class="rows">'+L.map(function(x){
        return custRow(str(x.name).trim(), x); }).join('')+'</div></div>')
    : ('<div class="card"><div class="empty">'
        +(QUERY?'لا يوجد زبائن مطابقين':'لا يوجد زبائن محفوظين — اضغط «أضف زبون»')+'</div></div>');

  if(LL.length){
    h+=sec(' نتعامل معهم بلا بطاقة', LL.length+' زبون',null,null,'pri')
     + '<div class="card pad" style="padding-bottom:4px">'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85;margin-bottom:10px">'
     +   'هذه أسماء موجودة في بيعاتك لكنك لم تُنشئ لها بطاقات. اضغط على الاسم لعرض صفحته، '
     +   'أو «احفظ» لإضافة رقمه وعنوانه.</div></div>'
     + '<div class="card"><div class="rows">'+LL.map(function(n){
         return custRow(n, null); }).join('')+'</div></div>';
  }
  return h;
}

function custRow(n, rec){
  var st=custStats(n);
  return '<div class="r">'
    + '<button type="button" class="chip" style="border:0;cursor:pointer"'
    +   ' onclick="openCust(\''+esc(n).replace(/'/g,"&#39;")+'\')">'+svg('cust')+'</button>'
    + '<button type="button" class="m" style="border:0;background:none;text-align:right;'
    +   'padding:0;cursor:pointer;font:inherit;color:inherit"'
    +   ' onclick="openCust(\''+esc(n).replace(/'/g,"&#39;")+'\')">'
    +   '<div class="t">'+esc(n)+'</div>'
    +   '<div class="s">'+(rec&&rec.address?esc(rec.address)+' · ':'')
    +     st.n+' بيعة · '+qtyi(st.dlv)+' دزينة</div></button>'
    + '<div class="x" style="display:flex;align-items:center;gap:7px">'
    +   '<div><div class="a '+balCls(st.left)+'">'+usd(Math.abs(st.left))+'</div>'
    +     '<div class="s">'+balLab(st.left)+'</div></div>'
    +   (rec
        ? ('<button class="bkb" onclick="openM(\'cus\',\''+esc(rec.id)+'\')">بطاقة</button>')
        : ('<button class="bkb on" onclick="custSave(\''+esc(n).replace(/'/g,"&#39;")+'\')">احفظ</button>'))
    + '</div></div>';
}

/* «احفظ» على زبون بلا بطاقة — يفتح الفورم واسمه معبّى */
function custSave(n){ openM('cus', null, { name:n }); }

/* أرقام الزبون — نفس حساب صفحة الزبون */
function custStats(n){
  var o={ n:0, dlv:0, left:0 };
  (ST.sales||[]).forEach(function(x){
    if(!sameName(x.customer,n)) return;
    o.n++; o.dlv+=delivOf(x);
  });
  o.left=partyBal(n);   /* الحساب الموحّد مباشرة — بلا ما نحسب كل الزباين لكل سطر */
  return o;
}
var MERCH=null;
function openMerch(id){ navPush(); MERCH=id; VIEW='merch1'; render(); window.scrollTo(0,0); }
/* صفحة المورّد — مبنية من جديد.
   قاعدة أساسية هنا: كل خانة جاية من الجدول تمرّ من str() قبل أي
   تعامل نصّي، لأن جوجل جدول يرجّع رقم الهاتف كعدد إذا انكتب بلا +. */
function scrMerch1(){
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'merch\')">‹ كل الموردين</button>';
  var m=findRec('merch',MERCH);
  if(!m) return back+'<div class="card"><div class="empty">لم أجد هذا المورّد — قد حُذف.</div></div>';
  var name = str(m.name).trim() || 'مورّد بلا اسم';
  var addr = str(m.address).trim();
  var note = str(m.note).trim();
  var tel  = str(m.phone).trim();
  var wa   = str(m.whats).trim() || tel;      /* واتساب فارغاً = نفس رقم الهاتف */
  var st   = merchStats(name);
  var h=back;
  /* الترويسة */
  h+='<div class="hero">'
   + '<div class="lab">'+(addr?esc(addr):'مورّد')+'</div>'
   + '<div class="val" style="font-size:25px;direction:rtl;text-align:right;line-height:1.3">'
   +   esc(name)+'</div>'
   + (tel?('<div class="sub"><bdi dir="ltr">'+esc(tel)+'</bdi></div>'):'')
   + '</div>';
  /* أزرار التواصل */
  if(wa||tel){
    h+='<div class="cta">'
     + (wa ?('<a class="btn wa" href="'+esc(waHref(wa))+'" target="_blank" rel="noopener">'
            +svg('whats')+'<span>واتساب</span></a>'):'')
     + (tel?('<a class="btn" href="'+esc(telHref(tel))+'">'
            +svg('phone')+'<span>اتصال</span></a>'):'')
     + '</div>';
  } else {
    h+='<div class="card"><div class="empty">لا يوجد رقم مسجّل — اضغط «تعديل بيانات المورّد» في الأسفل</div></div>';
  }
  if(note) h+='<div class="prange" style="margin:9px 2px 0">'+esc(note)+'</div>';
  h+='<div class="cta" style="margin-top:9px">'
   + '<button class="btn g" data-n="'+esc(name)+'" data-id="'+esc(MERCH)+'" '
   +   'onclick="mtcOpen(\'merch\',this.getAttribute(\'data-n\'),this.getAttribute(\'data-id\'))">'
   +   svg('scale')+'<span>مطابقة</span></button>'
   + '<button class="btn g" data-n="'+esc(name)+'" onclick="openStm(\'cust\',this.getAttribute(\'data-n\'))">'
   +   svg('pdf')+'<span>كشف حساب</span></button>'
   + '<button class="btn g" data-n="'+esc(name)+'" onclick="nlOpen(this.getAttribute(\'data-n\'))">'
   +   svg('cust')+'<span>ربط باسم آخر</span></button>'
   + (pkHasPack(name)?('<button class="btn g" data-n="'+esc(name)+'" onclick="pkSplitToggle(this.getAttribute(\'data-n\'))">'
   +   svg('box')+'<span>'+(pkSplitHas(name)?'ضم حساب الامبلاج':'افصل حساب الامبلاج')+'</span></button>'):'')
   + '</div>';
  /* صافي الحساب الموحّد مع هالشخص — كل الجهات */
  var PBN=partyBal(name);
  h+='<div class="grid" style="grid-template-columns:1fr">'
   + kpi(PBN>0.005?'صافي الحساب — عليه لنا':(PBN<-0.005?'صافي الحساب — له علينا':'صافي الحساب'),
         usd(Math.abs(PBN)), PBN<-0.005?'neg':(PBN>0.005?'pos':''), 'بيع · شراء · امبلاج · ديون', 'scale')
   + '</div>';
  /* الأرقام */
  if(st.n) h+=sec('حسابه معنا — كزبون', st.n+' بيعة',null,null,'chart')+'<div class="grid">'
   + kpi('عدد البيعات', st.n,null,null,'sal')
   + kpi('دزينات متفق عليها', qty(st.doz)+' دزينة',null,null,'obl')
   + kpi('دزينات مسلّمة', qty(st.dlv)+' دزينة',null,null,'truck')
   + kpi('قيمة المسلّم', usd(st.val),null,null,'cash')
   + kpi('الربح منه', usd(st.prof), st.prof>=0?'pos':'neg',null,'chart')
   + kpi('الباقي عليه', usd(st.left), st.left>0?'neg':'',null,'debt')
   + '</div>';
  /* فواتير الخيط والدفعات */
  var IB=yinvBatches(name), IT=mpTotals(name);
  if(IB.length || (ST.merchPays||[]).filter(function(x){
       return sameName(x.merchant,name); }).length){
    h+=sec('فواتير الخيط', IB.length+' فاتورة · '+IT.open+' مفتوحة',null,null,'sheet')
     + '<div class="grid">'
     + kpi('إجمالي الفواتير', usd(IT.tot),null,null,'sheet')
     + kpi('دفعت له', usd(IT.paid),null,null,'wallet')
     + kpi('الباقي عليّ', usd(IT.left), IT.left>0.005?'neg':'pos',null,'debt')
     + '</div>';
    if(IB.length) h+='<div class="card"><div class="rows">'
     + IB.slice().reverse().map(function(b){
         var done=(b.left<=0.005);
         return '<div class="r">'
          + '<div class="chip"'+(done?' style="color:var(--grn)"':'')+'>'
          +   svg(done?'cap':'sheet')+'</div>'
          + '<div class="m">'
          + '<button type="button" class="lnk" data-open="row:yinv:'+esc(b.o.id)+'">'
          +   dmy(b.o.date)+' · '+usd(b.tot)
          +   (done?' <span class="pill ok">مسدّدة</span>'
                   :' <span class="pill">مفتوحة</span>')+'</button>'
          + '<div class="s">دفعت '+usd(b.paid)+' من '+usd(b.tot)+'</div>'
          + (!done && canAdd()
             ? ('<div class="pkacts" style="margin-top:6px">'
                + '<button type="button" class="bkb on" onclick="openM(\'mpay\',null,'
                +   '{merchant:\''+esc(name).replace(/'/g,"\\'")+'\','
                +   'invId:\''+esc(b.o.id)+'\'})">سدّد '+usd(b.left)+'</button>'
                + '</div>')
             : '')
          + '</div>'
          + '<div class="x"><div class="a'+(done?'':' out')+'">'+usd(b.left)+'</div>'
          + '<div class="s">'+(done?'مسدّدة':'باقي')+'</div></div></div>';
       }).join('')+'</div></div>';
    var MP=(ST.merchPays||[]).filter(function(x){ return sameName(x.merchant,name); })
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(MP.length) h+=sec('دفعاتي له', MP.length+' دفعة',null,null,'wallet')
     + '<div class="card"><div class="rows">'+MP.map(function(x){
         var iv=str(x.invId).trim();
         return '<button class="r" type="button" data-open="row:mpay:'+esc(x.id)+'">'
          + '<div class="chip">'+svg('cash')+'</div>'
          + '<div class="m"><div class="t">'+dmy(x.date)+'</div>'
          + '<div class="s">'+(mpIn(x)?'قبضت منه · ':'')+(iv?('على فاتورة '+esc(iv)):'على الحساب')
          +   (x.method?(' · '+esc(str(x.method))):'')
          +   (str(x.cur)==='ل.س'?(' · '+qty(Number(x.amount)||0)+' ل.س'):'')+'</div></div>'
          + '<div class="x"><div class="a '+(mpIn(x)?'in':'out')+'">'+(mpIn(x)?'+':'−')+usd(Math.abs(mpUsd(x)))+'</div>'
          + '<div class="s">'+(str(x.cur)==='ل.س'?'بالسوري':'بالدولار')+'</div></div></button>';
       }).join('')+'</div></div>';
  }
  /* بيعاته */
  var S=ST.sales.filter(function(x){ return sameName(x.customer,name); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  h+=sec('بيعاته', S.length+' بيعة',null,null,'sal');
  if(!S.length){
    h+='<div class="card"><div class="empty">لا يوجد بيعات مسجّلة باسمه</div></div>';
  } else {
    h+='<div class="card"><div class="rows">'+S.map(function(x){
      var c=saleCalc(x);
      return '<button class="r" type="button" data-open="sal1:'+esc(x.id)+'">'
        + '<div class="chip">'+svg(saleIcon(x.item))+'</div>'
        + '<div class="m"><div class="t">'+esc(saleLabel(x))+'</div>'
        + '<div class="s"><span class="tag">#'+esc(x.id)+'</span>'
        +   qtyi(c.dl)+' من '+qtyi(c.doz)+' دزينة'
        +   (c.rem>0?(' · باقي تسليم '+qty(c.rem)):'')+'</div></div>'
        + '<div class="x"><div class="a">'+(c.dv==null?'—':usd(c.dv))+'</div>'
        + '<div class="s">'+(c.lft==null?'—':(c.lft>0?'باقي '+usdi(c.lft):'مسدّدة'))
        + '</div></div></button>';
    }).join('')+'</div></div>';
  }
  /* دفعاته */
  var P=ST.payments.filter(function(x){ return sameName(x.customer,name); })
                   .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  if(P.length){
    h+=sec('دفعاته', P.length+' دفعة',null,null,'cash')
     + '<div class="card"><div class="rows">'+P.map(function(x){
         return '<button class="r" type="button" data-open="pay1:'+esc(x.id)+'">'
           + '<div class="chip">'+svg('cash')+'</div>'
           + '<div class="m"><div class="t">'+dmy(x.date)+'</div>'
           + '<div class="s">'+esc(str(x.method)||str(x.note)||'دفعة')+'</div></div>'
           + '<div class="a in">+'+usd(x.amount)+'</div></button>';
       }).join('')+'</div></div>';
  }
  /* إدارة */
  h+=sec('إدارة',null,null,null,'tools')
   + '<div class="card"><div class="menu">'
   + '<button onclick="openM(\'mpay\',null,{merchant:\''+esc(name).replace(/'/g,"\\'")+'\'})">'
   +   svg('cash')+'<span>دفعة لهذا المورّد</span></button>'
   + '<button onclick="openM(\'merch\',\''+esc(MERCH)+'\')">'+svg('edit')
   +   '<span>تعديل بيانات المورّد</span></button>'
   + '<button onclick="del(\'merch\',\''+esc(MERCH)+'\')" style="color:var(--red)">'
   +   svg('del')+'<span>حذف المورّد</span></button>'
   + '</div></div>';
  return h;
}
