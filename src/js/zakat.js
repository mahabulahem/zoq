/* ═════════════════ الزكاة ═════════════════ */
/* زكاة عروض التجارة:
     الوعاء = (نقد + ذمم مرجوّة + مخزون بسعر السوق) − التزامات مستحقة خلال سنة
     إذا الوعاء ≥ النصاب  →  الزكاة = الوعاء × النسبة

   المكنات والتجهيزات لا تدخل — هي أدوات شغل ليس عروض تجارة. ولهيك
   تصنيف «تأسيسي» الذي عملناه يخدم هنا أيضاً.

   السنة القمرية ٢.٥٪. وإذا حسبت بالسنة الميلادية تصبح ٢.٥٧٧٪ لأن
   السنة الشمسية أطول بـ١١ يوم — معيار AAOIFI يجيزها بهالتعديل.

   كل الأرقام تحت مقترحة من دفترك، وكلها تستطيع تعدّلها قبل أن تحفظ.
   الحساب الشرعي مسؤوليتك انت — البرنامج يجمع وبيطرح وبس. */

var ZK = null;      /* اللقطة التي  يشتغل عليها الآن */

var ZK_METALS = {
  'فضة': { g:595,  lab:'٥٩٥ غرام فضة' },
  'ذهب': { g:85,   lab:'٨٥ غرام ذهب' }
};

function zkRate(cal){ return cal==='شمسية' ? 2.577 : 2.5; }

/* الأرقام المقترحة من الدفتر */
function zkAuto(){
  var b=balances();

  /* الذمم — الباقي على الزبائن */
  var dues=[];
  ledger(null).forEach(function(r){
    if(r.left>0.005) dues.push({ n:r.name, v:r2(r.left), out:0 });
  });
  dues.sort(function(a,b){ return b.v-a.v; });

  /* المخزون: خيط + مواد خام + بضاعة جاهزة */
  var yarn=mclSuggest();
  var mats=r2(matTotalVal()-yarn);
  if(mats<0) mats=0;
  var gv=0;
  goods(null).forEach(function(g){ gv+=r2(Math.max(g.now,0)*(Number(g.cost)||0)); });

  /* آخر إقفال فيه بضاعة جاهزة يغلب لأنه جرد فعلي */
  var CL=(ST.closes||[]).slice().sort(function(a,b){ return str(b.month)>str(a.month)?1:-1; });
  if(CL.length && CL[0].goodsEnd!=null && CL[0].goodsEnd!=='') gv=r2(Number(CL[0].goodsEnd)||0);

  /* الالتزامات المستحقة خلال سنة — أقساط ١٢ شهر ليس كل الدين */
  var oblDue=0;
  (ST.obligations||[]).forEach(function(o){
    var c=oblCalc(o);
    if(c.left<=0.005) return;
    var mo=Number(o.monthly)||0;
    oblDue += mo>0 ? Math.min(c.left, r2(mo*12)) : c.left;
  });

  return {
    cash:  b.cash>0?r2(b.cash):0,
    dues:  dues,
    yarn:  yarn,
    mats:  mats,
    goods: r2(gv),
    obl:   r2(oblDue),
    other: 0
  };
}

function zkNew(){
  var a=zkAuto(), c=ST.zkCfg||{};
  var metal=c.metal||'فضة';
  ZK = {
    date:  today(),
    metal: metal,
    grams: Number(c.grams)||ZK_METALS[metal].g,
    price: Number(c.price)||0,
    cal:   c.cal||'قمرية',
    split: c.split||'على المعمل ككل',
    cash:  a.cash,
    yarn:  a.yarn,
    mats:  a.mats,
    goods: a.goods,
    obl:   a.obl,
    other: 0,
    dues:  a.dues,
    note:  ''
  };
}

/* الحساب */
function zkCalc(){
  var z=ZK;
  var duesIn=0, duesOut=0;
  z.dues.forEach(function(d){ if(d.out) duesOut+=d.v; else duesIn+=d.v; });
  var assets=r2(n0(z.cash)+duesIn+n0(z.yarn)+n0(z.mats)+n0(z.goods)+n0(z.other));
  var base=r2(assets-n0(z.obl));
  if(base<0) base=0;
  var nis=r2(n0(z.grams)*n0(z.price));
  var rate=zkRate(z.cal);
  var due=(nis>0 && base>=nis) ? r2(base*rate/100) : 0;
  return { duesIn:r2(duesIn), duesOut:r2(duesOut), assets:assets, base:base,
           nisab:nis, rate:rate, due:due,
           over:(nis>0 && base>=nis), noPrice:!(nis>0) };
}
function n0(x){ var n=Number(x); return isFinite(n)?n:0; }

/* توزيع الزكاة على الشركاء حسب حصصهم برأس المال */
function zkSplit(){
  var c=zkCalc(), P=partners().filter(function(p){ return p.n!==NOPTR && p.tot>0; });
  var all=0; P.forEach(function(p){ all+=p.tot; });
  return P.map(function(p){
    var sh = all? p.tot/all : 0;
    var pb = r2(c.base*sh);
    var own = (ZK.split==='كل شريك لحاله')
      ? (c.nisab>0 && pb>=c.nisab)
      : c.over;
    return { n:p.n, pct:sh*100, cap:p.tot, base:pb,
             due: own ? r2(pb*c.rate/100) : 0, over:own };
  });
}

function zkNum(k,lab,note){
  return '<div class="fld"><label>'+lab+'</label>'
    + '<input type="text" inputmode="decimal" autocomplete="off" value="'
    + esc(ZK[k]==null?'':ZK[k])+'" oninput="zkSet(\'' +k+ '\',this.value)">'
    + (note?('<div class="fhint">'+note+'</div>'):'')+'</div>';
}
function zkSet(k,v){
  var n=parseNum(v);
  ZK[k]=(n==null?0:n);
  zkPaint();
}
function zkSetS(k,v){ ZK[k]=v; if(k==='metal') ZK.grams=ZK_METALS[v].g; render(); }
function zkToggle(i){ ZK.dues[i].out = ZK.dues[i].out?0:1; render(); }

/* منحدّث الأرقام بلا لا نعيد بناء الصفحة — حتى لا يطير المؤشّر من الخانة */
function zkPaint(){
  var c=zkCalc();
  function put(id,v){ var e=$(id); if(e) e.innerHTML=v; }
  put('zkAssets','$'+money(c.assets));
  put('zkBase','$'+money(c.base));
  put('zkNis', c.noPrice?'—':('$'+money(c.nisab)));
  put('zkDue', c.noPrice?'—':('$'+money(c.due)));
  put('zkMsg', zkMsg(c));
}
function zkMsg(c){
  if(c.noPrice) return 'اكتب سعر غرام '+esc(ZK.metal)+' اليوم لنتمكن من حساب النصاب.';
  if(!c.over)   return 'وعاءك أقل من النصاب — لا يوجد زكاة واجبة هذه السنة.';
  return 'وعاءك فوق النصاب — الزكاة '+zkRate(ZK.cal)+'٪.';
}

function scrZak(){
  if(!ZK) zkNew();
  var c=zkCalc(), SP=zkSplit();
  var h=backBar();

  h+='<div class="hero"><div class="lab">زكاة المعمل</div>'
   + '<div class="val" id="zkDue">'+(c.noPrice?'—':('$'+money(c.due)))+'</div>'
   + '<div class="sub" id="zkMsg">'+zkMsg(c)+'</div>'
   + '<div class="split">'
   + '<div><div class="k">الوعاء</div><div class="v" id="zkBase">$'+money(c.base)+'</div></div>'
   + '<div><div class="k">النصاب</div><div class="v" id="zkNis">'
   +   (c.noPrice?'—':('$'+money(c.nisab)))+'</div></div>'
   + '</div></div>';

  /* الإعدادات الشرعية */
  h+= sec('على أي أساس نحسب',null,null,null,'cfg')
   + '<div class="card pad">'
   + '<div class="fld"><label>النصاب</label>'
   +   '<div class="seg" style="margin:0">'
   +   ['فضة','ذهب'].map(function(x){
         return '<button class="'+(ZK.metal===x?'on':'')+'" onclick="zkSetS(\'metal\',\''+x+'\')">'
           + esc(ZK_METALS[x].lab)+'</button>'; }).join('')
   +   '</div>'
   +   '<div class="fhint">نصاب الفضة أقل، وأكثر المؤسسات تنصح به في زكاة المال '
   +   'لأنه أنفع للفقير. الذهب رأي معتبر أيضاً.</div></div>'
   + zkNum('grams','غرامات النصاب','الفضة ٥٩٥غ · الذهب ٨٥غ (وعند الحنفية ٦١٢.٣٦ و٨٧.٤٨)')
   + zkNum('price','سعر غرام '+esc(ZK.metal)+' اليوم ($)','سعر السوق يوم الحساب')
   + '<div class="fld"><label>السنة</label>'
   +   '<div class="seg" style="margin:0">'
   +   ['قمرية','شمسية'].map(function(x){
         return '<button class="'+(ZK.cal===x?'on':'')+'" onclick="zkSetS(\'cal\',\''+x+'\')">'
           + esc(x)+' '+zkRate(x)+'٪</button>'; }).join('')
   +   '</div>'
   +   '<div class="fhint">القمرية هي الأصل ونسبتها ٢.٥٪. إذا كنت تقفل حساباتك '
   +   'بالميلادي فالسنة أطول ١١ يوم، والنسبة تصبح ٢.٥٧٧٪ (معيار AAOIFI).</div></div>'
   + '<div class="fld"><label>نصاب الشركاء</label>'
   +   '<div class="seg" style="margin:0">'
   +   ['على المعمل ككل','كل شريك تلقائياً'].map(function(x){
         return '<button class="'+(ZK.split===x?'on':'')+'" onclick="zkSetS(\'split\',\''+x+'\')">'
           + esc(x)+'</button>'; }).join('')
   +   '</div>'
   +   '<div class="fhint">«على المعمل ككل» = رأي مجمع الفقه الإسلامي — إذا مجموع '
   +   'المعمل فوق النصاب فكل شريك يزكّي حصته. «كل شريك تلقائياً» = رأي الجمهور — '
   +   'الشريك الذي حصته تحت النصاب ليس عليه شيء.</div></div>'
   + '</div>';

  /* لا يدخل بالوعاء */
  h+= sec('الذي يدخل بالوعاء',null,null,null,'wallet')
   + '<div class="card pad">'
   + zkNum('cash','النقد والسيولة ($)','من دفترك: رأس المال + المقبوض − المصاريف')
   + zkNum('yarn','مخزون الخيط ($)','بسعر السوق اليوم، لا بسعر شرائه')
   + zkNum('mats','باقي المواد الخام ($)','')
   + zkNum('goods','البضاعة الجاهزة ($)','بسعر البيع بالجملة')
   + zkNum('other','شيء آخر ($)','ذهب، سلف عند الناس، أي مال آخر')
   + '</div>';

  /* الذمم */
  h+= sec('ذمم الزبائن', c.duesIn?('$'+money(c.duesIn)+' داخلة بالوعاء'):'لا يوجد',null,null,'debt')
   + '<div class="card pad" style="padding-bottom:6px">'
   + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85">'
   +   'الدين المرجوّ سداده يدخل في الزكاة. أما الدين الذي لا أمل فيه '
   +   '(الزبون مفلس أو منكر) فيُستبعد — وإذا استُرد لاحقاً تزكّيه سنة واحدة فقط.'
   + '</div></div>';
  h+= ZK.dues.length
    ? ('<div class="card">'+ZK.dues.map(function(d,i){
        return '<div class="r">'
          + '<div class="chip">'+svg('cust')+'</div>'
          + '<div class="m"><div class="t">'+esc(d.n)+'</div>'
          + '<div class="s">'+(d.out?'مشكوك فيه — خارج الوعاء':'مرجوّ — داخل بالوعاء')+'</div></div>'
          + '<div class="x" style="display:flex;align-items:center;gap:7px">'
          + '<div class="a'+(d.out?'':' out')+'" style="'+(d.out?'opacity:.45':'')+'">'
          +   usd(d.v)+'</div>'
          + '<button class="bkb'+(d.out?'':' on')+'" onclick="zkToggle('+i+')">'
          +   (d.out?'مشكوك':'مرجوّ')+'</button>'
          + '</div></div>'; }).join('')+'</div>')
    : '<div class="empty">لا يوجد ذمم على الزبائن</div>';

  /* ما يُطرح */
  h+= sec('ما يُطرح',null,null,null,'obl')
   + '<div class="card pad">'
   + zkNum('obl','التزامات مستحقة خلال سنة ($)',
       'أقساط السنة القادمة فقط، لا كل الدين. ومعها ما عليك للتجار وأجور العمال.')
   + '</div>';

  /* الحصيلة */
  h+= sec('الحصيلة',null,null,null,'chart')
   + '<div class="card pad">'
   + mclLine('مجموع ما يُزكّى', '<span id="zkAssets">$'+money(c.assets)+'</span>','pos')
   + mclLine('− التزامات مستحقة', '$'+money(n0(ZK.obl)),'neg')
   + mclLine('<b>= الوعاء</b>', '<span>$'+money(c.base)+'</span>','')
   + mclLine('النصاب ('+esc(ZK.metal)+')', c.noPrice?'—':('$'+money(c.nisab)),'')
   + mclLine('<b>الزكاة ('+c.rate+'٪)</b>', c.noPrice?'—':('$'+money(c.due)),
       c.due>0?'neg':'')
   + '</div>';

  /* الشركاء */
  h+= sec('حصة كل شريك', SP.length+' شريك',null,null,'cust');
  h+= SP.length
    ? ('<div class="card">'+SP.map(function(p){
        return '<div class="r">'
          + '<div class="chip">'+svg('cust')+'</div>'
          + '<div class="m"><div class="t">'+esc(p.n)+'</div>'
          + '<div class="s">'+p.pct.toFixed(1)+'٪ من رأس المال · وعاؤه '+usd(p.base)
          + (p.over?'':' · تحت النصاب')+'</div></div>'
          + '<div class="x"><div class="a'+(p.due>0?' out':'')+'">'
          +   (c.noPrice?'—':usd(p.due))+'</div>'
          + '<div class="s">زكاته</div></div></div>'; }).join('')+'</div>')
    : '<div class="empty">لا يوجد شركاء مسجّلين برأس المال</div>';

  /* الحفظ */
  h+= '<div class="card pad">'
   + '<div class="fld"><label>ملاحظة</label>'
   +   '<input type="text" value="'+esc(ZK.note)+'" oninput="ZK.note=this.value"></div>'
   + '<button class="btn" onclick="zkSave()">احفظ حساب الزكاة</button>'
   + '<div class="fhint">يُحفظ في «سجل الزكاة» مع كل الأرقام والإعدادات '
   + 'التي استخدمتها — لتتمكن من الرجوع إليه في السنة القادمة.</div></div>';

  /* السجل */
  var Z=(ST.zakats||[]).slice().sort(function(a,b){ return str(b.date)>str(a.date)?1:-1; });
  if(Z.length){
    h+= sec('سجل السنوات', Z.length+' حساب',null,null,'sheet')
     + '<div class="card">'+Z.map(function(x){
        return '<div class="r"><div class="chip">'+svg('sheet')+'</div>'
          + '<div class="m"><div class="t">'+esc(dmy(x.date))+'</div>'
          + '<div class="s">وعاء '+usd(Number(x.base)||0)+' · نصاب '
          +   usd(Number(x.nisab)||0)+'</div></div>'
          + '<div class="x"><div class="a out">'+usd(Number(x.zakat)||0)+'</div>'
          + '<div class="s">زكاة</div></div></div>'; }).join('')+'</div>';
  }

  h+= '<div class="card pad"><div style="font-size:12.5px;color:var(--mut);line-height:1.9">'
   + '<b style="color:var(--ink)">تنبيه:</b> البرنامج يجمع ويطرح من أرقامك فقط. '
   + 'الحكم الشرعي — ما يدخل في الوعاء وما لا يدخل، ومتى حال الحول — مسؤوليتك أنت. '
   + 'راجع أهل العلم في المسائل التي تشكّ فيها، وخصوصاً تقييم المخزون والديون.'
   + '</div></div>';
  return h;
}

function zkSave(){
  var c=zkCalc();
  var st={ metal:ZK.metal, grams:ZK.grams, price:ZK.price, cal:ZK.cal, split:ZK.split,
           cash:ZK.cash, yarn:ZK.yarn, mats:ZK.mats, goods:ZK.goods, other:ZK.other,
           obl:ZK.obl, duesIn:c.duesIn, duesOut:c.duesOut,
           partners: zkSplit().map(function(p){
             return { n:p.n, pct:r2(p.pct), base:p.base, due:p.due }; }) };
  busy(true);
  srv('mutate',['zak', 'add', {
      date:ZK.date, base:c.base, nisab:c.nisab, rate:c.rate, zakat:c.due,
      settings:JSON.stringify(st), note:ZK.note }], function(){
      busy(false);
      /* نحفظ الإعدادات أيضاً حتى تطلع جاهزة السنة الجاية */
      srv('mutate',['cfg', 'settings', { pairs:{
          'زكاة: النصاب':ZK.metal, 'زكاة: غرامات النصاب':ZK.grams,
          'زكاة: سعر الغرام':ZK.price, 'زكاة: تاريخ السعر':ZK.date,
          'زكاة: السنة':ZK.cal, 'زكاة: نصاب الشركاء':ZK.split } }]);
      reload();
      toast('حُفظ حساب الزكاة');
    }, function(e){ busy(false); fail(e); });
}
