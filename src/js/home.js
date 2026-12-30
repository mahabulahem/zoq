/* ═════════════════ الشاشة الرئيسية ═════════════════ */
/* ═══ لا يتعرض بالصفحة الرئيسية — المستخدم يختار ═══
   كل عنصر: [المفتاح, الاسم, الأيقونة, افتراضي مفعّل؟] */
var HOMEB = [
  ['cash',   'السيولة الحالية',        'wallet', 1],
  ['dues',   'الباقي على الزبائن',      'debt',   1],
  ['remQ',   'باقي للتسليم',            'box',    1],
  ['income', 'الوارد من الزبائن',        'cust',   1],
  ['allExp', 'إجمالي المصاريف',         'exp',    1],
  ['dlvV',   'قيمة البضاعة المسلّمة',   'truck',  1],
  ['profit', 'الربح',                   'chart',  1],
  ['cap',    'الوارد لرأس المال',       'cap',    0],
  ['pay',    'المقبوض من الزبائن',      'cash',   0],
  ['exp',    'مصاريف بالدولار',         'cash',   0],
  ['syp',    'مصاريف بالسوري',          'syp',    0],
  ['oblLeft','المتبقّي من الالتزامات',  'obl',    0],
  ['ptr',    'دفعات الشركاء',           'cust',   0],
  ['thread', 'مجموع شراء الخيط',        'thread', 0],
  ['tasks',  'المهام المفتوحة',          'task',   0],
  ['notes',  'آخر الملاحظات',            'note',   0],
  ['stock',  'مواد يجب شراؤها',        'box',    0],
  ['pack',   'أرصدتي عند ورشات الامبلاج','truck',  0],
  ['chartM', 'مخطط الوارد والمصاريف',   'chart',  1],
  ['chartC', 'تفصيل المصاريف',          'exp',    1],
  ['attn',   'تحتاج انتباه',            'pri',    1],
  ['recent', 'آخر الحركات',             'sheet',  1]
];
function homeOn(){
  var raw=(ST && ST.homeCards!=null) ? String(ST.homeCards) : '';
  if(raw==='') { var d={}; HOMEB.forEach(function(x){ if(x[3]) d[x[0]]=1; }); return d; }
  var on={}; raw.split(',').forEach(function(k){ k=k.trim(); if(k) on[k]=1; });
  return on;
}
function homeSet(on){
  var list=HOMEB.filter(function(x){ return on[x[0]]; }).map(function(x){ return x[0]; });
  var val=list.join(',') || 'none';
  ST.homeCards=val;
  saveSetting('بطاقات الرئيسية', val, 'الاختيار طُبّق ولم يُحفظ');
}
function openHomeEdit(){
  $('modal').innerHTML='<h3>تعديل الرئيسية</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">ماذا تريد أن تضبط؟</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + '<button onclick="closeM();openHomePick()">'+svg('chart')
    +   '<span>الأرقام والبطاقات</span></button>'
    + '<button onclick="closeM();go(\'keys\')">'+svg('bolt')
    +   '<span>اختصاراتي</span></button>'
    + '<button onclick="closeM();go(\'more1\')">'+svg('sheet')
    +   '<span>ترتيب صفحات «المزيد»</span></button>'
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}

function openHomePick(){
  var on=homeOn();
  $('modal').innerHTML='<h3>ماذا تريد أن يظهر في الرئيسية؟</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">اضغط على ما تريد إزالته أو إعادته</div>'
    + '<div class="picks two">'+HOMEB.map(function(x){
        return '<button class="pk'+(on[x[0]]?' on':'')+'" data-hb="'+x[0]+'"'
          + ' onclick="tglHome(this)">'+svg(x[2])+'<span>'+esc(x[1])+'</span>'
          + '<i class="pkm">'+(on[x[0]]?'✓':'')+'</i></button>'; }).join('')+'</div>'
    + '<div class="mact"><button class="btn g" onclick="allHome(0)">أزل الكل</button>'
    + '<button class="btn g" onclick="allHome(1)">استعد الافتراضي</button>'
    + '<button class="btn" onclick="closeM();render()">تم</button></div>';
  $('mask').style.display='flex';
}
function tglHome(el){
  var on=homeOn(), k=el.getAttribute('data-hb');
  if(on[k]) delete on[k]; else on[k]=1;
  homeSet(on);
  el.className='pk'+(on[k]?' on':'');
  el.querySelector('.pkm').textContent=on[k]?'✓':'';
}
function allHome(def){
  var on={};
  if(def) HOMEB.forEach(function(x){ if(x[3]) on[x[0]]=1; });
  homeSet(on); closeM(); openHomePick();
}
/* كل ما ينتظر قراراً، سطر لكل أمر */
function homeAlerts(f,b,on){
  var L=[], T=tgWait().length, C=REV.rev?ccList():[], last=C[C.length-1], gap=last&&Math.abs(Number(last.gap)||0)>0.005;
  function a(ic,t,v,fn,cls){ L.push('<button class="r" onclick="'+fn+'"><div class="chip'+(cls?' '+cls:'')+'">'+svg(ic)+'</div><div class="m"><div class="t">'+t+'</div></div><div class="x al-v'+(cls?' '+cls:'')+'">'+v+'</div></button>'); }
  if(REV.rev&&REV.n>0) a('task','تغييرات تنتظر المراجعة',REV.n,'revOpen()','hot');
  if(T) a('note','مدخلات تيليغرام',T,"go('tgin')",'hot');
  if(on.profit&&f.noCostN) a('sal','بيعات بلا كلفة',f.noCostN,"sumShow('nocost')",'warn');
  if(on.profit&&f.estN) a('chart','بيعات كلفتها تقديرية',f.estN,"go('sal')");
  if(on.cash&&b.sf&&b.sf.nUnc) a('syp','مصاريف سوري دُفعت من الدولار',b.sf.nUnc,"sumShow('nofx')",'warn');
  if(REV.rev) a('wallet','مطابقة السيولة',last?dmy(str(last.date))+(gap?' · فرق':' ✓'):'لم تتم بعد','ccOpen()',gap?'bad':'');
  return L.length?'<div class="card alerts"><div class="rows">'+L.join('')+'</div></div>':'';
}

function scrHome(){
  var R=periodRange(PERIOD), f=flows(R), b=balances(), on=homeOn();
  var h='';

  /* البطاقة الكبيرة — تظهر إذا واحد من التلاتة مفعّل */
  if(on.cash||on.dues||on.remQ){
    var sp=[];
    if(on.dues) sp.push('<div><div class="k">الباقي على الزبائن</div><div class="v">$'
      +money(b.dues)+'</div></div>');
    if(on.remQ) sp.push('<div><div class="k">باقي للتسليم</div><div class="v">'
      +qty(b.remQ)+' دزينة</div></div>');
    h+='<div class="hero">';
    if(on.cash){
      var SF=b.sf||{};
      var _cs=b.csh||{usd:0,syp:0}, _sh=b.sham||{usd:0,syp:0};
      h+='<div class="lab">السيولة الحالية بالمعمل</div>'
       + '<div class="duo">'
       +   '<div><div class="dk">'+(_cs.usd<0?'عجز نقدي دولار':'سيولة نقدية — دولار')+'</div>'
       +     '<div class="dv'+(_cs.usd<0?' neg':'')+'">'
       +     (_cs.usd<0?'−':'')+'$'+money(Math.abs(_cs.usd))+'</div></div>'
       +   '<div><div class="dk">سيولة نقدية — سوري</div>'
       +     '<div class="dv">'+qty(_cs.syp)
       +     '<span class="du">ل.س</span></div></div>'
       + '</div>'
       + '<div class="duo sm">'
       +   '<div><div class="dk">شام كاش — دولار</div>'
       +     '<div class="dv">$'+money(_sh.usd)+'</div></div>'
       +   '<div><div class="dk">شام كاش — سوري</div>'
       +     '<div class="dv">'+qty(_sh.syp)+'<span class="du">ل.س</span></div></div>'
       + '</div>'
       + '<div class="duo sm tot">'
       +   '<div><div class="dk">السيولة الكلية — دولار</div>'
       +     '<div class="dv'+(b.usd<0?' neg':'')+'">'
       +     (b.usd<0?'−':'')+'$'+money(Math.abs(b.usd))+'</div></div>'
       +   '<div><div class="dk">السيولة الكلية — سوري</div>'
       +     '<div class="dv">'+qty(b.syp)+'<span class="du">ل.س</span></div></div>'
       + '</div>'
       + '<div class="sub">'
       +   (b.syp>0
          ? ('≈ '+usd(b.sypUsd)+' · الإجمالي بالدولار '+usd(b.cash))
          : (b.syp<-0.5
             ? ('رصيد الليرة بالسالب ≈ '+usd(b.sypUsd)
                + ' — أنفقت ليرات أكثر مما صرّفت. سجّل عملية تصريف ليعود الرصيد إلى الصفر.')
             : 'رصيد نقدي حالي — لا يتأثر بالفترة'))
       + '</div>';
    }
    if(sp.length) h+='<div class="split"'+(on.cash?'':' style="border-top:0;margin-top:0;padding-top:0"')
      +'>'+sp.join('')+'</div>';
    h+='</div>';
  }
  /* البلاطات السريعة: أول أربعة من اختصارات المستخدم */
  var K=keyList().slice(0,4);
  if(K.length) h+='<div class="qk">'+K.map(function(t){
    return '<button onclick="toolRun(\''+t.k+'\')"><i>'+svg(t.ic,1.8)+'</i><span>'+esc(t.n)+'</span></button>'; }).join('')+'</div>';

  h+=homeAlerts(f,b,on);
  h+=periodBar();

  var cards=[];
  if(on.income)  cards.push(kpiT('pay','الوارد من الزبائن',usd(f.pay),null,'cust',
    null));
  if(on.allExp)  cards.push(kpiT('allExp','إجمالي المصاريف',usd(f.allExp),null,'exp'));
  if(on.dlvV)    cards.push(kpiT('dlvV','قيمة البضاعة المسلّمة',usd(f.dlvV),null,'truck'));
  if(on.profit)  cards.push(kpiT('profit','الربح',usd(f.profit), f.profit>=0?'pos':'neg','chart',
    f.noCostN?(f.noCostN+' بيعة بلا كلفة'):null));
  if(on.cap)     cards.push(kpiT('cap','الوارد لرأس المال',usd(f.cap),null,'cap'));
  if(on.pay)     cards.push(kpiT('pay','المقبوض من الزبائن',usd(f.pay),null,'cash'));
  if(on.exp)     cards.push(kpiT('exp','مصاريف بالدولار',usd(f.exp),null,'cash'));
  if(on.syp)     cards.push(kpiT('syp','مصاريف بالسوري',usd(f.syp),null,'syp'));
  if(on.oblLeft){
    var ol=0; ST.obligations.forEach(function(o){ ol+=oblCalc(o).left; });
    cards.push(kpi('المتبقّي من الالتزامات',usd(r2(ol)), ol>0?'amb':'',null,'obl'));
  }
  if(cards.length) h+='<div class="grid">'+cards.join('')+'</div>';
  if(on.ptr){
    var P=partners().filter(function(p){ return p.n!==NOPTR; });
    if(P.length){
      h+=sec('دفعات الشركاء', usd(ptrTotal())+' إجمالي','التفاصيل','go(\'ptr\')','cust')
       + '<div class="grid">'+P.map(function(p){
           return kpi(p.n, usd(p.tot), null, p.pct.toFixed(1)+'٪ من رأس المال','cust');
         }).join('')+'</div>';
    }
  }
  if(on.thread){
    var th=threadSpend(R);
    h+=sec('شراء الخيط','حسب الفترة المختارة','كل المصاريف','go(\'exp\')','thread')
     + '<div class="card pad">'
     + '<div style="display:flex;align-items:baseline;gap:10px;margin-bottom:4px">'
     +   '<div style="flex:1;font-size:13px;color:var(--mut)">مجموع المدفوع على الخيط</div>'
     +   '<div class="n" style="font-size:24px;font-weight:750">'+usd(th.tot)+'</div></div>'
     + '<div class="prange" style="margin:0">'+th.n+' حركة'
     +   (th.syp>0?(' · منها '+usd(th.syp)+' مدفوعة بالسوري'):'')+'</div></div>';
  }
  if(on.tasks){
    var TD2=today();
    var open2=ST.tasks.filter(function(x){ return !x.done; })
      .sort(function(a,b){
        var pa=(a.prio==='مهمة جدًا')?0:(a.prio==='مهمة'?1:2);
        var pb=(b.prio==='مهمة جدًا')?0:(b.prio==='مهمة'?1:2);
        if(pa!==pb) return pa-pb;
        return String(a.due||'9999').localeCompare(String(b.due||'9999'));
      });
    h+=sec('المهام', open2.length?(open2.length+' مفتوحة'):'كلها منفّذة','كل المهام',
           'go(\'notes\')','task');
    h+='<div class="card">'+(open2.length?('<div class="rows">'+open2.slice(0,5).map(function(x){
        var late=x.due&&x.due<TD2, tdy=x.due===TD2;
        return '<div class="r">'
          + '<button class="ck" data-tog="'+esc(x.id)+'" onclick="toggleTask(\''+esc(x.id)+'\')"'
          + ' aria-label="تم"></button>'
          + '<button class="mbtn" onclick="go(\'notes\')">'
          + '<div class="t">'+esc(x.title)+'</div>'
          + '<div class="s">'+(x.prio?('<span class="pill'
          +   (x.prio==='مهمة جدًا'?' bad':(x.prio==='مهمة'?' warn':''))+'">'+esc(x.prio)+'</span> '):'')
          + (x.due?((late?'<span style="color:var(--red)">متأخّرة · ':(tdy?'اليوم · ':''))
              +dmy(x.due)+(late?'</span>':'')):'بلا موعد')+'</div></button></div>';
      }).join('')+'</div>'):emp('task','كل المهام منفّذة','لا يوجد شيء مستحق عليك الآن'))+'</div>';
  }
  if(on.notes){
    var N=ST.notes.slice().sort(function(a,b){
      return String(b.date||'').localeCompare(String(a.date||'')); });
    h+=sec('الملاحظات', N.length+' ملاحظة','كل الملاحظات','go(\'notes\')','note');
    h+='<div class="card">'+(N.length?('<div class="rows">'+N.slice(0,4).map(function(x){
        var body=str(x.body).replace(/\s+/g,' ');
        if(body.length>70) body=body.slice(0,70)+'…';
        return '<button class="r" onclick="go(\'notes\')">'
          + '<div class="chip">'+svg('note')+'</div>'
          + '<div class="m"><div class="t">'+esc(x.title||'ملاحظة')+'</div>'
          + '<div class="s">'+(x.folder?('<span class="tag">'+esc(x.folder)+'</span>'):'')
          + (body?esc(body):dmy(x.date))+'</div></div></button>';
      }).join('')+'</div>'):emp('note','لا يوجد ملاحظات','اضغط + وسجّل أول ملاحظة'))+'</div>';
  }
  if(on.stock){
    var low=matLow();
    h+=sec('المستودع', usd(matTotalVal())+' قيمة المخزون','المستودع','go(\'wh\')','box');
    h+='<div class="card">'+(low.length?('<div class="rows">'+low.map(function(m){
        var st=matStock(m.id);
        return '<button class="r" type="button" data-open="mat:'+esc(m.id)+'">'
          + '<div class="chip" style="background:color-mix(in srgb,var(--red) 14%,transparent);'
          +   'color:var(--red)">'+svg(matIcon(m.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(m.name)+'</div>'
          + '<div class="s">حد التنبيه '+qty(m.minQty)+' '+esc(str(m.unit))+'</div></div>'
          + '<div class="x"><div class="a out">'+qty(st.now)+'</div>'
          + '<div class="s">'+esc(str(m.unit)||'واحدة')+'</div></div></button>';
      }).join('')+'</div>'):emp('box','كل المواد متوفّرة','لا يوجد مادة نزلت تحت حد التنبيه'))+'</div>';
  }
  if(on.pack){
    var pt=packTotals();
    h+=sec('الامبلاج', qty(pt.bal)+' دزينة عند الورشات','التفاصيل','go(\'pack\')','truck');
    var PS=packShops().filter(function(g){ return g.bal>0.001; });
    h+='<div class="card">'+(PS.length?('<div class="rows">'+PS.slice(0,5).map(function(g){
        return '<button class="r" type="button" data-open="pk:'+esc(g.n)+'">'
          + '<div class="chip"'+(g.late?' style="background:color-mix(in srgb,var(--red) 14%,'
          +   'transparent);color:var(--red)"':'')+'>'+svg('merch')+'</div>'
          + '<div class="m"><div class="t">'+esc(g.n)
          +   (g.late?' <span class="pill bad">متأخّر</span>':'')+'</div>'
          + '<div class="s">سلّمتُه '+qtyi(g.sent)+' · أُعيد إليّ '+qtyi(g.back)+'</div></div>'
          + '<div class="x"><div class="a amb">'+qty(g.bal)+'</div>'
          + '<div class="s">دزينة</div></div></button>';
      }).join('')+'</div>'):emp('truck','لا يوجد بضاعة عند الورشات','كل ما سلّمتُه عاد إليك'))+'</div>';
  }
  if(on.chartM){
    var mc=chartMonthly();
    if(mc) h+=sec('الوارد والمصاريف','آخر ٦ أشهر — كل الفترات',null,null,'chart')
            + '<div class="card pad">'+mc+'</div>';
  }
  if(on.chartC)
    h+=sec('تفصيل المصاريف بالدولار','حسب الفترة','كل المصاريف','go(\'exp\')','exp')
     + '<div class="card">'+chartCats(R)+'</div>';
  if(on.attn){
    var TD=today(), due=[], tsk=[];
    var soon=ymd(new Date(Date.now()+7*86400000));   /* الذي مستحق خلال أسبوع */
    ST.obligations.forEach(function(o){
      var c=oblCalc(o);
      if(c.left>0.005 && c.next && c.next<=soon)
        due.push({o:o,c:c,late:c.next<TD,soon:c.next>TD});
    });
    due.sort(function(a,b){ return str(a.c.next).localeCompare(str(b.c.next)); });
    ST.tasks.forEach(function(x){ if(!x.done && x.due && x.due<=TD) tsk.push(x); });
    if(due.length||tsk.length){
      h+=sec('تحتاج انتباه', (due.length?due.length+' قسط':'')+(due.length&&tsk.length?' · ':'')
          +(tsk.length?tsk.length+' مهمة':''),null,null,'pri');
      h+='<div class="card"><div class="rows">'
        + due.map(function(d){
            return '<button class="r" onclick="go(\'obl\')"><div class="chip">'+svg('obl')+'</div>'
              + '<div class="m"><div class="t">'+esc(d.o.title)+' '
              + (d.late?'<span class="pill bad">متأخّر</span>'
                 :(d.soon?'<span class="pill warn">اقترب موعده</span>'
                        :'<span class="pill warn">مستحق اليوم</span>'))+'</div>'
              + '<div class="s">قسط '+usdi(d.o.monthly)+' · موعده '+dmy(d.c.next)+'</div></div>'
              + '<div class="a out">'+usd(d.c.left)+'</div></button>';
          }).join('')
        + tsk.map(function(x){
            return '<button class="r" onclick="go(\'notes\')"><div class="chip">'+svg('task')+'</div>'
              + '<div class="m"><div class="t">'+esc(x.title)+'</div>'
              + '<div class="s">'+(x.due<TD?'<span style="color:var(--red)">متأخّرة · ':'اليوم · ')
              + dmy(x.due)+(x.due<TD?'</span>':'')+(x.prio?' · '+esc(x.prio):'')+'</div></div>'
              + '</button>';
          }).join('')
        + '</div></div>';
    }
  }
  if(on.recent){
    var rec=recent(R,10);
    h+=sec('آخر الحركات', rec.length?(rec.length+' من '+recent(R,0).length):'لا توجد حركات في هذه الفترة',
           'كل الحركات','go(\'mov\')','sheet');
    h+='<div class="card">'+(rec.length?('<div class="rows">'+rec.map(rowHtml).join('')+'</div>')
        :'<div class="empty">لا توجد حركات في هذه الفترة</div>')+'</div>';
  }
  if(isGhost()) h='<div class="card pad" style="border:1px solid var(--amb);'
   + 'background:color-mix(in srgb,var(--amb) 10%,transparent);margin-bottom:12px">'
   + '<div style="font-weight:800;font-size:14.5px;margin-bottom:5px">وضع تجربة</div>'
   + '<div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   +   'حسابك مضبوط على أنه <b>لا تُحفظ تعديلاته</b>. اعمل وجرّب بحرّية — '
   +   'كل ما تفعله يُفقد عند خروجك من البرنامج، ولا يُمسّ دفتر المعمل.'
   +   (GHOSTN?('<br><b>'+GHOSTN+'</b> تعديل في هذه الجلسة سيُفقد عند الخروج.'):'')
   + '</div></div>' + h;
  h+='<button class="cust" onclick="openHomeEdit()">'+svg('cfg',2)
   + '<span>تعديل الرئيسية</span></button>';
  return h;
}
