/* ═════════════════ تصدير CSV ═════════════════ */
var EXPORTS = [
  ['sal','المبيعات'], ['exp','المصاريف بالدولار'], ['syp','المصاريف بالسوري'],
  ['pay','دفعات الزباين'], ['cap','رأس المال'], ['pri','الذمم المعلقة'],
  ['led','سجل الزباين'], ['obl','الالتزامات والأقساط'], ['opay','دفعات الأقساط'],
  ['task','المهام'], ['note','الملاحظات'], ['merch','الزبائن والموردين'], ['cst','الكلف المحفوظة'],
  ['mat','المواد الخام'], ['mmov','حركة المستودع'], ['prod','الإنتاج'], ['fin','البضاعة الجاهزة'],
  ['pack','حركات الامبلاج'], ['pksh','أرصدة ورشات الامبلاج']
];
function csvCell(v){
  if(v==null) return '';
  var s=String(v);
  return /[",\n;]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s;
}
function csvOf(key){
  var H=[], R=[];
  if(key==='led'){
    H=['الزبون','رصيد سابق $','دزينات متفق عليها','دزينات مسلّمة','باقي للتسليم',
       'قيمة المسلّم $','المقبوض $','الباقي عليه $'];
    ledger(periodRange(PERIOD)).forEach(function(c){
      R.push([c.name,c.pri,c.agrQ,c.dlvQ,c.remQ,c.dlvV,c.paid,c.left]); });
  } else if(key==='sal'){
    H=['رقم البيعة','التاريخ','الزبون','البيان','دزينات متفق عليها','دزينات مسلّمة',
       'باقي للتسليم','كلفة الدزينة $','سعر الدزينة $','إجمالي المتفق $','قيمة المسلّم $',
       'الربح $','المقبوض $','الباقي $'];
    ST.sales.forEach(function(s){ var c=saleCalc(s);
      R.push([s.id,s.date,s.customer,s.item,s.dozens,c.dl,c.rem,s.cost,s.price,
              c.agr,c.dv,c.prf,c.got,c.lft]); });
  } else if(key==='obl'){
    H=['البيان','الجهة','المبلغ الكلي $','القسط الشهري $','عدد الأشهر','تاريخ البداية',
       'موعد الدفع','المدفوع $','المتبقّي $','القسط القادم'];
    ST.obligations.forEach(function(o){ var c=oblCalc(o);
      R.push([o.title,o.party,o.total,o.monthly,o.months,o.start,o.dueDay,c.paid,c.left,c.next]); });
  } else if(key==='mat'){
    H=['اسم المادة','التصنيف','الوحدة','الرصيد الافتتاحي','الوارد','الصادر','الرصيد الحالي',
       'سعر الوحدة $','قيمة المخزون $','حد التنبيه','ملاحظات'];
    (ST.materials||[]).forEach(function(m){ var t=matStock(m.id);
      R.push([m.name,m.cat,m.unit,t.open,t.inQ,t.outQ,t.now,m.price,t.val,m.minQty,m.note]); });
  } else if(key==='pksh'){
    H=['ورشة الامبلاج','سلّمت (دزينة)','استلمت (دزينة)','الرصيد عنده (دزينة)',
       'مستحقّات الامبلاج $','أقرب موعد','عدد الحركات'];
    packShops().forEach(function(g){
      R.push([g.n,g.sent,g.back,g.bal,g.due,g.nextDue,g.n2]); });
  } else if(key==='fin'){
    H=['الصنف','النوع','الطول','اللون','أُنتج (دزينة)','خرج (دزينة)','الموجود (دزينة)',
       'وزن الدزينة (غ)','كلفة الدزينة $','قيمة المخزون $'];
    goods(null).forEach(function(g){
      R.push([g.k,g.kind,g.len,g.color,g.made,g.out,g.now,g.wt,g.cost,g.val]); });
  } else if(key==='cst'){
    H=['اسم الكلفة','التاريخ','النوع','أسود','أبيض','كحلي','جينز','فواتح','رمادي',
       'كلفة الخيط $','كلفة السباندكس $','المصاريف الثابتة $','الامبلاج $','الكلفة الإجمالية $',
       'سعر البيع $','الربح $','ملاحظة'];
    (ST.costs||[]).forEach(function(x){
      R.push([x.name,x.date,x.type,x.black,x.white,x.navy,x.jeans,x.light,x.grey,
              x.yarnCost,x.spandexCost,x.fixedCost,x.packCost,x.total,x.price,x.profit,x.note]); });
  } else {
    var map={exp:['date','desc','cat','amount'], syp:['date','desc','amount','rate'],
      pay:['date','customer','saleId','amount','method','note'],
      cap:['date','partner','from','amount','method','note'], pri:['customer','amount'],
      opay:['date','oblId','amount','method','note'],
      task:['title','prio','due','done','note','date'],
      note:['folder','title','body','date'],
      merch:['name','phone','whats','address','note'],
      mmov:['date','matId','dir','qty','price','note'],
      prod:['date','dir','kind','len','color','dozens','weight','cost','note'],
      pack:['date','dir','shop','kind','len','dozens','price','due','note']};
    var head={exp:['التاريخ','البيان','التصنيف','المبلغ $'],
      syp:['التاريخ','البيان','المبلغ ل.س','سعر الدولار'],
      pay:['التاريخ','الزبون','رقم البيعة','المبلغ $','الطريقة','ملاحظات'],
      cap:['التاريخ','الشريك','المصدر','المبلغ $','الطريقة','ملاحظات'],
      pri:['الزبون','المبلغ $'],
      opay:['التاريخ','رقم الالتزام','المبلغ $','الطريقة','ملاحظات'],
      task:['المهمة','الأولوية','تاريخ التنفيذ','منفّذة','تفاصيل','تاريخ الإضافة'],
      note:['المجلّد','العنوان','النص','التاريخ'],
      merch:['اسم المورّد','الهاتف','واتساب','العنوان','ملاحظات'],
      mmov:['التاريخ','المادة','الحركة','الكمية','سعر الوحدة $','ملاحظات'],
      prod:['التاريخ','الحركة','النوع','الطول','اللون','دزينات','وزن الدزينة','كلفة الدزينة $','ملاحظات'],
      pack:['التاريخ','الحركة','الورشة','النوع','الطول','دزينات','سعر الامبلاج $','موعد التسليم','ملاحظات']};
    H=head[key]; var cols=map[key];
    var LK={exp:'expenses',syp:'syp',pay:'payments',cap:'capital',pri:'priors',
            opay:'oblPays',task:'tasks',note:'notes',merch:'merchants',
            mmov:'matMoves',prod:'production',pack:'packing'};
    (ST[LK[key]]||[]).forEach(function(x){
      R.push(cols.map(function(c){ return x[c]; })); });
  }
  var lines=[H.map(csvCell).join(',')];
  R.forEach(function(r){ lines.push(r.map(csvCell).join(',')); });
  return { text:'﻿'+lines.join('\r\n'), rows:R.length };
}
function openExport(){
  $('modal').innerHTML='<h3>تصدير CSV</h3>'
    + '<div class="picks">'+EXPORTS.map(function(e){
        return '<button onclick="doExport(\'' +e[0]+ '\')">'+svg('csv')
          + '<span>'+esc(e[1])+'</span></button>'; }).join('')+'</div>'
    + '<div class="fhint" style="margin-top:10px">يُنزَّل ملف تفتحه في إكسل. '
    + 'إذا لم ينجح التنزيل، يظهر لك النص لنسخه.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}
function doExport(key){
  var nm=''; EXPORTS.forEach(function(e){ if(e[0]===key) nm=e[1]; });
  var C=csvOf(key);
  if(!C.rows){ toast('لا يوجد بيانات بـ'+nm); return; }
  var ok=false;
  try{
    var b=new Blob([C.text],{type:'text/csv;charset=utf-8'});
    var u=URL.createObjectURL(b), a=document.createElement('a');
    a.href=u; a.download='daftar-'+key+'-'+today()+'.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },1500);
    ok=true;
  }catch(e){ ok=false; }
  closeM();
  if(ok) toast('نزّل '+nm+' — '+C.rows+' سطر');
  else showCsv(nm,C.text);
}
function showCsv(nm,txt){
  $('modal').innerHTML='<h3>'+esc(nm)+'</h3>'
    + '<div class="fld"><textarea id="csvBox" rows="10" dir="ltr" '
    + 'style="font-size:12px">'+esc(txt)+'</textarea></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn" onclick="copyCsv()">نسخ الكل</button></div>';
  $('mask').style.display='flex';
}
function copyCsv(){
  var t=$('csvBox'); t.focus(); t.select();
  try{ document.execCommand('copy'); toast('نُسخ'); }catch(e){ toast('اختر النص وانسخه يدوياً'); }
}
