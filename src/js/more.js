/* ═════════════════ صفحات «المزيد» وترتيبها ═════════════════ */
/* كل صفحة بمفتاحها واسمها وأيقونتها. الترتيب محفوظ بالإعدادات،
   فلو أضفنا صفحة جديدة لاحقاً تظهر تلقائياً بمجموعة «الأكثر استخداماً». */
var MORET = [
  ['ai',    'المساعد الذكي',       'ai'],
  ['prof',  'بروفايل المعمل',      'share'],
  ['obl',   'التزامات وأقساط',     'obl'],
  ['notes', 'الملاحظات والمهام',   'note'],
  ['tgin',  'مدخلات تيليغرام',     'note'],
  ['merch', 'الزبائن والموردين',    'merch'],
  ['pack',  'الامبلاج والورشات',   'truck'],
  ['wh',    'المستودع والإنتاج',   'box'],
  ['cost',  'حاسبة الكلفة',        'cost'],
  ['sum',   'الملخص التفصيلي',     'sum'],
  ['fx',    'تصريف العملة',        'scale'],
  ['dbt',   'الديون الخارجية',     'debt'],
  ['ast',   'أصول المعمل',         'box'],
  ['spl',   'تقاسم الأرباح',       'scale'],
  ['mcl',   'ربح الشهر',           'chart'],
  ['zak',   'الزكاة',              'scale'],
  ['ptr',   'الشركاء ورأس المال',  'cust'],
  ['mov',   'كل حركات المال',      'sheet'],
  ['aud',   'آخر التغييرات',       'edit'],
  ['sug',   'اقتراحات تطويرية',    'idea']
];
function moreDef(k){ for(var i=0;i<MORET.length;i++) if(MORET[i][0]===k) return MORET[i]; return null; }

/* السطر التحتاني لكل بلاطة — يُحتسب وقت العرض */
function moreSub(k){
  try{
    if(k==='ai')    return ST.aiOn?'اسألني عن أرقامك':'محتاج تفعيل';
    if(k==='prof')  return 'بطاقة تشاركها';
    if(k==='sug'){ var _so=(ST.suggestions||[]).filter(sugOpen).length;
      return _so?(_so+' مفتوحة'):'ملاحظات وتعديلات للتطوير'; }
    if(k==='obl')   return ST.obligations.length?(ST.obligations.length+' التزام'):'لا يوجد التزامات';
    if(k==='notes') return ST.tasks.filter(function(t){return !t.done;}).length+' مهمة مفتوحة';
    if(k==='merch'){
      var nm=ST.merchants.length, nc=(ST.custRecs||[]).length;
      return nc+' زبون · '+nm+' مورّد';
    }
    if(k==='pack'){ var t=packTotals();
      return t.shops?(t.shops+' ورشة · '+qty(t.bal)+' دزينة عندهم'):'لا يوجد حركات'; }
    if(k==='wh')    return (ST.materials||[]).length+' مادة · '
      + qty(goods(null).reduce(function(a,g){return a+g.now;},0))+' دزينة';
    if(k==='cost')  return (ST.costs||[]).length?((ST.costs||[]).length+' كلفة محفوظة'):'احسب كلفة دزينة';
    if(k==='sum')   return usd(balances().cash)+' سيولة';
    if(k==='fx'){
      var bb=balances();
      return bb.syp ? (qty(bb.syp)+' ل.س بالصندوق') : 'دولار ← سوري';
    }
    if(k==='dbt'){
      var D=dbtTotals();
      return D.owed>0.005 ? ('عليك '+usd(D.owed)) : 'لا يوجد ديون';
    }
    if(k==='ast'){
      var A=expBuckets(null);
      return A.cap>0.005 ? (usd(A.cap)+' أصول') : 'لا يوجد أصول مسجّلة';
    }
    if(k==='spl'){
      var S2=(ST.splits||[]);
      return S2.length ? (Math.max(1,Math.round(S2.length/Math.max(1,shrFor(today()).length)))
        + ' تسوية موثّقة') : 'وزّع الأرباح على الشركاء';
    }
    if(k==='zak'){
      var Z=(ST.zakats||[]).length;
      return Z?(Z+' حساب محفوظ'):'احسب زكاة كل شريك';
    }
    if(k==='mcl'){
      var C=(ST.closes||[]).length;
      return C?(C+' شهر مقفول'):'احسب ربحك الحقيقي';
    }
    if(k==='ptr')   return partners().filter(function(p){return p.n!==NOPTR;}).length
      +' شريك · '+usd(ptrTotal());
  }catch(e){}
  return '';
}

/* الترتيب المحفوظ: «مفاتيح الأكثر | مفاتيح الأقل».
   أي مفتاح جديد ما بالقائمة ينضاف لآخر «الأكثر» — هكذا لا تضيع صفحة أبداً. */
function moreOrder(){
  var raw = (ST && ST.moreOrder!=null) ? str(ST.moreOrder) : '';
  var parts = raw.split('|');
  var top=[], bot=[], seen={};
  function take(txt, into){
    str(txt).split(',').forEach(function(k){
      k=k.trim();
      if(k && !seen[k] && moreDef(k)){ seen[k]=1; into.push(k); }
    });
  }
  take(parts[0]||'', top);
  take(parts[1]||'', bot);
  MORET.forEach(function(x){ if(!seen[x[0]]) top.push(x[0]); });
  return { top:top, bot:bot };
}
function moreSave(o){
  var val = o.top.join(',') + '|' + o.bot.join(',');
  ST.moreOrder = val;
  saveSetting('ترتيب المزيد', val, 'الترتيب طُبّق ولم يُحفظ');
}

function moreTiles(keys){
  /* صفحات «المزيد» كقائمة: نفس الأيقونة وسطر المعلومات، أسرع بالقراءة من البلاطات */
  var rows=keys.filter(canSee).map(function(k){
    var d=moreDef(k); if(!d) return '';
    var sub=moreSub(k);
    return '<button onclick="go(\''+k+'\')">'
      + '<i class="mli">'+svg(d[2],1.85)+'</i>'
      + '<span class="tl-m"><b>'+esc(d[1])+'</b>'+(sub?('<i>'+esc(sub)+'</i>'):'')+'</span>'
      + '<span class="tl-a">›</span></button>';
  }).join('');
  return '<div class="card"><div class="menu tools more">'+rows+'</div></div>';
}

/* ══════════════════════════════════════════════════════════════
   صفحة الأصول
   ─────────────────────────────────────────────────────────────
   الأصل هو كل مصروف تأسيسي: مكنات، تجهيزات، كهرباء المعمل، دهان،
   سقيفة… هذه المصاريف ما تنقّص الربح لأنها ما راحت — تحوّلت لملك
   للمعمل. فالصفحة هي جرد لهالملك، مجمّع حسب نوعه.
   ══════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════
   ربط البنود بالأصول
   ─────────────────────────────────────────────────────────────
   كل مصروف تأسيسي (وكل قسط على التزام تأسيسي) ينربط بأصل واحد.
   الربط ينخزّن بخانة واحدة بالإعدادات: «بندId>أصلId» مفصولين
   بفاصلة — بلا لا نضيف عمود ولا نلمس أي سطر مسجّل.
   ══════════════════════════════════════════════════════════════ */
function astLinkMap(){
  var m={};
  str(ST&&ST.astLink).split(/[,\n]+/).forEach(function(part){
    var a=str(part).split('>');
    if(a.length<2) return;
    var k=str(a[0]).trim(), v=str(a[1]).trim();
    if(k && v) m[k]=v;
  });
  return m;
}
function astLinkSet(itemId, astId){
  var m=astLinkMap();
  if(astId) m[itemId]=astId; else delete m[itemId];
  var out=[]; for(var k in m) out.push(k+'>'+m[k]);
  var txt=out.join(',');
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'ربط الأصول',value:txt}], function(){ busy(false); ST.astLink=txt; render(); }, function(e){ busy(false); fail(e); });
}
/* كل البنود التأسيسية بمفتاح موحّد */
function astItems(){
  var out=[];
  (ST.expenses||[]).forEach(function(x){
    if(expBucket(x)!=='تأسيسي') return;
    out.push({ id:'e:'+String(x.id), d:str(x.date), t:str(x.desc),
               cat:str(x.cat), v:r2(Number(x.amount)||0), cur:'$' });
  });
  (ST.syp||[]).forEach(function(x){
    if(expBucket(x)!=='تأسيسي') return;
    var rt=Number(x.rate)||0; if(!rt) return;
    out.push({ id:'s:'+String(x.id), d:str(x.date), t:str(x.desc),
               cat:str(x.cat), v:r2((Number(x.amount)||0)/rt), cur:'ل.س' });
  });
  oblCapPays().forEach(function(x){
    out.push({ id:x.id, d:x.d, t:x.t, cat:x.cat, v:x.v, cur:'$' });
  });
  out.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  return out;
}
/* ══════════════════════════════════════════════════════════════
   سجل الأصول (v01.38)
   ─────────────────────────────────────────────────────────────
   • «تفاصيل الأصول» (JSON بالإعدادات): لكل أصل عدد القطع وسعر القطعة
     والالتزام المربوط فيه. قيمة الأصل = العدد × السعر + بنوده الإضافية.
   • دفعات الالتزام المربوط بأصل لا تنعدّ بنود — تتوزّع على أصوله
     كـ«مدفوع» حسب قيمة كل أصل (مثلاً صفقة سيرقدار على أصلين).
   • «تصنيف بنود الأصول»: كل بند جوّا الأصل إلو تصنيف فرعي (السقيفة،
     مواد كهرباء…) حتى نعرف عشو انصرفت المصاري.
   • مصروف تصنيفه «أصول» وما رُبط بأصل → يظهر تلقائياً كأصل جديد.
   ══════════════════════════════════════════════════════════════ */
function astInfoAll(){
  try{ var o=JSON.parse(str(ST&&ST.astInfo)||'{}'); return (o&&typeof o==='object')?o:{}; }
  catch(e){ return {}; }
}
function astSubMap(){
  var m={};
  str(ST&&ST.astSub).split(/[,\n]+/).forEach(function(p){
    var a=str(p).split('>'); if(a.length<2) return;
    var k=str(a[0]).trim(), v=str(a.slice(1).join('>')).trim();
    if(k && v) m[k]=v;
  });
  return m;
}
function astCfgSave(key, stKey, txt, msg){
  busy(true);
  srv('mutate',['cfg', 'setting', {key:key,value:txt}], function(){ busy(false); ST[stKey]=txt; render(); if(msg) toast(msg); }, function(e){ busy(false); fail(e); });
}

/* الأصول مع بنودها ومجاميعها
   أصل إلو عدد × سعر: قيمته ثابتة، والمدفوع يبلّش من صفر وبيزيد مع كل
   دفعة تربطها فيه — فما في شيء ينعدّ مرتين.
   أصل بلا عدد وسعر: قيمته = مجموع البنود المربوطة فيه.
   دفعات الأقساط غير المربوطة تظهر تلقائياً «بانتظار الربط» وما تدخل بالإجمالي. */
function astList(){
  var link=astLinkMap(), sub=astSubMap(), info=astInfoAll(), items=astItems();
  var A={}, order=[], absorb={};
  (ST.assets||[]).forEach(function(a){
    var id=String(a.id), f=info[id]||{};
    var q=Number(f.q)||0, u=Number(f.u)||0;
    var g={ a:a, id:id, q:q, u:u, base:r2(q*u), o:str(f.o), v:r2(q*u), paid:0, n:0, items:[], pays:[] };
    (f.x||[]).forEach(function(k){ absorb[k]=1; });
    A[id]=g; order.push(g);
  });
  var loose=[], pend=[];
  items.forEach(function(it){
    if(absorb[it.id]) return;
    var isPay=(it.kind==='opay'||it.kind==='pre');
    var k=link[it.id];
    if(k && A[k]){
      var g=A[k];
      if(g.base>0){ g.pays.push(it); g.paid=r2(g.paid+it.v); return; }
      it.sub=sub[it.id]||'';
      g.items.push(it); g.n++; g.v=r2(g.v+it.v); g.paid=r2(g.paid+it.v); return;
    }
    if(isPay){ pend.push(it); return; }
    if(cnorm(str(it.cat))===cnorm('أصول')){
      order.push({ a:{name:it.t,date:it.d}, id:'', auto:it.id, q:1, u:it.v, base:0, o:'',
                   v:it.v, paid:it.v, n:1, items:[it], pays:[] });
      return;
    }
    loose.push(it);
  });
  var tot=0, paid=0;
  order.forEach(function(g){ tot+=g.v; paid+=Math.min(g.paid,g.v); });
  loose.forEach(function(it){ tot+=it.v; paid+=it.v; });
  order.sort(function(a,b){ return b.v-a.v; });
  return { rows:order, loose:loose, pend:pend, tot:r2(tot), paid:r2(paid), left:r2(tot-paid) };
}
var ASTOPEN='', ASTSUB='';
function astOpen(c){ ASTOPEN=(ASTOPEN===c?'':c); ASTSUB=''; render(); }
function astSubOpen(c){ ASTSUB=(ASTSUB===c?'':c); render(); }
function astPick(itemId){
  var A=(ST.assets||[]);
  if(!A.length){ toast('أنشئ أصلاً أولاً'); return; }
  var cur=astLinkMap()[itemId]||'';
  $('modal').innerHTML='<h3>اربط البند بأصل</h3>'
    + '<div class="fld"><label>الأصل</label>'
    + '<select id="astSel">'
    + '<option value="">— بلا ربط —</option>'
    + A.map(function(a){
        return '<option value="'+esc(a.id)+'"'+(String(cur)===String(a.id)?' selected':'')
          + '>'+esc(str(a.name))+'</option>'; }).join('')
    + '</select></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="astPickDo(\''+esc(itemId)+'\')">ربط</button></div>';
  $('mask').style.display='flex';
}
function astPickDo(itemId){
  var el=$('astSel');
  closeM();
  astLinkSet(itemId, el?str(el.value):'');
}
/* العدد وسعر القطعة والالتزام */
function astInfoEdit(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var a=findRec('ast',id); if(!a) return;
  var f=astInfoAll()[String(id)]||{};
  $('modal').innerHTML='<h3>'+esc(str(a.name))+'</h3>'
    + '<div class="fld"><label>عدد القطع</label><input id="aiQ" type="number" inputmode="decimal" value="'+(f.q||'')+'" placeholder="مثلاً 8"></div>'
    + '<div class="fld"><label>سعر القطعة $</label><input id="aiU" type="number" inputmode="decimal" value="'+(f.u||'')+'" placeholder="مثلاً 1100"></div>'
    + '<div class="fld"><label>الالتزام / الأقساط المربوطة</label><select id="aiO"><option value="">— مدفوع كامل، بلا أقساط —</option>'
    + (ST.obligations||[]).map(function(o){
        return '<option value="'+esc(o.id)+'"'+(String(f.o||'')===String(o.id)?' selected':'')+'>'
          + esc(str(o.title))+' — '+usd(Number(o.total)||0)+'</option>'; }).join('')
    + '</select></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="astInfoDo(\''+esc(id)+'\')">حفظ</button></div>';
  $('mask').style.display='flex';
}
function astInfoDo(id){
  var q=Number(str($('aiQ')&&$('aiQ').value).replace(/,/g,''))||0;
  var u=Number(str($('aiU')&&$('aiU').value).replace(/,/g,''))||0;
  var o=str($('aiO')&&$('aiO').value);
  closeM();
  var all=astInfoAll(), cur=all[String(id)]||{};
  if(!q && !u && !o){ delete all[String(id)]; }
  else { cur.q=q; cur.u=u; if(o) cur.o=o; else delete cur.o; all[String(id)]=cur; }
  astCfgSave('تفاصيل الأصول','astInfo', JSON.stringify(all), 'حُفظ ✓');
}
/* التصنيف الفرعي لبند جوّا الأصل */
function astSubEdit(itemId){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var m=astSubMap(), seen={}, opts=[];
  Object.keys(m).forEach(function(k){ if(!seen[m[k]]){ seen[m[k]]=1; opts.push(m[k]); } });
  $('modal').innerHTML='<h3>تصنيف البند</h3>'
    + '<div class="fld"><label>التصنيف</label><input id="asubIn" list="asubL" value="'+esc(m[itemId]||'')+'" placeholder="مثلاً: مواد كهرباء">'
    + '<datalist id="asubL">'+opts.map(function(o){ return '<option value="'+esc(o)+'">'; }).join('')+'</datalist></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="astSubDo(\''+esc(itemId)+'\')">حفظ</button></div>';
  $('mask').style.display='flex';
}
function astSubDo(itemId){
  var v=str($('asubIn')&&$('asubIn').value).replace(/[,>]/g,' ').trim();
  closeM();
  var m=astSubMap();
  if(v) m[itemId]=v; else delete m[itemId];
  var out=[]; for(var k in m) out.push(k+'>'+m[k]);
  astCfgSave('تصنيف بنود الأصول','astSub', out.join(','));
}
function astItemLine(i){
  return '<div style="display:flex;gap:8px;justify-content:space-between;'
    + 'font-size:12px;color:var(--mut);line-height:1.9">'
    + '<span>'+esc(i.t||'—')+' <span style="opacity:.6">'+dmy(i.d)+'</span></span>'
    + '<span style="display:flex;gap:6px;align-items:center">'
    + '<bdi style="direction:ltr">'+usd(i.v)+'</bdi>'
    + (canEdit()&&i.id
        ? (((i.kind!=='opay'&&i.kind!=='pre')?('<button type="button" class="bkb" style="padding:3px 7px" '
           + 'onclick="astSubEdit(\''+esc(i.id)+'\')">تصنيف</button>'):'')
           + '<button type="button" class="bkb" style="padding:3px 7px" '
           + 'onclick="astLinkSet(\''+esc(i.id)+'\',\'\')">فكّ</button>')
        : '')
    + '</span></div>';
}
function astBody(g){
  var h='';
  if(g.q || g.u)
    h+='<div style="font-size:12.5px;line-height:1.9">'
      + '<b>'+qty(g.q)+'</b> قطعة × <b>'+usd(g.u)+'</b> = '+usd(g.base)+'</div>';
  if(g.base>0){
    var o=g.o?oblById(g.o):null;
    h+='<div style="font-size:12.5px;line-height:1.9;margin-top:4px">'
      + 'المدفوع المربوط: <b>'+usd(g.paid)+'</b> · الباقي <b>'+usd(r2(Math.max(0,g.v-g.paid)))+'</b>'
      + (o?(' · الالتزام: '+esc(str(o.title))):'')+'</div>'
      + (g.pays.length
         ? '<div style="margin:4px 0 8px">'+g.pays.map(astItemLine).join('')+'</div>'
         : '');
  }
  if(g.items.length){
    var hasSub=g.items.some(function(i){ return !!i.sub; });
    if(!hasSub){
      h+='<div style="margin-top:6px">'+g.items.map(astItemLine).join('')+'</div>';
    } else {
      var G={}, ord=[];
      g.items.forEach(function(i){
        var k=i.sub||'بلا تصنيف';
        if(!G[k]){ G[k]={k:k,v:0,list:[]}; ord.push(G[k]); }
        G[k].v=r2(G[k].v+i.v); G[k].list.push(i);
      });
      ord.sort(function(a,b){ return b.v-a.v; });
      h+='<div style="margin-top:6px">'+ord.map(function(sg){
        var key=g.id+'|'+sg.k, op=(ASTSUB===key);
        return '<button type="button" onclick="astSubOpen(\''+esc(key)+'\')" '
          + 'style="all:unset;cursor:pointer;display:flex;width:100%;justify-content:space-between;'
          + 'font-size:13px;line-height:2.1;border-bottom:1px solid var(--line)">'
          + '<span>'+(op?'▾ ':'▸ ')+'<b>'+esc(sg.k)+'</b> <span style="opacity:.6">'+sg.list.length+' بند</span></span>'
          + '<bdi style="direction:ltr;font-weight:600">'+usd(sg.v)+'</bdi></button>'
          + (op?('<div style="padding:4px 10px 8px">'+sg.list.map(astItemLine).join('')+'</div>'):'');
      }).join('')+'</div>';
    }
  } else if(!g.base){
    h+='<div class="empty" style="padding:8px">لا توجد بنود مرتبطة بهذا الأصل</div>';
  }
  if(canEdit()){
    h+='<div class="pkacts" style="margin-top:8px">';
    if(g.id)
      h+='<button type="button" class="bkb" onclick="astInfoEdit(\''+esc(g.id)+'\')">العدد والسعر</button>'
        + '<button type="button" class="bkb" onclick="openM(\'ast\',\''+esc(g.id)+'\')">تعديل الاسم</button>'
        + '<button type="button" class="bkb" onclick="del(\'ast\',\''+esc(g.id)+'\')" style="color:var(--red)">حذف</button>';
    else if(g.auto)
      h+='<button type="button" class="bkb on" onclick="astPick(\''+esc(g.auto)+'\')">ضمّه إلى أصل موجود</button>';
    h+='</div>';
  }
  return h;
}
function scrAssets(){
  var AL=astList(), B=expBuckets(null);
  var h=backBar()
   + '<div class="hero"><div class="lab">أصول المعمل</div>'
   + '<div class="val">'+usd(AL.tot)+'</div>'
   + '<div class="sub">'+AL.rows.length+' أصل · مدفوع '+usd(AL.paid)
   +   (AL.left>0.005?(' · باقي أقساط '+usd(AL.left)):'')+'</div></div>';

  if(canAdd()) h+='<div class="cta" style="margin-bottom:12px">'
   + '<button class="btn" onclick="openM(\'ast\')">'+svg('box')
   + 'أصل جديد</button></div>';

  if(AL.rows.length){
    h+=sec('الأصول', AL.rows.length+' أصل',null,null,'box')
     + '<div class="card"><div class="rows">'
     + AL.rows.map(function(g){
         var key=g.id||('auto:'+g.auto), op=(ASTOPEN===key), left=r2(g.v-g.paid);
         var sub=(g.q>1?(qty(g.q)+' × '+usd(g.u)):(g.n?(g.n+' بند'):'قطعة واحدة'))
           + (g.a.date?(' · '+dmy(g.a.date)):'')
           + (g.auto?' · من تصنيف «أصول»':'')
           + (g.a.note?(' · '+esc(str(g.a.note))):'');
         var row='<button class="r" type="button" onclick="astOpen(\''+esc(key)+'\')">'
          + '<div class="chip">'+svg('box')+'</div>'
          + '<div class="m"><div class="t">'+esc(str(g.a.name))+'</div>'
          + '<div class="s">'+sub+'</div></div>'
          + '<div class="x"><div class="a">'+usd(g.v)+'</div>'
          + '<div class="s"'+(left>0.005?' style="color:var(--amb)"':'')+'>'
          +   (left>0.005?('باقي '+usd(left)):'مدفوع')+'</div></div></button>';
         if(op) row+='<div class="r" style="background:var(--card2);display:block">'+astBody(g)+'</div>';
         return row;
       }).join('')
     + '<div class="r" style="background:var(--card2)">'
     + '<div class="chip" style="background:transparent"></div>'
     + '<div class="m"><div class="t">إجمالي الأصول</div>'
     + '<div class="s">مدفوع '+usd(AL.paid)+(AL.left>0.005?(' · باقي '+usd(AL.left)):'')+'</div></div>'
     + '<div class="x"><div class="a">'+usd(AL.tot)+'</div></div></div>'
     + '</div></div>';
  } else {
    h+='<div class="card"><div class="empty">لا يوجد أصول بعد — اضغط «أصل جديد»</div></div>';
  }

  if(AL.pend.length){
    var pv=0; AL.pend.forEach(function(x){ pv+=x.v; });
    h+=sec('دفعات أقساط بانتظار الربط', AL.pend.length+' دفعة · '+usd(r2(pv)),null,null,'cash')
     + '<div class="card"><div class="rows">'
     + AL.pend.map(function(i){
         return '<div class="r">'
          + '<div class="chip">'+svg('cash')+'</div>'
          + '<div class="m"><div class="t">'+esc(i.t||'—')+'</div>'
          + '<div class="s">'+dmy(i.d)+'</div>'
          + (canEdit()
             ? ('<div class="pkacts" style="margin-top:6px">'
                + '<button type="button" class="bkb on" onclick="astPick(\''+esc(i.id)+'\')">'
                + 'اربطها بأصل</button></div>')
             : '')
          + '</div>'
          + '<div class="x"><div class="a">'+usd(i.v)+'</div></div></div>';
       }).join('')
     + '</div></div>';
  }

  if(AL.loose.length){
    var lv=0; AL.loose.forEach(function(x){ lv+=x.v; });
    h+=sec('بنود تأسيسية غير مربوطة', AL.loose.length+' بند · '+usd(r2(lv)),null,null,'pri')
     + '<div class="card"><div class="rows">'
     + AL.loose.slice(0,60).map(function(i){
         return '<div class="r">'
          + '<div class="chip">'+svg(catIco(i.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(i.t||'—')+'</div>'
          + '<div class="s">'+dmy(i.d)+' · '+esc(i.cat||'بلا تصنيف')
          +   (i.cur==='ل.س'?' · بالسوري':'')+'</div>'
          + (canEdit()
             ? ('<div class="pkacts" style="margin-top:6px">'
                + '<button type="button" class="bkb on" onclick="astPick(\''+esc(i.id)+'\')">'
                + 'اربطه بأصل</button></div>')
             : '')
          + '</div>'
          + '<div class="x"><div class="a">'+usd(i.v)+'</div></div></div>';
       }).join('')
     + '</div></div>';
  }

  h+=sec('للمقارنة',null,null,null,'chart')+'<div class="grid">'
   + kpi('مصاريف جارية', usd(B.run), null, B.runN+' حركة','exp')
   + kpi('مصاريف تأسيسية', usd(B.cap), null, B.capN+' حركة','box')
   + kpi('مسحوبات الشركاء', usd(B.draw), B.draw>0.005?'amb':'', B.drawN+' حركة','cust')
   + '</div>';
  return h;
}

/* ══════════════════════════════════════════════════════════════
   صفحة تقاسم الأرباح
   ─────────────────────────────────────────────────────────────
   تحسب ربح فترة كاملة (من تاريخ لتاريخ) من نفس معادلة ربح الشهر،
   توزّعه على الشركاء حسب نسبهن، تنقّص مسحوبات كل واحد، وبتطلع
   الصافي المستحق له. ولما تضغط «وثّق التسوية» يُحفظ سجل ثابت
   بالشيت — رقم مجمّد لا يتغيّر لو تعدّلت البيانات لاحقاً.
   ══════════════════════════════════════════════════════════════ */
var SPL = { from:'', to:'' };
function splFrom(){
  if(SPL.from) return SPL.from;
  /* الافتراضي: من أول يوم بالدفتر — والمستخدم يضيّق الفترة إذا يحتاج */
  var mn='';
  [ST.sales,ST.expenses,ST.syp,ST.capital].forEach(function(L){
    (L||[]).forEach(function(x){ var d=str(x.date);
      if(d && (!mn || d<mn)) mn=d; }); });
  return mn || today();
}
function splTo(){ return SPL.to || today(); }
function splSet(k,v){ SPL[k]=str(v); render(); }
/* ربح الفترة = مجموع ربح الأشهر الذي جوّاتها */
function splCalc(){
  var f=splFrom(), t=splTo();
  var o={ f:f, t:t, months:[], profit:0, draws:{}, drawTot:0, cap:{}, capTot:0 };
  var m=f.slice(0,7), end=t.slice(0,7), guard=0;
  while(m<=end && guard++<120){
    var mo=null;
    try{ mo=mclCalc(m,1); }catch(e){}
    if(mo && mo.profit!=null){
      o.months.push({ m:m, p:mo.profit });
      o.profit+=mo.profit;
    }
    m=ymNext(m);
  }
  o.profit=r2(o.profit);
  /* المسحوبات ورأس المال جوّا الفترة بالضبط */
  function inP(d){ d=str(d); return d && d>=f && d<=t; }
  (ST.expenses||[]).forEach(function(x){
    var w=drawOf(x); if(!w||!inP(x.date)) return;
    o.draws[w]=r2((o.draws[w]||0)+(Number(x.amount)||0)); });
  (ST.syp||[]).forEach(function(x){
    var w=drawOf(x), rt=Number(x.rate)||0; if(!w||!rt||!inP(x.date)) return;
    o.draws[w]=r2((o.draws[w]||0)+(Number(x.amount)||0)/rt); });
  for(var k in o.draws) o.drawTot=r2(o.drawTot+o.draws[k]);
  (ST.capital||[]).forEach(function(x){
    var w=ptrCanon(x.partner);
    o.cap[w]=r2((o.cap[w]||0)+(Number(x.amount)||0));
    o.capTot=r2(o.capTot+(Number(x.amount)||0)); });
  /* التوزيع شهر بشهر — لأن النسب تتغيّر بنص الفترة.
     ربح كل شهر ينوزّع بالنسب الذي كانت معمول فيها بذاك الشهر. */
  var alloc={}, names=[];
  function seen(nm){ if(names.indexOf(nm)<0) names.push(nm); }
  o.months.forEach(function(mm){
    var L=shrFor(mm.m+'-01'), sm=0;
    L.forEach(function(x){ sm+=x.p; });
    if(!(sm>0)) return;
    L.forEach(function(x){
      seen(x.n);
      alloc[x.n]=r2((alloc[x.n]||0)+mm.p*x.p/sm);
    });
  });
  o.shares=shrFor(t);
  o.shares.forEach(function(x){ seen(x.n); });
  for(var dn in o.draws) seen(dn);
  var sum=0; o.shares.forEach(function(x){ sum+=x.p; });
  /* النسب اتغيّرت جوّا الفترة؟ منقوله للمستخدم بدل لا نخبّيه */
  o.mixed = (function(){
    var f0=shrTxt(shrFor(f)), t0=shrTxt(shrFor(t));
    return f0!==t0 ? (f0+'  ←  '+t0) : '';
  })();
  o.rows=names.map(function(nm){
    var cu=null;
    o.shares.forEach(function(x){ if(x.n===nm) cu=x.p; });
    var share=r2(alloc[nm]||0);
    var dr=r2(o.draws[nm]||0);
    return { n:nm, p:(cu==null?0:cu), share:share, draw:dr,
             net:r2(share-dr), cap:r2(o.cap[nm]||0) };
  });
  o.pctSum=sum;
  return o;
}
function splCard(o){
  return '<div class="card"><div class="rows">'
   + o.rows.map(function(r){
       return '<div class="r">'
        + '<div class="chip">'+svg('cust')+'</div>'
        + '<div class="m"><div class="t">'+esc(r.n)+' · '
        +   (Math.round(r.p*100)/100)+'٪</div>'
        + '<div class="s">حصته '+usd(r.share)+' · سحب '+usd(r.draw)
        +   (r.cap?(' · دفع رأس مال '+usd(r.cap)):'')+'</div></div>'
        + '<div class="x"><div class="a'+(r.net<0?' out':' in')+'">'+usd(r.net)+'</div>'
        + '<div class="s">'+(r.net<0?'عليه':'له')+'</div></div></div>';
     }).join('')
   + '<div class="r" style="background:var(--card2)">'
   + '<div class="chip" style="background:transparent"></div>'
   + '<div class="m"><div class="t">الإجمالي</div>'
   + '<div class="s">ربح الفترة '+usd(o.profit)+' · مسحوبات '+usd(o.drawTot)+'</div></div>'
   + '<div class="x"><div class="a">'+usd(r2(o.profit-o.drawTot))+'</div>'
   + '<div class="s">قابل للتوزيع</div></div></div>'
   + '</div></div>';
}
function scrSplit(){
  var o=splCalc();
  var done=(ST.splits||[]).slice().sort(function(a,b){
    return str(b.date).localeCompare(str(a.date)); });
  /* منجمّع التسويات المحفوظة حسب المعرّف تبع التسوية (نفس التاريخ والفترة) */
  var G={};
  done.forEach(function(x){
    var k=str(x.date)+'|'+str(x.from)+'|'+str(x.to);
    if(!G[k]) G[k]={ k:k, date:x.date, f:x.from, t:x.to, rows:[], note:str(x.note) };
    G[k].rows.push(x); });
  var GL=[]; for(var k in G) GL.push(G[k]);
  GL.sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });

  var h=backBar()
   + '<div class="hero"><div class="lab">ربح الفترة القابل للتوزيع</div>'
   + '<div class="val">'+usd(r2(o.profit-o.drawTot))+'</div>'
   + '<div class="sub">'+dmy(o.f)+' — '+dmy(o.t)+' · '+o.months.length+' شهر</div></div>'

   + '<div class="card pad">'
   + '<div class="fld"><label>من تاريخ</label>'
   + '<input type="date" value="'+esc(o.f)+'" onchange="splSet(\'from\',this.value)"></div>'
   + '<div class="fld"><label>لتاريخ</label>'
   + '<input type="date" value="'+esc(o.t)+'" onchange="splSet(\'to\',this.value)"></div>'
   + '<div class="fhint">'
   +   (o.mixed
       ? ('تغيّرت النسب خلال هذه الفترة: <b>'+esc(o.mixed)+'</b> — ربح كل شهر '
          + 'وُزّع بالنسب التي كانت معتمدة في ذلك الشهر.')
       : ('النسب المعتمدة في هذه الفترة: <b>'+esc(shrTxt(o.shares))+'</b>'))
   +   ' — تغيّرها من الإعدادات.</div>'
   + '</div>';

  if(Math.abs(o.pctSum-100)>0.5)
    h+='<div class="card pad" style="border:1px solid var(--amb);color:var(--amb);'
      +'font-size:13px;line-height:1.8">مجموع النسب '+(Math.round(o.pctSum*100)/100)
      +'٪ وليس 100٪ — صحّحها من الإعدادات قبل توثيق التسوية.</div>';

  h+=sec('حصة كل شريك', shrTxt(o.shares),null,null,'cust') + splCard(o);

  h+='<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + '<b style="color:var(--ink)">حصته</b> = ربح الفترة × نسبته.<br>'
   + '<b style="color:var(--ink)">سحب</b> = مصروفه الشخصي المسجّل خلال الفترة '
   + '(«مصروف + اسم الشريك») — هي مسحوبات على حساب أرباحه وليست مصروفاً للمعمل، '
   + 'ولذلك لا تُنقص ربح المعمل.<br>'
   + '<b style="color:var(--ink)">الصافي</b> = حصته ناقص مسحوباته. '
   + 'إذا ظهر سالباً فهذا يعني أنه سحب أكثر من حصته.<br>'
   + 'رأس المال المدفوع منفصل تماماً — هو ملكه في المعمل وليس ربحاً.'
   + '</div></div>';

  if(canEdit()) h+='<div class="cta" style="margin-top:12px">'
   + '<button class="btn" onclick="splSave()">'+svg('sheet')+'وثّق هذه التسوية</button></div>'
   + '<div class="fhint" style="padding:4px 4px 0">يُحفظ سجل ثابت في الدفتر — '
   + 'تُجمَّد الأرقام كما هي الآن، فلو عُدّلت البيانات لاحقاً يبقى التوثيق كما كان.</div>';

  h+=sec('التسويات الموثّقة', GL.length?(GL.length+' تسوية'):'لا يوجد',null,null,'obl');
  if(!GL.length) return h+'<div class="card"><div class="empty">لم توثّق أي تسوية بعد</div></div>';
  h+='<div class="card"><div class="rows">'
   + GL.map(function(g){
       var tot=0; g.rows.forEach(function(r){ tot+=Number(r.share)||0; });
       return '<div class="r" style="display:block">'
        + '<div style="display:flex;gap:9px;align-items:center">'
        + '<div class="chip">'+svg('obl')+'</div>'
        + '<div class="m"><div class="t">تسوية '+dmy(g.date)+'</div>'
        + '<div class="s">'+dmy(g.f)+' — '+dmy(g.t)+'</div></div>'
        + '<div class="x"><div class="a">'+usd(r2(tot))+'</div>'
        + '<div class="s">وُزّع</div></div></div>'
        + '<div class="rows" style="margin-top:6px">'
        + g.rows.map(function(r){
            var net=Number(r.net)||0, pd=Number(r.paid)||0, left=r2(net-pd);
            return '<div class="r" style="padding-inline:0">'
             + '<div class="m"><div class="t" style="font-size:12.5px">'
             +   esc(str(r.partner))+'</div>'
             + '<div class="s">حصة '+usd(r.share)+' · سحب '+usd(r.draws)
             +   ' · صافي '+usd(net)+(pd?(' · مدفوع '+usd(pd)):'')+'</div></div>'
             + '<div class="x">'
             + ((left>0.005 && canEdit())
                ? ('<button type="button" class="bkb on" onclick="splPay(\''
                   + esc(str(r.id))+'\')">اصرف له '+usd(left)+'</button>')
                : ('<span class="pill'+(net>0.005?' ok':'')+'">'
                   + (net<=0.005?'ليس له شيء':'صُرف ✓')+'</span>'))
             + '</div></div>';
          }).join('')
        + '</div>'
        + '<div style="font-size:12px;color:var(--mut);line-height:1.9">'
        + (g.note?('<br><span style="opacity:.7">'+esc(g.note)+'</span>'):'')
        + '</div></div>';
     }).join('')
   + '</div></div>';
  return h;
}
/* صرف حصة شريك من تسوية موثّقة:
   ينسجّل مصروف تصنيف «توزيع أرباح» — ينقّص السيولة، وما ينقّص
   الربح، وما يُحتسب مسحوبات بأي فترة جاية. وبينكتب «المدفوع»
   على سطر التسوية حتى يبقى التوثيق كامل. */
function splPay(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var r=findRec('spl',id); if(!r){ toast('لم أجد سطر التسوية'); return; }
  var net=Number(r.net)||0, pd=Number(r.paid)||0, left=r2(net-pd);
  if(!(left>0.005)){ toast('لم يبقَ له شيء'); return; }
  var a=window.prompt('كم تريد أن تصرف له؟ (الباقي له '+usd(left)+')', String(left));
  if(a==null) return;
  var amt=parseNum(str(a));
  if(amt==null||!(amt>0)){ toast('رقم غير صالح'); return; }
  if(amt>left+0.005){ toast('أكبر من الباقي له'); return; }
  var cash=balances().cash;
  if(amt>cash+0.005 && !window.confirm('السيولة '+usd(cash)+' وإنت  تصرف '
    +usd(amt)+'. هل أتابع؟')) return;

  /* ١ — المصروف: ينقّص السيولة */
  var ex={ date:today(), desc:'توزيع أرباح — '+str(r.partner),
           cat:'توزيع أرباح', amount:amt, kind:'جاري' };
  var tmp=localAdd('exp',ex);
  undoPush({act:'add',key:'exp',id:tmp,lab:'صرف حصة '+str(r.partner)});
  var wire=JSON.parse(JSON.stringify(ex));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'exp',act:'add',rec:wire,tmpId:tmp});

  /* ٢ — التوثيق: «المدفوع له» على سطر التسوية */
  var up=JSON.parse(JSON.stringify(r));
  up.paid=r2(pd+amt);
  localUpd('spl',up);
  Q.push({key:'spl',act:'update',rec:up});

  setSync(); pump(); render();
  toast('صُرف '+usd(amt)+' لـ'+str(r.partner)+' ✓');
}
function splSave(){
  var o=splCalc();
  if(!o.rows.length){ toast('لا يوجد شركاء بالنسب'); return; }
  if(Math.abs(o.pctSum-100)>0.5){ toast('مجموع النسب ليس 100٪'); return; }
  if(!window.confirm('توثيق تسوية أرباح\n\n'
    + 'الفترة: '+dmy(o.f)+' — '+dmy(o.t)+'\n'
    + 'ربح الفترة: '+usd(o.profit)+'\n\n'
    + o.rows.map(function(r){
        return r.n+' ('+(Math.round(r.p*100)/100)+'٪): حصة '+usd(r.share)
          + ' − سحب '+usd(r.draw)+' = '+usd(r.net); }).join('\n')
    + '\n\nسيُحفظ سجل ثابت. هل أنت متأكد؟')) return;
  var note=window.prompt('ملاحظة على التسوية (اختياري)','')||'';
  var td=today();
  o.rows.forEach(function(r){
    var rec={ date:td, from:o.f, to:o.t, partner:r.n, pct:r.p,
              profit:o.profit, share:r.share, draws:r.draw, net:r.net,
              paid:null, note:str(note) };
    var tmp=localAdd('spl',rec);
    var wire=JSON.parse(JSON.stringify(rec));
    if(isTmp(wire.id)) delete wire.id;
    Q.push({key:'spl',act:'add',rec:wire,tmpId:tmp});
  });
  setSync(); pump(); render();
  toast('وُثّقت التسوية ✓');
}

function scrMore(){
  var o=moreOrder();
  var h='';
  if(o.bot.length){
    h += sec('الأكثر استخداماً', null, 'ترتيب', 'go(\'more1\')', 'sheet')
       + moreTiles(o.top)
       + sec('الأقل استخداماً', null, null, null, 'box')
       + moreTiles(o.bot);
  } else {
    h += sec('الصفحات', null, 'ترتيب', 'go(\'more1\')', 'sheet')
       + moreTiles(o.top);
  }
  /* الأدوات صارت قائمة — أوضح وأسرع من البلاطات */
  var TOOLS=[
    ['cfg','الإعدادات', 'الدخول والمظهر والحسابات والبيانات', "go('cfg')", !canSee('cfg')],
    ['faceid','بصمة الوجه أو الإصبع','الدخول بلا كلمة مرور', "go('s-pass')", canSee('cfg')],
    ['box','الألوان والتصميم', THEMES.length+' لون وأشكال نوافذ', "go('look')", 0],
    ['cust','الحسابات والصلاحيات',
      ((ST.users||[]).length? ((ST.users||[]).length+' حساب') : 'حساب واحد'),
      "go('usr')", !canEdit()||noTools()],
    ['cloud','النسخ الاحتياطية', bkSub(), "go('bk')", noTools()],
    ['csv','تصدير CSV','13 جدول جاهزة للإكسل', "openExport()", noTools()],
    ['home','تحديث البيانات','اجلب آخر نسخة من الخادم', "reload()", 0],
    ['pri','سجل الأخطاء', ERRLOG.length?(ERRLOG.length+' خطأ'):'لا يوجد أخطاء',
      "showErrs()", noTools()],
    ['note','ربط بالتيليغرام',
      (str(ST.tgBot)?('سجّل بالصوت عبر '+str(ST.tgBot)):'سجّل مصاريفك ودفعاتك بالصوت'),
      "tgLinkMe()", !ST.tgOn],
    ['out','خروج','اقفل الدفتر', "logout()", 0, 1]
  ];
  h += sec('أدوات',null,null,null,'tools')
    + '<div class="card"><div class="menu tools">'
    + TOOLS.filter(function(t){ return !t[4]; }).map(function(t){
        return '<button onclick="'+t[3]+'"'+(t[5]?' class="dng"':'')+'>'
          + svg(t[0])
          + '<span class="tl-m"><b>'+esc(t[1])+'</b>'
          +   '<i>'+esc(t[2])+'</i></span>'
          + '<span class="tl-a">›</span></button>';
      }).join('')
    + '</div></div>'
    + '<div class="prange" style="margin-top:16px;text-align:center">'
    + (ST.hasUsers
       ? ('داخل باسم <b>'+esc(ST.me.name)+'</b> · صلاحية '+esc(myRole())+'<br>')
       : '')
    + 'دفتر المعمل<br>'
    + '<span style="opacity:.75">نسخة الواجهة: <bdi dir="ltr">'+BUILD+'</bdi></span>'
    + '</div>';
  return h;
}

/* ═════════════════ شاشة الترتيب ═════════════════ */
function moreRow(k, grp, idx, len){
  var d=moreDef(k);
  return '<div class="r">'
    + '<div class="chip">'+svg(d[2])+'</div>'
    + '<div class="m"><div class="t">'+esc(d[1])+'</div>'
    +   '<div class="s">'+esc(moreSub(k)||'صفحة')+'</div></div>'
    + '<div class="x" style="display:flex;gap:5px;flex-shrink:0">'
    +   '<button class="bkb" '+(idx===0?'disabled style="opacity:.35"':'')
    +     ' onclick="moreMove(\''+grp+'\','+idx+',-1)" aria-label="فوق">▲</button>'
    +   '<button class="bkb" '+(idx===len-1?'disabled style="opacity:.35"':'')
    +     ' onclick="moreMove(\''+grp+'\','+idx+',1)" aria-label="تحت">▼</button>'
    +   '<button class="bkb on" onclick="moreSwap(\''+grp+'\','+idx+')">'
    +     (grp==='top'?'▼ للأقل':'▲ للأكثر')+'</button>'
    + '</div></div>';
}

function scrMore1(){
  var o=moreOrder();
  return backBar()
    + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
    +   'رتّب الصفحات كما يناسبك. ضع ما تستخدمه كثيراً في الأعلى، والنادر '
    +   'انقله إلى «الأقل استخداماً». تبقى مجموعة الأدوات في مكانها في آخر الصفحة.'
    + '</div></div>'

    + sec('الأكثر استخداماً', o.top.length+' صفحة',null,null,'sheet')
    + (o.top.length
       ? ('<div class="card">'+o.top.map(function(k,i){ return moreRow(k,'top',i,o.top.length); }).join('')+'</div>')
       : '<div class="empty">فارغة — أعد صفحة من الأسفل</div>')

    + sec('الأقل استخداماً', o.bot.length+' صفحة',null,null,'box')
    + (o.bot.length
       ? ('<div class="card">'+o.bot.map(function(k,i){ return moreRow(k,'bot',i,o.bot.length); }).join('')+'</div>')
       : '<div class="empty">فارغة — انقل صفحة من الأعلى</div>')

    + sec('الإعدادات',null,null,null,'tools')
    + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
    +   'الإعدادات والنسخ الاحتياطية والتصدير والخروج — هذه تبقى '
    +   'في آخر صفحة «المزيد» دائماً ولا تُنقل.'
    + '</div></div>'

    + '<div class="card pad"><button class="btn g" onclick="moreReset()">'
    +   'استعد الترتيب الأصلي</button></div>';
}

function moreMove(grp, idx, dir){
  var o=moreOrder(), L=o[grp], to=idx+dir;
  if(to<0 || to>=L.length) return;
  var t=L[idx]; L[idx]=L[to]; L[to]=t;
  moreSave(o); renderBody();
}
function moreSwap(grp, idx){
  var o=moreOrder();
  var from=o[grp], to=(grp==='top')?o.bot:o.top;
  to.push(from.splice(idx,1)[0]);
  moreSave(o); renderBody();
}
function moreReset(){
  ST.moreOrder='';
  saveSetting('ترتيب المزيد', '', 'طُبّق ولم يُحفظ');
  renderBody(); toast('عاد الترتيب الأصلي');
}

/* ═════════════════ بلاطة تفاعلية ═════════════════ */
function tile(ic,t,fn,sub,cls){
  return '<button class="tl'+(cls?' '+cls:'')+'" onclick="'+fn+'">'
    + '<i class="tli">'+svg(ic,1.85)+'</i>'
    + '<span class="tlt">'+esc(t)+'</span>'
    + (sub?('<span class="tls">'+esc(sub)+'</span>'):'')+'</button>';
}
/* ═════════════════ العدّاد ═════════════════ */
/* رقم بزرّين — ترفع وبتنزّل بضغطة، وبتقدر تضغط على الرقم وتكتبه.
   الضغط المطوّل يسرّع التغيير. */
function spin(id,val,step,min,max,unit,dec){
  return '<div class="sp" data-sp="'+id+'" data-step="'+step+'" data-min="'+min
    + '" data-max="'+max+'" data-dec="'+(dec||0)+'">'
    + '<button type="button" class="sm" onclick="spStep(\'' +id+ '\',-1)"'
    +   ' onmousedown="spHold(\'' +id+ '\',-1)" ontouchstart="spHold(\'' +id+ '\',-1)">−</button>'
    + '<div class="sv"><input type="text" inputmode="decimal" id="sp-'+id+'" value="'+esc(val)+'">'
    + (unit?('<span class="su">'+esc(unit)+'</span>'):'')+'</div>'
    + '<button type="button" class="sm" onclick="spStep(\'' +id+ '\',1)"'
    +   ' onmousedown="spHold(\'' +id+ '\',1)" ontouchstart="spHold(\'' +id+ '\',1)">+</button>'
    + '</div>';
}
function spBox(id){ return document.querySelector('[data-sp="'+id+'"]'); }
function spGet(id){ var el=$('sp-'+id); return el?parseNum(el.value):null; }
function spSet(id,v){
  var b=spBox(id); if(!b) return;
  var dec=Number(b.getAttribute('data-dec'))||0;
  var mn=Number(b.getAttribute('data-min')), mx=Number(b.getAttribute('data-max'));
  if(v<mn) v=mn; if(v>mx) v=mx;
  v=Math.round(v*Math.pow(10,dec))/Math.pow(10,dec);
  $('sp-'+id).value=(dec?v.toFixed(dec):String(v));
}
function spStep(id,dir){
  var b=spBox(id); if(!b) return;
  var st=Number(b.getAttribute('data-step'))||1;
  var cur=spGet(id); if(cur==null) cur=0;
  spSet(id,cur+st*dir);
}
var SPT=null;
function spHold(id,dir){
  clearTimeout(SPT);
  var n=0;
  function go(){ n++; spStep(id,dir); SPT=setTimeout(go, n<4?420:(n<12?150:60)); }
  SPT=setTimeout(go,450);
  var stop=function(){ clearTimeout(SPT);
    document.removeEventListener('mouseup',stop);
    document.removeEventListener('touchend',stop); };
  document.addEventListener('mouseup',stop);
  document.addEventListener('touchend',stop);
}
/* أنواع الجرابات التي  نشتغل فيها — تظهر كاقتراحات بخانة البيان وبدفعة الإنتاج */
function sockTypes(){
  var out=[], i, j;
  for(i=0;i<CKIND.length;i++)
    for(j=0;j<CLEN.length;j++) out.push(CKIND[i][0]+' '+CLEN[j][0]);
  return out;
}
/* البيانات التي كتبها من قبل — تنضاف على الاقتراحات الجاهزة */
function pastItems(){
  var seen={}, out=[], L=ST.sales||[], i, v;
  for(i=L.length-1;i>=0 && out.length<8;i--){
    v=str(L[i].item).trim();
    if(v && !seen[v]){ seen[v]=1; out.push(v); }
  }
  return out;
}

/* صفّ اقتراحات — الضغط يعبّي الخانة */
function chips(k,list,note){
  if(!list||!list.length) return '';
  return '<div class="chps" data-for="'+esc(k)+'">'
    + (note?('<span class="chn">'+esc(note)+'</span>'):'')
    + list.map(function(v){
        return '<button type="button" class="chp" data-v="'+esc(v)+'"'
          + ' onclick="setFld(\'' +esc(k)+ '\',this.getAttribute(\'data-v\'))">'
          + esc(v)+'</button>'; }).join('')+'</div>';
}
/* خانة اختيار طرف: أزرار للمعتادين + قائمة كاملة + كتابة اسم جديد.
   نفس الشكل بكل الفورمات — بيعة، شراء خيط، دفعة، امبلاج. */

/* يوري تحت أي بند بالتقرير سوف ينزل التصنيف */
/* اختيار التصنيف بضغطة */
/* عندما تختار التسليم — نُعبّئ تفاصيله تلقائياً */
function pkRefPick(id){
  if(!id) return;
  var p=findRec('pack',id); if(!p) return;
  var b=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  function set(k,v){
    var el=document.querySelector('#frm [data-k="'+k+'"]');
    if(el && v!=null && v!==''){ el.value=v;
      if(el.getAttribute('oninput')){ try{ el.dispatchEvent(new Event('input')); }catch(e){} } }
  }
  set('kind', str(p.kind)); set('len', str(p.len));
  set('price', p.price); set('cur', str(p.cur)||'$'); set('rate', p.rate);
  if(b && b.left>0) set('dozens', b.left);
  sgPaint(); toast('عُبّئت تفاصيل التسليم');
}
function pickCat(c){
  var el=$('catV'); if(el) el.value=c;
  var box=$('catPicks');
  if(box){
    var bs=box.querySelectorAll('.pk');
    for(var i=0;i<bs.length;i++){
      var t=str(bs[i].textContent).trim();
      if(t===c) bs[i].classList.add('on'); else bs[i].classList.remove('on');
    }
  }
  catHint(c);
}
function catHint(v){
  var el=$('catHint'); if(!el) return;
  var b=catBand(str(v).trim());
  el.innerHTML = b ? ('يظهر في التقرير الشهري تحت: <b>'+esc(b)+'</b>')
    : 'تصنيف جديد — يظهر تحت <b>المصاريف الإدارية</b> بالتقرير';
}
function setFld(k,v){
  var el=document.querySelector('#frm [data-k="'+k+'"]');
  if(!el) return;
  el.value=v; sgPaint();
  if(k==='customer' && typeof onCustChange==='function') onCustChange(el);
  if(el.getAttribute('oninput')) { try{ el.dispatchEvent(new Event('input')); }catch(e){} }
  var box=document.querySelector('#frm .chps[data-for="'+k+'"]');
  if(box){
    var bs=box.querySelectorAll('.chp'), i;
    for(i=0;i<bs.length;i++)
      bs[i].className='chp'+(bs[i].getAttribute('data-v')===v?' on':'');
  }
  if(typeof salePrefill==='function') salePrefill();
}
/* قائمة كاملة بنافذة — عندما تكون الاقتراحات كثيراً */

function pickFilter(v){
  var q=str(v).trim().toLowerCase(), box=$('pkls');
  if(!box) return;
  var bs=box.querySelectorAll('.pkli'), i, t;
  for(i=0;i<bs.length;i++){
    t=str(bs[i].getAttribute('data-v')).toLowerCase();
    bs[i].style.display=(!q||t.indexOf(q)>-1)?'block':'none';
  }
}

function pickClose(){ var e=$('pkov'); if(e&&e.parentNode) e.parentNode.removeChild(e); }
