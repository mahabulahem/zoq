/* ═════ تصريف العملة ═════ */
/* عندما تصرّف دولار لسوري، الدولار يظهر من سيولة الدولار والليرة تدخل
   على سيولة السوري. مصاريف الليرة تنخصم من سيولة السوري ليس من الدولار. */
function fxOut(x){ return str(x&&x.dir).indexOf('سوري ←')!==0; }   /* دولار ← سوري */
function fxSyp(x){
  var v=Number(x&&x.syp)||0;
  if(v) return v;
  return r2((Number(x&&x.usd)||0)*(Number(x&&x.rate)||0));
}
function fxTotals(){
  var o={ usdOut:0, usdIn:0, sypIn:0, sypOut:0, n:0 };
  (ST.fx||[]).forEach(function(x){
    var u=Number(x.usd)||0, sy=fxSyp(x);
    o.n++;
    if(fxOut(x)){ o.usdOut+=u; o.sypIn+=sy; }
    else        { o.usdIn+=u;  o.sypOut+=sy; }
  });
  o.usdOut=r2(o.usdOut); o.usdIn=r2(o.usdIn);
  o.sypIn=Math.round(o.sypIn); o.sypOut=Math.round(o.sypOut);
  return o;
}

/* ═════ من أين تنخصم مصاريف الليرة ═════ */
/* بالترتيب الزمني: كل مصروف بالسوري يتغطّى من آخر رصيد صرّفته.
   عندما ينتهي رصيد الليرة، الباقي ينخصم من الدولار كما كان بالأول،
   حتى لا يجي تصريف جديد فيرجع يتغطّى من الليرة.
   هكذا لا يضيع ولا قرش وما يصبح رصيد الليرة سالب. */
/* ثابتة بالكود بطلب المستخدم — ما عاد لها خانة بالإعدادات */
function fxFrom(){ return '2026-08-25'; }
/* من هذا التاريخ منبلّش نخصم المبيعات من رصيد المستودع.
   قبله ما كنّا نسجّل إنتاج، فالخصم كان يطلّع الرصيد بالسالب. */
function whFrom(){ return '2026-09-01'; }
/* الأقساط المدفوعة قبل هذا التاريخ لا تنخصم من السيولة — أرصدتها
   مسكّرة بالسابق، فلو خصمناها تنعد مرتين. */
/* كل دفعة قسط تنخصم من السيولة — ما عاد في تاريخ فاصل */
function opayFrom(){ return ''; }
function opayIn(x){ return true; }

function sypFlow(){
  var ev=[], FROM=fxFrom();

  /* التصريفات كلها تُحتسب مهما كان تاريخها — هي حركة مال حقيقية،
     والدولار طلع منها فعلاً فلازم الليرة تدخل مقابله. */
  (ST.fx||[]).forEach(function(x){
    var sy=fxSyp(x);
    ev.push({ d:str(x.date), k:fxOut(x)?'in':'out', syp:sy, rate:Number(x.rate)||0, rec:x });
  });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||Number(ST.rate)||13100;
    ev.push({ d:str(x.date), k:'exp', syp:Number(x.amount)||0, rate:rt, rec:x });
  });
  /* دفعات الموردين بالليرة — خروج فعلي من رصيد الليرة */
  (ST.merchPays||[]).forEach(function(x){
    if(str(x.cur)!=='ل.س') return;
    var a=Number(x.amount)||0; if(!a) return;
    ev.push({ d:str(x.date), k:(mpIn(x)?'in':'exp'),
              syp:a, rate:(Number(x.rate)||Number(ST.rate)||13100), rec:x });
  });
  /* دفعات الزبائن بالليرة — دخول فعلي لرصيد الليرة */
  (ST.payments||[]).forEach(function(x){
    if(!paySyp(x)) return;
    ev.push({ d:str(x.date), k:'in', syp:Number(x.samt)||0,
              rate:(Number(x.rate)||Number(ST.rate)||13100), rec:x });
  });
  /* الديون بالليرة — الاستدانة تزيد الرصيد والتسديد ينقصه */
  (ST.debts||[]).forEach(function(x){
    if(!dbtSyp(x)) return;
    var a=Number(x.amount)||0; if(!a) return;
    ev.push({ d:str(x.date), k:dbtIn(x)?'in':'out', syp:a, rate:dbtRate(x), rec:x });
  });

  /* التصريف قبل المصروف بنفس اليوم — منطقي: تصرّف لاحقاً تصرف */
  var ord={ in:0, out:1, exp:2 };
  ev.sort(function(a,b){
    var c=str(a.d).localeCompare(str(b.d));
    return c!==0 ? c : (ord[a.k]-ord[b.k]);
  });

  var pool=0, fromUsd=0, uncSyp=0, nUnc=0, dry='', covSyp=0, uncList=[];
  var oldUsd=0, oldSyp=0, oldN=0;
  ev.forEach(function(e){
    if(e.k==='in'){ pool+=e.syp; return; }
    if(e.k==='out'){                       /* سوري ← دولار */
      pool-=Math.min(pool, e.syp);
      return;
    }
    /* من تاريخ بداية رصيد الليرة فصاعداً: المصروف بالسوري ينخصم من
       رصيد الليرة وبس — حتى لو الرصيد نزل تحت الصفر. لا يوجد رجوع
       للدولار ولا تنبيهات. الرصيد السالب معناه إنك صرَفت ليرة أكثر
       مما صرّفت، وهاد شيء طبيعي تصلّحه تسجيل تصريف. */
    if(e.d>=FROM){ pool-=e.syp; covSyp+=e.syp; return; }
    /* الذي قبل هذا التاريخ بيضل على نظامه القديم — ما منغيّر أرقام مسجّلة */
    var cov=Math.min(pool, e.syp);
    pool-=cov; covSyp+=cov;
    var rest=e.syp-cov;
    if(rest>0.5){
      var u=rest/(e.rate||13100);
      uncSyp+=rest; fromUsd+=u;
      oldN++; oldSyp+=rest; oldUsd+=u;
    }
  });
  return { pool:Math.round(pool), fromUsd:r2(fromUsd), uncSyp:Math.round(uncSyp),
           nUnc:nUnc, dry:dry, covSyp:Math.round(covSyp),
           oldUsd:r2(oldUsd), oldSyp:Math.round(oldSyp), oldN:oldN,
           from:FROM, unc:uncList };
}

/* ══════════ صفحة الديون الخارجية ══════════ */
/* ══════════ تسديد دين خارجي بضغطة ══════════
   تسجّل حركة «سدّدت» بنفس العملة — والمبلغ ينخصم من سيولتك:
   الدولار من رصيد الدولار، والسوري من رصيد الليرة. */
function dbtPay(name, cur){
  if(!canAdd()){ toast('حسابك لا يضيف'); return; }
  var D=dbtTotals(), g=null;
  for(var i=0;i<D.order.length;i++) if(sameName(D.order[i].n,name)){ g=D.order[i]; break; }
  if(!g){ toast('لم أجد هذا الاسم'); return; }
  var syp=(str(cur).indexOf('سور')>-1);
  var amt=syp?g.syp:g.usd;
  if(!(amt>(syp?0.5:0.005))){ toast('لا يوجد باقٍ بهذه العملة'); return; }
  var b=balances();
  var have=syp?b.syp:b.usd;
  var txt=syp?(qty(amt)+' ل.س'):usd(amt);
  var msg='تسديد '+txt+' لـ'+g.n+'\n\n'
    + 'سيُخصم من ' + (syp?'رصيد الليرة':'رصيد الدولار') + ' عندك.\n'
    + 'رصيدك الآن: ' + (syp?(qty(b.syp)+' ل.س'):usd(b.usd)) + '\n';
  if(have < amt) msg += '\n⚠ الرصيد لا يكفي — سيصبح سالباً.\n';
  if(!window.confirm(msg+'\nهل أنت متأكد؟')) return;
  var rec={ date:today(), dir:'سدّدت', party:g.n, cur:(syp?'سوري':'دولار'),
            amount:amt, rate:(syp?(Number(ST.rate)||13100):null), note:'تسديد دين' };
  var tmp=localAdd('dbt',rec);
  undoPush({act:'add',key:'dbt',id:tmp,lab:'تسديد دين '+g.n});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'dbt',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('سُجّل تسديد '+txt+' ✓');
}
function scrDebt(){
  var R=periodRange(PERIOD), D=dbtTotals(), b=balances();
  var h=periodBar('الحركة بالفترة · الأرصدة تراكمية')+baseBar()
      + searchBar('ابحث عن اسم…',false);

  h+='<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + 'هنا تسجّل المبالغ التي تقترضها لتغطية مصاريفك، والمبالغ التي تسدّدها. '
   + '<b style="color:var(--ink)">الدين يزيد سيولتك عندما تأخذه، ويُنقصها عندما تسدّده</b> — '
   + 'كل عملة على حسابها.'
   + '</div></div>';

  h+='<div class="grid">'
   + kpiT('dbtUsd','باقي عليك بالدولار', usd(D.usd), D.usd>0.005?'neg':'pos','debt')
   + kpiT('dbtSyp','باقي عليك بالسوري', qty(D.syp)+' ل.س', D.syp>0?'neg':'pos','debt')
   + kpi('إجمالي الدين', usd(D.owed), D.owed>0.005?'neg':'pos',null,'sheet')
   + kpi('عدد الدائنين', D.order.filter(function(g){
       return Math.abs(g.usd)>0.005||Math.abs(g.syp)>0; }).length,null,null,'cust')
   + '</div>';

  if(D.owed>0.005) h+='<div class="card pad" style="border-right:3px solid var(--amb)">'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85">'
    + 'سيولتك الحالية <b>'+usd(b.cash)+'</b> — وفيها <b>'+usd(D.owed)+'</b> دين يجب سداده. '
    + 'الصافي لك: <b>'+usd(r2(b.cash-D.owed))+'</b>.</div></div>';

  var G=D.order.filter(function(g){ return !QUERY || match({n:g.n},['n']); });
  h+=sec('الدائنون', G.length+' اسم',null,null,'cust');
  if(!G.length) h+='<div class="card"><div class="empty">'
    + (QUERY?'لا يوجد أسماء مطابقة':'لا يوجد ديون — اضغط + لتسجّل واحدة')+'</div></div>';
  else h+='<div class="card"><div class="rows">'+G.map(function(g){
    var oU=(g.usd>0.005), oS=(g.syp>0), done=(!oU&&!oS);
    var nm=esc(g.n).replace(/'/g,"\\'");
    return '<div class="r" style="flex-direction:column;align-items:stretch;gap:8px">'
     + '<div style="display:flex;align-items:center;gap:11px">'
     +   '<div class="chip">'+svg('cust')+'</div>'
     +   '<div class="m"><div class="t">'+esc(g.n)
     +     (done?' <span class="pill">مسدَّد ✓</span>':'')+'</div>'
     +   '<div class="s">'+(g.last?('آخر حركة '+dmy(g.last)):'')+'</div></div>'
     +   '<div class="x">'
     +     (Math.abs(g.usd)>0.005?('<div class="a out">'+usd(g.usd)+'</div>'):'')
     +     (Math.abs(g.syp)>0?('<div class="s">'+qty(g.syp)+' ل.س</div>'):'')
     +   '</div>'
     + '</div>'
     + ((oU||oS)&&canAdd()
        ? ('<div class="pkacts">'
           + (oU?('<button type="button" class="bkb on" onclick="dbtPay(\''+nm+'\',\'دولار\')">'
                  + 'سدّد '+usd(g.usd)+'</button>'):'')
           + (oS?('<button type="button" class="bkb on" onclick="dbtPay(\''+nm+'\',\'سوري\')">'
                  + 'سدّد '+qty(g.syp)+' ل.س</button>'):'')
           + '</div>')
        : '')
     + '</div>';
  }).join('')+'</div></div>';

  var L=(ST.debts||[]).filter(function(x){
      return inRx(x,R) && match(x,['party','note']); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('الحركات', L.length+' حركة',null,null,'sheet');
  h+='<div class="card">'+(L.length?('<div class="rows">'+L.map(function(x){
      var inn=dbtIn(x), syp=dbtSyp(x);
      return '<button class="r" type="button" data-open="row:dbt:'+esc(x.id)+'">'
       + '<div class="chip" style="color:'+(inn?'var(--amb)':'var(--grn)')+'">'
       +   svg(inn?'debt':'cash')+'</div>'
       + '<div class="m"><div class="t">'+esc(str(x.party)||'—')+'</div>'
       + '<div class="s">'+(inn?'استدنت':'سدّدت')+' · '+dmy(x.date)
       +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
       + '<div class="x"><div class="a '+(inn?'out':'in')+'">'
       +   (inn?'+':'−')+(syp?qty(x.amount):usd(x.amount))+'</div>'
       + '<div class="s">'+(syp?'ل.س':'دولار')+'</div></div></button>';
    }).join('')+'</div>'):'<div class="empty">لا توجد حركات في هذه الفترة</div>')+'</div>';
  return h;
}

/* ══════════ الديون الخارجية ══════════
   عندما لا يكون في سيولة، يستدين من أحد ليدفع مصاريفه، وبيسدّد لاحقاً.
   الدين يزيد السيولة وقت لا ياخده، وبينقصها عندما يسدّده —
   كل عملة على حسابها: الدولار مع الدولار والسوري مع رصيد الليرة. */
function dbtIn(x){ return str(x&&x.dir).indexOf('سدّد')<0; }   /* استدانة */
function dbtSyp(x){ return str(x&&x.cur).indexOf('سور')>-1; }
function dbtRate(x){ return Number(x&&x.rate)||Number(ST.rate)||13100; }
function dbtTotals(){
  var t={ usdIn:0, usdOut:0, sypIn:0, sypOut:0, parties:{}, order:[] };
  (ST.debts||[]).forEach(function(x){
    var a=Number(x.amount)||0; if(!a) return;
    var syp=dbtSyp(x), inn=dbtIn(x);
    if(syp){ if(inn) t.sypIn+=a; else t.sypOut+=a; }
    else   { if(inn) t.usdIn+=a; else t.usdOut+=a; }
    var n=str(x.party).trim()||'غير محدّد';
    if(!t.parties[n]){ t.parties[n]={n:n,usd:0,syp:0,last:''}; t.order.push(t.parties[n]); }
    var g=t.parties[n];
    if(syp) g.syp += inn? a : -a; else g.usd += inn? a : -a;
    if(str(x.date)>g.last) g.last=str(x.date);
  });
  t.usd=r2(t.usdIn-t.usdOut);            /* الباقي عليه بالدولار */
  t.syp=Math.round(t.sypIn-t.sypOut);    /* الباقي عليه بالسوري */
  t.order.forEach(function(g){ g.usd=r2(g.usd); g.syp=Math.round(g.syp); });
  t.order.sort(function(a,b){ return (b.usd+b.syp/13100)-(a.usd+a.syp/13100); });
  t.owed=r2(t.usd + t.syp/(Number(ST.rate)||13100));
  return t;
}
function balances(){
  var cap=0,pay=0,exp=0,b={cash:0,dues:0,remQ:0,undeliv:0,usd:0,syp:0};
  ST.capital.forEach(function(x){ cap+=(x.amount||0); });
  ST.payments.forEach(function(x){ if(!paySyp(x)) pay+=(x.amount||0); });   /* الليرة بتدخل رصيد الليرة */
  ST.expenses.forEach(function(x){ exp+=(x.amount||0); });
  var F=fxTotals(), SF=sypFlow(), rt=Number(ST.rate)||13100;
  /* الدولار: الوارد − مصاريف الدولار − الذي صرّفته − الذي غطّى مصاريف ليرة ما كان لها رصيد */
  var D=dbtTotals();
  /* دفعات الأقساط — مصاري طلعت من الصندوق فعليًا.
     كانت تطلع بحركات المال كخروج لكن لا تنخصم من السيولة. */
  var opay=0, opayN=0, opayOld=0;
  (ST.oblPays||[]).forEach(function(x){
    var v=Number(x.amount)||0;
    if(opayIn(x)){ opay+=v; opayN++; } else opayOld+=v;
  });
  opay=r2(opay); b.opay=opay; b.opayN=opayN; b.opayOld=r2(opayOld);
  /* الدين بالدولار: الذي استدنته زاد سيولتك، واللي سدّدته نقصها */
  /* دفعات الموردين بالدولار — مصاري طلعت من الصندوق فعلياً.
     الفاتورة نفسها ليس خروج مال، هي ذمّة — الدفعة هي الخروج. */
  var MP=mpFlow(), PX=ptrxCash();
  b.usd=r2(cap+pay-exp-F.usdOut+F.usdIn-SF.fromUsd+D.usd-opay-MP.usd-PX);
  b.ptrx=PX;
  b.mpay=MP;
  b.debt=D;
  b.syp=SF.pool;                                  /* لا ينزل تحت الصفر */
  b.sypUsd=r2(b.syp/rt);
  b.cash=r2(b.usd + b.sypUsd);
  b.sf=SF;
  /* ═══ شام كاش — محفظة منفصلة، تُحتسب من الحركات المعلّمة فقط ═══ */
  var SH={usd:0,syp:0};
  function _sh(x){ return str(x&&x.wal)==='شام كاش'; }
  (ST.capital||[]).forEach(function(x){ if(_sh(x)) SH.usd+=Number(x.amount)||0; });
  (ST.payments||[]).forEach(function(x){ if(!_sh(x)) return;
    if(paySyp(x)) SH.syp+=Number(x.samt)||0; else SH.usd+=Number(x.amount)||0; });
  (ST.expenses||[]).forEach(function(x){ if(_sh(x)) SH.usd-=Number(x.amount)||0; });
  (ST.oblPays||[]).forEach(function(x){ if(_sh(x)&&opayIn(x)) SH.usd-=Number(x.amount)||0; });
  (ST.merchPays||[]).forEach(function(x){
    if(!_sh(x)) return;
    var a=(Number(x.amount)||0)*(mpIn(x)?-1:1);
    if(str(x.cur)==='ل.س'||str(x.cur)==='سوري') SH.syp-=a; else SH.usd-=a;
  });
  (ST.syp||[]).forEach(function(x){ if(_sh(x)) SH.syp-=Number(x.amount)||0; });
  (ST.walTx||[]).forEach(function(x){
    var a=Number(x.amount)||0, sy=(str(x.cur)==='سوري');
    var into=(str(x.dir)!=='شام كاش ← نقدي');
    if(sy) SH.syp += into? a : -a;
    else   SH.usd += into? a : -a;
  });
  b.sham={ usd:r2(SH.usd), syp:r2(SH.syp) };
  b.csh ={ usd:r2(b.usd-SH.usd), syp:r2(b.syp-SH.syp) };
  ledger().forEach(function(r){ b.dues+=r.left; b.remQ+=r.remQ; });
  b.dues=r2(b.dues); b.remQ=r2(b.remQ);
  ST.sales.forEach(function(x){ var c=saleCalc(x);
    if(c.agr!=null&&c.dv!=null) b.undeliv+=r2(c.agr-c.dv); });
  b.undeliv=r2(b.undeliv);
  return b;
}
/* الحركة الشهرية — آخر ٦ أشهر فيها بيانات */
function monthly(){
  var m={};
  function slot(d){ if(!d) return null; var k=String(d).slice(0,7);
    if(!m[k]) m[k]={k:k,inc:0,out:0}; return m[k]; }
  ST.capital.forEach(function(x){ var s=slot(x.date); if(s) s.inc+=(x.amount||0); });
  ST.payments.forEach(function(x){ var s=slot(x.date); if(s) s.inc+=(x.amount||0); });
  ST.expenses.forEach(function(x){ var s=slot(x.date); if(s) s.out+=(x.amount||0); });
  ST.syp.forEach(function(x){ var s=slot(x.date); if(s&&x.rate) s.out+=(x.amount||0)/x.rate; });
  (ST.oblPays||[]).forEach(function(x){
    if(!opayIn(x)) return;
    var s=slot(x.date); if(s) s.out+=(Number(x.amount)||0); });
  (ST.merchPays||[]).forEach(function(x){
    var s=slot(x.date); if(s) s.out+=mpUsd(x); });
  var keys=Object.keys(m).sort();
  return keys.slice(-6).map(function(k){
    var p=k.split('-');
    return { k:k, lab:p[1]+'/'+p[0].slice(2), inc:r2(m[k].inc), out:r2(m[k].out) };
  });
}
/* آخر الحركات من كل الصفحات */
function recent(R,limit){
  var out=[];
  ST.capital.forEach(function(x){ out.push({d:x.date,key:'cap',ic:'cap',
    t:x.from||'دفعة رأس مال', s:'رأس المال'+(x.method?' · '+x.method:''), amt:x.amount, dir:1, rec:x}); });
  ST.payments.forEach(function(x){ out.push({d:x.date,key:'pay',ic:'cust',
    t:x.customer||'دفعة', s:'دفعة زبون'+(x.note?' · '+x.note:''), amt:x.amount, dir:1, rec:x}); });
  ST.expenses.forEach(function(x){ out.push({d:x.date,key:'exp',ic:catIcon(x.cat),
    t:x.desc||'مصروف', s:x.cat||'بدون تصنيف', amt:x.amount, dir:-1, rec:x}); });
  ST.syp.forEach(function(x){ out.push({d:x.date,key:'syp',ic:'syp',
    t:x.desc||'مصروف بالسوري', s:'ل.س '+qty(x.amount)+(x.rate?' · سعر '+qty(x.rate):''),
    amt:(x.rate?r2(x.amount/x.rate):null), dir:-1, rec:x}); });
  (ST.debts||[]).forEach(function(x){
    var inn=dbtIn(x), syp=dbtSyp(x), a=Number(x.amount)||0;
    out.push({d:x.date,key:'dbt',ic:'debt',
      t:(inn?'استدنت من ':'سدّدت لـ')+(str(x.party)||'—'),
      s:'دين خارجي · '+(syp?(qty(a)+' ل.س'):usdP(a)),
      amt:(syp?r2(a/dbtRate(x)):a), dir:(inn?1:-1), rec:x}); });
  ST.sales.forEach(function(x){ var c=saleCalc(x);
    out.push({d:x.date,key:'sal',ic:saleIcon(x.item), t:x.customer||'بيعة',
      s:saleLabel(x), amt:c.dv, dir:0, rec:x}); });
  (ST.fx||[]).forEach(function(x){ var o2=fxOut(x);
    out.push({d:x.date,key:'fx',ic:'scale',
      t:(o2?'تصريف دولار ← سوري':'تصريف سوري ← دولار'),
      s:qty(fxSyp(x))+' ل.س · سعر '+qty(x.rate), amt:Number(x.usd)||0, dir:o2?-1:1, rec:x}); });
  (ST.oblPays||[]).forEach(function(x){ var ob=oblById(x.oblId);
    out.push({d:x.date,key:'opay',ic:'obl', t:(ob?str(ob.title):'دفعة قسط'),
      s:'قسط'+(x.method?(' · '+str(x.method)):''), amt:Number(x.amount)||0, dir:-1, rec:x}); });
  (ST.yarnInv||[]).forEach(function(x){
    out.push({d:x.date,key:'yinv',ic:'thread', t:str(x.merchant)||'شراء خيط',
      s:'فاتورة خيط'+(x.kind?(' · '+str(x.kind)):''), amt:Number(x.total)||0, dir:-1, rec:x}); });
  (ST.packing||[]).forEach(function(x){
    var o2=pkOut(x), pr=pkPrice(x), q=Number(x.dozens)||0;
    /* الامبلاج ليس حركة صندوق: التسليم توثيق كلفة، والاستلام مستحقّ ينسدّد
       بدفعة تلقائياً. فما منعطيه اتجاه داخل ولا يظهر أبداً. */
    out.push({d:x.date,key:'pack',ic:'truck', t:str(x.shop)||'ورشة امبلاج',
      s:qty(q)+' دزينة'+(pr?(' · '+pkPriceTxt(x)+'/دزينة'):'')
        +(pr?(o2?' · استحقّ عليه أجرة':' · كلفة موثّقة تُسدَّد عند الاستلام'):''),
      amt:(pr?r2(q*pr):null), dir:0, rec:x}); });
  (ST.matMoves||[]).forEach(function(x){
    var mt=(ST.materials||[]).filter(function(m){ return String(m.id)===String(x.matId); })[0];
    var vin=(str(x.dir).indexOf('وارد')>-1);
    out.push({d:x.date,key:'mmov',ic:'box', t:(mt?str(mt.name):'حركة مستودع'),
      s:str(x.dir)+' · '+qty(x.qty)+(mt?(' '+str(mt.unit)):''),
      amt:(x.price?r2((Number(x.qty)||0)*Number(x.price)):null), dir:vin?-1:0, rec:x}); });
  (ST.priors||[]).forEach(function(x){
    out.push({d:x.date||'', key:'pri', ic:'debt', t:str(x.customer)||'ذمة',
      s:'ذمة خارجية', amt:Number(x.amount)||0, dir:0, rec:x}); });
  out=out.filter(function(o){ return inR(o.d,R); });
  out.sort(function(a,b){ return (b.d||'').localeCompare(a.d||''); });
  return limit?out.slice(0,limit):out;
}
/* فتح الصفحات الفرعية بالتفويض: الصف يحمل data-open="نوع:معرّف"
   ومستمع واحد يمسكها كلها. أضمن من تضمين المعرّف جوّا onclick —
   لا يتأثر بعلامات التنصيص ولا بأي محرف غريب بالاسم. */
document.addEventListener('click',function(e){
  var t=e.target;
  var el=null;
  while(t && t!==document){
    if(t.getAttribute && t.getAttribute('data-open')){ el=t; break; }
    t=t.parentNode;
  }
  if(!el) return;
  var v=el.getAttribute('data-open');
  var i=v.indexOf(':');
  if(i<0) return;
  var kind=v.slice(0,i), id=v.slice(i+1);
  if(el.getAttribute('onclick')) return;   /* اشتغل مباشرة، ما منكرّره */
  e.preventDefault();
  if(kind==='merch') openMerch(id);
  else if(kind==='cust') openCust(id);
  else if(kind==='ptr')  openPtr(id);
  else if(kind==='cost') loadCost(id);
  else if(kind==='mat')  openMat(id);
  else if(kind==='pk')   openPk(id);
  else if(kind==='sal1'){ closeM(); openSal1(id); }
  else if(kind==='pay1'){ closeM(); openPay1(id); }
  else if(kind==='yinv1') openYinv1(id);
  else if(kind==='rec'){
    var q=id.indexOf(':');
    if(q>0){ closeM(); goRec(id.slice(0,q), id.slice(q+1)); }
  }
  else if(kind==='row'){
    var j=id.indexOf(':');
    if(j<=0) return;
    var rk=id.slice(0,j), rid=id.slice(j+1);
    /* الفاتورة تفتح صفحتها — من هناك تعديل وحذف وPDF */
    if(rk==='yinv'){ openYinv1(rid); return; }
    rowMenu(rk, rid);
  }
});
