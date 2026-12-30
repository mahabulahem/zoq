/* ═════════════════ أدوات البرنامج واختصارات المستخدم ═════════════════
   قائمة واحدة لكل ما يمكن فتحه، يقرأ منها الدولاب والبحث وبلاطات الرئيسية والشريط الجانبي.
   أداة جديدة = سطر جديد هنا فقط. الحقول: المفتاح، الاسم، الأيقونة، ما يحدث، كلمات إضافية للبحث */
var TOOLG={ add:'إضافة', main:'الأقسام', page:'الصفحات', rep:'الأرقام والتقارير', set:'الإعدادات والأدوات', cfg:'أقسام الإعدادات' };
var TOOLDEF=['a:sal','a:pay','a:exp','a:syp','a:yarn','a:prod','sum','a:pkOut','a:fx'];
function openNew(key,pre){ return function(){ openM(key,null,pre); }; }
function openPage(v,seg){ return function(){ if(seg) SEG[v]=seg; go(v); }; }
function openPeriod(v,p){ return function(){ PERIOD=p; go(v); }; }
function tools(){
  var L=[], add=canAdd(), all=!noTools();
  function a(g,ok,rows){ if(ok) rows.forEach(function(r){ L.push({ g:g, k:r[0], n:r[1], ic:r[2], f:r[3], w:r[4]||'' }); }); }
  a('add',add,[
    ['a:sal','بيعة جديدة','sal',openNew('sal'),'مبيعات فاتورة زبون'],
    ['a:pay','دفعة من زبون','cash',openNew('pay'),'قبض مقبوض'],
    ['a:exp','مصروف بالدولار','wallet',openNew('exp')],
    ['a:syp','مصروف بالسوري','syp',openNew('syp'),'ليرة'],
    ['a:yarn','فاتورة شراء خيط','thread',function(){ openYinv(); },'خيوط مورد'],
    ['a:mpay','دفعة لمورّد','wallet',openNew('mpay')],
    ['a:prod','إنتاج','machine',function(){ openProd(); },'دزينات'],
    ['a:pkOut','تسليم للورشة','truck',openNew('pack',{dir:'تسليم للورشة'}),'امبلاج'],
    ['a:pkIn','استلام من الورشة','box',openNew('pack',{dir:'استلام من الورشة'}),'امبلاج'],
    ['a:fx','تصريف عملة','scale',openNew('fx'),'دولار سوري'],
    ['a:wtr','تعبئة شام كاش','cash',openNew('wtr'),'محفظة'],
    ['a:cap','دفعة رأس مال','cap',openNew('cap'),'شريك'],
    ['a:opay','دفعة قسط','obl',openNew('opay'),'التزام'],
    ['a:obl','التزام جديد','obl',openNew('obl'),'قسط'],
    ['a:pri','ذمة خارجية','debt',openNew('pri'),'دين زبون'],
    ['a:dbtIn','استدانة من أحد','debt',openNew('dbt',{dir:'استدنت'}),'دين'],
    ['a:dbtOut','تسديد دين خارجي','cash',openNew('dbt',{dir:'سدّدت'})],
    ['a:mat','مادة خام','box',openNew('mat'),'مستودع'],
    ['a:mmov','حركة مستودع','box',openNew('mmov')],
    ['a:cus','زبون جديد','cust',openNew('cus')],
    ['a:merch','مورّد جديد','merch',openNew('merch'),'تاجر'],
    ['a:note','ملاحظة','note',openNew('note')],
    ['a:task','مهمة','task',openNew('task')],
    ['a:quick','اكتب سطر','bolt',openPage('quick'),'إدخال سريع']
  ]);
  a('main',1,NAV.filter(function(n){ return n[0]!=='add'&&n[0]!=='more'; }).map(function(n){ return [n[0],n[1],n[0],openPage(n[0])]; }));
  a('page',1,MORET.filter(function(x){ return ['cost','sum','mcl'].indexOf(x[0])<0; }).map(function(x){ return [x[0],x[1],x[2],openPage(x[0])]; }));
  a('rep',1,[
    ['sum','الملخص التفصيلي','sum',openPage('sum'),'أرقام سيولة أرباح'],
    ['mcl','ربح الشهر','chart',openPage('mcl'),'إقفال أرباح'],
    ['mrep','التقرير الشهري','pdf',function(){ openMrep(); },'شراكة'],
    ['r:sal','مبيعات الشهر','sal',openPeriod('sal','cur')],
    ['r:exp','مصاريف الشهر','exp',openPeriod('exp','cur')],
    ['r:mpay','دفعات الموردين','wallet',openPage('cust','mpay')],
    ['r:pay','دفعات الزبائن','cash',openPage('cust','pay'),'مقبوض'],
    ['ord','حاسبة الطلبية','box',openPage('ord'),'كلفة'],
    ['cfgYarn','أسعار الخيوط','thread',openPage('cfgYarn'),'كلفة'],
    ['cfgWt','أوزان الدزينة','scale',openPage('cfgWt'),'كلفة'],
    ['cfgWeek','المصاريف الأسبوعية','cal',openPage('cfgWeek'),'كلفة أجار']
  ]);
  if(REV.rev) a('rep',1,[['rev','مراجعة التغييرات','task',function(){ revOpen(); }],['cash','مطابقة السيولة','wallet',function(){ ccOpen(); },'جرد']]);
  a('set',1,[['ez','الوضع السهل','bolt',openPage('ezcfg'),'بسيط أزرار كبيرة كبار'],['look','الألوان والتصميم','drop',openPage('look'),'مظهر ثيم داكن فاتح'],['a:flip','أبيض / أسود','drop',flipDuo,'هوية خلفية داكن فاتح'],['keys','اختصاراتي','bolt',openPage('keys'),'دولاب'],['a:reload','تحديث البيانات','home',function(){ reload(); }],['a:play','عرض الافتتاحية','ai',function(){ splashShow(); }]]);
  a('set',all,[['bk','النسخ الاحتياطية','cloud',openPage('bk')],['a:exportc','تصدير CSV','csv',function(){ openExport(); },'إكسل'],['cfg','الإعدادات','cfg',openPage('cfg')],['usr','الحسابات والصلاحيات','cust',openPage('usr'),'مستخدم']]);
  a('cfg',1,CFGS.filter(function(s){ return s.draw&&cfgCan(s); }).map(function(s){ return [s.k,s.n,s.ic,openPage(s.k),s.w]; }));
  a('set',1,[['a:out','خروج','out',function(){ logout(); }]]);
  return L.filter(function(t){ return !PAGES[t.k]||(canSee(t.k)&&(t.k!=='usr'||canEdit())); });
}
function toolRun(k){ var t=tools().filter(function(x){ return x.k===k; })[0]; if(t) t.f(); }

/* اختصارات المستخدم — محفوظة في حسابه، فتتبعه من جهاز إلى جهاز */
var KEYT=0;
function keyList(){
  var p=(ST&&ST.prefs)||{}, m={};
  tools().forEach(function(t){ m[t.k]=t; });
  return (Array.isArray(p.q)?p.q:TOOLDEF).map(function(k){ return m[k]; }).filter(Boolean);
}
function keySave(L){
  return prefSave({ q:L });
}
/* إعدادات الحساب الشخصية: تُحفظ بعد نصف ثانية من آخر تعديل. الخادم يقبل حتى 4000 حرف */
function prefSave(o){
  var p=Object.assign({},ST.prefs,o);
  if(JSON.stringify(p).length>3900){ toast('القائمة أصبحت طويلة جداً — أزل شيئاً أولاً'); return false; }
  ST.prefs=p; clearTimeout(KEYT);
  KEYT=setTimeout(function(){ srv('prefs',[ST.prefs],null,function(e){ fail(e); }); },500);
}
function keyIds(){ return keyList().map(function(t){ return t.k; }); }
function keyMove(i,d){ var L=keyIds(), j=i+d; if(j<0||j>=L.length) return; var x=L[i]; L[i]=L[j]; L[j]=x; keySave(L); renderBody(); }
function keyTog(k){
  var L=keyIds(), i=L.indexOf(k);
  if(i>=0) L.splice(i,1); else L.push(k);
  keySave(L); renderBody();
}
function keyReset(){ keySave(TOOLDEF.slice()); renderBody(); toast('عادت الاختصارات الأصلية'); }
function scrKeys(){
  var L=keyList(), on={}, T=tools();
  L.forEach(function(t){ on[t.k]=1; });
  var h=sec('اختصاراتي',L.length+' اختصار','الترتيب الأصلي','keyReset()','bolt')
    + '<div class="card"><div class="rows">'+(L.map(function(t,i){
        return '<div class="r"><b class="kno">'+(i+1)+'</b><div class="chip">'+svg(t.ic)+'</div>'
          + '<div class="m"><div class="t">'+esc(t.n)+'</div></div>'
          + '<button class="bkb" '+(i?'':'disabled')+' onclick="keyMove('+i+',-1)" aria-label="إلى الأعلى">▲</button>'
          + '<button class="bkb" '+(i<L.length-1?'':'disabled')+' onclick="keyMove('+i+',1)" aria-label="إلى الأسفل">▼</button>'
          + '<button class="bkb" onclick="keyTog(\''+t.k+'\')" aria-label="إزالة '+esc(t.n)+'">✕</button></div>';
      }).join('')||emp('bolt','لا توجد اختصارات',''))+'</div></div>';
  Object.keys(TOOLG).forEach(function(g){
    var G=T.filter(function(t){ return t.g===g&&!on[t.k]; }); if(!G.length) return;
    h+=sec(TOOLG[g])+'<div class="keyadd">'+G.map(function(t){
      return '<button onclick="keyTog(\''+t.k+'\')">'+svg(t.ic)+'<span>'+esc(t.n)+'</span><i>+</i></button>'; }).join('')+'</div>';
  });
  return h;
}
