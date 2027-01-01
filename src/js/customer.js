/* ═════════════════ صفحة الزبون ═════════════════ */
/* تفتح عندما تضغط على أي زبون بسجل الزبائن — كل بيعاته ودفعاته،
   وأزرار اتصال وواتساب إذا كان مسجّل كمورّد أيضاً. */
var CUST1=null;
function openCust(n){ navPush(); CUST1=n; VIEW='cust1'; render(); window.scrollTo(0,0); }
function merchByName(n){
  var t=str(n).trim();
  for(var i=0;i<ST.merchants.length;i++){
    if(str(ST.merchants[i].name).trim()===t) return ST.merchants[i];
  }
  return null;
}
function scrCust1(){
  var n=CUST1;
  var rows=ledger(null), me=null;
  for(var i=0;i<rows.length;i++) if(sameName(rows[i].name,n)){ me=rows[i]; n=me.name; break; }
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
      + ' onclick="go(\'cust\')">‹ كل الزبائن</button>';
  if(!me) return h+'<div class="card"><div class="empty">لم أجد هذا الزبون</div></div>';
  h+='<div class="hero"><div class="lab">'+esc(n)+'</div>'
   + '<div class="val">$'+money(Math.abs(me.left))+'</div>'
   + '<div class="sub">'+(me.left<-0.005?'الباقي له علينا':'الباقي عليه')+' — رصيد تراكمي</div>'
   + (me.also?'<div class="sub">يشمل '+esc(me.also)+'</div>':'')
   + '<div class="split">'
   + '<div><div class="k">قيمة المسلّم</div><div class="v">$'+money(me.dlvV)+'</div></div>'
   + '<div><div class="k">المقبوض</div><div class="v">$'+money(me.paid)+'</div></div>'
   + '</div></div>';
  /* بطاقة الزبون أولاً، وإذا ما له بطاقة منجرّب أرشيف الموردين */
  var cr=custRec(n);
  var m=cr||merchByName(n);
  var waN=str((cr&&(cr.whats||cr.phone))||(m&&(m.whats||m.phone))).trim();
  var telN=str((cr&&(cr.phone||cr.whats))||(m&&(m.phone||m.whats))).trim();
  h+='<div class="cta" style="margin-bottom:8px;flex-wrap:wrap">'
   + (waN?('<a class="btn wa" href="'+esc(waHref(waN))+'" target="_blank" rel="noopener">'
       + svg('whats')+'واتساب</a>'):'')
   + (telN?('<a class="btn" href="'+esc(telHref(telN))+'">'+svg('phone')+'اتصال</a>'):'')
   + '</div>'
   + '<div class="cta" style="margin-bottom:6px;flex-wrap:wrap">'
   + '<button class="btn g" onclick="openStm(\'cust\',\''+esc(n).replace(/'/g,"&#39;")+'\')">'
   +   svg('pdf')+'كشف حركة</button>'
   + '<button class="btn g" onclick="openM(\'pay\',null,{customer:\''
   +   esc(n).replace(/'/g,"&#39;")+'\'})">'+svg('cash')+'سجّل دفعة</button>'
   + '<button class="btn g" data-n="'+esc(n)+'" onclick="mtcOpen(\'cust\',this.getAttribute(\'data-n\'))">'
   +   svg('scale')+'مطابقة</button>'
   + '<button class="btn g" data-n="'+esc(n)+'" onclick="nlOpen(this.getAttribute(\'data-n\'))">'
   +   svg('merch')+'ربط باسم آخر</button>'
   + (pkHasPack(n)?('<button class="btn g" data-n="'+esc(n)+'" onclick="pkSplitToggle(this.getAttribute(\'data-n\'))">'
   +   svg('box')+(pkSplitHas(n)?'ضم حساب الامبلاج':'افصل حساب الامبلاج')+'</button>'):'')
   + '</div>'
   + '<div class="cta" style="margin-bottom:6px">'
   + (cr
      ? ('<button class="btn g" onclick="openM(\'cus\',\''+esc(cr.id)+'\')">'
         + svg('edit')+'بطاقة الزبون</button>')
      : ('<button class="btn g" onclick="custSave(\''+esc(n).replace(/'/g,"&#39;")+'\')">'
         + svg('save')+'احفظ بطاقة لهذا الزبون</button>'))
   + '<button class="btn g" data-n="'+esc(n)+'" onclick="custRename(this.getAttribute(\'data-n\'))">'
   +   svg('edit')+'تعديل الاسم</button>'
   + '<button class="btn g" style="color:var(--red)" data-n="'+esc(n)+'" onclick="custDel(this.getAttribute(\'data-n\'))">'
   +   svg('del')+'حذف الزبون</button>'
   + '</div>';
  var addr=str((cr&&cr.address)||(m&&m.address)).trim();
  if(addr) h+='<div class="prange" style="margin:6px 2px 0">'+esc(addr)+'</div>';
  h+= sec('الأرقام',null,null,null,'chart')
    + '<div class="grid">'
    + kpi('رصيد سابق', usd(me.pri),null,null,'debt')
    + kpi('دزينات متفق عليها', qty(me.agrQ)+' دزينة',null,null,'obl')
    + kpi('دزينات مسلّمة', qty(me.dlvQ)+' دزينة',null,null,'truck')
    + kpi('باقي للتسليم', qty(me.remQ)+' دزينة', me.remQ>0?'amb':'',null,'box')
    + '</div>';
  var S=ST.sales.filter(function(x){ return sameName(x.customer,n); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  h+= sec('بيعاته', S.length+' بيعة',null,null,'sal')
    + '<div class="card">'+(S.length?('<div class="rows">'+S.map(function(x){
        var c=saleCalc(x);
        return '<button class="r" type="button" data-open="sal1:'+esc(x.id)+'">'
          + '<div class="chip">'+svg(saleIcon(x.item))+'</div>'
          + '<div class="m"><div class="t">'+esc(saleLabel(x))+'</div>'
          + '<div class="s"><span class="tag">#'+esc(x.id)+'</span>'
          + qtyi(c.dl)+' من '+qtyi(c.doz)+' دزينة'
          + (c.rem>0?(' · باقي تسليم '+qty(c.rem)):'')+'</div></div>'
          + '<div class="x"><div class="a">'+(c.dv==null?'—':usd(c.dv))+'</div>'
          + '<div class="s">'+(c.lft==null?'—':(c.lft>0?'باقي '+usdi(c.lft):'مسدّدة'))
          + '</div></div></button>';
      }).join('')+'</div>'):'<div class="empty">لا يوجد بيعات</div>')+'</div>';
  var P=ST.payments.filter(function(x){ return sameName(x.customer,n); })
                   .sort(function(a,b){ return String(b.date||'').localeCompare(String(a.date||'')); });
  h+= sec('دفعاته', P.length+' دفعة',null,null,'cash')
    + '<div class="card">'+(P.length?('<div class="rows">'+P.map(function(x){
        var sl=null;
        if(x.saleId!=null) for(var i=0;i<ST.sales.length;i++)
          if(String(ST.sales[i].id)===String(x.saleId)){ sl=ST.sales[i]; break; }
        return '<button class="r" onclick="rowMenu(\'pay\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg('cash')+'</div>'
          + '<div class="m"><div class="t">'+dmy(x.date)+'</div>'
          + '<div class="s">'+(sl?esc(saleLabel(sl)):(x.note?esc(x.note):'بدون ربط'))
          + (x.method?(' · '+esc(x.method)):'')+'</div></div>'
          + '<div class="a in">+'+usd(x.amount)+'</div></button>';
      }).join('')+'</div>'):'<div class="empty">لا يوجد دفعات</div>')+'</div>';
  var R=ST.priors.filter(function(x){ return sameName(x.customer,n); });
  if(R.length){
    h+= sec('ذمم خارجية', R.length+' سجل',null,null,'debt')
      + '<div class="card"><div class="rows">'+R.map(function(x){
          return '<button class="r" onclick="rowMenu(\'pri\',\'' +esc(x.id)+ '\')">'
            + '<div class="chip">'+svg('debt')+'</div>'
            + '<div class="m"><div class="t">رصيد سابق</div></div>'
            + '<div class="a">'+usd(x.amount)+'</div></button>';
        }).join('')+'</div></div>';
  }
  return h;
}
