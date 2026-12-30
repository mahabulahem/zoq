/* ═════════════════ الثيمات ═════════════════ */
/* كل ثيم = أساس (فاتح/داكن) + لون رئيسي. ألوان المخططات ثابتة عن قصد —
   هي مفحوصة لعمى الألوان وتغييرها يكسر القراءة. */
var THEMES = [
  {id:'auto',     n:'حسب إعداد الجهاز',        base:'auto',  nav:'#1F3864', ink:'#ffffff', acc:'#1F3864', accD:'#8fb0e8'},
  {id:'navy-d',   n:'أزرق داكن · خلفية سوداء',  base:'dark',  nav:'#2c4373', ink:'#ffffff', acc:'#8fb0e8'},
  {id:'navy-l',   n:'أزرق داكن · خلفية بيضاء',  base:'light', nav:'#1F3864', ink:'#ffffff', acc:'#1F3864'},
  {id:'green-d',  n:'أخضر داكن · خلفية سوداء',  base:'dark',  nav:'#1B5E3A', ink:'#ffffff', acc:'#59c98a'},
  {id:'green-l',  n:'أخضر داكن · خلفية بيضاء',  base:'light', nav:'#14532D', ink:'#ffffff', acc:'#14532D'},
  {id:'gold-d',   n:'ذهبي لامع · خلفية سوداء',  base:'dark',  nav:'#D9A441', ink:'#17130A', acc:'#E0B84E'},
  {id:'gold-l',   n:'ذهبي داكن · خلفية بيضاء',  base:'light', nav:'#8A6A1F', ink:'#ffffff', acc:'#7A5D1B'},
  {id:'wine-d',   n:'نبيذي · خلفية سوداء',      base:'dark',  nav:'#7A2E3B', ink:'#ffffff', acc:'#e08a99'},
  {id:'wine-l',   n:'نبيذي · خلفية بيضاء',      base:'light', nav:'#6B2230', ink:'#ffffff', acc:'#6B2230'},
  {id:'teal-d',   n:'تركوازي · خلفية سوداء',    base:'dark',  nav:'#0E6E68', ink:'#ffffff', acc:'#3fbdb4'},
  {id:'teal-l',   n:'تركوازي · خلفية بيضاء',    base:'light', nav:'#0C5A55', ink:'#ffffff', acc:'#0C5A55'},
  {id:'coal-d',   n:'فحمي · خلفية سوداء',       base:'dark',  nav:'#2A2E36', ink:'#ffffff', acc:'#aab3c0'},
  {id:'coal-l',   n:'فحمي · خلفية بيضاء',       base:'light', nav:'#33383F', ink:'#ffffff', acc:'#33383F'}
];
var BASE = {
  light:{ bg:'#f2f3f6', card:'#ffffff', card2:'#f7f8fa', ink:'#15171c', mut:'#61697a',
          line:'#e2e5ec', grid:'#e7eaf0', s1:'#2a78d6', s2:'#eb6834',
          red:'#b3261e', grn:'#146c2e', amb:'#8a5a00',
          sh:'0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.04)',
          sh2:'0 4px 16px rgba(16,24,40,.10)' },
  dark: { bg:'#101216', card:'#181b21', card2:'#1f232b', ink:'#e9ecf2', mut:'#98a1b3',
          line:'#282d37', grid:'#242932', s1:'#3987e5', s2:'#d95926',
          red:'#e58279', grn:'#5fc47e', amb:'#d9a441',
          sh:'0 1px 2px rgba(0,0,0,.4)', sh2:'0 6px 20px rgba(0,0,0,.5)' }
};
function themeById(id){
  for(var i=0;i<THEMES.length;i++) if(THEMES[i].id===id) return THEMES[i];
  return THEMES[0];
}
var SKINS=[
  ['أساسي','الشكل الحالي — بسيط وواضح','sheet'],
  ['بلّوري','زجاج شفّاف مع ضبابية','drop'],
  ['ثلاثي الأبعاد','نوافذ بارزة بظلال','box']
];
function applySkin(v){
  var b=document.body;
  b.classList.remove('sk-glass','sk-3d');
  if(v==='بلّوري') b.classList.add('sk-glass');
  else if(v==='ثلاثي الأبعاد') b.classList.add('sk-3d');
  SKIN=v;
}
var SKIN='أساسي';
function pickSkin(v){
  applySkin(v);
  if(ST) ST.skin=v;
  renderBody();
  google.script.run
    .withSuccessHandler(function(){})
    .withFailureHandler(function(){ toast('الشكل طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',JSON.stringify({
      key:(str(ST&&ST.themeKey)||'الثيم').replace('الثيم','الشكل'),value:v}));
}

/* ═══ عائلة ألوان متناسقة مع لون الواجهة ═══
   بدل لونين لكل البرنامج، منولّد من لون الواجهة عائلة كاملة:
   لون للأرقام، لون للعناوين، ولونين مساعدين للعمليات المختلفة. */
function hex2hsl(h){
  h=str(h).replace('#','');
  if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  var r=parseInt(h.slice(0,2),16)/255, g=parseInt(h.slice(2,4),16)/255,
      b=parseInt(h.slice(4,6),16)/255;
  var mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn;
  var L=(mx+mn)/2, S=0, H=0;
  if(d){
    S=L>0.5 ? d/(2-mx-mn) : d/(mx+mn);
    if(mx===r) H=((g-b)/d+(g<b?6:0));
    else if(mx===g) H=((b-r)/d+2);
    else H=((r-g)/d+4);
    H*=60;
  }
  return [H, S*100, L*100];
}
function hsl(h,s,l){
  h=((h%360)+360)%360;
  s=Math.max(0,Math.min(100,s)); l=Math.max(0,Math.min(100,l));
  return 'hsl('+Math.round(h)+' '+Math.round(s)+'% '+Math.round(l)+'%)';
}
function applyFamily(navHex, dark){
  var r=document.documentElement.style;
  var c=hex2hsl(navHex), H=c[0], S=c[1];
  var sat=Math.max(28, Math.min(70, S));
  /* الأرقام: نفس عائلة اللون فقط أغمق/أفتح ليقرا فوق البطاقة */
  r.setProperty('--num',  dark ? hsl(H, sat*0.55, 88) : hsl(H, sat*0.75, 24));
  r.setProperty('--numD', dark ? hsl(H, sat*0.40, 66) : hsl(H, sat*0.45, 42));
  /* عنوان القسم */
  r.setProperty('--hdr',  dark ? hsl(H, sat*0.60, 74) : hsl(H, sat*0.85, 30));
  /* لونان مساعدان — درجتان مجاورتان تفرّقوا أنواع العمليات */
  r.setProperty('--a2',   dark ? hsl(H+38, sat*0.75, 68) : hsl(H+38, sat*0.85, 36));
  r.setProperty('--a3',   dark ? hsl(H-42, sat*0.70, 70) : hsl(H-42, sat*0.80, 38));
  /* خلفيات خفيفة من نفس العائلة */
  r.setProperty('--a2bg', dark ? hsl(H+38, sat*0.55, 20) : hsl(H+38, sat*0.65, 95));
  r.setProperty('--a3bg', dark ? hsl(H-42, sat*0.50, 20) : hsl(H-42, sat*0.60, 95));
  r.setProperty('--accBg',dark ? hsl(H, sat*0.55, 19)    : hsl(H, sat*0.60, 95));
}

function applyTheme(id){
  var t=themeById(id), r=document.documentElement.style;
  var base=t.base;
  if(base==='auto'){
    base='light';
    try{ if(window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches) base='dark'; }catch(e){}
  }
  var B=BASE[base];
  for(var k in B) r.setProperty('--'+k, B[k]);
  r.setProperty('--nav', t.nav);
  r.setProperty('--navInk', t.ink);
  r.setProperty('--tl', t.nav);
  r.setProperty('--acc', (base==='dark' && t.accD) ? t.accD : t.acc);
  applyFamily(t.nav, base==='dark');
  THEME=id;
  /* خبّر صفحة الغلاف بالألوان لتلوّن حواف الشاشة نفس اللون */
  try{ if(window.parent&&window.parent!==window)
    window.parent.postMessage({daftar:'theme',top:t.nav,bottom:B.bg||B.card},'*'); }catch(e){}
}
/* الغلاف يبعتلنا حواف الأمان — جوّا الإطار env() ترجّع صفر دايمًا */
window.addEventListener('message',function(e){
  var d=e&&e.data;
  if(!d||d.daftar!=='insets') return;
  var r=document.documentElement.style;
  r.setProperty('--sat',(Number(d.top)||0)+'px');
  r.setProperty('--sab',(Number(d.bottom)||0)+'px');
});
/* ═════════════════ الحالة ═════════════════ */
var BUILD = '1.00';
/* ═══ سجل الأخطاء ═══
   أي خطأ بالتطبيق ينمسك هنا وبينعرض، بدل لا يوقف الزر بصمت.
   تشوفه من: المزيد ← سجل الأخطاء */
var ERRLOG=[];
function logErr(where,err){
  var m=(err&&err.message)?err.message:String(err);
  var st=(err&&err.stack)?String(err.stack).split('\n').slice(0,3).join(' | '):'';
  ERRLOG.push({w:where, m:m, s:st, t:new Date().toTimeString().slice(0,8)});
  if(ERRLOG.length>20) ERRLOG.shift();
  try{
    var el=document.getElementById('errbar');
    if(el){ el.style.display='block';
      el.innerHTML='⚠ خطأ بـ<b>'+esc(where)+'</b>: '+esc(m)
        +' <span style="opacity:.8">— اضغط للتفاصيل</span>'; }
  }catch(e){}
}
/* منمسك أي خطأ ما انمسك بمكان آخر */
window.addEventListener('error',function(e){
  logErr('عام', e.error||{message:e.message+' @'+(e.filename||'')+':'+e.lineno});
});
window.addEventListener('unhandledrejection',function(e){ logErr('وعد', e.reason||{message:'?'}); });
/* يلفّ أي دالة ليمسك أخطاءها ويعرضها */
function guard(name,fn){
  return function(){
    try { return fn.apply(this,arguments); }
    catch(err){ logErr(name,err); toast('حدث خطأ — راجع «سجل الأخطاء» في صفحة المزيد'); }
  };
}
var PIN='', ST=null, VIEW='home', PERIOD='all', QUERY='', CATF='', SEG={}, MCUR=-1, THEME='teal-l';
var NAV = [
  ['home','الرئيسية'],
  ['exp','المصاريف'],
  ['sal','المبيعات'],
  ['cust','الزبائن'],
  ['cost','الكلفة'],
  ['more','المزيد']
];
var TITLES = {
  home:'دفتر المعمل', exp:'المصاريف', sal:'المبيعات', cust:'الزبائن', more:'المزيد',
  more1:'ترتيب الصفحات', expk:'تصنيف المصاريف', mcl:'ربح الشهر', zak:'الزكاة', usr:'الحسابات والصلاحيات',
  sal1:'تفاصيل البيعة', pay1:'تفاصيل الدفعة', stm:'كشف حركة', fx:'تصريف العملة',
  quick:'اكتب سطر', cat1:'حركة تصنيف', yinv1:'فاتورة شراء خيط',
  mov:'كل حركات المال', aud:'آخر التغييرات', rev:'مراجعة التغييرات', mtc:'مطابقة حساب', cash:'مطابقة السيولة', mrep:'التقرير الشهري',
  excat:'مراجعة التصنيفات',
  ai:'المساعد الذكي', prof:'بروفايل المعمل',
  cost:'حاسبة كلفة الدزينة', ord:'حاسبة الطلبية', dbt:'الديون الخارجية',
  cfgWeek:'المصاريف الأسبوعية', cfgYarn:'أسعار الخيوط', cfgWt:'أوزان الدزينة',
  ptr:'الشركاء ورأس المال', ptr1:'صفحة الشريك', cust1:'صفحة الزبون', inv:'فاتورة مبيع',
  wh:'المستودع', mat1:'صفحة المادة', prod:'سجل الإنتاج',
  pack:'الامبلاج', pk1:'ورشة امبلاج', rcpt:'وصل',
  cap:'الدفعات الواردة لرأس المال', cfg:'الإعدادات', sum:'الملخص التفصيلي', bk:'النسخ الاحتياطية',
  obl:'التزامات وأقساط', notes:'الملاحظات والمهام', merch:'الزبائن والموردين', merch1:'صفحة المورّد', sug:'اقتراحات تطويرية', xtbl:'تصدير جدول'
};
var PERIODS = [
  ['cur','الشهر الحالي'], ['prev','الشهر الماضي'], ['m3','آخر ٣ أشهر'],
  ['m6','آخر ٦ أشهر'], ['y1','آخر سنة (١٢ شهر)'], ['all','من بداية التأسيس'],
  ['cust','مدة أحدّدها يدوياً…']
];
/* المدة اليدوية — تنحفظ بالجهاز حتى لا تضيع عندما تنقّل بين الصفحات */
var CUST = { from:'', to:'' };
try{
  var _cf=localStorage.getItem('daftarCustFrom'), _ct=localStorage.getItem('daftarCustTo');
  if(_cf) CUST.from=_cf; if(_ct) CUST.to=_ct;
}catch(e){}
var FORMS = {
  wtr: { list:'walTx', title:'تعبئة شام كاش', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الاتجاه',t:'pick',opts:['نقدي ← شام كاش','شام كاش ← نقدي'],def:'نقدي ← شام كاش',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['دولار','سوري'],def:'دولار',req:1},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  cap: { list:'capital', title:'دفعة واردة لرأس المال', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'partner',l:'الشريك — من دفعها',t:'ptr',req:1,hint:'اكتب اسم جديد إذا غير موجود'},
    {k:'from',l:'من من / المصدر',t:'text',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'method',l:'طريقة الاستلام',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  exp: { list:'expenses', title:'مصروف بالدولار', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'desc',l:'البيان',t:'text',req:1},
    {k:'cat',l:'التصنيف',t:'cat'},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'kind',l:'نوع المصروف',t:'pick',opts:['جاري','تأسيسي'],def:'جاري',
     hint:'الجاري يُحتسب في ربح الشهر · التأسيسي مصروف تأسيس لا يُحتسب في الربح'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  syp: { list:'syp', title:'مصروف بالسوري', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'desc',l:'البيان',t:'text',req:1},
    {k:'cat',l:'التصنيف',t:'cat'},
    {k:'amount',l:'المبلغ (ل.س)',t:'num',req:1},
    {k:'rate',l:'سعر الدولار',t:'num',req:1},
    {k:'kind',l:'نوع المصروف',t:'pick',opts:['جاري','تأسيسي'],def:'جاري',
     hint:'الجاري يُحتسب في ربح الشهر · التأسيسي لا يُحتسب'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  sal: { list:'sales', title:'بيعة', f:[
    {k:'date',l:'تاريخ البيعة',t:'date'},
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'lines',l:'الأنواع والأسعار',t:'lines'},
    {k:'deliv',l:'دزينات مسلّمة',t:'num',hint:'اتركه فارغاً = سُلّمت كاملة'},
    {k:'disc',l:'خصم على البيعة $',t:'num',
     hint:'خصم يُنقص قيمة البيعة وربحها — اتركه فارغاً إن لم يوجد خصم'},
    {k:'discNote',l:'ملاحظة الخصم',t:'text'},
    {k:'advance',l:'دفعة مقبوضة مع البيعة $',t:'adv',
     hint:'اتركها فارغة إن لم تقبض شيئاً — تُسجَّل دفعةً مرتبطة بالبيعة'} ]},
  pay: { list:'payments', title:'دفعة من زبون', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'saleId',l:'البيعة',t:'sale',
     hint:'«على الحساب» = لا تحدّد بيعة، ويوزّعها البرنامج تلقائياً بالتناسب '
        + 'على بيعاته التي ما زال عليها باقٍ'},
    {k:'cur',l:'العملة',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'rate',l:'سعر التعادل (ليرة لكل دولار)',t:'num'},
    {k:'disc',l:'خصم ممنوح للزبون $',t:'num',
     hint:'يُسدَّد من حساب الزبون كأنه دفعه — لكنه لا يدخل الصندوق، ويُنقص الربح'},
    {k:'method',l:'طريقة القبض',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  sug: { list:'suggestions', title:'اقتراح تطويري', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'kind',l:'النوع',t:'pick',opts:['تعديل','مشكلة','فكرة جديدة','ملاحظة'],def:'تعديل'},
    {k:'page',l:'الصفحة المعنية',t:'pick',opts:['عام','الرئيسية','المصاريف','المبيعات','الزبائن','الدفعات',
      'الموردين','فواتير الخيط','الامبلاج','المستودع والإنتاج','الكشوفات والتصدير','التقارير',
      'الشركاء ورأس المال','الإعدادات','أخرى'],def:'عام'},
    {k:'title',l:'العنوان',t:'text',req:1},
    {k:'body',l:'التفاصيل',t:'area'},
    {k:'prio',l:'الأولوية',t:'pick',opts:['عادية','مهمة','عاجلة'],def:'عادية'},
    {k:'status',l:'الحالة',t:'pick',opts:['جديد','قيد التنفيذ','منجز','مؤجل','مرفوض'],def:'جديد'},
    {k:'reply',l:'ملاحظة التنفيذ',t:'area'} ]},
  ast: { list:'assets', title:'أصل', f:[
    {k:'name',l:'اسم الأصل',t:'text',req:1,
     hint:'مثلاً: آلة بشكير · آلة سنجل · تجهيزات كهرباء'},
    {k:'date',l:'تاريخ الشراء',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  ptrx:{ list:'ptrTx', title:'تسوية بين شريكين', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'from',l:'من شريك — الدافع',t:'ptr',req:1},
    {k:'to',l:'لشريك — المستلم',t:'ptr',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'src',l:'مصدر المال',t:'pick',opts:['خاص','صندوق المعمل'],def:'خاص',
     hint:'«خاص» = دفعها من ماله الخاص، ولا تؤثر في سيولة المعمل · '
        + '«صندوق المعمل» = خرجت من صندوق المعمل وتُخصم من السيولة'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mpay:{ list:'merchPays', title:'دفعة مورّد', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['دفعت له','قبضت منه'],def:'دفعت له'},
    {k:'merchant',l:'المورّد',t:'merch',req:1},
    {k:'invId',l:'الفاتورة',t:'yinv',
     hint:'اختر فاتورة معيّنة — أو «على الحساب» ليوزّعها البرنامج '
        + 'على أقدم فواتيره المفتوحة'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'rate',l:'سعر الدولار',t:'num',hint:'للسوري فقط'},
    {k:'method',l:'طريقة الدفع',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  spl: { list:'splits', title:'تسوية أرباح', f:[
    {k:'date',l:'تاريخ التسوية',t:'date'},
    {k:'from',l:'من تاريخ',t:'date'},
    {k:'to',l:'لتاريخ',t:'date'},
    {k:'partner',l:'الشريك',t:'text',req:1},
    {k:'pct',l:'النسبة %',t:'num'},
    {k:'profit',l:'ربح الفترة $',t:'num'},
    {k:'share',l:'حصته $',t:'num'},
    {k:'draws',l:'مسحوباته $',t:'num'},
    {k:'net',l:'الصافي له $',t:'num'},
    {k:'paid',l:'المدفوع له $',t:'num'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  dbt: { list:'debts', title:'دين خارجي', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['استدنت','سدّدت'],def:'استدنت',
     hint:'«استدنت» تزيد سيولتك · «سدّدت» تُنقصها وتُنقص دينك'},
    {k:'party',l:'من من',t:'text',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['دولار','سوري'],def:'دولار'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'rate',l:'سعر الدولار',t:'num',
     hint:'لليرة السورية فقط — اتركه فارغاً ليُعتمد آخر سعر'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pri: { list:'priors', title:'ذمة خارجية', f:[
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1} ]},
  obl: { list:'obligations', title:'التزام / اتفاقية أقساط', f:[
    {k:'title',l:'البيان — ما الذي اشتُري',t:'text',req:1},
    {k:'party',l:'الجهة / لمن',t:'text'},
    {k:'total',l:'المبلغ الكلي $',t:'num',req:1},
    {k:'monthly',l:'القسط الشهري $',t:'num',req:1},
    {k:'months',l:'عدد الأشهر',t:'num',hint:'مدة الدفع — اتركه فارغاً إن كانت مفتوحة'},
    {k:'prePaid',l:'مدفوع سابقاً $',t:'num',
     hint:'إذا دفعت دفعات قبل استخدام البرنامج فاكتب مجموعها هنا'},
    {k:'start',l:'تاريخ أول قسط',t:'date'},
    {k:'dueDay',l:'موعد الدفع بالشهر',t:'pick',
     opts:['أول الشهر','نص الشهر','آخر الشهر','تاريخ أحدّده'],def:'آخر الشهر'},
    {k:'dueDate',l:'تاريخ الاستحقاق — إذا اخترت «تاريخ أحدّده»',t:'date',
     hint:'يظهر لك تقويم تختار منه اليوم بالضبط'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  opay:{ list:'oblPays', title:'دفعة قسط', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'oblId',l:'الالتزام',t:'obl',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'method',l:'طريقة الدفع',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي',
     hint:'شام كاش = محفظة إلكترونية منفصلة عن الصندوق النقدي'} ]},
  note:{ list:'notes', title:'ملاحظة', f:[
    {k:'title',l:'العنوان',t:'text',req:1},
    {k:'folder',l:'المجلّد',t:'folder',hint:'اتركه فارغاً = بلا مجلّد'},
    {k:'body',l:'النص',t:'area'},
    {k:'date',l:'التاريخ',t:'date'} ]},
  task:{ list:'tasks', title:'مهمة', f:[
    {k:'title',l:'المهمة',t:'text',req:1},
    {k:'prio',l:'الأولوية',t:'pick',opts:['مهمة جدًا','مهمة','عادية']},
    {k:'due',l:'تاريخ وجوب التنفيذ',t:'date'},
    {k:'note',l:'تفاصيل',t:'area'},
    {k:'date',l:'تاريخ الإضافة',t:'date'} ]},
  fx:{ list:'fx', title:'تصريف عملة', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الاتجاه',t:'pick',opts:['دولار ← سوري','سوري ← دولار'],def:'دولار ← سوري',req:1},
    {k:'usd',l:'المبلغ بالدولار $',t:'num',req:1},
    {k:'rate',l:'سعر الصرف',t:'num',req:1,hint:'كم ليرة مقابل الدولار الواحد وقت التصريف'},
    {k:'note',l:'ملاحظات',t:'text',hint:'مثلاً: صرّفت عند الصرّاف لتغطية مصاريف الأسبوع'} ]},
  cus:{ list:'custRecs', title:'زبون', f:[
    {k:'name',l:'اسم الزبون',t:'text',req:1},
    {k:'phone',l:'رقم الهاتف',t:'tel',hint:'مع رمز الدولة، مثلاً +963933…'},
    {k:'whats',l:'رقم واتساب',t:'tel',hint:'اتركه فارغاً = نفس رقم الهاتف'},
    {k:'address',l:'العنوان',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  merch:{ list:'merchants', title:'مورّد', f:[
    {k:'name',l:'اسم المورّد',t:'text',req:1},
    {k:'phone',l:'رقم الهاتف',t:'tel',hint:'مع رمز الدولة، مثلاً +963933…'},
    {k:'whats',l:'رقم واتساب',t:'tel',hint:'اتركه فارغاً = نفس رقم الهاتف'},
    {k:'address',l:'العنوان',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pack:{ list:'packing', title:'حركة امبلاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['تسليم للورشة','استلام من الورشة'],req:1},
    {k:'shop',l:'ورشة الامبلاج',t:'shop',req:1,hint:'اكتب اسم جديد إذا غير موجود'},
    {k:'ref',l:'عن أي تسليم؟',t:'pkref',
     hint:'للاستلام — اختر الدفعة التي عادت، ويُعبَّأ السعر والنوع تلقائياً'},
    {k:'kind',l:'النوع',t:'pick',opts:['رجالي','نسواني','ولادي']},
    {k:'len',l:'الطول',t:'pick',opts:['قصير','طويل']},
    {k:'dozens',l:'عدد الدزينات',t:'num',req:1},
    {k:'cur',l:'عملة السعر',t:'pick',opts:['$','ل.س'],def:'$',
     hint:'هل اتفقت معه بالدولار أم بالليرة السورية؟'},
    {k:'price',l:'سعر امبلاج الدزينة',t:'num',hint:'للاستلام — يُحتسب عليه المستحقّ'},
    {k:'rate',l:'سعر الدولار وقتها',t:'num',
     hint:'يُستخدم فقط إذا كان السعر بالليرة — نثبّته كي لا يتغيّر المستحقّ عند تغيّر سعر الصرف'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pkpay:{ list:'expenses', title:'دفعة لورشة امبلاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'shop',l:'ورشة الامبلاج',t:'shop',req:1},
    {k:'cur',l:'عملة الدفع',t:'pick',opts:['$','ل.س'],def:'$',
     hint:'الدولار يُسجَّل في المصاريف بالدولار · الليرة تُسجَّل في مصاريف الليرة'},
    {k:'amount',l:'المبلغ المدفوع',t:'num',req:1},
    {k:'disc',l:'خصم من الورشة',t:'num',
     hint:'يُحتسب سداداً من مستحقّاته دون أن تدفعه — ويُنقص كلفة الامبلاج'},
    {k:'rate',l:'سعر الدولار وقتها',t:'num',
     hint:'يُستخدم فقط إذا دفعت بالليرة'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mat:{ list:'materials', title:'مادة خام', f:[
    {k:'name',l:'اسم المادة',t:'text',req:1,hint:'مثلاً: خيط أسود ١٥٠/٤٨'},
    {k:'cat',l:'التصنيف',t:'pick',opts:['خيط','سباندكس','بوليستر','ليكرا','امبلاج','قطع غيار','أخرى']},
    {k:'unit',l:'واحدة القياس',t:'pick',opts:['كغ','قطعة','متر','علبة','دزينة']},
    {k:'open',l:'الرصيد الافتتاحي',t:'num',hint:'الموجود لديك الآن'},
    {k:'price',l:'سعر الوحدة $',t:'num'},
    {k:'minQty',l:'حد التنبيه',t:'num',hint:'ينبّهك البرنامج عندما ينخفض الرصيد تحته — اتركه فارغاً لإيقافه'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mmov:{ list:'matMoves', title:'حركة مستودع', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'matId',l:'المادة',t:'mat',req:1},
    {k:'dir',l:'نوع الحركة',t:'pick',opts:['وارد — شراء','صادر — استهلاك','وارد — جرد','صادر — تالف']},
    {k:'qty',l:'الكمية',t:'num',req:1},
    {k:'price',l:'سعر الوحدة $',t:'num',hint:'للوارد — اتركه فارغاً إن لم يلزم'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  prod:{ list:'production', title:'دفعة إنتاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['إنتاج','إخراج من المستودع']},
    {k:'kind',l:'النوع',t:'pick',opts:['رجالي','نسواني','ولادي']},
    {k:'len',l:'الطول',t:'pick',opts:['قصير','طويل']},
    {k:'color',l:'اللون',t:'pick',opts:['أسود','أبيض','كحلي','جينز','فواتح','رمادي','مشكّل']},
    {k:'dozens',l:'الكمية (دزينة)',t:'num',req:1},
    {k:'weight',l:'وزن الدزينة (غ)',t:'num',hint:'اتركه فارغاً ليُؤخذ من إعدادات الحاسبة'},
    {k:'cost',l:'كلفة الدزينة $',t:'num',hint:'اتركه فارغاً ليُحسب من الحاسبة'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  /* فواتير الخيط — تنحفظ من نموذج الفاتورة، ليس من نموذج عام */
  /* الفاتورة تُعدَّل من نموذجها هي (yiLoad) — ليس من النموذج العام.
     النموذج العام كان يكتب سطر ناقص فبيمسح الأوزان والأسعار. */
  yinv:{ list:'yarnInv', title:'فاتورة خيط', noForm:1, f:[
    {k:'merchant',l:'المورّد',t:'merch',req:1},
    {k:'note',l:'ملاحظة',t:'text'} ]},
  /* الكلف المحفوظة — تنحفظ من حاسبة الكلفة، ليس من نموذج عام */
  cst:{ list:'costs', title:'كلفة محفوظة', f:[
    {k:'name',l:'اسم الكلفة',t:'text',req:1},
    {k:'note',l:'ملاحظة',t:'text'} ]}
};
/* ═════════════════ أيقونات ═════════════════ */
var I = {
  home:'<path d="M3.2 11.3 12 4.1l8.8 7.2"/><path d="M5.6 10.1v9.3a1.1 1.1 0 0 0 1.1 1.1h10.6a1.1 1.1 0 0 0 1.1-1.1v-9.3"/><path d="M9.8 20.5v-5.2a2.2 2.2 0 0 1 4.4 0v5.2"/>',
  exp:'<path d="M5.2 3.9h13.6v16.8l-2.7-1.5-2.6 1.5-2.5-1.5-2.6 1.5-3.2-1.5z"/><path d="M8.4 8.4h7.2M8.4 12h7.2M8.4 15.6h4.2"/>',
  sal:'<path d="M5.6 8.3h12.8l1 12.1a.9.9 0 0 1-.9 1H5.5a.9.9 0 0 1-.9-1z"/><path d="M9 10.4V7a3 3 0 0 1 6 0v3.4"/>',
  cust:'<circle cx="9.2" cy="8" r="3.3"/><path d="M2.9 19.9c0-3.5 2.8-5.8 6.3-5.8s6.3 2.3 6.3 5.8"/><path d="M16.4 5.2a3.3 3.3 0 0 1 0 5.7"/><path d="M18.2 19.9c0-2.2-.7-3.9-1.9-5"/>',
  more:'<circle cx="6" cy="8" r="1.6"/><circle cx="12" cy="8" r="1.6"/><circle cx="18" cy="8" r="1.6"/><circle cx="6" cy="15" r="1.6"/><circle cx="12" cy="15" r="1.6"/><circle cx="18" cy="15" r="1.6"/>',
  cap:'<rect x="2.6" y="6.2" width="18.8" height="12.2" rx="2.4"/><circle cx="12" cy="12.3" r="2.7"/><path d="M6.1 12.3h.02M17.9 12.3h.02"/>',
  cfg:'<circle cx="12" cy="12" r="3"/><path d="M19.1 14.4a1.5 1.5 0 0 0 .3 1.65l.06.06a1.8 1.8 0 1 1-2.55 2.55l-.06-.06a1.5 1.5 0 0 0-1.65-.3 1.5 1.5 0 0 0-.9 1.37v.17a1.8 1.8 0 1 1-3.6 0v-.09a1.5 1.5 0 0 0-.98-1.37 1.5 1.5 0 0 0-1.65.3l-.06.06a1.8 1.8 0 1 1-2.55-2.55l.06-.06a1.5 1.5 0 0 0 .3-1.65 1.5 1.5 0 0 0-1.37-.9h-.17a1.8 1.8 0 1 1 0-3.6h.09a1.5 1.5 0 0 0 1.37-.98 1.5 1.5 0 0 0-.3-1.65l-.06-.06a1.8 1.8 0 1 1 2.55-2.55l.06.06a1.5 1.5 0 0 0 1.65.3h.07a1.5 1.5 0 0 0 .9-1.37v-.17a1.8 1.8 0 1 1 3.6 0v.09a1.5 1.5 0 0 0 .9 1.37 1.5 1.5 0 0 0 1.65-.3l.06-.06a1.8 1.8 0 1 1 2.55 2.55l-.06.06a1.5 1.5 0 0 0-.3 1.65v.07a1.5 1.5 0 0 0 1.37.9h.17a1.8 1.8 0 1 1 0 3.6h-.09a1.5 1.5 0 0 0-1.37.9z"/>',
  sum:'<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="2.3"/><path d="M7.8 15.6v-3.2M12 15.6V8.4M16.2 15.6v-5.1"/>',
  sheet:'<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="2.3"/><path d="M3.4 9.2h17.2M3.4 15h17.2M9.2 3.4v17.2"/>',
  out:'<path d="M14.4 16.6V19a1.9 1.9 0 0 1-1.9 1.9H6.2A1.9 1.9 0 0 1 4.3 19V5A1.9 1.9 0 0 1 6.2 3.1h6.3A1.9 1.9 0 0 1 14.4 5v2.4"/><path d="M9.6 12h10.8m0 0-3.2-3.2M20.4 12l-3.2 3.2"/>',
  edit:'<path d="M4.4 19.6h4.1L20 8.1a2.1 2.1 0 0 0-2.9-2.9L5.5 16.7z"/><path d="m14.7 6.6 2.7 2.7"/>',
  del:'<path d="M4.6 6.7h14.8"/><path d="M9.6 6.7V4.9a1.1 1.1 0 0 1 1.1-1.1h2.6a1.1 1.1 0 0 1 1.1 1.1v1.8"/><path d="m6.7 6.7 1 13a1.1 1.1 0 0 0 1.1 1h6.4a1.1 1.1 0 0 0 1.1-1l1-13"/><path d="M10.4 10.6v6.3M13.6 10.6v6.3"/>',
  pri:'<path d="M10.5 4.2a1.8 1.8 0 0 1 3 0l7.1 13.3a1.7 1.7 0 0 1-1.5 2.5H4.9a1.7 1.7 0 0 1-1.5-2.5z"/><path d="M12 9.8v4.1M12 16.7v.2"/>',
  syp:'<circle cx="12" cy="12" r="8.6"/><path d="M14.9 9.2h-4.2a1.7 1.7 0 0 0 0 3.4h2.6a1.7 1.7 0 0 1 0 3.4H9.1"/><path d="M12 7.2v1.9M12 15.1v1.9"/>',
  ar:'<path d="M14.4 6.4 8.8 12l5.6 5.6"/>',
  obl:'<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.3"/><path d="M3.6 9.9h16.8M8.2 3.4v3.6M15.8 3.4v3.6"/><path d="M7.8 14h4.4M7.8 17.2h7"/>',
  note:'<path d="M6 3.4h7.6l4.8 4.8v11.4a1.4 1.4 0 0 1-1.4 1.4H6a1.4 1.4 0 0 1-1.4-1.4V4.8A1.4 1.4 0 0 1 6 3.4z"/><path d="M13.4 3.4v5.1h5"/><path d="M8.2 13.4h7.2M8.2 16.8h4.6"/>',
  task:'<path d="m4.4 7.4 1.8 1.8 3.4-3.5"/><path d="m4.4 16.6 1.8 1.8 3.4-3.5"/><path d="M13 7.5h6.6M13 16.7h6.6"/>',
  merch:'<path d="M4 9.4 5.5 4.6h13L20 9.4"/><path d="M4 9.4h16v10a1.1 1.1 0 0 1-1.1 1.1H5.1A1.1 1.1 0 0 1 4 19.4z"/><path d="M9.7 20.5v-5.2h4.6v5.2"/>',
  phone:'<path d="M6.6 3.6h2.9l1.5 3.9-2 1.5a12 12 0 0 0 6 6l1.5-2 3.9 1.5v2.9a1.6 1.6 0 0 1-1.8 1.6A17.2 17.2 0 0 1 4.1 5.4a1.6 1.6 0 0 1 1.6-1.8z"/>',
  whats:'<path d="M3.6 20.4 5.1 16.3A8.3 8.3 0 1 1 8.2 19.4z"/><path d="M9 8.6c.3 2.4 2.2 4.3 4.6 4.6l.9-1.3 2 .9v1.3c0 .6-.6 1.1-1.2 1a7.6 7.6 0 0 1-6.5-6.5c-.1-.6.4-1.2 1-1.2h1.3l.9 2z"/>',
  pdf:'<path d="M6.6 2.9h7l4.8 4.8v12.2a1.2 1.2 0 0 1-1.2 1.2H6.6a1.2 1.2 0 0 1-1.2-1.2V4.1a1.2 1.2 0 0 1 1.2-1.2z"/><path d="M13.6 2.9v4.8h4.8"/><path d="M8.3 13.6h7.4M8.3 16.9h4.6"/>',
  cost:'<rect x="5.2" y="2.8" width="13.6" height="18.4" rx="2.4"/><rect x="8" y="5.8" width="8" height="3.4" rx="1.1"/><circle cx="9" cy="13" r="1.15"/><circle cx="12" cy="13" r="1.15"/><circle cx="15" cy="13" r="1.15"/><circle cx="9" cy="17.2" r="1.15"/><circle cx="12" cy="17.2" r="1.15"/><circle cx="15" cy="17.2" r="1.15"/>',
  cloud:'<path d="M7 18.5h9.6a3.9 3.9 0 0 0 .5-7.77 5.6 5.6 0 0 0-10.86-1.2A3.8 3.8 0 0 0 7 18.5z"/><path d="M12 15.6V9.8"/><path d="M9.6 12.2 12 9.8l2.4 2.4"/>',
  save:'<path d="M4.7 4.6h10.6l4 4v10.8a1.1 1.1 0 0 1-1.1 1.1H4.7a1.1 1.1 0 0 1-1.1-1.1V5.7a1.1 1.1 0 0 1 1.1-1.1z"/><path d="M8.2 4.6v4.8h6.2V4.6M8.2 20.5v-5.2h7.6v5.2"/>',
  share:'<path d="M12 3.4v11.2M12 3.4 8.4 7M12 3.4 15.6 7"/><path d="M5 12.6V19a1.6 1.6 0 0 0 1.6 1.6h10.8A1.6 1.6 0 0 0 19 19v-6.4"/>',
  csv:'<path d="M12 3.2v10.9M12 14.1l-3.5-3.5M12 14.1l3.5-3.5"/><path d="M4.6 15.8v3.6a1.1 1.1 0 0 0 1.1 1.1h12.6a1.1 1.1 0 0 0 1.1-1.1v-3.6"/>',
  /* ── أيقونات التصنيفات ── */
  thread:'<path d="M7.3 4.3h9.4M7.3 19.7h9.4"/><path d="M9.3 4.3v15.4M14.7 4.3v15.4"/><path d="M9.3 8.2h5.4M9.3 12h5.4M9.3 15.8h5.4"/><path d="M14.7 9.9c2.7.5 4.1 1.9 4.1 3.4"/>',
  sock:'<path d="M8.1 3.4h5.6v7.9c0 2.1 1 3.1 2.6 4.2 1.9 1.3 2.4 3.7 1.1 5.5-1.3 1.8-3.8 2.2-5.6.9l-3.6-2.6c-1.5-1.1-2.4-2.8-2.4-4.6V5.5a2.1 2.1 0 0 1 2.3-2.1z"/>',
  bolt:'<path d="M13.4 2.6 6.1 13.1h4.7l-1.4 8.3 8.5-10.5h-4.7z"/>',
  machine:'<rect x="3.3" y="8.4" width="13.4" height="10.6" rx="1.9"/><path d="M16.7 11.6h3a1.4 1.4 0 0 1 1.4 1.4v6"/><path d="M6.8 5v3.4M10 3.6v4.8M13.2 5v3.4"/><path d="M7 12.7h6"/>',
  rent:'<path d="M4.4 20.4h15.2"/><path d="M6.5 20.4V5.3a1.1 1.1 0 0 1 1.1-1.1h8.8a1.1 1.1 0 0 1 1.1 1.1v15.1"/><path d="M9.4 8.2h1.7M12.9 8.2h1.7M9.4 11.8h1.7M12.9 11.8h1.7"/><path d="M10.6 20.4v-4.2h2.8v4.2"/>',
  truck:'<rect x="2.6" y="6.6" width="10.8" height="9.6" rx="1.4"/><path d="M13.4 9.9h3.3l3 3v3.3h-6.3z"/><circle cx="6.4" cy="18.4" r="1.8"/><circle cx="16.6" cy="18.4" r="1.8"/>',
  pipe:'<path d="M4.4 8.2h5.4a3.2 3.2 0 0 1 3.2 3.2v4.4a3.2 3.2 0 0 0 3.2 3.2h3.4"/><rect x="1.8" y="5.6" width="3.2" height="5.2" rx="1.1"/><rect x="18.4" y="16.4" width="3.2" height="5.2" rx="1.1"/>',
  paint:'<rect x="3.8" y="3.6" width="11.4" height="5.8" rx="1.6"/><path d="M15.2 6.5h3.9v5.2h-5.6v2.6"/><rect x="10.9" y="14.3" width="4.2" height="6.3" rx="1.6"/>',
  tools:'<path d="M14.6 6.4a3.6 3.6 0 0 0 4.8 4.8l1.6 1.7-7.9 7.9-1.9-2 1.7-1.7a3.6 3.6 0 0 0-4.8-4.8L6.4 9.9 3.6 7.1l3.5-3.5z"/>',
  worker:'<path d="M6.7 10.9a5.3 5.3 0 0 1 10.6 0"/><path d="M5.3 10.9h13.4"/><path d="M4.6 20.6c0-3.4 3.3-5.7 7.4-5.7s7.4 2.3 7.4 5.7"/>',
  box:'<path d="M12 3.1 20.5 7.4v9.2L12 20.9 3.5 16.6V7.4z"/><path d="M3.5 7.4 12 11.7l8.5-4.3M12 11.7v9.2"/>',
  wallet:'<path d="M3.4 7.6h14.2a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H3.4a1 1 0 0 1-1-1V8.6a1 1 0 0 1 1-1z"/><path d="M2.4 10.6h17.4"/><circle cx="16.4" cy="14.6" r="1.2"/><path d="M3.4 7.6V6a1.4 1.4 0 0 1 1.7-1.4l10.4 2"/>',
  water:'<path d="M12 3.6c1.9 2.1 5.4 6.4 5.4 9.4a5.4 5.4 0 0 1-10.8 0c0-3 3.5-7.3 5.4-9.4z"/><path d="M9.3 13.6a2.7 2.7 0 0 0 2.7 2.7"/>',
  debt:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4v5.4M12 16v.2"/>',
  air:'<path d="M3.2 8.2h10.4a2.9 2.9 0 1 0-2.9-2.9"/><path d="M3.2 12h12.9a2.9 2.9 0 1 1-2.9 2.9"/><path d="M3.2 15.8h6.4"/>',
  mail:'<rect x="2.8" y="4.8" width="18.4" height="14.4" rx="2.2"/>'
      +'<path d="m3.4 6.4 8.6 6 8.6-6"/>',
  pin:'<path d="M12 21.4s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/>'
     +'<circle cx="12" cy="10.2" r="2.6"/>',
  ai:'<path d="M12 3.2 13.7 8 18.5 9.7 13.7 11.4 12 16.2 10.3 11.4 5.5 9.7 10.3 8z"/>'
     +'<path d="M18.2 15.1 19 17.2l2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/>',
  send:'<path d="M21.2 3.4 10.6 14"/><path d="M21.2 3.4 14.6 21.1l-3.9-7-7-3.9z"/>',
  dots:'<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  cal:'<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.3"/><path d="M3.6 9.9h16.8M8.2 3.4v3.6M15.8 3.4v3.6"/><circle cx="8.4" cy="14" r="1"/><circle cx="12" cy="14" r="1"/><circle cx="15.6" cy="14" r="1"/>',
  chart:'<path d="M4 20.2h16"/><rect x="5.6" y="11" width="3.4" height="6" rx="1.1"/><rect x="10.3" y="6.8" width="3.4" height="10.2" rx="1.1"/><rect x="15" y="13.4" width="3.4" height="3.6" rx="1.1"/>',
  cash:'<rect x="2.6" y="7.4" width="14.6" height="9.4" rx="1.6"/><circle cx="9.9" cy="12.1" r="2.4"/><path d="M20.4 9.6v7.7a2 2 0 0 1-2 2H6.5"/>',
  drop:'<path d="M12 3.6c1.9 2.1 5.4 6.4 5.4 9.4a5.4 5.4 0 0 1-10.8 0c0-3 3.5-7.3 5.4-9.4z"/>',
  scale:'<path d="M12 4.2v16.2M7.4 20.4h9.2"/><path d="M4 8.6h16"/><path d="M4 8.6 1.9 14a3 3 0 0 0 6 0zM20 8.6 22.1 14a3 3 0 0 1-6 0z"/>',
  man:'<circle cx="12" cy="4.9" r="2.4"/><path d="M12 7.4v7M8.5 10.7h7M9.6 20.8 12 14.4l2.4 6.4"/>',
  woman:'<circle cx="12" cy="4.9" r="2.4"/><path d="m12 7.4-3.1 8.1h6.2z"/><path d="M12 15.5v5.3M9.7 18.4h4.6"/>',
  kid:'<circle cx="12" cy="6" r="2.7"/><path d="M12 8.8v5.9M8.3 11.1h7.4M9.7 20.8 12 14.7l2.3 6.1"/>',
  flag:'<path d="M6 20.8V4"/><path d="M6 4.7h10.6l-1.9 3.4 1.9 3.4H6"/>'
};
/* أيقونة كل تصنيف مصروف — المطابقة بجزء من الاسم لتشتغل مع أي صياغة */
var CATIC = [
  ['خيط',   'thread'], ['خيوط', 'thread'], ['سباندكس','thread'], ['بوليستر','thread'], ['ليكرا','thread'],
  ['كهرب',  'bolt'],
  ['مكن',   'machine'], ['مستلزمات','tools'],
  ['أجار',  'rent'], ['اجار', 'rent'], ['ايجار','rent'],
  ['نقل',   'truck'],
  ['صحي',   'pipe'],
  ['دهان',  'paint'],
  ['سقيفة', 'rent'],
  ['أجور',  'worker'], ['اجور','worker'], ['اجر','worker'], ['عمال','worker'],
  ['تجهيز', 'box'],
  ['ضاغط',  'air'],
  ['ذمم',   'debt'],
  ['مصروف', 'wallet'],
  ['ماء',   'water'], ['مي','water'],
  ['أخرى',  'dots']
];
function catIcon(c){
  var s=str(c);
  for(var i=0;i<CATIC.length;i++) if(s.indexOf(CATIC[i][0])>-1) return CATIC[i][1];
  return 'exp';
}
/* أيقونة البيعة حسب نوع الجورب المذكور بالبيان */
function saleIcon(item){
  var s=str(item);
  if(s.indexOf('نسوان')>-1) return 'woman';
  if(s.indexOf('ولاد')>-1 || s.indexOf('اطفال')>-1 || s.indexOf('أطفال')>-1) return 'kid';
  if(s.indexOf('رجال')>-1) return 'man';
  return 'sal';
}
function svg(p,s){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'
  +(s||1.9)+'" stroke-linecap="round" stroke-linejoin="round">'+(I[p]||I.dots)+'</svg>'; }
/* شاشة فارغة: رسمة + سطر يشرح ما المفروض يعمل */
function emp(ic,t,sub){
  return '<div class="empty2"><div class="ei">'+svg(ic,1.7)+'</div>'
    + '<div class="et">'+esc(t)+'</div>'
    + (sub?('<div class="es">'+esc(sub)+'</div>'):'')+'</div>';
}
/* ═════════════════ أدوات ═════════════════ */
function $(id){ return document.getElementById(id); }
function esc(s){ return str(s).replace(/[&<>"]/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function r2(x){ return Math.round((Number(x)||0)*100)/100; }
/* أي خانة بالشيت ممكن ترجع رقم بدل نص (مثلاً رقم هاتف بلا +).
   كل تعامل نصّي يجب يمرّ من هنا، وإلا يوقف بـ«trim is not a function». */
function str(v){ return (v===null||v===undefined)?'':String(v); }
function money(x){ if(x==null||x==='') return '—';
  return Number(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function qty(x){ if(x==null||x==='') return '—';
  return Number(x).toLocaleString('en-US',{maximumFractionDigits:2}); }
/* المبلغ بالدولار — الإشارة قبل الرمز مش بعده */
function usd(x){ if(x==null||x==='') return '—';
  var n=Number(x); return (n<0?'−$':'$')+money(Math.abs(n)); }
/* نسخة معزولة الاتجاه للاستعمال جوّا نص عربي */
function usdi(x){ return '<bdi dir="ltr">'+usd(x)+'</bdi>'; }
function qtyi(x){ return '<bdi dir="ltr">'+qty(x)+'</bdi>'; }
function kmoney(x){
  var a=Math.abs(x);
  if(a>=1000000) return (x/1000000).toFixed(a>=10000000?0:1)+'M';
  if(a>=1000)    return (x/1000).toFixed(a>=10000?0:1)+'k';
  return String(Math.round(x));
}
function z2(n){ return (n<10?'0':'')+n; }
function ymd(d){ return d.getFullYear()+'-'+z2(d.getMonth()+1)+'-'+z2(d.getDate()); }
function dmy(s){ if(!s) return '—'; var p=String(s).split('-');
  return p.length===3 ? p[2]+'.'+p[1]+'.'+p[0] : s; }
function today(){ return ymd(new Date()); }
function busy(on){ $('busy').style.display = on?'block':'none'; }
function toast(m){ var t=$('toast'); t.textContent=m; t.classList.add('on');
  clearTimeout(t._t); t._t=setTimeout(function(){ t.classList.remove('on'); },2600); }
function fail(e){ busy(false);
  var m=(e&&e.message)?e.message:String(e);
  if(m==='BADPIN'){ toast('انتهى الدخول — سجّل من جديد'); if(ST){ ST=null; $('app').style.display='none'; loginBox(1,'سجّل الدخول ببريدك وكلمة المرور'); } return; }
  /* رسالة الصلاحية توصل من الخادم جاهزة بالعربي */
  if(m.indexOf('NOPERM:')===0){ toast(m.slice(7)); return; }
  toast('خطأ: '+m); }
/* يقبل: 1.75 — 1,75 — ١٫٧٥ — 1.234,56 — ٦٠٠٠٠٠ */
function parseNum(s){
  if(s==null) return null;
  s=String(s).trim(); if(s==='') return null;
  s=s.replace(/[٠-٩]/g,function(d){ return String(d.charCodeAt(0)-0x0660); })
     .replace(/[۰-۹]/g,function(d){ return String(d.charCodeAt(0)-0x06F0); });
  s=s.replace(/٬/g,'').replace(/٫/g,'.').replace(/[\s  ']/g,'');
  var lc=s.lastIndexOf(','), ld=s.lastIndexOf('.');
  if(lc>-1&&ld>-1){ if(lc>ld) s=s.replace(/\./g,'').replace(/,/g,'.'); else s=s.replace(/,/g,''); }
  else if(lc>-1){ var p=s.split(',');
    /* فاصلة وحدة وبعدها 3 أرقام بالضبط = فاصلة آلاف (15,000) — غير هيك = كسر (2,5) */
    s=(p.length===2 && !(/^[+-]?[1-9]\d{0,2}$/.test(p[0]) && /^\d{3}$/.test(p[1])))?p[0]+'.'+p[1]:p.join(''); }
  var n=Number(s);
  return (s===''||isNaN(n))?null:n;
}
function prev(el){
  var box=el.parentNode.querySelector('.prev'); if(!box) return;
  var raw=el.value.trim();
  if(raw===''){ box.textContent=''; return; }
  var n=parseNum(raw);
  if(n==null){ box.textContent='رقم غير صالح'; box.style.color='var(--red)'; }
  else { box.textContent='= '+n.toLocaleString('en-US',{maximumFractionDigits:6});
         box.style.color='var(--mut)'; }
}
/* ═════════════════ شاشة الافتتاح ═════════════════ */
/* يجب تشتغل بآخر السكربت — لأنها تحتاج LOGO وهو ينتعرّف تحت */
/* الشاشة لا تُفقد إلا عندما يتحقّق شرطين مع بعض:
   ١) انتهت الحركة (٢.١ ثانية)   ٢) البيانات وصلت والبرنامج جاهز
   يعني ما عاد يصير تنتهي الحركة والمستخدم يقعد يستنى على الفاضي. */
var SP = { el:null, min:false, ready:false, gone:false, slow:false, go:0 };

function startSplash(){
  var el=$('splash'); if(!el) return;
  SP.el=el;
  var img=$('spLogo');
  if(img && typeof LOGO==='string' && LOGO) img.src=LOGO;
  /* شاشة الافتتاح بتعرض الحركة الكاملة دايماً، حتى لو «تقليل الحركة» مفعّل بالجهاز —
     الحركة هادية (ظهور وغرز)، وصاحب المعمل طلبها هيك. باقي التطبيق بيحترم الإعداد. */
  SP.slow=false;

  /* الحركة بتبلّش بس لما الشاشة تنرسم وتكون ظاهرة — الآيفون بيحمّل الإطار وهو مخفي،
     فلو بلّشت فوراً كانت بتخلص قبل ما تبيّن */
  function go(){
    if(SP.go) return; SP.go=1;
    el.classList.add('go');
    /* أقل مدة = وقت تنحاك آخر غرزة (1.25 ثانية) — بعدها بتختفي أول ما تجهز البيانات */
    setTimeout(function(){ SP.min=true; splashTry(); }, SP.slow?950:1250);
    /* إذا البيانات تأخّرت — الغرز بتلمع ورا بعض */
    setTimeout(function(){
      if(!SP.ready && SP.el && !SP.gone) SP.el.classList.add('wait');
    }, SP.slow?1000:1400);
  }
  /* منستنّى دليلين إنو الشاشة فعلاً قدّام العين:
     ١) الإطار ظاهر بالشاشة (IntersectionObserver)
     ٢) المتصفح عم يرسم فريمات متتالية بسرعة طبيعية — الآيفون ما بيرسم إطار مخفي */
  var seen=!('IntersectionObserver' in window), smooth=0, last=0;
  if(!seen){
    try{
      var io=new IntersectionObserver(function(es){
        for(var i=0;i<es.length;i++) if(es[i].isIntersecting){ seen=true; io.disconnect(); break; }
      },{ threshold:[0,0.25,0.5] });
      io.observe(el);
    }catch(e){ seen=true; }
  }
  var raf=window.requestAnimationFrame||function(f){ return setTimeout(function(){ f(Date.now()); },16); };
  function tick(ts){
    if(SP.go) return;
    var now=(typeof ts==='number')?ts:Date.now();
    if(last && (now-last)<50 && document.visibilityState!=='hidden') smooth++; else smooth=0;
    last=now;
    if(seen && smooth>=4){ go(); return; }
    raf(tick);
  }
  raf(tick);
  setTimeout(go, 3000);          /* حبل أمان: إذا ما وصلنا ولا إشارة، منبلّش بكل الأحوال */

  /* حبل أمان: لو الشبكة وقفت، ما منخلّي الشاشة على القة للأبد */
  setTimeout(function(){ SP.min=true; SP.ready=true; splashTry(); }, 25000);

  /* ضغطة مطوّلة تتخطّاها — الضغطة العادية لا تقطع الحركة عن طريق الخطأ */
  var pt=0;
  el.addEventListener('pointerdown', function(){ pt=Date.now(); });
  el.addEventListener('pointerup', function(){
    if(Date.now()-pt>450){ SP.min=true; SP.ready=true; splashTry(); }
  });
}

/* تنندى من doLogin عندما البرنامج يصير فعلاً جاهز — نجح أو فشل */
function splashReady(){ SP.ready=true; splashTry(); }

/* بعد كتابة رمز الدخول: شاشة الافتتاح بترجع وبتضل تتحرّك طول ما البرنامج عم يجهز */
function splashReplay(){
  var el=$('splash'); if(!el) return;
  try{ if(document.activeElement) document.activeElement.blur(); }catch(e){}
  clearTimeout(SP._t1); clearTimeout(SP._t2);
  el.classList.remove('go','wait','rdy','out');
  el.style.display='';
  SP.el=el; SP.gone=false; SP.ready=false; SP.min=false; SP.go=1; SP.replay=1;
  void el.offsetWidth;
  el.classList.add('go');
  SP._t1=setTimeout(function(){ SP.min=true; splashTry(); }, 1250);
  SP._t2=setTimeout(function(){ if(!SP.ready && !SP.gone) el.classList.add('wait'); }, 1400);
}
/* الرمز غلط أو انقطع الاتصال: الشاشة بتختفي بسرعة وبترجع شاشة الرمز */
function splashAbort(){
  var el=$('splash'); SP.gone=true; SP.replay=0;
  clearTimeout(SP._t1); clearTimeout(SP._t2);
  if(!el || el.style.display==='none') return;
  el.classList.remove('wait'); el.classList.add('out');
  setTimeout(function(){ el.style.display='none'; el.classList.remove('go','wait','rdy','out'); }, 450);
}

/* الأرقام الكبيرة بالرئيسية بتعدّ من صفر لقيمتها — مرة وحدة بس عند فتح التطبيق */
var CU_DONE=0;
function countUp(){
  if(CU_DONE) return;
  if(!document.querySelector('#main .hero, #main .kpi')) return;   /* لسّا ما دخلنا البرنامج */
  CU_DONE=1;
  var els=document.querySelectorAll('#main .hero .val, #main .kpi .v');
  var list=[];
  for(var i=0;i<els.length && list.length<8;i++){
    var e=els[i]; if(e.children.length) continue;
    var tx=e.textContent, m=tx.match(/-?[\d,]*\.?\d+/);
    if(!m) continue;
    var raw=m[0], num=Number(raw.replace(/,/g,''));
    if(!isFinite(num) || Math.abs(num)<2) continue;
    var dec=(raw.split('.')[1]||'').length;
    list.push({ e:e, pre:tx.slice(0,m.index), post:tx.slice(m.index+raw.length), n:num, dec:dec, comma:raw.indexOf(',')>-1 });
  }
  if(!list.length) return;
  function fmt(v,o){ var s=v.toFixed(o.dec); if(o.comma){ var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=p.join('.'); } return o.pre+s+o.post; }
  var t0=null, D=900;
  function step(ts){
    if(t0==null) t0=ts;
    var k=Math.min(1,(ts-t0)/D), ez=1-Math.pow(1-k,3);
    for(var j=0;j<list.length;j++){ var o=list[j]; if(document.body.contains(o.e)) o.e.textContent=fmt(o.n*ez,o); }
    if(k<1) requestAnimationFrame(step);
  }
  for(var j=0;j<list.length;j++) list[j].e.textContent=fmt(0,list[j]);
  requestAnimationFrame(step);
}
function splashTry(){
  var el=SP.el;
  if(!el || SP.gone || !SP.min || !SP.ready) return;
  SP.gone=true;
  if(SP.tip){ try{ clearInterval(SP.tip); }catch(e){} }
  el.classList.add('go'); el.classList.remove('wait'); el.classList.add('rdy');   /* الغرز كلها بتلمع لحظة */
  setTimeout(countUp, 260);                 /* أرقام الرئيسية بتعدّ لفوق وهي الستارة عم ترتفع */
  setTimeout(function(){
    el.classList.add('out');                     /* وبعدين الستارة بترتفع */
    setTimeout(function(){ el.style.display='none'; el.classList.remove('go','wait','rdy','out'); }, 650);
  }, SP.slow?0:200);
}

/* ═════════════════ دخول ═════════════════ */
$('mail').addEventListener('keydown',function(e){ if(e.key==='Enter') $('pw').focus(); });
$('pw').addEventListener('keydown',function(e){ if(e.key==='Enter') doLogin(); });
/* يتذكّر الرمز بالجهاز — تكتبه مرة واحدة وبعدها يفتح تلقائياً */


var LOGTRY=0;
/* تُستبدل بها دوال الدخول القديمة (رمز الدخول) */
function savedPin(){ return ''; }
function keepPin(){}
function loginBox(on,msg,err){
  $('login').style.display=on?'flex':'none';
  ['mail','pw','lbtn'].forEach(function(i){ $(i).style.display=on?'block':'none'; });
  if(on&&!$('mail').value) $('mail').value=ZQ.email()||(function(){ try{ return localStorage.getItem('zoqMail')||''; }catch(e){ return ''; } })();
  $('lmsg').textContent=msg||''; $('pinErr').textContent=err||'';
}
function doLogin(auto){
  var quiet=(auto===true), mail=str($('mail').value).trim(), pw=$('pw').value;
  if(quiet&&!ZQ.has()){ splashReady(); loginBox(1,'سجّل الدخول ببريدك وكلمة المرور'); return; }
  if(!quiet&&(!mail||!pw)){ $('pinErr').textContent='اكتب البريد وكلمة المرور'; return; }
  $('pinErr').textContent='';
  if(!quiet) splashReplay(); else busy(true);
  (quiet?Promise.resolve():ZQ.login(mail,pw)).then(function(){
    google.script.run.withSuccessHandler(function(j){
      busy(false); LOGTRY=0; ST=JSON.parse(j); $('pw').value='';
      try{ localStorage.setItem('zoqMail',ZQ.email()); }catch(e){}
      applyTheme(ST.theme||'teal-l');
      applySkin(str(ST.skin)||'أساسي');
      loadMixDef(); CT.mix=mixFromDef();
      ST.yarnInv=ST.yarnInv||[];
      loginBox(0); $('app').style.display='block';
      buildNav(); render();
      revFetch();
      splashReady();
    }).withFailureHandler(function(e){ loginFail(e,quiet); }).getState('');
  },function(e){ loginFail(e,quiet); });
}
function loginFail(e,quiet){
  var m=(e&&e.message)?e.message:String(e);
  if(quiet&&m!=='BADPIN'&&LOGTRY<2){ LOGTRY++; setTimeout(function(){ doLogin(true); },1400*LOGTRY); return; }
  busy(false); if(SP.replay) splashAbort(); else splashReady();
  var net=/Failed to fetch|HTTP 50/.test(m), t;
  if(net) t='تعذّر الاتصال. تأكّد من الإنترنت وحاول مرة أخرى';
  else if(e&&e.code==='invalid_credentials') t='البريد أو كلمة المرور غير صحيحة';
  else if(m==='BADPIN'){ t=quiet?'':'هذا الحساب غير مضاف إلى الدفتر أو موقوف'; ZQ.logout(); }
  else t=m;
  loginBox(1,'سجّل الدخول ببريدك وكلمة المرور',t);
}
function savePw(){
  var a=$('cfgPw0').value, b=$('cfgPw1').value;
  if(b.length<10){ toast('كلمة المرور الجديدة: ١٠ أحرف على الأقل'); return; }
  if(b!==$('cfgPw2').value){ toast('كلمتا المرور غير متطابقتين'); return; }
  busy(true);
  ZQ.password(a,b).then(function(){ busy(false); render(); toast('تغيّرت كلمة المرور ✓'); },
    function(e){ busy(false); if(e&&e.code==='invalid_credentials') toast('كلمة المرور الحالية غير صحيحة'); else fail(e); });
}
function bkDown(id){
  busy(true);
  ZQ.backup(id).then(function(o){ busy(false); var d=new Date(o.when);
    dlBlob('zoq-'+ymd(d)+'.json','application/json',JSON.stringify(o)); toast('نُزّلت النسخة'); },
    function(e){ busy(false); fail(e); });
}

function logout(){
  if(isGhost() && GHOSTN){
    if(!window.confirm('حسابك في وضع التجربة — لم تُحفظ تعديلاتك في الدفتر.\n'
      + GHOSTN+' تعديل سيُفقد إذا خرجت.\n\nهل أنت متأكد أنك تريد الخروج؟')) return;
  }
  if(!isGhost() && (Q.length||SENDING)){ toast('انتظر حتى تنتهي عمليات الحفظ'); return; }
  ZQ.logout(); ST=null; $('app').style.display='none';
  loginBox(1,'سجّل الدخول ببريدك وكلمة المرور');
}
function reload(){
  if(Q.length||SENDING){ toast('انتظر حتى تنتهي عمليات الحفظ'); return; }
  if(RELOADING) return; RELOADING=1;
  /* أيقونة التحديث بتدور — والبيانات بتنجاب بسرعة بلا ما نستنّى إعادة بناء صفحات الشيت */
  var bt=document.querySelectorAll('[onclick="reload()"]'); for(var i=0;i<bt.length;i++) bt[i].classList.add('spin');
  setSyncTxt('جارٍ التحديث');
  function done(){ RELOADING=0; for(var i=0;i<bt.length;i++) bt[i].classList.remove('spin'); }
  google.script.run
    .withSuccessHandler(function(j){
      done(); ST=JSON.parse(j); render(); setSync(); toast('تم التحديث ✓');
      /* صفحات «الملخص» و«سجل الزباين» بالشيت بتنبني بالخلفية — ما بتوقّف التطبيق */
      google.script.run.withFailureHandler(function(){}).refreshSheetBg(PIN);
    })
    .withFailureHandler(function(e){ done(); setSync(); fail(e); })
    .freshState(PIN);
}
var RELOADING=0;
function setSyncTxt(t){ var el=$('sync'); if(!el) return; clearTimeout(el._t); el.className='on'; el.textContent=t; }

/* ═════════════════ الحفظ بالخلفية ═════════════════ */
var Q=[], SENDING=false;
var SYNCW=0;
function setSync(){
  var el=$('sync'); if(!el) return;
  clearTimeout(el._t);
  if(Q.length || SENDING){
    SYNCW=1; el.className='on';
    el.textContent='جارٍ الحفظ'+(Q.length>1?(' · '+Q.length):'');
  } else if(SYNCW){
    /* خلص الطابور: علامة ✓ لحظة وبتختفي */
    SYNCW=0; el.className='ok'; el.textContent='✓ تم الحفظ';
    sumSoon();
    el._t=setTimeout(function(){ if(el.className==='ok'){ el.className=''; el.textContent=''; } },1700);
  } else { el.className=''; el.textContent=''; }
}
/* بعد ما يخلص الحفظ: «الملخص» و«سجل الزباين» والأعمدة المحسوبة بالشيت تتحدّث بالخلفية.
   ننتظر ٤ ثواني بعد آخر حفظ حتى ما ننده عليها مع كل حركة إذا انحفظ كذا شي ورا بعض. */
var _SUMT=null;
function sumSoon(){
  try{ if(typeof isGhost==='function' && isGhost()) return; }catch(e){}
  clearTimeout(_SUMT);
  _SUMT=setTimeout(function(){
    if(Q.length||SENDING){ sumSoon(); return; }
    google.script.run.withFailureHandler(function(){}).refreshSheetBg(PIN);
  },4000);
}
function enqueue(k,a,r){ if(isGhost()) GHOSTN++; Q.push({key:k,act:a,rec:r}); setSync(); pump(); }
function pump(){
  if(SENDING||!Q.length) return;
  SENDING=true; var job=Q[0];
  google.script.run
    .withSuccessHandler(function(j){
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(job.act==='add'&&job.tmpId!=null){
        delete PENDID[String(job.tmpId)];
        if(res.id!=null && String(res.id)!==String(job.tmpId)){
          swapId(job.key,job.tmpId,res.id);
          undoPatchId(job.tmpId,res.id);
          relinkTmp(job.tmpId,res.id);       /* كل سجل مربوط فيه (دفعات، حركات، أقساط…) */
          patchIds(job.tmpId,res.id);
        }
      }
      job.tries=0;
      if(res.cat&&ST.cats.indexOf(res.cat)<0) ST.cats.push(res.cat);
      var undoIt = job.undoAfter ? ((res.id!=null)?res.id:job.tmpId) : null;
      Q.shift(); SENDING=false; setSync();
      if(undoIt!=null){
        localDel(job.key,undoIt);
        Q.push({key:job.key,act:'delete',
                rec:{id:(job.key==='sal'?(Number(undoIt)||undoIt):undoIt)}});
        setSync();
      }
      /* ما منعيد رسم الشاشة أبدًا بعد الحفظ — انرسمت خلاص وقت الإضافة،
         فما يصبح ولا وقفة ولا رجّة قدّام المستخدم */
      if(Q.length) pump();
    })
    .withFailureHandler(function(e){
      SENDING=false;
      var m=(e&&e.message)?String(e.message):String(e||'');
      logErr('حفظ '+job.key+'/'+job.act, e||{message:'فشل الإرسال'});
      if(m==='BADPIN'){ Q.length=0; PENDID={}; setSync(); fail(e); return; }
      /* انقطاع نت أو ضغط على السيرفر: الطابور بيضل متل ما هو ومنعيد المحاولة */
      var net = !m || /network|timed?\s*out|timeout|NetworkError|Failed to fetch|50[0-9]|Exceeded|too many|Lock|try again/i.test(m);
      job.tries=(job.tries||0)+1;
      if(net){
        var el=$('sync'); el.className='err';
        if(job.tries<6){
          el.textContent='لا يوجد اتصال — ستُعاد المحاولة ('+Q.length+')';
          setTimeout(pump, Math.min(30000, 2000*Math.pow(2,job.tries-1)));
        } else {
          el.textContent='ما حُفظ '+Q.length+' — اضغط لإعادة المحاولة';
          el.onclick=function(){ el.onclick=null; job.tries=0; setSync(); pump(); };
        }
        return;
      }
      /* السيرفر رفض هالعملية بالذات: منشيلها هي بس، والباقي بيكمّل */
      Q.shift();
      if(job.tmpId!=null) delete PENDID[String(job.tmpId)];
      fail(e); setSync();
      if(Q.length) pump(); else hardReload();
    })
    .mutate(PIN,job.key,job.act,JSON.stringify(job.rec),job.op=job.op||(Date.now().toString(36)+Math.random().toString(36).slice(2,10)));
}
/* إعادة رسم مؤجّلة: إذا المستخدم  يكتب بحقل أو في نافذة مفتوحة،
   منأجّل الرسم حتى لا ينتهي — هكذا ما تسكّر القوائم ولا يضيع الذي كتبه */
var PENDR=false;
function busyUI(){
  if($('mask').style.display==='flex') return true;
  var a=document.activeElement;
  if(!a) return false;
  var t=(a.tagName||'').toLowerCase();
  return (t==='input'||t==='textarea'||t==='select');
}
function softRender(){
  if(busyUI()){ PENDR=true; return; }
  PENDR=false; render();
}
document.addEventListener('focusout',function(){
  setTimeout(function(){ if(PENDR && !busyUI()) softRender(); },120);
});
/* يبدّل المعرّف المؤقت بالحقيقي جوّا الأزرار الموجودة بالشاشة،
   بدل لا نعيد رسم الصفحة كلها */
/* السطر الجديد بيلمع لحظة بلون خفيف — تأكيد بصري إنو أُضيف */
function flashRow(id){
  setTimeout(function(){
    var s=String(id), q=["#main [onclick*=\"'"+s+"'\"]", "#main [onclick*=\","+s+")\"]", "#main [data-open$=\":"+s+"\"]"];
    for(var i=0;i<q.length;i++){
      var el=null; try{ el=document.querySelector(q[i]); }catch(e){}
      if(el){ var row=el.closest('.swx')||el.closest('.r')||el; row.classList.remove('flashnew'); void row.offsetWidth; row.classList.add('flashnew'); return; }
    }
  },80);
}
function patchIds(oldId,newId){
  var o=String(oldId), n=String(newId); if(o===n) return;
  /* بس الرقم كامل بين فواصل أو أقواس — مشان 12 ما تتبدّل جوّا 120 */
  var re=new RegExp('([\'"(,\\s])'+o.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')+'(?=[\'"),\\s])','g');
  var els=document.querySelectorAll('#main [onclick]');
  for(var i=0;i<els.length;i++){
    var a=els[i].getAttribute('onclick');
    if(a && a.indexOf(o)>-1){ var b=a.replace(re,'$1'+n); if(b!==a) els[i].setAttribute('onclick', b); }
  }
}
function hardReload(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){ busy(false); ST=JSON.parse(j);
      if(!Q.length) PENDID={};
      $('sync').className=''; setSync(); render(); })
    .withFailureHandler(function(e){ busy(false); fail(e); }).getState(PIN);
}
/* ═════ التراجع عن آخر الحركات ═════
   كل حركة نسجّل عكسها. الرجوع ينفّذ العكس ومنشيله من المكدّس.
   المعرّفات المؤقتة منرقّعها عندما يُستعاد المعرّف الحقيقي من الجدول. */
var UNDO=[], UNDO_MAX=10;
function undoPush(u){
  UNDO.push(u);
  while(UNDO.length>UNDO_MAX) UNDO.shift();
  paintUndo();
}
function undoPatchId(o,n){
  UNDO.forEach(function(u){
    if(String(u.id)===String(o)) u.id=n;
    if(u.rec && String(u.rec.id)===String(o)) u.rec.id=n;
  });
}
function paintUndo(){
  var b=$('ubtn'); if(!b) return;
  b.style.display = UNDO.length ? 'grid' : 'none';
  b.setAttribute('aria-label','تراجع ('+UNDO.length+')');
  var c=$('ucnt'); if(c) c.textContent=UNDO.length;
}
/* قائمة التراجع — تختار من أين ترجع، أو تثبّت الكل */
function undoMenu(){
  if(!UNDO.length){ toast('لا يوجد ما يمكن التراجع عنه'); return; }
  var L=UNDO.slice().reverse();
  $('modal').innerHTML='<h3>التراجع عن حركة</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">آخر '+UNDO.length
    +   ' حركة · اضغط على إحداها للتراجع عنها وعمّا بعدها</div>'
    + '<div style="max-height:52vh;overflow:auto;border:1px solid var(--line);'
    +   'border-radius:11px">'
    + L.map(function(u,i){
        var n=UNDO.length-1-i;      /* الفهرس الحقيقي بالمكدّس */
        return '<button class="r" type="button" onclick="undoTo('+n+')">'
          + '<div class="chip" style="color:'
          +   (u.act==='add'?'var(--grn)':(u.act==='delete'?'var(--red)':'var(--amb)'))+'">'
          +   svg(u.act==='add'?'in':(u.act==='delete'?'out':'edit'))+'</div>'
          + '<div class="m"><div class="t">'+esc(u.lab)+'</div>'
          + '<div class="s">'+(i===0?'آخر حركة':('قبلها بـ'+i))+'</div></div>'
          + '<div class="x"><div class="s">رجوع</div></div></button>';
      }).join('')
    + '</div>'
    + '<button class="btn g" style="width:100%;margin-top:12px" onclick="undoCommit()">'
    +   '✓ ثبّت الكل وصفّر العدّاد</button>'
    + '<div class="fhint">التثبيت يُلغي إمكانية التراجع عن هذه الحركات — '
    +   'استخدمه عندما تتأكد من صحة عملك.</div>'
    + '<div class="mact"><button class="btn" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}
/* يرجع عن الحركة رقم n وكل الذي بعدها */
function undoTo(n){
  closeM();
  var cnt=UNDO.length-n;
  if(cnt>1 && !window.confirm('سنتراجع عن '+cnt+' حركة — من الأحدث إلى هنا. هل أنت متأكد؟')) return;
  UNDOALL=(cnt>1);
  undoStep(cnt);
}
function undoStep(cnt){
  if(cnt<=0){ UNDOALL=0; return; }
  undoLast(1);
  var self=this;
  setTimeout(function(){ undoStep(cnt-1); }, 60);
}
function undoCommit(){
  closeM();
  if(!UNDO.length) return;
  var n=UNDO.length;
  if(!window.confirm('تثبيت '+n+' حركة؟ لن تستطيع التراجع عنها بعدها.')) return;
  UNDO=[]; paintUndo();
  toast('ثُبّتت '+n+' حركة ✓');
}
var UNDOALL=0;

function undoLast(quiet){
  if(!UNDO.length){ toast('لا يوجد ما يمكن التراجع عنه'); return; }
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var u=UNDO[UNDO.length-1];
  /* ما زال ما حُفظ بالشيت؟ إذا ما زال بالطابور منشيله من الطابور ومنكتفي —
     لا داعي نبعت إضافة وبعدها حذف */
  var pend=-1;
  if(isTmp(u.id)) for(var qi=0;qi<Q.length;qi++)
    if(Q[qi].tmpId!=null && String(Q[qi].tmpId)===String(u.id)) pend=qi;
  if(isTmp(u.id) && pend<0){ toast('انتظر حتى يتم الحفظ'); return; }
  if(!quiet && !UNDOALL && !window.confirm('تتراجع عن: '+u.lab+' ؟')) return;
  UNDO.pop();
  /*  يُحفظ الآن؟ منشيله محلياً ومنعلّم عليه — أول ما يُستعاد معرّفه
     من الجدول منبعت الحذف. المستخدم لا يستنّى. */
  if(pend===0 && SENDING && u.act==='add'){
    Q[0].undoAfter=1; localDel(u.key,u.id);
    paintUndo(); render(); toast('تراجعنا عن: '+u.lab+' ✓'); return;
  }
  if(u.act==='add'){                       /* كان إضافة → نحذفه */
    localDel(u.key,u.id);
    if(pend>=0){ Q.splice(pend,1); setSync(); }
    else enqueue(u.key,'delete',{id:(u.key==='sal'?(Number(u.id)||u.id):u.id)});
  } else if(u.act==='update'){              /* كان تعديل → نستعيد القديم */
    localUpd(u.key,u.rec);
    enqueue(u.key,'update',u.rec);
  } else {                                  /* كان حذف → نرجّعه كما كان */
    ST[FORMS[u.key].list].push(u.rec);
    enqueue(u.key,'add',u.rec);
  }
  paintUndo(); render();
  if(!UNDOALL) toast('تراجعنا عن: '+u.lab+' ✓');
}
/* وصف قصير للحركة ليعرف عن ما  يُستعاد */
function undoLab(key,rec){
  var t=(FORMS[key]&&FORMS[key].title)?FORMS[key].title:key;
  var n=str(rec&&(rec.desc||rec.customer||rec.from||rec.name||rec.title||rec.shop||rec.item));
  return t+(n?(' · '+n):'');
}
function swapId(key,o,n){
  var L=ST[FORMS[key].list];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(o)){ L[i].id=n; break; }
  if(key==='sal') ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)===String(o)) p.saleId=n; });
}
/* أرقام مؤقتة: كل شي بيبلّش بـ ~ ، والبيعات الجديدة (رقمها عادي) لحد ما يرجع رقمها من الشيت */
var PENDID={};
function isTmp(id){ var s=String(id); return s.charAt(0)==='~' || PENDID[s]===1; }
/* الحقول اللي بتربط سجل بسجل تاني — لازم تتبدّل لما يرجع الرقم الحقيقي */
var LINKF=['saleId','invId','matId','oblId','ref'];
function relinkTmp(o,n){
  o=String(o);
  function fix(r){ if(!r) return; for(var i=0;i<LINKF.length;i++){ var f=LINKF[i];
    if(r[f]!=null && String(r[f])===o) r[f]=(typeof r[f]==='number')?Number(n):n; } }
  for(var k in ST){ var L=ST[k]; if(Object.prototype.toString.call(L)==='[object Array]') L.forEach(fix); }
  Q.forEach(function(jb){ fix(jb.rec); });
}
function localAdd(key,rec){
  if(key==='sal'){ var mx=0; ST.sales.forEach(function(s){ var n=Number(s.id); if(n>mx) mx=n; }); rec.id=mx+1; PENDID[String(rec.id)]=1; }
  else rec.id='~'+Date.now().toString(36)+Math.floor(Math.random()*1e4);
  ST[FORMS[key].list].push(rec); return rec.id;
}
function localUpd(key,rec){
  var L=ST[FORMS[key].list];
  /* دمج: الحقول اللي مو بالنموذج (متل الورشة والخصم بدفعة الامبلاج) بتضل متل ما هي */
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(rec.id)){ var o=L[i]; for(var k in rec) o[k]=rec[k]; return; }
}
function localDel(key,id){
  var L=ST[FORMS[key].list];
  for(var i=L.length-1;i>=0;i--) if(String(L[i].id)===String(id)) L.splice(i,1);
  if(key==='sal') ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)===String(id)) p.saleId=null; });
}
/* ═════════════════ حسابات ═════════════════ */
/* رقم من أي شكل — يمسك السجلات القديمة التي حُفظت كنص */
function numOf(v){
  if(v===null||v===undefined||v==='') return null;
  if(typeof v==='number') return isFinite(v)?v:null;
  var n=parseNum(str(v));
  return (n==null||!isFinite(n))?null:n;
}
function delivOf(s){ return (s.deliv==null||s.deliv==='')?Number(s.dozens||0):(Number(s.deliv)||0); }
/* ═════════════════ الدفعات على الحساب ═════════════════ */
/* الدفعة التي ما رُبطت ببيعة معيّنة منوزّعها نسبة وتناسب على بيعات
   نفس الزبون الذي ما زال عليها باقي — الأكبر باقي ياخد الأكبر.
   لا نكتب شيء بالشيت: الدفعة بتضل سطر واحد كما صارت بالواقع،
   والتوزيع يُحتسب وقت العرض. هكذا لو عدّلت الدفعة ينعاد التوزيع تلقائياً. */

var _ALC=null, _ALCv=-1, _RENDN=0;

function isOnAcct(p){
  return p && (p.saleId==null || String(p.saleId).trim()==='');
}

function allocMap(){
  if(_ALC && _ALCv===_RENDN) return _ALC;
  var byCust={};

  /* ١ · المدفوع المربوط مباشرة لكل بيعة */
  var direct={};
  (ST.payments||[]).forEach(function(p){
    if(isOnAcct(p)) return;
    var k=String(p.saleId);
    direct[k]=(direct[k]||0)+(Number(p.amount)||0);
  });

  /* ٢ · مجموع الدفعات على الحساب لكل زبون */
  (ST.payments||[]).forEach(function(p){
    if(!isOnAcct(p)) return;
    var c=str(p.customer).trim(); if(!c) return;
    if(!byCust[c]) byCust[c]={ pool:0, sales:[] };
    byCust[c].pool+=(Number(p.amount)||0);
  });

  /* ٣ · بيعات كل زبون الذي ما زال عليها باقي */
  (ST.sales||[]).forEach(function(sl){
    var c=str(sl.customer).trim();
    if(!byCust[c]) return;
    if(sl.price==null) return;
    var dv=r2(delivOf(sl)*Number(sl.price));
    var own=Number(direct[String(sl.id)]||0);
    var left=r2(dv-own);
    if(left>0.004) byCust[c].sales.push({ id:String(sl.id), left:left });
  });

  /* ٤ · التوزيع — نسبة وتناسب، وما يتجاوز باقي أي بيعة */
  var out={};
  for(var c in byCust){
    var g=byCust[c], pool=r2(g.pool), L=g.sales;
    if(pool<=0 || !L.length) continue;
    var tot=0; L.forEach(function(x){ tot+=x.left; });
    tot=r2(tot);

    if(pool>=tot){                         /* يغطّي كل شيء — كل بيعة تنسدّد */
      L.forEach(function(x){ out[x.id]=x.left; });
      continue;
    }
    var used=0;
    L.forEach(function(x,i){
      var v;
      if(i===L.length-1) v=r2(pool-used);   /* الأخيرة تاخد الباقي — لا يضيع قرش */
      else { v=r2(pool*(x.left/tot)); used=r2(used+v); }
      if(v>x.left) v=x.left;
      if(v<0) v=0;
      out[x.id]=v;
    });
  }
  _ALC=out; _ALCv=_RENDN;
  return out;
}

/* ما صار بدفعة على الحساب — لعرضها بالتفصيل */
function acctSplit(pay){
  var c=str(pay.customer).trim();
  var pool=0;
  (ST.payments||[]).forEach(function(p){
    if(isOnAcct(p) && str(p.customer).trim()===c) pool+=(Number(p.amount)||0); });
  pool=r2(pool);
  var amt=Number(pay.amount)||0;
  var share = pool>0 ? amt/pool : 0;
  var A=allocMap(), out=[];
  (ST.sales||[]).forEach(function(sl){
    if(str(sl.customer).trim()!==c) return;
    var v=A[String(sl.id)];
    if(v>0.004) out.push({ id:sl.id, lab:saleLabel(sl), v:r2(v*share) });
  });
  var given=0; out.forEach(function(x){ given+=x.v; });
  return { lines:out, given:r2(given), extra:r2(amt-given) };
}

/* ── كلفة تقديرية للبيعات التي ما انكتبت كلفة دزينتها ──────────────
   منجيبها من متوسّط كلفة يعاتك المسجّلة — أول شيء من نفس النوع،
   وإذا لا يوجد نوع مطابق نستعمل متوسّط كل يعاتك.
   إذا لا يوجد ولا بيعة مسجّل كلفتها نستعيد null، وساعتها البيعة
   تُستبعد من حساب الربح كلياً بدلاً من احتساب ربحها كاملاً. */
var _CR=null, _CRv=-1;
function costRates(){
  if(_CR && _CRv===_RENDN) return _CR;
  var byIt={}, aQ=0, aC=0;
  (ST.sales||[]).forEach(function(x){
    var c=numOf(x.cost); if(c==null) return;
    var q=delivOf(x); if(!(q>0)) q=Number(x.dozens)||0;
    if(!(q>0)) return;
    var it=str(x.item).trim();
    if(it){ if(!byIt[it]) byIt[it]={q:0,c:0}; byIt[it].q+=q; byIt[it].c+=q*c; }
    aQ+=q; aC+=q*c;
  });
  var it={}; for(var k in byIt) if(byIt[k].q>0) it[k]=byIt[k].c/byIt[k].q;
  _CR={ item:it, all:(aQ>0?(aC/aQ):null) }; _CRv=_RENDN;
  return _CR;
}
function costRate(item){
  var R=costRates(), it=str(item).trim();
  if(it && R.item[it]!=null) return R.item[it];
  return R.all;
}
function saleCalc(s){
  var doz=(s.dozens==null)?null:Number(s.dozens), dl=delivOf(s), got=0;
  ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)!==''&&String(p.saleId)===String(s.id))
      got+=(p.amount||0)+(Number(p.disc)||0); });
  got+=Number(allocMap()[String(s.id)]||0);
  /* الخصم ينزّل قيمة البيعة — والمسلّم ياخد حصته منه بالنسبة والتناسب */
  var dsc=Number(s.disc)||0;
  var shr=(doz&&doz>0)?(dl/doz):(dl>0?1:0);
  var agr=(doz==null||s.price==null)?null:r2(doz*s.price-dsc);
  var dv=(s.price==null)?null:r2(dl*s.price-dsc);   /* الخصم بينحسب كامل من أول يوم */
  var cst=numOf(s.cost);
  var dc=(cst==null)?null:r2(dl*cst);
  /* الكلفة المعتمدة بالحساب: المكتوبة إذا موجودة، وإلا تقديرية */
  var est=0, dcU=dc;
  if(dc==null){
    var rt=costRate(s.item);
    if(rt!=null){ dcU=r2(dl*rt); est=1; }
  }
  return { doz:doz, dl:dl, rem:(doz==null)?null:r2(doz-dl), agr:agr, dv:dv, dc:dc,
           disc:r2(dsc), discDl:r2(dsc*shr),
           dcU:dcU, est:est,
           prf:(dv==null||dc==null)?null:r2(dv-dc),
           /* الربح المعتمد بالمجاميع — يشمل التقديري، وبيصير null إذا لا يوجد أي أساس */
           prfU:(dv==null||dcU==null)?null:r2(dv-dcU),
           got:r2(got), lft:(dv==null)?null:r2(dv-got) };
}
function saleLabel(s){
  var b=[]; if(s.item) b.push(s.item); if(s.date) b.push(dmy(s.date));
  return b.length?b.join(' · '):('بيعة #'+s.id);
}
/* الشركاء ودفعاتهم — من عمود «الشريك» بصفحة رأس المال */
var NOPTR='غير محدّد';
function partners(){
  var m={}, order=[];
  ST.capital.forEach(function(x){
    var n=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
    if(!m[n]){ m[n]={n:n, tot:0, cnt:0, last:''}; order.push(m[n]); }
    m[n].tot=r2(m[n].tot+(x.amount||0));
    m[n].cnt++;
    if(x.date && x.date>m[n].last) m[n].last=x.date;
  });
  order.sort(function(a,b){ return b.tot-a.tot; });
  var all=0; order.forEach(function(p){ all+=p.tot; });
  order.forEach(function(p){ p.pct = all? (p.tot/all*100) : 0; });
  return order;
}
/* مجموع شراء الخيط بالفترة — بالدولار وبالليرة معًا */
function threadSpend(R){
  function isThread(c){
    var t=String(c||'');
    return t.indexOf('خيط')>-1 || t.indexOf('خيوط')>-1 || t.indexOf('سباندكس')>-1
      || t.indexOf('بوليستر')>-1 || t.indexOf('ليكرا')>-1;
  }
  var usdT=0, sypT=0, n=0;
  ST.expenses.forEach(function(x){
    if(!isThread(x.cat)) return;
    if(!inRx(x,R)) return;
    usdT+=(x.amount||0); n++;
  });
  /* مصاريف الليرة لا تحمل تصنيف — نشوف البيان */
  ST.syp.forEach(function(x){
    if(!isThread(x.desc)) return;
    if(!inRx(x,R)) return;
    if(x.rate) { sypT+=(x.amount||0)/x.rate; n++; }
  });
  return { usd:r2(usdT), syp:r2(sypT), tot:r2(usdT+sypT), n:n };
}
function ptrTotal(){ var t=0; ST.capital.forEach(function(x){ t+=(x.amount||0); }); return r2(t); }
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
  google.script.run
    .withSuccessHandler(function(){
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
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cus','rename',JSON.stringify({ from:vars, to:to }));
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
function ledger(R){
  return customers().map(function(n){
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
    return { name:n, pri:r2(pri), agrQ:r2(agrQ), dlvQ:r2(dlvQ), dlvV:r2(dlvV), paid:r2(pd),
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
  if(p==='m3')   return {from:ymd(new Date(y,m-2,1)),   to:ymd(n)};
  if(p==='m6')   return {from:ymd(new Date(y,m-5,1)),   to:ymd(n)};
  if(p==='y1')   return {from:ymd(new Date(y-1,m+1,1)), to:ymd(n)};
  return null;
}
function inR(d,R){ if(!R) return true; if(!d) return false; return d>=R.from&&d<=R.to; }

/* ═══ أساس التاريخ ═══
   «تاريخ العملية» = التاريخ الذي كتبه المستخدم بالسجل.
   «تاريخ الإضافة» = عندما حُفظ فعلياً بالشيت (بيجي من السيرفر).
   نستعملهم حتى تشوف مثلاً مصروف قديم أُضيف مبارح. */
var DBASE='op';
try{ var _db=localStorage.getItem('daftarDBase'); if(_db) DBASE=_db; }catch(e){}
function setDBase(v){
  DBASE=v;
  try{ localStorage.setItem('daftarDBase',v); }catch(e){}
  renderBody();
}
/* تاريخ السجل حسب الأساس المختار */
function recDate(x){
  if(DBASE==='add'){
    var a=addDay(x&&x.addedAt);
    return a || str(x&&x.date);                  /* السجلات القديمة بلا ختم */
  }
  return str(x&&x.date);
}
/* ختم الوقت بيجي yyyy-MM-dd HH:mm:ss — وإذا رجع بصيغة أخرى نحوّله */
function addDay(v){
  var a=str(v).trim(); if(!a) return '';
  if(/^\d{4}-\d{2}-\d{2}/.test(a)) return a.slice(0,10);
  var m=a.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);
  if(m) return m[3]+'-'+z2(m[2])+'-'+z2(m[1]);
  var d=new Date(a);
  return isNaN(d.getTime()) ? '' : ymd(d);
}
function inRx(x,R){ return inR(recDate(x),R); }
/* شريط الاختيار — يظهر بالصفحات التي فيها سجلات تواريخ */
function baseBar(){
  return '<div class="seg sm" style="margin-bottom:10px">'
   + '<button class="'+(DBASE==='op'?'on':'')+'" onclick="setDBase(\'op\')">'
   +   'حسب تاريخ العملية</button>'
   + '<button class="'+(DBASE==='add'?'on':'')+'" onclick="setDBase(\'add\')">'
   +   'حسب تاريخ الإضافة</button>'
   + '</div>';
}
function flows(R){
  var f={cap:0,exp:0,syp:0,pay:0,dlvV:0,dlvC:0,agrV:0,byCat:{}};
  ST.capital.forEach(function(x){ if(inRx(x,R)) f.cap+=(x.amount||0); });
  ST.expenses.forEach(function(x){
    if(!inRx(x,R)) return;
    var a=x.amount||0; f.exp+=a;
    var c=x.cat||'بدون تصنيف'; f.byCat[c]=(f.byCat[c]||0)+a;
  });
  ST.syp.forEach(function(x){ if(inRx(x,R)&&x.rate) f.syp+=(x.amount||0)/x.rate; });
  f.payDisc=0;
  ST.payments.forEach(function(x){
    if(!inRx(x,R)) return;
    f.pay+=(x.amount||0);
    f.payDisc+=Number(x.disc)||0;
  });
  f.payDisc=r2(f.payDisc);
  f.noCostN=0; f.noCostV=0; f.estN=0; f.estV=0;
  ST.sales.forEach(function(x){
    if(!inRx(x,R)) return;
    var c=saleCalc(x);
    if(c.dv!=null){
      f.dlvV+=c.dv;
      /* الكلفة المعتمدة — المسجّلة أو التقديرية. الذي ما لها أساس منشيلها
         من قيمة المسلّم أيضاً حتى لا يطلع ربحها كامل غلط. */
      if(c.dcU!=null){ f.dlvC+=c.dcU; if(c.est){ f.estN++; f.estV+=c.dv; } }
      else { f.noCostN++; f.noCostV+=c.dv; f.dlvV-=c.dv; }
    }
    if(c.agr!=null) f.agrV+=c.agr;
  });
  f.noCostV=r2(f.noCostV); f.estV=r2(f.estV); f.dlvV=r2(f.dlvV); f.dlvC=r2(f.dlvC);
  f.allExp=r2(f.exp+f.syp); f.income=r2(f.cap+f.pay);
  f.net=r2(f.income-f.allExp);
  /* قيمة المسلّم صار فيها خصم البيعة أصلاً — وخصومات الدفعات تنطرح أيضاً */
  f.profit=r2(f.dlvV-f.dlvC-f.payDisc);
  return f;
}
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
/* ═════════════════ التنقّل ═════════════════ */
function buildNav(){
  $('bnav').innerHTML = NAV.map(function(v){
    return '<button data-v="'+v[0]+'" onclick="NAVDIR=0;go(\''+v[0]+'\')">'
      + svg(v[0]) + '<span>'+esc(v[1])+'</span></button>';
  }).join('');
}
/* ═══ التنقّل ═══
   NAVH = تاريخ الصفحات التي مريت فيها، حتى زر الرجوع.
   الأقسام الفرعية (SEG) و«أين كنت» تنحفظ لكل صفحة، فلما ترجع
   ترجع لنفس المكان ليس من البداية. */
var NAVH=[], NAVBACK=0;
/* آخر سجل مفتوح بكل صفحة تفصيلية */
var LASTIN={};

function navRemember(){
  if(!VIEW) return;
  LASTIN.view=VIEW;
  if(VIEW==='merch1') LASTIN.merch1=MERCH;
  if(VIEW==='cust1')  LASTIN.cust1=CUST1;
  if(VIEW==='ptr1')   LASTIN.ptr1=PTR1;
  if(VIEW==='mat1')   LASTIN.mat1=MAT1;
  if(VIEW==='pk1')    LASTIN.pk1=PK1;
  if(VIEW==='sal1')   LASTIN.sal1=DET.sal;
  if(VIEW==='pay1')   LASTIN.pay1=DET.pay;
  if(VIEW==='cat1')   LASTIN.cat1=CAT1;
  if(VIEW==='yinv1')  LASTIN.yinv1=YINV;
  if(VIEW==='mcl')    LASTIN.mcl=MCL.m;
  if(VIEW==='mrep')   LASTIN.mrep=MREP;
}
function go(v,noPush){
  if(VIEW==='rev' && v!=='rev' && revAsk(v)) return;
  if(!canSee(v)){ toast('هذه الصفحة غير مسموحة لحسابك'); return; }
  if(!noPush && VIEW && VIEW!==v){
    navRemember();
    NAVH.push({ v:VIEW, seg:JSON.parse(JSON.stringify(SEG||{})),
                per:PERIOD, y:window.pageYOffset||0,
                id:navId(VIEW) });
    if(NAVH.length>25) NAVH.shift();
  }
  VIEW=v; QUERY=''; CATF=''; MCUR=-1; render(); window.scrollTo(0,0);
}
/* معرّف السجل المفتوح بالصفحة الحالية */
/* تسجّل الصفحة الحالية بتاريخ التنقّل قبل أن نفتح صفحة تفصيلية */
function navPush(){
  if(!VIEW) return;
  navRemember();
  NAVH.push({ v:VIEW, seg:JSON.parse(JSON.stringify(SEG||{})),
              per:PERIOD, y:window.pageYOffset||0, id:navId(VIEW) });
  if(NAVH.length>25) NAVH.shift();
}
function navId(v){
  return { merch1:MERCH, cust1:CUST1, ptr1:PTR1, mat1:MAT1, pk1:PK1,
           sal1:DET.sal, pay1:DET.pay, cat1:CAT1, yinv1:YINV,
           mcl:MCL.m, mrep:MREP,
           mtc:(MTC?JSON.stringify({ k:MTC.k, n:MTC.n, mid:MTC.mid||'' }):null) }[v];
}
/* يرجّع المعرّف لمكانه عندما نرجع لصفحة تفصيلية */
function navSet(v,id){
  if(id==null) return;
  if(v==='merch1') MERCH=id;
  else if(v==='cust1') CUST1=id;
  else if(v==='ptr1')  PTR1=id;
  else if(v==='mat1')  MAT1=id;
  else if(v==='pk1')   PK1=id;
  else if(v==='sal1')  DET.sal=id;
  else if(v==='pay1')  DET.pay=id;
  else if(v==='cat1')  CAT1=id;
  else if(v==='yinv1') YINV=id;
  else if(v==='mcl')   MCL.m=id;
  else if(v==='mrep')  MREP=id;
  else if(v==='mtc'){
    try{
      var mo=JSON.parse(id);
      if(!MTC || MTC.k!==mo.k || MTC.n!==mo.n)
        MTC={ k:mo.k, n:mo.n, mid:mo.mid||'', f:'all', q:'', from:'', to:'' };
    }catch(e){}
  }
}
function navBack(){
  NAVDIR=-1;
  if(VIEW==='rev' && revAsk('home')) return;
  if(!NAVH.length){ go('home',1); return; }
  var st=NAVH.pop();
  NAVBACK=1;
  if(st.seg) SEG=st.seg;
  if(st.per) PERIOD=st.per;
  navSet(st.v, st.id);
  VIEW=st.v; QUERY=''; CATF=''; MCUR=-1;
  render();
  var y=st.y||0;
  setTimeout(function(){ window.scrollTo(0,y); },30);
  NAVBACK=0;
  paintBack();
}
function paintBack(){
  var b=$('bbtn'); if(!b) return;
  b.style.display = NAVH.length ? 'grid' : 'none';
}
function setPeriod(p){ PERIOD=p; MCUR=-1; render(); }
function setSeg(scr,val){ SEG[scr]=val; QUERY=''; CATF=''; render(); }
function toggleSearch(){
  var b=$('sbtn'), s=document.querySelector('.search');
  if(!s){ toast('البحث غير متاح في هذه الصفحة'); return; }
  var on=s.classList.toggle('on');
  b.classList.toggle('on',on);
  if(on){ var i=s.querySelector('input'); if(i) i.focus(); }
  else { QUERY=''; CATF=''; render(); }
}
/* البحث يعيد رسم الصفحة — يجب نستعيد المؤشر لخانة الكتابة
   وإلا يطير بعد أول حرف والمستخدم لا يستطيع يكمّل */
var QFOCUS=0;
function onQuery(v){
  QUERY=v; QFOCUS=1;
  var el=document.activeElement, pos=(el&&el.selectionStart!=null)?el.selectionStart:null;
  renderBody();
  var inp=document.querySelector('main .search input');
  if(inp){ inp.focus();
    try{ if(pos!=null) inp.setSelectionRange(pos,pos); }catch(e){} }
  QFOCUS=0;
}
function onCat(v){ CATF=v; renderBody(); }
/* المدة اليدوية — كل تغيير يُحفظ وبيعيد الرسم */
function setCust(k,v){
  CUST[k]=str(v);
  try{ localStorage.setItem(k==='from'?'daftarCustFrom':'daftarCustTo', CUST[k]); }catch(e){}
  if(CUST.from && CUST.to && CUST.from>CUST.to){
    var t=CUST.from; CUST.from=CUST.to; CUST.to=t;
    try{ localStorage.setItem('daftarCustFrom',CUST.from);
         localStorage.setItem('daftarCustTo',CUST.to); }catch(e){}
    toast('بدّلت التاريخين — كانت البداية بعد النهاية');
  }
  renderBody();
}
function render(){
  var ns=$('bnav').getElementsByTagName('button');
  var top = (VIEW==='cust1') ? 'cust' : (VIEW==='inv'||VIEW==='sal1') ? 'sal'
          : (VIEW==='pay1') ? 'cust' : (VIEW==='cat1') ? 'exp'
          : ['cap','cfg','sum','obl','notes','tgin','merch','merch1','ptr','ptr1','wh','mat1','prod','pack','pk1','rcpt','quick','yinv1','ai','prof','more1','bk','mcl','expk','zak','usr','fx','stm','mov','aud','mrep','excat','dbt','mtc','cash','sug','xtbl']
              .indexOf(VIEW)>-1 ? 'more'
          : (['cfgWeek','cfgYarn','cfgWt','ord'].indexOf(VIEW)>-1 ? 'cost' : VIEW);
  for(var i=0;i<ns.length;i++) ns[i].className=(ns[i].getAttribute('data-v')===top?'on':'');
  $('fab').style.display = (!canAdd()) ? 'none' :
    (['cfg','more','more1','expk','mcl','zak','usr','sal1','pay1','stm','bk','cost','ord','cfgWeek','cfgYarn','cfgWt','ptr','ptr1','cust1','inv','rcpt','quick','cat1','yinv1','ai','prof','aud','mrep','excat','mtc','cash','sug','xtbl']
      .indexOf(VIEW)>-1)?'none':'grid';
  $('sbtn').classList.remove('on');
  paintBack();
  renderBody();
  try{ $('xbtn').style.display = xpCan() ? 'grid' : 'none'; }catch(eX){}
  /* العنوان ينكتب بعد الجسم — لأن بعض الشاشات ترجع لغيرها
     إذا السجل غير موجود، وهيك العنوان بيضل مطابق لللي ظاهر */
  $('ttl').textContent = TITLES[VIEW]||'دفتر المعمل';
}
/* ═══ حماية الكتابة ═══
   إذا انعادت رسم الصفحة وأنت  تكتب بخانة، المؤشّر يضيع وبتنقطع
   عليك الكتابة. فمنحفظ أين كنت قبل الرسم ومنرجّعك بعده. */
function keepFocus(fn){
  var el=document.activeElement, id='', pos=null, scr=0;
  try{
    if(el && el.id && (el.tagName==='INPUT'||el.tagName==='TEXTAREA')){
      id=el.id;
      if(el.selectionStart!=null) pos=el.selectionStart;
    }
    scr=window.pageYOffset||0;
  }catch(e){}
  fn();
  if(!id) return;
  try{
    var n=$(id);
    if(n && n!==document.activeElement){
      n.focus({preventScroll:true});
      if(pos!=null && n.setSelectionRange) n.setSelectionRange(pos,pos);
      window.scrollTo(0,scr);
    }
  }catch(e){}
}
function renderBody(){
  try { keepFocus(renderBody_); try{ swDecorate(); iosAnim(); }catch(e2){} }
  catch(err){
    /* بدل لا تتجمّد الشاشة بصمت، نعرض الخطأ ليقدر يتصوّر ويبعتو */
    var m=$('main');
    m.innerHTML='<div class="card pad" style="border-color:var(--red)">'
      + '<div style="font-weight:700;color:var(--red);margin-bottom:8px">حدث خطأ في عرض الصفحة</div>'
      + '<div style="font-size:12.5px;color:var(--mut);margin-bottom:10px">'
      + 'صوّر هذه الرسالة وأرسلها. التطبيق يعمل، لكن هذه الصفحة لم تُعرض.</div>'
      + '<div dir="ltr" style="font-size:11.5px;font-family:monospace;background:var(--card2);'
      + 'padding:10px;border-radius:9px;white-space:pre-wrap;word-break:break-word">'
      + esc('VIEW=' + VIEW + '  BUILD=' + BUILD + '\n'
            + ((err && err.message) ? err.message : String(err)) + '\n'
            + ((err && err.stack) ? String(err.stack).split('\n').slice(0,4).join('\n') : ''))
      + '</div>'
      + '<button class="btn g" style="margin-top:12px" onclick="go(\'home\')">رجوع للرئيسية</button>'
      + '</div>';
  }
}
function renderBody_(){
  _RENDN++;
  var m=$('main'), h='';
  if(VIEW==='quick')     h=scrQuick();
  else if(VIEW==='cat1') h=scrCat1();
  else if(VIEW==='yinv1') h=scrYinv1();
  else if(VIEW==='ai')    h=scrAi();
  else if(VIEW==='prof')  h=scrProf();
  else if(VIEW==='home') h=scrHome();
  else if(VIEW==='exp')  h=scrExp();
  else if(VIEW==='sal')  h=scrSal();
  else if(VIEW==='cust') h=scrCust();
  else if(VIEW==='more') h=scrMore();
  else if(VIEW==='more1')h=scrMore1();
  else if(VIEW==='expk') h=scrExpk();
  else if(VIEW==='mcl')  h=scrMcl();
  else if(VIEW==='zak')  h=scrZak();
  else if(VIEW==='usr')  h=scrUsr();
  else if(VIEW==='sal1') h=scrSal1();
  else if(VIEW==='pay1') h=scrPay1();
  else if(VIEW==='stm')  h=scrStm();
  else if(VIEW==='fx')   h=scrFx();
  else if(VIEW==='cap')  h=scrOne('cap');
  else if(VIEW==='sum')  h=scrSum();
  else if(VIEW==='cfg')  h=scrCfg();
  else if(VIEW==='bk')   h=scrBk();
  else if(VIEW==='obl')  h=scrObl();
  else if(VIEW==='notes')h=scrNotes();
  else if(VIEW==='tgin') h=scrTg();
  else if(VIEW==='merch')h=scrMerch();
  else if(VIEW==='merch1')h=scrMerch1();
  else if(VIEW==='mtc')  h=scrMtc();
  else if(VIEW==='cash') h=scrCash();
  else if(VIEW==='cost') h=scrCost();
  else if(VIEW==='ord')     h=scrOrder();
  else if(VIEW==='dbt')     h=scrDebt();
  else if(VIEW==='look')    h=scrLook();
  else if(VIEW==='capk')    h=scrCapk();
  else if(VIEW==='ph1')     h=scrPh1();
  else if(VIEW==='ast')     h=scrAssets();
  else if(VIEW==='spl')     h=scrSplit();
  else if(VIEW==='cfgWeek') h=scrCfgG('week');
  else if(VIEW==='cfgYarn') h=scrCfgG('yarn');
  else if(VIEW==='cfgWt')   h=scrCfgG('wt');
  else if(VIEW==='ptr')  h=scrPtr();
  else if(VIEW==='ptr1') h=scrPtr1();
  else if(VIEW==='cust1') h=scrCust1();
  else if(VIEW==='inv')   h=scrInv();
  else if(VIEW==='wh')    h=scrWh();
  else if(VIEW==='mat1')  h=scrMat1();
  else if(VIEW==='prod')  h=scrProd();
  else if(VIEW==='pack')  h=scrPack();
  else if(VIEW==='pk1')   h=scrPk1();
  else if(VIEW==='rcpt')  h=scrRcpt();
  else if(VIEW==='mov')   h=scrMov();
  else if(VIEW==='aud')   h=scrAud();
  else if(VIEW==='rev')   h=scrRev();
  else if(VIEW==='und')   h=scrRev();
  else if(VIEW==='mrep')  h=scrMrep();
  else if(VIEW==='excat') h=scrExcat();
  else if(VIEW==='sug')   h=scrSug();
  else if(VIEW==='xtbl')  h=scrXtbl();
  m.innerHTML=h;
  var s=m.querySelector('.search');
  if(s && (QUERY||CATF)){ s.classList.add('on'); $('sbtn').classList.add('on'); }
  var inp=m.querySelector('.search input');
  if(inp && QUERY){ inp.value=QUERY; }
}
/* ═════════════════ قطع مشتركة ═════════════════ */
/* اسم الفترة المختارة */
function periodLab(){
  for(var i=0;i<PERIODS.length;i++) if(PERIODS[i][0]===PERIOD) return PERIODS[i][1];
  return 'الفترة';
}
function periodBar(note){
  var R=periodRange(PERIOD);
  var sel='<select onchange="setPeriod(this.value)" aria-label="الفترة">'+PERIODS.map(function(p){
    return '<option value="'+p[0]+'"'+(p[0]===PERIOD?' selected':'')+'>'+esc(p[1])+'</option>';
  }).join('')+'</select>';
  var txt=R?('من '+dmy(R.from)+' لـ '+dmy(R.to)):'كل السجلات من أول يوم';
  var h='<div class="pbar"><i class="pi">'+svg('cal',1.9)+'</i>'+sel+'</div>';
  if(PERIOD==='cust'){
    h+='<div class="cust2">'
     + '<label>من<input type="date" value="'+esc(CUST.from)+'"'
     +   ' onchange="setCust(\'from\',this.value)"></label>'
     + '<label>لـ<input type="date" value="'+esc(CUST.to)+'"'
     +   ' onchange="setCust(\'to\',this.value)"></label>'
     + '</div>';
    if(!CUST.from && !CUST.to)
      return h+'<div class="prange">حدّد التاريخين لعرض النتائج</div>';
  }
  return h+'<div class="prange">'+esc(txt)
    +(note?' · '+esc(note):'')+'</div>';
}
function kpi(l,v,cls,hint,ic){
  return '<div class="kpi '+(cls||'')+'">'
    +'<div class="l">'+(ic?('<i class="ki">'+svg(ic,2)+'</i>'):'')+esc(l)+'</div>'
    +'<div class="v">'+v+'</div>'
    +(hint?'<div class="h">'+esc(hint)+'</div>':'')+'</div>';
}
function sec(t,sub,link,fn,ic){
  return '<div class="sec">'+(ic?('<i class="si">'+svg(ic,2)+'</i>'):'')
    +'<h2>'+esc(t)+'</h2>'+(sub?'<span>'+esc(sub)+'</span>':'')
    +(link?'<a onclick="'+fn+'">'+esc(link)+'</a>':'')+'</div>';
}
/* ═══ سعر الدولار ═══
   يتحدّد من هنا، وبينحفظ بالإعدادات، وبينقترح تلقائياً بكل مصروف سوري.
   وإذا في تصريف عملة أحدث، سعره هو الافتراضي لأنه الأقرب للواقع. */
function fxLastRate(){
  var best=null;
  (ST.fx||[]).forEach(function(x){
    var r=Number(x.rate)||0; if(!r) return;
    if(!best || str(x.date)>str(best.date)) best={ date:str(x.date), rate:r };
  });
  return best;
}
function sypDefRate(){
  var f=fxLastRate();
  return f ? f.rate : (Number(ST.rate)||13100);
}
function rateBar(){
  var f=fxLastRate(), cur=Number(ST.rate)||13100;
  return '<div class="ratebar">'
   + '<i>'+svg('scale',2)+'</i>'
   + '<div class="rb-m"><div class="rb-t">سعر الدولار</div>'
   +   '<div class="rb-s">'+(f?('آخر تصريف '+qty(f.rate)+' بـ'+dmy(f.date))
        :'لا يوجد تصريف مسجّل')+'</div></div>'
   + '<input type="text" inputmode="decimal" id="rateIn" value="'+esc(cur)+'" '
   +   'onchange="setRate(this.value)">'
   + '</div>';
}
function setRate(v){
  var n=parseNum(v);
  if(n==null||n<1000||n>1000000){ toast('سعر غير منطقي'); render(); return; }
  ST.rate=n;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); toast('حُفظ سعر الدولار ✓'); render(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting', JSON.stringify({ key:'سعر الدولار', value:n }));
}
function searchBar(ph,withCat){
  var cats=withCat?('<select onchange="onCat(this.value)"><option value="">كل التصنيفات</option>'
    +ST.cats.map(function(c){ return '<option value="'+esc(c)+'"'+(c===CATF?' selected':'')+'>'
      +esc(c)+'</option>'; }).join('')+'</select>'):'';
  return '<div class="search"><input type="search" placeholder="'+esc(ph)+'" value="'+esc(QUERY)
    +'" oninput="onQuery(this.value)">'+cats+'</div>';
}
function match(rec,fields){
  if(!QUERY) return true;
  var q=QUERY.trim().toLowerCase();
  if(!q) return true;
  for(var i=0;i<fields.length;i++){
    var v=rec[fields[i]];
    if(v!=null && str(v).toLowerCase().indexOf(q)>-1) return true;
  }
  return false;
}
/* ═════════════════ المخططات ═════════════════ */
function chartMonthly(){
  var D=monthly();
  if(D.length<2) return '';
  var W=360, H=170, PB=26, PT=10, PL=34, PR=6;
  var plotW=W-PL-PR, plotH=H-PT-PB;
  var mx=0; D.forEach(function(d){ mx=Math.max(mx,d.inc,d.out); });
  if(mx<=0) mx=1;
  var step=Math.ceil(mx/3), top=step*3;
  var gw=plotW/D.length, bw=Math.min(15,(gw-10)/2), gap=2;
  var g='';
  for(var i=0;i<=3;i++){
    var y=PT+plotH-(plotH*i/3);
    g+='<line x1="'+PL+'" y1="'+y.toFixed(1)+'" x2="'+(W-PR)+'" y2="'+y.toFixed(1)
      +'" stroke="var(--grid)" stroke-width="1"/>'
      +'<text x="'+(PL-6)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end" font-size="9"'
      +' fill="var(--mut)" direction="ltr">'+kmoney(step*i)+'</text>';
  }
  var bars='', labs='';
  D.forEach(function(d,i){
    var cx=PL+gw*i+gw/2;
    var hi=plotH*(d.inc/top), ho=plotH*(d.out/top);
    var x1=cx-bw-gap/2, x2=cx+gap/2;
    if(hi>0) bars+='<rect x="'+x1.toFixed(1)+'" y="'+(PT+plotH-hi).toFixed(1)+'" width="'+bw
      +'" height="'+Math.max(hi,1.5).toFixed(1)+'" rx="3" fill="var(--s1)"/>';
    if(ho>0) bars+='<rect x="'+x2.toFixed(1)+'" y="'+(PT+plotH-ho).toFixed(1)+'" width="'+bw
      +'" height="'+Math.max(ho,1.5).toFixed(1)+'" rx="3" fill="var(--s2)"/>';
    bars+='<rect class="hit" x="'+(PL+gw*i).toFixed(1)+'" y="'+PT+'" width="'+gw.toFixed(1)
      +'" height="'+plotH+'" fill="transparent" onclick="mPick('+i+')" '
      +'onmouseenter="mPick('+i+')"/>';
    labs+='<text x="'+cx.toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle" font-size="9.5"'
      +' fill="var(--mut)" direction="ltr">'+esc(d.lab)+'</text>';
  });
  var cur = (MCUR>=0&&MCUR<D.length)?D[MCUR]:D[D.length-1];
  return '<div class="chart">'
    + '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="الوارد والمصاريف بالشهور">'
    + g + bars + labs
    + '<line x1="'+PL+'" y1="'+(PT+plotH)+'" x2="'+(W-PR)+'" y2="'+(PT+plotH)
    + '" stroke="var(--line)" stroke-width="1.4"/></svg>'
    + '<div class="legend"><span><i style="background:var(--s1)"></i>الوارد</span>'
    + '<span><i style="background:var(--s2)"></i>المصاريف</span></div>'
    + '<div class="readout">'+esc(cur.lab)+' — وارد <b>'+usdi(cur.inc)
    + '</b> · مصاريف <b>'+usdi(cur.out)+'</b></div></div>';
}
function mPick(i){ MCUR=i; renderBody(); }
function chartCats(R){
  var f=flows(R), all=[];
  for(var c in f.byCat) if(f.byCat[c]>0) all.push([c,r2(f.byCat[c])]);
  all.sort(function(a,b){ return b[1]-a[1]; });
  if(!all.length) return '<div class="empty">لا توجد مصاريف بالدولار في هذه الفترة</div>';
  var top=all.slice(0,7), restV=0;
  all.slice(7).forEach(function(x){ restV+=x[1]; });
  if(restV>0) top.push(['أخرى ('+(all.length-7)+')', r2(restV)]);
  var mx=top[0][1]||1, tot=f.exp||1;
  return '<div class="pad">'+top.map(function(c){
    return '<div style="display:flex;align-items:center;gap:9px;margin-bottom:11px">'
      + '<i class="ci">'+svg(catIcon(c[0]),2)+'</i>'
      + '<div style="flex:0 0 30%;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;'
      + 'white-space:nowrap">'+esc(c[0])+'</div>'
      + '<div class="bar" style="flex:1"><i style="width:'+(c[1]/mx*100).toFixed(1)+'%"></i></div>'
      + '<div class="n" style="flex:0 0 auto;font-size:12.5px;font-weight:700">'+money(c[1])+'</div>'
      + '<div class="n" style="flex:0 0 38px;font-size:11px;color:var(--mut)">'
      + (c[1]/tot*100).toFixed(0)+'%</div></div>';
  }).join('')+'</div>';
}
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
  google.script.run
    .withSuccessHandler(function(){})
    .withFailureHandler(function(){ toast('الاختيار طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'بطاقات الرئيسية',value:val}));
}
function openHomeEdit(){
  $('modal').innerHTML='<h3>تعديل الرئيسية</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">ماذا تريد أن تضبط؟</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + '<button onclick="closeM();openHomePick()">'+svg('chart')
    +   '<span>الأرقام والبطاقات</span></button>'
    + '<button onclick="closeM();openHomeLinks()">'+svg('bolt')
    +   '<span>اختصارات الصفحات</span></button>'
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
/* ═════ اختصارات الرئيسية ═════ */
/* نوعين: صفحات (تفتح شاشة) وعمليات (تفتح فورم إضافة مباشرة).
   المفتاح يبلّش بـ ‎a:‎ إذا كان عملية، حتى لا يختلط مع مفاتيح الصفحات. */
var ACTB = [
  ['a:quick', 'اكتب سطر',         'bolt',   "go('quick')"],
  ['a:sal',   'بيعة جديدة',        'sal',    "openM('sal')"],
  ['a:pay',   'دفعة من زبون',      'cash',   "openM('pay')"],
  ['a:exp',   'مصروف بالدولار',    'wallet', "openM('exp')"],
  ['a:syp',   'مصروف بالسوري',     'syp',    "openM('syp')"],
  ['a:fx',    'تصريف عملة',        'scale',  "openM('fx')"],
  ['a:wtr',   'تعبئة شام كاش',      'scale',  "openM('wtr')"],
  ['a:yarn',  'فاتورة شراء خيط',   'thread', "openYinv()"],
  ['a:mpay',  'دفعة لمورّد',        'wallet', "openM('mpay')"],
  ['a:cap',   'دفعة رأس مال',      'cap',    "openM('cap')"],
  ['a:pri',   'ذمة خارجية',        'debt',   "openM('pri')"],
  ['a:opay',  'دفعة قسط',          'obl',    "openM('opay')"],
  ['a:dbtIn', 'استدانة من أحد',    'debt',   "openM('dbt',null,{dir:'استدنت'})"],
  ['a:dbtOut','تسديد دين خارجي',   'cash',   "openM('dbt',null,{dir:'سدّدت'})"],
  ['a:ord',   'حاسبة الطلبية',     'box',    "go('ord')"],
  ['a:obl',   'التزام جديد',       'obl',    "openM('obl')"],
  ['a:pkOut', 'تسليم للورشة',      'truck',  "openM('pack',null,{dir:'تسليم للورشة'})"],
  ['a:pkIn',  'استلام من الورشة',  'box',    "openM('pack',null,{dir:'استلام من الورشة'})"],
  ['a:prod',  'إنتاج',             'machine',"openProd()"],
  ['a:mat',   'مادة خام',          'box',    "openM('mat')"],
  ['a:mmov',  'حركة مستودع',       'cap',    "openM('mmov')"],
  ['a:cus',   'زبون جديد',         'cust',   "openM('cus')"],
  ['a:merch', 'مورّد جديد',        'merch',  "openM('merch')"],
  ['a:note',  'ملاحظة',            'note',   "openM('note')"],
  ['a:task',  'مهمة',              'task',   "openM('task')"],
  ['a:cost',  'احسب كلفة دزينة',   'cost',   "go('cost')"],
  ['a:exportc','تصدير CSV',        'csv',    "openExport()"],
  ['a:reload','تحديث البيانات',    'home',   "reload()"]
];
function actDef(k){ for(var i=0;i<ACTB.length;i++) if(ACTB[i][0]===k) return ACTB[i]; return null; }

/* أي اختصار — صفحة كان أو عملية */
function scDef(k){
  if(String(k).indexOf('a:')===0){
    var a=actDef(k); return a ? { k:k, lab:a[1], ic:a[2], fn:a[3], act:1 } : null;
  }
  var d=moreDef(k);
  return d ? { k:k, lab:d[1], ic:d[2], fn:"go('"+k+"')", act:0 } : null;
}
/* العمليات تحتاج صلاحية إضافة · الصفحات تحتاج إذن مشاهدة */
function scOk(k){
  var d=scDef(k); if(!d) return false;
  if(d.act) return (k==='a:sheet'||k==='a:reload'||k==='a:exportc') ? true : canAdd();
  return canSee(k);
}

function homeShortcuts(){
  var raw=str(ST && ST.homeLinks);
  if(raw==='') return [];
  var out=[], seen={};
  raw.split(',').forEach(function(k){
    k=k.trim();
    if(k && !seen[k] && scOk(k)){ seen[k]=1; out.push(k); }
  });
  return out;
}
function homeLinksSet(L){
  var val=L.join(',') || 'none';
  ST.homeLinks=(val==='none')?'':val;
  google.script.run
    .withSuccessHandler(function(){})
    .withFailureHandler(function(){ toast('الاختيار طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'اختصارات الرئيسية',value:val}));
}
function homeLinkTog(k){
  var raw=str(ST && ST.homeLinks);
  var L=raw?raw.split(',').map(function(x){ return x.trim(); }).filter(Boolean):[];
  var i=L.indexOf(k);
  if(i>=0) L.splice(i,1); else L.push(k);
  homeLinksSet(L);
  if(VIEW==='home') renderBody();
  if($('mask') && $('mask').style.display==='flex') openHomeLinks();
}
function openHomeLinks(){
  var on={}; homeShortcuts().forEach(function(k){ on[k]=1; });
  function grp(title, list){
    if(!list.length) return '';
    return '<div class="pkg">'+esc(title)+'</div><div class="picks two">'
      + list.map(function(d){
          return '<button class="pk'+(on[d.k]?' on':'')+'" onclick="homeLinkTog(\''+d.k+'\')">'
            + svg(d.ic)+'<span>'+esc(d.lab)+'</span></button>'; }).join('')
      + '</div>';
  }
  var pages=MORET.filter(function(x){ return canSee(x[0]); })
    .map(function(x){ return scDef(x[0]); }).filter(Boolean);
  var acts=ACTB.filter(function(x){ return scOk(x[0]); })
    .map(function(x){ return scDef(x[0]); }).filter(Boolean);

  $('modal').innerHTML='<h3>اختصارات الرئيسية</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'
    +   'اختر ما تستخدمه كثيراً — يظهر كبلاطة في أعلى الرئيسية. '
    +   'العمليات تفتح النموذج مباشرة دون المرور بالقوائم.</div>'
    + '<div style="max-height:56vh;overflow:auto;margin-bottom:12px">'
    +   grp('عمليات — تفتح مباشرة', acts)
    +   grp('صفحات', pages)
    + '</div>'
    + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}

function scrHome(){
  var R=periodRange(PERIOD), f=flows(R), b=balances(), on=homeOn();
  var h=periodBar('الاختيار ينطبق على كل الصفحات')+revBtn()+ccBtn()+tgBtn();

  /* الاختصارات */
  var SC=homeShortcuts();
  if(SC.length){
    h+=sec('اختصاراتي', SC.length+' اختصار','تعديل','openHomeLinks()','bolt')
     + '<div class="tiles xs">'+SC.map(function(k){
         var d=scDef(k); if(!d) return '';
         return tile(d.ic, d.lab, d.fn, '');
       }).join('')+'</div>';
  }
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
  /* تنبيه: بيعات بلا كلفة تضخّم الربح */
  if(f.noCostN && on.profit){
    h+='<button class="card pad" onclick="sumShow(\'nocost\')" style="display:block;width:100%;'
     + 'text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
     + '<div style="font-weight:750;font-size:14px;margin-bottom:3px">'
     +   f.noCostN+' بيعة بلا كلفة دزينة</div>'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
     +   'قيمتها '+usd(f.noCostV)+' — أزلتها من حساب الربح كلياً بدلاً من احتسابها '
     +   'ربحاً كاملاً خطأً. اضغط لعرضها وكتابة كلفتها</div></button>';
  }

  if(f.estN && on.profit){
    h+='<div class="card pad" style="border:1px solid var(--line);margin-bottom:12px">'
     + '<div style="font-weight:750;font-size:14px;margin-bottom:3px">'
     +   f.estN+' بيعة كلفتها تقديرية</div>'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
     +   'قيمتها '+usd(f.estV)+' — لم تُكتب كلفة دزينتها، فحسبتها بمتوسط '
     +   'كلفة مبيعاتك المسجّلة. الربح أعلاه تقديري بقدرها.</div></div>';
  }

  /* تنبيه: انتهى رصيد الليرة ومصاريفها  تنخصم من الدولار */
  if(b.sf && b.sf.nUnc && on.cash){
    h+='<button class="card pad" onclick="sumShow(\'nofx\')" style="display:block;width:100%;'
     + 'text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
     + '<div style="font-weight:750;font-size:14px;margin-bottom:3px">'
     +   'انتهى رصيد الليرة</div>'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
     +   b.sf.nUnc+' مصروف بالسوري ('+qty(r2(b.sf.uncSyp-(b.sf.oldSyp||0)))
     +   ' ل.س) خُصم من رصيد الدولار — '
     +   usd(r2(b.sf.fromUsd-(b.sf.oldUsd||0)))+'.'
     +   (b.sf.dry?(' بدأ من '+dmy(b.sf.dry)+'.'):'')
     +   ' اضغط لعرضها</div></button>';
  }

  var cards=[];
  if(on.income)  cards.push(kpiT('pay','الوارد من الزبائن',usd(f.pay),null,'cust',
    'بلا دفعات رأس المال'));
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
/* ═══════════ آخر التغييرات — الحساب الإداري ═══════════
   يقرا سجل الجدول: من عمل ما وإيمتى. الضغط على أي سطر يفتح العملية. */
var AUD = { p:'week', from:'', to:'', rows:null, load:0, err:'' };
var AUDP = [['day','اليوم'],['week','آخر أسبوع'],['month','آخر شهر'],['cust','مدة أحدّدها']];

function audRange(){
  var n=new Date(), y=n.getFullYear(), m=n.getMonth(), d=n.getDate();
  if(AUD.p==='day')   return { from:ymd(n), to:ymd(n) };
  if(AUD.p==='week')  return { from:ymd(new Date(y,m,d-6)), to:ymd(n) };
  if(AUD.p==='month') return { from:ymd(new Date(y,m-1,d)), to:ymd(n) };
  return { from:AUD.from||'', to:AUD.to||'' };
}
function audSet(p){ AUD.p=p; AUD.rows=null; AUD.err=''; renderBody(); if(p!=='cust') audLoad(); }
function audCust(k,v){
  AUD[k]=str(v);
  if(AUD.from && AUD.to && AUD.from>AUD.to){ var t=AUD.from; AUD.from=AUD.to; AUD.to=t; }
  AUD.rows=null; renderBody();
  if(AUD.from || AUD.to) audLoad();
}
function audLoad(){
  var R=audRange();
  AUD.load=1; AUD.err=''; renderBody();
  google.script.run
    .withSuccessHandler(function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      AUD.rows=o.rows||[]; AUD.load=2; renderBody();
    })
    .withFailureHandler(function(e){
      AUD.load=2; AUD.rows=[];
      var m=(e&&e.message)?e.message:String(e);
      AUD.err = (m.indexOf('NOPERM')===0) ? m.slice(7) : m;
      renderBody();
    })
    .logList(PIN, R.from, R.to, 400);
}
/* اسم الصفحة بالعربي */
function audTab(k){
  var M={ cap:'رأس المال', exp:'مصروف بالدولار', syp:'مصروف بالسوري', sal:'بيعة',
          pay:'دفعة زبون', pri:'ذمة خارجية', obl:'التزام', opay:'دفعة قسط',
          note:'ملاحظة', task:'مهمة', merch:'مورّد', cus:'زبون', cst:'كلفة محفوظة',
          mat:'مادة خام', mmov:'حركة مستودع', prod:'إنتاج', pack:'حركة امبلاج',
          yinv:'فاتورة خيط', usr:'حساب مستخدم', mcl:'إقفال شهر', zak:'زكاة',
          fx:'تصريف عملة' };
  return M[k]||k;
}
function audAct(a){
  return { add:'أضاف', update:'عدّل', delete:'حذف' }[a] || a;
}
function audIcon(a){ return a==='add'?'in':(a==='delete'?'out':'edit'); }
function audColor(a){ return a==='add'?'var(--grn)':(a==='delete'?'var(--red)':'var(--amb)'); }

/* ══════════════════════════════════════════════════════════════
   مراجعة آخر التغييرات — لحساب المحاسب (v01.40)
   ══════════════════════════════════════════════════════════════ */
var REV={ rev:0, n:0, at:'', rows:null, load:0, err:'', done:0, skip:0,
          f:{ u:'', k:'', a:'', fl:0 }, chk:'' };
var REVBIG=500;
/* المراجعة فقط على المدخلات والمخرجات المالية */
var REVKEYS=['cap','exp','syp','sal','pay','opay','mpay','fx','dbt','yinv','obl','pri','ptrx','spl','pack'];
function revKeep(r){ return REVKEYS.indexOf(str(r&&r.key))>=0; }
function revFetch(){
  try{
    google.script.run
      .withSuccessHandler(function(j){
        var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
        REV.rev=o.rev?1:0; REV.n=Number(o.n)||0; REV.at=str(o.at);
        if(VIEW==='home') render();
      })
      .withFailureHandler(function(){})
      .revInfo(PIN);
  }catch(e){}
}
function revBtn(){
  if(!REV.rev) return '';
  var on=REV.n>0;
  return '<button type="button" class="btn'+(on?'':' g')+'" onclick="revOpen()" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;'
    + (on?'background:#d6ebff;color:#0b4a7a;border:1px solid #9fcaf2;':'')+'">'
    + svg('sheet')+'<span>مراجعة آخر التغييرات</span>'
    + (on?('<span style="background:#0b6fc2;color:#fff;border-radius:20px;padding:1px 9px;font-size:12px">'
        + REV.n+'</span>'):'')
    + '</button>';
}

/* ══════════════════════════════════════════════════════════════
   مدخلات تيليغرام — بنود مقترحة وصلت من البوت بانتظار المراجعة
   ══════════════════════════════════════════════════════════════ */
var TGP=null;   /* المُدخَل الذي يراجعه المستخدم الآن */
function tgList(){ try{ return ST.tgIn||[]; }catch(e){ return []; } }
function tgWait(){ return tgList().filter(function(x){ return str(x.status)==='بانتظار المراجعة'; }); }
function tgName(k){
  return ({sal:'بيعة',pay:'دفعة من زبون',exp:'مصروف بالدولار',syp:'مصروف بالليرة',
    cap:'دفعة رأس مال',pri:'ذمة قديمة',pack:'حركة امبلاج',note:'ملاحظة',task:'مهمة'})[k]||k;
}
function tgRec(x){ var o={}; try{ o=JSON.parse(str(x&&x.rec)||'{}')||{}; }catch(e){ o={}; } return o; }
function tgFind(id){
  var A=tgList(), i;
  for(i=0;i<A.length;i++) if(String(A[i].id)===String(id)) return A[i];
  return null;
}
var TGLAB={date:'التاريخ',desc:'البيان',cat:'التصنيف',amount:'المبلغ',kind:'النوع',
  customer:'الزبون',item:'البيان',dozens:'الدزينات',deliv:'المسلّم',cost:'الكلفة',
  price:'السعر',method:'الطريقة',note:'ملاحظة',rate:'سعر الدولار',shop:'الورشة',
  dir:'الحركة',len:'الطول',title:'العنوان',body:'النص',prio:'الأولوية',
  due:'الاستحقاق',from:'المصدر',partner:'الشريك'};
function tgSum(r){
  var out=[], k;
  for(k in r){ if(r[k]===''||r[k]==null) continue; out.push((TGLAB[k]||k)+': '+r[k]); }
  return out.join(' · ');
}
function tgBtn(){
  /* الزر ثابت بالرئيسية — يخضرّ لما يوصل مُدخَل جديد ويرجع عادي بعد المراجعة */
  var n=tgWait().length, on=n>0;
  return '<button type="button" class="btn'+(on?'':' g')+'" onclick="go(\'tgin\')" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;'
    + (on?'background:#e3f2e9;color:#0f5132;border:1px solid #a9d6bb;':'')+'">'
    + svg('note')+'<span>مدخلات تيليغرام</span>'
    + (on?('<span style="background:#0f7a4d;color:#fff;border-radius:20px;padding:1px 9px;font-size:12px">'
        + n+'</span>'):'')
    + '</button>';
}
function tgRow(x){
  var r=tgRec(x), k=str(x.key);
  return '<div class="r" style="flex-direction:column;align-items:stretch;gap:7px">'
   + '<div style="display:flex;align-items:center;gap:9px">'
   +   '<div class="chip">'+svg('note')+'</div>'
   +   '<div class="m"><div class="t">'+esc(tgName(k))+'</div>'
   +     '<div class="s">'+esc(str(x.user))+' · '+esc(str(x.at))+'</div></div>'
   + '</div>'
   + '<div class="s" style="white-space:normal;line-height:1.65">🎧 '+esc(str(x.text))+'</div>'
   + '<div class="s" style="white-space:normal;line-height:1.65;color:var(--ink)">'
   +   esc(tgSum(r))+'</div>'
   + '<div style="display:flex;gap:8px">'
   +   '<button class="btn" type="button" onclick="tgApprove(\''+esc(x.id)+'\')">مراجعة واعتماد</button>'
   +   '<button class="btn g" type="button" onclick="tgDrop(\''+esc(x.id)+'\')">حذف</button>'
   + '</div></div>';
}
function tgOld(x, del){
  return '<div class="r" style="flex-direction:column;align-items:stretch;gap:6px">'
   + '<div style="display:flex;align-items:center;gap:9px">'
   +   '<div class="chip">'+svg('note')+'</div>'
   +   '<div class="m"><div class="t">'+esc(tgName(str(x.key)))+'</div>'
   +     '<div class="s">'+esc(str(x.text))+'</div></div>'
   +   '<div class="x"><div class="s">'+esc(str(x.status))+'</div></div>'
   + '</div>'
   + (del
      ? ('<div style="display:flex;gap:8px">'
         + '<button class="btn g" type="button" onclick="tgBack(\''+esc(x.id)+'\')">استرجاع للمراجعة</button>'
         + '<button class="btn g" type="button" style="color:var(--red)" '
         + 'onclick="tgKill(\''+esc(x.id)+'\')">حذف نهائي</button></div>')
      : '')
   + '</div>';
}
function scrTg(){
  var A=tgList().slice().reverse();
  var W=A.filter(function(x){ return str(x.status)==='بانتظار المراجعة'; });
  var Dn=A.filter(function(x){ return str(x.status)==='مُضاف للدفتر'; });
  var Dl=A.filter(function(x){ return str(x.status)==='محذوف'; });
  var h=backBar()
    + '<div class="grid">'+kpi('بانتظار المراجعة', W.length)
    + kpi('مُضافة', Dn.length, 'pos')
    + kpi('محذوفة', Dl.length)+'</div>';
  h+=sec('بانتظار المراجعة', W.length?(W.length+' مُدخَل'):null, null, null, 'note');
  h+= W.length
    ? ('<div class="card"><div class="rows">'+W.map(tgRow).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد مدخلات بانتظار المراجعة</div></div>';
  if(Dn.length){
    h+=sec('مُضافة للدفتر', Dn.length+' مُدخَل', null, null, 'note')
     + '<div class="card"><div class="rows">'
     + Dn.map(function(x){ return tgOld(x,0); }).join('')+'</div></div>';
  }
  if(Dl.length){
    h+=sec('سلّة المحذوفات', Dl.length+' مُدخَل', 'تفريغ السلّة', 'tgEmpty()', 'note')
     + '<div class="card"><div class="rows">'
     + Dl.map(function(x){ return tgOld(x,1); }).join('')+'</div></div>';
  }
  return h;
}
function tgApprove(id){
  var x=tgFind(id); if(!x){ toast('لم يُعثر على المُدخَل'); return; }
  var k=str(x.key);
  if(!FORMS[k]){ toast('نوع غير معروف: '+k); return; }
  TGP=id;
  openM(k, null, tgRec(x));
}
function tgSet(id, status){
  var x=tgFind(id); if(!x) return;
  x.status=status;
  try{ enqueue('tgin','update', JSON.parse(JSON.stringify(x))); }catch(e){}
  render();
}
function tgDone(){
  if(!TGP) return;
  var id=TGP; TGP=null;
  tgSet(id, 'مُضاف للدفتر');
}
function tgDrop(id){
  if(!window.confirm('نقل هذا المُدخَل إلى سلّة المحذوفات؟')) return;
  tgSet(id, 'محذوف');
}
function tgBack(id){ tgSet(id, 'بانتظار المراجعة'); toast('أُعيد للمراجعة ✓'); }
function tgEmpty(){
  var A=tgList(), D=A.filter(function(x){ return str(x.status)==='محذوف'; });
  if(!D.length){ toast('السلّة فارغة'); return; }
  if(!window.confirm('حذف '+D.length+' مُدخَل نهائياً؟ لا يمكن التراجع.')) return;
  D.forEach(function(x){
    var i;
    for(i=0;i<A.length;i++) if(String(A[i].id)===String(x.id)){ A.splice(i,1); break; }
    try{ enqueue('tgin','delete',{id:x.id}); }catch(e){}
  });
  render(); toast('فُرّغت السلّة ✓');
}
function tgKill(id){
  if(!window.confirm('حذف نهائي — لا يمكن التراجع. متابعة؟')) return;
  var A=tgList(), i;
  for(i=0;i<A.length;i++) if(String(A[i].id)===String(id)){ A.splice(i,1); break; }
  try{ enqueue('tgin','delete',{id:id}); }catch(e){}
  render(); toast('حُذف نهائياً ✓');
}

/* ══════════════════════════════════════════════════════════════
   مطابقة حساب زبون أو مورّد — بند ببند (v01.47)
   ─────────────────────────────────────────────────────────────
   كشف كامل مع رصيد تراكمي. كل بند منعلّمه «مطابق» أو «مختلف»
   (مع ملاحظة ومبلغه حسب كشف الطرف التاني). إذا تعدّل البند بعد
   ما طابقناه بيطلع «تغيّر بعد المطابقة». والإقفال بيوثّق الرصيد
   المتفق عليه لغاية تاريخ معيّن.
   كل شي محفوظ بخانة «مطابقة» بالإعدادات — بلا ما نلمس السجلات.
   ══════════════════════════════════════════════════════════════ */
var MTC=null, _MTCraw=null, _MTCdb=null, MTCBUSY=0, MTCAGAIN=0;
var MTCS={ pend:['بانتظار','var(--mut)'], ok:['مطابق','var(--grn)'],
           diff:['مختلف','var(--red)'], chg:['تغيّر بعد المطابقة','var(--amb)'] };
function mtcDb(){
  var raw=str(ST&&ST.mtc);
  if(_MTCdb && _MTCraw===raw) return _MTCdb;
  var o={}; try{ o=raw?(JSON.parse(raw)||{}):{}; }catch(e){ o={}; }
  _MTCraw=raw; _MTCdb=o; return o;
}
function mtcParty(k,n,make){
  var D=mtcDb(), pk=k+'|'+cnorm(n);
  if(!D[pk] && make) D[pk]={ m:{}, s:[], th:null };
  var p=D[pk]||{ m:{}, s:[], th:null };
  if(!p.m) p.m={}; if(!p.s) p.s=[];
  return p;
}
function mtcSave(){
  var txt=JSON.stringify(mtcDb());
  ST.mtc=txt; _MTCraw=txt;
  if(MTCBUSY){ MTCAGAIN=1; return; }
  MTCBUSY=1;
  google.script.run
    .withSuccessHandler(function(){ MTCBUSY=0; if(MTCAGAIN){ MTCAGAIN=0; mtcSave(); } })
    .withFailureHandler(function(e){ MTCBUSY=0; MTCAGAIN=0; fail(e); })
    .mtcSet(PIN, txt);
}
/* كل بنود الحساب مرتّبة بالتاريخ مع رصيد تراكمي */
function mtcRows(k,n){
  /* نفس الكشف الموحّد — من صفحة الزبون أو صفحة المورّد بيطلع نفس الحساب */
  var R=partyRows(n).map(function(x){
    var o={ key:x.key, id:x.id, d:x.d, t:x.t, s:x.s, dr:x.dr, cr:x.cr };
    o.amt=r2(o.dr||o.cr);
    return o;
  });
  var bal=0;
  R.forEach(function(r){ bal=r2(bal+(k==='cust'?(r.dr-r.cr):(r.cr-r.dr))); r.bal=bal; });
  return R;
}
function mtcSt(p,r){
  var x=p.m[r.key+':'+r.id];
  if(!x) return { s:'pend' };
  var chg=Math.abs((Number(x[1])||0)-r.amt)>0.005 || str(x[2])!==str(r.d);
  if(x[0]==='ok') return { s:(chg?'chg':'ok'), x:x };
  return { s:(chg?'chg':'diff'), x:x, v:(x[3]==null||x[3]===''?null:Number(x[3])), n:str(x[4]) };
}
function mtcBalLab(k,b){
  if(k==='cust') return b>=-0.005?'الباقي عليه':'له عندنا';
  return b>=-0.005?'الباقي له علينا':'عليه لنا';
}
function mtcOpen(k,n,mid){
  n=str(n).trim(); if(!n){ toast('لا يوجد اسم'); return; }
  navPush();
  MTC={ k:k, n:n, mid:mid||'', f:'all', q:'', from:'', to:'' };
  VIEW='mtc'; render(); window.scrollTo(0,0);
}
function mtcSetF(k,v){ if(!MTC) return; MTC[k]=str(v); render(); }
function mtcRowAt(i){ return (MTC&&MTC.view)?MTC.view[i]:null; }
function mtcOpts(st){
  var o=[];
  if(st.s!=='ok')   o.push(['ok','مطابق','#1f8a4c']);
  if(st.s!=='diff') o.push(['diff','مختلف','#b23b32']);
  if(st.s!=='pend') o.push(['clr','إلغاء العلامة','#5a6a6d']);
  if(canEdit())     o.push(['edt','تعديل','#0b6fc2']);
  return o;
}
function mtcAct(k,i){
  swShut();
  if(k==='ok'||k==='clr') return mtcMark(i,k);
  if(k==='diff') return mtcDiffAsk(i);
  if(k==='edt')  return mtcEdit(i);
  if(k==='open') return mtcOpenRec(i);
}
function mtcMark(i,s){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,1), id=r.key+':'+r.id;
  if(s==='ok') p.m[id]=['ok', r.amt, r.d];
  else delete p.m[id];
  mtcSave(); swReset(); render();
  toast(s==='ok'?'✓ مطابق':'أُزيلت العلامة');
}
function mtcDiffAsk(i){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,0), x=p.m[r.key+':'+r.id];
  var v=(x&&x[0]==='diff'&&x[3]!=null)?x[3]:'', nt=(x&&x[0]==='diff')?str(x[4]):'';
  var Q=['غير مسجّلة لديه','المبلغ مختلف','التاريخ مختلف','مكرّرة عندنا','الكمية مختلفة','مسجّلة على حساب غيره'];
  $('modal').innerHTML='<h3>بند مختلف</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:8px">'
    +   esc(r.t)+' · '+esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+usd(r.amt)+'<br>'+esc(r.s)+'</div>'
    + '<div class="fld"><label>المبلغ حسب كشفه $</label>'
    +   '<input id="mtcV" type="text" inputmode="decimal" value="'+esc(v)
    +   '" placeholder="فارغ = البند غير موجود لديه إطلاقاً"></div>'
    + '<div class="fld"><label>ما الخلاف؟</label>'
    +   '<input id="mtcN" type="text" value="'+esc(nt)+'" placeholder="اكتب السبب أو اختر من الأسفل">'
    +   '<div class="chps">'+Q.map(function(t){
          return '<button type="button" class="chp" data-v="'+esc(t)+'" '
            + 'onclick="$(\'mtcN\').value=this.getAttribute(\'data-v\')">'+esc(t)+'</button>'; }).join('')
    +   '</div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="mtcDiffSave('+i+')">تثبيت كمختلف</button></div>';
  $('mask').style.display='flex';
}
function mtcDiffSave(i){
  var r=mtcRowAt(i); if(!r) return;
  var vt=str(($('mtcV')||{}).value).trim(), nt=str(($('mtcN')||{}).value).trim();
  var v=null;
  if(vt){ v=parseNum(vt); if(v==null){ toast('المبلغ غير صحيح'); return; } }
  var p=mtcParty(MTC.k,MTC.n,1);
  p.m[r.key+':'+r.id]=['diff', r.amt, r.d, v, nt];
  closeM(); mtcSave(); swReset(); render(); toast('⚑ ثُبّت كمختلف');
}
/* أسطر الخصم والامبلاج بالكشف الموحّد بترجع لسجلها الأصلي */
function mtcRK(k){
  return ({ sald:'sal', payd:'pay', pke:'exp', pked:'exp', pks:'syp', pksd:'syp', yinvx:'yinv' })[k] || k;
}
function mtcOpenRec(i){
  var r=mtcRowAt(i); if(!r) return;
  closeM(); swShut();
  var k=mtcRK(r.key);
  if(k==='pri' || k==='mpay' || k==='dbt' || k==='pack'){ rowMenu(k,r.id); return; }
  if(k==='yinv'){ navPush(); openYinv1(r.id); return; }
  goRec(k,r.id);
}
function mtcEdit(i){
  var r=mtcRowAt(i); if(!r) return;
  closeM(); swShut();
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var k=mtcRK(r.key);
  if(k==='yinv'){ yiLoad(r.id); return; }
  openM(k,r.id);
}
function mtcRow(i){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,0), st=mtcSt(p,r), L=MTCS[st.s], O=mtcOpts(st);
  var isD=!!(st.x && st.x[0]==='diff');
  $('modal').innerHTML='<h3>'+esc(r.t)+'</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut)">'
    +   esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+esc(r.s)+'</div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:10px 0">'
    +   '<div class="l"><div class="k">المبلغ</div><div class="v">'+usd(r.amt)+'</div></div>'
    +   '<div class="l"><div class="k">الرصيد بعد هذا البند</div><div class="v">'+usd(r.bal)+'</div></div>'
    +   '<div class="l"><div class="k">الحالة</div><div class="v" style="color:'+L[1]+'">'+esc(L[0])+'</div></div>'
    +   (isD?('<div class="l"><div class="k">حسب كشفه</div><div class="v">'
          +(st.v==null?'غير موجود لديه':usd(st.v))+'</div></div>'):'')
    +   (st.s==='chg'?('<div class="l"><div class="k">وقت المطابقة كان</div><div class="v">'
          +usd(Number(st.x[1])||0)+' · '+esc(st.x[2]?dmy(st.x[2]):'بلا تاريخ')+'</div></div>'):'')
    + '</div>'
    + (st.n?('<div class="prange" style="margin:0 0 10px">⚑ '+esc(st.n)+'</div>'):'')
    + '<div style="display:flex;flex-direction:column;gap:8px">'
    +   O.map(function(a){
          return '<button class="btn" style="width:100%;background:'+a[2]+';color:#fff;border:0" '
            + 'onclick="closeM();mtcAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn g" onclick="mtcOpenRec('+i+')">فتح السجل</button></div>';
  $('mask').style.display='flex';
}
function mtcTh(){
  var t=str(($('mtcTh')||{}).value).trim(), v=null;
  if(t){ v=parseNum(t); if(v==null){ toast('الرصيد غير صحيح'); return; } }
  var p=mtcParty(MTC.k,MTC.n,1); p.th=v;
  mtcSave(); render(); toast(v==null?'أُزيل رصيده':'حُفظ رصيده ✓');
}
function mtcAdd(t){
  if(!MTC) return;
  var n=MTC.n;
  if(t==='yinv'){ YI=yiNew(); YI.merchant=n; openYinv(); return; }
  if(t==='mpay'){ openM('mpay',null,{ merchant:n }); return; }
  if(t==='pri'){  openM('pri',null,{ customer:n }); return; }
  if(t==='pay'){  openM('pay',null,{ customer:n }); return; }
  if(t==='sal'){  openM('sal',null,{ customer:n }); return; }
}
function mtcAllOk(){
  if(!MTC || !MTC.view) return;
  var L=MTC.view.filter(function(r){
    return r._st && (r._st.s==='pend' || (r._st.s==='chg' && r._st.x && r._st.x[0]==='ok')); });
  if(!L.length){ toast('لا توجد بنود بانتظار المطابقة في القائمة الظاهرة'); return; }
  if(!window.confirm('تثبيت «مطابق» على '+L.length+' بند ظاهر بالقائمة؟\n'
      + '(البنود المعلّمة «مختلف» لا تتغيّر)\n\nهل أنت متأكد؟')) return;
  var p=mtcParty(MTC.k,MTC.n,1);
  L.forEach(function(r){ p.m[r.key+':'+r.id]=['ok', r.amt, r.d]; });
  mtcSave(); swReset(); render(); toast('✓ تمّت مطابقة '+L.length+' بند');
}
function mtcPhone(){
  var n=MTC.n;
  if(MTC.k==='cust'){
    var cr=custRec(n), m=cr||merchByName(n);
    return str((cr&&(cr.whats||cr.phone))||(m&&(m.whats||m.phone)));
  }
  var mm=(MTC.mid?findRec('merch',MTC.mid):null)||merchByName(n);
  return str(mm&&(mm.whats||mm.phone));
}
function mtcShare(){
  if(!MTC) return;
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,0), R=mtcRows(k,n);
  var bal=R.length?R[R.length-1].bal:0;
  var D=R.filter(function(r){ var st=mtcSt(p,r); r._st=st; return !!(st.x && st.x[0]==='diff'); });
  var t='مطابقة الحساب — '+n+'\nبتاريخ '+dmy(today())+'\n'
    + mtcBalLab(k,bal)+' حسب دفترنا: '+usd(Math.abs(bal))+'\n';
  if(p.th!=null && p.th!=='') t+='الرصيد حسب كشفكم: '+usd(Number(p.th))+'\n';
  if(D.length){
    t+='\nبنود بحاجة توضيح:\n'+D.map(function(r){
      var st=r._st;
      return '- '+(r.d?dmy(r.d)+' · ':'')+r.t+' · '+usd(r.amt)
        + (st.v!=null?(' (عندكم '+usd(st.v)+')'):' (غير موجودة لديكم)')
        + (st.n?(' — '+st.n):'');
    }).join('\n')+'\n';
  } else t+='\nكل البنود متطابقة ✓\n';
  var ph=mtcPhone().replace(/\D/g,'');
  window.open((ph?waHref(ph):'https://wa.me/')+'?text='+encodeURIComponent(t),'_blank');
}
function mtcCloseAsk(){
  if(!MTC) return;
  var p=mtcParty(MTC.k,MTC.n,0);
  $('modal').innerHTML='<h3>إقفال المطابقة</h3>'
    + '<div class="fld"><label>مطابقة لغاية تاريخ</label>'
    +   '<input id="mtcUp" type="date" value="'+esc(MTC.to||today())+'"></div>'
    + '<div class="fld"><label>رصيده حسب كشفه $ (اختياري)</label>'
    +   '<input id="mtcTh2" type="text" inputmode="decimal" value="'+esc(p.th==null?'':p.th)+'"></div>'
    + '<div class="fld"><label>ملاحظة</label>'
    +   '<input id="mtcNt" type="text" placeholder="مثلاً: طابقنا على التلفون، أو بالمعمل"></div>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:6px 2px">'
    +   '<input type="checkbox" id="mtcAll" checked> ثبّت «مطابق» على البنود التي ما زالت بانتظار المطابقة حتى هذا التاريخ</label>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="mtcCloseDo()">إقفال</button></div>';
  $('mask').style.display='flex';
}
function mtcCloseDo(){
  var up=str(($('mtcUp')||{}).value)||today();
  var tht=str(($('mtcTh2')||{}).value).trim(), th=null;
  if(tht){ th=parseNum(tht); if(th==null){ toast('الرصيد غير صحيح'); return; } }
  var nt=str(($('mtcNt')||{}).value).trim(), all=!!(($('mtcAll')||{}).checked);
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,1), R=mtcRows(k,n);
  var In=R.filter(function(r){ return !r.d || r.d<=up; });
  var bal=In.length?In[In.length-1].bal:0;
  var c={ ok:0, diff:0, pend:0 }, fix=[];
  In.forEach(function(r){
    var st=mtcSt(p,r), s=st.s;
    if(all && (s==='pend' || (s==='chg' && st.x[0]==='ok'))){ fix.push(r); s='ok'; }
    if(s==='ok') c.ok++; else if(s==='pend') c.pend++; else c.diff++;
  });
  var msg='إقفال مطابقة '+n+' لغاية '+dmy(up)+'\n\n'
    + mtcBalLab(k,bal)+': '+usd(Math.abs(bal))+'\n'
    + c.ok+' مطابق · '+c.diff+' مختلف'+(c.pend?(' · '+c.pend+' بانتظار'):'')
    + (th!=null?('\nرصيده حسب كشفه: '+usd(th)+(Math.abs(r2(th-bal))>0.005?(' (فرق '+usd(r2(th-bal))+')'):' ✓')):'')
    + '\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  fix.forEach(function(r){ p.m[r.key+':'+r.id]=['ok', r.amt, r.d]; });
  p.s.push({ at:today(), upto:up, bal:bal, th:th, ok:c.ok, diff:c.diff, pend:c.pend,
             n:nt, u:str(ST&&ST.me&&ST.me.name) });
  if(th!=null) p.th=th;
  closeM(); mtcSave(); swReset(); render(); toast('ثُبّتت المطابقة ✓');
}
function scrMtc(){
  var h=backBar();
  if(!MTC) return h+'<div class="card"><div class="empty">لا يوجد حساب مفتوح للمطابقة</div></div>';
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,0), R=mtcRows(k,n);
  var bal=R.length?R[R.length-1].bal:0;
  var cnt={ pend:0, ok:0, diff:0, chg:0 }, dsum=0;
  R.forEach(function(r){
    var st=mtcSt(p,r); r._st=st; cnt[st.s]++;
    if(st.x && st.x[0]==='diff'){
      var tv=(st.v==null?0:st.v);
      var sg=(k==='cust')?(r.dr?1:-1):(r.cr?1:-1);
      dsum+=sg*(tv-r.amt);
    }
  });
  dsum=r2(dsum);
  var last=p.s.length?p.s[p.s.length-1]:null;
  h+='<div class="hero"><div class="lab">مطابقة حساب '+(k==='cust'?'زبون':'مورّد')+' · '+esc(n)+'</div>'
   + '<div class="val">$'+money(Math.abs(bal))+'</div>'
   + '<div class="sub">'+esc(mtcBalLab(k,bal))+' — حسب دفترنا</div>'
   + '<div class="split">'
   +   '<div><div class="k">مطابق</div><div class="v">'+cnt.ok+' / '+R.length+'</div></div>'
   +   '<div><div class="k">آخر إقفال</div><div class="v">'+(last?esc(dmy(last.upto)):'—')+'</div></div>'
   + '</div></div>';
  var pc=R.length?Math.round(cnt.ok/R.length*100):0;
  h+='<div style="height:8px;border-radius:8px;background:var(--card2);overflow:hidden;margin:10px 2px">'
   + '<div style="height:100%;width:'+pc+'%;background:var(--grn)"></div></div>';
  /* رصيده عنده */
  var th=(p.th==null||p.th==='')?null:Number(p.th);
  var gap=(th==null)?null:r2(th-bal);
  h+=sec('رصيده حسب كشفه',null,null,null,'scale')
   + '<div class="card pad">'
   + '<div style="display:flex;gap:8px;align-items:center">'
   +   '<input id="mtcTh" type="text" inputmode="decimal" style="flex:1;min-width:0" value="'
   +   esc(th==null?'':th)+'" placeholder="اكتب الرصيد الموجود لديه $">'
   +   '<button class="btn" style="flex:0 0 auto" onclick="mtcTh()">حفظ</button></div>'
   + '<div class="fhint" style="padding-top:6px">'
   +   (k==='cust'?'موجب = عليه لنا · سالب = له عندنا':'موجب = له علينا · سالب = عليه لنا')+'</div>'
   + (gap==null?'':('<div style="margin-top:6px;font-size:13.5px;font-weight:700;color:'
       + (Math.abs(gap)<=0.005?'var(--grn)':'var(--red)')+'">'
       + (Math.abs(gap)<=0.005 ? '✓ الرصيدان متطابقان'
          : ('الفرق: '+usd(gap)
             + (cnt.diff ? (Math.abs(r2(gap-dsum))<=0.005
                  ? ' · مفسَّر بالكامل بالبنود المختلفة'
                  : (' · البنود المختلفة تفسّر '+usd(dsum)+' منه')) : '')))
       + '</div>'))
   + '</div>';
  h+='<div class="grid">'
   + kpi('بانتظار المراجعة', cnt.pend, cnt.pend?'amb':'pos', null,'sheet')
   + kpi('مطابق', cnt.ok,'pos',null,'in')
   + kpi('مختلف', cnt.diff, cnt.diff?'neg':'', dsum?('أثرها على الرصيد '+usd(dsum)):null,'out')
   + kpi('تغيّر بعد المطابقة', cnt.chg, cnt.chg?'amb':'', null,'edit')
   + '</div>';
  /* أدوات */
  var ad=(k==='cust')
    ? [['sal','بيعة'],['pay','دفعة منه'],['pri','رصيد سابق']]
    : [['yinv','فاتورة خيط'],['mpay','دفعة له']];
  if(canAdd()) h+='<div class="cta" style="flex-wrap:wrap;margin:10px 0 0">'
   + ad.map(function(a){
       return '<button class="btn g" onclick="mtcAdd(\''+a[0]+'\')">+ '+esc(a[1])+'</button>'; }).join('')
   + '</div>';
  h+='<div class="cta" style="flex-wrap:wrap;margin:8px 0 10px">'
   + '<button class="btn g" onclick="mtcAllOk()">✓ مطابقة كل الظاهر</button>'
   + '<button class="btn g" onclick="mtcShare()">'+svg('whats')+'إرسال له</button>'
   + '<button class="btn g" data-n="'+esc(n)+'" onclick="openStm(\'cust\',this.getAttribute(\'data-n\'))">'
       + svg('pdf')+'كشف PDF</button>'
   + '<button class="btn" onclick="mtcCloseAsk()">إقفال المطابقة</button>'
   + '</div>';
  /* فلاتر */
  var F=[['all','الكل',R.length],['pend','بانتظار',cnt.pend],['ok','مطابق',cnt.ok],
         ['diff','مختلف',cnt.diff],['chg','تغيّر',cnt.chg]];
  h+='<div class="seg" style="flex-wrap:wrap">'+F.map(function(x){
      return '<button class="'+(MTC.f===x[0]?'on':'')+'" onclick="mtcSetF(\'f\',\''+x[0]+'\')">'
        + esc(x[1])+' ('+x[2]+')</button>'; }).join('')+'</div>';
  h+='<div class="card pad" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
   + '<input type="date" title="من تاريخ" value="'+esc(MTC.from)+'" onchange="mtcSetF(\'from\',this.value)" style="flex:1;min-width:120px">'
   + '<input type="date" title="لتاريخ" value="'+esc(MTC.to)+'" onchange="mtcSetF(\'to\',this.value)" style="flex:1;min-width:120px">'
   + (last?('<button type="button" class="bkb'+(MTC.from===last.upto?' on':'')+'" data-v="'+esc(last.upto)
       + '" onclick="mtcSetF(\'from\',this.getAttribute(\'data-v\'))">من آخر إقفال</button>'):'')
   + ((MTC.from||MTC.to)?'<button type="button" class="bkb" onclick="MTC.from=\'\';MTC.to=\'\';render()">كل الفترات</button>':'')
   + '<input type="search" placeholder="ابحث بالبيان أو المبلغ…" value="'+esc(MTC.q)
   +   '" onchange="mtcSetF(\'q\',this.value)" style="flex:2;min-width:160px">'
   + '</div>';
  var q=str(MTC.q).trim().toLowerCase();
  var V=R.filter(function(r){
    if(MTC.f!=='all' && r._st.s!==MTC.f) return false;
    if(MTC.from && (!r.d || r.d<MTC.from)) return false;
    if(MTC.to && r.d && r.d>MTC.to) return false;
    if(q){
      var tx=(r.t+' '+r.s+' '+r.amt+' '+(r.d?dmy(r.d):'')+' '+str(r._st.n)).toLowerCase();
      if(tx.indexOf(q)<0) return false;
    }
    return true;
  });
  MTC.view=V; swReset();
  h+=sec('البنود', V.length+' بند',null,null,'sheet');
  if(!V.length) h+='<div class="card"><div class="empty">لا توجد بنود بهذا التصفية</div></div>';
  else h+='<div class="card"><div class="rows">'+V.map(function(r,i){
      var st=r._st, L=MTCS[st.s], O=mtcOpts(st), W=O.length*74;
      var isD=!!(st.x && st.x[0]==='diff');
      var up=(k==='cust')?(r.dr>0):(r.cr>0);
      var ic=(st.s==='ok')?'✓':(st.s==='diff')?'⚑':(st.s==='chg')?'!':'○';
      var inner='<div class="r" onclick="mtcRow('+i+')" style="cursor:pointer">'
        + '<div class="chip" style="color:'+L[1]+';font-weight:800">'+ic+'</div>'
        + '<div class="m"><div class="t">'+esc(r.t)
        +   ' <span style="font-size:11.5px;color:'+L[1]+';font-weight:700">'+esc(L[0])+'</span></div>'
        + '<div class="s">'+esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+esc(r.s)+'</div>'
        + (isD?('<div class="s" style="color:var(--red)">⚑ '+esc(st.n||'مختلف')
            +(st.v!=null?(' · عنده '+usd(st.v)):' · غير موجود لديه')+'</div>'):'')
        + '</div>'
        + '<div class="x"><div class="a">'+(up?'+':'−')+usd(r.amt)+'</div>'
        + '<div class="s" style="white-space:nowrap">رصيد '+usd(r.bal)+'</div></div>'
        + '<button type="button" class="swd" title="خيارات" onclick="event.stopPropagation();mtcRow('+i+')">⋮</button>'
        + '</div>';
      return '<div class="swx"><div class="swa" style="width:'+W+'px">'
        + O.map(function(a){
            return '<button type="button" class="swb" style="flex:1;background:'+a[2]
              + ';white-space:normal;line-height:1.25;text-align:center" '
              + 'onclick="mtcAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
        + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
    }).join('')+'</div></div>';
  /* سجل الإقفالات */
  if(p.s.length){
    h+=sec('سجل المطابقات', p.s.length+' إقفال',null,null,'sheet')
     + '<div class="card"><div class="rows">'+p.s.slice().reverse().map(function(s){
         var g=(s.th==null)?null:r2(s.th-s.bal);
         var bad=(g!=null&&Math.abs(g)>0.005)||s.diff;
         return '<div class="r"><div class="chip" style="color:var(--'+(bad?'amb':'grn')+')">✓</div>'
           + '<div class="m"><div class="t">لغاية '+esc(dmy(s.upto))+' · '+esc(mtcBalLab(k,s.bal))+' '+usd(Math.abs(s.bal))+'</div>'
           + '<div class="s">'+esc(s.u||'')+' · '+esc(s.at?dmy(s.at):'')+' · '+s.ok+' مطابق'
           +   (s.diff?(' · '+s.diff+' مختلف'):'')+(s.pend?(' · '+s.pend+' بانتظار'):'')
           +   (g!=null?(' · رصيده '+usd(s.th)+(Math.abs(g)>0.005?(' (فرق '+usd(g)+')'):' ✓')):'')+'</div>'
           + (s.n?('<div class="s">'+esc(s.n)+'</div>'):'')+'</div></div>';
       }).join('')+'</div></div>';
  }
  return h;
}

/* ══════════════════════════════════════════════════════════════
   مطابقة السيولة — جرد الصندوق (v01.47)
   للمحاسب والحساب الإداري: نعدّ الموجود فعلياً ومنثبّته مع تاريخه،
   والبرنامج بيقارنه بالرصيد المحسوب بالدفتر. ما بيعمل أي قيد تلقائي.
   ══════════════════════════════════════════════════════════════ */
var CC=null;
var CCF=[['cu','الصندوق النقدي — دولار','$'],['cs','الصندوق النقدي — سوري','ل.س'],
         ['su','شام كاش — دولار','$'],['ss','شام كاش — سوري','ل.س']];
function ccList(){ var L=[]; try{ L=JSON.parse(str(ST&&ST.cashChk)||'[]')||[]; }catch(e){ L=[]; } return L; }
function ccBtn(){
  if(!REV.rev) return '';
  var L=ccList(), last=L.length?L[L.length-1]:null;
  var bad=last && Math.abs(Number(last.gap)||0)>0.005;
  return '<button type="button" class="btn g" onclick="ccOpen()" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px">'
    + svg('wallet')+'<span>مطابقة السيولة</span>'
    + '<span style="font-size:12px;opacity:.8'+(bad?';color:var(--red)':'')+'">'
    +   (last?('آخر جرد '+dmy(str(last.date))+(bad?' · فيه فرق':' ✓')):'لا يوجد جرد سابق')+'</span></button>';
}
function ccNew(){ return { date:today(), cu:'', cs:'', su:'', ss:'', note:'' }; }
function ccOpen(){ CC=ccNew(); go('cash'); }
function ccSys(){
  var b=balances();
  return { cu:r2(b.csh.usd), cs:r2(b.csh.syp), su:r2(b.sham.usd), ss:r2(b.sham.syp) };
}
function ccNum(v){ var t=str(v).trim(); if(!t) return null; var n=parseNum(t); return n==null?null:n; }
function ccFmt(u,v){ return u==='$'?usd(v):(qty(v)+' ل.س'); }
function ccCalc(){
  var S=ccSys(), rt=Number(ST.rate)||13100, o={ lines:[], gapUsd:0, any:0, rate:rt, sys:S };
  CCF.forEach(function(f){
    var c=ccNum(CC[f[0]]), s=S[f[0]];
    var g=(c==null)?null:r2(c-s);
    if(g!=null){ o.any++; o.gapUsd+=(f[2]==='$'?g:(rt?g/rt:0)); }
    o.lines.push({ k:f[0], l:f[1], u:f[2], s:s, c:c, g:g });
  });
  o.gapUsd=r2(o.gapUsd);
  return o;
}
function ccLine(x){
  return 'بالدفتر: <b>'+ccFmt(x.u,x.s)+'</b>'
    + (x.g==null?'':(' · الفرق: <b style="color:var(--'+(Math.abs(x.g)<=0.005?'grn':'red')+')">'
        + (Math.abs(x.g)<=0.005?'مطابق ✓':((x.g>0?'زيادة ':'نقص ')+ccFmt(x.u,Math.abs(x.g))))+'</b>'));
}
function ccSum(C){
  var tot=r2(C.sys.cu+C.sys.su+(C.rate?(C.sys.cs+C.sys.ss)/C.rate:0));
  return '<div class="l"><div class="k">السيولة بالدفتر<div class="sub">سعر الدولار '+qty(C.rate)+'</div></div>'
    + '<div class="v">'+usd(tot)+'</div></div>'
    + '<div class="l tot"><div class="k">الفرق الإجمالي'
    + (C.any<4?('<div class="sub">على '+C.any+' من 4 خانات</div>'):'')+'</div>'
    + '<div class="v" style="color:var(--'+(Math.abs(C.gapUsd)<=0.005?'grn':'red')+')">'
    + (C.any?usd(C.gapUsd):'—')+'</div></div>';
}
function ccSet(k,v){ CC[k]=v; ccRef(); }
function ccSame(k){ var S=ccSys(); CC[k]=String(S[k]); var e=$('cc-'+k); if(e) e.value=CC[k]; ccRef(); }
function ccRef(){
  var C=ccCalc();
  C.lines.forEach(function(x){ var e=$('ccg-'+x.k); if(e) e.innerHTML=ccLine(x); });
  var s=$('ccSum'); if(s) s.innerHTML=ccSum(C);
}
function scrCash(){
  var h=backBar();
  if(!REV.rev) return h+'<div class="card"><div class="empty">هذه الصفحة للمحاسب والحساب الإداري</div></div>';
  if(!CC) CC=ccNew();
  var C=ccCalc();
  h+='<div class="card pad"><div class="fld"><label>تاريخ الجرد</label>'
   + '<input type="date" value="'+esc(CC.date)+'" onchange="CC.date=this.value"></div>';
  C.lines.forEach(function(x){
    h+='<div class="fld"><label>'+esc(x.l)+'</label>'
     + '<div style="display:flex;gap:8px;align-items:center">'
     + '<input id="cc-'+x.k+'" type="text" inputmode="decimal" style="flex:1;min-width:0" value="'+esc(CC[x.k])
     + '" placeholder="الموجود فعلياً'+(x.u==='$'?' $':' ل.س')+'" oninput="ccSet(\''+x.k+'\',this.value)">'
     + '<button type="button" class="chp" onclick="ccSame(\''+x.k+'\')">نفس الدفتر</button></div>'
     + '<div class="fhint" id="ccg-'+x.k+'">'+ccLine(x)+'</div></div>';
  });
  h+='<div class="fld"><label>ملاحظة</label><input type="text" value="'+esc(CC.note)
   + '" oninput="CC.note=this.value" placeholder="مثلاً: جرد آخر الأسبوع"></div></div>';
  h+='<div class="brk" id="ccSum" style="border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:10px 0">'
   + ccSum(C)+'</div>';
  h+='<button class="btn" style="width:100%" onclick="ccSave()">تثبيت مطابقة السيولة</button>';
  var L=ccList().slice().reverse();
  h+=sec('سجل الجرد', L.length?(L.length+' جرد'):null,null,null,'wallet');
  h+= L.length ? ('<div class="card"><div class="rows">'+L.map(function(x){
        var ok=Math.abs(Number(x.gap)||0)<=0.005;
        return '<button class="r" type="button" data-v="'+esc(x.id)+'" onclick="ccShow(this.getAttribute(\'data-v\'))">'
          + '<div class="chip" style="color:var(--'+(ok?'grn':'red')+');font-weight:800">'+(ok?'✓':'!')+'</div>'
          + '<div class="m"><div class="t">'+esc(dmy(str(x.date)))+' · '+esc(str(x.user))+'</div>'
          + '<div class="s">'+(ok?'مطابق':('فرق '+usd(Number(x.gap)||0)))
          +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
          + '<div class="x"><div class="a">'+usd(Number(x.cnt&&x.cnt.cu)||0)+'</div>'
          + '<div class="s">نقدي $</div></div></button>';
      }).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد جرد مسجّل بعد</div></div>';
  return h;
}
function ccSave(){
  if(ccNum(CC.cu)==null){ toast('اكتب المبلغ الموجود بالصندوق النقدي بالدولار'); var e=$('cc-cu'); if(e) e.focus(); return; }
  for(var i=0;i<CCF.length;i++){
    var t=str(CC[CCF[i][0]]).trim();
    if(t && ccNum(t)==null){ toast('رقم غير صحيح: '+CCF[i][1]); return; }
  }
  var C=ccCalc();
  var msg='تثبيت مطابقة السيولة بتاريخ '+dmy(CC.date||today())+'\n\n'
    + C.lines.filter(function(x){ return x.c!=null; }).map(function(x){
        return x.l+': '+ccFmt(x.u,x.c)+' (الدفتر '+ccFmt(x.u,x.s)+')'; }).join('\n')
    + '\n\nالفرق الإجمالي: '+usd(C.gapUsd)+'\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  var rec={ date:CC.date||today(), rate:C.rate, sys:C.sys,
            cnt:{ cu:ccNum(CC.cu), cs:ccNum(CC.cs), su:ccNum(CC.su), ss:ccNum(CC.ss) },
            gap:C.gapUsd, note:str(CC.note).trim() };
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(o.list) ST.cashChk=JSON.stringify(o.list);
      CC=ccNew(); render(); window.scrollTo(0,0); toast('ثُبّتت مطابقة السيولة ✓');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .cashChkAdd(PIN, JSON.stringify(rec));
}
function ccShow(id){
  var x=null; ccList().forEach(function(y){ if(str(y.id)===str(id)) x=y; });
  if(!x) return;
  var rows=CCF.map(function(f){
    var c=x.cnt?x.cnt[f[0]]:null, s=x.sys?x.sys[f[0]]:null;
    if(c==null) return '';
    var g=r2((Number(c)||0)-(Number(s)||0));
    return '<div class="l"><div class="k">'+esc(f[1])+'<div class="sub">الدفتر '+ccFmt(f[2],Number(s)||0)+'</div></div>'
      + '<div class="v">'+ccFmt(f[2],Number(c)||0)
      + (Math.abs(g)>0.005?('<div class="sub" style="color:var(--red)">'+(g>0?'زيادة ':'نقص ')+ccFmt(f[2],Math.abs(g))+'</div>'):'')
      + '</div></div>';
  }).join('');
  $('modal').innerHTML='<h3>جرد '+esc(dmy(str(x.date)))+'</h3>'
    + '<div style="font-size:12.5px;color:var(--mut);margin-bottom:8px;line-height:1.8">'+esc(str(x.user))
    +   ' · سُجّل '+esc(str(x.at))+(x.note?('<br>'+esc(str(x.note))):'')+'</div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'+rows
    + '<div class="l tot"><div class="k">الفرق الإجمالي</div><div class="v">'+usd(Number(x.gap)||0)+'</div></div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + (canEdit()?('<button class="btn g" style="color:var(--red)" data-v="'+esc(x.id)
        + '" onclick="ccDel(this.getAttribute(\'data-v\'))">حذف</button>'):'')+'</div>';
  $('mask').style.display='flex';
}
function ccDel(id){
  if(!window.confirm('حذف هذا الجرد من السجل؟\n\nهل أنت متأكد؟')) return;
  closeM(); busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(o.list) ST.cashChk=JSON.stringify(o.list);
      render(); toast('حُذف ✓');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .cashChkDel(PIN, id);
}

function revOpen(){
  REV.rows=null; REV.err=''; REV.done=0; REV.f={u:'',k:'',a:'',fl:0}; REV.chk='';
  go('rev'); revLoad();
}
function revLoad(){
  REV.load=1; render();
  google.script.run
    .withSuccessHandler(function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      var D={}; (o.revd||[]).forEach(function(x){ D[str(x)]=1; });
      REV.rows=(o.rows||[]).filter(revKeep).filter(function(r){ return !(r.lid && D[str(r.lid)]); });
      REV.load=2; REV.n=REV.rows.length; render();
    })
    .withFailureHandler(function(e){
      REV.load=2; REV.rows=[];
      var m=(e&&e.message)?e.message:String(e);
      REV.err=(m.indexOf('NOPERM')===0)?m.slice(7):m; render();
    })
    .logList(PIN,'','',1500,REV.at||'');
}
/* قيمة العملية بالدولار — للتنبيه على المبالغ الكبيرة */
function revAmt(key,x){
  if(!x) return null;
  if(key==='syp'){ var rt=Number(x.rate)||0; return rt?r2((Number(x.amount)||0)/rt):null; }
  if(key==='sal') return r2((Number(x.dozens)||0)*(Number(x.price)||0));
  if(key==='mpay'&&str(x.cur)==='ل.س'){ var r=Number(x.rate)||0; return r?r2((Number(x.amount)||0)/r):null; }
  if(x.amount!=null&&x.amount!=='') return r2(Number(x.amount)||0);
  if(x.total!=null&&x.total!=='') return r2(Number(x.total)||0);
  return null;
}
function revDays(a,b){
  var x=new Date(str(a).slice(0,10)), y=new Date(str(b).slice(0,10));
  if(isNaN(x)||isNaN(y)) return 0;
  return Math.round((y-x)/864e5);
}
/* ملاحظات التدقيق على كل تغيير */
function revFlags(r){
  var known=!!(FORMS[r.key]&&FORMS[r.key].list);
  var f=[], x=null;
  try{ x=(known&&r.recId&&r.act!=='delete')?findRec(r.key,r.recId):null; }catch(e){ x=null; }
  if(r.act==='delete') f.push(['حذف','red']);
  var v=revAmt(r.key,x);
  if(v!=null && Math.abs(v)>=REVBIG) f.push(['مبلغ كبير '+usd(v),'amb']);
  var d=x?str(x.date):'';
  if(d){
    var g=revDays(d, r.at);
    if(r.act==='update' && g>7) f.push(['تعديل عملية قديمة ('+dmy(d)+')','amb']);
    if(r.act==='add' && g>3) f.push(['سُجّلت متأخرة '+g+' يوم','amb']);
    if(g<-1) f.push(['تاريخها بالمستقبل','red']);
  }
  if(known && r.recId && r.act!=='delete' && !x) f.push(['لم تعد موجودة','red']);
  return { f:f, x:x, v:v };
}
function revSet(k,v){ REV.f[k]=(k==='fl')?(REV.f.fl?0:1):str(v); render(); }
/* ═══ عرض التغيير: ما كان وما صار ═══ */
var FLAB={ date:'التاريخ', amount:'المبلغ', desc:'البيان', cat:'التصنيف', note:'ملاحظات',
  customer:'العميل', rate:'سعر الدولار', method:'طريقة الدفع', kind:'النوع', dozens:'الدزينات',
  deliv:'المسلَّم', price:'سعر البيع', cost:'الكلفة', item:'البيان', disc:'الخصم',
  party:'الجهة', title:'البيان', total:'الإجمالي', name:'الاسم', from:'المصدر', to:'إلى',
  partner:'الشريك', saleId:'رقم البيعة', oblId:'رقم الالتزام', matId:'المادة', dir:'الحركة',
  qty:'الكمية', shop:'الورشة', merchant:'المورّد', phone:'الهاتف', address:'العنوان',
  prePaid:'مدفوع سابقاً', monthly:'القسط الشهري', months:'عدد الأشهر', start:'تاريخ البداية',
  due:'الموعد', dueDay:'موعد الدفع', dueDate:'تاريخ الاستحقاق', cur:'العملة', len:'الطول',
  color:'اللون', weight:'الوزن', unit:'الوحدة', open:'الرصيد الافتتاحي', src:'مصدر المال',
  addedAt:'وقت الإضافة', id:'المعرّف', folder:'المجلّد', prio:'الأولوية', done:'منفَّذ',
  invId:'رقم الفاتورة', pct:'النسبة', ref:'مرجع', wt:'وزن الدزينة' };
function fLab(key,k){
  var F=FORMS[key];
  if(F&&F.f) for(var i=0;i<F.f.length;i++) if(F.f[i].k===k) return F.f[i].l;
  return FLAB[k]||k;
}
function fVal(v){
  if(v===null||v===undefined||v==='') return '—';
  var t=str(v);
  if(/^\d{4}-\d{2}-\d{2}$/.test(t)) return dmy(t);
  return t;
}
function revDiff(i){
  var r=SWROWS[i]; if(!r||!r.lid){ toast('لا تتوفّر تفاصيل لهذا التغيير'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      revDiffShow(r,o);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .revSnap(PIN, r.lid);
}
function revDiffShow(r,o){
  var B=o.before||null, A=o.after||null, key=str(o.key)||r.key;
  var ttl = (r.act==='delete') ? 'سجلّ محذوف'
          : (r.act==='update') ? 'تعديل على سجلّ' : 'سجلّ مُضاف';
  var keys={}, k;
  if(B) for(k in B) if(k!=='addedAt') keys[k]=1;
  if(A) for(k in A) if(k!=='addedAt') keys[k]=1;
  var ks=[]; for(k in keys) ks.push(k);
  var rows=[], chg=0;
  ks.forEach(function(k){
    var bv=B?B[k]:undefined, av=A?A[k]:undefined;
    var same=(str(bv)===str(av));
    if(r.act==='update'&&same) return;
    if(!same) chg++;
    var cell=function(x,c){ return '<td style="padding:5px 8px;color:'+c+'">'+esc(fVal(x))+'</td>'; };
    rows.push('<tr style="border-top:1px solid var(--line)">'
      + '<td style="padding:5px 8px;color:var(--mut);white-space:nowrap">'+esc(fLab(key,k))+'</td>'
      + (r.act==='add' ? cell(av,'var(--ink)')
         : r.act==='delete' ? cell(bv,'var(--ink)')
         : (cell(bv,'var(--red)')+cell(av,'var(--grn)'))) + '</tr>');
  });
  var head = (r.act==='update')
    ? '<tr><th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">الحقل</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--red)">كان</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--grn)">صار</th></tr>'
    : '<tr><th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">الحقل</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">القيمة</th></tr>';
  $('modal').innerHTML='<h3>'+esc(ttl)+' · '+esc(audTab(key))+'</h3>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9;margin-bottom:8px">'
    +   esc(r.user)+' · '+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))
    +   (r.desc?(' · '+esc(r.desc)):'')+'</div>'
    + (rows.length
       ? ('<div style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:12px">'
          + '<table style="width:100%;border-collapse:collapse;font-size:12.5px">'
          + head + rows.join('') + '</table></div>'
          + (r.act==='update'?('<div class="fhint" style="padding:6px 2px">عدد الحقول المتغيّرة: '+chg+'</div>'):''))
       : '<div class="empty">'
         + (r.snap? 'لا توجد فروقات ظاهرة' : 'لا توجد نسخة محفوظة لهذا التغيير (سابق لتحديث الاسترجاع)')
         + '</div>')
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}
function revRow(i){
  var r=SWROWS[i]; if(!r) return;
  var F=revFlags(r), ok=!!F.x;
  $('modal').innerHTML='<h3>'+esc(audAct(r.act))+' '+esc(audTab(r.key))+'</h3>'
    + '<div style="font-size:13.5px;line-height:1.9;margin-bottom:6px">'+esc(r.desc||'—')+'</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9">'
    +   esc(r.user)+' · '+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))+'</div>'
    + (F.f.length?('<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">'+F.f.map(function(t){
        return '<span style="font-size:12px;padding:2px 9px;border-radius:20px;background:var(--card2);color:var(--'+t[1]+')">'+esc(t[0])+'</span>';
      }).join('')+'</div>'):'')
    + '<div class="mact">'
    + '<button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn g" onclick="closeM();revDiff('+i+')">عرض التغيير</button>'
    + (ok?('<button class="btn g" onclick="revGo(\''+esc(r.key)+'\',\''+esc(r.recId)+'\')">مكانه</button>'):'')
    + ((ok&&canEdit())?('<button class="btn" onclick="revEdit(\''+esc(r.key)+'\',\''+esc(r.recId)+'\')">تعديل</button>'):'')
    + '</div>';
  $('mask').style.display='flex';
}
function revGo(k,id){ closeM(); REV.skip=1; try{ goRec(k,id); } finally { REV.skip=0; } }
function revEdit(k,id){ closeM(); openM(k,id); }
/* يسأل قبل أن يطلع من الصفحة بلا إتمام */
function revAsk(next){
  if(REV.skip||REV.done||!REV.rows||!REV.rows.length) return false;
  if(window.confirm('هل تريد إتمام المراجعات؟')){ revComplete(next); return true; }
  REV.done=1; return false;
}
function revComplete(next){
  var mx=''; (REV.rows||[]).forEach(function(r){ if(str(r.at)>mx) mx=str(r.at); });
  if(!mx && !REV.rows){ toast('انتظر حتى يتم تحميل التغييرات'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      REV.at=str(o.at)||mx; REV.n=0; REV.done=1;
      toast('تمّت المراجعة ✓');
      go(next||'home');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .revDone(PIN, mx);
}
/* فحوصات سريعة على كل البيانات */
function revChecks(){
  var C=[];
  var noCat=[];
  (ST.expenses||[]).forEach(function(x){ if(!str(x.cat).trim()) noCat.push(['exp',x]); });
  (ST.syp||[]).forEach(function(x){ if(!str(x.cat).trim()) noCat.push(['syp',x]); });
  C.push({ k:'cat', t:'مصاريف بلا تصنيف', L:noCat });
  var noCost=[];
  (ST.sales||[]).forEach(function(x){ if(numOf(x.cost)==null) noCost.push(['sal',x]); });
  C.push({ k:'cost', t:'مبيعات بلا كلفة دزينة', L:noCost });
  var seen={}, dup=[];
  [['exp',ST.expenses],['syp',ST.syp],['pay',ST.payments],['cap',ST.capital]].forEach(function(p){
    (p[1]||[]).forEach(function(x){
      var k=p[0]+'|'+str(x.date)+'|'+str(x.amount)+'|'+str(x.customer||'');
      if(seen[k]){ dup.push([p[0],seen[k]]); dup.push([p[0],x]); } else seen[k]=x;
    });
  });
  C.push({ k:'dup', t:'عمليات متشابهة (نفس التاريخ والمبلغ)', L:dup });
  var over=[];
  var names={}; (ST.sales||[]).forEach(function(x){ names[str(x.customer).trim()]=1; });
  Object.keys(names).forEach(function(n){
    if(!n) return; var st=custStats(n);
    if(st.left< -0.5) over.push(['cus',{ id:'', desc:n, amount:st.left }]);
  });
  C.push({ k:'over', t:'زبائن دافعين أكثر من مبيعاتهم', L:over });
  return C;
}
function revChk(k){ REV.chk=(REV.chk===k?'':k); render(); }
/* ═══ سحب السطر لليسار ليكشف الخيارات (v01.42) ═══ */
var SWROWS=[];
var SW={ el:null, w:0, x0:0, y0:0, dx:0, drag:0, open:null };
function swSet(el,px,anim){
  if(!el) return;
  el.style.transition = anim ? 'transform .32s cubic-bezier(.32,.72,0,1)' : 'none';
  el.style.transform  = 'translateX('+px+'px)';
}
function swShut(){ if(SW.open){ swSet(SW.open,0,1); SW.open=null; } }
function swReset(){ SW.el=null; SW.open=null; }
function swStart(el,x,y){
  if(SW.open && SW.open!==el) swShut();
  SW.el=el; SW.w=Number(el.getAttribute('data-w'))||0;
  SW.x0=x; SW.y0=y; SW.dx=(SW.open===el)?SW.w:0; SW.drag=0;
  SW.t0=Date.now(); SW.lx=x; SW.lt=SW.t0; SW.vx=0;
}
function swMove(x,y){
  if(!SW.el || !SW.w) return;
  var dx=x-SW.x0, dy=y-SW.y0;
  if(!SW.drag){
    if(Math.abs(dx)<10) return;
    if(Math.abs(dy)>Math.abs(dx)){ SW.el=null; return; }
    SW.drag=1;
  }
  var base=(SW.open===SW.el)?SW.w:0, raw=base+dx;
  /* بعد الحد: مقاومة تدريجية بدل وقفة مفاجئة */
  if(raw > SW.w) raw = SW.w + (raw-SW.w)/3;
  if(raw < 0)    raw = Math.max(raw/4, -18);
  SW.dx=raw;
  var now=Date.now(), dt=now-(SW.lt||now);
  if(dt>0) SW.vx = 0.8*((x-(SW.lx==null?x:SW.lx))/dt) + 0.2*(SW.vx||0);
  SW.lx=x; SW.lt=now;
  swSet(SW.el, SW.dx, 0);
}
function swEnd(){
  var el=SW.el; SW.el=null;
  if(!el || !SW.drag) return;
  SW.just=Date.now();
  /* سحبة سريعة بتكفي حتى لو ما وصلت للنص */
  var fl=(Math.abs(SW.vx||0)>0.35) ? (SW.vx<0?-1:1) : 0;
  if(fl>0 || (!fl && SW.dx > SW.w/2)){ swSet(el,SW.w,1); SW.open=el; }
  else { swSet(el,0,1); if(SW.open===el) SW.open=null; }
}
document.addEventListener('touchstart',function(e){
  var t=e.target, el=(t&&t.closest)?t.closest('.swr'):null;
  if(t&&t.closest&&t.closest('.swb')) return;
  if(!el){ swShut(); return; }
  swStart(el, e.touches[0].clientX, e.touches[0].clientY);
},{passive:true});
document.addEventListener('touchmove',function(e){
  if(SW.el) swMove(e.touches[0].clientX, e.touches[0].clientY);
},{passive:true});
document.addEventListener('touchend',swEnd,{passive:true});
document.addEventListener('touchcancel',swEnd,{passive:true});
document.addEventListener('click',function(e){
  var t=e.target;
  /* بعد السحب لا نفتح السطر — السحب ليس نقرة */
  if(SW.just && (Date.now()-SW.just)<450 && t && t.closest && t.closest('.swr')
     && !t.closest('.swb') && !t.closest('.swdot')){
    e.preventDefault(); e.stopPropagation(); SW.just=0; return;
  }
  if(t&&t.closest&&(t.closest('.swb')||t.closest('.swr'))) return;
  swShut();
},true);

/* ═══ السحب على كل سطر فيه خيارات بالبرنامج ═══
   منلفّ السطور بعد لا تنرسم، فبتشتغل بكل صفحة بلا لا نعيد كتابة أي شاشة. */
/* انتقال الصفحات — للأمام أو رجوع */
var IOSV='', NAVDIR=1;
function zqIdx(el){
  try{
    var ch=el.children;
    for(var i=0;i<ch.length;i++) ch[i].style.setProperty('--i', Math.min(i,8));
    var gs=el.querySelectorAll('.rows,.grid,.menu');
    for(var g=0;g<gs.length;g++){ var c=gs[g].children; for(var j=0;j<c.length;j++) c[j].style.setProperty('--j', Math.min(j,12)); }
  }catch(e){}
}
function iosAnim(){
  var el=document.querySelector('main'); if(!el) return;
  if(IOSV===VIEW){
    /* رسم جديد لنفس الصفحة: إذا لسّا ببداية الحركة منكمّلها، وإلا بلا حركة */
    if(el._zqS && Date.now()-el._zqS<300){ zqIdx(el); return; }
    el.classList.remove('zq-in','zq-back','zq-tab'); return;
  }
  IOSV=VIEW;
  var k=NAVDIR===0?'zq-tab':(NAVDIR<0?'zq-back':'zq-in');
  NAVDIR=1;
  el.classList.remove('ios-in','ios-back','ios-tab','zq-in','zq-back','zq-tab');
  zqIdx(el);
  void el.offsetWidth;
  el.classList.add(k); el._zqS=Date.now();
  clearTimeout(el._zqT);
  el._zqT=setTimeout(function(){ el.classList.remove('zq-in','zq-back','zq-tab'); el._zqS=0; }, 1300);
}
function swAct(k,key,id){
  swShut();
  if(k==='edt'){ if(key==='cst') loadCost(id); else openM(key,id); return; }
  if(k==='del'){ del(key,id); return; }
  rowMenu(key,id);
}
var SWACTS=[['edt','تعديل','#0b6fc2'],['del','حذف','#b23b32'],['opt','خيارات','#5a6a6d']];
/* أسماء بديلة لمفاتيح السجلات داخل صفات data-open */
var SWALIAS={ sal1:'sal', pay1:'pay', cost:'cst', mat:'mat', merch:'merch', mmov:'mmov', prod:'prod' };
function swKeyId(el){
  try{
    var d=str(el.getAttribute('data-open'));
    if(d){
      var p=d.split(':');
      if(p.length>=3 && (p[0]==='row' || p[0]==='rec')) return [p[1], p.slice(2).join(':')];
      if(p.length>=2 && SWALIAS[p[0]]) return [SWALIAS[p[0]], p.slice(1).join(':')];
    }
    var oc=str(el.getAttribute('onclick'));
    var mm=oc.match(/(?:rowMenu|openM)\(\s*'([a-zA-Z]+)'\s*,\s*'([^']+)'/);
    if(mm) return [mm[1], mm[2]];
  }catch(e){}
  return null;
}
function swDecorate(){
  swReset();
  if(!canEdit()) return;
  var dot=false;
  try{ dot=window.matchMedia && window.matchMedia('(hover:hover)').matches; }catch(e){}
  var list=document.querySelectorAll('[data-open],.r[onclick]');
  for(var i=0;i<list.length;i++){
    var el=list[i];
    if(!el.closest || el.closest('.swx')) continue;
    if(el.tagName==='TR' || el.closest('table') || el.closest('.inv')) continue;
    var ki=swKeyId(el); if(!ki) continue;
    var key=ki[0], id=ki[1];
    if(!id || isTmp(id)) continue;
    if(key!=='cst' && (!FORMS[key] || !FORMS[key].list)) continue;
    var W=SWACTS.length*74;
    var wrap=document.createElement('div'); wrap.className='swx';
    var act=document.createElement('div'); act.className='swa'; act.style.width=W+'px';
    act.innerHTML=SWACTS.map(function(x){
      return '<button type="button" class="swb" style="flex:1;background:'+x[2]+'" '
        + 'onclick="swAct(\''+x[0]+'\',\''+esc(key)+'\',\''+esc(id)+'\')">'+x[1]+'</button>';
    }).join('');
    var rw=document.createElement('div'); rw.className='swr'; rw.setAttribute('data-w',W);
    el.parentNode.insertBefore(wrap, el);
    rw.appendChild(el);
    wrap.appendChild(act); wrap.appendChild(rw);
    if(dot){
      el.style.paddingLeft='32px';
      var b=document.createElement('button');
      b.type='button'; b.className='swdot'; b.title='خيارات'; b.textContent='⋮';
      b.setAttribute('onclick','event.stopPropagation();swAct(\'opt\',\''+esc(key)+'\',\''+esc(id)+'\')');
      wrap.appendChild(b);
    }
  }
}

/* خيارات السطر بسجل التغييرات */
function revOpts(r){
  var o=[], known=!!(FORMS[r.key]&&FORMS[r.key].list);
  var alive = known && r.recId && r.act!=='delete';
  if(r.lid && VIEW==='rev') o.push(['ok','تمت المراجعة','#1f8a4c']);
  if(alive) o.push(['rev','مراجعة','#0f7a4d']);
  if(alive && canEdit()) o.push(['edt','تعديل','#0b6fc2']);
  if(canEdit() && r.recId && (r.act==='add' || r.snap)) o.push(['und','تراجع','#c2730b']);
  return o;
}
function revAct(k,i){
  swShut();
  var r=SWROWS[i]; if(!r) return;
  if(k==='ok'){ revItemAsk(i); return; }
  if(k==='rev'){ REV.skip=1; try{ goRec(r.key,r.recId); } finally { REV.skip=0; } return; }
  if(k==='edt'){ rowMenu(r.key,r.recId); return; }
  if(k==='und') revUndoAsk(i);
}
function revDots(i){
  var r=SWROWS[i]; if(!r) return;
  var o=revOpts(r);
  $('modal').innerHTML='<h3>'+esc(audAct(r.act))+' '+esc(audTab(r.key))+'</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:10px">'
    +   esc(r.desc||'—')+'</div>'
    + (o.length
       ? ('<div style="display:flex;flex-direction:column;gap:8px">'+o.map(function(a){
            return '<button class="btn" style="width:100%;background:'+a[2]+';color:#fff;border:0" '
              + 'onclick="closeM();revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')+'</div>')
       : '')
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn" onclick="closeM();revDiff('+i+')">عرض التغيير</button></div>';
  $('mask').style.display='flex';
}
/* تثبيت «تمت المراجعة» لبند واحد — بعد تأكيد (v01.46) */
function revItemAsk(i){
  var r=SWROWS[i]; if(!r) return;
  if(!r.lid){ toast('هذا التغيير بلا رقم بالسجل — لا يمكن تثبيته'); return; }
  if(!window.confirm('تثبيت «تمت المراجعة» لهذا البند:\n'
      + str(r.user)+' · '+audAct(r.act)+' '+audTab(r.key)+'\n'
      + str(r.desc||'—')+'\n\nهل أنت متأكد؟')) return;
  var lid=str(r.lid);
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      REV.rows=(REV.rows||[]).filter(function(x){ return str(x.lid)!==lid; });
      REV.n=REV.rows.length;
      swReset(); render();
      toast('تمّ تثبيت المراجعة ✓');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .revItem(PIN, lid);
}
function revUndoAsk(i){
  var r=SWROWS[i]; if(!r) return;
  var what = (r.act==='delete') ? 'سيُستعاد السجل المحذوف كما كان.'
           : (r.act==='update') ? 'ستعود قيمته السابقة قبل التعديل.'
           : 'سيُستبعد السجل الذي أُضيف.';
  if(!window.confirm('تراجع عن:\n'+str(r.desc||audTab(r.key))+'\n\n'+what+'\n\nهل أنت متأكد؟')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      google.script.run
        .withSuccessHandler(function(st){
          busy(false);
          try{ ST=JSON.parse(st); }catch(e){}
          toast(str(o.done)||'تمّ التراجع ✓');
          swReset();
          if(VIEW==='aud') audLoad(); else revLoad();
        })
        .withFailureHandler(function(){ busy(false); toast('تمّ التراجع ✓'); swReset();
          if(VIEW==='aud') audLoad(); else revLoad(); })
        .refreshSheet(PIN);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .revUndo(PIN, r.lid);
}
function scrRev(){
  var h=backBar();
  if(!REV.rev) return h+'<div class="card"><div class="empty">هذه الصفحة لحساب المحاسب</div></div>';
  var top='<button class="btn" style="width:100%;margin-bottom:12px" onclick="revComplete()">'
    + svg('edit')+' إتمام المراجعات</button>';
  if(REV.err) return h+'<div class="card pad" style="border:1px solid var(--red)">'+esc(REV.err)+'</div>';
  if(REV.load===1||REV.rows===null) return h+'<div class="card"><div class="empty"> جارٍ جلب التغييرات…</div></div>';
  var R=REV.rows;
  h+='<div class="fhint" style="padding:0 4px 8px">'
   + (REV.at?('من آخر مراجعة: '+esc(dmy(REV.at.slice(0,10)))+' '+esc(REV.at.slice(11,16))):'كل التغييرات المسجّلة')+'</div>';
  h+=top;
  var us={}, ks={}; R.forEach(function(r){ us[str(r.user)||'—']=1; ks[r.key]=1; });
  var nFl=0, view=[];
  R.forEach(function(r){
    var F=revFlags(r); r._f=F;
    if(F.f.length) nFl++;
    if(REV.f.u && (str(r.user)||'—')!==REV.f.u) return;
    if(REV.f.k && r.key!==REV.f.k) return;
    if(REV.f.a && r.act!==REV.f.a) return;
    if(REV.f.fl && !F.f.length) return;
    view.push(r);
  });
  REV.view=view; SWROWS=view; swReset();
  h+='<div class="grid">'
   + kpi('تغييرات', R.length,null,null,'sheet')
   + kpi('إضافات', R.filter(function(r){return r.act==='add';}).length,'pos',null,'in')
   + kpi('تعديلات', R.filter(function(r){return r.act==='update';}).length,'amb',null,'edit')
   + kpi('حذف', R.filter(function(r){return r.act==='delete';}).length,'neg',null,'out')
   + '</div>';
  function sel(k,lab,opts){
    return '<select onchange="revSet(\''+k+'\',this.value)" style="flex:1;min-width:0">'
      + '<option value="">'+lab+'</option>'
      + opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(REV.f[k]===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')
      + '</select>';
  }
  h+='<div class="card pad" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
   + sel('u','كل المستخدمين',Object.keys(us).map(function(u){ return [u,u]; }))
   + sel('k','كل الأنواع',Object.keys(ks).map(function(k){ return [k,audTab(k)]; }))
   + sel('a','كل الحركات',[['add','إضافة'],['update','تعديل'],['delete','حذف']])
   + '<button type="button" class="bkb'+(REV.f.fl?' on':'')+'" onclick="revSet(\'fl\')">'
   +   'فقط ما عليه ملاحظة ('+nFl+')</button>'
   + '</div>';
  h+=sec('التغييرات', view.length+' تغيير',null,null,'sheet');
  if(!view.length) h+='<div class="card"><div class="empty">'+(R.length?'لا يوجد تغييرات مطابقة':'لا يوجد تغييرات جديدة')+'</div></div>';
  else h+='<div class="card"><div class="rows">'+view.map(function(r,i){
      var F=r._f, O=revOpts(r), W=O.length*74;
      var inner='<div class="r" onclick="revRow('+i+')" style="cursor:pointer">'
        + '<div class="chip" style="color:'+audColor(r.act)+'">'+svg(audIcon(r.act))+'</div>'
        + '<div class="m"><div class="t">'+esc(r.user)+' '
        +   '<span style="color:'+audColor(r.act)+';font-weight:700">'+esc(audAct(r.act))+'</span> '
        +   esc(audTab(r.key))+'</div>'
        + '<div class="s">'+esc(r.desc||'—')+'</div>'
        + (F.f.length?('<div class="s" style="color:var(--amb)">⚑ '+F.f.map(function(t){ return esc(t[0]); }).join(' · ')+'</div>'):'')
        + '</div>'
        + '<div class="x">'+(F.v!=null?('<div class="a">'+usd(F.v)+'</div>'):'')
        + '<div class="s" style="white-space:nowrap">'+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))+'</div></div>'
        + (O.length?('<button type="button" class="swd" title="خيارات" '
            + 'onclick="event.stopPropagation();revDots('+i+')">⋮</button>'):'')
        + '</div>';
      if(!O.length) return inner;
      return '<div class="swx">'
        + '<div class="swa" style="width:'+W+'px">'
        + O.map(function(a){
            return '<button type="button" class="swb" style="flex:1;background:'+a[2]+';white-space:normal;line-height:1.25;text-align:center" '
              + 'onclick="revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
        + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
    }).join('')+'</div></div>';
  var C=revChecks();
  h+=sec('فحص سريع للبيانات',null,null,null,'chart')
   + '<div class="card"><div class="rows">'+C.map(function(c){
       var op=(REV.chk===c.k)&&c.L.length;
       return '<button class="r" type="button" onclick="revChk(\''+c.k+'\')">'
         + '<div class="chip">'+svg(c.L.length?'pri':'in')+'</div>'
         + '<div class="m"><div class="t">'+esc(c.t)+'</div></div>'
         + '<div class="x"><div class="a" style="color:var(--'+(c.L.length?'amb':'grn')+')">'+c.L.length+'</div></div></button>'
         + (op?('<div class="r" style="display:block;background:var(--card2)">'+c.L.slice(0,40).map(function(p){
             var x=p[1], v=revAmt(p[0],x);
             var inner='<span>'+esc(str(x.desc||x.customer||x.item||'—'))+' <span style="opacity:.6">'+esc(dmy(str(x.date||'')))+'</span></span>'
               + '<bdi style="direction:ltr">'+(v!=null?usd(v):'')+'</bdi>';
             return x.id
               ? '<button type="button" data-open="rec:'+esc(p[0])+':'+esc(x.id)+'" style="all:unset;cursor:pointer;display:flex;width:100%;justify-content:space-between;font-size:12.5px;line-height:2">'+inner+'</button>'
               : '<div style="display:flex;justify-content:space-between;font-size:12.5px;line-height:2">'+inner+'</div>';
           }).join('')+'</div>'):'');
     }).join('')+'</div></div>';
  h+='<div style="margin-top:14px">'+top+'</div>';
  return h;
}
function scrAud(){
  var h=backBar();
  if(myRole()!=='كامل')
    return h+'<div class="card pad"><div class="empty">'
      + 'هذه الصفحة للحساب الإداري (صلاحية كاملة) فقط</div></div>';

  h+='<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.95;color:var(--mut)">'
   +   'كل إضافة أو تعديل أو حذف يُسجَّل هنا باسم صاحبه ووقته. '
   +   'اضغط على أي سطر لفتح العملية نفسها لمراجعتها أو تعديلها.'
   + '</div></div>';

  h+='<div class="seg" style="flex-wrap:wrap">'+AUDP.map(function(x){
      return '<button class="'+(AUD.p===x[0]?'on':'')+'" onclick="audSet(\''+x[0]+'\')">'
        + esc(x[1])+'</button>'; }).join('')+'</div>';

  if(AUD.p==='cust'){
    h+='<div class="cust2" style="margin-bottom:12px">'
     + '<label>من<input type="date" value="'+esc(AUD.from)+'"'
     +   ' onchange="audCust(\'from\',this.value)"></label>'
     + '<label>لـ<input type="date" value="'+esc(AUD.to)+'"'
     +   ' onchange="audCust(\'to\',this.value)"></label>'
     + '</div>';
  }

  if(AUD.err) return h+'<div class="card pad" style="border:1px solid var(--red)">'
    + '<div style="font-size:13.5px;line-height:1.9">'+esc(AUD.err)+'</div></div>';
  if(AUD.load===1) return h+'<div class="card"><div class="empty"> جارٍ جلب السجل…</div></div>';
  if(AUD.rows===null) return h+'<div class="card pad">'
    + '<button class="btn" onclick="audLoad()">اعرض التغييرات</button></div>';

  var L=AUD.rows.filter(function(r){
    return !QUERY || match({a:r.user,b:r.desc,c:audTab(r.key),d:r.at},['a','b','c','d']);
  });
  /* من عمل أكثر شيء */
  var byU={};
  AUD.rows.forEach(function(r){ var u=str(r.user)||'—'; byU[u]=(byU[u]||0)+1; });
  var us=[]; for(var u in byU) us.push([u,byU[u]]);
  us.sort(function(a,b){ return b[1]-a[1]; });

  h+=searchBar('ابحث باسم المستخدم أو البيان…',false);
  h+='<div class="grid">'
   + kpi('عدد التغييرات', AUD.rows.length,null,null,'sheet')
   + kpi('عدد المستخدمين', us.length,null,null,'cust')
   + kpi('إضافات', AUD.rows.filter(function(r){return r.act==='add';}).length,'pos',null,'in')
   + kpi('تعديلات وحذف',
       AUD.rows.filter(function(r){return r.act!=='add';}).length,'amb',null,'edit')
   + '</div>';

  if(us.length>1){
    h+=sec('حسب المستخدم',null,null,null,'cust')
     + '<div class="card"><div class="rows">'+us.map(function(x){
         return '<div class="r"><div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(x[0])+'</div></div>'
           + '<div class="x"><div class="a">'+x[1]+'</div>'
           + '<div class="s">تغيير</div></div></div>';
       }).join('')+'</div></div>';
  }

  h+=sec('التغييرات', L.length+' تغيير',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد تغييرات مطابقة':'لا توجد تغييرات في هذه المدة')+'</div></div>';

  SWROWS=L; swReset();
  h+='<div class="card"><div class="rows">'+L.map(function(r,i){
    var O=revOpts(r), W=O.length*74;
    var inner='<div class="r" onclick="revRow('+i+')" style="cursor:pointer">'
      + '<div class="chip" style="color:'+audColor(r.act)+'">'+svg(audIcon(r.act))+'</div>'
      + '<div class="m"><div class="t">'+esc(r.user)+' '
      +   '<span style="color:'+audColor(r.act)+';font-weight:700">'+esc(audAct(r.act))+'</span> '
      +   esc(audTab(r.key))+'</div>'
      + '<div class="s">'+esc(r.desc||'—')+'</div></div>'
      + '<div class="x"><div class="s" style="white-space:nowrap">'
      +   esc(str(r.at).slice(11,16))+'</div>'
      + '<div class="s">'+esc(dmy(str(r.at).slice(0,10)))+'</div></div>'
      + (O.length?('<button type="button" class="swd" title="خيارات" '
          + 'onclick="event.stopPropagation();revDots('+i+')">⋮</button>'):'')
      + '</div>';
    if(!O.length) return inner;
    return '<div class="swx">'
      + '<div class="swa" style="width:'+W+'px">'
      + O.map(function(a){
          return '<button type="button" class="swb" style="flex:1;background:'+a[2]+'" '
            + 'onclick="revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
      + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
  }).join('')+'</div></div>';
  if(AUD.rows.length>=400)
    h+='<div class="fhint" style="padding:6px 4px"> نعرض آخر ٤٠٠ تغيير — ضيّق المدة لعرض الأقدم.</div>';
  return h;
}

/* ═══ كل حركات المال — مصاريف، دفعات، قبض، تصريف، أقساط، امبلاج… ═══ */
function scrMov(){
  var R=periodRange(PERIOD);
  var L=recent(R,0).filter(function(o){
    return !QUERY || match({a:o.t,b:o.s,c:dmy(o.d)},['a','b','c']);
  });
  var inn=0,outn=0;
  L.forEach(function(o){ if(o.amt==null) return;
    if(o.dir>0) inn+=o.amt; else if(o.dir<0) outn+=o.amt; });
  var h=periodBar()+baseBar()+searchBar('ابحث بالبيان أو الاسم أو التاريخ…',false);
  h+='<div class="grid">'
   + kpi('عدد الحركات', L.length,null,null,'sheet')
   + kpi('داخل', usd(r2(inn)),'pos',null,'in')
   + kpi('يظهر', usd(r2(outn)),'neg',null,'out')
   + kpi('الصافي', usd(r2(inn-outn)), (inn-outn)>=0?'pos':'neg',null,'cash')
   + '</div>';
  h+=sec('الحركات', L.length+' حركة · اضغط على أي منها لتعديلها أو حذفها',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد حركات مطابقة':'لا توجد حركات في هذه الفترة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(rowHtml).join('')+'</div></div>';
}
/* اسم نوع العملية — يظهر بكل سطر بصفحة الحركات */
var MOVT = {
  cap:  ['دفعة رأس مال','in'],   pay:  ['دفعة من زبون','in'],
  exp:  ['مصروف بالدولار','out'], syp: ['مصروف بالسوري','out'],
  sal:  ['بيعة جديدة','tl'],      fx:  ['تصريف عملة','tl'],
  opay: ['دفعة قسط','out'],       yinv:['فاتورة شراء خيط','out'],
  pri:  ['ذمة خارجية','tl'],      pack:['حركة امبلاج','tl'],
  mmov: ['حركة مستودع','tl'],     prod:['إنتاج','tl']
};
function movName(o){
  var d=MOVT[o.key];
  if(!d) return '';
  if(o.key==='pack') return pkOut(o.rec)?'استلام من الورشة':'تسليم للورشة';
  if(o.key==='pay')  return isOnAcct(o.rec)?'دفعة على الحساب':'دفعة من زبون';
  if(o.key==='fx')   return fxOut(o.rec)?'تصريف دولار ← سوري':'تصريف سوري ← دولار';
  return d[0];
}
function movCls(o){ var d=MOVT[o.key]; return d?d[1]:'tl'; }

function rowHtml(o){
  var amt = (o.amt==null) ? '—' : ((o.dir>0?'+':(o.dir<0?'−':''))+usd(o.amt));
  var cls = o.dir>0?'in':(o.dir<0?'out':'');
  var id = (o.rec && o.rec.id!=null) ? String(o.rec.id) : '';
  var tag = id ? (' data-open="rec:'+esc(o.key)+':'+esc(id)+'"') : '';
  var nm=movName(o);
  return '<'+(id?'button':'div')+' class="r" type="button"'+tag+'>'
    + '<div class="chip">'+svg(o.ic)+'</div>'
    + '<div class="m"><div class="t">'+esc(o.t)+'</div>'
    + (nm?('<div class="mtag '+movCls(o)+'">'+esc(nm)+'</div>'):'')
    + '<div class="s">'+esc(o.s)+' · '+dmy(o.d)+'</div></div>'
    + '<div class="a '+cls+'">'+amt+'</div></'+(id?'button':'div')+'>';
}
/* ═════════════════ نوع المصروف ═════════════════ */
/* فارغاً = ما زال غير مصنَّف، ومنعامله معاملة «جاري» بالحساب حتى لا يصنّفه. */
function expKind(x){
  /* تصنيف «أصول» = شراء أصل → تأسيسي دايماً، وبيطلع تلقائياً بصفحة الأصول */
  if(cnorm(str(x&&x.cat))===cnorm('أصول')) return 'تأسيسي';
  var k=str(x&&x.kind).trim(); return k==='تأسيسي'?'تأسيسي':'جاري';
}
function expNew(x){ return str(x&&x.kind).trim()===''; }

/* ═══════════ المسحوبات الشخصية للشركاء ═══════════
   «مصروف + اسم الشريك» ليس مصاريف معمل —
   هي مسحوبات شريك على حساب أرباحه. فما تنقّص ربح المعمل، فقط تنقّص
   السيولة، وبتنخصم من حصّته وقت التقاسم.
   منطابق الأسماء بالتطبيع (همزة/ألف) حتى لا يختلف الاسم بسبب الهمزة. */
var PTRN = [];
/* آخر كلمة من الاسم تكفي لمعرفة الشريك */
function ptrIn(t){
  var L=PTRN.slice(-1).concat(PTRN.slice(0,-1));
  for(var i=0;i<L.length;i++){ var w=cnorm(L[i].split(/\s+/).pop()); if(w && t.indexOf(w)>-1) return L[i]; }
  return '';
}
function drawOf(x){
  var c=cnorm(str(x&&x.cat));
  if(!c) return '';
  for(var i=0;i<PTRN.length;i++) if(c===cnorm('مصروف '+PTRN[i])) return PTRN[i];
  return '';
}
/* اسم الشريك مثل لا يكتبه المستخدم → الاسم الموحّد */
function ptrCanon(v){
  var t=cnorm(v);
  if(!t) return 'غير محدّد';
  return ptrIn(t) || str(v).trim();
}
/* صرف حصة شريك من أرباح فترة انتهت وانوثّقت.
   هذا ليس مسحوبات جديدة — هو دفع تسوية سابقة. فما يُحتسب
   بمسحوبات أي فترة جاية، وما ينقّص الربح، فقط ينقّص السيولة. */
function payoutOf(x){
  if(cnorm(str(x&&x.cat))!==cnorm('توزيع أرباح')) return '';
  var d=cnorm(str(x&&x.desc));
  for(var i=0;i<PTRN.length;i++) if(d.indexOf(cnorm(PTRN[i]))>-1) return PTRN[i];
  return ptrIn(d) || 'غير محدّد';
}
/* الدلو المحاسبي لأي مصروف */
function expBucket(x){
  if(payoutOf(x)) return 'توزيع';
  if(drawOf(x)) return 'مسحوبات';
  return expKind(x)==='تأسيسي' ? 'تأسيسي' : 'جاري';
}
/* مجاميع المصاريف بالثلاث دلاء — للدولار والسوري سوا */
function expBuckets(R){
  var o={ run:0, cap:0, draw:0, pay:0, runN:0, capN:0, drawN:0, payN:0, by:{}, payBy:{} };
  function add(x, a){
    var b=expBucket(x);
    if(b==='توزيع'){ var pw=payoutOf(x); o.pay+=a; o.payN++;
      o.payBy[pw]=r2((o.payBy[pw]||0)+a); return; }
    if(b==='مسحوبات'){ var w=drawOf(x); o.draw+=a; o.drawN++;
      o.by[w]=r2((o.by[w]||0)+a); return; }
    if(b==='تأسيسي'){ o.cap+=a; o.capN++; return; }
    o.run+=a; o.runN++;
  }
  (ST.expenses||[]).forEach(function(x){
    if(R && !inRx(x,R)) return; add(x, Number(x.amount)||0); });
  (ST.syp||[]).forEach(function(x){
    if(R && !inRx(x,R)) return;
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt); });
  o.run=r2(o.run); o.cap=r2(o.cap); o.draw=r2(o.draw); o.pay=r2(o.pay);
  return o;
}

/* ═══════════ نسب الشركاء ═══════════
   منخزّنهن نص بسيط بالإعدادات: «الأول:50 · الثاني:50».
   وفي نسب سابقة ونسب حالية مع تاريخ بداية — لأن الشراكة تتغيّر. */
function shrParse(t){
  var out=[];
  str(t).split(/[·،,\n]+/).forEach(function(part){
    var m=str(part).split(':');
    if(m.length<2) return;
    var nm=str(m[0]).trim(), pc=Number(str(m[1]).replace(/[^0-9.]/g,''));
    if(nm && pc>0) out.push({ n:nm, p:pc });
  });
  return out;
}
function shrFrom(){ return str(ST&&ST.shrFrom).trim(); }
function shrFor(date){
  var f=shrFrom();
  var t=(f && str(date)>=f) ? str(ST.shrNew) : str(ST.shrOld);
  var L=shrParse(t);
  return L.length?L:shrParse(ST.shrNew);
}
function shrTxt(L){
  return L.map(function(x){ return x.n+' '+(Math.round(x.p*100)/100)+'٪'; }).join(' · ');
}
function expUnset(){ return (ST.expenses||[]).filter(expNew); }

/* ═════════════════ المصاريف ═════════════════ */
var EXPG=0;                         /* ٠ = كل السجلات · ١ = مجموعات التصنيف */
var EXPO={};                        /* أي مجموعة مفتوحة */
function expGrp(v){ EXPG=v; EXPO={}; renderBody(); }
function expTog(c){ EXPO[c]=!EXPO[c]; renderBody(); }
function scrExp(){
  var sub=SEG.exp||'exp';
  var h='<div class="seg">'
    + '<button class="'+(sub==='exp'?'on':'')+'" onclick="setSeg(\'exp\',\'exp\')">'
    +   svg('cash',2)+'بالدولار</button>'
    + '<button class="'+(sub==='syp'?'on':'')+'" onclick="setSeg(\'exp\',\'syp\')">'
    +   svg('syp',2)+'بالسوري</button>'
    + '</div>' + periodBar() + baseBar();
  if(sub!=='exp') return h + rateBar() + searchBar('ابحث عن بيان…',false) + listBlock(sub);
  h+='<div class="seg">'
   + '<button class="'+(EXPG?'':'on')+'" onclick="expGrp(0)">'+svg('sheet',2)+'كل السجلات</button>'
   + '<button class="'+(EXPG?'on':'')+'" onclick="expGrp(1)">'+svg('chart',2)+'حسب التصنيف</button>'
   + '</div>';
  var un=expUnset().length;
  h+='<div class="cta" style="margin-bottom:12px">'
   + '<button class="btn g" onclick="go(\'excat\')">'+svg('edit')
   + 'مراجعة التصنيفات</button></div>';
  if(un) h+= '<button class="card pad" onclick="go(\'expk\')" style="display:block;width:100%;'
    + 'text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
    + '<div style="font-weight:750;font-size:14px;margin-bottom:3px">'
    +   un+' مصروف ما زال غير مصنَّف</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
    +   'صنّفها تأسيسية أو جارية ليظهر ربح الشهر صحيحاً · اضغط هنا</div></button>';
  /* المجاميع الثلاثة — أهم رقم بالصفحة: ما ينقّص الربح فعلاً وشو لأ */
  var R2=periodRange(PERIOD), B=expBuckets(R2);
  h+='<div class="grid" style="margin-bottom:12px">'
   + kpi('جارية — تُنقص الربح', usd(B.run), B.run>0.005?'neg':'', B.runN+' حركة','exp')
   + kpi('تأسيسية — أصول', usd(B.cap), null, B.capN+' حركة','box')
   + kpi('مسحوبات الشركاء', usd(B.draw), B.draw>0.005?'amb':'', B.drawN+' حركة','cust')
   + '</div>';
  if(B.draw>0.005){
    var by=[]; for(var _k in B.by) by.push(_k+' '+usd(B.by[_k]));
    h+='<div class="fhint" style="padding:0 4px 10px">المسحوبات: '+esc(by.join(' · '))
     + ' — هي على حساب أرباحهم وليست مصروفاً للمعمل، فلا تُنقص الربح. '
     + '<b>تقاسم الأرباح</b> بصفحة المزيد.</div>';
  }
  /* دفعات الأقساط — مصاري طلعت من الصندوق، يجب تبين وقت الجرد */
  var OP=(ST.oblPays||[]).filter(function(x){ return inRx(x,R2); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  if(OP.length){
    var opT=0; OP.forEach(function(x){ opT+=Number(x.amount)||0; });
    h+='<button type="button" class="r" onclick="opFold()" style="width:100%;'
     + 'background:var(--card);border:1px solid var(--line);border-radius:14px;'
     + 'margin:12px 0 0;box-shadow:var(--sh)">'
     + '<div class="chip">'+svg('obl')+'</div>'
     + '<div class="m"><div class="t">دفعات الأقساط</div>'
     + '<div class="s">'+OP.length+' دفعة · '+usd(r2(opT))+'</div></div>'
     + '<div class="x"><div class="s">'+(OPEN_OP?'إخفاء ▴':'عرض ▾')+'</div></div></button>';
    if(OPEN_OP)
    h+='<div class="card" style="margin-top:8px"><div class="rows">'+OP.slice(0,15).map(function(x){
         var o=oblById(x.oblId);
         return '<button class="r" type="button" data-open="row:opay:'+esc(x.id)+'">'
          + '<div class="chip">'+svg('obl')+'</div>'
          + '<div class="m"><div class="t">'+esc(o?str(o.title):'قسط')+'</div>'
          + '<div class="s">'+dmy(x.date)
          +   (x.method?(' · '+esc(str(x.method))):'')
          +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
          + '<div class="x"><div class="a out">−'+usd(x.amount)+'</div>'
          + '<div class="s">قسط</div></div></button>';
       }).join('')
     + (OP.length>15?('<div class="r"><div class="m"><div class="s">'
         + '…و'+(OP.length-15)+' دفعة — كلها بصفحة الالتزامات</div></div></div>'):'')
     + '</div></div>'
     + '<div class="fhint" style="padding:6px 4px">هذه الدفعات <b>تُنقص السيولة</b> '
     + 'ولا <b>تُنقص ربح الشهر</b> — لأنها تسديد دَين لا مصروف تشغيلي، '
     + 'وكلفة الأصل احتُسبت عند شرائه.</div>'
     + '<div class="cta" style="margin-top:4px"><button class="btn g" onclick="go(\'obl\')">'
     + 'صفحة الالتزامات</button></div>';
  }
  h+= rateBar();
  h+= searchBar('ابحث عن بيان أو تصنيف…',!EXPG);
  return h + (EXPG?expGroups():listBlock('exp'));
}

/* ═════════════════ تصنيف المصاريف القديمة ═════════════════ */
/* منجمع الاختيارات بالذاكرة ومنبعتهن دفعة واحدة — استدعاء واحد بدل عشرات. */
var OPEN_OP=0;
function opFold(){ OPEN_OP=OPEN_OP?0:1; render(); }

var EXPK = { pick:{}, only:1 };

function expkList(){
  var L=(ST.expenses||[]).slice();
  if(EXPK.only) L=L.filter(function(x){ return expNew(x) && EXPK.pick[x.id]===undefined; });
  L.sort(function(a,b){ return str(b.date)>str(a.date)?1:-1; });
  return L;
}
function expkSet(id,v){ EXPK.pick[id]=v; renderBody(); }
function expkAll(v){
  (ST.expenses||[]).forEach(function(x){ if(expNew(x)) EXPK.pick[x.id]=v; });
  renderBody(); toast('حُدّدت كلها — اضغط حفظ');
}
function expkOnly(v){ EXPK.only=v?1:0; renderBody(); }
function expkClear(){ EXPK.pick={}; renderBody(); }

function expkCount(){ var n=0; for(var k in EXPK.pick) n++; return n; }

/* ═══ مراجعة تصنيفات المصاريف ═══
   تعرضلك المصاريف القديمة وبتخليك تصنّفها بضغطة، بالدولار وبالسوري. */
var EXC={ pick:{}, only:1, cur:'all' };
function excSet(id,v){ EXC.pick[id]=v; renderBody(); }
function excOnly(v){ EXC.only=v; renderBody(); }
function excCur(v){ EXC.cur=v; renderBody(); }
/* تصنيف «معروف» = موجود بقائمة التصنيفات (الجاهزة + الذي أضفتها أنت).
   المصروف القديم الذي تصنيفه اسم ليس بالقائمة — مثل «مكنات» — يجب يظهر
   بصفحة المراجعة، لأنه هو بالضبط الذي التقرير لا يعرف يحطه بمكانه. */
function catKnown(c){
  var v=str(c).trim(); if(!v) return false;
  return catBand(v)!=null;      /* يعرف التقرير يحطه بمكانه؟ */
}
function excNeeds(x){ return !catKnown(x && x.cat); }
function excNeedN(){
  var n=0;
  (ST.expenses||[]).forEach(function(x){ if(excNeeds(x)) n++; });
  (ST.syp||[]).forEach(function(x){ if(excNeeds(x)) n++; });
  return n;
}
function excList(){
  var L=[];
  if(EXC.cur!=='syp') (ST.expenses||[]).forEach(function(x){ L.push({x:x,k:'exp'}); });
  if(EXC.cur!=='usd') (ST.syp||[]).forEach(function(x){ L.push({x:x,k:'syp'}); });
  if(EXC.only) L=L.filter(function(r){ return excNeeds(r.x); });
  L.sort(function(a,b){ return str(b.x.date)>str(a.x.date)?1:-1; });
  return L;
}
function excCount(){ var n=0; for(var k in EXC.pick) if(EXC.pick[k]) n++; return n; }
function excClear(){ EXC.pick={}; renderBody(); }
function excSave(){
  var n=excCount(); if(!n){ toast('لم تختر أي تصنيف'); return; }
  var jobs=[];
  ['expenses','syp'].forEach(function(list){
    (ST[list]||[]).forEach(function(x){
      var v=EXC.pick[x.id];
      if(!v) return;
      var rec=JSON.parse(JSON.stringify(x)); rec.cat=v;
      localUpd(list==='syp'?'syp':'exp', rec);
      jobs.push({ key:(list==='syp'?'syp':'exp'), rec:rec });
    });
  });
  EXC.pick={};
  render();
  jobs.forEach(function(j){ enqueue(j.key,'update',j.rec); });
  toast('حُفظ '+n+' تصنيف ✓');
}
function scrExcat(){
  var L=excList(), chosen=excCount();
  var noCat=excNeedN();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   +   'صنّف مصاريفك القديمة لتظهر في مكانها الصحيح في التقرير الشهري وحساب الربح. '
   +   'اضغط على المصروف واختر تصنيفه.'
   + '</div></div>'
   + '<div class="seg sm">'
   +   '<button class="'+(EXC.only?'on':'')+'" onclick="excOnly(1)">تحتاج تصنيف ('+noCat+')</button>'
   +   '<button class="'+(EXC.only?'':'on')+'" onclick="excOnly(0)">الكل</button>'
   + '</div>'
   + '<div class="seg sm">'
   +   '<button class="'+(EXC.cur==='all'?'on':'')+'" onclick="excCur(\'all\')">الاثنين</button>'
   +   '<button class="'+(EXC.cur==='usd'?'on':'')+'" onclick="excCur(\'usd\')">بالدولار</button>'
   +   '<button class="'+(EXC.cur==='syp'?'on':'')+'" onclick="excCur(\'syp\')">بالسوري</button>'
   + '</div>';

  if(chosen) h+='<div class="card pad">'
    + '<button class="btn" style="width:100%" onclick="excSave()">احفظ '+chosen+' تصنيف</button>'
    + '<button class="btn g" style="width:100%;margin-top:8px" onclick="excClear()">'
    + 'أزل الاختيارات</button></div>';

  h+=sec('المصاريف', L.length+' مصروف',null,null,'exp');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (EXC.only?'كل المصاريف تصنيفها معروف ✓ — اضغط «الكل» لتعديل أي مصروف'
              :'لا يوجد مصاريف')+'</div></div>';

  h+='<div class="card"><div class="rows">'+L.slice(0,150).map(function(r){
    var x=r.x, sel=EXC.pick[x.id]||str(x.cat);
    var amt = r.k==='syp' ? (qty(x.amount)+' ل.س') : usd(x.amount);
    return '<div class="r" style="flex-direction:column;align-items:stretch;gap:8px">'
     + '<div style="display:flex;align-items:center;gap:11px">'
     +   '<div class="chip">'+svg(catIco(sel))+'</div>'
     +   '<div class="m"><div class="t">'+esc(str(x.desc)||'مصروف')+'</div>'
     +     '<div class="s">'+dmy(x.date)+' · '+amt
     +       (str(x.cat)
              ? (' · <span class="tag"'+(catKnown(x.cat)?'':' style="color:var(--amb)"')+'>'
                 + esc(x.cat)+(catKnown(x.cat)?'':' — ليس بالقائمة')+'</span>')
              : ' · بلا تصنيف')+'</div></div>'
     +   '<button class="bkb" style="flex-shrink:0" onclick="openM(\''+r.k+'\',\''
     +     esc(x.id)+'\')">تعديل</button>'
     + '</div>'
     + '<div class="chps" style="margin:0">'+CATS.map(function(c){
         return '<button type="button" class="chp'+(sel===c[0]?' on':'')+'" '
           + 'onclick="excSet(\''+esc(x.id)+'\',\''+esc(c[0]).replace(/'/g,"\\'")+'\')">'
           + esc(c[0])+'</button>'; }).join('')+'</div>'
     + '</div>';
  }).join('')+'</div></div>';
  if(L.length>150) h+='<div class="fhint" style="padding:6px 4px"> نعرض ١٥٠ — صنّفها واحفظ ليظهر لك الباقي.</div>';
  return h;
}

function scrExpk(){
  var un=expUnset().length, chosen=expkCount(), L=expkList();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   +  '<b style="color:var(--ink)">مصروف جاري</b> = مصروف الشغل اليومي (خيط، كهرباء، أجور، '
   +  'إيجار) — يُحتسب ويُقلّل ربح الشهر.<br>'
   +  '<b style="color:var(--ink)">مصروف تأسيسي</b> = أنفقته مرة واحدة لتأسيس المعمل (آلات، '
   +  'تجهيزات، دهان المحل) — لا يُحتسب في ربح الشهر لأنه ليس مصروفاً شهرياً.'
   + '</div></div>'
   + sec('لم تُصنَّف بعد', un+' مصروف',null,null,'exp');

  if(!un && !chosen) return h + '<div class="empty">كل المصاريف مصنّفة ✓</div>';

  h += '<div class="card pad">'
    + '<div style="display:flex;gap:8px">'
    + '<button class="btn g" onclick="expkAll(\'جاري\')">حدّد الكل جاري</button>'
    + '<button class="btn g" onclick="expkAll(\'تأسيسي\')">حدّد الكل تأسيسي</button>'
    + '</div>'
    + (chosen? ('<button class="btn" style="width:100%;margin-top:10px" onclick="expkSave()">'
        + 'احفظ '+chosen+' تصنيف</button>'
        + '<button class="btn g" style="width:100%;margin-top:8px" onclick="expkClear()">'
        + 'تراجع عن الاختيارات</button>') : '')
    + '<div class="fhint">اضغط بجانب كل مصروف. لن يُحفظ شيء حتى تضغط «احفظ».</div>'
    + '</div>';

  if(chosen) h += '<div class="seg" style="margin-top:12px">'
    + '<button class="'+(EXPK.only?'on':'')+'" onclick="expkOnly(1)">الباقي فقط</button>'
    + '<button class="'+(EXPK.only?'':'on')+'" onclick="expkOnly(0)">كلها</button></div>';

  if(!L.length) return h + '<div class="empty">انتهت — اضغط «احفظ»</div>';

  h += '<div class="card">' + L.map(function(x){
      var cur = EXPK.pick[x.id]!==undefined ? EXPK.pick[x.id] : str(x.kind).trim();
      return '<div class="r">'
        + '<div class="chip">'+svg(catIcon(x.cat))+'</div>'
        + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
        +   '<div class="s">'+esc(dmy(x.date))+' · '+esc(x.cat||'بدون تصنيف')
        +   ' · '+usd(x.amount)+'</div></div>'
        + '<div class="x" style="display:flex;gap:5px;flex-shrink:0">'
        +   '<button class="bkb'+(cur==='جاري'?' on':'')+'" '
        +     'onclick="expkSet(\''+esc(x.id)+'\',\'جاري\')">جاري</button>'
        +   '<button class="bkb'+(cur==='تأسيسي'?' on':'')+'" '
        +     'onclick="expkSet(\''+esc(x.id)+'\',\'تأسيسي\')">تأسيسي</button>'
        + '</div></div>';
    }).join('') + '</div>';
  return h;
}

function expkSave(){
  var n=expkCount();
  if(!n){ toast('لم تختر شيئاً'); return; }
  busy(true);
  var map=EXPK.pick;
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      /* منحدّث النسخة التي بالذاكرة بدل لا نجيب الحالة كلها من جديد */
      (ST.expenses||[]).forEach(function(x){ if(map[x.id]!==undefined) x.kind=map[x.id]; });
      EXPK.pick={}; render(); toast('حُفظ تصنيف '+n+' مصروف');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'exp','expkind',JSON.stringify({map:map}));
}

/* ── تجميع المصاريف حسب التصنيف ── */
function catsOf(R){
  var L=(ST.expenses||[]).filter(function(x){
    return inRx(x,R) && match(x,['desc','cat']); });
  var m={}, tot=0;
  L.forEach(function(x){
    var c=str(x.cat).trim()||'بدون تصنيف';
    if(!m[c]) m[c]={ c:c, n:0, v:0, last:'' };
    m[c].n++; m[c].v+=Number(x.amount)||0;
    if(str(x.date)>m[c].last) m[c].last=str(x.date);
    tot+=Number(x.amount)||0;
  });
  var out=[]; for(var k in m){ m[k].v=r2(m[k].v); out.push(m[k]); }
  out.sort(function(a,b){ return b.v-a.v; });
  return { list:out, total:r2(tot), rows:L };
}
function expGroups(){
  var R=periodRange(PERIOD), G=catsOf(R);
  var h='<div class="grid">'
   + kpiT('exp','مجموع المصاريف', usd(G.total),null,'wallet')
   + kpi('عدد التصنيفات', G.list.length,null,null,'chart')
   + kpi('عدد الحركات', G.rows.length,null,null,'sheet')
   + kpi('أكبر تصنيف', G.list.length?esc(G.list[0].c):'—',null,
       G.list.length?('$'+money(G.list[0].v)):null,'debt')
   + '</div>' + sec('التصنيفات', G.list.length+' تصنيف',null,null,'chart');
  if(!G.list.length) return h+'<div class="card">'
    + emp('wallet','لا توجد مصاريف في هذه الفترة','غيّر المدة من الأعلى أو أضف مصروفاً من زر +')+'</div>';
  h+=G.list.map(function(g){
    var pctv=G.total?Math.round(g.v/G.total*100):0;
    var open=!!EXPO[g.c];
    var body='';
    if(open){
      var rows=G.rows.filter(function(x){
        return (str(x.cat).trim()||'بدون تصنيف')===g.c; }).slice().reverse();
      body='<div class="rows">'+rows.map(function(x){
        return '<button class="r" onclick="rowMenu(\'exp\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg(catIcon(x.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
          + '<div class="s">'+dmy(x.date)+'</div></div>'
          + '<div class="a out">−$'+money(x.amount)+'</div></button>'; }).join('')+'</div>'
        + '<div class="cdef"><span>'+g.n+' حركة · '+pctv+'٪ من مصاريف الفترة</span>'
        + '<button type="button" onclick="expCat(\'' +esc(g.c)+ '\')">اعرض حركة هذا التصنيف</button></div>';
    }
    return '<div class="cgrp">'
      + '<button class="cgh" type="button" onclick="expTog(\'' +esc(g.c)+ '\')">'
      + '<div class="chip">'+svg(catIcon(g.c))+'</div>'
      + '<div class="cgn"><b>'+esc(g.c)+'</b><span>'+g.n+' حركة · آخرها '+dmy(g.last)+'</span></div>'
      + '<div class="cga">−$'+money(g.v)+'</div>'
      + '<div class="cgc">'+(open?'▾':'‹')+'</div></button>'
      + '<div class="cgbar"><i style="width:'+pctv+'%"></i></div>'
      + body + '</div>';
  }).join('');
  return h;
}
/* ── صفحة حركة تصنيف واحد ── */
var CAT1='';
function expCat(c){ CAT1=c; VIEW='cat1'; render(); window.scrollTo(0,0); }
function scrCat1(){
  var c=CAT1;
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'exp\')">‹ المصاريف</button>';
  var all=(ST.expenses||[]).filter(function(x){
    return (str(x.cat).trim()||'بدون تصنيف')===c; });
  if(!all.length) return back+'<div class="card">'
    + emp('wallet','لا يوجد حركات على «'+c+'»','قد تكون حُذفت أو تغيّر تصنيفها')+'</div>';
  var R=periodRange(PERIOD);
  var L=all.filter(function(x){ return inRx(x,R); })
           .slice().sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
  var per=r2(L.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var lifetime=r2(all.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var before=r2(lifetime-per);
  var avg=L.length?r2(per/L.length):0;
  var h=back+periodBar();
  h+='<div class="grid">'
   + kpiT('exp','مصاريف الفترة', usd(per),null,'wallet')
   + kpi('عدد الحركات', L.length,null,null,'sheet')
   + kpi('متوسط الحركة', L.length?usd(avg):'—',null,null,'scale')
   + kpi('قبل الفترة', usd(before),null,null,'cal')
   + kpi('الرصيد الأخير', usd(lifetime),null,'من أول يوم لآخر الفترة','chart')
   + kpi('حصته من الفترة', catShare(R,c)+'٪',null,null,'debt')
   + '</div>';
  h+=sec('الحركة بالتسلسل', c,null,null,catIcon(c));
  if(!L.length) return h+'<div class="card">'
    + emp('cal','لا توجد حركة في هذه المدة','جرّب مدة أوسع من الأعلى')+'</div>';
  var run=0;
  h+='<div class="card"><div class="rows">'+L.map(function(x){
    run=r2(run+(Number(x.amount)||0));
    return '<button class="r" onclick="rowMenu(\'exp\',\'' +esc(x.id)+ '\')">'
      + '<div class="chip">'+svg(catIcon(c))+'</div>'
      + '<div class="m"><div class="t">'+esc(x.desc||'—')+'</div>'
      + '<div class="s">'+dmy(x.date)+' · تراكمي '+usdi(run)+'</div></div>'
      + '<div class="a out">−$'+money(x.amount)+'</div></button>'; }).join('')
   + '</div></div>';
  return h;
}
function catShare(R,c){
  var tot=0, mine=0;
  (ST.expenses||[]).forEach(function(x){
    if(!inRx(x,R)) return;
    var v=Number(x.amount)||0; tot+=v;
    if((str(x.cat).trim()||'بدون تصنيف')===c) mine+=v;
  });
  return tot?Math.round(mine/tot*100):0;
}
/* ═════════════════ المبيعات ═════════════════ */
function scrSal(){
  var R=periodRange(PERIOD);
  var h=periodBar()+baseBar()+searchBar('ابحث عن زبون أو نوع…',false);
  if(ST.ordSsId) h+='<div style="margin-bottom:10px"><button class="btn" style="width:100%" onclick="openOrdImport()">\u2b07 استيراد بيعات من برنامج الطلبيات</button></div>';
  var L=ST.sales.filter(function(s){ return inRx(s,R) && match(s,['customer','item','id']); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var t={agr:0,dv:0,prf:0,got:0,lft:0,rem:0,doz:0,dl:0,estN:0,bareN:0,prfV:0};
  L.forEach(function(s){ var c=saleCalc(s);
    t.agr+=(c.agr||0); t.dv+=(c.dv||0); t.got+=c.got;
    /* الربح: المسجّل إذا في كلفة، والتقديري إذا الكلفة ناقصة.
       البيعة التي ما لها ولا أساس تُستبعد من البسط والمقام سوا. */
    if(c.prfU!=null){ t.prf+=c.prfU; t.prfV+=(c.dv||0); if(c.est) t.estN++; }
    else if(c.dv!=null) t.bareN++;
    t.lft+=(c.lft||0); t.rem+=(c.rem||0); t.doz+=(c.doz||0); t.dl+=c.dl; });
  t.prf=r2(t.prf);
  var tmg = t.prfV>0 ? Math.round(t.prf/t.prfV*100) : null;
  h+='<div class="grid">'
   + kpiT('salN','عدد البيعات', L.length,null,'sal')
   + kpiT('dlvV','قيمة المسلّم',usd(t.dv),null,'truck')
   + kpiT('profit','الربح',usd(t.prf), t.prf>=0?'pos':'neg','chart')
   + kpiT('marg','هامش الربح', (tmg==null?'—':tmg+'٪'),
          (tmg==null?'':(tmg>=15?'pos':(tmg>=0?'amb':'neg'))),'chart')
   + kpiT('dues','الباقي',usd(t.lft), t.lft>0?'neg':'','debt')
   + kpiT('remQ','باقي للتسليم', qty(t.rem)+' دزينة', t.rem>0?'amb':'','box')
   + kpiT('agrV','المتفق عليه',usd(t.agr),null,'obl')
   + '</div>';
  if(t.estN||t.bareN){
    h+='<div class="card note" style="border-right:3px solid var(--amb)">'
     + '<div style="font-weight:800;margin-bottom:4px">كلفة ناقصة ببعض البيعات</div>'
     + '<div style="font-size:13px;line-height:1.9">'
     + (t.estN?('<b>'+t.estN+' بيعة</b> لم تُكتب كلفة دزينتها — حسبتُ ربحها '
        + 'بمتوسط كلفة مبيعاتك المسجّلة، فالرقم أعلاه تقديري لهذه البيعات.<br>'):'')
     + (t.bareN?('<b>'+t.bareN+' بيعة</b> لا يوجد لها أي أساس كلفة — أزلتها من '
        + 'حساب الربح والهامش كلياً بدلاً من احتساب ربحها كاملاً خطأً.<br>'):'')
     + '<span style="opacity:.8">لتصحيح الرقم: افتح البيعة ← تعديل ← اكتب كلفة الدزينة.</span>'
     + '</div></div>';
  }
  h+=sec('البيعات', L.length+' سجل',null,null,'sal');
  if(!L.length) return h+'<div class="card"><div class="empty">لا يوجد بيعات مطابقة</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(s){
    var c=saleCalc(s);
    return '<button class="r" type="button" data-open="sal1:'+esc(s.id)+'">'
      + '<div class="chip">'+svg(saleIcon(s.item))+'</div>'
      + '<div class="m"><div class="t">'+esc(s.customer||'—')+'</div>'
      + '<div class="s"><span class="tag">#'+esc(s.id)+'</span>'+esc(saleLabel(s))
      + (c.rem>0?' · باقي تسليم '+qty(c.rem):'')+'</div></div>'
      + '<div class="x"><div class="a">'+(c.dv==null?'—':usd(c.dv))+'</div>'
      + '<div class="s">'+(c.lft==null?'—':(c.lft>0?'باقي '+usdi(c.lft):'مسدّدة'))+'</div></div>'
      + '</button>';
  }).join('')+'</div></div>';
  return h;
}
/* ═════════════════ الزبائن ═════════════════ */
/* شريط قوائم كبير — كل قائمة نافذة فيها أيقونة واسم واضح، وبيضل مكانه فوق */
function bigSeg(scr,cur,items){
  return '<div class="bseg">'+items.map(function(it){
    return '<button type="button" class="bsg'+(it[0]===cur?' on':'')+'"'
      + ' onclick="setSeg(\'' +scr+ '\',\'' +it[0]+ '\')">'
      + '<i class="bsi">'+svg(it[1],1.7)+'</i>'
      + '<span class="bst">'+esc(it[2])+'</span>'
      + (it[3]?('<span class="bss">'+esc(it[3])+'</span>'):'')
      + '</button>'; }).join('')+'</div>';
}
function scrCust(){
  var sub=SEG.cust||'led';
  var nCust=ledger(null).length,
      nPay=(ST.payments||[]).length,
      nPri=(ST.priors||[]).length;
  var nMp=(ST.merchPays||[]).length;
  var h=bigSeg('cust',sub,[
    ['led','sheet','السجل', nCust+' زبون'],
    ['pay','cash','الدفعات', nPay+' دفعة'],
    ['mpay','wallet','دفعات الموردين', nMp+' دفعة'],
    ['pri','debt','ذمم خارجية', nPri+' ذمة']
  ]);
  if(sub==='led') return h+periodBar('الأرصدة تراكمية')+searchBar('ابحث عن زبون…',false)+ledBlock();
  if(sub==='mpay') return h + periodBar() + baseBar()
    + searchBar('ابحث عن مورّد…',false) + mpayBlock();
  return h + periodBar() + baseBar() + searchBar('ابحث عن زبون…',false) + listBlock(sub);
}
/* ══════════ دفعات الموردين — كلها بمكان واحد ══════════ */
function mpayBlock(){
  var R=periodRange(PERIOD);
  var L=(ST.merchPays||[]).filter(function(x){
      return inRx(x,R) && match(x,['merchant','method','note']); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var tU=0, tS=0;
  L.forEach(function(x){
    var _sg=mpIn(x)?-1:1;
    if(str(x.cur)==='ل.س') tS+=_sg*(Number(x.amount)||0); else tU+=_sg*(Number(x.amount)||0); });
  /* الذمم المفتوحة على كل الموردين */
  var open=yinvBatches(null).filter(function(b){ return b.left>0.005; });
  var owe=0; open.forEach(function(b){ owe+=b.left; });

  var h='<div class="grid">'
   + kpi('دفعت بالفترة', usd(r2(tU)), null, L.length+' دفعة','wallet')
   + (tS?kpi('منها بالسوري', qty(r2(tS))+' ل.س',null,null,'syp'):'')
   + kpi('باقي على الفواتير', usd(r2(owe)), owe>0.005?'neg':'pos',
         open.length+' فاتورة مفتوحة','debt')
   + '</div>';

  if(canAdd()) h+='<div class="cta" style="margin-bottom:12px">'
   + '<button class="btn" onclick="openM(\'mpay\')">'+svg('cash')
   + 'دفعة لمورّد</button>'
   + '<button class="btn g" onclick="openM(\'mpay\',null,{dir:\'قبضت منه\'})">'+svg('cash')
   + 'قبض من مورّد</button></div>';

  if(open.length){
    h+=sec('فواتير مفتوحة', open.length+' فاتورة',null,null,'sheet')
     + '<div class="card"><div class="rows">'
     + open.slice(0,10).map(function(b){
         return '<div class="r">'
          + '<div class="chip">'+svg('sheet')+'</div>'
          + '<div class="m"><div class="t">'+esc(str(b.o.merchant))+'</div>'
          + '<div class="s">'+dmy(b.o.date)+' · فاتورة '+usd(b.tot)
          +   ' · دفعت '+usd(b.paid)+'</div>'
          + (canAdd()
             ? ('<div class="pkacts" style="margin-top:6px">'
                + '<button type="button" class="bkb on" onclick="openM(\'mpay\',null,'
                +  '{merchant:\''+esc(str(b.o.merchant)).replace(/'/g,"\\'")+'\','
                +  'invId:\''+esc(b.o.id)+'\'})">سدّد '+usd(b.left)+'</button></div>')
             : '')
          + '</div>'
          + '<div class="x"><div class="a out">'+usd(b.left)+'</div>'
          + '<div class="s">باقي</div></div></div>';
       }).join('')+'</div></div>';
  }

  h+=sec('الدفعات', L.length+' دفعة',null,null,'wallet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY?'لا يوجد دفعات مطابقة':'لا توجد دفعات للموردين في هذه الفترة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var iv=str(x.invId).trim();
    return '<button class="r" type="button" data-open="row:mpay:'+esc(x.id)+'">'
     + '<div class="chip">'+svg('cash')+'</div>'
     + '<div class="m"><div class="t">'+esc(str(x.merchant)||'مورّد')+'</div>'
     + '<div class="s">'+dmy(x.date)+' · '+(mpIn(x)?'قبضت منه · ':'')+(iv?'على فاتورة':'على الحساب')
     +   (x.method?(' · '+esc(str(x.method))):'')
     +   (str(x.cur)==='ل.س'?(' · '+qty(Number(x.amount)||0)+' ل.س'):'')+'</div></div>'
     + '<div class="x"><div class="a '+(mpIn(x)?'in':'out')+'">'+(mpIn(x)?'+':'−')+usd(Math.abs(mpUsd(x)))+'</div>'
     + '<div class="s">'+(str(x.cur)==='ل.س'?'بالسوري':'بالدولار')+'</div></div></button>';
  }).join('')+'</div></div>';
}
function ledBlock(){
  var R=periodRange(PERIOD);
  var L=ledger(R).filter(function(r){ return !QUERY || match({n:r.name},['n']); });
  var t=L.reduce(function(a,r){ a.pri+=r.pri; a.agrQ+=r.agrQ; a.dlvQ+=r.dlvQ;
    a.dlvV+=r.dlvV; a.paid+=r.paid; a.remQ+=r.remQ; a.left+=r.left; return a; },
    {pri:0,agrQ:0,dlvQ:0,dlvV:0,paid:0,remQ:0,left:0});
  var h='<div class="grid">'
    + kpiT('dues','مجموع ديون الزبائن',usd(t.left), t.left>0?'neg':'','debt')
    + kpiT('remQ','باقي للتسليم', qty(t.remQ)+' دزينة', t.remQ>0?'amb':'','box')
    + kpiT('pay','المقبوض بالفترة',usd(t.paid),null,'cash')
    + kpiT('custN','عدد الزبائن', L.length,null,'cust')
    + '</div>' + sec('سجل الزباين',null,null,null,'cust');
  if(!L.length) return h+'<div class="card"><div class="empty">لا يوجد زبائن مطابقين</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(r){
    var bits=[];
    if(r.dlvQ)   bits.push('مسلّم '+qtyi(r.dlvQ));
    if(r.paid)   bits.push('مقبوض '+usdi(r.paid));
    if(r.pri)    bits.push('سابق '+usdi(r.pri));
    if(r.remQ>0) bits.push('باقي تسليم '+qtyi(r.remQ));
    return '<button class="r" type="button" data-open="cust:'+esc(r.name)+'"'
      + ' onclick="openCust(this.getAttribute(\'data-open\').slice(5))">'
      + '<div class="chip">'+svg('cust')+'</div>'
      + '<div class="m"><div class="t">'+esc(r.name)+'</div>'
      + '<div class="s">'+(bits.length?bits.join(' · '):'لا توجد حركة في هذه الفترة')+'</div></div>'
      + '<div class="x"><div class="a '+(r.left>0?'out':(r.left<0?'in':''))+'">'
      + usd(r.left)+'</div><div class="s">'
      + (r.left<0?'له رصيد':'الباقي عليه')+'</div></div></button>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">مسلّم '+qtyi(t.dlvQ)+' · مقبوض '+usdi(t.paid)
  + (t.remQ>0?' · باقي تسليم '+qtyi(t.remQ):'')+'</div></div>'
  + '<div class="x"><div class="a '+(t.left>0?'out':'')+'">'+usd(t.left)+'</div>'
  + '<div class="s">مجموع الديون</div></div></div>'
  + '</div></div>';
  return h;
}
/* ═════════════════ قائمة سجلات عامة ═════════════════ */
function listBlock(key){
  var F=FORMS[key], R=periodRange(PERIOD), dated=(key!=='pri');
  var SF={ cap:['from','method','note'], exp:['desc','cat'], syp:['desc'],
           pay:['customer','method','note'], pri:['customer'] }[key];
  var L=ST[F.list].filter(function(x){
    if(dated && !inRx(x,R)) return false;
    if(key==='exp' && CATF && x.cat!==CATF) return false;
    return match(x,SF);
  });
  /* الترتيب بالتاريخ فعلياً — ليس ترتيب الإدخال بالشيت.
     قبل هكذا كنا منعكس القائمة وبس، فلو سجّل مصروف بتاريخ قديم
     بعد واحد جديد كان يطلع بالمكان الغلط. والأساس المختار
     (تاريخ العملية / تاريخ الإضافة) هو الذي يحدّد الترتيب. */
  if(dated){
    var _ord={}; L.forEach(function(x,i){ _ord[String(x.id)]=i; });
    L.sort(function(a,b){
      var c=str(recDate(b)).localeCompare(str(recDate(a)));
      if(c!==0) return c;
      return (_ord[String(b.id)]||0)-(_ord[String(a.id)]||0);
    });
  }
  var sum=r2(L.reduce(function(a,x){ return a+(Number(x.amount)||0); },0));
  var eq=(key==='syp')?r2(L.reduce(function(a,x){ return a+(x.rate?(x.amount||0)/x.rate:0); },0)):null;
  var TT={ cap:'مجموع الوارد', exp:'مجموع المصاريف', syp:'مجموع المصاريف (ل.س)',
           pay:'مجموع المقبوض', pri:'مجموع الذمم' };
  var DK={ cap:'cap', exp:'exp', syp:'syp', pay:'pay', pri:'dues' }[key];
  var h='<div class="grid">'
    + (DK?kpiT(DK,TT[key], (key==='syp'?qty(sum):usd(sum)))
        :kpi(TT[key], (key==='syp'?qty(sum):usd(sum))))
    + (eq!=null?kpiT('syp','المعادل بالدولار',usd(eq)):'')
    + kpi('عدد السجلات', L.length)
    + (dated?'':kpi('ملاحظة','—',null,'هذه الصفحة بلا تواريخ — تظهر كاملة دائماً'))
    + '</div>' + sec('السجلات', L.length+' سجل');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY||CATF?'لا يوجد سجلات مطابقة':(dated?'لا توجد سجلات في هذه الفترة':'لا يوجد سجلات بعد'))
    + '</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var o=recRow(key,x), tmp=isTmp(x.id);
    /* الذمم لها سطر خاص فيه زر تسكير — وما ينفع زر جوّا زر */
    if(key==='pri'){
      var st=custStats(str(x.customer)), open=(st.left>0.005);
      return '<div class="r">'
       + '<div class="chip">'+svg(o.ic)+'</div>'
       + '<button class="lnk" style="flex:1;min-width:0;text-align:right" '
       +   'onclick="rowMenu(\'pri\',\''+esc(x.id)+'\')">'
       +   '<div class="t">'+esc(o.t)
       +     (open?'':' <span class="pill">مسدَّدة ✓</span>')+'</div>'
       +   '<div class="s">'+esc(o.s)+(tmp?' ·  يُحفظ':'')
       +     (open?(' · باقي عليه '+usd(st.left)):'')+'</div></button>'
       + (open&&!tmp&&canEdit()
          ? ('<button class="bkb on" style="flex-shrink:0" onclick="priClose(\''
             +esc(x.id)+'\')">سُدّدت</button>')
          : '')
       + '<div class="a">'+o.amt+'</div></div>';
    }
    var act=(key==='pay')?('data-open="pay1:'+esc(x.id)+'"')
                        :('onclick="rowMenu(\''+key+'\',\''+esc(x.id)+'\')"');
    return '<button class="r" type="button" '+act+'>'
      + '<div class="chip">'+svg(o.ic)+'</div>'
      + '<div class="m"><div class="t">'+esc(o.t)+'</div><div class="s">'+esc(o.s)
      + (tmp?' ·  يُحفظ':'')+'</div></div>'
      + '<div class="a '+(o.dir>0?'in':(o.dir<0?'out':''))+'">'+o.amt+'</div></button>';
  }).join('')+'</div></div>';
}

/* ══════════ إغلاق ذمة خارجية ══════════
   تسجّل دفعة «على الحساب» باسم الزبون بقيمة الباقي عليه — يعني
   المصاري تدخل صندوقك فعليًا كما صار بالواقع. لا نحذف الذمة
   ولا منغيّرها: بتضل بالسجل، وبيصير مقابلها دفعة. */
function priClose(id){
  var x=findRec('pri',id); if(!x) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var n=str(x.customer).trim();
  var st=custStats(n), amt=r2(st.left);
  if(!(amt>0.005)){ toast('حساب هذا الزبون مسدَّد أصلاً'); return; }
  var own=r2(Number(x.amount)||0);
  if(!window.confirm('إغلاق ذمة ' + n + '\n\n'
    + 'ستُسجَّل دفعة «على الحساب» بقيمة ' + money(amt) + ' دولار.\n'
    + (Math.abs(amt-own)>0.005
       ? ('ملاحظة: الذمة ' + money(own) + ' فقط الباقي عليه ' + money(amt)
          + ' (فيها بيعات أيضاً) — سيُسجَّل الباقي كاملاً.\n')
       : '')
    + '\nتبقى الذمة في السجل، وتُسجَّل مقابلها دفعة.\n\nهل أنت متأكد؟')) return;
  var rec={ date:today(), customer:n, saleId:null, amount:amt,
            method:'', note:'تسديد ذمة سابقة' };
  var tmp=localAdd('pay',rec);
  undoPush({act:'add',key:'pay',id:tmp,lab:'تسديد ذمة '+n});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'pay',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('سُجّلت دفعة '+usd(amt)+' ✓');
}
function recRow(key,x){
  if(key==='cap') return {ic:'cap',t:x.from||'—',
    s:(str(x.partner).trim()?(str(x.partner).trim()+' · '):'')
      +dmy(x.date)+(x.method?' · '+x.method:''), amt:'+$'+money(x.amount), dir:1};
  if(key==='exp') return {ic:catIcon(x.cat),t:x.desc||'—',
    s:dmy(x.date)+' · '+(x.cat||'بدون تصنيف'), amt:'−$'+money(x.amount), dir:-1};
  if(key==='syp') return {ic:'syp',t:x.desc||'—',
    s:dmy(x.date)+' · ل.س '+qty(x.amount)+' · سعر '+qty(x.rate),
    amt:(x.rate?'−$'+money(x.amount/x.rate):'—'), dir:-1};
  if(key==='pay'){
    var sl=null;
    if(x.saleId!=null) for(var i=0;i<ST.sales.length;i++)
      if(String(ST.sales[i].id)===String(x.saleId)){ sl=ST.sales[i]; break; }
    return {ic:'cust',t:x.customer||'—',
      s:dmy(x.date)+' · '+(sl?saleLabel(sl):'على الحساب'+(x.note?(' · '+x.note):''))+paySypTxt(x),
      amt:'+$'+money(x.amount), dir:1};
  }
  return {ic:'pri',t:x.customer||'—', s:'ذمة خارجية', amt:usd(x.amount), dir:0};
}
/* لمس الصف يفتح قائمة تعديل/حذف — أنضف من زرّين صغار بكل سطر */
function rowMenu(key,id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var rec=findRec(key,id); if(!rec) return;
  var o;
  if(key==='sal')        o={t:rec.customer||'بيعة', s:'#'+rec.id+' · '+saleLabel(rec)};
  else if(key==='obl'){  var c=oblCalc(rec);
                         o={t:rec.title, s:'باقي '+usd(c.left)+' من '+usd(c.total)
                            +(c.next?' · القسط القادم '+dmy(c.next):' · مسدّدة')}; }
  else if(key==='opay'){ var ob=oblById(rec.oblId);
                         o={t:(ob?ob.title:'قسط'), s:dmy(rec.date)+' · '+usd(rec.amount)}; }
  else if(key==='note')  o={t:rec.title, s:(rec.folder?rec.folder+' · ':'')+dmy(rec.date)};
  else if(key==='task')  o={t:rec.title, s:(rec.prio||'')+(rec.due?' · '+dmy(rec.due):'')};
  else if(key==='merch') o={t:rec.name, s:rec.phone||rec.address||''};
  else if(key==='fx')    o={t:(fxOut(rec)?'دولار ← سوري':'سوري ← دولار'),
                            s:dmy(rec.date)+' · '+usd(rec.usd)+' · '+qty(fxSyp(rec))+' ل.س'};
  else if(key==='mat')   o={t:rec.name||'مادة',
                            s:str(rec.cat)+' · '+qty(matStock(rec.id).now)+' '+str(rec.unit)};
  else if(key==='mmov'){ var mm=findRec('mat',rec.matId);
                         o={t:(mm?str(mm.name):'حركة'),
                            s:str(rec.dir)+' · '+qty(rec.qty)+' · '+dmy(rec.date)}; }
  else if(key==='pack')  o={t:str(rec.shop)+' · '+pkItem(rec),
                            s:str(rec.dir)+' · '+qty(rec.dozens)+' دزينة · '+dmy(rec.date)};
  else if(key==='prod')  o={t:goodsKey(rec),
                            s:str(rec.dir)+' · '+qty(rec.dozens)+' دزينة · '+dmy(rec.date)};
  else if(key==='cst')   o={t:rec.name||'كلفة',
                            s:(rec.type||'')+' · كلفة $'+Number(rec.total||0).toFixed(4)};
  else                   o=recRow(key,rec);
  var extra='';
  if(key==='obl') extra='<button onclick="closeM();openM(\'opay\')">'+svg('cap')
    +'<span>تسجيل دفعة قسط</span></button>';
  if(key==='sal') extra='<button onclick="closeM();openInv(\''+esc(id)+'\')">'+svg('pdf')
    +'<span>إصدار فاتورة</span></button>';
  if(key==='pay'){
    extra='<button onclick="closeM();openRcpt(\'pay\',\''+esc(id)+'\')">'
      +svg('pdf')+'<span>إصدار وصل استلام</span></button>';
    if(isOnAcct(rec)){
      var sp=acctSplit(rec);
      o.s += ' · على الحساب';
      extra += '<button onclick="closeM();acctShow(\''+esc(id)+'\')">'+svg('chart')
        + '<span>اعرض كيف وُزّعت ('+sp.lines.length+' بيعة)</span></button>';
    }
  }
  if(key==='pack'){
    extra='<button onclick="closeM();openRcpt(\'pack\',\''+esc(id)+'\')">'
      +svg('pdf')+'<span>إصدار وصل</span></button>';
    /* التسكير بلا استلام صار هنا — بعيد عن الأزرار السريعة حتى
       لا ينضغط عن طريق الخطأ بدل «استلمت الكل». */
    if(!pkOut(rec) && str(rec.done)!=='إيه'){
      var bb=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
      if(bb && bb.open) extra+='<button onclick="closeM();pkShut(\''+esc(id)+'\')">'
        +svg('out')+'<span>إغلاق دون استلام (لن تعود)</span></button>';
    }
  }
  /* الكلف تُعدَّل بالحاسبة نفسها، ليس بنموذج */
  var editBtn = (key==='cst')
    ? '<button onclick="closeM();loadCost(\''+esc(id)+'\')">'+svg('edit')
      +'<span>افتحها بالحاسبة وعدّلها</span></button>'
    : '<button onclick="closeM();openM(\''+key+'\',\''+esc(id)+'\')">'+svg('edit')
      +'<span>تعديل</span></button>';
  var can=canEdit();
  $('modal').innerHTML='<h3>'+esc(o.t)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">'+esc(o.s)+'</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + extra
    + (can ? (editBtn
        + '<button onclick="closeM();del(\''+key+'\',\''+esc(id)+'\')" style="color:var(--red)">'
        + svg('del')+'<span>حذف</span></button>') : '')
    + '</div>'
    + (can?'':('<div class="fhint" style="margin-top:10px">حسابك لا يملك صلاحية التعديل أو الحذف — '
        + 'راجع صاحب الصلاحية الكاملة.</div>'))
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}
/* نافذة توري توزيع دفعة على الحساب */
function acctShow(id){
  var rec=findRec('pay',id); if(!rec) return;
  var sp=acctSplit(rec);
  $('modal').innerHTML='<h3>توزيع الدفعة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'
    +   esc(str(rec.customer))+' · '+dmy(rec.date)+' · '+usd(rec.amount)+'</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85;margin-bottom:12px">'
    +   'الدفعة محفوظة سطراً واحداً كما تمّت. ويُحتسب التوزيع تلقائياً بالتناسب '
    +   'على البيعات التي عليها باقٍ، ويُعاد الحساب كلما تغيّر شيء.'
    + '</div>'
    + (sp.lines.length
       ? ('<div style="background:var(--card2);border:1px solid var(--line);border-radius:10px;'
          + 'padding:11px">'+sp.lines.map(function(x){
             return '<div style="display:flex;justify-content:space-between;gap:10px;'
               + 'font-size:13px;padding:5px 0;border-bottom:1px solid var(--line)">'
               + '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;'
               +   'white-space:nowrap">'+esc(x.lab)+'</span>'
               + '<span style="direction:ltr;font-weight:700;white-space:nowrap">'
               +   usd(x.v)+'</span></div>'; }).join('')
          + '</div>')
       : '<div class="empty">لا توجد بيعات عليها باقٍ — الدفعة رصيد زائد للزبون</div>')
    + (sp.extra>0.004
       ? ('<div class="fhint" style="color:var(--amb);margin-top:9px">'
          + usd(sp.extra)+' منها زائدة عن كامل الباقي — تبقى رصيداً له.</div>')
       : '')
    + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}

/* ═════════════════ صفحة مفردة (رأس المال) ═════════════════ */
function scrOne(key){
  return backBar() + periodBar() + baseBar() + searchBar('ابحث…',false) + listBlock(key);
}
function backBar(){
  return '<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="navBack()">‹ رجوع</button>';
}
/* ═════════════════ الملخص التفصيلي ═════════════════ */
function scrSum(){
  var R=periodRange(PERIOD), f=flows(R), b=balances();
  var h=backBar()+periodBar('كل رقم قابل للضغط — يُظهر لك العمليات التي كوّنته');
  h+=sec('حركة الفترة',null,null,null,'chart')+'<div class="grid">'
   + kpiT('cap','الوارد لرأس المال',usd(f.cap),null,'cap')
   + kpiT('pay','المقبوض من الزبائن',usd(f.pay),null,'cust')
   + kpiT('income','إجمالي الوارد',usd(f.income),null,'cap')
   + kpiT('exp','مصاريف بالدولار',usd(f.exp),null,'cash')
   + kpiT('syp','مصاريف بالسوري (بالدولار)',usd(f.syp),null,'syp')
   + kpiT('allExp','إجمالي المصاريف',usd(f.allExp),null,'exp')
   + '</div>';
  h+=sec('بيعات الفترة')+'<div class="grid">'
   + kpiT('dlvV','قيمة البضاعة المسلّمة',usd(f.dlvV),null,'truck')
   + kpiT('dlvC','كلفة البضاعة المسلّمة',usd(f.dlvC),null,'box')
   + kpiT('profit','الربح',usd(f.profit), f.profit>=0?'pos':'neg','chart')
   + kpiT('agrV','إجمالي المتفق عليه',usd(f.agrV),null,'obl')
   + '</div>';
  h+=sec('تفصيل المصاريف بالدولار',null,null,null,'exp')+'<div class="card">'+chartCats(R)+'</div>';
  h+=sec('أرصدة','حتى اليوم — لا تتأثر بالفترة')+'<div class="grid">'
   + kpiT('cash','سيولة الدولار',usd(b.usd), b.usd>=0?'pos':'neg','wallet')
   + kpiT('csyp','سيولة الليرة', qty(b.syp)+' ل.س', b.syp>=0?'pos':'neg','syp')
   + kpiT('dues','الباقي على الزبائن (ذمم)',usd(b.dues), b.dues>0?'neg':'','debt')
   + (function(){ var M=mpTotals(null);
       return M.left>0.005
         ? kpiT('mowe','الباقي عليّ للموردين', usd(M.left),'neg','debt')
         : ''; })()
   + kpiT('remQ','باقي للتسليم (دزينات)', qty(b.remQ), b.remQ>0?'amb':'','box')
   + kpiT('undeliv','قيمة الباقي للتسليم',usd(b.undeliv), b.undeliv>0?'amb':'','obl')
   + kpi('سعر الدولار', Number(ST.rate).toLocaleString('en-US'))
   + '</div>';
  h+=sumAnalysis(R,f,b);
  return h;
}

/* ═══ التحليل التجاري — النِسب الذي تقول إذا المعمل ماشي صح ═══ */
function anaCalc(R){
  var f=flows(R), b=balances(), a={};
  a.rev=f.dlvV; a.cogs=f.dlvC; a.gross=r2(f.dlvV-f.dlvC);
  a.gm = f.dlvV>0 ? r2(a.gross/f.dlvV*100) : null;      /* هامش الربح الإجمالي */
  a.opex=r2(f.allExp);
  a.net=r2(a.gross-a.opex);
  a.nm = f.dlvV>0 ? r2(a.net/f.dlvV*100) : null;
  /* نقطة التعادل: كم يجب تبيع بالشهر لتغطّي مصاريفك */
  a.be = (a.gm && a.gm>0) ? r2(a.opex/(a.gm/100)) : null;
  /* الدزينات والأسعار */
  var doz=0, val=0, cst=0, n=0, cust={}, item={};
  (ST.sales||[]).forEach(function(x){
    if(!inRx(x,R)) return;
    var c=saleCalc(x); n++;
    doz+=c.dl; if(c.dv!=null) val+=c.dv; if(c.dc!=null) cst+=c.dc;
    var cn=str(x.customer)||'بلا اسم';
    if(!cust[cn]) cust[cn]={n:cn,v:0,p:0,q:0};
    cust[cn].v+=(c.dv||0); cust[cn].p+=(c.prf||0); cust[cn].q+=c.dl;
    var it=str(x.item)||'بلا نوع';
    if(!item[it]) item[it]={n:it,v:0,p:0,q:0};
    item[it].v+=(c.dv||0); item[it].p+=(c.prf||0); item[it].q+=c.dl;
  });
  a.doz=r2(doz); a.saleN=n;
  a.avgPrice = doz>0 ? r4(val/doz) : null;              /* متوسط سعر الدزينة */
  a.avgCost  = doz>0 ? r4(cst/doz) : null;
  a.avgProfit= (a.avgPrice!=null&&a.avgCost!=null) ? r4(a.avgPrice-a.avgCost) : null;
  a.avgSale  = n>0 ? r2(val/n) : null;
  a.costPerDoz = doz>0 ? r4(a.opex/doz) : null;         /* حصة الدزينة من المصاريف */
  a.trueProfit = (a.avgProfit!=null&&a.costPerDoz!=null)
                 ? r4(a.avgProfit-a.costPerDoz) : null; /* ربح الدزينة بعد كل شيء */
  function top(m){ var L=[]; for(var k in m) L.push(m[k]);
    L.forEach(function(x){ x.v=r2(x.v); x.p=r2(x.p); x.q=r2(x.q); });
    L.sort(function(x,y){ return y.v-x.v; }); return L; }
  a.cust=top(cust); a.item=top(item);
  /* تركّز الزبائن — كم بالمية من مبيعاتك عند أكبر زبون */
  a.conc = (val>0 && a.cust.length) ? r2(a.cust[0].v/val*100) : null;
  /* التحصيل: قبضت قديش من الذي سلّمتُه */
  a.collect = f.dlvV>0 ? r2(f.pay/f.dlvV*100) : null;
  a.dues=b.dues;
  /* دوران المصاريف بالتصنيف */
  a.byCat=f.byCat;
  a.days = R ? Math.max(1, Math.round((new Date(R.to)-new Date(R.from))/86400000)+1) : null;
  a.burn = a.days ? r2(a.opex/a.days) : null;           /* حرق يومي */
  a.runway = (a.burn>0) ? Math.floor(b.usd/a.burn) : null;
  return a;
}
function anaRow(lab,val,note,cls){
  return '<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="min-width:0"><div style="font-size:13.5px;font-weight:650">'+lab+'</div>'
    + (note?('<div style="font-size:11.5px;color:var(--mut);line-height:1.7;margin-top:2px">'
        +esc(note)+'</div>'):'')
    + '</div><div style="font-size:15px;font-weight:800;direction:ltr;white-space:nowrap'
    + (cls==='pos'?';color:var(--grn)':(cls==='neg'?';color:var(--red)':''))+'">'
    + val+'</div></div>';
}
function sumAnalysis(R,f,b){
  var a=anaCalc(R);
  var h=sec('التحليل — ربحية','هامش الربح وكم تجني من كل دزينة',null,null,'chart')
   + '<div class="card pad">'
   + anaRow('هامش الربح الإجمالي', a.gm==null?'—':(a.gm+'٪'),
       'قيمة المسلّم ناقص كلفتها، نسبة من المبيعات', a.gm>=25?'pos':(a.gm==null?'':'neg'))
   + anaRow('صافي الربح بعد المصاريف', usd(a.net),
       'الربح الإجمالي ناقص كل مصاريف الفترة', a.net>=0?'pos':'neg')
   + anaRow('هامش الصافي', a.nm==null?'—':(a.nm+'٪'), 'من كل دولار مبيعات', a.nm>=0?'pos':'neg')
   + anaRow('نقطة التعادل', a.be==null?'—':usd(a.be),
       'يجب أن تبيع بهذه القيمة لتغطي مصاريف الفترة بالضبط')
   + '</div>';

  h+=sec('التحليل — الدزينة','كل رقم لوحده على الدزينة الوحدة',null,null,'box')
   + '<div class="card pad">'
   + anaRow('دزينات مسلّمة', qty(a.doz)+' دزينة', a.saleN+' بيعة بالفترة')
   + anaRow('متوسط سعر البيع', a.avgPrice==null?'—':usdP(a.avgPrice),'للدزينة الوحدة')
   + anaRow('متوسط كلفة الإنتاج', a.avgCost==null?'—':usdP(a.avgCost),'خيط وسباندكس وامبلاج')
   + anaRow('ربح الدزينة قبل المصاريف', a.avgProfit==null?'—':usdP(a.avgProfit),'',
       a.avgProfit>0?'pos':'neg')
   + anaRow('حصة الدزينة من المصاريف', a.costPerDoz==null?'—':usdP(a.costPerDoz),
       'مصاريف الفترة مقسّمة على الدزينات المسلّمة')
   + anaRow('<b>ربح الدزينة الصافي</b>', a.trueProfit==null?'—':usdP(a.trueProfit),
       'هذا هو الرقم الحقيقي الذي يبقى لك من كل دزينة', a.trueProfit>0?'pos':'neg')
   + '</div>';

  h+=sec('التحليل — التحصيل والمخاطر',null,null,null,'debt')
   + '<div class="card pad">'
   + anaRow('نسبة التحصيل', a.collect==null?'—':(a.collect+'٪'),
       'كم قبضت من قيمة ما سلّمتُه في الفترة', a.collect>=80?'pos':'neg')
   + anaRow('ذمم على الزبائن', usd(a.dues), 'حتى اليوم', a.dues>0?'neg':'pos')
   + anaRow('تركّز الزبائن', a.conc==null?'—':(a.conc+'٪'),
       a.cust.length?('أكبر زبون: '+a.cust[0].n+' — كلما زاد الرقم زاد الخطر'):'',
       (a.conc!=null&&a.conc>50)?'neg':'pos')
   + anaRow('الحرق اليومي', a.burn==null?'—':usd(a.burn),'متوسط مصاريفك باليوم')
   + anaRow('الرصيد يكفي', a.runway==null?'—':(a.runway+' يوم'),
       'بسيولتك الحالية وبنفس معدّل الإنفاق', (a.runway!=null&&a.runway<30)?'neg':'pos')
   + '</div>';

  if(a.cust.length){
    h+=sec('أفضل الزبائن', 'حسب قيمة المسلّم',null,null,'cust')
     + '<div class="card"><div class="rows">'+a.cust.slice(0,6).map(function(c){
         return '<button class="r" type="button" data-open="cust:'+esc(c.n)+'">'
           + '<div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(c.n)+'</div>'
           + '<div class="s">'+qty(c.q)+' دزينة · ربح '+usd(c.p)+'</div></div>'
           + '<div class="x"><div class="a">'+usd(c.v)+'</div>'
           + '<div class="s">'+(a.rev>0?Math.round(c.v/a.rev*100):0)+'٪</div></div></button>';
       }).join('')+'</div></div>';
  }
  if(a.item.length){
    h+=sec('أفضل الأصناف','أي نوع يحقق ربحاً أكبر',null,null,'box')
     + '<div class="card"><div class="rows">'+a.item.slice(0,6).map(function(c){
         var mg=c.v>0?Math.round(c.p/c.v*100):0;
         return '<div class="r"><div class="chip">'+svg(saleIcon(c.n))+'</div>'
           + '<div class="m"><div class="t">'+esc(c.n)+'</div>'
           + '<div class="s">'+qty(c.q)+' دزينة · هامش '+mg+'٪</div></div>'
           + '<div class="x"><div class="a">'+usd(c.v)+'</div>'
           + '<div class="s">ربح '+usd(c.p)+'</div></div></div>';
       }).join('')+'</div></div>';
  }
  return h;
}
/* ═════════════════ التزامات وأقساط ═════════════════ */
function scrObl(){
  var sub=SEG.obl||'list';
  var h=backBar()
    + '<div class="seg">'
    + '<button class="'+(sub==='list'?'on':'')+'" onclick="setSeg(\'obl\',\'list\')">الالتزامات</button>'
    + '<button class="'+(sub==='pays'?'on':'')+'" onclick="setSeg(\'obl\',\'pays\')">الدفعات</button>'
    + '</div>';
  var L=ST.obligations.filter(function(o){ return match(o,['title','party','note']); });
  var t={total:0,paid:0,left:0,due:0,open:0};
  ST.obligations.forEach(function(o){
    var c=oblCalc(o);
    t.total+=c.total; t.paid+=c.paid; t.left+=c.left;
    if(c.left>0.005){ t.open++; t.due+=(Number(o.monthly)||0); }
  });
  h+='<div class="grid">'
   + kpi('المتبقّي علينا', usd(t.left), t.left>0?'neg':'')
   + kpi('أقساط الشهر', usd(t.due), t.due>0?'amb':'')
   + kpi('المدفوع', usd(t.paid))
   + kpi('التزامات شغّالة', '<bdi dir="rtl">'+t.open+' من '+ST.obligations.length+'</bdi>')
   + '</div>';
  if(sub==='pays'){
    h+=searchBar('ابحث…',false);
    var P=ST.oblPays.filter(function(x){ return match(x,['method','note']); }).slice().reverse();
    h+=sec('دفعات الأقساط', P.length+' دفعة');
    if(!P.length) return h+'<div class="card"><div class="empty">لا يوجد دفعات بعد</div></div>';
    return h+'<div class="card"><div class="rows">'+P.map(function(x){
      var o=oblById(x.oblId);
      return '<button class="r" onclick="rowMenu(\'opay\',\''+esc(x.id)+'\')">'
        + '<div class="chip">'+svg('cap')+'</div>'
        + '<div class="m"><div class="t">'+esc(o?o.title:'قسط')+'</div>'
        + '<div class="s">'+dmy(x.date)+(x.method?' · '+esc(x.method):'')+'</div></div>'
        + '<div class="a out">'+usd(-(x.amount||0))+'</div></button>';
    }).join('')+'</div></div>';
  }
  h+=searchBar('ابحث عن التزام…',false)+sec('الالتزامات', L.length+' التزام');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد التزامات مطابقة':'لا يوجد التزامات — اضغط + لإضافة اتفاقية أقساط')+'</div></div>';
  var TD=today();
  return h+'<div class="card"><div class="rows">'+L.map(function(o){
    var c=oblCalc(o), late=(c.next&&c.next<TD);
    var st = (c.left<=0.005) ? '<span class="pill ok">مسدّدة</span>'
           : (late ? '<span class="pill bad">متأخّر</span>' : '');
    return '<button class="r ob" onclick="rowMenu(\'obl\',\''+esc(o.id)+'\')">'
      + '<div class="chip">'+svg('obl')+'</div>'
      + '<div class="m"><div class="t">'+esc(o.title)+' '+st+'</div>'
      + '<div class="s">'+(o.party?esc(o.party)+' · ':'')
      + 'قسط '+usdi(o.monthly)+(c.months?(' · '+c.doneN+' من '+c.months):'')
      + (c.next?(' · القادم '+dmy(c.next)):'')+'</div>'
      + '<div class="bar" style="margin-top:7px"><i style="width:'+c.pct.toFixed(1)+'%"></i></div></div>'
      + '<div class="x"><div class="a '+(c.left>0.005?'out':'in')+'">'+usd(c.left)+'</div>'
      + '<div class="s">من '+usdi(c.total)+'</div></div></button>';
  }).join('')+'</div></div>';
}
/* ═════════════════ الملاحظات والمهام ═════════════════ */
function scrNotes(){
  var sub=SEG.notes||'task';
  var h=backBar()
    + '<div class="seg">'
    + '<button class="'+(sub==='task'?'on':'')+'" onclick="setSeg(\'notes\',\'task\')">المهام</button>'
    + '<button class="'+(sub==='note'?'on':'')+'" onclick="setSeg(\'notes\',\'note\')">الملاحظات</button>'
    + '</div>';
  if(sub==='task'){
    var T=ST.tasks.filter(function(x){ return match(x,['title','note','prio']); });
    var open=T.filter(function(x){ return !x.done; });
    var TD=today();
    var late=open.filter(function(x){ return x.due && x.due<TD; });
    h+='<div class="grid">'
      + kpi('مهام مفتوحة', open.length)
      + kpi('متأخّرة', late.length, late.length?'neg':'')
      + kpi('منفّذة', T.length-open.length,'pos')
      + '</div>' + searchBar('ابحث عن مهمة…',false);
    var PR={'مهمة جدًا':0,'مهمة':1,'عادية':2};
    T=T.slice().sort(function(a,b){
      if(!!a.done!==!!b.done) return a.done?1:-1;
      var pa=PR[a.prio]==null?3:PR[a.prio], pb=PR[b.prio]==null?3:PR[b.prio];
      if(pa!==pb) return pa-pb;
      return String(a.due||'9999').localeCompare(String(b.due||'9999'));
    });
    h+=sec('المهام', T.length+' مهمة',null,null,'task');
    if(!T.length) return h+'<div class="card"><div class="empty">'
      +(QUERY?'لا يوجد مهام مطابقة':'لا يوجد مهام — اضغط + لإضافة واحدة')+'</div></div>';
    return h+'<div class="card"><div class="rows">'+T.map(function(x){
      var dn=!!x.done, lt=(!dn&&x.due&&x.due<TD);
      var pc = x.prio==='مهمة جدًا'?'bad':(x.prio==='مهمة'?'warn':'');
      return '<div class="r'+(dn?' dim':'')+'">'
        + '<button class="ck'+(dn?' on':'')+'" onclick="toggleTask(\''+esc(x.id)+'\')" '
        + 'aria-label="تبديل التنفيذ">'+(dn?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"'
        + ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>':'')
        + '</button>'
        + '<button class="mbtn" onclick="rowMenu(\'task\',\''+esc(x.id)+'\')">'
        + '<div class="t'+(dn?' st':'')+'">'+esc(x.title)+'</div>'
        + '<div class="s">'+(x.prio?'<span class="pill '+pc+'">'+esc(x.prio)+'</span> ':'')
        + (x.due?(lt?'<span style="color:var(--red)">متأخّرة · '+dmy(x.due)+'</span>':'لـ '+dmy(x.due)):'بلا موعد')
        + (x.note?' · '+esc(x.note):'')+'</div></button></div>';
    }).join('')+'</div></div>';
  }
  var N=ST.notes.filter(function(x){ return match(x,['title','body','folder']); });
  var F=folders();
  h+=searchBar('ابحث بالملاحظات…',false);
  if(F.length) h+='<div class="chips"><button class="cp'+(CATF===''?' on':'')
    +'" onclick="onCat(\'\')">الكل</button>'
    + F.map(function(f){ return '<button class="cp'+(CATF===f?' on':'')
        +'" onclick="onCat(\''+esc(f)+'\')">'+esc(f)+'</button>'; }).join('')+'</div>';
  if(CATF) N=N.filter(function(x){ return x.folder===CATF; });
  N=N.slice().reverse();
  h+=sec('الملاحظات', N.length+' ملاحظة',null,null,'note');
  if(!N.length) return h+'<div class="card"><div class="empty">'
    +((QUERY||CATF)?'لا يوجد ملاحظات مطابقة':'لا يوجد ملاحظات — اضغط + لإضافة واحدة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+N.map(function(x){
    return '<button class="r" onclick="rowMenu(\'note\',\''+esc(x.id)+'\')">'
      + '<div class="chip">'+svg('note')+'</div>'
      + '<div class="m"><div class="t">'+esc(x.title)+'</div>'
      + '<div class="s">'+(x.folder?'<span class="pill">'+esc(x.folder)+'</span> ':'')
      + esc((x.body||'').slice(0,70))+(x.date?' · '+dmy(x.date):'')+'</div></div></button>';
  }).join('')+'</div></div>';
}
function toggleTask(id){
  var r=findRec('task',id); if(!r) return;
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var rec=JSON.parse(JSON.stringify(r));
  rec.done = r.done ? null : 1;
  localUpd('task',rec); renderBody(); enqueue('task','update',rec);
}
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
  AT.left=r2(ST.merchants.reduce(function(a,m){ var b=-partyBal(m.name); return a+(b>0?b:0); },0));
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
    +   '<div><div class="a '+(st.left>0?'out':'')+'">'+usd(st.left)+'</div>'
    +     '<div class="s">الباقي عليه</div></div>'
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
  google.script.run
    .withSuccessHandler(function(){})
    .withFailureHandler(function(){ toast('الترتيب طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'ترتيب المزيد',value:val}));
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
function assetRows(){
  var g={};
  function add(x, a, cur){
    if(expBucket(x)!=='تأسيسي') return;
    var c=str(x.cat).trim()||'بلا تصنيف';
    if(!g[c]) g[c]={ c:c, v:0, n:0, first:'', last:'', items:[] };
    g[c].v+=a; g[c].n++;
    var d=str(x.date);
    if(d && (!g[c].first || d<g[c].first)) g[c].first=d;
    if(d && (!g[c].last  || d>g[c].last))  g[c].last=d;
    g[c].items.push({ d:d, t:str(x.desc), v:a, cur:cur });
  }
  (ST.expenses||[]).forEach(function(x){ add(x, Number(x.amount)||0, '$'); });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt, 'ل.س'); });
  /* أقساط الالتزامات التأسيسية تنضاف للأصول أيضاً */
  oblCapPays().forEach(function(x){
    var c=str(x.cat).trim()||'أقساط';
    if(!g[c]) g[c]={ c:c, v:0, n:0, first:'', last:'', items:[] };
    g[c].v+=x.v; g[c].n++;
    if(x.d && (!g[c].first || x.d<g[c].first)) g[c].first=x.d;
    if(x.d && (!g[c].last  || x.d>g[c].last))  g[c].last=x.d;
    g[c].items.push({ d:x.d, t:x.t, v:x.v, cur:'$' });
  });
  var L=[];
  for(var k in g){ g[k].v=r2(g[k].v);
    g[k].items.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
    L.push(g[k]); }
  L.sort(function(a,b){ return b.v-a.v; });
  return L;
}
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
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.astLink=txt; render(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:'ربط الأصول',value:txt}));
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
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST[stKey]=txt; render(); if(msg) toast(msg); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting', JSON.stringify({key:key,value:txt}));
}
function astOblPaid(o){
  if(!o) return 0;
  var p=Number(o.prePaid)||0;
  (ST.oblPays||[]).forEach(function(x){ if(String(x.oblId)===String(o.id)) p+=Number(x.amount)||0; });
  return r2(p);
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
function scrAssetsOld(){
  var L=assetRows(), tot=0, cnt=0;
  L.forEach(function(x){ tot+=x.v; cnt+=x.n; });
  tot=r2(tot);
  var B=expBuckets(null);
  var h=backBar()
   + '<div class="hero"><div class="lab">أصول المعمل</div>'
   + '<div class="val">'+usd(tot)+'</div>'
   + '<div class="sub">'+cnt+' حركة تأسيسية · '+L.length+' نوع</div></div>'
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + 'كل مصروف مسجّل <b style="color:var(--ink)">تأسيسي</b> يظهر هنا. هذه المصاريف '
   + 'لا تُنقص ربح الشهر — لأنها لم تُستهلك، بل تحوّلت إلى ملك للمعمل. '
   + 'إذا وُجد هنا ما ليس أصلاً (مثل مسحوبات أو مصروف شهري)، فأعده «جارياً» من صفحة المصاريف.'
   + '</div></div>';
  if(!L.length) return h+'<div class="card"><div class="empty">لا يوجد مصاريف تأسيسية مسجّلة</div></div>';

  h+=sec('حسب النوع', L.length+' نوع',null,null,'box')
   + '<div class="card"><div class="rows">'
   + L.map(function(x){
       var op=(ASTOPEN===x.c);
       var row='<button class="r" type="button" onclick="astOpen(\''
         + esc(x.c).replace(/'/g,"\\'")+'\')">'
         + '<div class="chip">'+svg(catIco(x.c))+'</div>'
         + '<div class="m"><div class="t">'+esc(x.c)+'</div>'
         + '<div class="s">'+x.n+' حركة'
         +   (x.first?(' · من '+dmy(x.first)):'')+'</div></div>'
         + '<div class="x"><div class="a">'+usd(x.v)+'</div>'
         + '<div class="s">'+(tot>0?Math.round(x.v/tot*100):0)+'٪</div></div></button>';
       if(op) row+='<div class="r" style="background:var(--card2);display:block">'
         + '<div style="font-size:12px;line-height:1.9;color:var(--mut)">'
         + x.items.slice(0,25).map(function(i){
             return '<div style="display:flex;gap:8px;justify-content:space-between">'
               + '<span>'+esc(i.t||'—')+' <span style="opacity:.6">'+dmy(i.d)+'</span></span>'
               + '<bdi style="direction:ltr;white-space:nowrap">'+usd(i.v)
               + (i.cur==='ل.س'?' <span style="opacity:.6">(ل.س)</span>':'')+'</bdi></div>';
           }).join('')
         + (x.items.length>25?('<div style="opacity:.6">…و'+(x.items.length-25)+' غيرها</div>'):'')
         + '</div></div>';
       return row;
     }).join('')
   + '<div class="r" style="background:var(--card2)">'
   + '<div class="chip" style="background:transparent"></div>'
   + '<div class="m"><div class="t">إجمالي الأصول</div>'
   + '<div class="s">مجموع المصاريف التأسيسية</div></div>'
   + '<div class="x"><div class="a">'+usd(tot)+'</div></div></div>'
   + '</div></div>';

  h+=sec('للمقارنة',null,null,null,'chart')+'<div class="grid">'
   + kpi('مصاريف جارية', usd(B.run), null, B.runN+' حركة','exp')
   + kpi('مصاريف تأسيسية (أصول)', usd(B.cap), null, B.capN+' حركة','box')
   + kpi('مسحوبات الشركاء', usd(B.draw), B.draw>0.005?'amb':'', B.drawN+' حركة','cust')
   + '</div>'
   + '<div class="fhint" style="padding:6px 4px">الثلاثة معاً = كل ما خرج من الصندوق. '
   + 'الجاري فقط هو الذي يُنقص الربح.</div>';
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
      +'٪ وليس ١٠٠٪ — صحّحها من الإعدادات قبل توثيق التسوية.</div>';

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
  if(Math.abs(o.pctSum-100)>0.5){ toast('مجموع النسب ليس ١٠٠٪'); return; }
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
    ['cfg','الإعدادات', 'سعر الدولار ونسب الشركاء', "go('cfg')", !canSee('cfg')],
    ['box','الألوان والتصميم', THEMES.length+' لون وأشكال نوافذ', "go('look')", 0],
    ['cust','الحسابات والصلاحيات',
      ((ST.users||[]).length? ((ST.users||[]).length+' حساب') : 'حساب واحد'),
      "go('usr')", !canEdit()||noTools()],
    ['cloud','النسخ الاحتياطية', bkSub(), "go('bk')", noTools()],
    ['csv','تصدير CSV','١٣ جدول جاهزة للإكسل', "openExport()", noTools()],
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
  google.script.run
    .withSuccessHandler(function(){})
    .withFailureHandler(function(){ toast('طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'ترتيب المزيد',value:''}));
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
function pastMethods(){
  var seen={}, out=[], i, v, L=(ST.payments||[]).concat(ST.capital||[]);
  for(i=L.length-1;i>=0 && out.length<6;i--){
    v=str(L[i].method).trim();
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
var PARTYL = {};
function partyFld(k, v, list, what, oninput){
  PARTYL[k] = list;
  var top = list.slice(0, 8);
  return '<input data-k="'+esc(k)+'" value="'+esc(v)+'"'
    + (oninput?(' oninput="'+oninput+'"'):'')
    + ' placeholder="اختر من تحت أو اكتب اسم جديد" autocomplete="off">'
    + chips(k, top)
    + (list.length>top.length
       ? ('<button type="button" class="chall" onclick="partyAll(\''+esc(k)+'\',\''
          + esc(what)+'\')">كل الأسماء ('+list.length+')</button>')
       : '')
    + '<div class="fhint">غير موجود؟ اكتب الاسم الجديد في الخانة وسنحفظه معك.</div>';
}
function partyAll(k, what){ pickList(k, 'كل '+what, PARTYL[k]||[]); }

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
  toast('عُبّئت تفاصيل التسليم');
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
  el.value=v;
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
function pickList(k,title,list){
  var body='<input class="pkq" type="search" placeholder="ابحث…" '
    + 'oninput="pickFilter(this.value)" autocomplete="off">'
    + '<div class="pkls" id="pkls">'+list.map(function(v){
        return '<button type="button" class="pkli" data-v="'+esc(v)+'"'
          + ' onclick="pickPick(\'' +esc(k)+ '\',this.getAttribute(\'data-v\'))">'
          + esc(v)+'</button>'; }).join('')+'</div>';
  var el=document.createElement('div');
  el.className='pkov'; el.id='pkov';
  el.innerHTML='<div class="pkbox"><div class="pkgrab"></div>'
    + '<div class="pkh"><div><h3>'+esc(title)+'</h3></div>'
    + '<button class="pkx" type="button" onclick="pickClose()" aria-label="إغلاق">✕</button></div>'
    + body+'</div>';
  el.addEventListener('click',function(e){ if(e.target===el) pickClose(); });
  document.body.appendChild(el);
  var q=el.querySelector('.pkq'); if(q) setTimeout(function(){ q.focus(); },50);
}
function pickFilter(v){
  var q=str(v).trim().toLowerCase(), box=$('pkls');
  if(!box) return;
  var bs=box.querySelectorAll('.pkli'), i, t;
  for(i=0;i<bs.length;i++){
    t=str(bs[i].getAttribute('data-v')).toLowerCase();
    bs[i].style.display=(!q||t.indexOf(q)>-1)?'block':'none';
  }
}
function pickPick(k,v){ pickClose(); setFld(k,v); }
function pickClose(){ var e=$('pkov'); if(e&&e.parentNode) e.parentNode.removeChild(e); }
/* ═════════════════ حاسبة كلفة الدزينة ═════════════════ */
/* الدزينة ١٢ فردة. توزّع الـ١٢ على الألوان، وكل لون له سعر خيط للكيلو.
   وزن الدزينة يتغيّر حسب النوع والطول — كله بصفحات الإعدادات. */
var COLORS = [
  ['black','أسود','#1b1b1b','priceBlack'],
  ['white','أبيض','#f4f4f4','priceWhite'],
  ['navy','كحلي','#1e2f5a','priceNavy'],
  ['jeans','جينز','#3c6ea5','priceNavy'],
  ['light','فواتح','#e6d5ae','priceLight'],
  ['grey','رمادي','#8b8f96','priceGrey']
];
var CKIND = [['رجالي','man','Men'],['نسواني','woman','Women'],
             ['ولادي','kid','Kids'],['فيزون','sock','Vizon']];
var CLEN  = [['قصير','S'],['طويل','L']];
/* الإعدادات مقسّمة ثلاث مجموعات — كل واحدة صفحتها تلقائياً
   [الاسم, المفتاح, الوحدة, الخطوة, الأدنى, الأعلى, الخانات العشرية] */
var CFGG = {
  week: { t:'المصاريف الأسبوعية', ic:'cal', f:[
    ['اجار المحل الأسبوعي','rent','$',5,0,5000,2],
    ['اجار العمال الأسبوعي','labor','$',5,0,10000,2],
    ['مستلزمات المعمل الأسبوعي','supplies','$',5,0,5000,2],
    ['الكهرباء الأسبوعي','power','$',5,0,5000,2],
    ['الإنتاج الأسبوعي','weekly','دزينة',50,1,100000,0],
    ['الامبلاج للدزينة','pack','$',0.05,0,50,2] ]},
  yarn: { t:'أسعار الخيوط', ic:'thread', f:[
    ['سعر الخيط أسود','priceBlack','$/كغ',0.05,0,100,2],
    ['سعر الخيط أبيض','priceWhite','$/كغ',0.05,0,100,2],
    ['سعر الخيط كحلي وجينز','priceNavy','$/كغ',0.05,0,100,2],
    ['سعر الخيط فواتح','priceLight','$/كغ',0.05,0,100,2],
    ['سعر الخيط رمادي','priceGrey','$/كغ',0.05,0,100,2],
    ['سعر السباندكس','priceSpandex','$/كغ',0.05,0,100,2],
    ['نسبة السباندكس من الوزن','spandexPct','٠٫٤ = ٤٠٪',0.01,0,1,2],
    ['سعر البوليستر','pricePoly','$/كغ',0.05,0,100,2],
    ['نسبة البوليستر من الوزن','polyPct','٠٫١ = ١٠٪ · صفر إن لم تستخدمه',0.01,0,1,2] ]},
  wt:   { t:'أوزان الدزينة', ic:'scale', f:[
    ['رجالي قصير','wMenS','غرام',10,0,5000,0],
    ['رجالي طويل','wMenL','غرام',10,0,5000,0],
    ['نسواني قصير','wWomenS','غرام',10,0,5000,0],
    ['نسواني طويل','wWomenL','غرام',10,0,5000,0],
    ['ولادي قصير','wKidsS','غرام',10,0,5000,0],
    ['ولادي طويل','wKidsL','غرام',10,0,5000,0],
    ['فيزون قصير','wVizonS','غرام',10,0,5000,0],
    ['فيزون طويل','wVizonL','غرام',10,0,5000,0] ]}
};
/* التوزيع الافتراضي: فردتين لكل لون — يعني نسبة متساوية بين الستة.
   المستخدم يستطيع يغيّره من زر «خلّيه الافتراضي» تحت جدول الألوان. */
var MIX_DEF = [2,2,2,2,2,2];
function mixFromDef(){
  var d=MIX_DEF, o={}, i;
  for(i=0;i<COLORS.length;i++) o[COLORS[i][0]]=Number(d[i]||0);
  return o;
}
/* ينقرا الإعداد المحفوظ عندما يفتح التطبيق */
function loadMixDef(){
  var raw=str((ST&&ST.mixDef)||'').trim();
  if(!raw) return;
  var p=raw.split(','), out=[], i, n;
  for(i=0;i<COLORS.length;i++){
    n=Number(str(p[i]).trim());
    out.push(isFinite(n)&&n>=0?n:0);
  }
  var tot=0; for(i=0;i<out.length;i++) tot+=out[i];
  if(tot>0) MIX_DEF=out;
}
var CT = { kind:'رجالي', len:'قصير', mix:{black:2,white:2,navy:2,jeans:2,light:2,grey:2},
           price:null, edit:null };
function ctType(){ return CT.kind+' '+CT.len; }
function wKeyOf2(kind,len){
  var k='Men';
  for(var i=0;i<CKIND.length;i++) if(CKIND[i][0]===kind) k=CKIND[i][2];
  return 'w'+k+(len==='طويل'?'L':'S');
}
/* النوع يُحفظ نص واحد مثل «رجالي طويل» — منفكّه لمفتاح الوزن */
function wKeyOf(t){
  var s=str(t), kind='رجالي', len='قصير';
  for(var i=0;i<CKIND.length;i++) if(s.indexOf(CKIND[i][0])>-1) kind=CKIND[i][0];
  if(s.indexOf('طويل')>-1) len='طويل';
  return wKeyOf2(kind,len);
}
function r4(x){ return Math.round((Number(x)||0)*10000)/10000; }
function usd4(x){
  if(x==null||x==='') return '—';
  var n=Number(x)||0, s=(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',
    {minimumFractionDigits:4, maximumFractionDigits:4});
  return '<bdi dir="ltr">'+s+'</bdi>';
}
function cfgN(k){ var C=(ST&&ST.cost)||{}; return Number(C[k]||0); }
/* نتيجة الحاسبة محفوظة أيضاً — نفس التوزيع ونفس النوع ما منعيد حسابه */
var _CC={}, _CCv=-1;
function costCalc(mix,type){
  if(_CCv!==_RENDN){ _CC={}; _CCv=_RENDN; }
  var sig=String(type)+'|';
  for(var ci=0;ci<COLORS.length;ci++) sig+=(Number(mix[COLORS[ci][0]]||0)+',');
  if(_CC[sig]) return _CC[sig];
  var out=costCalc_(mix,type); _CC[sig]=out; return out;
}
function costCalc_(mix,type){
  var W=cfgN(wKeyOf(type));
  var n=0; for(var k in mix) n+=Number(mix[k]||0);
  var pct=cfgN('spandexPct');
  if(pct<0) pct=0; if(pct>1) pct=pct/100;
  /* البوليستر مثل السباندكس — نسبة من وزن الدزينة، والباقي ينوزّع على الألوان */
  var pPct=cfgN('polyPct');
  if(pPct<0) pPct=0; if(pPct>1) pPct=pPct/100;
  if(pct+pPct>1){ var sc=1/(pct+pPct); pct*=sc; pPct*=sc; }   /* لا ينعدّى ١٠٠٪ */
  var wSp=W*pct, wPo=W*pPct, wY=W-wSp-wPo;
  if(wY<0) wY=0;
  var yarn=0, per={};
  var srcW=0, srcC=0;
  COLORS.forEach(function(c){
    var q=Number(mix[c[0]]||0);
    var g=n?(wY*q/n):0;
    var yp=yarnPrice(c[0]);
    var v=(g/1000)*yp.p;
    per[c[0]]={g:g, v:v, price:yp.p, src:yp.src};
    if(q>0){ if(yp.src==='المستودع') srcW++; else srcC++; }
    yarn+=v;
  });
  var spP=yarnPrice('spandex');
  var sp=(wSp/1000)*spP.p;
  var poP=yarnPrice('poly');
  var po=(wPo/1000)*poP.p;
  var wk=cfgN('weekly')||1;
  var fx=(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))/wk;
  var pk=cfgN('pack');
  return { W:W, n:n, wY:wY, wSp:wSp, wPo:wPo, per:per,
           spPrice:spP.p, spSrc:spP.src, poPrice:poP.p, poSrc:poP.src,
           srcW:srcW, srcC:srcC,
           yarn:r4(yarn), sp:r4(sp), poly:r4(po), fixed:r4(fx), pack:r4(pk),
           total:r4(yarn+sp+po+fx+pk) };
}
function setKind(k){ CT.kind=k; renderBody(); }
function setLen(l){ CT.len=l; renderBody(); }
function cAdd(k,d){
  var v=Number(CT.mix[k]||0)+d;
  if(v<0) v=0; if(v>24) v=24;
  CT.mix[k]=v; renderBody();
}
function cReset(){ CT={ kind:CT.kind, len:CT.len,
  mix:mixFromDef(), price:null, edit:null }; renderBody(); }
/* يخلّي التوزيع الذي على الشاشة هو الافتراضي لكل مرة جاي */
function cSetDef(){
  var arr=COLORS.map(function(c){ return Number(CT.mix[c[0]]||0); });
  var tot=0; arr.forEach(function(x){ tot+=x; });
  if(tot<=0){ toast('وزّع الفردات أولاً'); return; }
  MIX_DEF=arr;
  ST.mixDef=arr.join(',');
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); toast('أصبح هذا التوزيع هو الافتراضي ✓'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'توزيع الألوان الافتراضي',value:arr.join(',')}));
}
function onCPrice(v){
  var n=parseNum(v);
  CT.price=(String(v).trim()===''?null:n);
  var C=costCalc(CT.mix,ctType());
  var box=$('cprof');
  if(!box) return;
  if(CT.price==null){ box.innerHTML='<span style="color:var(--mut)">أدخل سعر البيع لعرض الربح</span>'; return; }
  var p=r4(CT.price-C.total);
  box.innerHTML='الربح بالدزينة <b class="'+(p<0?'neg':'pos')+'">'+usd4(p)+'</b>'
    + ' · بالفردة <b>'+usd4(r4(p/12))+'</b>';
}
function scrCost(){
  var C=costCalc(CT.mix,ctType());
  var seg1='<div class="seg">'+CKIND.map(function(k){
    return '<button class="'+(k[0]===CT.kind?'on':'')+'" onclick="setKind(\'' +k[0]+ '\')">'
      + svg(k[1],2) + esc(k[0])+'</button>'; }).join('')+'</div>';
  var seg2='<div class="seg">'+CLEN.map(function(l){
    return '<button class="'+(l[0]===CT.len?'on':'')+'" onclick="setLen(\'' +l[0]+ '\')">'
      + esc(l[0])+'</button>'; }).join('')+'</div>';
  var cells=COLORS.map(function(c){
    var q=Number(CT.mix[c[0]]||0), g=C.per[c[0]].g;
    return '<div class="cc'+(q?'':' z')+'">'
      + '<div class="h"><span class="sw" style="background:'+c[2]+'"></span>'
      + '<span class="nm">'+esc(c[1])+'</span>'
      + '<span class="w">'+(q?(g.toFixed(0)+' غ · '+usdP(C.per[c[0]].price)):'')+'</span></div>'
      + '<div class="st"><button onclick="cAdd(\'' +c[0]+ '\',-1)"'+(q?'':' disabled')+'>−</button>'
      + '<span class="q">'+q+'</span>'
      + '<button onclick="cAdd(\'' +c[0]+ '\',1)">+</button></div></div>';
  }).join('');
  var bad=(C.n!==12);
  var h='';
  h+= sec('نوع الجورب',null,null,null,'cost') + seg1 + seg2
    + sec('توزيع الألوان','الدزينة ١٢ فردة',null,null,'drop')
    + '<div class="card"><div class="pad"><div class="cmix">'+cells+'</div></div>'
    + '<div class="crem'+(bad?' bad':'')+'"><span>مجموع الفردات</span>'
    + '<span><b>'+C.n+'</b> من ١٢'
    + (bad?(' — '+(C.n>12?'زيادة ':'ناقص ')+Math.abs(12-C.n)):'')+'</span></div>'
    + '<div class="cdef"><span>الافتراضي الآن: <bdi dir="ltr">'+esc(MIX_DEF.join(' · '))+'</bdi></span>'
    + '<button type="button" onclick="cSetDef()">اجعل هذا التوزيع هو الافتراضي</button></div>'
    + '</div>';
  h+= sec('إعدادات الحاسبة',null,null,null,'tools')
    + '<div class="tiles">'
    + tile('cal','المصاريف الأسبوعية','go(\'cfgWeek\')',
        money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))+' $ بالأسبوع')
    + tile('thread','أسعار الخيوط','go(\'cfgYarn\')','٦ ألوان + سباندكس وبوليستر')
    + tile('scale','أوزان الدزينة','goWt()','وزن نوعك المختار','big')
    + tile('box','حاسبة الطلبية','go(\'ord\')','طلبية فيها أنواع وألوان مختلفة')
    + '</div>';
  h+= sec('تفصيل الكلفة','وزن الدزينة '+C.W.toFixed(0)+' غ',null,null,'scale')
    + '<div class="card"><div class="brk">'
    + '<div class="l"><div class="k">كلفة الخيط<div class="sub">'
    +   C.wY.toFixed(0)+' غ خيط'
    +   (C.srcW?(' · '+C.srcW+' لون بسعر المستودع'):'')
    +   (C.srcC?(' · '+C.srcC+' بسعر الإعدادات'):'')
    +   '</div></div><div class="v">'+usd4(C.yarn)+'</div></div>'
    + '<div class="l"><div class="k">كلفة السباندكس<div class="sub">'
    +   C.wSp.toFixed(0)+' غ · '+(C.W?(C.wSp/C.W*100).toFixed(0):0)+'٪ من الوزن</div></div>'
    +   '<div class="v">'+usd4(C.sp)+'</div></div>'
    + (C.wPo>0
       ? ('<div class="l"><div class="k">كلفة البوليستر<div class="sub">'
          + C.wPo.toFixed(0)+' غ · '+(C.W?(C.wPo/C.W*100).toFixed(0):0)+'٪ من الوزن</div></div>'
          + '<div class="v">'+usd4(C.poly)+'</div></div>')
       : '')
    + '<div class="l"><div class="k">المصاريف الثابتة<div class="sub">'
    +   'أسبوعي '+money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))
    +   ' ÷ '+qty(cfgN('weekly'))+' دزينة</div></div><div class="v">'+usd4(C.fixed)+'</div></div>'
    + '<div class="l tot"><div class="k">كلفة الدزينة <span class="sub">بدون امبلاج</span></div>'
    +   '<div class="v">'+usd4(r4(C.total-C.pack))+'</div></div>'
    + '<div class="l"><div class="k">+ الامبلاج</div><div class="v">'+usd4(C.pack)+'</div></div>'
    + '<div class="l tot"><div class="k">كلفة الدزينة <span class="sub">مع الامبلاج</span></div>'
    +   '<div class="v">'+usd4(C.total)+'</div></div>'
    + '<div class="l"><div class="k">كلفة الفردة</div><div class="v">'
    +   usd4(r4((CPACK?C.total:(C.total-C.pack))/12))+'</div></div>'
    + '</div></div>';
  h+= sec('سعر البيع والربح',null,null,null,'cash')
    + '<div class="card pad">'
    + '<div class="fld" style="margin-bottom:9px"><label>سعر بيع الدزينة $</label>'
    + '<input type="text" inputmode="decimal" autocomplete="off" value="'
    +   (CT.price==null?'':esc(CT.price))+'" oninput="onCPrice(this.value)"></div>'
    + '<div id="cprof" style="font-size:14px">'
    + (CT.price==null?'<span style="color:var(--mut)">أدخل سعر البيع لعرض الربح</span>'
       :('الربح بالدزينة <b class="'+((CT.price-C.total)<0?'neg':'pos')+'">'
         +usd4(r4(CT.price-C.total))+'</b> · بالفردة <b>'+usd4(r4((CT.price-C.total)/12))+'</b>'))
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="cReset()">تصفير</button>'
    + '<button class="btn" onclick="askSaveCost()">'
    + (CT.edit?'حفظ التعديل':'احفظ هذه الكلفة')+'</button></div></div>';
  var L=(ST.costs||[]).filter(function(x){ return match(x,['name','type','note']); })
        .slice().reverse();
  h+= sec('الكلف المحفوظة', L.length+' كلفة',null,null,'save')
    + searchBar('ابحث باسم الكلفة…')
    + '<div class="card">'+(L.length?('<div class="rows">'+L.map(function(x){
        var pf=(x.price==null||x.total==null)?null:r4(x.price-x.total);
        return '<div class="r">'
          + '<div class="chip">'+svg(saleIcon(x.type))+'</div>'
          + '<button class="mbtn" type="button" data-open="cost:'+esc(x.id)+'"'
          + ' onclick="loadCost(this.getAttribute(\'data-open\').slice(5))">'
          + '<div class="t">'+esc(x.name||'بلا اسم')+'</div>'
          + '<div class="s">'+esc(x.type||'')+(x.date?(' · '+dmy(x.date)):'')
          +   (x.note?(' · '+esc(x.note)):'')+'</div></button>'
          + '<div class="x"><div class="a">'+usd4(x.total)+'</div>'
          + '<div class="s">'+(pf==null?'—':('ربح '+usd4(pf)))+'</div></div>'
          + '<button class="ck" style="border:0;background:none;color:var(--mut);width:30px"'
          + ' onclick="rowMenu(\'cst\',\'' +esc(x.id)+ '\')" aria-label="خيارات">'
          + svg('dots',2.4)+'</button>'
          + '</div>'; }).join('')+'</div>')
      : emp('save','لا يوجد كلف محفوظة','وزّع الألوان في الأعلى واضغط «احفظ هذه الكلفة»'))+'</div>';
  return h;
}
/* صفحة إعدادات واحدة — بعدّادات */
/* مفتاح الإعداد ← ألوان الخيط الذي يغطّيها */
var PRICE_COLS = {
  priceBlack:['black'], priceWhite:['white'], priceNavy:['navy','jeans'],
  priceLight:['light'], priceGrey:['grey'], priceSpandex:['sp']
};
/* متوسط سعر الكيلو من كل فواتير الشراء — موزون بالكميات */
function yarnAvgOf(colKey){
  var m=(colKey==='sp')?yarnMat('سباندكس',''):yarnMat('خيط',yiColorName(colKey));
  var q=0, v=0, n=0, last=null, lastP=null;
  if(m) (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(m.id)) return;
    if(str(x.dir).indexOf('صادر')>-1) return;
    var p=Number(x.price||0), qq=Number(x.qty||0);
    if(p>0&&qq>0){
      q+=qq; v+=qq*p; n++;
      if(!last||str(x.date)>last){ last=str(x.date); lastP=p; }
    }
  });
  return { avg:q>0?r4(v/q):null, kg:r2(q), n:n, last:last, lastP:lastP };
}
/* تبويب صغير يفتح تحت السعر — يعرض المتوسط بلا لا يطلّعك من الصفحة */
var AVGOPEN='';
function togAvg(k){ AVGOPEN=(AVGOPEN===k?'':k); renderBody(); }
function avgPanel(fkey){
  var cols=PRICE_COLS[fkey];
  if(!cols) return '';
  var open=(AVGOPEN===fkey);
  var any=false, rows='';
  cols.forEach(function(c){
    var a=yarnAvgOf(c);
    if(a.avg==null) return;
    any=true;
    rows+='<div class="avr"><span>'+esc(c==='sp'?'سباندكس':yiColorName(c))+'</span>'
      + '<b>'+usd4(a.avg)+'</b>'
      + '<i>'+qty(a.kg)+' كغ · '+a.n+' شراء'+(a.last?(' · آخرها '+dmy(a.last)+' بـ'+usdP(a.lastP)):'')
      + '</i></div>';
  });
  var btn='<button type="button" class="avb'+(open?' on':'')+'"'
    + ' onclick="togAvg(\'' +fkey+ '\')" aria-label="متوسط سعر الشراء">'
    + svg('chart',2.2)+'</button>';
  var panel='';
  if(open){
    panel='<div class="avp">'
      + (any?(rows+'<div class="avh">هذا متوسط شرائك الفعلي من الفواتير. '
             +'الحاسبة  تستعمله تلقائياً بدل السعر اليدوي.</div>')
            :'<div class="avh">لا توجد فواتير شراء لهذا اللون بعد — '
             +'سجّل فاتورة خيط ليظهر المتوسط هنا.</div>')
      + '</div>';
  }
  return { btn:btn, panel:panel };
}

/* ══════════════════════════════════════════════════════════════
   حاسبة الطلبية — طلبية واحدة فيها أنواع وألوان مختلفة
   ─────────────────────────────────────────────────────────────
   الزبون يطلب مثلاً ٧٥ أبيض و٧٥ أسود و٧٥ مشكّل. بدل لا تحسب كل
   بند تلقائياً، منحط كل بند بسطر ومنجمع. كل بند له نوعه وطوله
   وتوزيع ألوانه الخاص — نفس منتقي الحاسبة الأساسية بالضبط.
   ══════════════════════════════════════════════════════════════ */
var ORD = null, ORDOPEN = 0;      /* أي بند مفتوح توزيعه */
function ordNew(){ return { name:'', lines:[ ordLine() ] }; }
function ordLine(){
  var mix={};
  COLORS.forEach(function(c,i){ mix[c[0]]=Number(MIX_DEF[i])||0; });
  var n=0; for(var k in mix) n+=mix[k];
  if(n!==12){ COLORS.forEach(function(c){ mix[c[0]]=0; }); mix.white=12; }
  return { kind:(CT?CT.kind:'رجالي'), len:(CT?CT.len:'قصير'),
           mix:mix, doz:null, price:null };
}
function ordInit(){ if(!ORD) ORD=ordNew(); }
function ordAdd(){ ordInit(); ORD.lines.push(ordLine()); ORDOPEN=ORD.lines.length-1; renderBody(); }
function ordDel(i){ ordInit(); ORD.lines.splice(i,1);
  if(!ORD.lines.length) ORD.lines.push(ordLine());
  if(ORDOPEN>=ORD.lines.length) ORDOPEN=ORD.lines.length-1;
  renderBody(); }
function ordOpen(i){ ORDOPEN=(ORDOPEN===i?-1:i); renderBody(); }
function ordSel(i,k,v){ ordInit(); var L=ORD.lines[i]; if(L){ L[k]=v; renderBody(); } }
function ordName(v){ ordInit(); ORD.name=str(v); }
function ordReset(){ ORD=ordNew(); ORDOPEN=0; renderBody(); toast('أُلغيت الطلبية'); }
/* توزيع ألوان البند — مثل cAdd بالحاسبة */
function ordMix(i,key,d){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  var v=Number(L.mix[key]||0)+d;
  if(v<0) v=0; if(v>24) v=24;
  L.mix[key]=v; renderBody();
}
function ordMixOne(i,key){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  COLORS.forEach(function(c){ L.mix[c[0]]=0; });
  L.mix[key]=12; renderBody();
}
function ordMixDef(i){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  COLORS.forEach(function(c,j){ L.mix[c[0]]=Number(MIX_DEF[j])||0; });
  renderBody();
}
/* الأرقام تتحدّث بلا لا نعيد رسم الصفحة — وإلا يظهر المؤشّر من
   الخانة بعد كل حرف وما تستطيع تكمّل الرقم. */
function ordNum(i,k,v){
  ordInit(); var L=ORD.lines[i]; if(!L) return;
  var n=parseNum(v);
  L[k]=(str(v).trim()===''||n==null)?null:n;
  ordPaint();
}
/* منجمّع الكتابات السريعة برسمة واحدة — لا نحسب مع كل ضغطة حرف */
var _ORDP=0;
function ordPaint(){
  if(_ORDP) return;
  _ORDP=1;
  var run=function(){ _ORDP=0; ordPaint_(); };
  if(window.requestAnimationFrame) requestAnimationFrame(run);
  else setTimeout(run,16);
}
function ordPaint_(){
  var T=ordTotals(), el;
  function set(id,txt){ var e=$(id); if(e) e.innerHTML=txt; }
  set('ordCost','$'+money(T.cost));
  set('ordDoz', qty(T.doz));
  set('ordUnit', T.doz>0?('$'+money4(T.unit)):'—');
  set('ordSale', T.sale>0?('$'+money(T.sale)):'—');
  set('ordProf', T.sale>0?usd(T.prof):'—');
  set('ordMarg', T.marg==null?'—':(T.marg+'٪'));
  ORD.lines.forEach(function(L,i){
    var c=ordCalc(L);
    set('oc'+i, usd(c.cost));
    set('os'+i, c.sale==null?'—':usd(c.sale));
    set('op'+i, c.prof==null?'—':usd(c.prof));
  });
}
function money4(x){ return (Number(x)||0).toLocaleString('en-US',
  {minimumFractionDigits:4, maximumFractionDigits:4}); }

function ordCalc(L){
  var C=costCalc(L.mix, L.kind+' '+L.len);
  var doz=Number(L.doz)||0;
  var cost=r2(C.total*doz);
  var sale=(L.price==null)?null:r2(Number(L.price)*doz);
  return { C:C, doz:doz, unit:C.total, cost:cost, sale:sale,
           prof:(sale==null)?null:r2(sale-cost), n:C.n };
}
function ordTotals(){
  ordInit();
  var t={ doz:0, cost:0, sale:0, prof:0, noPrice:0, badMix:0 };
  ORD.lines.forEach(function(L){
    var c=ordCalc(L);
    t.doz+=c.doz; t.cost+=c.cost;
    if(c.n!==12) t.badMix++;
    if(c.sale==null){ if(c.doz>0) t.noPrice++; }
    else { t.sale+=c.sale; t.prof+=c.prof; }
  });
  t.cost=r2(t.cost); t.sale=r2(t.sale); t.prof=r2(t.prof);
  t.unit = t.doz>0 ? r4(t.cost/t.doz) : 0;
  t.marg = t.sale>0 ? Math.round(t.prof/t.sale*100) : null;
  return t;
}
function ordMixTxt(L){
  var p=[];
  COLORS.forEach(function(c){ var q=Number(L.mix[c[0]]||0); if(q) p.push(c[1]+' '+q); });
  return p.length?p.join(' · '):'لم توزّع';
}

function scrOrder(){
  ordInit();
  var T=ordTotals();
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'cost\')">‹ رجوع للحاسبة</button>';

  h+='<div class="card pad"><div class="fld" style="margin:0">'
   + '<label>اسم الطلبية أو الزبون</label>'
   + '<input type="text" value="'+esc(ORD.name)+'" oninput="ordName(this.value)" '
   + 'placeholder="مثلاً: طلبية أبو خالد"></div></div>';

  h+='<div class="hero"><div class="lab">كلفة الطلبية كاملة</div>'
   + '<div class="val" id="ordCost">$'+money(T.cost)+'</div>'
   + '<div class="split">'
   + '<div><div class="k">الدزينات</div><div class="v" id="ordDoz">'+qty(T.doz)+'</div></div>'
   + '<div><div class="k">كلفة الدزينة</div><div class="v" id="ordUnit">'
   +   (T.doz>0?('$'+money4(T.unit)):'—')+'</div></div>'
   + '<div><div class="k">إجمالي البيع</div><div class="v" id="ordSale">'
   +   (T.sale>0?('$'+money(T.sale)):'—')+'</div></div>'
   + '</div></div>';

  h+='<div class="grid">'
   + kpi('ربح الطلبية','<span id="ordProf">'+(T.sale>0?usd(T.prof):'—')+'</span>',
         T.prof>=0?'pos':'neg',null,'chart')
   + kpi('هامش الربح','<span id="ordMarg">'+(T.marg==null?'—':(T.marg+'٪'))+'</span>',
         (T.marg!=null&&T.marg>=15)?'pos':'amb',null,'chart')
   + '</div>';

  if(T.badMix) h+='<div class="card pad" style="border-right:3px solid var(--amb)">'
    + '<div style="font-size:12.5px;color:var(--mut)">'+T.badMix
    + ' بند توزيع ألوانه ليس ١٢ فردة — افتح البند وصحّحه.</div></div>';
  if(T.noPrice) h+='<div class="fhint" style="padding:2px 4px 8px">'
    + T.noPrice+' بند بلا سعر بيع — الربح محسوب على الباقي فقط.</div>';

  h+=sec('بنود الطلبية', ORD.lines.length+' بند','أضف بند','ordAdd()','box');
  h+='<div class="card"><div class="sps">'+ORD.lines.map(function(L,i){
    var c=ordCalc(L), open=(ORDOPEN===i);
    var seg1='<div class="seg sm">'+CKIND.map(function(k){
      return '<button class="'+(k[0]===L.kind?'on':'')+'" onclick="ordSel('+i+',\'kind\',\''
        + k[0]+'\')">'+esc(k[0])+'</button>'; }).join('')+'</div>';
    var seg2='<div class="seg sm">'+CLEN.map(function(l){
      return '<button class="'+(l[0]===L.len?'on':'')+'" onclick="ordSel('+i+',\'len\',\''
        + l[0]+'\')">'+esc(l[0])+'</button>'; }).join('')+'</div>';
    var cells=COLORS.map(function(c2){
      var q=Number(L.mix[c2[0]]||0), g=c.C.per[c2[0]].g;
      return '<div class="cc'+(q?'':' z')+'">'
        + '<div class="h"><span class="sw" style="background:'+c2[2]+'"></span>'
        + '<span class="nm">'+esc(c2[1])+'</span>'
        + '<span class="w">'+(q?(g.toFixed(0)+' غ'):'')+'</span></div>'
        + '<div class="st"><button onclick="ordMix('+i+',\''+c2[0]+'\',-1)"'+(q?'':' disabled')
        + '>−</button><span class="q">'+q+'</span>'
        + '<button onclick="ordMix('+i+',\''+c2[0]+'\',1)">+</button></div></div>';
    }).join('');
    var quick=COLORS.map(function(c2){
      return '<button type="button" class="chp" onclick="ordMixOne('+i+',\''+c2[0]+'\')">'
        + esc(c2[1])+' كامل</button>'; }).join('')
      + '<button type="button" class="chp" onclick="ordMixDef('+i+')">التوزيع الافتراضي</button>';

    return '<div class="spr" style="flex-direction:column;align-items:stretch;gap:9px">'
     + '<div style="display:flex;align-items:center;gap:8px">'
     +   '<button class="lnk" style="flex:1;text-align:right" onclick="ordOpen('+i+')">'
     +     '<b>بند '+(i+1)+'</b>'
     +     '<span class="spu">'+esc(L.kind+' '+L.len)+' · '+esc(ordMixTxt(L))
     +       ' · كلفة الدزينة $'+money4(c.unit)+'</span></button>'
     +   '<button class="bkb" onclick="ordOpen('+i+')">'+(open?'إخفاء':'تعديل')+'</button>'
     +   '<button class="bkb" onclick="ordDel('+i+')">حذف</button>'
     + '</div>'
     + (open
        ? ('<div>'+seg1+seg2
           + '<div class="cmix sm">'+cells+'</div>'
           + '<div class="crem'+(c.n!==12?' bad':'')+'"><span>مجموع الفردات</span>'
           + '<span><b>'+c.n+'</b> من ١٢'
           + (c.n!==12?(' — '+(c.n>12?'زيادة ':'ناقص ')+Math.abs(12-c.n)):'')+'</span></div>'
           + '<div class="chps" style="margin:8px 0 0">'+quick+'</div>'
           + '<div class="fhint">وزن الدزينة '+c.C.W.toFixed(0)+' غ · '
           + 'خيط '+c.C.wY.toFixed(0)+' غ · سباندكس '+c.C.wSp.toFixed(0)+' غ'
           + (c.C.wPo>0?(' · بوليستر '+c.C.wPo.toFixed(0)+' غ'):'')+'</div>'
           + '</div>')
        : '')
     + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">'
     +   '<input class="ordf" id="odz'+i+'" type="text" inputmode="decimal" '
     +     'enterkeyhint="done" placeholder="عدد الدزينات"'
     +     ' value="'+esc(L.doz==null?'':L.doz)+'"'
     +     ' oninput="ordNum('+i+',\'doz\',this.value)">'
     +   '<input class="ordf" id="opr'+i+'" type="text" inputmode="decimal" '
     +     'enterkeyhint="done" placeholder="سعر بيع الدزينة $"'
     +     ' value="'+esc(L.price==null?'':L.price)+'"'
     +     ' oninput="ordNum('+i+',\'price\',this.value)">'
     + '</div>'
     + '<div class="brk">'
     +   '<div class="l"><div class="k">كلفة البند</div>'
     +     '<div class="v" id="oc'+i+'">'+usd(c.cost)+'</div></div>'
     +   '<div class="l"><div class="k">بيع البند</div>'
     +     '<div class="v" id="os'+i+'">'+(c.sale==null?'—':usd(c.sale))+'</div></div>'
     +   '<div class="l"><div class="k">ربح البند</div>'
     +     '<div class="v" id="op'+i+'">'+(c.prof==null?'—':usd(c.prof))+'</div></div>'
     + '</div></div>';
  }).join('')+'</div>'
   + '<div class="pad" style="display:flex;gap:8px">'
   +   '<button class="btn" onclick="ordAdd()">+ بند</button>'
   +   '<button class="btn g" onclick="ordReset()">إلغاء</button>'
   + '</div></div>';

  /* نفس إعدادات الحاسبة — متاحة من هنا أيضاً */
  h+= sec('إعدادات الحاسبة','تنطبق على كل البنود',null,null,'tools')
    + '<div class="tiles">'
    + tile('cal','المصاريف الأسبوعية','go(\'cfgWeek\')',
        money(cfgN('rent')+cfgN('labor')+cfgN('supplies')+cfgN('power'))+' $ بالأسبوع')
    + tile('thread','أسعار الخيوط','go(\'cfgYarn\')','٦ ألوان + سباندكس وبوليستر')
    + tile('scale','أوزان الدزينة','go(\'cfgWt\')','٨ أوزان','big')
    + '</div>';
  h+='<div class="fhint" style="padding:6px 4px">كلفة كل بند تُحتسب بنفس معادلة '
   + 'الحاسبة — الخيط بألوانه، والسباندكس والبوليستر، والمصاريف الثابتة، والامبلاج.</div>';
  return h;
}
function colName(k){
  for(var i=0;i<COLORS.length;i++) if(COLORS[i][0]===k) return COLORS[i][1];
  return k;
}

/* عندما تفتح «أوزان الدزينة» من الحاسبة ونوعك محدّد، منعرضلك وزن نوعك فقط.
   WTONLY = مفتاح الوزن المطلوب، أو فارغاً = اعرض كلها. */
var WTONLY='';
function goWt(){ WTONLY=wKeyOf(ctType()); go('cfgWt'); }
function wtAll(){ WTONLY=''; renderBody(); }
function scrCfgG(gk){
  var G=CFGG[gk];
  var flt=(gk==='wt' && WTONLY)
    ? G.f.filter(function(f){ return f[1]===WTONLY; }) : G.f;
  if(!flt.length) flt=G.f;
  var G={ t:G.t, ic:G.ic, f:flt, all:G.f };
  var rows=G.f.map(function(f){
    var a=(gk==='yarn')?avgPanel(f[1]):'';
    return '<div class="spr"><div class="spl">'+esc(f[0])
      + (f[2]?('<span class="spu">'+esc(f[2])+'</span>'):'')+'</div>'
      + (a?a.btn:'')
      + spin(f[1], cfgN(f[1]), f[3], f[4], f[5], '', f[6])+'</div>'
      + (a?a.panel:'');
  }).join('');
  return '<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="go(\'cost\')">‹ رجوع للحاسبة</button>'
    + sec(G.t, (gk==='wt'&&WTONLY) ? ('وزن '+esc(ctType())) : (G.f.length+' قيمة'),
          null,null,G.ic)
    + '<div class="card"><div class="sps">'+rows+'</div>'
    + '<div class="pad"><button class="btn" onclick="saveCfgG(\'' +gk+ '\')">حفظ</button></div>'
    + '</div>'
    + ((gk==='wt'&&WTONLY)
       ? ('<button class="btn g" style="width:100%;margin-top:10px" onclick="wtAll()">'
          + 'عرض كل الأوزان الثمانية</button>')
       : '')
    + '<div class="prange" style="margin-top:12px;text-align:center">'
    + 'اضغط − أو + لتغيير الرقم · اضغط مطوّلاً للتغيير السريع · أو اضغط على الرقم واكتبه</div>';
}
function saveCfgG(gk){
  var G=CFGG[gk], pairs={};
  var F=(gk==='wt' && WTONLY)
    ? G.f.filter(function(f){ return f[1]===WTONLY; }) : G.f;
  if(!F.length) F=G.f;
  for(var i=0;i<F.length;i++){
    var k=F[i][1], n=spGet(k);
    if(n==null){ toast('رقم غير صالح: '+F[i][0]); return; }
    pairs[k]=n;
  }
  for(var k2 in pairs) ST.cost[k2]=pairs[k2];
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); toast('حُفظت '+G.t); go('cost'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','settings',JSON.stringify({pairs:pairs}));
}
function askSaveCost(){
  var C=costCalc(CT.mix,ctType());
  if(C.n<=0){ toast('وزّع الفردات على الألوان أولاً'); return; }
  var old=CT.edit?findRec('cst',CT.edit):null;
  $('modal').innerHTML='<h3>'+(old?'تعديل الكلفة':'حفظ الكلفة')+'</h3>'
    + '<div class="fld"><label>اسم الكلفة *</label><input id="csName" type="text" value="'
    +   esc(old?old.name:'')+'" placeholder="مثلاً: رجالي أسود ١٢"></div>'
    + '<div class="fld"><label>ملاحظة</label><input id="csNote" type="text" value="'
    +   esc(old&&old.note?old.note:'')+'"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    + '<div class="l"><div class="k">'+esc(ctType())+' · '+C.n+' فردة</div>'
    +   '<div class="v">'+usd4(C.total)+'</div></div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doSaveCost()">حفظ</button></div>';
  $('mask').style.display='flex';
}
function doSaveCost(){
  var nm=$('csName').value.trim();
  if(!nm){ toast('اكتب اسم للكلفة'); $('csName').focus(); return; }
  var C=costCalc(CT.mix,ctType());
  var rec={ name:nm, date:today(), type:ctType(),
    black:Number(CT.mix.black||0), white:Number(CT.mix.white||0),
    navy:Number(CT.mix.navy||0), jeans:Number(CT.mix.jeans||0),
    light:Number(CT.mix.light||0), grey:Number(CT.mix.grey||0),
    spandexCost:C.sp, yarnCost:C.yarn, fixedCost:C.fixed, packCost:C.pack,
    total:C.total, price:CT.price, profit:(CT.price==null?null:r4(CT.price-C.total)),
    note:$('csNote').value.trim()||null };
  closeM();
  if(CT.edit){
    rec.id=CT.edit; localUpd('cst',rec); CT.edit=null;
    render(); enqueue('cst','update',rec); toast('حُفظ التعديل');
  } else {
    var tmp=localAdd('cst',rec); render();
    var wire=JSON.parse(JSON.stringify(rec)); if(isTmp(wire.id)) delete wire.id;
    Q.push({key:'cst',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
    toast('حُفظت الكلفة');
  }
}
function loadCost(id){
  var x=findRec('cst',id); if(!x) return;
  var t=str(x.type)||'رجالي';
  CT.kind='رجالي';
  for(var i=0;i<CKIND.length;i++) if(t.indexOf(CKIND[i][0])>-1) CT.kind=CKIND[i][0];
  CT.len=(t.indexOf('طويل')>-1)?'طويل':'قصير';
  CT.mix={ black:Number(x.black||0), white:Number(x.white||0), navy:Number(x.navy||0),
           jeans:Number(x.jeans||0), light:Number(x.light||0), grey:Number(x.grey||0) };
  CT.price=(x.price==null?null:Number(x.price));
  CT.edit=isTmp(id)?null:id;
  VIEW='cost'; render(); window.scrollTo(0,0);
  toast('فُتحت: '+(x.name||'كلفة'));
}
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
/* ═════════════════ فاتورة البيع ═════════════════ */
/* صفحة مستقلة بالفصحى، مهيّأة للطباعة أو الحفظ PDF.
   كل ما هو خارج الفاتورة ينخفي وقت الطباعة. */
/* الصورة محفوظة بمكان واحد فقط — بـCode.gs — والخادم يحطّها هنا وقت الفتح. */

var FACT = {
  name:'معمل ذوق للجوارب الفاخرة',
  owner:'', phone:'',
  addr:'',
  mail:'',
  slogan:'تصنيع جوارب بجودة فاخرة وأسعار منافسة'
};
var INV=null;
function openInv(id){ INV=id; VIEW='inv'; render(); window.scrollTo(0,0); }
function arDate(d){
  if(!d) return '—';
  var p=String(d).split('-');
  if(p.length!==3) return String(d);
  var M=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب',
         'أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
  return Number(p[2])+' '+M[Number(p[1])-1]+' '+p[0];
}
function scrInv(){
  var s=findRec('sal',INV);
  if(!s) return '<div class="card"><div class="empty">لم أجد البيعة</div></div>';
  var c=saleCalc(s);
  var pays=ST.payments.filter(function(p){
    return p.saleId!=null && String(p.saleId)===String(s.id); });
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'sal\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="previewInv()">معاينة</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printInv()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;'
    +   'justify-content:center;gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareInv()">'
    +   svg('share',2.1)+'<span>مشاركة</span></button>'
    + '</div>';
  h+='<div id="invoice" class="inv">';
  /* الترويسة */
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">فاتورة مبيع</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(s.id)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(s.date))+'</div></div></div>';
  /* بيانات الزبون */
  h+='<div class="invsec"><div class="invlbl">السّادة</div>'
   + '<div class="invcust">'+esc(s.customer||'—')+'</div>'
   + (s.item?('<div class="invitem">البيان: '+esc(s.item)+'</div>'):'')+'</div>';
  /* جدول الكميات */
  var pr=(s.price==null)?null:Number(s.price);
  h+='<table class="invt2"><thead><tr>'
   + '<th>البيان</th><th>الكمية (دزينة)</th><th>سعر الدزينة</th><th>القيمة</th>'
   + '</tr></thead><tbody>'
   + '<tr><td>الكمية المتّفق على توريدها</td><td class="n">'+qty(c.doz)+'</td>'
   +   '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
   +   '<td class="n">'+(c.agr==null?'—':usd(c.agr))+'</td></tr>'
   + '<tr><td>الكمية المسلَّمة فعلياً</td><td class="n">'+qty(c.dl)+'</td>'
   +   '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
   +   '<td class="n">'+(c.dv==null?'—':usd(c.dv))+'</td></tr>'
   + (c.rem>0?('<tr><td>المتبقّي للتسليم لاحقاً</td><td class="n">'+qty(c.rem)+'</td>'
       + '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
       + '<td class="n">'+(pr==null?'—':usd(r2(c.rem*pr)))+'</td></tr>'):'')
   + '</tbody></table>';
  /* الحساب */
  var dsc=Number(s.disc)||0, dnote=str(s.discNote).trim();
  h+='<div class="invsum">'
   + (dsc?('<div class="invrow"><span>قيمة البضاعة قبل الخصم</span><b>'
       + (c.dv==null?'—':usd(r2(c.dv+dsc)))+'</b></div>'
       + '<div class="invrow"><span>الخصم</span><b>−'+usd(dsc)+'</b></div>'):'')
   + '<div class="invrow"><span>قيمة البضاعة المسلَّمة'+(dsc?' بعد الخصم':'')+'</span><b>'
   +   (c.dv==null?'—':usd(c.dv))+'</b></div>'
   + '<div class="invrow"><span>المبالغ المقبوضة</span><b>'+usd(c.got)+'</b></div>'
   + '<div class="invrow tot"><span>الرصيد المستحقّ</span><b>'
   +   (c.lft==null?'—':usd(c.lft))+'</b></div></div>';
  if(dnote) h+='<div class="invnote"><b>تفاصيل الخصم:</b> '+esc(dnote)+'</div>';
  /* الدفعات */
  if(pays.length){
    h+='<div class="invsec"><div class="invlbl">بيان الدفعات المقبوضة</div>'
     + '<table class="invt2"><thead><tr><th>التاريخ</th><th>طريقة القبض</th>'
     + '<th>المبلغ</th></tr></thead><tbody>'
     + pays.map(function(p){
         return '<tr><td>'+esc(arDate(p.date))+'</td><td>'+esc(p.method||'—')+'</td>'
           + '<td class="n">'+usd(p.amount)+'</td></tr>'; }).join('')
     + '</tbody></table></div>';
  }
  if(c.rem>0){
    h+='<div class="invnote">تُسلَّم الكمية المتبقّية البالغة '+qty(c.rem)
     + ' دزينة وفق ما يُتَّفق عليه بين الطرفين.</div>';
  }
  /* التوقيعان */
  h+='<div class="invsig"><div><div class="sigl"></div>توقيع البائع</div>'
   + '<div><div class="sigl"></div>توقيع المستلِم</div></div>';
  /* الذيل */
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div>'
   + '</div>';
  h+='</div>';
  return h;
}
/* ═══ رسم الفاتورة كصورة ومشاركتها ═══
   منرسمها على canvas بدل لا نصوّر الصفحة — هكذا ما منحتاج أي مكتبة
   خارجية، والنتيجة صورة نظيفة تنشارك كما هي على واتساب. */
function invCanvas(cb){
  var s=findRec('sal',INV);
  if(!s){ cb(null); return; }
  var c=saleCalc(s);
  var pays=ST.payments.filter(function(p){
    return p.saleId!=null && String(p.saleId)===String(s.id); });
  var W=1000, PAD=64;
  var cv=document.createElement('canvas');
  var ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=true;
  try{ ctx.imageSmoothingQuality='high'; }catch(e){}
  var GREEN='#0C5A55', INK='#15171c', MUT='#61697a', LINE='#dfe3e8', SOFT='#f1f5f4';
  var F='"Noto Naskh Arabic","Segoe UI",system-ui,-apple-system,sans-serif';
  function fnt(sz,w){ ctx.font=(w||'400')+' '+sz+'px '+F; }
  function txt(t,x,y,sz,w,col,align,ltr){
    fnt(sz,w); ctx.fillStyle=col||INK;
    ctx.textAlign=align||'right';
    ctx.direction=ltr?'ltr':'rtl';
    ctx.fillText(str(t),x,y);
  }
  function line(x1,y1,x2,y2,col,wd){
    ctx.strokeStyle=col||LINE; ctx.lineWidth=wd||1;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  function box(x,y,w,h,fill,stroke){
    if(fill){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.strokeRect(x+.5,y+.5,w-1,h-1); }
  }
  var rows=[['الكمية المتّفق على توريدها',c.doz,c.agr],
            ['الكمية المسلَّمة فعلياً',c.dl,c.dv]];
  if(c.rem>0) rows.push(['المتبقّي للتسليم لاحقاً',c.rem,
                         (s.price==null?null:r2(c.rem*s.price))]);
  /* منرسم على لوحة طويلة ومنقصّها بالآخر على الارتفاع الفعلي —
     أضمن من حساب الطول مسبقًا، لا ينقطع ولا يبقى فراغ */
  cv.width=W; cv.height=2600;
  ctx.textBaseline='alphabetic';
  box(0,0,W,cv.height,'#ffffff');
  var img=new Image();
  img.onload=function(){ draw(img); };
  img.onerror=function(){ draw(null); };
  img.src=LOGO;
  function draw(logo){
    var R=W-PAD, L=PAD, y=PAD;
    /* ── الترويسة ── */
    if(logo){ ctx.save(); ctx.beginPath();
      var lx=R-132, ly=y;
      if(ctx.roundRect){ ctx.roundRect(lx,ly,132,132,18); } else { ctx.rect(lx,ly,132,132); }
      ctx.clip(); ctx.drawImage(logo,lx,ly,132,132); ctx.restore(); }
    txt('فاتورة مبيع', L, y+40, 28, '800', INK, 'left');
    ctx.font='800 28px '+F;
    var tw2=ctx.measureText('فاتورة مبيع').width;
    var tx = logo ? (R-150) : R;
    var room2=tx-(L+tw2+30), nsz2=34;
    ctx.font='800 34px '+F;
    while(nsz2>20 && ctx.measureText(FACT.name).width>room2){
      nsz2-=2; ctx.font='800 '+nsz2+'px '+F;
    }
    txt(FACT.name, tx, y+44, nsz2, '800', GREEN);
    var ssz2=18; ctx.font='400 18px '+F;
    while(ssz2>12 && ctx.measureText(FACT.slogan).width>room2){
      ssz2-=1; ctx.font='400 '+ssz2+'px '+F;
    }
    txt(FACT.slogan, tx, y+78, ssz2, '400', MUT);
    txt('رقم '+s.id, L, y+72, 19, '400', MUT, 'left');
    txt(arDate(s.date), L, y+100, 19, '400', MUT, 'left');
    y+=154;
    line(L,y,R,y,GREEN,3.5);
    y+=48;
    /* ── الزبون ── */
    txt('السّادة', R, y, 18, '700', MUT);
    y+=40;
    txt(str(s.customer)||'—', R, y, 32, '750', INK);
    y+=34;
    if(s.item){ txt('البيان: '+str(s.item), R, y, 20, '400', '#3d4453'); y+=28; }
    y+=24;
    /* ── الجدول ── */
    var cw=[ (R-L)*0.40, (R-L)*0.20, (R-L)*0.18, (R-L)*0.22 ];
    var cx=[R, R-cw[0], R-cw[0]-cw[1], R-cw[0]-cw[1]-cw[2]];
    var hh=50;
    box(L,y,R-L,hh,SOFT,LINE);
    txt('البيان',       cx[0]-14, y+33, 19, '700');
    txt('الكمية (دزينة)',cx[1]-14, y+33, 19, '700');
    txt('سعر الدزينة',   cx[2]-14, y+33, 19, '700');
    txt('القيمة',        cx[3]-14, y+33, 19, '700');
    y+=hh;
    rows.forEach(function(rw){
      box(L,y,R-L,54,null,LINE);
      txt(rw[0], cx[0]-14, y+35, 20, '400');
      txt(qty(rw[1]), cx[1]-14, y+35, 20, '400', INK, 'right', true);
      txt(s.price==null?'—':usdP(s.price), cx[2]-14, y+35, 20, '400', INK, 'right', true);
      txt(rw[2]==null?'—':usdP(rw[2]), cx[3]-14, y+35, 20, '600', INK, 'right', true);
      y+=54;
    });
    y+=34;
    /* ── الحساب ── */
    var dsc=Number(s.disc)||0, dnote=str(s.discNote).trim();
    var sums=(dsc?[['قيمة البضاعة قبل الخصم', (c.dv==null?null:r2(c.dv+dsc)), false],
                   ['الخصم', '−'+usdP(dsc), false]]:[])
      .concat([[dsc?'قيمة البضاعة المسلَّمة بعد الخصم':'قيمة البضاعة المسلَّمة', c.dv, false],
              ['المبالغ المقبوضة', c.got, false],
              ['الرصيد المستحقّ', c.lft, true]]);
    sums.forEach(function(sm){
      var hgt=sm[2]?62:52;
      box(L,y,R-L,hgt, sm[2]?SOFT:null, LINE);
      txt(sm[0], R-16, y+(sm[2]?41:35), sm[2]?23:20, sm[2]?'800':'400');
      txt(sm[1]==null?'—':(typeof sm[1]==='string'?sm[1]:usdP(sm[1])), L+16, y+(sm[2]?41:35),
          sm[2]?24:20, sm[2]?'800':'600', INK, 'left', true);
      y+=hgt;
    });
    if(dnote){
      /* تفاصيل الخصم — سطر أو أكتر حسب الطول */
      y+=30;
      txt('تفاصيل الخصم', R, y, 18, '700', MUT);
      y+=32;
      ctx.font='400 20px '+F;
      var wds=dnote.split(/\s+/), cur='', lines=[];
      wds.forEach(function(wd){
        var t2=cur?(cur+' '+wd):wd;
        if(ctx.measureText(t2).width>(R-L-10) && cur){ lines.push(cur); cur=wd; } else cur=t2;
      });
      if(cur) lines.push(cur);
      lines.forEach(function(ln){ txt(ln, R, y, 20, '400', INK); y+=30; });
    }
    y+=36;
    /* ── الدفعات ── */
    if(pays.length){
      txt('بيان الدفعات المقبوضة', R, y, 18, '700', MUT);
      y+=26;
      box(L,y,R-L,46,SOFT,LINE);
      txt('التاريخ', R-14, y+31, 18, '700');
      txt('طريقة القبض', R-(R-L)*0.40-14, y+31, 18, '700');
      txt('المبلغ', L+(R-L)*0.24-14, y+31, 18, '700');
      y+=46;
      pays.forEach(function(p){
        box(L,y,R-L,48,null,LINE);
        txt(arDate(p.date), R-14, y+32, 19, '400');
        txt(str(p.method)||'—', R-(R-L)*0.40-14, y+32, 19, '400');
        txt(usdP(p.amount), L+16, y+32, 19, '600', INK, 'left', true);
        y+=48;
      });
      y+=30;
    }
    if(c.rem>0){
      box(L,y,R-L,54,'#f8f9fa',null);
      box(R-4,y,4,54,GREEN,null);
      txt('تُسلَّم الكمية المتبقّية البالغة '+qty(c.rem)+' دزينة وفق ما يُتَّفق عليه بين الطرفين.',
          R-18, y+34, 19, '400', '#3d4453');
      y+=76;
    }
    /* ── التواقيع ── */
    y+=54;
    var mid=(L+R)/2;
    line(mid+40, y, R, y, '#9aa3b0', 1);
    line(L, y, mid-40, y, '#9aa3b0', 1);
    txt('توقيع البائع', (mid+40+R)/2, y+32, 19, '400', MUT, 'center');
    txt('توقيع المستلِم', (L+mid-40)/2, y+32, 19, '400', MUT, 'center');
    y+=76;
    /* ── الذيل ── */
    line(L,y,R,y,LINE,1);
    y+=30;
    if(logo){ ctx.save(); ctx.beginPath();
      if(ctx.roundRect){ ctx.roundRect(mid-30,y-6,60,60,12); } else { ctx.rect(mid-30,y-6,60,60); }
      ctx.clip(); ctx.drawImage(logo,mid-30,y-6,60,60); ctx.restore(); y+=72; }
    txt(FACT.name+' — '+FACT.owner, mid, y+16, 21, '750', GREEN, 'center');
    txt('\u200E'+FACT.phone+'\u200E  ·  '+FACT.addr, mid, y+46, 18, '400', MUT, 'center');
    txt(FACT.mail, mid, y+74, 18, '400', MUT, 'center');
    y+=86;
    /* القصّ على الارتفاع الفعلي + هامش سفلي */
    var fin=Math.min(Math.ceil(y+PAD+20), cv.height);
    var out=document.createElement('canvas');
    out.width=W; out.height=fin;
    var o=out.getContext('2d');
    o.fillStyle='#ffffff'; o.fillRect(0,0,W,fin);
    o.drawImage(cv,0,0,W,fin,0,0,W,fin);
    cb(out);
  }
}
function invPNG(cb){
  invCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(b){ cb(b); },'image/png');
  });
}
/* نسخة بلا وسوم HTML — الرسم على canvas لا يفهم <bdi> */
function usdP(x){
  if(x==null||x==='') return '—';
  var n=Number(x)||0;
  return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',
    {minimumFractionDigits:2,maximumFractionDigits:2});
}
/* ═══ بناء ملف PDF حقيقي بلا أي مكتبة خارجية ═══
   منحط صورة الفاتورة (JPEG) جوّا هيكل PDF بسيط: صفحة واحدة
   بمقاس الصورة نفسها. النتيجة ملف .pdf ينفتح بأي جهاز. */
function buildPDF(jpegBytes, iw, ih){
  var PW=595.28, PH=PW*ih/iw;                  /* عرض A4 والارتفاع بالتناسب */
  var enc=function(s){
    var a=new Uint8Array(s.length);
    for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i)&0xff;
    return a;
  };
  var parts=[], len=0, offs=[];
  function push(x){
    var b=(typeof x==='string')?enc(x):x;
    parts.push(b); len+=b.length;
  }
  function obj(n,body,stream){
    offs[n]=len;
    push(n+' 0 obj\n'+body+'\n');
    if(stream){ push('stream\n'); push(stream); push('\nendstream\n'); }
    push('endobj\n');
  }
  var f2=function(x){ return (Math.round(x*100)/100).toString(); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+f2(PW)+' '+f2(PH)+']'
      + ' /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4,'<< /Type /XObject /Subtype /Image /Width '+iw+' /Height '+ih
      + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '
      + jpegBytes.length+' >>', jpegBytes);
  var cont='q '+f2(PW)+' 0 0 '+f2(PH)+' 0 0 cm /Im0 Do Q';
  obj(5,'<< /Length '+cont.length+' >>', enc(cont));
  var xref=len;
  var x='xref\n0 6\n0000000000 65535 f \n';
  for(var i=1;i<=5;i++){
    var o=String(offs[i]); while(o.length<10) o='0'+o;
    x+=o+' 00000 n \n';
  }
  push(x);
  push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  var out=new Uint8Array(len), p=0;
  for(var k=0;k<parts.length;k++){ out.set(parts[k],p); p+=parts[k].length; }
  return new Blob([out],{type:'application/pdf'});
}
/* يرسم الفاتورة وبيرجّعها PDF */
function invPDF(cb){
  invCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(jb){
      if(!jb){ cb(null); return; }
      var fr=new FileReader();
      fr.onload=function(){
        try { cb(buildPDF(new Uint8Array(fr.result), cv.width, cv.height)); }
        catch(e){ logErr('بناء PDF',e); cb(null); }
      };
      fr.onerror=function(){ cb(null); };
      fr.readAsArrayBuffer(jb);
    },'image/jpeg',0.92);
  });
}
/* اسم الملف: معمل ذوق - الزبون - رقم الفاتورة - يوم-شهر */
function invFileName(){
  var s=findRec('sal',INV);
  var cust=str(s&&s.customer).trim().replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ');
  var d=str(s&&s.date).split('-');
  var dm=(d.length===3)?(d[2]+'-'+d[1]):'';
  return 'معمل ذوق - '+(cust||'زبون')+' - '+(s?s.id:'')+' - '+dm;
}
/* ═══ إرسال بالواتساب ═══
   واتساب لا يستقبل ملف عبر رابط — النص فقط. فمنبعت الفاتورة
   كنص مرتّب، ومنفتح محادثة الزبون مباشرة إذا رقمه مسجّل. */
function invText(){
  var s=findRec('sal',INV);
  if(!s) return '';
  var c=saleCalc(s);
  var L=[];
  L.push('*'+FACT.name+'*');
  L.push(FACT.slogan);
  L.push('━━━━━━━━━━━━━');
  L.push('*فاتورة مبيع رقم '+s.id+'*');
  L.push('التاريخ: '+arDate(s.date));
  L.push('السّادة: '+str(s.customer));
  if(s.item) L.push('البيان: '+str(s.item));
  L.push('━━━━━━━━━━━━━');
  L.push('الكمية المتّفق على توريدها: '+qty(c.doz)+' دزينة');
  L.push('الكمية المسلَّمة فعلياً: '+qty(c.dl)+' دزينة');
  if(c.rem>0) L.push('المتبقّي للتسليم: '+qty(c.rem)+' دزينة');
  if(s.price!=null) L.push('سعر الدزينة: '+usdP(s.price));
  L.push('━━━━━━━━━━━━━');
  if(Number(s.disc)){
    L.push('الخصم: −'+usdP(Number(s.disc)));
    if(str(s.discNote).trim()) L.push('تفاصيل الخصم: '+str(s.discNote).trim());
  }
  L.push('قيمة البضاعة المسلَّمة: '+(c.dv==null?'—':usdP(c.dv)));
  L.push('المبالغ المقبوضة: '+usdP(c.got));
  L.push('*الرصيد المستحقّ: '+(c.lft==null?'—':usdP(c.lft))+'*');
  L.push('━━━━━━━━━━━━━');
  L.push(FACT.name+' — '+FACT.owner);
  L.push(FACT.phone);
  L.push(FACT.addr);
  return L.join('\n');
}
function waInv(){
  var s=findRec('sal',INV);
  if(!s){ toast('لم أجد البيعة'); return; }
  var m=merchByName(str(s.customer).trim());
  var num=m?str(m.whats||m.phone).replace(/\D/g,''):'';
  var url='https://wa.me/'+num+'?text='+encodeURIComponent(invText());
  var w=window.open(url,'_blank');
  if(!w) location.href=url;
  toast(num?(' يفتح محادثة '+str(s.customer)):'اختر المستلِم من واتساب');
}
function shareInv(){
  var s=findRec('sal',INV);
  if(!s){ toast('لم أجد البيعة'); return; }
  busy(true);
  invPDF(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الفاتورة'); return; }
    var fn=invFileName()+'.pdf';
    var cap='فاتورة مبيع رقم '+s.id+' — '+FACT.name
          + '\n' + str(s.customer) + ' · ' + arDate(s.date);
    var file=null;
    try { file=new File([blob], fn, {type:'application/pdf'}); } catch(e){}
    /* المشاركة المباشرة — هنا يظهر واتساب بقائمة النظام */
    if(file && navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      navigator.share({ files:[file], title:'فاتورة مبيع رقم '+s.id, text:cap })
        .then(function(){ toast('تمت المشاركة'); })
        .catch(function(err){
          if(err && err.name==='AbortError') return;
          logErr('مشاركة PDF', err); saveBlob(blob,fn);
        });
      return;
    }
    /* الجهاز لا يدعم مشاركة الملفات — منشرح ومنعطي البدائل */
    noShareHelp(blob,fn);
  });
}
/* إذا المشاركة المباشرة ليس متاحة */
function noShareHelp(blob,fn){
  var u=URL.createObjectURL(blob);
  $('modal').innerHTML='<h3>مشاركة الفاتورة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'
    + 'متصفّحك لا يسمح بإرسال الملف مباشرة. اختر واحدة من هاتين الطريقتين:</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + '<a href="'+u+'" download="'+esc(fn)+'" onclick="closeM()" '
    +   'style="display:flex;align-items:center;gap:12px;padding:14px;text-decoration:none;'
    +   'color:var(--ink);font-weight:600;font-size:14.5px">'
    +   svg('pdf')+'<span>نزّل الـPDF وشاركه من الملفات</span></a>'
    + '<button onclick="closeM();waInv()">'+svg('whats')
    +   '<span>أرسل تفاصيل الفاتورة نصّاً بالواتساب</span></button>'
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}
function saveBlob(b,fn){
  try{
    var u=URL.createObjectURL(b), a=document.createElement('a');
    a.href=u; a.download=fn;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },1500);
    toast('نزّلت الصورة — شاركها من معرض الصور');
  }catch(e){ logErr('تنزيل الفاتورة',e); toast('لم أتمكن من تنزيل الصورة'); }
}
/* معاينة الصورة قبل المشاركة */
function previewInv(){
  busy(true);
  invPNG(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الصورة'); return; }
    var u=URL.createObjectURL(blob);
    $('modal').innerHTML='<h3>معاينة الفاتورة</h3>'
      + '<img src="'+u+'" style="width:100%;border-radius:10px;border:1px solid var(--line)">'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
      + '<button class="btn" onclick="closeM();shareInv()">مشاركة</button></div>';
    $('mask').style.display='flex';
  });
}
function printInv(){
  var old=document.title;
  document.title=invFileName();
  var back=function(){ document.title=old; };
  try {
    window.print();
    setTimeout(back,1500);
  } catch(e){ back(); toast('استعمل زر المشاركة ← طباعة'); }
}
/* ═════════════════ الوصولات ═════════════════ */
/* مولّد عام: ياخد «مواصفة وصل» وبيرسمها على canvas ومنها PDF.
   ينستعمل لوصل استلام الدفعات من الزبائن ولوصولات الامبلاج. */
var RCPT=null;   /* المواصفة الحالية */
function openRcpt(kind,id){
  var D=null;
  if(kind==='pay')  D=payRcpt(id);
  if(kind==='pack') D=packRcpt(id);
  if(!D){ toast('لم أجد السجل'); return; }
  RCPT=D; VIEW='rcpt'; render(); window.scrollTo(0,0);
}
/* ── وصل استلام دفعة من زبون ── */
function payRcpt(id){
  var p=findRec('pay',id); if(!p) return null;
  var cust=str(p.customer).trim();
  var sl=(p.saleId!=null)?findRec('sal',p.saleId):null;
  var info=[['التاريخ', arDate(p.date)]];
  if(p.method) info.push(['طريقة القبض', str(p.method)]);
  if(sl) info.push(['عن البيعة', 'رقم '+sl.id+' — '+saleLabel(sl)]);
  if(p.note) info.push(['ملاحظات', str(p.note)]);
  /* الوصل يثبت المبلغ المقبوض فقط — رصيد الزبون شغل داخلي
     وما له محل بورقة توصل لإيده. */
  var sums=[['المبلغ المقبوض', usdP(p.amount), 1]];
  return {
    kind:'pay', id:id,
    title:'وصل استلام مبلغ',
    no: str(id).slice(-6),
    date: p.date,
    partyLabel:'استلمنا من السّادة',
    party: cust,
    lead:'نُقرّ باستلام المبلغ المبيّن أدناه:',
    info: info,
    sums: sums,
    sign: ['توقيع المستلِم', 'توقيع الدافع'],
    fileParty: cust
  };
}
/* ── وصل تسليم/استلام امبلاج ── */
function packRcpt(id){
  var p=findRec('pack',id); if(!p) return null;
  var out=pkOut(p);
  var shop=str(p.shop).trim();
  /* ═══ وصل الورشة: كميات وتواريخ فقط ═══
     ما منحط أجور ولا أسعار ولا مواعيد — الورقة التي توصل لإيد
     الورشة تثبت البضاعة التي راحت واللي رجعت، والحساب شغل داخلي. */
  var info=[[out?'تاريخ الاستلام':'تاريخ التسليم', arDate(p.date)],
            ['الصنف', pkItem(p)],
            ['عدد الدزينات', qty(p.dozens)+' دزينة']];
  if(out && str(p.ref)){
    var o2=findRec('pack',str(p.ref));
    if(o2) info.push(['تاريخ التسليم للورشة', arDate(o2.date)]);
  }
  if(p.note) info.push(['ملاحظات', str(p.note)]);

  var sums=[[out?'الكمية المستلَمة':'الكمية المسلَّمة', qty(p.dozens)+' دزينة', 1]];
  return {
    kind:'pack', id:id,
    title: out?'وصل استلام من الورشة':'وصل تسليم للورشة',
    no: str(id).slice(-6),
    date: p.date,
    partyLabel:'ورشة الامبلاج',
    party: shop,
    lead: out ? 'نُقرّ باستلام البضاعة المبيّنة أدناه من الورشة:'
              : 'نُقرّ تسليم البضاعة المبيّنة أدناه إلى الورشة:',
    info: info,
    sums: sums,
    sign: out?['توقيع المستلِم','توقيع الورشة']:['توقيع المسلِّم','توقيع الورشة'],
    fileParty: shop
  };
}
function rcptFileName(){
  var D=RCPT; if(!D) return 'وصل';
  var pt=str(D.fileParty).replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim();
  var d=str(D.date).split('-');
  var dm=(d.length===3)?(d[2]+'-'+d[1]):'';
  var t=(D.kind==='pay')?'وصل استلام':(D.kind==='yinv')?'فاتورة خيط':'وصل امبلاج';
  return 'معمل ذوق - '+t+' - '+(pt||'—')+' - '+D.no+' - '+dm;
}
/* ── الشاشة ── */
function scrRcpt(){
  var D=RCPT;
  if(!D) return '<div class="card"><div class="empty">لا يوجد وصل</div></div>';
  var backTo = (D.kind==='pay') ? 'cust' : 'pack';
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'' +backTo+ '\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="previewRcpt()">معاينة</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printRcpt()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;justify-content:center;'
    +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareRcpt()">'
    +   svg('share',2.1)+'<span>مشاركة</span></button>'
    + '</div>';
  h+='<div id="invoice" class="inv">';
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">'+esc(D.title)+'</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(D.no)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(D.date))+'</div></div></div>';
  h+='<div class="invsec"><div class="invlbl">'+esc(D.partyLabel)+'</div>'
   + '<div class="invcust">'+esc(D.party)+'</div>'
   + '<div class="invitem">'+esc(D.lead)+'</div></div>';
  h+='<table class="invt2"><tbody>'+D.info.map(function(r){
      return '<tr><td>'+esc(r[0])+'</td><td class="n">'+esc(r[1])+'</td></tr>';
    }).join('')+'</tbody></table>';
  h+='<div class="invsum">'+D.sums.map(function(r){
      return '<div class="invrow'+(r[2]?' tot':'')+'"><span>'+esc(r[0])+'</span>'
        + '<b>'+esc(r[1])+'</b></div>';
    }).join('')+'</div>';
  h+='<div class="invsig"><div><div class="sigl"></div>'+esc(D.sign[0])+'</div>'
   + '<div><div class="sigl"></div>'+esc(D.sign[1])+'</div></div>';
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div></div>';
  h+='</div>';
  return h;
}
/* ── الرسم على canvas ── */
function rcptCanvas(cb){
  var D=RCPT; if(!D){ cb(null); return; }
  var W=1000, PAD=64;
  var cv=document.createElement('canvas');
  var ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=true;
  try{ ctx.imageSmoothingQuality='high'; }catch(e){}
  var GREEN='#0C5A55', INK='#15171c', MUT='#61697a', LINE='#dfe3e8', SOFT='#f1f5f4';
  var F='"Noto Naskh Arabic","Segoe UI",system-ui,-apple-system,sans-serif';
  function txt(t,x,y,sz,w,col,align,ltr){
    ctx.font=(w||'400')+' '+sz+'px '+F; ctx.fillStyle=col||INK;
    ctx.textAlign=align||'right'; ctx.direction=ltr?'ltr':'rtl';
    ctx.fillText(str(t),x,y);
  }
  function line(x1,y1,x2,y2,col,wd){
    ctx.strokeStyle=col||LINE; ctx.lineWidth=wd||1;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  function box(x,y,w,h,fill,stroke){
    if(fill){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.strokeRect(x+.5,y+.5,w-1,h-1); }
  }
  cv.width=W; cv.height=2200;
  ctx.textBaseline='alphabetic';
  box(0,0,W,cv.height,'#ffffff');
  var img=new Image();
  img.onload=function(){ draw(img); };
  img.onerror=function(){ draw(null); };
  img.src=LOGO;
  function draw(logo){
    var R=W-PAD, L=PAD, y=PAD;
    if(logo){ ctx.save(); ctx.beginPath();
      var lx=R-132;
      if(ctx.roundRect) ctx.roundRect(lx,y,132,132,18); else ctx.rect(lx,y,132,132);
      ctx.clip(); ctx.drawImage(logo,lx,y,132,132); ctx.restore(); }
    /* العنوان أول — منقيس عرضه ومنحجز له مكان، والباقي لاسم المعمل */
    ctx.font='800 25px '+F;
    var tw=ctx.measureText(str(D.title)).width;
    var tsz=25;
    if(tw>300){ tsz=21; ctx.font='800 21px '+F; tw=ctx.measureText(str(D.title)).width; }
    txt(D.title, L, y+40, tsz, '800', INK, 'left');
    txt('رقم '+D.no, L, y+72, 19, '400', MUT, 'left');
    txt(arDate(D.date), L, y+100, 19, '400', MUT, 'left');
    var tx=logo?(R-150):R;
    var room=tx-(L+tw+30);            /* المساحة المتاحة لاسم المعمل */
    var nsz=34;
    ctx.font='800 34px '+F;
    while(nsz>20 && ctx.measureText(FACT.name).width>room){
      nsz-=2; ctx.font='800 '+nsz+'px '+F;
    }
    txt(FACT.name, tx, y+44, nsz, '800', GREEN);
    var ssz=18; ctx.font='400 18px '+F;
    while(ssz>12 && ctx.measureText(FACT.slogan).width>room){
      ssz-=1; ctx.font='400 '+ssz+'px '+F;
    }
    txt(FACT.slogan, tx, y+78, ssz, '400', MUT);
    y+=154; line(L,y,R,y,GREEN,3.5); y+=48;
    txt(D.partyLabel, R, y, 18, '700', MUT); y+=40;
    txt(D.party, R, y, 32, '750', INK); y+=34;
    txt(D.lead, R, y, 20, '400', '#3d4453'); y+=48;
    D.info.forEach(function(r){
      box(L,y,R-L,52,null,LINE);
      txt(r[0], R-16, y+34, 20, '400');
      txt(r[1], L+16, y+34, 20, '650', INK, 'left', true);
      y+=52;
    });
    y+=32;
    D.sums.forEach(function(r){
      var hgt=r[2]?66:52;
      box(L,y,R-L,hgt, r[2]?SOFT:null, LINE);
      txt(r[0], R-16, y+(r[2]?43:34), r[2]?24:20, r[2]?'800':'400');
      txt(r[1], L+16, y+(r[2]?43:34), r[2]?26:20, r[2]?'800':'650', INK, 'left', true);
      y+=hgt;
    });
    y+=90;
    var mid=(L+R)/2;
    line(mid+40, y, R, y, '#9aa3b0', 1);
    line(L, y, mid-40, y, '#9aa3b0', 1);
    txt(D.sign[0], (mid+40+R)/2, y+32, 19, '400', MUT, 'center');
    txt(D.sign[1], (L+mid-40)/2, y+32, 19, '400', MUT, 'center');
    y+=76;
    line(L,y,R,y,LINE,1); y+=30;
    if(logo){ ctx.save(); ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(mid-30,y-6,60,60,12); else ctx.rect(mid-30,y-6,60,60);
      ctx.clip(); ctx.drawImage(logo,mid-30,y-6,60,60); ctx.restore(); y+=72; }
    txt(FACT.name+' — '+FACT.owner, mid, y+16, 21, '750', GREEN, 'center');
    txt('‎'+FACT.phone+'‎  ·  '+FACT.addr, mid, y+46, 18, '400', MUT, 'center');
    txt(FACT.mail, mid, y+74, 18, '400', MUT, 'center');
    y+=86;
    var fin=Math.min(Math.ceil(y+PAD+20), cv.height);
    var out=document.createElement('canvas');
    out.width=W; out.height=fin;
    var o=out.getContext('2d');
    o.fillStyle='#ffffff'; o.fillRect(0,0,W,fin);
    o.drawImage(cv,0,0,W,fin,0,0,W,fin);
    cb(out);
  }
}
function rcptPDF(cb){
  rcptCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(jb){
      if(!jb){ cb(null); return; }
      var fr=new FileReader();
      fr.onload=function(){
        try{ cb(buildPDF(new Uint8Array(fr.result), cv.width, cv.height)); }
        catch(e){ logErr('بناء PDF للوصل',e); cb(null); }
      };
      fr.onerror=function(){ cb(null); };
      fr.readAsArrayBuffer(jb);
    },'image/jpeg',0.92);
  });
}
function shareRcpt(){
  var D=RCPT; if(!D){ toast('لا يوجد وصل'); return; }
  busy(true);
  rcptPDF(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الوصل'); return; }
    var fn=rcptFileName()+'.pdf';
    var cap=D.title+' — '+FACT.name+'\n'+str(D.party)+' · '+arDate(D.date);
    var file=null;
    try{ file=new File([blob], fn, {type:'application/pdf'}); }catch(e){}
    if(file && navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      navigator.share({ files:[file], title:D.title, text:cap })
        .then(function(){ toast('تمت المشاركة'); })
        .catch(function(err){
          if(err && err.name==='AbortError') return;
          logErr('مشاركة وصل',err); saveBlob(blob,fn);
        });
      return;
    }
    noShareHelp(blob,fn);
  });
}
function previewRcpt(){
  busy(true);
  rcptCanvas(function(cv){
    busy(false);
    if(!cv){ toast('لم أتمكن من تجهيز الوصل'); return; }
    cv.toBlob(function(bl){
      var u=URL.createObjectURL(bl);
      $('modal').innerHTML='<h3>معاينة الوصل</h3>'
        + '<img src="'+u+'" style="width:100%;border-radius:10px;border:1px solid var(--line)">'
        + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
        + '<button class="btn" onclick="closeM();shareRcpt()">مشاركة</button></div>';
      $('mask').style.display='flex';
    },'image/png');
  });
}
function printRcpt(){
  var old=document.title;
  document.title=rcptFileName();
  try{ window.print(); setTimeout(function(){ document.title=old; },1500); }
  catch(e){ document.title=old; toast('استعمل زر المشاركة'); }
}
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
  for(var i=0;i<rows.length;i++) if(rows[i].name===n){ me=rows[i]; break; }
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
      + ' onclick="go(\'cust\')">‹ كل الزبائن</button>';
  if(!me) return h+'<div class="card"><div class="empty">لم أجد هذا الزبون</div></div>';
  h+='<div class="hero"><div class="lab">'+esc(n)+'</div>'
   + '<div class="val">$'+money(Math.abs(me.left))+'</div>'
   + '<div class="sub">'+(me.left<-0.005?'الباقي له علينا':'الباقي عليه')+' — رصيد تراكمي</div>'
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
   +   svg('out')+'حذف الزبون</button>'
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
/* ═════════════════ المستودع والإنتاج ═════════════════ */
/* المواد الخام: رصيد افتتاحي + حركات وارد/صادر = الرصيد الحالي.
   البضاعة الجاهزة: مجموع الإنتاج ناقص الإخراج، مصنّفة حسب النوع والطول واللون. */
var MATC = [
  ['خيط','thread'], ['سباندكس','thread'], ['بوليستر','thread'], ['ليكرا','thread'], ['امبلاج','box'],
  ['قطع غيار','tools'], ['أخرى','dots']
];
function matIcon(c){
  var t=str(c);
  for(var i=0;i<MATC.length;i++) if(t.indexOf(MATC[i][0])>-1) return MATC[i][1];
  return 'box';
}
/* رصيد مادة = الافتتاحي + الوارد − الصادر */
function matStock(id){
  var m=findRec('mat',id);
  var o={ open:0, inQ:0, outQ:0, now:0, val:0, last:'', n:0 };
  if(!m) return o;
  o.open=Number(m.open||0);
  (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(id)) return;
    var q=Number(x.qty||0);
    if(str(x.dir).indexOf('صادر')>-1) o.outQ+=q; else o.inQ+=q;
    o.n++;
    if(x.date && x.date>o.last) o.last=x.date;
  });
  o.open=r2(o.open); o.inQ=r2(o.inQ); o.outQ=r2(o.outQ);
  o.now=r2(o.open+o.inQ-o.outQ);
  o.val=r2(o.now*Number(m.price||0));
  return o;
}
function matLow(){
  return (ST.materials||[]).filter(function(m){
    var mn=Number(m.minQty||0);
    if(!mn) return false;
    return matStock(m.id).now<=mn;
  });
}
function matTotalVal(){
  var t=0; (ST.materials||[]).forEach(function(m){ t+=matStock(m.id).val; });
  return r2(t);
}
/* أصناف البضاعة الجاهزة — النوع + الطول + اللون */
function goodsKey(p){
  return [str(p.kind)||'—', str(p.len)||'', str(p.color)||''].join(' ').replace(/\s+/g,' ').trim();
}
function goods(R,upTo){
  var m={}, order=[];
  function inW(d){
    if(upTo) return str(d) && str(d)<=upTo;
    return !R || inR(str(d),R);
  }
  (ST.production||[]).forEach(function(p){
    if(!inW(upTo?p.date:recDate(p))) return;
    var k=goodsKey(p);
    if(!m[k]){ m[k]={ k:k, kind:str(p.kind), len:str(p.len), color:str(p.color),
                      made:0, out:0, sold:0, now:0, wt:0, cost:0, n:0, last:'' }; order.push(m[k]); }
    var g=m[k], q=Number(p.dozens||0);
    if(str(p.dir).indexOf('إخراج')>-1) g.out+=q; else { g.made+=q; g.n++; }
    if(p.weight) g.wt=Number(p.weight);
    if(p.cost)   g.cost=Number(p.cost);
    if(p.date && p.date>g.last) g.last=p.date;
  });
  /* البيعات تنخصم من رصيد الإنتاج — كل بيعة نلاقيلها الصنف المطابق،
     واللي لا ينطابق منجمّعه تلقائياً حتى الإجمالي يبقى صح */
  var loose=0;
  var WF=whFrom();
  (ST.sales||[]).forEach(function(x){
    if(!inW(upTo?x.date:recDate(x))) return;
    /* المبيعات القديمة لا تنخصم — الرصيد يبلّش من تاريخ الجرد */
    if(WF && str(x.date) < WF) return;
    var dl=delivOf(x); if(!dl) return;
    var it=str(x.item).trim();
    var hit=null;
    if(it){
      for(var i=0;i<order.length;i++){
        var g=order[i];
        if(g.k===it || g.kind===it || (it&&g.k.indexOf(it)>-1) || (g.kind&&it.indexOf(g.kind)>-1)){
          hit=g; break;
        }
      }
    }
    if(hit) hit.sold+=dl; else loose+=dl;
  });
  order.forEach(function(g){
    g.made=r2(g.made); g.out=r2(g.out); g.sold=r2(g.sold);
    g.now=r2(g.made-g.out-g.sold);
    g.val=r2(g.now*g.cost);
  });
  order.sort(function(a,b){ return b.now-a.now; });
  order.loose=r2(loose);
  return order;
}
/* رصيد البضاعة الجاهزة وقيمتها حتى تاريخ معيّن — ينستعمل بإقفال الشهر */
function goodsAt(upTo){
  var G=goods(null, upTo), qtyN=0, val=0, cN=0, cS=0;
  G.forEach(function(g){
    qtyN+=g.now; val+=g.val;
    if(g.cost){ cS+=g.cost*Math.max(g.made,0); cN+=Math.max(g.made,0); }
  });
  var avg = cN ? r4(cS/cN) : 0;
  qtyN=r2(qtyN-(G.loose||0));
  if(G.loose) val=r2(val-(G.loose*avg));
  return { qty:qtyN, val:r2(Math.max(val,0)), avg:avg, loose:G.loose||0 };
}
/* ── صفحة المستودع ── */
/* أزرار الكشوف بصفحة المستودع */
function whStmBar(){
  return '<div class="cta" style="margin-bottom:12px;flex-wrap:wrap">'
   + '<button class="btn g" onclick="openStm(\'yarn\')">'+svg('thread')+'كشف حركة الخيط</button>'
   + '<button class="btn g" onclick="openMatStm()">'+svg('box')+'كشف حركة مادة</button>'
   + '</div>';
}
function openMatStm(){
  var L=(ST.materials||[]);
  if(!L.length){ toast('لا يوجد مواد مسجّلة بالمستودع'); return; }
  $('modal').innerHTML='<h3>كشف حركة مادة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">اختر المادة</div>'
    + '<div style="max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:11px">'
    + L.map(function(m){
        var st=matStock(m.id);
        return '<button class="r" type="button" onclick="closeM();openStm(\'mat\',\''
          + esc(m.id)+'\')">'
          + '<div class="chip">'+svg(matIcon(m.cat))+'</div>'
          + '<div class="m"><div class="t">'+esc(str(m.name))+'</div>'
          + '<div class="s">'+esc(str(m.cat)||'بلا تصنيف')+' · '+st.n+' حركة</div></div>'
          + '<div class="a">'+qty(st.now)+'</div></button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}

/* ══════════ رصيد خيط الجرد — أبيض · ملون · أسود ══════════
   الرصيد = آخر جرد + مشتريات خيط الألوان بعده − ما خرج حسب فواتير البيع بعده.
   استهلاك البيعة = الدزينات المسلّمة × وزن الدزينة × حصة الخيط من الوزن
   (بعد طرح نسبة السباندكس والبوليستر، كما في حاسبة الكلفة). */
var YC3=[['w','أبيض','#f4f4f4'],['c','ملون','#3c6ea5'],['b','أسود','#1b1b1b']];
var YCK={ 'أبيض':'w', 'ملون':'c', 'أسود':'b' };
var YCN={ w:'أبيض', c:'ملون', b:'أسود' };
function ycOfText(t){
  t=str(t);
  var p=t.lastIndexOf(' / '); if(p>-1){ var k0=ycOfText1(t.slice(p+3)); if(k0) return k0; }
  return ycOfText1(t);
}
function ycOfText1(t){
  if(/أبيض|ابيض|بيضاء/.test(t)) return 'w';
  if(/أسود|اسود|سوداء/.test(t)) return 'b';
  if(/ملون|ملونة|غوامق|فواتح|كحلي|جينز|رمادي|مشكّل|مشكل|ألوان|الوان/.test(t)) return 'c';
  return '';
}
function ycOfMat(m){
  var n=str(m&&m.name).trim();
  if(n.indexOf('خيط ')!==0) return '';
  return ycOfText1(n.slice(4))||'c';
}
/* وزن الدزينة التقديري من نوع الجورب — من «أوزان الدزينة» بإعدادات الحاسبة */
function ycWeight(t){
  t=str(t);
  var k=/فيزون/.test(t)?'Vizon':/ولادي|اطفال|أطفال|ولاد/.test(t)?'Kids'
       :/نسائي|نسواني|ستاتي/.test(t)?'Women':/رجالي|رجال/.test(t)?'Men':'';
  if(!k) return 0;
  return Number(cfgN('w'+k+(/طويل|طويلة|بشكير/.test(t)?'L':'S')))||0;
}
function ycShare(){
  var p=Number(cfgN('spandexPct'))||0; if(p<0) p=0; if(p>1) p=p/100;
  var q=Number(cfgN('polyPct'))||0; if(q<0) q=0; if(q>1) q=q/100;
  var s=1-p-q; return s>0?s:0;
}
/* ما تستهلكه بيعة من الخيط بالكيلو */
function ycSaleUse(x){
  var dl=delivOf(x), L=saleLines(x);
  if(!L.length) L=[{ item:x.item, doz:(numOf(x.dozens)||dl) }];
  var tot=L.reduce(function(a,l){ return a+(Number(l.doz)||0); },0);
  var f=tot>0?(dl/tot):0, sh=ycShare();
  var o={ w:0, c:0, b:0, miss:0, est:0 };
  L.forEach(function(l){
    var d=(Number(l.doz)||0)*f; if(!(d>0)) return;
    var k=YCK[str(l.clr)]||ycOfText(l.item);
    var g=Number(l.wg)||0, e=0;
    if(!g){ g=ycWeight(l.item); e=1; }
    if(!k||!g){ o.miss+=d; return; }
    if(e) o.est+=d;
    o[k]+=d*g*sh/1000;
  });
  return o;
}
function ycCounts(){
  var a=[]; try{ a=JSON.parse(str(ST.yarnCount)||'[]')||[]; }catch(e){ a=[]; }
  return a.filter(function(x){ return x && x.d; })
    .sort(function(p,q){ return str(p.d).localeCompare(str(q.d)); });
}
/* الرصيد المحسوب. upTo: حتى تاريخ معيّن، مع جرد أساس قبله (لحساب الفرق وقت تسجيل جرد جديد) */
var _YCC=null, _YCCv=-1;
function ycCalc(upTo){
  if(!upTo && _YCC && _YCCv===_RENDN) return _YCC;
  var C=ycCounts(), base=null;
  for(var i=C.length-1;i>=0;i--){ if(!upTo || str(C[i].d)<upTo){ base=C[i]; break; } }
  var r={ base:base, miss:[], est:0, k:{} };
  YC3.forEach(function(c){ r.k[c[0]]={ start:base?(Number(base[c[0]])||0):0, buy:0, out:0, use:0, now:0 }; });
  if(base){
    var d0=str(base.d), mk={};
    (ST.materials||[]).forEach(function(m){ var k=ycOfMat(m); if(k) mk[String(m.id)]=k; });
    (ST.matMoves||[]).forEach(function(x){
      var k=mk[String(x.matId)]; if(!k) return;
      var d=str(x.date); if(!(d>d0) || (upTo && d>upTo)) return;
      var q=Number(x.qty)||0;
      if(str(x.dir).indexOf('صادر')>-1) r.k[k].out+=q; else r.k[k].buy+=q;
    });
    (ST.sales||[]).forEach(function(x){
      var d=str(x.date); if(!(d>d0) || (upTo && d>upTo)) return;
      var u=ycSaleUse(x);
      YC3.forEach(function(c){ r.k[c[0]].use+=u[c[0]]; });
      r.est+=u.est;
      if(u.miss>0.001) r.miss.push({ s:x, doz:r2(u.miss) });
    });
  }
  YC3.forEach(function(c){ var o=r.k[c[0]];
    o.buy=r2(o.buy); o.out=r2(o.out); o.use=r2(o.use); o.now=r2(o.start+o.buy-o.out-o.use); });
  r.est=r2(r.est);
  if(!upTo){ _YCC=r; _YCCv=_RENDN; }
  return r;
}
function whCnt(){
  var R=ycCalc(), C=ycCounts(), h='';
  if(!R.base){
    h+='<div class="card">'+emp('scale','لا يوجد جرد مسجّل','سجّل الجرد الأول لخيط الأبيض والملون والأسود')+'</div>';
    if(canAdd()) h+='<button class="btn" style="width:100%;margin-top:10px" onclick="ycCountOpen()">'
      + svg('scale',2)+' تسجيل جرد</button>';
    return h;
  }
  var tot=0; YC3.forEach(function(c){ tot+=R.k[c[0]].now; });
  h+='<div class="grid">'
   + YC3.map(function(c){ var o=R.k[c[0]];
       return kpi('خيط '+c[1], qty(o.now)+' كغ', o.now<0?'neg':null, null, 'thread'); }).join('')
   + kpi('المجموع', qty(r2(tot))+' كغ', null, null, 'scale')
   + '</div>';
  h+=sec('منذ جرد '+dmy(R.base.d), null, null, null, 'scale')
   + '<div class="card"><div class="rows">'
   + YC3.map(function(c){ var o=R.k[c[0]];
       return '<div class="r"><div class="chip"><span class="sw" style="display:inline-block;width:16px;height:16px;'
         + 'border-radius:5px;border:1px solid var(--line);background:'+c[2]+'"></span></div>'
         + '<div class="m"><div class="t">خيط '+c[1]+'</div>'
         + '<div class="s">جرد '+qty(o.start)+' · مشتريات +'+qty(o.buy)
         +   ' · مبيعات −'+qty(o.use)+(o.out?(' · صادر −'+qty(o.out)):'')+'</div></div>'
         + '<div class="x"><div class="a'+(o.now<0?' out':'')+'">'+qty(o.now)+'</div>'
         + '<div class="s">كغ</div></div></div>'; }).join('')
   + '</div></div>';
  if(R.miss.length){
    var md=r2(R.miss.reduce(function(a,x){ return a+x.doz; },0));
    h+='<button class="card pad" type="button" style="display:block;width:100%;text-align:right;'
      + 'border:1px solid var(--amb);margin-top:10px;cursor:pointer" onclick="ycMissOpen()">'
      + '<b>'+R.miss.length+' بيعة بلا لون خيط أو وزن دزينة</b>'
      + '<div class="fhint" style="margin-top:4px">'+qty(md)+' دزينة لم تُخصم من الرصيد</div></button>';
  }
  if(R.est>0) h+='<div class="fhint" style="margin:8px 4px 0">'+qty(R.est)
    + ' دزينة خُصمت بوزن تقديري من «أوزان الدزينة».</div>';
  if(canAdd()) h+='<button class="btn" style="width:100%;margin-top:12px" onclick="ycCountOpen()">'
    + svg('scale',2)+' تسجيل جرد جديد</button>';
  h+=sec('سجل الجرد', C.length+' جرد', null, null, 'sheet')
   + '<div class="card"><div class="rows">'
   + C.slice().reverse().map(function(x,ri){
       var i=C.length-1-ri, e=x.e||null;
       var df=e?YC3.map(function(c){ var dd=r2((Number(x[c[0]])||0)-(Number(e[c[0]])||0));
                 return c[1]+' '+(dd>0?'+':'')+qty(dd); }).join(' · '):'';
       return '<div class="r"><div class="m"><div class="t">'+dmy(x.d)+'</div>'
         + '<div class="s">'+YC3.map(function(c){ return c[1]+' '+qty(Number(x[c[0]])||0); }).join(' · ')+' كغ'
         + (df?('<br>الفرق عن المحسوب: '+df):'')+(x.n?('<br>'+esc(str(x.n))):'')+'</div></div>'
         + (canEdit()?('<button class="btn g" type="button" style="flex:0 0 auto;padding:6px 10px;font-size:12px;'
             + 'color:var(--red)" onclick="ycCountDel('+i+')">حذف</button>'):'')
         + '</div>'; }).join('')
   + '</div></div>';
  return h;
}
function ycMissOpen(){
  var R=ycCalc();
  $('modal').innerHTML='<h3>بيعات بلا لون أو وزن</h3>'
    + '<div class="rows" style="max-height:56vh;overflow:auto;border:1px solid var(--line);border-radius:12px">'
    + R.miss.map(function(m){
        return '<button class="r" type="button" onclick="closeM();goRec(\'sal\',\''+esc(m.s.id)+'\')">'
          + '<div class="m"><div class="t">'+esc(str(m.s.customer))+' · #'+esc(m.s.id)+'</div>'
          + '<div class="s">'+dmy(m.s.date)+' · '+esc(str(m.s.item))+'</div></div>'
          + '<div class="x"><div class="a">'+qty(m.doz)+'</div><div class="s">دزينة</div></div></button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function ycCountOpen(){
  if(!canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var R=ycCalc(), has=!!R.base;
  $('modal').innerHTML='<h3>جرد الخيط</h3>'
    + '<div class="fld"><label>تاريخ الجرد</label><input id="ycD" type="date" value="'+today()+'"></div>'
    + YC3.map(function(c){
        return '<div class="fld"><label>خيط '+c[1]+' (كغ)</label>'
          + '<input id="yc_'+c[0]+'" type="text" inputmode="decimal" placeholder="'
          + (has?qty(R.k[c[0]].now):'0')+'"></div>'; }).join('')
    + '<div class="fld"><label>ملاحظة</label><input id="ycN" type="text"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="ycCountSave()">حفظ الجرد</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function ycSaveList(L, msg){
  var txt=JSON.stringify(L);
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.yarnCount=txt; _YCC=null; closeM(); render(); if(msg) toast(msg); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({ key:'جرد الخيط', value:txt }));
}
function ycCountSave(){
  var d=str($('ycD')&&$('ycD').value)||today();
  var rec={ d:d }, bad='';
  YC3.forEach(function(c){
    var raw=str($('yc_'+c[0])&&$('yc_'+c[0]).value).trim();
    var n=raw===''?null:parseNum(raw);
    if(n==null||n<0) bad=bad||c[1];
    rec[c[0]]=n;
  });
  if(bad){ toast('اكتب وزن خيط '+bad); return; }
  var L=ycCounts();
  if(L.some(function(x){ return str(x.d)===d; })){ toast('يوجد جرد بهذا التاريخ'); return; }
  var E=ycCalc(d);
  if(E.base){ rec.e={}; YC3.forEach(function(c){ rec.e[c[0]]=E.k[c[0]].now; }); }
  var n=str($('ycN')&&$('ycN').value).trim(); if(n) rec.n=n;
  L.push(rec);
  L.sort(function(p,q){ return str(p.d).localeCompare(str(q.d)); });
  ycSaveList(L,'حُفظ الجرد ✓');
}
function ycCountDel(i){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var L=ycCounts(); var x=L[i]; if(!x) return;
  if(!window.confirm('حذف جرد '+dmy(x.d)+'؟')) return;
  L.splice(i,1);
  ycSaveList(L,'حُذف الجرد');
}

function scrWh(){
  var sub=SEG.wh||'cnt';
  var h='<div class="seg">'
    + '<button class="'+(sub==='cnt'?'on':'')+'" onclick="setSeg(\'wh\',\'cnt\')">'
    +   svg('scale',2)+'رصيد خيط الجرد</button>'
    + '<button class="'+(sub==='mat'?'on':'')+'" onclick="setSeg(\'wh\',\'mat\')">'
    +   svg('thread',2)+'رصيد خيط كامل</button>'
    + '<button class="'+(sub==='fin'?'on':'')+'" onclick="setSeg(\'wh\',\'fin\')">'
    +   svg('box',2)+'بضاعة جاهزة</button>'
    + '<button class="'+(sub==='inv'?'on':'')+'" onclick="setSeg(\'wh\',\'inv\')">'
    +   svg('sheet',2)+'فواتير الخيط</button>'
    + '</div>';
  h += whStmBar();
  if(sub==='inv') return h + periodBar() + searchBar('ابحث عن مورّد…',false) + yinvBlock();
  if(sub==='cnt') return h + whCnt();
  return h + (sub==='mat' ? whMat() : whFin());
}
function whMat(){
  var L=(ST.materials||[]).filter(function(x){ return match(x,['name','cat','note']); });
  var low=matLow();
  var h=searchBar('ابحث عن مادة…',false);
  h+='<div class="grid">'
   + kpi('قيمة المخزون', usd(matTotalVal()),null,null,'cash')
   + kpi('عدد المواد', (ST.materials||[]).length,null,null,'box')
   + kpi('تحت حد التنبيه', low.length, low.length?'neg':'pos',null,'pri')
   + '</div>';
  if(low.length){
    h+=sec('يجب شراؤها', low.length+' مادة',null,null,'pri')
     + '<div class="card"><div class="rows">'+low.map(function(m){
         var st=matStock(m.id);
         return '<button class="r" type="button" data-open="mat:'+esc(m.id)+'">'
           + '<div class="chip" style="background:color-mix(in srgb,var(--red) 14%,transparent);'
           +   'color:var(--red)">'+svg(matIcon(m.cat))+'</div>'
           + '<div class="m"><div class="t">'+esc(m.name)+'</div>'
           + '<div class="s">حد التنبيه '+qty(m.minQty)+' '+esc(str(m.unit))+'</div></div>'
           + '<div class="x"><div class="a out">'+qty(st.now)+'</div>'
           + '<div class="s">'+esc(str(m.unit)||'واحدة')+'</div></div></button>';
       }).join('')+'</div></div>';
  }
  h+=sec('المواد الخام', L.length+' مادة',null,null,'thread');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد مواد مطابقة':'لا يوجد مواد — اضغط + لإضافة مادة')+'</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(m){
    var st=matStock(m.id), mn=Number(m.minQty||0);
    var bad=mn&&st.now<=mn;
    return '<button class="r" type="button" data-open="mat:'+esc(m.id)+'">'
      + '<div class="chip">'+svg(matIcon(m.cat))+'</div>'
      + '<div class="m"><div class="t">'+esc(m.name)
      +   (bad?' <span class="pill bad">ناقص</span>':'')+'</div>'
      + '<div class="s">'+(m.cat?('<span class="tag">'+esc(m.cat)+'</span>'):'')
      +   usd(m.price)+' / '+esc(str(m.unit)||'واحدة')
      +   (st.n?(' · '+st.n+' حركة'):'')+'</div></div>'
      + '<div class="x"><div class="a'+(bad?' out':'')+'">'+qty(st.now)+'</div>'
      + '<div class="s">'+usd(st.val)+'</div></div></button>';
  }).join('')+'</div></div>';
  return h;
}
/* ══════════ جرد البضاعة الجاهزة ══════════
   الرصيد محسوب: المنتَج ناقص الخارج ناقص المباع. فلما المستخدم
   يعمل جرد فعلي ويطلع الرقم غير، ما منعدّل الرصيد بالإيد —
   نسجّل حركة تصحيح بالفرق، وهيك بيضل السجل مفهوم ومتتبَّع. */
function whCount(k, zero){
  if(!canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var g=goods(null).filter(function(x){ return x.k===k; })[0];
  if(!g){ toast('لم أجد الصنف'); return; }
  var now=r2(g.now), want=0;
  if(!zero){
    var a=window.prompt('جرد «'+k+'»\n\nالرصيد بالبرنامج: '+qty(now)+' دزينة'
      + '\nاكتب الرقم الذي ظهر لك في الجرد:', String(now));
    if(a==null) return;
    want=parseNum(str(a));
    if(want==null||want<0){ toast('رقم غير صالح'); return; }
  }
  var diff=r2(want-now);
  if(!(Math.abs(diff)>0.001)){ toast('الرصيد مطابق — لا يوجد ما يحتاج إلى تصحيح'); return; }
  var isOut=diff<0;
  if(!window.confirm((zero?'تصفير':'تصحيح')+' رصيد «'+k+'»\n\n'
    + 'من '+qty(now)+' لـ '+qty(want)+' دزينة\n'
    + 'ستُسجَّل حركة '+(isOut?'إخراج':'إنتاج')+' بـ '+qty(Math.abs(diff))+' دزينة'
    + '\nمكتوب عليها أنها تصحيح جرد.\n\nهل أنت متأكد؟')) return;

  var rec={ date:today(), dir:(isOut?'إخراج من المستودع':'إنتاج'),
            kind:str(g.kind), len:str(g.len), color:str(g.color),
            dozens:Math.abs(diff),
            weight:(g.wt||null), cost:(g.cost||null),
            note:'تصحيح جرد — كان '+qty(now)+' وصار '+qty(want) };
  var tmp=localAdd('prod',rec);
  undoPush({act:'add',key:'prod',id:tmp,lab:'جرد '+k});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'prod',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('صُحّح الرصيد إلى '+qty(want)+' دزينة ✓');
}
/* ══════════════════════════════════════════════════════════════
   حساب فواتير الخيط والمدفوع عليها
   ─────────────────────────────────────────────────────────────
   الفاتورة ذمّة على المعمل للمورّد — ليس خروج مصاري وقت لا تنكتب.
   الدفعة هي الذي تظهر من الصندوق. والدفعة «على الحساب» تتوزّع
   على أقدم فاتورة مفتوحة (أول داخل أول خارج).
   ══════════════════════════════════════════════════════════════ */
/* «قبضت منه» = المورّد دفعلنا — بتنحسب بالسالب على دفعاتنا إلو */
function mpIn(x){ return /قبض/.test(str(x&&x.dir)); }
function mpUsd(x){
  var a=(Number(x&&x.amount)||0)*(mpIn(x)?-1:1);
  if(str(x&&x.cur)==='ل.س'){
    var rt=Number(x.rate)||Number(ST.rate)||13100;
    return rt?r2(a/rt):0;
  }
  return r2(a);
}
function yinvTot(o){ return r2(Number(o&&o.total)||0); }
function yinvBatches(merch){
  var L=(ST.yarnInv||[]).filter(function(o){
      return invNew(o) && (!merch || sameName(o.merchant, merch)); })
    .sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
    var ALLINV={};
    (ST.yarnInv||[]).forEach(function(o){
      if(merch && !sameName(o.merchant, merch)) return;
      ALLINV[String(o.id)] = invNew(o) ? 1 : 0;
    });
  var M={}, out=[];
  L.forEach(function(o){
    M[String(o.id)]={ o:o, tot:yinvTot(o), paid:0, left:0 };
    out.push(M[String(o.id)]);
  });
  var loose=[];
  (ST.merchPays||[]).forEach(function(x){
    if(merch && !sameName(x.merchant, merch)) return;
    var r=str(x.invId).trim();
      if(r && M[r]){ M[r].paid+=mpUsd(x); return; }
      if(r && ALLINV[r]===0) return;   /* دفعة على فاتورة مقفلة */
      loose.push(x);
  });
  loose.forEach(function(x){
    var q=mpUsd(x), xd=str(x.date);
    for(var i=0;i<out.length && q>0.005;i++){
      var b=out[i], room=r2(b.tot-b.paid);
      if(room<=0.005) continue;
        if(xd && str(b.o.date) > xd) continue;
      var take=Math.min(room,q); b.paid=r2(b.paid+take); q=r2(q-take);
    }
  });
  out.forEach(function(b){ b.paid=r2(b.paid); b.left=r2(Math.max(b.tot-b.paid,0)); });
  return out;
}
function yinvOpen(merch){
  return yinvBatches(merch).filter(function(b){ return b.left>0.005; });
}
function mpTotals(merch){
  var t={ tot:0, paid:0, left:0, n:0, open:0 };
  yinvBatches(merch).forEach(function(b){
    t.tot+=b.tot; t.paid+=b.paid; t.left+=b.left; t.n++;
    if(b.left>0.005) t.open++;
  });
  t.tot=r2(t.tot); t.paid=r2(t.paid); t.left=r2(t.left);
  return t;
}
/* مجموع دفعات الموردين — بالدولار وبالليرة، كل واحدة على حسابها */
function mpFlow(){
  var o={ usd:0, syp:0, n:0 };
  (ST.merchPays||[]).forEach(function(x){
    var a=(Number(x.amount)||0)*(mpIn(x)?-1:1);
    if(str(x.cur)==='ل.س') o.syp+=a; else o.usd+=a;
    o.n++;
  });
  o.usd=r2(o.usd); o.syp=r2(o.syp);
  return o;
}
/* من هذا التاريخ صارت الفاتورة ذمّة على المعمل بدل لا تنسجّل مصروف.
   الذي قبله سُجّل مصروف وقتها — فمنحسبه من المصروف ليس من الفاتورة،
   وإلا ينعدّ مرتين. */
function invFrom(){ return '2026-09-11'; }
/* فواتير قديمة فتحها المستخدم كذمّة بإيده */
function invOpenIds(){
  var m={};
  str(ST&&ST.invOpen).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function invNew(o){
  if(!o) return false;
  if(invOpenIds()[String(o.id)]) return true;
  return str(o.date) >= invFrom();
}
/* المصروف التلقائي الذي سُجّل مع فاتورة قديمة — نلاقيه بالوصف والمبلغ */
function invAutoExp(v){
  var tot=Number(v&&v.total)||0, d=str(v&&v.date), mn=cnorm(str(v&&v.merchant));
  var best=null;
  (ST.expenses||[]).forEach(function(x){
    if(str(x.date)!==d) return;
    if(Math.abs((Number(x.amount)||0)-tot)>0.02) return;
    var ds=cnorm(str(x.desc));
    if(ds.indexOf(cnorm('فاتورة خيط'))<0) return;
    if(mn && ds.indexOf(mn)<0) return;
    if(!best) best=x;
  });
  return best;
}
/* يفتح فاتورة قديمة كذمّة على المعمل، وبيشيل مصروفها التلقائي */
function invReopen(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var v=findRec('yinv',id); if(!v){ toast('لم أجد الفاتورة'); return; }
  var ids=invOpenIds();
  if(ids[String(id)]){
    /* رجوع: منسكّرها ومنرجّع اعتبارها مدفوعة */
    if(!window.confirm('ترجيع فاتورة '+str(v.merchant)+' لحالة «مسدّدة»\n\n'
      + 'ستختفي من ذمم الموردين. وإذا كنت قد أزلت مصروفها عندما فتحتها، '
      + 'فيجب إعادته يدوياً من صفحة المصاريف.\n\nهل أنت متأكد؟')) return;
    delete ids[String(id)];
  } else {
    var ex=invAutoExp(v);
    var msg='فتح فاتورة '+str(v.merchant)+' — '+usd(v.total)+' كذمّة على المعمل\n\n'
      + 'ستظهر في ذمم الموردين ويمكنك تسجيل دفعات عليها.\n\n';
    if(ex) msg+='وسيُحذف المصروف الذي سُجّل معها وقتها:\n'
             + '«'+str(ex.desc)+'» · '+usd(ex.amount)+' · '+dmy(ex.date)+'\n\n'
             + 'لأنه سُجّل وكأنك دفعتها — ولو أبقيناه لاحتُسب خروج المال مرتين.\n';
    else msg+='⚠ لم أجد المصروف الذي سُجّل معها. إذا كان هناك مصروف بقيمتها '
            + 'في صفحة المصاريف فاحذفه يدوياً — وإلا سيُحتسب المبلغ مرتين.\n';
    if(!window.confirm(msg+'\nهل أنت متأكد؟')) return;
    if(ex){
      undoPush({act:'delete',key:'exp',id:ex.id,
        rec:JSON.parse(JSON.stringify(ex)), lab:'أزل مصروف فاتورة '+str(v.merchant)});
      localDel('exp',ex.id); enqueue('exp','delete',{id:ex.id});
    }
    ids[String(id)]=1;
  }
  var out=[]; for(var k in ids) out.push(k);
  var txt=out.join(',');
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false); ST.invOpen=txt; render();
      toast(ids[String(id)]?'فُتحت كذمّة ✓':'عادت مسدّدة'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:'فواتير قديمة مفتوحة',value:txt}));
}
function whFin(){
  var R=periodRange(PERIOD);
  var G=goods(null).filter(function(g){ return !QUERY || match({k:g.k},['k']); });
  var tot={made:0,out:0,now:0,val:0};
  G.forEach(function(g){ tot.made+=g.made; tot.out+=g.out; tot.now+=g.now; tot.val+=g.val; });
  var h=periodBar('الإنتاج بالفترة · الأرصدة تراكمية')+searchBar('ابحث عن صنف…',false);
  var madeR=0;
  (ST.production||[]).forEach(function(p){
    if(inRx(p,R) && str(p.dir).indexOf('إخراج')<0) madeR+=Number(p.dozens||0); });
  h+='<div class="grid">'
   + kpi('إنتاج الفترة', qty(r2(madeR))+' دزينة',null,null,'cost')
   + kpi('الموجود بالمستودع', qty(r2(tot.now))+' دزينة',null,null,'box')
   + kpi('قيمته بالكلفة', usd(r2(tot.val)),null,null,'cash')
   + kpi('عدد الأصناف', G.length,null,null,'sheet')
   + '</div>';
  h+=sec('الأصناف', G.length+' صنف','سجل الإنتاج','go(\'prod\')','box');
  if(!G.length) return h+'<div class="card"><div class="empty">'
    +'لا يوجد إنتاج مسجّل — افتح «سجل الإنتاج» وسجّل دفعة</div></div>';
  h+='<div class="card"><div class="rows">'+G.map(function(g){
    return '<div class="r">'
      + '<div class="chip">'+svg(saleIcon(g.kind))+'</div>'
      + '<div class="m"><div class="t">'+esc(g.k)+'</div>'
      + '<div class="s">أُنتج '+qtyi(g.made)+' · خرج '+qtyi(g.out)
      +   (g.wt?(' · '+qty(g.wt)+' غ'):'')
      +   (g.cost?(' · كلفة '+usd(g.cost)):'')+'</div>'
      + (canAdd()
         ? ('<div class="pkacts" style="margin-top:6px">'
            + '<button type="button" class="bkb" onclick="whCount(\''
            +   esc(g.k).replace(/'/g,"\\'")+'\',0)">جرد — عدّل الرصيد</button>'
            + '<button type="button" class="bkb" onclick="whCount(\''
            +   esc(g.k).replace(/'/g,"\\'")+'\',1)">صفّر</button>'
            + '</div>')
         : '')
      + '</div>'
      + '<div class="x"><div class="a'+(g.now<0?' out':'')+'">'+qty(g.now)+'</div>'
      + '<div class="s">دزينة</div></div></div>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">أُنتج '+qtyi(r2(tot.made))+' · خرج '+qtyi(r2(tot.out))+'</div></div>'
  + '<div class="x"><div class="a">'+qty(r2(tot.now))+'</div>'
  + '<div class="s">'+usd(r2(tot.val))+'</div></div></div>'
  + '</div></div>';
  return h;
}
/* ── صفحة مادة واحدة ── */
var MAT1=null;
function openMat(id){ navPush(); MAT1=id; VIEW='mat1'; render(); window.scrollTo(0,0); }
function scrMat1(){
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  var m=findRec('mat',MAT1);
  if(!m) return back+'<div class="card"><div class="empty">لم أجد هذه المادة</div></div>';
  var st=matStock(MAT1), unit=str(m.unit)||'واحدة';
  var mn=Number(m.minQty||0), bad=mn&&st.now<=mn;
  var h=back
   + '<div class="cta" style="margin-bottom:10px">'
   + '<button class="btn g" onclick="openStm(\'mat\',\''+esc(MAT1)+'\')">'
   +   svg('pdf')+'كشف حركة المادة</button>'
   + '<button class="btn g" onclick="openM(\'mmov\',null,{matId:\''+esc(MAT1)+'\'})">'
   +   svg('cap')+'حركة جديدة</button></div>';
  h+='<div class="hero"><div class="lab">'+esc(str(m.cat)||'مادة خام')+'</div>'
   + '<div class="val" style="font-size:25px;direction:rtl;text-align:right">'+esc(m.name)+'</div>'
   + '<div class="sub">الرصيد الحالي: '+qty(st.now)+' '+esc(unit)
   +   (bad?' — تحت حد التنبيه':'')+'</div>'
   + '<div class="split">'
   + '<div><div class="k">قيمة المخزون</div><div class="v">$'+money(st.val)+'</div></div>'
   + '<div><div class="k">سعر الوحدة</div><div class="v">$'+money(m.price)+'</div></div>'
   + '</div></div>';
  h+=sec('الحركة',null,null,null,'chart')+'<div class="grid">'
   + kpi('الرصيد الافتتاحي', qty(st.open)+' '+unit)
   + kpi('إجمالي الوارد', qty(st.inQ)+' '+unit,'pos')
   + kpi('إجمالي الصادر', qty(st.outQ)+' '+unit,'neg')
   + kpi('حد التنبيه', mn?(qty(mn)+' '+unit):'—', bad?'neg':'')
   + '</div>';
  var L=(ST.matMoves||[]).filter(function(x){ return String(x.matId)===String(MAT1); })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('حركات المستودع', L.length+' حركة',null,null,'sheet');
  h+='<div class="card">'+(L.length?('<div class="rows">'+L.map(function(x){
      var out=str(x.dir).indexOf('صادر')>-1;
      return '<button class="r" type="button" data-open="row:mmov:'+esc(x.id)+'">'
        + '<div class="chip" style="color:'+(out?'var(--red)':'var(--grn)')+'">'
        +   svg(out?'out':'cap')+'</div>'
        + '<div class="m"><div class="t">'+esc(str(x.dir)||'حركة')+'</div>'
        + '<div class="s">'+dmy(x.date)+(x.note?(' · '+esc(x.note)):'')+'</div></div>'
        + '<div class="a '+(out?'out':'in')+'">'+(out?'−':'+')+qty(x.qty)+'</div></button>';
    }).join('')+'</div>'):emp('cap','لا يوجد حركات على هذه المادة','اضغط + وسجّل وارد أو صادر'))
    +'</div>';
  h+=sec('إدارة',null,null,null,'tools')
   + '<div class="card"><div class="menu">'
   + '<button onclick="openM(\'mmov\',null,{matId:\''+esc(MAT1)+'\'})">'+svg('cap')
   +   '<span>تسجيل حركة لهذه المادة</span></button>'
   + '<button onclick="openM(\'mat\',\''+esc(MAT1)+'\')">'+svg('edit')
   +   '<span>تعديل بيانات المادة</span></button>'
   + '<button onclick="del(\'mat\',\''+esc(MAT1)+'\')" style="color:var(--red)">'
   +   svg('del')+'<span>حذف المادة</span></button>'
   + '</div></div>';
  return h;
}
/* ── سجل الإنتاج ── */
function scrProd(){
  var R=periodRange(PERIOD);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  var L=(ST.production||[]).filter(function(x){
      return inRx(x,R) && match(x,['kind','len','color','note']); })
    .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var made=0,out=0,wsum=0,csum=0,cn=0;
  L.forEach(function(p){
    var q=Number(p.dozens||0);
    if(str(p.dir).indexOf('إخراج')>-1) out+=q; else made+=q;
    if(p.cost){ csum+=Number(p.cost)*q; cn+=q; }
    if(p.weight) wsum+=Number(p.weight)*q;
  });
  var h=back+periodBar()+searchBar('ابحث بالنوع أو اللون…',false);
  h+='<div class="grid">'
   + kpi('إنتاج الفترة', qty(r2(made))+' دزينة',null,null,'cost')
   + kpi('الخارج', qty(r2(out))+' دزينة',null,null,'truck')
   + kpi('كلفة الإنتاج', usd(r2(csum)),null,null,'cash')
   + kpi('متوسط كلفة الدزينة', cn?usd(r2(csum/cn)):'—',null,null,'scale')
   + kpi('الخيط المستهلك', wsum?(qty(r2(wsum/1000))+' كغ'):'—',null,null,'thread')
   + kpi('عدد الدفعات', L.length,null,null,'sheet')
   + '</div>';
  h+=sec('الدفعات', L.length+' دفعة',null,null,'cost');
  if(!L.length) return h+'<div class="card"><div class="empty">لا توجد دفعات في هذه الفترة</div></div>';
  h+='<div class="card"><div class="rows">'+L.map(function(p){
    var isOut=str(p.dir).indexOf('إخراج')>-1;
    return '<button class="r" type="button" data-open="row:prod:'+esc(p.id)+'">'
      + '<div class="chip" style="color:'+(isOut?'var(--red)':'var(--grn)')+'">'
      +   svg(saleIcon(p.kind))+'</div>'
      + '<div class="m"><div class="t">'+esc(goodsKey(p))+'</div>'
      + '<div class="s">'+dmy(p.date)+(p.weight?(' · '+qty(p.weight)+' غ'):'')
      +   (p.cost?(' · '+usd(p.cost)+'/دزينة'):'')
      +   (p.note?(' · '+esc(p.note)):'')+'</div></div>'
      + '<div class="x"><div class="a '+(isOut?'out':'in')+'">'
      +   (isOut?'−':'+')+qty(p.dozens)+'</div>'
      + '<div class="s">دزينة</div></div></button>';
  }).join('')+'</div></div>';
  return h;
}
/* ═════════════════ دفعة إنتاج — سطر لكل نوع، وبس العدد ═════════════════ */
var PRB={ date:null, rows:{}, note:'' };
function openProd(){
  var T=sockTypes(), i;
  if(!PRB.date) PRB.date=today();
  var rows=T.map(function(t,ix){
    var v=PRB.rows[t];
    return '<div class="pbr">'
      + '<div class="pbn"><i>'+svg(saleIcon(t),1.7)+'</i><span>'+esc(t)+'</span></div>'
      + '<div class="pbq">'
      + '<button type="button" onclick="prbStep('+ix+',-1)">−</button>'
      + '<input type="text" inputmode="decimal" id="pb'+ix+'" value="'+esc(v==null?'':v)
      +   '" oninput="prbSet('+ix+',this.value)" placeholder="0">'
      + '<button type="button" onclick="prbStep('+ix+',1)">+</button>'
      + '</div></div>'; }).join('');
  var tot=prbTotal();
  $('modal').innerHTML='<h3>دفعة إنتاج</h3>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="pbDate" type="date" value="'+esc(PRB.date)+'" onchange="PRB.date=this.value"></div>'
    + '<div class="fld"><label>الكمية بالدزينة لكل نوع</label>'
    +   '<div class="pbl">'+rows+'</div></div>'
    + '<div class="fld"><label>ملاحظات</label>'
    +   '<input id="pbNote" type="text" value="'+esc(PRB.note)+'" oninput="PRB.note=this.value"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    +   '<div class="l tot"><div class="k">مجموع الدفعة</div>'
    +   '<div class="v" id="pbTot">'+qty(tot)+' دزينة</div></div></div>'
    + '<div class="fhint">ما له رقم يُسجَّل، والفارغ يُتجاهل. '
    +   'تؤخذ كلفة الدزينة ووزنها من حاسبة الكلفة تلقائياً.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doProd()">تسجيل الدفعة</button></div>';
  $('mask').style.display='flex';
}
function prbTotal(){
  var t=0, k;
  for(k in PRB.rows){ var n=Number(PRB.rows[k]); if(isFinite(n)) t+=n; }
  return r2(t);
}
function prbSet(ix,v){
  var t=sockTypes()[ix];
  var n=parseNum(v);
  if(str(v).trim()==='') delete PRB.rows[t];
  else if(n!=null&&n>=0) PRB.rows[t]=n;
  var el=$('pbTot'); if(el) el.textContent=qty(prbTotal())+' دزينة';
}
function prbStep(ix,d){
  var t=sockTypes()[ix];
  var n=Number(PRB.rows[t]||0)+d;
  if(n<0) n=0;
  if(n===0) delete PRB.rows[t]; else PRB.rows[t]=n;
  var inp=$('pb'+ix); if(inp) inp.value=(n===0?'':n);
  var el=$('pbTot'); if(el) el.textContent=qty(prbTotal())+' دزينة';
}
function doProd(){
  var T=sockTypes(), any=0, i, t, n, bad='';
  for(i=0;i<T.length;i++){
    t=T[i]; n=PRB.rows[t];
    if(n==null) continue;
    if(!(Number(n)>0)){ bad=t; break; }
    any++;
  }
  if(bad){ toast('رقم غير صالح عند: '+bad); return; }
  if(!any){ toast('اكتب كمية عند نوع واحد على الأقل'); return; }
  var d=str(PRB.date)||today(), note=str(PRB.note).trim()||null;
  closeM();
  var made=0;
  for(i=0;i<T.length;i++){
    t=T[i]; n=PRB.rows[t];
    if(n==null||!(Number(n)>0)) continue;
    var kind=t.split(' ')[0], len=t.split(' ')[1];
    var C=null;
    try { C=costCalc(mixFromDef(), t); } catch(e){ C=null; }
    var rec={ date:d, dir:'إنتاج', kind:kind, len:len, color:null,
              dozens:Number(n),
              weight:(C&&C.W)?r2(C.W):null,
              cost:(C&&C.total)?r4(C.total):null,
              note:note };
    var tmp=localAdd('prod',rec);
    var w=JSON.parse(JSON.stringify(rec));
    if(isTmp(w.id)) delete w.id;
    Q.push({key:'prod',act:'add',rec:w,tmpId:tmp});
    made+=Number(n);
  }
  setSync(); pump();
  PRB={ date:null, rows:{}, note:'' };
  render();
  toast('سُجّلت '+qty(r2(made))+' دزينة ✓');
}
/* ═════════════════ شراء الخيط ═════════════════ */
/* زر واحد يسجّل: مادة بالمستودع (إذا ليس موجودة) + حركة وارد + مصروف بالدولار.
   ومن أسعار الشراء نحسب **متوسط سعر الكيلو لكل لون**، والحاسبة تاخده
   تلقائيًا بدل السعر اليدوي. */
var YCOL = [
  ['black','أسود','#1b1b1b'], ['white','أبيض','#f4f4f4'], ['navy','كحلي','#1e2f5a'],
  ['jeans','جينز','#3c6ea5'], ['light','فواتح','#e6d5ae'], ['grey','رمادي','#8b8f96']
];
/* خيوط بسطر واحد بالفاتورة — بلا ألوان (v01.47) */
var YSING = { 'سباندكس':['sp','سباندكس','#c9b6e4'], 'بوليستر':['poly','بوليستر','#a9c7d9'],
              'ليكرا':['ly','ليكرا','#e7b7cf'] };
var YKINDS = ['عادي','سباندكس','بوليستر','ليكرا'];
var YSKEYS = { sp:'سباندكس', poly:'بوليستر', ly:'ليكرا' };
/* أنواع الخيوط الخاصة بالفاتورة — لكل نوع ٣ أصناف (مثلاً ليكرا ٤٠ · ٣٠ · ١٤٠) */
var YGRP = [['sp','سباندكس','#c9b6e4'], ['poly','بوليستر','#a9c7d9'],
            ['ly','ليكرا','#e7b7cf'], ['mx','متنوع','#d8c69c']];
var YGN = { sp:'سباندكس', poly:'بوليستر', ly:'ليكرا', mx:'متنوع' };
var YSLOTS = 3;
function matByName(n){
  n=str(n).trim(); var L=ST.materials||[];
  for(var i=0;i<L.length;i++) if(str(L[i].name).trim()===n) return L[i];
  return null;
}
/* آخر أسماء وأسعار الأصناف — محفوظة بالإعدادات «أصناف الخيط» */
function yvParse(){ var o={}; try{ o=JSON.parse(str(ST.yarnVars)||'{}')||{}; }catch(e){ o={}; } return o; }
function yiSlots(g, saved){
  var a=[];
  for(var i=0;i<YSLOTS;i++){ var s=(saved&&saved[i])||{};
    a.push({ n:str(s.n), w:null, p:(Number(s.p)>0?Number(s.p):null) }); }
  return a;
}
/* اسم المادة بالمستودع لكل لون/نوع */
function yarnName(kind,color){
  if(kind==='سباندكس'||kind==='بوليستر'||kind==='ليكرا') return kind;
  return 'خيط '+color;
}
function yarnMat(kind,color){
  var n=yarnName(kind,color);
  var L=ST.materials||[];
  for(var i=0;i<L.length;i++) if(str(L[i].name).trim()===n) return L[i];
  return null;
}
/* متوسط سعر الكيلو من حركات الشراء — وإذا لا يوجد، سعر المادة المسجّل.
   ─────────────────────────────────────────────────────────────
   كان كل نداء يمسح كل حركات المستودع من أول لآخر. وحاسبة الطلبية
   تنده عليه ٨ مرات لكل بند — فمع كم بند وكم ألف حركة، الموبايل
   يعلق مع كل حرف تكتبه. صرنا نمسح الحركات مرة واحدة بالرسمة
   ومنبني جدول جاهز، ومنقرا منه. */
var _MAG=null, _MAGv=-1;
function matAgg(){
  if(_MAG && _MAGv===_RENDN) return _MAG;
  var agg={};
  (ST.matMoves||[]).forEach(function(x){
    if(str(x.dir).indexOf('صادر')>-1) return;
    var p=Number(x.price||0), qq=Number(x.qty||0);
    if(!(p>0 && qq>0)) return;
    var k=String(x.matId);
    if(!agg[k]) agg[k]={q:0,v:0};
    agg[k].q+=qq; agg[k].v+=qq*p;
  });
  _MAG=agg; _MAGv=_RENDN;
  return agg;
}
function matAvgPrice(id){
  var g=matAgg()[String(id)];
  if(g && g.q>0) return r4(g.v/g.q);
  var m=findRec('mat',id);
  return m?Number(m.price||0):0;
}
/* سعر اللون الذي تستعمله الحاسبة — محفوظ بالرسمة الوحدة */
var _YP={}, _YPv=-1;
function yarnPrice(key){
  if(_YPv!==_RENDN){ _YP={}; _YPv=_RENDN; }
  if(_YP[key]) return _YP[key];
  var r=yarnPrice_(key); _YP[key]=r; return r;
}
function yarnPrice_(key){
  var map={ black:['خيط','أسود'], white:['خيط','أبيض'], navy:['خيط','كحلي'],
            jeans:['خيط','جينز'], light:['خيط','فواتح'], grey:['خيط','رمادي'],
            spandex:['سباندكس',''], poly:['بوليستر',''] };
  var m=map[key];
  if(m && !m[1]){
    /* سباندكس / بوليستر: متوسط كل أصنافه (سباندكس ٤٠، سباندكس ١٤٠ …) */
    var ag=matAgg(), q=0, vv=0;
    (ST.materials||[]).forEach(function(x){
      var nm=str(x.name).trim();
      if(nm!==m[0] && nm.indexOf(m[0]+' ')!==0) return;
      var g=ag[String(x.id)]; if(g){ q+=g.q; vv+=g.v; }
    });
    if(q>0) return { p:r4(vv/q), src:'المستودع' };
  }
  if(m){
    var mat=yarnMat(m[0],m[1]);
    if(mat){
      var p=matAvgPrice(mat.id);
      if(p>0) return { p:p, src:'المستودع' };
    }
  }
  var cfgKey={ black:'priceBlack', white:'priceWhite', navy:'priceNavy', jeans:'priceNavy',
               light:'priceLight', grey:'priceGrey', spandex:'priceSpandex',
               poly:'pricePoly' }[key];
  return { p:cfgN(cfgKey), src:'الإعدادات' };
}
/* ══════════ فاتورة شراء خيط ══════════
   سطر لكل لون: وزن بالكيلو وسعر الكيلو. الخصم ينوزّع على الألوان بالنسبة،
   فمتوسط سعر الكيلو يعكس الذي دفعتو فعليًا. وبتنسجّل تلات أشياء:
   حركة وارد بالمستودع لكل لون · مصروف بالدولار بالصافي · والفاتورة نفسها. */
var YI = null;      /* الفاتورة التي  تنكتب */
function yiNew(){
  var rows={}, i;
  for(i=0;i<YCOL.length;i++) rows[YCOL[i][0]]={ w:null, p:null };
  var sv=yvParse(), x={};
  YGRP.forEach(function(g){ x[g[0]]=yiSlots(g[0], sv[g[0]]); });
  return { date:today(), merchant:'', rows:rows, x:x, open:{},
           note:'', disc:null, paid:null, pmode:'', pcur:'$', prate:null, pmeth:'', pwal:'نقدي' };
}
/* كل أسطر الفاتورة: ألوان الخيط العادي، ثم أصناف كل نوع خاص */
function yiLines(){
  var L=YCOL.map(function(c){ return [c[0], c[1], c[2], '', 0]; });
  YGRP.forEach(function(g){
    var n=Math.max(YSLOTS, (YI&&YI.x&&YI.x[g[0]])?YI.x[g[0]].length:0);
    for(var i=0;i<n;i++) L.push([g[0]+':'+i, g[1], g[2], g[0], i]);
  });
  return L;
}
function yiRow(k){
  var s=String(k).split(':');
  if(s.length===2){
    var g=s[0], i=Number(s[1]);
    if(!YI.x) YI.x={};
    if(!YI.x[g]) YI.x[g]=yiSlots(g,null);
    if(!YI.x[g][i]) YI.x[g][i]={ n:'', w:null, p:null };
    return YI.x[g][i];
  }
  return YI.rows[k];
}
/* اسم السطر الكامل: «ليكرا ٤٠» — أو اسم اللون للخيط العادي */
function yiLabel(c){
  if(!c[3]) return c[1];
  var n=str(yiRow(c[0]).n).trim();
  return c[1]+(n?(' '+n):'');
}
function yiSetN(k,v){ yiRow(k).n=v; }
function yiTog(g,o){ if(YI){ YI.open=YI.open||{}; YI.open[g]=o; } }
/* يحوّل سجل فاتورة محفوظ لأسطر النموذج — يقرأ الأعمدة القديمة وعمود الأصناف */
function yiFromRec(v){
  var rows={};
  YCOL.forEach(function(c){
    rows[c[0]]={ w:(Number(v[c[0]+'W'])||null), p:(Number(v[c[0]+'P'])||null) }; });
  var x={};
  YGRP.forEach(function(g){ x[g[0]]=[];
    for(var i=0;i<YSLOTS;i++) x[g[0]].push({ n:'', w:null, p:null }); });
  function put(k,n,w,p){
    var a=x[k]; if(!a) return;
    for(var i=0;i<a.length;i++) if(!(Number(a[i].w)>0) && !str(a[i].n)){ a[i]={ n:n, w:w, p:p }; return; }
    a.push({ n:n, w:w, p:p });
  }
  ['sp','poly','ly'].forEach(function(k){
    var w=Number(v[k+'W'])||0, p=Number(v[k+'P'])||0;
    if(w>0||p>0) put(k,'',w||null,p||null);
  });
  var xl=[]; try{ xl=JSON.parse(str(v.xl)||'[]')||[]; }catch(e){ xl=[]; }
  xl.forEach(function(l){ put(str(l.k), str(l.n), Number(l.w)||null, Number(l.p)||null); });
  return { rows:rows, x:x };
}
function yiCalc(){
  var L=yiLines(), gross=0, any=0, kg=0;
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(w>0&&p>0){ gross+=w*p; any++; }
    if(w>0) kg+=w;
  });
  gross=r2(gross);
  var d=Number(YI.disc)||0;
  if(d<0) d=0;
  if(d>gross) d=gross;
  var net=r2(gross-d);
  var f=gross>0?(net/gross):1;      /* معامل الخصم — ينضرب بكل سعر */
  return { gross:gross, disc:r2(d), net:net, factor:f, lines:any, kg:r2(kg) };
}
/* يعبّي نموذج الفاتورة من سجل محفوظ — للتعديل */
function yiLoad(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var v=findRec('yinv',id);
  if(!v){ toast('لم أجد الفاتورة'); return; }
  var f=yiFromRec(v);
  YI={ edit:String(v.id), date:str(v.date)||today(), merchant:str(v.merchant),
       rows:f.rows, x:f.x, open:{},
       note:str(v.note), disc:(Number(v.disc)||null), discNote:str(v.discNote), paid:null };
  openYinv();
}
function openYinv(){
  if(!YI) YI=yiNew();
  var C=yiCalc();
  var rows=yiSections(C);
  var mlist=merchNames();
  $('modal').innerHTML='<h3>فاتورة شراء خيط</h3>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="yiDate" type="date" value="'+esc(YI.date)+'" onchange="YI.date=this.value"></div>'
    + '<div class="fld"><label>المورّد *</label>'
    +   '<input id="yiMerch" type="text" value="'+esc(YI.merchant)
    +   '" placeholder="اسم من اشتريت منه" oninput="YI.merchant=this.value">'
    +   (mlist.length?('<div class="chps">'+mlist.slice(0,8).map(function(n){
          return '<button type="button" class="chp'+(YI.merchant===n?' on':'')+'"'
            + ' onclick="yiMerch(this.getAttribute(\'data-v\'))" data-v="'+esc(n)+'">'
            + esc(n)+'</button>'; }).join('')+'</div>'):'')
    +   (mlist.length>8
         ? '<button type="button" class="chall" onclick="yiPickAll()">كل الموردين ('
           + mlist.length+')</button>' : '')
    +   '<div class="fhint">غير موجود؟ اكتب اسمه في الخانة وسنحفظه معك.</div>'
    + '</div>'
    + '<div class="fld"><label>الخيوط</label>'+rows+'</div>'
    + '<div class="fld"><label>ملاحظة</label>'
    +   '<input id="yiNote" type="text" value="'+esc(YI.note)
    +   '" placeholder="رقم الفاتورة، طريقة الدفع…" oninput="YI.note=this.value"></div>'
    + (YI.edit ? yiPaidBox() : yiPayBlock())
    + '<div class="fld"><label>الخصم $</label>'
    +   '<input id="yiDisc" type="text" inputmode="decimal" value="'
    +   esc(YI.disc==null?'':YI.disc)+'" placeholder="بدون خصم" oninput="yiSetDisc(this.value)">'
    +   '<div class="chps"><button type="button" class="chp" onclick="yiSetDisc(\'\',1)">'
    +   'بدون خصم</button></div></div>'
    + '<div class="fld"><label>ملاحظة الخصم</label>'
    +   '<input id="yiDiscNote" type="text" value="'+esc(str(YI.discNote))
    +   '" oninput="YI.discNote=this.value"></div>'
    + '<div class="brk" id="yiSum" style="border:1px solid var(--line);border-radius:12px;'
    +   'overflow:hidden">'+yiSumHtml(C)+'</div>'
    + '<div class="fhint">يُسجَّل: وارد في المستودع لكل لون + ذمّة للمورّد بالصافي '
    +   '+ الفاتورة في صفحة «فواتير الخيط». ويوزَّع الخصم على الألوان بالتناسب.</div>'
    + '<div class="mact"><button class="btn g" onclick="yiCancel()">إلغاء</button>'
    + '<button class="btn" onclick="doYinv()">تسجيل الفاتورة</button></div>';
  $('mask').style.display='flex';
}
function yiCard(c,C){
  var r=yiRow(c[0]);
  var w=Number(r.w)||0, p=Number(r.p)||0;
  var line=(w>0&&p>0)?r2(w*p*C.factor):0;
  var avg=yiAvg(c[0]);
  var nm=c[3]
    ? ('<input class="yinm" type="text" value="'+esc(str(r.n))+'" placeholder="'+esc(c[1])
       +' — الصنف '+(c[4]+1)+'" oninput="yiSetN(\''+c[0]+'\',this.value)">')
    : ('<span class="yin">'+esc(c[1])+'</span>');
  return '<div class="yir'+((w>0&&p>0)?' on':'')+'">'
    + '<div class="yih"><span class="sw" style="background:'+c[2]+'"></span>'+nm
    + '<span class="yiv">'+(line?('<bdi dir="ltr">$'+money(line)+'</bdi>'):'')+'</span></div>'
    + '<div class="yig">'
    +   '<div class="yif"><label>الوزن</label>'+yiSpin(c[0],'w',r.w,'كغ',1)+'</div>'
    +   '<div class="yif"><label>سعر الكيلو</label>'+yiSpin(c[0],'p',r.p,'$',0.05)+'</div>'
    + '</div>'
    + (avg!=null?('<div class="yia">متوسط شرائك: <bdi dir="ltr">$'+money(avg)+'</bdi> للكيلو</div>'):'')
    + '</div>';
}
function yiSecKg(L){
  var kg=0; L.forEach(function(c){ var w=Number(yiRow(c[0]).w)||0; if(w>0) kg+=w; });
  return kg>0?(qty(r2(kg))+' كغ'):'';
}
/* أقسام الفاتورة: خيط عادي (ألوان) + سباندكس + بوليستر + ليكرا + متنوع — كلها بنفس الفاتورة */
function yiSections(C){
  var L=yiLines(), op=YI.open||{};
  function sec(g,title,lines,open){
    return '<details class="yisec"'+(open?' open':'')+' ontoggle="yiTog(\''+g+'\',this.open)">'
      + '<summary><span>'+esc(title)+'</span><i>'+yiSecKg(lines)+'</i></summary>'
      + '<div class="yil">'+lines.map(function(c){ return yiCard(c,C); }).join('')+'</div></details>';
  }
  var cols=L.filter(function(c){ return !c[3]; });
  var h=sec('c','خيط عادي — الألوان',cols,(op.c!==undefined)?op.c:true);
  YGRP.forEach(function(g){
    var gl=L.filter(function(c){ return c[3]===g[0]; });
    var has=gl.some(function(c){ return Number(yiRow(c[0]).w)>0; });
    h+=sec(g[0],g[1],gl,(op[g[0]]!==undefined)?op[g[0]]:has);
  });
  return h;
}
function yiSumHtml(C){
  return '<div class="l"><div class="k">مجموع الأسطر<div class="sub">'
    + C.lines+' لون · '+qty(C.kg)+' كغ</div></div>'
    + '<div class="v">'+usdi(C.gross)+'</div></div>'
    + '<div class="l"><div class="k">الخصم</div><div class="v">'
    + (C.disc?('−'+usdi(C.disc)):'—')+'</div></div>'
    + '<div class="l tot"><div class="k">إجمالي الفاتورة</div>'
    + '<div class="v">'+usdi(C.net)+'</div></div>'
    + '<div class="l"><div class="k">متوسط سعر الكيلو في هذه الفاتورة</div>'
    + '<div class="v">'+(C.kg?usd4(r4(C.net/C.kg)):'—')+'</div></div>'
    + yiPaySum(C);
}
/* ═══ الدفع مع الفاتورة — مبلغ وعملة وطريقة ومحفظة (v01.47) ═══ */
function yiPaidUsd(){
  if(!YI || YI.edit || !YI.pmode) return 0;
  var a=Number(YI.paid)||0; if(a<=0) return 0;
  if(YI.pcur==='ل.س'){ var rt=Number(YI.prate)||Number(ST.rate)||0; return rt?r2(a/rt):0; }
  return r2(a);
}
function yiPaySum(C){
  var pu=yiPaidUsd(); if(!pu) return '';
  return '<div class="l"><div class="k">الدفعة مع الفاتورة'
    + (YI.pcur==='ل.س'?('<div class="sub">'+qty(Number(YI.paid)||0)+' ل.س</div>'):'')+'</div>'
    + '<div class="v">'+usdi(pu)+'</div></div>'
    + '<div class="l"><div class="k">الباقي ذمّة للمورّد</div>'
    + '<div class="v">'+usdi(r2(Math.max(C.net-pu,0)))+'</div></div>';
}
function yiPayMode(m){
  YI.pmode=m;
  if(m==='full'){ YI.pcur='$'; YI.paid=r2(yiCalc().net); }
  if(m==='') YI.paid=null;
  openYinv();
}
function yiPayBlock(){
  var m=YI.pmode||'';
  var B=[['','لم أدفع شيئاً'],['part','دفعة على الحساب'],['full','سدّدتها كاملة']];
  var h='<div class="fld"><label>الدفع مع الفاتورة</label>'
    + '<div class="seg" style="margin:0">'+B.map(function(b){
        return '<button type="button" class="'+(m===b[0]?'on':'')+'" onclick="yiPayMode(\''+b[0]+'\')">'
          + esc(b[1])+'</button>'; }).join('')+'</div>';
  if(m){
    h+='<div style="display:flex;gap:8px;margin-top:8px">'
      + '<input id="yiPaid" type="text" inputmode="decimal" style="flex:2;min-width:0" value="'
      +   esc(YI.paid==null?'':YI.paid)+'" placeholder="المبلغ المدفوع" oninput="yiSetPaid(this.value)">'
      + '<select style="flex:1;min-width:0" onchange="YI.pcur=this.value;openYinv()">'
      +   ['$','ل.س'].map(function(c){ return '<option'+(YI.pcur===c?' selected':'')+'>'+c+'</option>'; }).join('')
      + '</select></div>'
      + (YI.pcur==='ل.س'
         ? ('<input type="text" inputmode="decimal" style="margin-top:8px" value="'
            + esc(YI.prate==null?(ST.rate||''):YI.prate)+'" placeholder="سعر الدولار"'
            + ' oninput="YI.prate=parseNum(this.value);yiRefresh()">') : '')
      + '<div style="display:flex;gap:8px;margin-top:8px">'
      +   '<input type="text" style="flex:1;min-width:0" value="'+esc(YI.pmeth||'')
      +   '" placeholder="طريقة الدفع (اختياري)" oninput="YI.pmeth=this.value">'
      +   '<select style="flex:1;min-width:0" onchange="YI.pwal=this.value">'
      +     ['نقدي','شام كاش'].map(function(c){
              return '<option'+((YI.pwal||'نقدي')===c?' selected':'')+'>'+c+'</option>'; }).join('')
      +   '</select></div>'
      + '<div class="fhint">تُسجَّل دفعة مستقلة على هذه الفاتورة في صفحة المورّد، ويبقى الباقي ذمّةً عليك.</div>';
  }
  return h+'</div>';
}
function yiFill(o){
  var kinds=[], xl=[];
  YCOL.forEach(function(c){
    var r=YI.rows[c[0]], ok=(Number(r.w)>0 && Number(r.p)>0);
    o[c[0]+'W']=ok?Number(r.w):null;
    o[c[0]+'P']=ok?Number(r.p):null;
    if(ok && kinds.indexOf('عادي')<0) kinds.push('عادي');
  });
  ['sp','poly','ly'].forEach(function(k){ o[k+'W']=null; o[k+'P']=null; });
  YGRP.forEach(function(g){
    var used=0;
    (YI.x&&YI.x[g[0]]||[]).forEach(function(r){
      if(Number(r.w)>0 && Number(r.p)>0){
        xl.push({ k:g[0], n:str(r.n).trim(), w:Number(r.w), p:Number(r.p) }); used=1; }
    });
    if(used) kinds.push(g[1]);
  });
  o.xl=xl.length?JSON.stringify(xl):null;
  o.kind=kinds.join('، ')||'عادي';
}
/* يحفظ أسماء الأصناف وآخر أسعارها لتظهر جاهزة بالفاتورة الجاية */
function yvRemember(){
  try{
    var prev=yvParse(), o={};
    YGRP.forEach(function(g){
      o[g[0]]=(YI.x&&YI.x[g[0]]||[]).slice(0,YSLOTS).map(function(r,i){
        var pv=(prev[g[0]]||[])[i]||{}, n=str(r.n).trim();
        var p=(Number(r.w)>0 && Number(r.p)>0)?Number(r.p)
             :((str(pv.n)===n && Number(pv.p)>0)?Number(pv.p):null);
        return { n:n, p:p };
      });
    });
    var txt=JSON.stringify(o);
    if(txt===str(ST.yarnVars)) return;
    ST.yarnVars=txt;
    google.script.run.withSuccessHandler(function(){}).withFailureHandler(function(){})
      .mutate(PIN,'cfg','setting',JSON.stringify({key:'أصناف الخيط',value:txt}));
  }catch(e){}
}
function yiSpin(k,f,val,unit,step){
  var id='yi-'+k+'-'+f;
  return '<div class="yisp">'
    + '<button type="button" onclick="yiStep(\'' +k+ '\',\'' +f+ '\',-'+step+')">−</button>'
    + '<div class="yiin"><input type="text" inputmode="decimal" id="'+id+'"'
    +   ' value="'+esc(val==null?'':val)+'" placeholder="0"'
    +   ' oninput="yiSet(\'' +k+ '\',\'' +f+ '\',this.value)">'
    + '<span>'+esc(unit)+'</span></div>'
    + '<button type="button" onclick="yiStep(\'' +k+ '\',\'' +f+ '\','+step+')">+</button>'
    + '</div>';
}
function yiKind(k){ YI.kind=k; openYinv(); }
function yiMerch(n){ YI.merchant=n; openYinv(); }
/* قائمة كل الموردين بنافذة — عندما يكونوا كتار */
function yiPickAll(){
  var L=merchNames();
  var el=document.createElement('div');
  el.className='pkov'; el.id='pkov';
  el.innerHTML='<div class="pkbox"><div class="pkgrab"></div>'
    + '<div class="pkh"><div><h3>كل الموردين</h3></div>'
    + '<button class="pkx" type="button" onclick="pickClose()" aria-label="إغلاق">✕</button></div>'
    + '<input class="pkq" type="search" placeholder="ابحث…" oninput="pickFilter(this.value)"'
    + ' autocomplete="off">'
    + '<div class="pkls" id="pkls">'+L.map(function(n){
        return '<button type="button" class="pkli" data-v="'+esc(n)+'"'
          + ' onclick="pickClose();yiMerch(this.getAttribute(\'data-v\'))">'
          + esc(n)+'</button>'; }).join('')+'</div></div>';
  document.body.appendChild(el);
}
function yiSet(k,f,v){
  var r=yiRow(k);
  if(str(v).trim()===''){ r[f]=null; }
  else { var n=parseNum(v); if(n!=null&&n>=0) r[f]=n; }
  yiRefresh();
}
function yiStep(k,f,d){
  var r=yiRow(k);
  var n=r4((Number(r[f])||0)+d);
  if(n<0) n=0;
  r[f]=(n===0?null:n);
  var el=$('yi-'+k+'-'+f); if(el) el.value=(r[f]==null?'':r[f]);
  yiRefresh();
}
function yiSetPaid(v,clear){
  if(clear){ YI.paid=null; renderBody(); return; }
  var nn=parseNum(str(v));
  YI.paid=(nn==null||nn<=0)?null:nn;
  var el=$('yiSum'); if(el) el.innerHTML=yiSumHtml(yiCalc());
}
/* بوضع التعديل — ملخّص المسدّد على الفاتورة وزر دفعة جديدة */
function yiPaidBox(){
  var id=str(YI.edit), paid=0, n=0;
  (ST.merchPays||[]).forEach(function(x){
    if(str(x.invId).trim()!==id) return;
    paid+=mpUsd(x); n++;
  });
  var tot=r2(Number(yiCalc?0:0)||0);
  try{ var v=findRec('yinv',id); tot=r2(Number(v&&v.total)||0); }catch(e){}
  var left=r2(Math.max(tot-paid,0));
  return '<div class="fld"><label>حالة التسديد</label>'
   + '<div class="card pad" style="font-size:13px;line-height:1.9">'
   +   'المسدّد: <b>'+usd(r2(paid))+'</b>'+(n?(' · '+n+' دفعة'):'')+'<br>'
   +   'الباقي ذمّة: <b style="color:'+(left>0.005?'var(--red)':'var(--grn)')+'">'+usd(left)+'</b>'
   + '</div>'
   + '<button type="button" class="btn g" style="width:100%;margin-top:8px" '
   +   'onclick="yiAddPay()">سجّل دفعة على هذه الفاتورة</button>'
   + '<div class="fhint">الدفعات تُسجَّل كسجلات مستقلة — عدّلها أو احذفها من صفحة المورّد.</div></div>';
}
function yiAddPay(){
  var id=str(YI.edit), mr='';
  try{ var v=findRec('yinv',id); mr=str(v&&v.merchant); }catch(e){}
  closeM();
  openM('mpay', null, { merchant:mr, invId:id });
}
function yiPayAll(){
  var C=yiCalc();
  YI.paid=r2(C.net);
  var el=$('yiPaid'); if(el) el.value=r2(C.net);
  var s2=$('yiSum'); if(s2) s2.innerHTML=yiSumHtml(C);
}
function yiSetDisc(v,clear){
  if(clear||str(v).trim()===''){ YI.disc=null; var e=$('yiDisc'); if(e) e.value=''; }
  else { var n=parseNum(v); YI.disc=(n==null?null:n); }
  yiRefresh();
}
/* منحدّث المجاميع بلا لا نعيد رسم النموذج — لتضل الخانة التي  يكتب فيها شغّالة */
function yiRefresh(){
  var C=yiCalc(), box=$('yiSum');
  if(YI && !YI.edit && YI.pmode==='full' && YI.pcur==='$'){
    YI.paid=r2(C.net);
    var pe=$('yiPaid'); if(pe && document.activeElement!==pe) pe.value=YI.paid;
  }
  if(box) box.innerHTML=yiSumHtml(C);
  var L=yiLines(), cards=document.querySelectorAll('#modal .yir');
  for(var i=0;i<L.length&&i<cards.length;i++){
    var r=yiRow(L[i][0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    var line=(w>0&&p>0)?r2(w*p*C.factor):0;
    cards[i].className='yir'+((w>0&&p>0)?' on':'');
    var v=cards[i].querySelector('.yiv');
    if(v) v.innerHTML=line?('<bdi dir="ltr">$'+money(line)+'</bdi>'):'';
  }
}
function yiCancel(){ closeM(); }
/* متوسط سعر الكيلو المسجّل لهاللون (من كل الفواتير والحركات) */
function yiAvg(k){
  var s=String(k).split(':'), m;
  if(s.length===2) m=matByName(yiLabel([k, YGN[s[0]], '', s[0], Number(s[1])]));
  else m=YSKEYS[k]?yarnMat(YSKEYS[k],''):yarnMat('خيط',yiColorName(k));
  if(!m) return null;
  var p=matAvgPrice(m.id);
  return p>0?p:null;
}
function yiColorName(k){
  for(var i=0;i<YCOL.length;i++) if(YCOL[i][0]===k) return YCOL[i][1];
  return k;
}
/* قائمة الفواتير — تظهر بصفحة المستودع */
function yinvBlock(){
  var R=periodRange(PERIOD);
  var L=(ST.yarnInv||[]).filter(function(x){
      return inRx(x,R) && match(x,['merchant','note','kind']); })
    .slice().sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  var tot=r2(L.reduce(function(a,x){ return a+(Number(x.total)||0); },0));
  var kgs=r2(L.reduce(function(a,x){
    return a+yinvLines(x).reduce(function(b,y){ return b+y.w; },0); },0));
  var h=sec('فواتير شراء الخيط', L.length+' فاتورة',null,null,'sheet');
  if(!L.length) return h+'<div class="card">'
    + emp('sheet','لا توجد فواتير في هذه الفترة','اضغط + واختر «فاتورة شراء خيط»')+'</div>';
  /* المدفوع والباقي على كل فاتورة — من دفعات الموردين */
  var BM={}; yinvBatches(null).forEach(function(b){ BM[String(b.o.id)]=b; });
  var AT=mpTotals(null);
  h='<div class="grid">'
   + kpi('قيمة المشتريات', usd(tot),null,null,'wallet')
   + kpi('الكمية', qty(kgs)+' كغ',null,null,'scale')
   + kpi('دفعت للموردين', usd(AT.paid),null,
         AT.n+' فاتورة مشمولة','wallet')
   + kpi('باقي عليّ للموردين', usd(AT.left), AT.left>0.005?'neg':'pos',
         AT.open+' فاتورة مفتوحة','debt')
   + kpi('عدد الفواتير', L.length,null,null,'sheet')
   + kpi('متوسط الكيلو', kgs?usd4(r4(tot/kgs)):'—',null,null,'thread')
   + '</div>' + h;
  h+='<div class="card"><div class="rows">'+L.map(function(x){
    var ln=yinvLines(x);
    var kg=r2(ln.reduce(function(a,y){ return a+y.w; },0));
    var b=BM[String(x.id)];
    var old=!invNew(x);
    return '<button class="r" type="button" onclick="openYinv1(\'' +esc(x.id)+ '\')">'
      + '<div class="chip"'+(b&&b.left<=0.005?' style="color:var(--grn)"':'')+'>'
      +   svg('thread')+'</div>'
      + '<div class="m"><div class="t">'+esc(x.merchant||'—')
      +   (old?'' : (b && b.left<=0.005
            ? ' <span class="pill ok">مسدّدة</span>'
            : ' <span class="pill bad">باقي '+usd(b?b.left:0)+'</span>'))+'</div>'
      + '<div class="s">'+dmy(x.date)+' · '+qty(kg)+' كغ'
      +   (Number(x.disc)?(' · خصم '+money(x.disc)+'$'):'')
      +   (old ? ' · سُجّلت مصروف وقتها'
             : (b?(' · دفعت '+usd(b.paid)+' من '+usd(b.tot)):''))+'</div></div>'
      + '<div class="a out">−$'+money(x.total)+'</div></button>'; }).join('')
   + '</div></div>'
   + '<div class="fhint" style="padding:6px 4px">اضغط على الفاتورة لعرض تفاصيلها '
   + 'والسداد عليها. وكل دفعاتك للموردين مجموعة في صفحة <b>الزبائن ← دفعات الموردين</b>.</div>';
  return h;
}
/* ── التسجيل ── */
function doYinv(){
  var C=yiCalc();
  var name=str(YI.merchant).trim();
  if(!name){ toast('اكتب اسم المورّد'); var e=$('yiMerch'); if(e) e.focus(); return; }
  if(!C.lines){ toast('املأ الوزن والسعر عند لون واحد على الأقل'); return; }
  var L=yiLines(), bad='';
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(w>0 && !(p>0)) bad=bad||yiLabel(c);
  });
  if(bad){ toast('ناقص وزن أو سعر عند: '+bad); return; }
  if(C.net<=0){ toast('إجمالي الفاتورة صفر'); return; }
  var d=str(YI.date)||today();
  var note=str(YI.note).trim()||null;
  var YIPAID=YI.edit?0:(YI.pmode?(Number(YI.paid)||0):0);
  if(YI.pmode && !YI.edit && !(YIPAID>0)){ toast('اكتب مبلغ الدفعة أو اختر «لم أدفع شيئاً»'); return; }
  if(YI.pmode && !YI.edit && YI.pcur==='ل.س' && !(Number(YI.prate)||Number(ST.rate))){
    toast('اكتب سعر الدولار للدفعة بالليرة'); return; }
  if(yiPaidUsd()>C.net+0.005){ toast('الدفعة أكبر من إجمالي الفاتورة'); return; }
  var YPAY={ cur:(YI.pcur==='ل.س'?'ل.س':'$'),
             rate:(YI.pcur==='ل.س'?(Number(YI.prate)||Number(ST.rate)||null):null),
             method:(str(YI.pmeth).trim()||null), wal:(YI.pwal||'نقدي') };

  /* ═══ تعديل فاتورة موجودة ═══
     منعدّل سطر الفاتورة فقط. حركات المستودع سُجّلت وقتها بأوزانها،
     وما منلمسها لحالنا — لأنه ممكن يكون استهلك منها إنتاج. فإذا
     تغيّرت الأوزان منقول للمستخدم بالضبط لا تغيّر ليصحّحها بإيده. */
  if(YI.edit){
    var oldRec=findRec('yinv',YI.edit);
    if(!oldRec){ toast('لم أجد الفاتورة'); return; }
    var chg=[], OF=yiFromRec(oldRec);
    L.forEach(function(c){
      var r=yiRow(c[0]);
      var s=String(c[0]).split(':');
      var orw=(s.length===2)?((OF.x[s[0]]||[])[Number(s[1])]||{}):(OF.rows[c[0]]||{});
      var nw=Number(r.w)||0, ow=Number(orw.w)||0;
      if(Math.abs(nw-ow)>0.001) chg.push(yiLabel(c)+': '+qty(ow)+' ← '+qty(nw)+' كغ');
    });
    var msg='تعديل فاتورة '+name+'\n\n'
      + 'الإجمالي: '+usd(Number(oldRec.total)||0)+' ← '+usd(C.net)+'\n';
    if(chg.length) msg+='\n⚠ الأوزان تغيّرت:\n' + chg.join('\n')
      + '\n\nحركات المستودع لا تُعدَّل تلقائياً — صحّحها من '
      + '«المستودع ← مواد خام» بعد الحفظ.\n';
    if(!window.confirm(msg+'\nهل أنت متأكد؟')) return;

    var up=JSON.parse(JSON.stringify(oldRec));
    up.date=d; up.merchant=name;
    up.gross=C.gross; up.disc=C.disc||null; up.total=C.net; up.note=note;
    up.discNote=(C.disc && str(YI.discNote).trim())?str(YI.discNote).trim():null;
    yiFill(up);
    yvRemember();
    closeM();
    undoPush({act:'update',key:'yinv',id:up.id,
      rec:JSON.parse(JSON.stringify(oldRec)), lab:'تعديل فاتورة '+name});
    localUpd('yinv',up); enqueue('yinv','update',up);
    YI=null; if(VIEW==='mtc') render(); else { YINV=up.id; VIEW='yinv1'; render(); }
    toast('عُدّلت الفاتورة ✓');
    return;
  }
  yvRemember();
  var inv={ date:d, merchant:name, kind:'',
            gross:C.gross, disc:C.disc||null, total:C.net, note:note,
            discNote:(C.disc && str(YI.discNote).trim())?str(YI.discNote).trim():null };
  yiFill(inv);
  closeM();
  busy(true);
  /* المواد الذي ما زال ليس معرّفة بالمستودع نعملها أول، وبعدين حركات الوارد */
  var need=[], plan=[];
  L.forEach(function(c){
    var r=yiRow(c[0]);
    var w=Number(r.w)||0, p=Number(r.p)||0;
    if(!(w>0&&p>0)) return;
    var sg=c[3]?YGN[c[3]]:'';
    var mname=c[3]?yiLabel(c):('خيط '+yiColorName(c[0]));
    var mat=c[3]?matByName(mname):yarnMat('خيط',yiColorName(c[0]));
    var eff=r4(p*C.factor);         /* السعر بعد توزيع الخصم */
    plan.push({ name:mname, matId:mat?mat.id:null, w:w, price:eff, label:c[1],
                cat:(sg||'خيط') });
    if(!mat) need.push(plan[plan.length-1]);
  });
  function finish(){
    var t0=localAdd('yinv',inv);
    var w0=JSON.parse(JSON.stringify(inv));
    if(isTmp(w0.id)) delete w0.id;
    Q.push({key:'yinv',act:'add',rec:w0,tmpId:t0});
    plan.forEach(function(pl){
      var mv={ date:d, matId:pl.matId, dir:'وارد — شراء', qty:pl.w, price:pl.price,
               note:'فاتورة '+name+(note?(' · '+note):'') };
      var tm=localAdd('mmov',mv);
      var wm=JSON.parse(JSON.stringify(mv));
      if(isTmp(wm.id)) delete wm.id;
      Q.push({key:'mmov',act:'add',rec:wm,tmpId:tm});
    });
    /* الدفعة التي دفعها مع الفاتورة — إن وجدت */
    var pd=Number(YIPAID)||0;
    if(pd>0){
      var mp={ date:d, merchant:name, invId:String(t0),
               amount:pd, cur:YPAY.cur, rate:YPAY.rate,
               method:YPAY.method, note:'دفعة مع الفاتورة', wal:YPAY.wal };
      var tp=localAdd('mpay',mp);
      var wp=JSON.parse(JSON.stringify(mp));
      if(isTmp(wp.id)) delete wp.id;
      Q.push({key:'mpay',act:'add',rec:wp,tmpId:tp});
    }
    setSync(); pump();
    busy(false);
    YI=null;
    if(VIEW==='mtc') render(); else { YINV=t0; VIEW='yinv1'; render(); window.scrollTo(0,0); }
    toast('سُجّلت الفاتورة — '+usd(C.net));
  }
  if(!need.length){ finish(); return; }
  /* نعمل المواد الناقصة واحدة واحدة ومنستنى معرّفاتها من السيرفر */
  var k=0;
  function nextMat(){
    if(k>=need.length){ finish(); return; }
    var pl=need[k++];
    var rec={ name:pl.name, cat:(pl.cat||'خيط'), unit:'كغ',
              open:0, price:pl.price, minQty:null, note:null };
    google.script.run
      .withSuccessHandler(function(j){
        var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
        if(res.id==null){ matFail({message:'لم يُرجَع رقم للمادة '+pl.name}); return; }
        rec.id=res.id;
        (ST.materials=ST.materials||[]).push(rec);
        pl.matId=rec.id;
        nextMat();
      })
      .withFailureHandler(matFail)
      .mutate(PIN,'mat','add',JSON.stringify(rec));
  }
  /* إذا ما انحفظت مادة جديدة: الفاتورة ما بتضيع — منرجع نفتحها متل ما كانت */
  function matFail(e){ busy(false); fail(e); try{ openYinv(); }catch(e2){} }
  nextMat();
}
/* ── صفحة الفاتورة (عرض · طباعة · PDF) ── */
var YINV=null;
function openYinv1(id){ YINV=id; VIEW='yinv1'; render(); window.scrollTo(0,0); }
/* حذف فاتورة — منبيّن لن يصير قبل أن نحذف */
function yiDel(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var v=findRec('yinv',id); if(!v) return;
  var b=yinvBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var msg='حذف فاتورة '+str(v.merchant)+' — '+usd(v.total)+'\n\n';
  if(b && b.paid>0.005)
    msg+='⚠ مدفوع عليها '+usd(b.paid)+'. الدفعات لا تُحذف، بل ستتحوّل '
       + '«على الحساب» وتتوزّع على فواتير أخرى مفتوحة.\n\n';
  msg+='⚠ حركات المستودع التي سُجّلت مع الفاتورة لا تُحذف تلقائياً — '
     + 'أزلها من «المستودع ← مواد خام» إذا تريد.\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  undoPush({act:'delete',key:'yinv',id:id,
    rec:JSON.parse(JSON.stringify(v)), lab:'حذف فاتورة '+str(v.merchant)});
  localDel('yinv',id); enqueue('yinv','delete',{id:id});
  YINV=null; go('wh'); toast('حُذفت الفاتورة');
}
function yinvRec(id){
  var L=ST.yarnInv||[];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) return L[i];
  return null;
}
function yinvLines(v){
  var out=[];
  YCOL.forEach(function(c){
    var w=Number(v[c[0]+'W'])||0, p=Number(v[c[0]+'P'])||0;
    if(w>0&&p>0) out.push({ n:c[1], w:w, p:p, v:r2(w*p) });
  });
  ['sp','poly','ly'].forEach(function(k){
    var sw=Number(v[k+'W'])||0, sp=Number(v[k+'P'])||0;
    if(sw>0&&sp>0) out.push({ n:YSKEYS[k], w:sw, p:sp, v:r2(sw*sp) });
  });
  var xl=[]; try{ xl=JSON.parse(str(v.xl)||'[]')||[]; }catch(e){ xl=[]; }
  xl.forEach(function(l){
    var w=Number(l.w)||0, p=Number(l.p)||0;
    if(w>0&&p>0) out.push({ n:(YGN[l.k]||'خيط')+(str(l.n).trim()?(' '+str(l.n).trim()):''), w:w, p:p, v:r2(w*p) });
  });
  return out;
}
function scrYinv1(){
  var v=yinvRec(YINV);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'wh\')">‹ المستودع</button>';
  if(!v) return back+'<div class="card">'+emp('sheet','لم أجد الفاتورة','قد حُذفت')+'</div>';
  var L=yinvLines(v);
  var kg=r2(L.reduce(function(a,x){ return a+x.w; },0));
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'wh\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printRcpt()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;justify-content:center;'
    +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareRcpt()">'
    +   svg('pdf',2.1)+'<span>مشاركة PDF</span></button>'
    + '</div>'
    + (canEdit()
       ? ('<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
          + '<button class="btn g" style="flex:1;padding:9px 12px;font-size:13.5px" '
          +   'onclick="yiLoad(\''+esc(v.id)+'\')">'+svg('edit')+' تعديل الفاتورة</button>'
          + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px;'
          +   'color:var(--red)" onclick="yiDel(\''+esc(v.id)+'\')">حذف</button>'
          + '</div>'
          + (str(v.date) < invFrom()
             ? ('<div class="card pad noprint" style="margin-bottom:14px;'
                + 'border:1px solid var(--amb)">'
                + '<div style="font-size:13px;line-height:1.9;color:var(--mut)">'
                + (invOpenIds()[String(v.id)]
                   ? 'هذه الفاتورة <b style="color:var(--ink)">مفتوحة كذمّة</b> — '
                     + 'تظهر في ذمم الموردين ويمكنك السداد عليها.'
                   : 'هذه الفاتورة من قبل <b style="color:var(--ink)">'+esc(dmy(invFrom()))
                     + '</b>، فيعدّها البرنامج مدفوعة (كان يُسجَّل معها مصروف بقيمتها). '
                     + 'إذا كانت ما تزال في ذمّتك للمورّد فافتحها كذمّة وسيُستبعد مصروفها.')
                + '</div>'
                + '<button class="btn'+(invOpenIds()[String(v.id)]?' g':'')
                +   '" style="width:100%;margin-top:10px" '
                +   'onclick="invReopen(\''+esc(v.id)+'\')">'
                +   (invOpenIds()[String(v.id)]
                      ? 'أعدها «مسدّدة»' : 'افتحها كذمّة على المعمل')
                + '</button></div>')
             : ''))
       : '');
  RCPT = {
    kind:'yinv', id:v.id,
    title:'فاتورة شراء خيط',
    no: str(v.id).slice(-6),
    date: v.date,
    partyLabel:'اشترينا من السّادة',
    party: str(v.merchant),
    lead:'تفاصيل البضاعة المستلمة:',
    info: L.map(function(x){
      return [x.n, qty(x.w)+' كغ × '+usdP(x.p)+' = '+usdP(x.v)]; })
      .concat(v.note?[['ملاحظات', str(v.note)]]:[])
      .concat((Number(v.disc)&&str(v.discNote).trim())?[['تفاصيل الخصم', str(v.discNote).trim()]]:[]),
    sums: [['إجمالي الأسطر', usdP(v.gross), 0]]
      .concat(Number(v.disc)?[['الخصم', '−'+usdP(v.disc), 0]]:[])
      .concat([['إجمالي الفاتورة', usdP(v.total), 1],
               ['متوسط سعر الكيلو', kg?usdP(r4(Number(v.total)/kg)):'—', 0]]),
    sign: ['توقيع المستلِم','توقيع البائع'],
    fileParty: str(v.merchant)
  };
  /* حالة السداد — تظهر بالشاشة فقط، لا تنطبع مع الفاتورة */
  (function(){
    var bb=yinvBatches(null).filter(function(x){ return String(x.o.id)===String(v.id); })[0];
    if(!bb){
      h+='<div class="card pad noprint" style="margin-bottom:14px">'
       + '<div style="font-size:13px;color:var(--mut);line-height:1.9">'
       + 'هذه الفاتورة سُجّل معها مصروف بقيمتها وقتها — فيعدّها البرنامج مدفوعة، '
       + 'وليست لها ذمّة مفتوحة.</div></div>';
      return;
    }
    var pct = bb.tot>0 ? Math.round(bb.paid/bb.tot*100) : 0;
    h+='<div class="card pad noprint" style="margin-bottom:14px">'
     + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;'
     +   'overflow:hidden;margin-bottom:10px">'
     + '<div class="l"><div class="k">إجمالي الفاتورة</div>'
     +   '<div class="v">'+usdP(bb.tot)+'</div></div>'
     + '<div class="l"><div class="k">المدفوع</div>'
     +   '<div class="v" style="color:var(--grn)">'+usdP(bb.paid)+'</div></div>'
     + '<div class="l"><div class="k">الباقي ذمّة</div>'
     +   '<div class="v" style="color:'+(bb.left>0.005?'var(--red)':'var(--grn)')+'">'
     +   usdP(bb.left)+'</div></div>'
     + '</div>'
     + '<div class="bar"><i style="width:'+pct+'%;background:var(--grn)"></i></div>'
     + '<div class="fhint" style="margin-top:6px">سُدّد '+pct+'٪ من الفاتورة</div>'
     + (bb.left>0.005 && canAdd()
        ? ('<button class="btn" style="width:100%;margin-top:10px" '
           + 'onclick="openM(\'mpay\',null,{merchant:\''
           +   esc(str(v.merchant)).replace(/'/g,"\\'")+'\',invId:\''+esc(v.id)+'\'})">'
           + 'سدّد '+usd(bb.left)+'</button>')
        : '');
    var PL=(ST.merchPays||[]).filter(function(x){
        return String(x.invId).trim()===String(v.id); })
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(PL.length) h+='<div class="fhint" style="margin-top:10px;line-height:1.9">'
      + '<b>الدفعات:</b><br>'
      + PL.map(function(x){
          return dmy(x.date)+' — '+usd(mpUsd(x))
            + (str(x.cur)==='ل.س'?(' ('+qty(Number(x.amount)||0)+' ل.س)'):'')
            + (x.method?(' · '+esc(str(x.method))):''); }).join('<br>')
      + '</div>';
    h+='</div>';
  })();
  h+='<div id="invoice" class="inv">';
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">فاتورة شراء خيط</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(RCPT.no)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(v.date))+'</div></div></div>';
  h+='<div class="invsec"><div class="invlbl">اشترينا من السّادة</div>'
   + '<div class="invcust">'+esc(v.merchant)+'</div>'
   + '<div class="invitem">'+esc(str(v.kind)==='سباندكس'?'سباندكس':'خيط')
   + ' · '+qty(kg)+' كغ</div></div>';
  /* الفاتورة بأعمدة: اللون · الوزن · سعر الكيلو · إجمالي السطر */
  h+='<table class="invt2 invg"><thead><tr>'
   + '<th>اللون / النوع</th><th class="n">الوزن (كغ)</th>'
   + '<th class="n">سعر الكيلو $</th><th class="n">الإجمالي $</th></tr></thead><tbody>'
   + L.map(function(x){
       return '<tr><td>'+esc(x.n)+'</td>'
         + '<td class="n"><bdi dir="ltr">'+esc(qty(x.w))+'</bdi></td>'
         + '<td class="n"><bdi dir="ltr">'+esc(usdP(x.p))+'</bdi></td>'
         + '<td class="n"><bdi dir="ltr">'+esc(usdP(x.v))+'</bdi></td></tr>';
     }).join('')
   + '<tr class="tot"><td>الإجمالي</td>'
   + '<td class="n"><bdi dir="ltr">'+esc(qty(kg))+'</bdi></td>'
   + '<td class="n"><bdi dir="ltr">'+esc(kg?usdP(r4(Number(v.gross)/kg)):'—')+'</bdi></td>'
   + '<td class="n"><bdi dir="ltr">'+esc(usdP(v.gross))+'</bdi></td></tr>'
   + '</tbody></table>'
   + (v.note?('<div class="invnote">ملاحظات: '+esc(str(v.note))+'</div>'):'');
  h+='<div class="invsum">'+RCPT.sums.map(function(r){
      return '<div class="invrow'+(r[2]?' tot':'')+'"><span>'+esc(r[0])+'</span>'
        + '<b>'+esc(r[1])+'</b></div>'; }).join('')+'</div>';
  h+='<div class="invsig"><div><div class="sigl"></div>توقيع المستلِم</div>'
   + '<div><div class="sigl"></div>توقيع البائع</div></div>';
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div></div>';
  h+='</div>';
  return h;
}
/* ── نموذج شراء الخيط ── */
var YB={ kind:'خيط', color:'أسود' };
function openBuyYarn(){
  var kb=['خيط','سباندكس'].map(function(k){
    return '<button type="button" class="'+(YB.kind===k?'on':'')+'" '
      + 'onclick="ybKind(\'' +k+ '\')">'+esc(k)+'</button>'; }).join('');
  var cb=YCOL.map(function(c){
    return '<button type="button" class="ycl'+(YB.color===c[1]?' on':'')+'" '
      + 'onclick="ybColor(\'' +c[1]+ '\')"><span class="sw" style="background:'+c[2]
      + '"></span>'+esc(c[1])+'</button>'; }).join('');
  var mat=yarnMat(YB.kind,YB.color);
  var cur=mat?matStock(mat.id):null;
  $('modal').innerHTML='<h3>شراء خيط</h3>'
    + '<div class="fld"><label>النوع</label>'
    +   '<div class="seg" id="ybk" style="margin:0">'+kb+'</div></div>'
    + '<div class="fld" id="ybcw"'+(YB.kind==='سباندكس'?' style="display:none"':'')+'>'
    +   '<label>اللون</label><div class="ycls">'+cb+'</div></div>'
    + '<div class="fld"><label>الكمية (كغ) *</label>'
    +   '<input id="ybQty" type="text" inputmode="decimal" oninput="ybCalc()"></div>'
    + '<div class="fld"><label>سعر الكيلو $ *</label>'
    +   '<input id="ybPrice" type="text" inputmode="decimal" oninput="ybCalc()"></div>'
    + '<div class="fld"><label>التاريخ</label>'
    +   '<input id="ybDate" type="date" value="'+today()+'"></div>'
    + '<div class="fld"><label>ملاحظات</label><input id="ybNote" type="text"></div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'
    +   '<div class="l"><div class="k">إجمالي الشراء</div>'
    +   '<div class="v" id="ybTot">—</div></div>'
    +   '<div class="l"><div class="k">الرصيد بعد الشراء<div class="sub" id="ybNow">'
    +     (cur?('حالياً '+qty(cur.now)+' كغ'):'مادة جديدة')+'</div></div>'
    +   '<div class="v" id="ybAfter">—</div></div>'
    +   '<div class="l"><div class="k">متوسط سعر الكيلو بعدها</div>'
    +   '<div class="v" id="ybAvg">—</div></div>'
    + '</div>'
    + '<div class="fhint">يُسجَّل: وارد في المستودع + مصروف بالدولار بتصنيف «خيوط»</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="doBuyYarn()">تسجيل الشراء</button></div>';
  $('mask').style.display='flex';
  ybCalc();
}
function ybKind(k){ YB.kind=k; openBuyYarn(); }
function ybColor(c){ YB.color=c; openBuyYarn(); }
function ybCalc(){
  var q=parseNum($('ybQty')?$('ybQty').value:''), p=parseNum($('ybPrice')?$('ybPrice').value:'');
  var mat=yarnMat(YB.kind,YB.color);
  var st=mat?matStock(mat.id):null;
  if($('ybTot')) $('ybTot').innerHTML=(q==null||p==null)?'—':usdi(r2(q*p));
  if($('ybAfter')) $('ybAfter').innerHTML=(q==null)?'—'
    :('<bdi dir="ltr">'+qty(r2((st?st.now:0)+q))+' كغ</bdi>');
  if($('ybAvg')){
    if(q==null||p==null){ $('ybAvg').innerHTML='—'; }
    else {
      var oq=0, ov=0;
      if(mat) (ST.matMoves||[]).forEach(function(x){
        if(String(x.matId)!==String(mat.id)) return;
        if(str(x.dir).indexOf('صادر')>-1) return;
        var pp=Number(x.price||0), qq=Number(x.qty||0);
        if(pp>0&&qq>0){ oq+=qq; ov+=qq*pp; }
      });
      var avg=(oq+q)>0 ? r4((ov+q*p)/(oq+q)) : p;
      $('ybAvg').innerHTML=usd4(avg);
    }
  }
}
function doBuyYarn(){
  var q=parseNum($('ybQty').value), p=parseNum($('ybPrice').value);
  if(q==null||q<=0){ toast('اكتب كمية صحيحة'); $('ybQty').focus(); return; }
  if(p==null||p<=0){ toast('اكتب سعر الكيلو'); $('ybPrice').focus(); return; }
  var d=str($('ybDate').value)||today();
  var note=str($('ybNote').value).trim()||null;
  var name=yarnName(YB.kind,YB.color);
  var mat=yarnMat(YB.kind,YB.color);
  closeM();
  function afterMat(matId){
    /* حركة وارد */
    var mv={ date:d, matId:matId, dir:'وارد — شراء', qty:q, price:p, note:note };
    var t1=localAdd('mmov',mv);
    var w1=JSON.parse(JSON.stringify(mv)); if(isTmp(w1.id)) delete w1.id;
    Q.push({key:'mmov',act:'add',rec:w1,tmpId:t1});
    /* مصروف بالدولار */
    var ex={ date:d, desc:'شراء '+name+' — '+qty(q)+' كغ', cat:'خيوط', amount:r2(q*p) };
    var t2=localAdd('exp',ex);
    var w2=JSON.parse(JSON.stringify(ex)); if(isTmp(w2.id)) delete w2.id;
    Q.push({key:'exp',act:'add',rec:w2,tmpId:t2});
    setSync(); pump();
    render();
    toast('سُجّل الشراء — '+usd(r2(q*p)));
  }
  if(mat){ afterMat(mat.id); return; }
  /* المادة ليس موجودة — نعملها أول ومنستنى معرّفها */
  busy(true);
  var rec={ name:name, cat:(YB.kind==='سباندكس'?'سباندكس':'خيط'), unit:'كغ',
            open:0, price:p, minQty:null, note:null };
  google.script.run
    .withSuccessHandler(function(j){
      busy(false);
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(!res.id){ toast('لم أتمكن من إنشاء المادة'); return; }
      rec.id=res.id;
      ST.materials.push(rec);
      afterMat(res.id);
    })
    .withFailureHandler(function(e){ busy(false); logErr('إنشاء مادة',e); fail(e); })
    .mutate(PIN,'mat','add',JSON.stringify(rec));
}
/* ═════════════════ الامبلاج ═════════════════ */
/* تسلّم دزينات لورشة الامبلاج، وبتستلمها مامبلجة.
   الفرق بين المسلَّم والمستلَم = رصيدك عند الورشة.
   والمستحقّات = المستلَم × سعر امبلاج الدزينة. */
function pkOut(x){ return str(x.dir).indexOf('استلام')>-1; }   /* استلام = رجعت من الورشة */
function pkItem(p){
  return [str(p.kind)||'—', str(p.len)||''].join(' ').replace(/\s+/g,' ').trim();
}
/* ═════ سعر الامبلاج — بالدولار أو بالسوري ═════ */
/* الاتفاق مع الورشة ممكن يكون بالسوري. منخزّن السعر كما اتفقتوا
   ومعه سعر الدولار يوم الحركة، ومنحوّل للدولار وقت الحساب. تثبيت
   سعر الصرف مهم — وإلا مستحقّ ورشة من قبل شهرين يتغيّر عندما يتحرّك الصرف. */
function pkCur(p){ return str(p&&p.cur).trim()==='ل.س' ? 'ل.س' : '$'; }
function pkRate(p){
  var r=Number(p&&p.rate)||0;
  return r>0 ? r : (Number(ST&&ST.rate)||13100);
}
/* السعر بالدولار مهما كانت العملة المكتوبة */
function pkPrice(p){
  var v=Number(p&&p.price)||0;
  if(!v) return 0;
  return pkCur(p)==='ل.س' ? r4(v/pkRate(p)) : v;
}
/* نص للعرض — يبيّن الأصل إذا كان بالسوري */
function pkPriceTxt(p){
  var v=Number(p&&p.price)||0;
  if(!v) return '';
  if(pkCur(p)==='ل.س')
    return qty(v)+' ل.س ('+usdP(pkPrice(p))+')';
  return usdP(v);
}

/* كل الورشات مع أرصدتها */
function packShops(){
  var m={}, order=[];
  (ST.packing||[]).forEach(function(p){
    var n=str(p.shop).trim()||'بلا اسم';
    if(!m[n]){ m[n]={ n:n, sent:0, back:0, bal:0, due:0, paid:0, disc:0, rem:0, paidQ:0, nextDue:'', late:0, n2:0 };
               order.push(m[n]); }
    var g=m[n], q=Number(p.dozens||0), pr=pkPrice(p);
    g.n2++;
    if(pkOut(p)){ g.back+=q; if(pr>0) g.due+=q*pr; }
    else {
      g.sent+=q;
      if(p.due){
        if(!g.nextDue || p.due<g.nextDue) g.nextDue=p.due;
      }
    }
  });
  /* المدفوع للورشة — أي مصروف (دولار أو ليرة) مربوط باسمها */
  function _mk(n){ if(!m[n]){ m[n]={ n:n, sent:0, back:0, bal:0, due:0, paid:0, disc:0, rem:0,
      paidQ:0, nextDue:'', late:0, n2:0 }; order.push(m[n]); } return m[n]; }
  (ST.expenses||[]).forEach(function(e){
    var n=str(e.shop).trim(); if(!n) return; _mk(n);
    m[n].paid+=(Number(e.amount)||0)+(Number(e.disc)||0);
    m[n].disc+=Number(e.disc)||0;
  });
  (ST.syp||[]).forEach(function(e){
    var n=str(e.shop).trim(); if(!n) return; _mk(n);
    var rt=Number(e.rate)||Number(ST.rate)||13100;
    m[n].paid+=((Number(e.amount)||0)+(Number(e.disc)||0))/rt;
    m[n].disc+=(Number(e.disc)||0)/rt;
  });
  var TD=today();
  order.forEach(function(g){
    g.sent=r2(g.sent); g.back=r2(g.back); g.bal=r2(g.sent-g.back);
    g.due=r2(g.due); g.paid=r2(g.paid); g.disc=r2(g.disc); g.rem=r2(g.due-g.paid);
    g.late = 0;   /* تنبيه التأخير متوقّف بطلب المستخدم */
  });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return order;
}
/* رصيد الورشة مفصّل حسب النوع */
function packByItem(shop){
  var m={}, order=[];
  (ST.packing||[]).forEach(function(p){
    if(shop && str(p.shop).trim()!==shop) return;
    var k=pkItem(p);
    if(!m[k]){ m[k]={ k:k, sent:0, back:0, bal:0 }; order.push(m[k]); }
    var q=Number(p.dozens||0);
    if(pkOut(p)) m[k].back+=q; else m[k].sent+=q;
  });
  order.forEach(function(g){ g.sent=r2(g.sent); g.back=r2(g.back); g.bal=r2(g.sent-g.back); });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return order;
}
/* دفعات الورشة — من المصاريف بالدولار وبالسوري، مرتّبة بالتاريخ */
function pkPays(n){
  var out=[];
  (ST.expenses||[]).forEach(function(e){
    if(str(e.shop).trim()!==n) return;
    out.push({ r:e, sy:0, usd:r2(Number(e.amount)||0), dsc:r2(Number(e.disc)||0) });
  });
  (ST.syp||[]).forEach(function(e){
    if(str(e.shop).trim()!==n) return;
    var rt=Number(e.rate)||Number(ST.rate)||13100;
    out.push({ r:e, sy:1, usd:r2((Number(e.amount)||0)/rt), dsc:r2((Number(e.disc)||0)/rt) });
  });
  out.sort(function(a,b){ return str(b.r.date).localeCompare(str(a.r.date)); });
  return out;
}
function packTotals(){
  var t={ sent:0, back:0, bal:0, due:0, paid:0, rem:0, shops:0, late:0 };
  packShops().forEach(function(g){
    t.sent+=g.sent; t.back+=g.back; t.bal+=g.bal; t.due+=g.due;
    t.paid+=g.paid; t.rem+=g.rem; t.shops++; t.late+=g.late; });
  t.sent=r2(t.sent); t.back=r2(t.back); t.bal=r2(t.bal);
  t.due=r2(t.due); t.paid=r2(t.paid); t.rem=r2(t.rem);
  return t;
}
/* دفعات متأخرة — سُلّمت وفات موعدها وما رجعت كاملة */
/* ═══ دفعات التسليم ═══
   كل تسليم صار له سجل تلقائياً: كم سلّمت، كم رجع عنه، وشو الباقي.
   الاستلام ينربط تسليم معيّن بحقل ref. واللي بلا ربط منوزّعه
   على أقدم تسليم مفتوح لنفس الورشة (طريقة أول داخل أول خارج). */
function packBatches(shop){
  var outs=[], ins=[];
  (ST.packing||[]).forEach(function(p){
    if(shop && str(p.shop).trim()!==str(shop).trim()) return;
    if(pkOut(p)) ins.push(p); else outs.push(p);
  });
  outs.sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });
  ins.sort(function(a,b){ return str(a.date).localeCompare(str(b.date)); });

  var M={};
  outs.forEach(function(o){
    M[String(o.id)]={ o:o, sent:Number(o.dozens)||0, back:0, left:0,
                      done:(str(o.done)==='إيه'||str(o.done)==='1'), rec:[] };
  });
  var loose=[];
  ins.forEach(function(i){
    var r=str(i.ref).trim();
    if(r && M[r]){ M[r].back+=Number(i.dozens)||0; M[r].rec.push(i); }
    else loose.push(i);
  });
  /* الاستلامات غير المربوطة — منحطّها على الأقدم المفتوح */
  loose.forEach(function(i){
    var q=Number(i.dozens)||0;
    for(var k=0;k<outs.length && q>0.001;k++){
      var b=M[String(outs[k].id)];
      if(!b || b.done) continue;
      var room=(b.sent-b.back);
      if(room<=0.001) continue;
      var take=Math.min(room,q);
      b.back+=take; q-=take;
      if(b.rec.indexOf(i)<0) b.rec.push(i);
    }
  });
  var L=[];
  for(var k in M){
    var b=M[k];
    b.sent=r2(b.sent); b.back=r2(b.back);
    b.left=b.done?0:r2(Math.max(b.sent-b.back,0));
    b.open=b.left>0.001;
    L.push(b);
  }
  L.sort(function(a,b2){ return str(a.o.date).localeCompare(str(b2.o.date)); });
  return L;
}
/* التسليمات المفتوحة لورشة — للاختيار وقت الاستلام */
function packOpen(shop){
  return packBatches(shop).filter(function(b){ return b.open; });
}
/* التأخير ما عاد يتعرض — بطلب المستخدم. نستعيد فارغاً حتى
   لا نكسر أي مكان ما زال يناديها. */
function packLate(){ return []; }
/* إقفال دفعة بإيدك — «تم التسليم» */
/* ══════════ «تم التسليم» ══════════
   معناها الورشة رجّعتلك الباقي. فبدل لا نعلّم الدفعة مقفولة وبس —
   وهيك بيضل رصيدك عند الورشة كما هو — نسجّل حركة استلام
   حقيقية بالباقي، وبناخد بتفاصيلها من نفس دفعة التسليم:
   الورشة والنوع والطول والسعر المتّفق عليه وعملته وسعر صرفه.
   وهيك ينخصم الرصيد وبينحسب المستحقّ تلقائياً. */
function pkDone(id){
  var p=findRec('pack',id); if(!p) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var b=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var left=r2(b?b.left:0);
  if(!(left>0.001)){ toast('لم يبقَ شيء في هذه الدفعة'); return; }
  var pr=pkPrice(p), val=pr?r2(left*pr):0;
  if(!window.confirm('استلام '+qty(left)+' دزينة من '+str(p.shop)+'\n\n'
    + (pr?('السعر المتّفق: '+pkPriceTxt(p)+' للدزينة\n'
           + 'مستحقّ الورشة عن هذا الاستلام: '+usd(val)+'\n')
        :'لا يوجد سعر مسجّل في دفعة التسليم — سجّله لاحقاً من السجل.\n')
    + '\nستُسجَّل حركة استلام ويُخصم الرصيد.\n\nهل أنت متأكد؟')) return;

  var rec={ date:today(), dir:'استلام من الورشة', shop:str(p.shop),
            kind:str(p.kind), len:str(p.len), dozens:left,
            price:(Number(p.price)||null), cur:str(p.cur), rate:(Number(p.rate)||null),
            due:'', note:'استلام كامل الدفعة', ref:str(p.id), done:'' };
  var tmp=localAdd('pack',rec);
  undoPush({act:'add',key:'pack',id:tmp,lab:'استلام دفعة '+str(p.shop)});
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:'pack',act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  render();
  toast('سُجّل استلام '+qty(left)+' دزينة ✓');
}
/* تسكير بلا استلام — للدفعة التي لن يُستعاد منها شيء */
function pkShut(id){
  var p=findRec('pack',id); if(!p) return;
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var b=packBatches(null).filter(function(x){ return String(x.o.id)===String(id); })[0];
  var left=r2(b?b.left:0);
  if(!window.confirm('إغلاق الدفعة دون استلام\n\n'
    + (left>0.001?('باقي منها '+qty(left)+' دزينة — ستُغلق كما هي '
        + 'ولن تُخصم من رصيدك عند الورشة.\n'):'')
    + '\nاستخدمها إذا ضاعت الدفعة أو اتفقتما على شطبها.\n\nهل أنت متأكد؟')) return;
  var rec=JSON.parse(JSON.stringify(p));
  rec.done='إيه';
  undoPush({act:'update',key:'pack',id:rec.id,
    rec:JSON.parse(JSON.stringify(p)), lab:'إغلاق دفعة '+str(p.shop)});
  localUpd('pack',rec); render(); enqueue('pack','update',rec);
  toast('أُغلقت الدفعة ✓');
}
function pkReopen(id){
  var p=findRec('pack',id); if(!p) return;
  var rec=JSON.parse(JSON.stringify(p)); rec.done='';
  localUpd('pack',rec); render(); enqueue('pack','update',rec);
  toast('فُتحت الدفعة من جديد');
}
/* ── الصفحة الرئيسية للامبلاج ── */
function scrPack(){
  var R=periodRange(PERIOD), t=packTotals();
  var S=packShops().filter(function(g){ return !QUERY || match({n:g.n},['n']); });
  var h=periodBar('الحركة بالفترة · الأرصدة تراكمية')+baseBar()+searchBar('ابحث عن ورشة…',false);
  h+='<div class="grid">'
   + kpiT('pkBal','رصيدي عند الورشات', qty(t.bal)+' دزينة', t.bal>0?'amb':'','box')
   + kpiT('pkRem','باقي للورشات', usd(t.rem), t.rem>0.005?'neg':'pos','cash')
   + kpiT('pkPaid','دفعت للورشات', usd(t.paid),null,'wallet')
   + kpiT('pkDue','إجمالي المستحقّ', usd(t.due),null,'sheet')
   + kpi('عدد الورشات', t.shops,null,null,'merch')
   + kpi('إجمالي المسلَّم', qty(t.sent)+' دزينة',null,null,'truck')
   + kpi('إجمالي المستلَم', qty(t.back)+' دزينة',null,null,'cost')
   + '</div>';
  /* كل الدفعات التي ما زال ما رجعت */
  var open=packBatches(null).filter(function(b){ return b.open; });
  if(open.length){
    var openQ=0; open.forEach(function(b){ openQ+=b.left; });
    h+=sec('دفعات عند الورشات', open.length+' دفعة · '+qty(r2(openQ))+' دزينة',
           null,null,'truck')
     + '<div class="card"><div class="rows">'+open.map(pkBatchRow).join('')+'</div></div>'
     + '<div class="fhint" style="padding:2px 4px 0">اضغط <b>تم التسليم</b> لإغلاق دفعة '
     + 'اضغط <b>استلمت الكل</b> عندما تعود إليك الدفعة كاملة — يُسجَّل استلام بالباقي، '
     + 'ويُخصم من رصيدك، ويؤخذ السعر والنوع من دفعة التسليم. '
     + 'و<b>استلام جزئي</b> إذا عاد جزء فقط.</div>';
  }
  h+=sec('الورشات', S.length+' ورشة',null,null,'merch');
  if(!S.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد ورشات مطابقة':'لا توجد حركات — اضغط + لتسليم دفعة')+'</div></div>';
  h+='<div class="card"><div class="rows">'+S.map(function(g){
    return '<button class="r" type="button" data-open="pk:'+esc(g.n)+'">'
      + '<div class="chip">'+svg('merch')+'</div>'
      + '<div class="m"><div class="t">'+esc(g.n)
      +   (g.late?' <span class="pill bad">متأخّر</span>':'')+'</div>'
      + '<div class="s">سلّمتُه '+qtyi(g.sent)+' · أُعيد إليّ '+qtyi(g.back)
      +   '</div></div>'
      + '<div class="x"><div class="a'+(g.bal>0?' amb':'')+'">'+qty(g.bal)+'</div>'
      + '<div class="s">'+(g.rem>0.005?('له '+usd(g.rem))
      :   (g.due>0?'مسدَّد ✓':'دزينة'))+'</div></div></button>';
  }).join('')
  + '<div class="r" style="background:var(--card2)">'
  + '<div class="chip" style="background:transparent"></div>'
  + '<div class="m"><div class="t">الإجمالي</div>'
  + '<div class="s">سلّمت '+qtyi(t.sent)+' · استلمت '+qtyi(t.back)+'</div></div>'
  + '<div class="x"><div class="a">'+qty(t.bal)+'</div>'
  + '<div class="s">باقي '+usd(t.rem)+'</div></div></div>'
  + '</div></div>';
  var L=(ST.packing||[]).filter(function(x){ return inRx(x,R); })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('آخر الحركات', L.length+' حركة',null,null,'sheet')
   + '<div class="card">'+(L.length?('<div class="rows">'+L.slice(0,12).map(pkRow).join('')+'</div>')
     :'<div class="empty">لا توجد حركات في هذه الفترة</div>')+'</div>';
  return h;
}
/* سطر دفعة تسليم — مع زر تسكيرها */
function pkBatchRow(b){
  var pr=pkPrice(b.o), val=pr?r2(b.left*pr):0;
  return '<div class="r">'
   + '<div class="chip">'+svg('box')+'</div>'
   + '<div class="m">'
   +   '<button type="button" class="lnk" data-open="row:pack:'+esc(b.o.id)+'">'
   +     esc(str(b.o.shop))+' <span class="pill">عند الورشة</span>'
   +   '</button>'
   +   '<div class="s">'+esc(pkItem(b.o))+' · سلّمت '+qty(b.sent)
   +     (b.back?(' · رجع '+qty(b.back)):'')
   +     (pr?(' · '+pkPriceTxt(b.o)+'/دزينة'):'')+'</div>'
   +   '<div class="pkacts" style="flex-direction:column;align-items:stretch">'
   +     '<button type="button" class="bkb on" style="padding:10px;font-size:13px" '
   +       'onclick="pkDone(\''+esc(b.o.id)+'\')">'
   +       '✓ استلمت الكل — '+qty(b.left)+' دزينة</button>'
   +     '<button type="button" class="bkb" onclick="openM(\'pack\',null,{dir:\'استلام من الورشة\','
   +       'shop:\''+esc(str(b.o.shop))+'\',ref:\''+esc(b.o.id)+'\'})">استلام جزئي</button>'
   +   '</div>'
   + '</div>'
   + '<div class="x"><div class="a out">'+qty(b.left)+'</div>'
   + '<div class="s">'+(pr?usd(val):'دزينة')+'</div></div></div>';
}
function pkRow(p){
  var out=pkOut(p);
  return '<button class="r" type="button" data-open="row:pack:'+esc(p.id)+'">'
    + '<div class="chip" style="color:'+(out?'var(--grn)':'var(--amb)')+'">'
    +   svg(out?'cap':'truck')+'</div>'
    + '<div class="m"><div class="t">'+esc(str(p.shop))+' · '+esc(pkItem(p))+'</div>'
    + '<div class="s">'+esc(str(p.dir))+' · '+dmy(p.date)
    +   (p.due&&!out?(' · موعد '+dmy(p.due)):'')
    +   (p.price?(' · '+pkPriceTxt(p)+'/دزينة'):'')+'</div></div>'
    + '<div class="x"><div class="a '+(out?'in':'out')+'">'
    +   (out?'+':'−')+qty(p.dozens)+'</div>'
    + '<div class="s">دزينة</div></div></button>';
}
/* ── صفحة ورشة واحدة ── */
var PK1=null;
function openPk(n){ navPush(); PK1=n; VIEW='pk1'; render(); window.scrollTo(0,0); }
function scrPk1(){
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="go(\'pack\')">‹ كل الورشات</button>';
  var n=PK1;
  var g=packShops().filter(function(x){ return x.n===n; })[0];
  if(!g) return back+'<div class="card"><div class="empty">لم أجد هذه الورشة</div></div>';
  var h=back;
  h+='<div class="hero"><div class="lab">ورشة امبلاج</div>'
   + '<div class="val" style="font-size:25px;direction:rtl;text-align:right">'+esc(n)+'</div>'
   + '<div class="sub">رصيدي عنده: '+qty(g.bal)+' دزينة'
   +   '</div>'
   + '<div class="split">'
   + '<div><div class="k">سلّمتُه</div><div class="v">'+qty(g.sent)+'</div></div>'
   + '<div><div class="k">أُعيد إليّ</div><div class="v">'+qty(g.back)+'</div></div>'
   + '</div></div>';
  /* أزرار التواصل إذا مسجّل بالموردين */
  var m=merchByName(n);
  if(m && (m.phone||m.whats)){
    var wa=str(m.whats||m.phone).trim(), tel=str(m.phone||m.whats).trim();
    h+='<div class="cta">'
     + (wa?('<a class="btn wa" href="'+esc(waHref(wa))+'" target="_blank" rel="noopener">'
         +svg('whats')+'<span>واتساب</span></a>'):'')
     + (tel?('<a class="btn" href="'+esc(telHref(tel))+'">'+svg('phone')+'<span>اتصال</span></a>'):'')
     + '</div>';
  }
  h+=sec('الحساب',null,null,null,'cash')+'<div class="grid">'
   + kpi('الباقي عليّ', usd(g.rem), g.rem>0.005?'neg':'pos',null,'cash')
   + kpi('دفعت له', usd(g.paid),null,null,'wallet')
   + kpi('إجمالي المستحقّ', usd(g.due),null,null,'sheet')
   + kpi('عدد الحركات', g.n2,null,null,'sheet')
   + kpi('نسبة الإنجاز', g.sent>0?(Math.round(g.back/g.sent*100)+'٪'):'—',null,null,'chart')
   + '</div>';
  var B=packByItem(n);
  h+=sec('الرصيد حسب النوع', B.length+' صنف',null,null,'box')
   + '<div class="card"><div class="rows">'+B.map(function(x){
       return '<div class="r"><div class="chip">'+svg(saleIcon(x.k))+'</div>'
         + '<div class="m"><div class="t">'+esc(x.k)+'</div>'
         + '<div class="s">سلّمت '+qtyi(x.sent)+' · استلمت '+qtyi(x.back)+'</div></div>'
         + '<div class="x"><div class="a'+(x.bal>0?' amb':'')+'">'+qty(x.bal)+'</div>'
         + '<div class="s">دزينة</div></div></div>';
     }).join('')+'</div></div>';
  var PY=pkPays(n);
  h+=sec('الدفعات المسدَّدة', PY.length?(PY.length+' دفعة · '+usd(g.paid)):null,
         null,null,'wallet')
   + '<div class="card">'+(PY.length?('<div class="rows">'+PY.map(function(e){
       return '<button class="r" type="button" data-open="row:'+(e.sy?'syp':'exp')
         + ':'+esc(e.r.id)+'">'
         + '<div class="chip" style="color:var(--grn)">'+svg('wallet')+'</div>'
         + '<div class="m"><div class="t">'+esc(str(e.r.desc)||'دفعة')+'</div>'
         + '<div class="s">'+dmy(e.r.date)
         +   (e.sy?(' · '+qty(Number(e.r.amount)||0)+' ل.س'):'')
         +   (e.dsc?(' · خصم '+usd(e.dsc)):'')+'</div></div>'
         + '<div class="x"><div class="a out">−'+usd(e.usd)+'</div>'
         + '<div class="s">'+(e.sy?'بالسوري':'بالدولار')+'</div></div></button>';
     }).join('')+'</div>'):'<div class="empty">لم تدفع له شيئاً حتى الآن</div>')+'</div>';
  /* الدفعات المفتوحة عند هذه الورشة */
  var OB=packBatches(n);
  var OP=OB.filter(function(b){ return b.open; });
  h+=sec('الدفعات', OP.length+' مفتوحة من '+OB.length,null,null,'truck')
   + '<div class="card">'+(OB.length?('<div class="rows">'
     + OB.slice().reverse().map(function(b){
         if(b.open) return pkBatchRow(b);
         return '<div class="r"><div class="chip" style="color:var(--grn)">'
           + svg('cap')+'</div>'
           + '<div class="m"><div class="t">'+esc(pkItem(b.o))
           +   ' <span class="pill ok">سُلّمت</span></div>'
           + '<div class="s">سلّمت '+qty(b.sent)+' · رجع '+qty(b.back)
           +   ' · '+dmy(b.o.date)+'</div></div>'
           + '<div class="x"><button type="button" class="bkb" onclick="pkReopen(\''
           +   esc(b.o.id)+'\')">افتحها</button></div></div>';
       }).join('')+'</div>'):'<div class="empty">لا يوجد دفعات</div>')+'</div>';

  var L=(ST.packing||[]).filter(function(x){ return str(x.shop).trim()===n; })
        .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
  h+=sec('كل الحركات', L.length+' حركة',null,null,'sheet')
   + '<div class="card"><div class="rows">'+L.map(pkRow).join('')+'</div></div>';
  h+=sec('إدارة',null,null,null,'tools')
   + '<div class="card"><div class="menu">'
   + '<button onclick="openM(\'pack\',null,{shop:\''+esc(n)+'\',dir:\'تسليم للورشة\'})">'
   +   svg('truck')+'<span>تسليم دفعة جديدة</span></button>'
   + '<button onclick="openM(\'pack\',null,{shop:\''+esc(n)+'\',dir:\'استلام من الورشة\'})">'
   +   svg('cap')+'<span>استلام دفعة</span></button>'
   + '<button onclick="openM(\'pkpay\',null,{shop:\''+esc(n)+'\'})">'
   +   svg('cash')+'<span>تسديد دفعة على الحساب</span></button>'
   + '</div></div>';
  return h;
}
/* ═════════════════ الشركاء ═════════════════ */
/* كل دفعة رأس مال لها شريك. الصفحة تجمع دفعات كل واحد،
   وبتبيّن حصّته من مجموع رأس المال، وبتخليك تنسب الدفعات القديمة بضغطة. */
var PTRC = ['#2a78d6','#eb6834','#146c2e','#8a5a00','#7A2E3B','#0E6E68'];

/* ══════════════════════════════════════════════════════════════
   حساب رأس مال الشركاء
   ─────────────────────────────────────────────────────────────
   جهتين منفصلتين تماماً، وهاد أهم شيء:

   ١ · جهة الأصول — من دفع كلفة التأسيس ومين المفروض يتحمّلها.
       المكنات القديمة على شركاء المرحلة الأولى، والتوسعة على
       الذي متفقين عليها. واللي دفع أكثر من حصّته يصبح له دين
       على الباقيين، وبينسدّد تسويات يناتهن.

   ٢ · جهة التشغيل — الأرباح تتقسم بنسب أخرى خالص (صفحة تقاسم
       الأرباح). ما لها علاقة بمين دفع المكنات.

   لو خلطنا الجهتين يظهر الشريك الجديد «مدين» بمكنات ما له
   علاقة فيها — ولهيك مفصولين.
   ══════════════════════════════════════════════════════════════ */

/* دفعات رأس المال الذي راحت على كلفة التأسيس */
function capPayIds(){
  var m={};
  str(ST&&ST.capPayIds).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function isCapPay(x){ return !!capPayIds()[String(x&&x.id)]; }
function capPayToggle(id){
  var ids=capPayIds();
  if(ids[id]) delete ids[id]; else ids[id]=1;
  var out=[]; for(var k in ids) out.push(k);
  var txt=out.join(',');
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.capPayIds=txt; render(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:'دفعات رأس مال للتأسيس',value:txt}));
}
/* مصاريف التوسعة المعلّمة بالإيد — قائمة معرّفات بالإعدادات */
function expIdSet(){
  var m={};
  str(ST&&ST.expIds).split(/[,\s]+/).forEach(function(k){
    k=str(k).trim(); if(k) m[k]=1; });
  return m;
}
function expFrom(){ return str(ST&&ST.expFrom).trim(); }
/* التزامات اشترينا فيها أصل (مكنات بالتقسيط) — أقساطها المدفوعة
   تُحتسب كلفة تأسيس مثل أي مصروف تأسيسي.
   منخزّن: «معرّف:المجموعة» مفصولين بفاصلة. */
function oblCapMap(){
  var m={};
  str(ST&&ST.oblCap).split(/[,\n]+/).forEach(function(part){
    var a=str(part).split(':');
    if(a.length<2) return;
    var id=str(a[0]).trim(), g=str(a[1]).trim();
    if(id && g) m[id]=g;
  });
  return m;
}
function oblCapOf(o){ return oblCapMap()[String(o&&o.id)] || ''; }
function oblCapSet(id,g){
  var m=oblCapMap();
  if(g) m[String(id)]=g; else delete m[String(id)];
  var out=[]; for(var k in m) out.push(k+':'+m[k]);
  var txt=out.join(',');
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.oblCap=txt; render(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:'التزامات تأسيسية',value:txt}));
}
/* أقساط مدفوعة على التزامات تأسيسية — بند بند */
function oblCapPays(){
  var m=oblCapMap(), out=[];
  if(!Object.keys(m).length) return out;
  (ST.oblPays||[]).forEach(function(x){
    var g=m[String(x.oblId)]; if(!g) return;
    var o=oblById(x.oblId);
    out.push({ id:'opay:'+String(x.id), d:str(x.date),
               t:'قسط — '+(o?str(o.title):'التزام'),
               cat:(o?(str(o.title)||'أقساط'):'أقساط'),
               v:r2(Number(x.amount)||0), cur:'$', g:g, kind:'opay' });
  });
  /* المدفوع سابقاً — سُجّل بخانة «مدفوع سابقاً» ليس كدفعة */
  (ST.obligations||[]).forEach(function(o){
    var g=m[String(o.id)]; if(!g) return;
    var pre=Number(o.prePaid)||0; if(!(pre>0.005)) return;
    out.push({ id:'pre:'+String(o.id), d:str(o.start)||str(o.dueDate)||'',
               t:'مدفوع سابقاً — '+str(o.title),
               cat:str(o.title)||'أقساط', v:r2(pre), cur:'$', g:g, kind:'pre' });
  });
  return out;
}
/* لأي مجموعة تحمّل ينتمي هذا المصروف التأسيسي */
function capGroup(x){
  if(expBucket(x)!=='تأسيسي') return '';
  var ids=expIdSet();
  if(ids[String(x.id)]) return 'توسعة';
  var f=expFrom();
  if(f && str(x.date)>=f) return 'توسعة';
  return 'تأسيس أول';
}
/* مجاميع التأسيس حسب المجموعة */
function capGroups(){
  var o={ first:0, exp:0, firstN:0, expN:0, list:[] };
  function add(x,a,cur){
    var g=capGroup(x); if(!g) return;
    if(g==='توسعة'){ o.exp+=a; o.expN++; } else { o.first+=a; o.firstN++; }
    o.list.push({ id:String(x.id), d:str(x.date), t:str(x.desc),
                  cat:str(x.cat), v:a, g:g, cur:cur });
  }
  (ST.expenses||[]).forEach(function(x){ add(x, Number(x.amount)||0, '$'); });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt, 'ل.س'); });
  /* أقساط الالتزامات التأسيسية — مصاري طلعت واشترت أصل */
  oblCapPays().forEach(function(x){
    if(x.g==='توسعة'){ o.exp+=x.v; o.expN++; } else { o.first+=x.v; o.firstN++; }
    o.list.push(x);
  });
  o.first=r2(o.first); o.exp=r2(o.exp);
  o.list.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  return o;
}
/* حساب كل شريك: دفع ↔ المفروض يتحمّل */
function capAcct(){
  var G=capGroups();
  var F=shrParse(ST&&ST.capFirst), E=shrParse(ST&&ST.capExp);
  var fs=0, es=0;
  F.forEach(function(x){ fs+=x.p; });
  E.forEach(function(x){ es+=x.p; });

  var A={}, order=[];
  function who(nm){
    nm=ptrCanon(nm);
    if(!A[nm]){ A[nm]={ n:nm, paid:0, bear:0, bearF:0, bearE:0,
                        gave:0, got:0, bal:0 }; order.push(A[nm]); }
    return A[nm];
  }
  F.forEach(function(x){ who(x.n).bearF = fs>0 ? r2(G.first*x.p/fs) : 0; });
  E.forEach(function(x){ who(x.n).bearE = es>0 ? r2(G.exp*x.p/es)   : 0; });
  /* دفعات رأس المال — منفصلين: الذي للتأسيس واللي رأس مال تشغيلي */
  (ST.capital||[]).forEach(function(x){
    var w=who(x.partner), a=Number(x.amount)||0;
    w.all=r2((w.all||0)+a);
    if(isCapPay(x)) w.paid += a; else w.work=r2((w.work||0)+a);
  });
  /* التسويات بين الشركاء — الذي يدفع تزيد مساهمته واللي ياخد تنقص */
  (ST.ptrTx||[]).forEach(function(x){
    var a=Number(x.amount)||0; if(!(a>0)) return;
    var fromP=who(x.from), toP=who(x.to);
    fromP.gave=r2(fromP.gave+a); toP.got=r2(toP.got+a);
    /* من صندوق المعمل: المعمل هو الذي دفع، فما تزيد مساهمة الدافع */
    if(str(x.src)!=='صندوق المعمل') fromP.paid += a;
    toP.paid -= a;
  });
  order.forEach(function(x){
    x.paid=r2(x.paid); x.all=r2(x.all||0); x.work=r2(x.work||0);
    x.bear=r2(x.bearF+x.bearE);
    x.bal=r2(x.paid-x.bear);      /* موجب = دفع أكثر من حصته */
  });
  order.sort(function(a,b){ return b.bal-a.bal; });
  return { rows:order, first:G.first, exp:G.exp, tot:r2(G.first+G.exp),
           fPct:F, ePct:E, groups:G };
}
/* من صندوق المعمل — ينقّص السيولة */
function ptrxCash(){
  var t=0;
  (ST.ptrTx||[]).forEach(function(x){
    if(str(x.src)==='صندوق المعمل') t+=Number(x.amount)||0; });
  return r2(t);
}

/* تسوية: الشريك الذي عليه يدفع للشريك الذي له */
function ptrxPay(name){
  if(!canAdd()){ toast('حسابك لا يضيف'); return; }
  var CA=capAcct(), me=null, cred=[];
  CA.rows.forEach(function(r){
    if(r.n===name) me=r;
    else if(r.bal>0.005) cred.push(r);
  });
  if(!me || me.bal>=-0.005){ toast('ليس عليه شيء'); return; }
  if(!cred.length){ toast('لا يوجد شريك له رصيد'); return; }
  /* منقترح أكبر دائن — والمستخدم يغيّره من النموذج */
  cred.sort(function(a,b){ return b.bal-a.bal; });
  openM('ptrx',null,{ from:name, to:cred[0].n,
                      amount:r2(Math.min(-me.bal, cred[0].bal)) });
}

/* ══════════════════════════════════════════════════════════════
   كشف المرحلة الأولى
   ─────────────────────────────────────────────────────────────
   يعرض مصاريف فترة كاملة مفروزة تأسيسية/جارية، وبتختار منها
   الذي تريد تدوّره على المرحلة الجديدة. المجموع المختار ينسجّل
   دفعة رأس مال باسمك — لأنك إنت الذي دفعتها، فبتصير مساهمتك
   بالمرحلة الجديدة.
   ══════════════════════════════════════════════════════════════ */
var PH1 = { from:'', to:'', pick:{}, seg:'cap' };
function ph1From(){
  if(PH1.from) return PH1.from;
  var mn='';
  [ST.expenses,ST.syp].forEach(function(L){
    (L||[]).forEach(function(x){ var d=str(x.date);
      if(d && (!mn || d<mn)) mn=d; }); });
  return mn || today();
}
function ph1To(){
  if(PH1.to) return PH1.to;
  var f=expFrom();
  if(f){
    /* اليوم الذي قبل بداية التوسعة */
    var d=new Date(f+'T00:00:00'); d.setDate(d.getDate()-1);
    return ymd(d);
  }
  return today();
}
function ph1Set(k,v){ PH1[k]=str(v); render(); }
function ph1Seg(v){ PH1.seg=v; renderBody(); }
function ph1Pick(id){ if(PH1.pick[id]) delete PH1.pick[id]; else PH1.pick[id]=1;
  renderBody(); }
function ph1Rows(){
  var f=ph1From(), t=ph1To(), out=[];
  function add(x,a,cur){
    var d=str(x.date); if(!(d>=f && d<=t)) return;
    var b=expBucket(x);
    if(b==='مسحوبات'||b==='توزيع') return;
    out.push({ id:String(x.id), d:d, t:str(x.desc), cat:str(x.cat),
               v:a, cur:cur, b:b });
  }
  (ST.expenses||[]).forEach(function(x){ add(x, Number(x.amount)||0, '$'); });
  (ST.syp||[]).forEach(function(x){
    var rt=Number(x.rate)||0; if(!rt) return;
    add(x, (Number(x.amount)||0)/rt, 'ل.س'); });
  out.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  return out;
}
function ph1Totals(){
  var o={ cap:0, run:0, capN:0, runN:0, selCap:0, selRun:0, selN:0 };
  ph1Rows().forEach(function(x){
    if(x.b==='تأسيسي'){ o.cap+=x.v; o.capN++; if(PH1.pick[x.id]) { o.selCap+=x.v; o.selN++; } }
    else { o.run+=x.v; o.runN++; if(PH1.pick[x.id]) { o.selRun+=x.v; o.selN++; } }
  });
  ['cap','run','selCap','selRun'].forEach(function(k){ o[k]=r2(o[k]); });
  o.sel=r2(o.selCap+o.selRun);
  return o;
}
function ph1All(kind,on){
  ph1Rows().forEach(function(x){
    if(kind && x.b!==kind) return;
    if(on) PH1.pick[x.id]=1; else delete PH1.pick[x.id];
  });
  renderBody();
}
function ph1Roll(){
  var T=ph1Totals();
  if(!(T.sel>0.005)){ toast('لم تختر أي مصروف'); return; }
  openM('cap',null,{
    date: today(),
    amount: T.sel,
    from: 'تدوير مصاريف المرحلة الأولى — '+T.selN+' حركة',
    note: 'تأسيسي '+usd(T.selCap)+' · جاري '+usd(T.selRun)
        + ' · من '+dmy(ph1From())+' لـ '+dmy(ph1To())
  });
}
function scrPh1(){
  var T=ph1Totals(), L=ph1Rows();
  var sub=PH1.seg;
  var LS=L.filter(function(x){
    return sub==='all' ? true : (sub==='cap' ? x.b==='تأسيسي' : x.b==='جاري'); });
  var h=backBar()
   + '<div class="card pad">'
   + '<div class="fld"><label>من تاريخ</label>'
   + '<input type="date" value="'+esc(ph1From())+'" onchange="ph1Set(\'from\',this.value)"></div>'
   + '<div class="fld"><label>لتاريخ</label>'
   + '<input type="date" value="'+esc(ph1To())+'" onchange="ph1Set(\'to\',this.value)"></div>'
   + '<div class="fhint">الافتراضي: من أول يوم بالدفتر لليوم الذي قبل بداية التوسعة.</div>'
   + '</div>'
   + '<div class="grid">'
   + kpi('مصاريف تأسيسية', usd(T.cap), null, T.capN+' حركة','box')
   + kpi('مصاريف جارية', usd(T.run), null, T.runN+' حركة','exp')
   + kpi('المجموع', usd(r2(T.cap+T.run)), null, (T.capN+T.runN)+' حركة','cash')
   + '</div>';

  if(T.selN) h+='<div class="card pad" style="border:1px solid var(--acc);margin-top:12px">'
   + '<div style="font-weight:750;font-size:14px;margin-bottom:4px">'
   +   'المختار للتدوير: '+usd(T.sel)+'</div>'
   + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8">'
   +   T.selN+' حركة · تأسيسي '+usd(T.selCap)+' · جاري '+usd(T.selRun)+'</div>'
   + (canAdd()
      ? ('<button class="btn" style="width:100%;margin-top:10px" onclick="ph1Roll()">'
         + 'سجّلها دفعة رأس مال</button>')
      : '')
   + '<button class="btn g" style="width:100%;margin-top:8px" onclick="ph1All(\'\',0)">'
   + 'ألغِ الاختيار</button>'
   + '</div>';

  h+='<div class="seg" style="margin-top:12px">'
   + '<button class="'+(sub==='cap'?'on':'')+'" onclick="ph1Seg(\'cap\')">'
   +   'تأسيسية ('+T.capN+')</button>'
   + '<button class="'+(sub==='run'?'on':'')+'" onclick="ph1Seg(\'run\')">'
   +   'جارية ('+T.runN+')</button>'
   + '<button class="'+(sub==='all'?'on':'')+'" onclick="ph1Seg(\'all\')">الكل</button>'
   + '</div>'
   + '<div class="cta" style="margin:10px 0">'
   + '<button class="btn g" onclick="ph1All(\''
   +   (sub==='all'?'':(sub==='cap'?'تأسيسي':'جاري'))+'\',1)">اختر كل المعروض</button>'
   + '</div>';

  if(!LS.length) return h+'<div class="card"><div class="empty">'
   + 'لا توجد مصاريف في هذه الفترة</div></div>';
  h+='<div class="card">'+LS.slice(0,250).map(function(x){
      var on=!!PH1.pick[x.id];
      return '<button class="r" type="button" onclick="ph1Pick(\''+esc(x.id)+'\')"'
       + (on?' style="background:color-mix(in srgb,var(--acc) 10%,transparent)"':'')+'>'
       + '<div class="chip"'+(on?' style="background:var(--acc);color:#fff"':'')+'>'
       +   (on?'✓':svg(catIco(x.cat)))+'</div>'
       + '<div class="m"><div class="t">'+esc(x.t||'—')+'</div>'
       + '<div class="s">'+dmy(x.d)+' · '+esc(x.cat||'بلا تصنيف')+' · '
       +   (x.b==='تأسيسي'?'تأسيسي':'جاري')+(x.cur==='ل.س'?' · بالسوري':'')+'</div></div>'
       + '<div class="x"><div class="a">'+usd(x.v)+'</div></div></button>';
    }).join('')+'</div>';
  if(LS.length>250) h+='<div class="fhint" style="padding:6px 4px">'
   + ' نعرض ٢٥٠ من '+LS.length+'</div>';
  return h;
}

/* ══════════ شاشة فرز مصاريف التوسعة ══════════ */
var CAPK = { pick:{} };
function capkSet(id,g){ CAPK.pick[id]=g; renderBody(); }
function capkCount(){ return Object.keys(CAPK.pick).length; }
function capkClear(){ CAPK.pick={}; render(); }
function capkSave(){
  var ids=expIdSet();
  for(var k in CAPK.pick){
    if(CAPK.pick[k]==='توسعة') ids[k]=1; else delete ids[k];
  }
  var out=[]; for(var k2 in ids) out.push(k2);
  var txt=out.join(',');
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false); ST.expIds=txt; CAPK.pick={}; render();
      toast('حُفظ الفرز ✓'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:'مصاريف التوسعة',value:txt}));
}
function scrCapk(){
  var G=capGroups();
  var h=backBar()
   + '<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + '<b style="color:var(--ink)">تأسيس أول</b> = مكنات وتجهيزات المرحلة الأولى — '
   + 'يتحمّلها شركاء المرحلة الأولى.<br>'
   + '<b style="color:var(--ink)">توسعة</b> = المكنات والتجهيزات الجديدة — '
   + 'يتحمّلها كل الشركاء حسب نسبهن.<br>'
   + 'الفرز الافتراضي حسب التاريخ، وهنا تصحّحه يدوياً لأي مصروف.'
   + '</div></div>'
   + '<div class="grid">'
   + kpi('تأسيس أول', usd(G.first), null, G.firstN+' حركة','box')
   + kpi('توسعة', usd(G.exp), null, G.expN+' حركة','cost')
   + '</div>';
  if(capkCount()) h+='<div class="cta" style="margin:12px 0">'
   + '<button class="btn" onclick="capkSave()">احفظ '+capkCount()+' تعديل</button>'
   + '<button class="btn g" onclick="capkClear()">تراجع</button></div>';
  /* الالتزامات — أي واحدة منها اشترت أصل؟ */
  var OB=(ST.obligations||[]).slice();
  if(OB.length){
    h+=sec('الالتزامات والأقساط','أي التزام اشترى أصل؟',null,null,'obl')
     + '<div class="card">'+OB.map(function(o){
         var cur=oblCapOf(o), c=oblCalc(o);
         return '<div class="r">'
          + '<div class="chip">'+svg('obl')+'</div>'
          + '<div class="m"><div class="t">'+esc(str(o.title))+'</div>'
          + '<div class="s">'+usd(c.total)+' · مدفوع '+usd(c.paid)
          +   (o.party?(' · '+esc(str(o.party))):'')+'</div>'
          + '<div class="pkacts" style="margin-top:6px">'
          + '<button type="button" class="bkb'+(cur?'':' on')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'\')">ليس أصل</button>'
          + '<button type="button" class="bkb'+(cur==='تأسيس أول'?' on':'')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'تأسيس أول\')">تأسيس أول</button>'
          + '<button type="button" class="bkb'+(cur==='توسعة'?' on':'')+'" '
          +   'onclick="oblCapSet(\''+esc(o.id)+'\',\'توسعة\')">توسعة</button>'
          + '</div></div></div>';
       }).join('')+'</div>'
     + '<div class="fhint" style="padding:6px 4px">عندما تعلّم التزام إنه اشترى أصل '
     + '(مثلاً مكنات بالتقسيط)، <b>الأقساط المدفوعة عليه</b> تُحتسب كلفة تأسيس '
     + 'وبتظهر بصفحة الأصول وبحساب تحمّل الشركاء.</div>';
  }
  if(!G.list.length) return h+'<div class="card"><div class="empty">'
   + 'لا يوجد مصاريف تأسيسية مسجّلة</div></div>';
  h+=sec('المصاريف التأسيسية', G.list.length+' حركة',null,null,'sheet')
   + '<div class="card">'+G.list.slice(0,200).map(function(x){
      var cur=(CAPK.pick[x.id]!==undefined)?CAPK.pick[x.id]:x.g;
      return '<div class="r">'
       + '<div class="chip">'+svg(catIco(x.cat))+'</div>'
       + '<div class="m"><div class="t">'+esc(x.t||'—')+'</div>'
       + '<div class="s">'+dmy(x.d)+' · '+esc(x.cat||'بلا تصنيف')+' · '+usd(x.v)
       +   (x.cur==='ل.س'?' (ل.س)':'')+'</div>'
       + '<div class="pkacts" style="margin-top:6px">'
       + '<button type="button" class="bkb'+(cur==='تأسيس أول'?' on':'')+'" '
       +   'onclick="capkSet(\''+esc(x.id)+'\',\'تأسيس أول\')">تأسيس أول</button>'
       + '<button type="button" class="bkb'+(cur==='توسعة'?' on':'')+'" '
       +   'onclick="capkSet(\''+esc(x.id)+'\',\'توسعة\')">توسعة</button>'
       + '</div></div></div>';
     }).join('')+'</div>';
  if(G.list.length>200) h+='<div class="fhint" style="padding:6px 4px">'
   + ' نعرض ٢٠٠ — احفظ ليظهر لك الباقي.</div>';
  return h;
}

function scrPtr(){
  var P=partners(), tot=ptrTotal();
  var real=P.filter(function(p){ return p.n!==NOPTR; });
  var none=P.filter(function(p){ return p.n===NOPTR; })[0];
  var h='';
  h+= sec('مجموع رأس المال',null,null,null,'cap')
    + '<div class="hero"><div class="lab">إجمالي الدفعات لرأس المال</div>'
    + '<div class="val">$'+money(tot)+'</div>'
    + '<div class="sub">'+real.length+' شريك · '+ST.capital.length+' دفعة</div></div>';
  /* شريط الحصص */
  if(tot>0){
    var seg='';
    P.forEach(function(p,i){
      if(p.tot<=0) return;
      seg+='<span style="width:'+(p.tot/tot*100).toFixed(2)+'%;background:'
        + (p.n===NOPTR?'var(--line)':PTRC[i%PTRC.length])+'"></span>';
    });
    h+='<div class="shb">'+seg+'</div>';
  }
  /* ── حساب التحمّل: من دفع كلفة التأسيس ومين المفروض يتحمّلها ── */
  var CA=capAcct();
  if(CA.tot>0.005){
    h+= sec('تحمّل كلفة التأسيس', usd(CA.tot),'فرز','go(\'capk\')','box')
      + '<div class="cta" style="margin-bottom:10px">'
      + '<button class="btn g" onclick="go(\'ph1\')">'+svg('sheet')
      + 'كشف المرحلة الأولى</button></div>'
      + '<div class="grid">'
      + kpi('تأسيس أول', usd(CA.first), null, shrTxt(CA.fPct),'box')
      + kpi('توسعة', usd(CA.exp), null, shrTxt(CA.ePct),'cost')
      + '</div>'
      + '<div class="card"><div class="rows">'
      + CA.rows.map(function(r){
          return '<div class="r">'
           + '<div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(r.n)+'</div>'
           + '<div class="s">دفع على التأسيس '+usd(r.paid)
           +   ' · المفروض يتحمّل '+usd(r.bear)
           +   (r.bearE?(' (منها توسعة '+usd(r.bearE)+')'):'')
           +   (r.work?(' · ورأس مال تشغيلي '+usd(r.work)):'')+'</div>'
           + (canAdd() && r.bal<-0.005
              ? ('<div class="pkacts" style="margin-top:6px">'
                 + '<button type="button" class="bkb on" onclick="ptrxPay(\''
                 +   esc(r.n).replace(/'/g,"\\'")+'\')">سدّد '+usd(-r.bal)+'</button>'
                 + '</div>')
              : '')
           + '</div>'
           + '<div class="x"><div class="a'+(r.bal<-0.005?' out':(r.bal>0.005?' in':''))+'">'
           +   usd(Math.abs(r.bal))+'</div>'
           + '<div class="s">'+(r.bal<-0.005?'عليه':(r.bal>0.005?'له':'متعادل'))
           +   '</div></div></div>';
        }).join('')
      + '</div></div>'
      + '<div class="fhint" style="padding:6px 4px">«له» يعني دفع أكثر من حصّته '
      + 'من كلفة التأسيس، والباقون مدينون له. «عليه» يعني أنه لم يدفع حصّته كاملة بعد. '
      + 'هذا الحساب <b>لا علاقة له بتقاسم الأرباح</b> — الأرباح تتقسم بنسبها تلقائياً.</div>';
    /* أي دفعة رأس مال راحت على المكنات؟ — بضغطة */
    var CP=(ST.capital||[]).slice()
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(CP.length){
      var onN=CP.filter(isCapPay).length;
      h+= sec('دفعات رأس المال — ما الذي منها للتأسيس؟',
              onN+' من '+CP.length,null,null,'cap')
        + '<div class="card">'+CP.slice(0,40).map(function(x){
            var on=isCapPay(x);
            return '<div class="r">'
             + '<div class="chip">'+svg('cap')+'</div>'
             + '<div class="m"><div class="t">'+esc(ptrCanon(x.partner))+'</div>'
             + '<div class="s">'+dmy(x.date)+' · '+usd(x.amount)
             +   (x.from?(' · '+esc(str(x.from)).slice(0,40)):'')+'</div>'
             + (canEdit()
                ? ('<div class="pkacts" style="margin-top:6px">'
                   + '<button type="button" class="bkb'+(on?' on':'')+'" '
                   +   'onclick="capPayToggle(\''+esc(x.id)+'\')">'
                   +   (on?'✓ للتأسيس':'اجعلها للتأسيس')+'</button></div>')
                : '')
             + '</div></div>';
          }).join('')+'</div>'
        + '<div class="fhint" style="padding:6px 4px">الدفعة المعلّمة «للتأسيس» '
        + 'تُحتسب على كلفة المكنات. وغير المعلّمة تُحتسب رأس مال تشغيلي '
        + '(خيط وأجور) وما تدخل بحساب التحمّل.</div>';
    }
    var TX=(ST.ptrTx||[]).slice()
      .sort(function(a,b){ return str(b.date).localeCompare(str(a.date)); });
    if(TX.length){
      h+= sec('تسويات بين الشركاء', TX.length+' تسوية',null,null,'scale')
        + '<div class="card"><div class="rows">'+TX.map(function(x){
            return '<button class="r" type="button" data-open="row:ptrx:'+esc(x.id)+'">'
             + '<div class="chip">'+svg('scale')+'</div>'
             + '<div class="m"><div class="t">'+esc(str(x.from))+' ← '+esc(str(x.to))+'</div>'
             + '<div class="s">'+dmy(x.date)+' · '+esc(str(x.src)||'خاص')
             +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
             + '<div class="x"><div class="a">'+usd(x.amount)+'</div></div></button>';
          }).join('')+'</div></div>';
    }
  }

  h+= sec('حصّة كل شريك', real.length+' شريك',null,null,'cust');
  if(!P.length){
    h+='<div class="card"><div class="empty">لا يوجد دفعات رأس مال بعد</div></div>';
  } else {
    h+='<div class="card"><div class="rows">'+P.map(function(p,i){
      var col=(p.n===NOPTR)?'var(--mut)':PTRC[i%PTRC.length];
      return '<button class="r" type="button" data-open="ptr:'+esc(p.n)+'"'
        + ' onclick="openPtr(this.getAttribute(\'data-open\').slice(4))">'
        + '<div class="chip" style="background:color-mix(in srgb,'+col+' 15%,transparent);color:'
        +   col+'">'+svg(p.n===NOPTR?'pri':'cust')+'</div>'
        + '<div class="m"><div class="t">'+esc(p.n)+'</div>'
        + '<div class="s">'+p.cnt+' دفعة'+(p.last?(' · آخرها '+dmy(p.last)):'')+'</div>'
        + '<div class="bar" style="margin-top:6px"><i style="width:'+p.pct.toFixed(1)
        +   '%;background:'+col+'"></i></div></div>'
        + '<div class="x"><div class="a">'+usd(p.tot)+'</div>'
        + '<div class="s">'+p.pct.toFixed(1)+'٪</div></div></button>';
    }).join('')+'</div></div>';
  }
  /* الدفعات التي ما زال بلا شريك — نسبها بضغطة */
  if(none && none.cnt){
    var un=ST.capital.filter(function(x){
      return str(x.partner).trim()===''; });
    h+= sec('دفعات بلا شريك', un.length+' دفعة — انسبها إلى شريك',null,null,'pri')
      + '<div class="card"><div class="rows">'+un.map(function(x){
          return '<div class="r"><div class="chip">'+svg('cap')+'</div>'
            + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
            + '<div class="s">'+dmy(x.date)+' · '+usd(x.amount)+'</div></div>'
            + '<button class="btn g" style="flex:0 0 auto;padding:7px 12px;font-size:12.5px"'
            + ' onclick="askPtr(\'' +esc(x.id)+ '\')">انسبها</button></div>';
        }).join('')+'</div></div>';
  }
  h+= sec('كل الدفعات', ST.capital.length+' دفعة','إدارة','go(\'cap\')','sheet')
    + '<div class="card"><div class="rows">'+ST.capital.slice().reverse().map(function(x){
        var pn=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
        return '<button class="r" onclick="rowMenu(\'cap\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg('cap')+'</div>'
          + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
          + '<div class="s"><span class="tag">'+esc(pn)+'</span>'+dmy(x.date)+'</div></div>'
          + '<div class="a in">+'+usd(x.amount)+'</div></button>';
      }).join('')+'</div></div>';
  return h;
}
/* صفحة شريك واحد */
var PTR1=null;
function openPtr(n){ PTR1=n; VIEW='ptr1'; render(); window.scrollTo(0,0); }
function scrPtr1(){
  var n=PTR1, tot=ptrTotal();
  var L=ST.capital.filter(function(x){
    var p=(str(x.partner).trim()==='')?NOPTR:str(x.partner).trim();
    return p===n; });
  var t=0; L.forEach(function(x){ t+=(x.amount||0); }); t=r2(t);
  var h='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;font-size:13.5px"'
    + ' onclick="go(\'ptr\')">‹ رجوع للشركاء</button>';
  h+='<div class="hero"><div class="lab">'+esc(n)+'</div>'
    + '<div class="val">$'+money(t)+'</div>'
    + '<div class="sub">'+L.length+' دفعة · '+(tot?(t/tot*100).toFixed(1):0)+'٪ من رأس المال</div></div>';
  h+= sec('دفعاته', L.length+' دفعة',null,null,'cap')
    + '<div class="card">'+(L.length?('<div class="rows">'+L.slice().reverse().map(function(x){
        return '<button class="r" onclick="rowMenu(\'cap\',\'' +esc(x.id)+ '\')">'
          + '<div class="chip">'+svg('cap')+'</div>'
          + '<div class="m"><div class="t">'+esc(x.from||'دفعة')+'</div>'
          + '<div class="s">'+dmy(x.date)+(x.method?(' · '+esc(x.method)):'')
          + (x.note?(' · '+esc(x.note)):'')+'</div></div>'
          + '<div class="a in">+'+usd(x.amount)+'</div></button>';
      }).join('')+'</div>'):'<div class="empty">لا يوجد دفعات</div>')+'</div>';
  return h;
}
/* نسب دفعة لشريك بضغطة */
function askPtr(id){
  var P=partners().filter(function(p){ return p.n!==NOPTR; });
  var rec=findRec('cap',id);
  $('modal').innerHTML='<h3>لمن هذه الدفعة؟</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'+esc(rec?rec.from:'')+' · '
    +   usd(rec?rec.amount:0)+'</div>'
    + (P.length?('<div class="picks">'+P.map(function(p){
        return '<button onclick="setPtr(\'' +esc(id)+ '\',\'' +esc(p.n)+ '\')">'+svg('cust')
          + '<span>'+esc(p.n)+'</span></button>'; }).join('')+'</div>'):'')
    + '<div class="fld" style="margin-top:12px"><label>أو اكتب اسم شريك</label>'
    + '<input id="ptrNew" type="text" placeholder="الاسم"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="setPtr(\'' +esc(id)+ '\',null)">حفظ</button></div>';
  $('mask').style.display='flex';
}
function setPtr(id,n){
  if(n==null){
    var el=$('ptrNew'); n=el?el.value.trim():'';
    if(!n){ toast('اكتب اسم الشريك'); return; }
  }
  var rec=findRec('cap',id);
  if(!rec) return;
  var copy=JSON.parse(JSON.stringify(rec));
  copy.partner=n;
  closeM();
  localUpd('cap',copy); render(); enqueue('cap','update',copy);
  toast('نُسبت إلى '+n);
}
function showErrs(){
  $('modal').innerHTML='<h3>سجل الأخطاء</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">نسخة '+esc(BUILD)
    + ' · صوّر هذه الشاشة وأرسلها</div>'
    + (ERRLOG.length
       ? ERRLOG.slice().reverse().map(function(x){
           return '<div style="background:var(--card2);border:1px solid var(--line);'
             + 'border-radius:10px;padding:10px;margin-bottom:8px">'
             + '<div style="font-size:12px;font-weight:700">'+esc(x.t)+' · '+esc(x.w)+'</div>'
             + '<div dir="ltr" style="font-size:11px;font-family:monospace;margin-top:5px;'
             + 'white-space:pre-wrap;word-break:break-word">'+esc(x.m)+'\n'+esc(x.s)+'</div></div>';
         }).join('')
       : '<div class="empty">لا يوجد أخطاء مسجّلة ✓</div>')
    + '<div class="mact"><button class="btn g" onclick="ERRLOG=[];'
    + "document.getElementById('errbar').style.display='none';closeM()\">مسح</button>"
    + '<button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}
/* ═════════════════ الإعدادات ═════════════════ */
function scrCfg(){
  var sw=THEMES.map(function(t){
    var b=t.base; if(b==='auto') b='light';
    var pv=BASE[b];
    return '<button class="th'+(t.id===THEME?' on':'')+'" onclick="pickTheme(\''+t.id+'\')">'
      + '<span class="thb" style="background:'+pv.bg+'">'
      + '<span class="thh" style="background:'+t.nav+'"></span>'
      + '<span class="thc" style="background:'+pv.card+';border-color:'+pv.line+'"></span></span>'
      + '<span class="thn">'+esc(t.n)+'</span></button>';
  }).join('');
  return backBar()
   + sec('لون الواجهة', THEMES.length+' خيار',null,null,'cfg')
   + '<div class="card pad"><div class="ths">'+sw+'</div></div>'
   + sec('شكل النوافذ', esc(str(ST.skin)||'أساسي'),null,null,'box')
   + '<div class="card pad">'
   + SKINS.map(function(k){
       var on=(str(ST.skin)||'أساسي')===k[0];
       return '<button type="button" class="pk'+(on?' on':'')+'" '
         + 'style="display:block;width:100%;text-align:right;margin-bottom:8px" '
         + 'onclick="pickSkin(\''+k[0]+'\')">'
         + '<span style="font-weight:750">'+esc(k[0])+'</span>'
         + '<span style="display:block;font-size:11.5px;color:var(--mut);margin-top:2px">'
         + esc(k[1])+'</span></button>'; }).join('')
   + '<div class="fhint">يغيّر شكل البطاقات والقوائم بكل البرنامج. '
   + 'جرّبها واختر ما يريح عينك.</div></div>'
   + sec('عام',null,null,null,'cfg')
   + '<div class="card pad">'
   + '<div class="fld"><label>سعر الدولار (ل.س)</label>'
   + '<input id="cfgRate" type="text" inputmode="decimal" autocomplete="off" value="'
   + esc(ST.rate)+'" oninput="prev(this)"><div class="prev"></div></div>'
   + '<div class="fhint" style="margin:-4px 0 12px">تواريخ البداية (رصيد الليرة '
   + '<b>'+esc(dmy(fxFrom()))+'</b> · خصم المستودع <b>'+esc(dmy(whFrom()))+'</b> · '
   + 'خصم الأقساط <b>'+esc(dmy(opayFrom()))+'</b>) صارت ثابتة بالبرنامج — '
   + 'لم تعد فيها خانات تُمسح تلقائياً.</div>'
   + '<div class="fld"><label>نسب الشركاء — السابقة</label>'
   + '<input id="cfgShrOld" type="text" value="'+esc(str(ST.shrOld))+'">'
   + '<div class="fhint">اكتبها هكذا: <bdi>الشريك الأول:50 · الشريك الثاني:50</bdi></div></div>'
   + '<div class="fld"><label>نسب الشركاء — الحالية</label>'
   + '<input id="cfgShrNew" type="text" value="'+esc(str(ST.shrNew))+'">'
   + '<div class="fhint">مثال: <bdi>الأول:33.34 · الثاني:33.33 · الثالث:33.33</bdi></div></div>'
   + '<div class="fld"><label>بداية النسب الجديدة</label>'
   + '<input id="cfgShrFrom" type="date" value="'+esc(shrFrom())+'">'
   + '<div class="fhint">الأرباح قبل هذا التاريخ تتوزّع بالنسب السابقة، ومن هذا التاريخ '
   + 'فصاعداً بالنسب الحالية. اتركه فارغاً إذا النسب لا تغيّرت أبداً.</div></div>'
   + '</div>'
   + sec('تحمّل كلفة التأسيس','منفصل عن الأرباح',null,null,'box')
   + '<div class="card pad">'
   + '<div class="fhint" style="margin-bottom:12px">هذه النسب تحدّد <b>من يتحمّل '
   + 'كلفة المكنات والتجهيزات</b> — ما لها علاقة تقاسم الأرباح أبداً.</div>'
   + '<div class="fld"><label>نسب تحمّل التأسيس الأول</label>'
   + '<input id="cfgCapF" type="text" value="'+esc(str(ST.capFirst))+'">'
   + '<div class="fhint">مكنات وتجهيزات المرحلة الأولى. مثال: '
   + '<bdi>الشريك الأول:50 · الشريك الثاني:50</bdi></div></div>'
   + '<div class="fld"><label>نسب تحمّل التوسعة</label>'
   + '<input id="cfgCapE" type="text" value="'+esc(str(ST.capExp))+'">'
   + '<div class="fhint">المكنات الجديدة. مثال: '
   + '<bdi>الأول:33.34 · الثاني:33.33 · الثالث:33.33</bdi></div></div>'
   + '<div class="fld"><label>بداية التوسعة</label>'
   + '<input id="cfgExpFrom" type="date" value="'+esc(expFrom())+'">'
   + '<div class="fhint">المصاريف التأسيسية من هذا التاريخ تُحتسب توسعة تلقائياً. '
   + 'وأي مصروف تريد تصحيحه يدوياً يكون من صفحة الشركاء ← <b>فرز</b>.</div></div>'
   + '<button class="btn" onclick="saveCfg()">حفظ الإعدادات</button></div>'
   + sec('ربط برنامج الطلبيات', ST.ordSsId?'مربوط':'غير مربوط',null,null,'link')
    + '<div class="card pad">'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
    + 'اكتب معرّف جدول الطلبيات (الحروف بين /d/ و /edit في الرابط) لتتمكن من استيراد البيعات من برنامج الطلبيات مباشرة.</div>'
    + '<div class="fld"><label>معرّف شيت الطلبيات</label>'
    + '<input id="cfgOrdSs" type="text" value="'+esc(str(ST.ordSsId))+'" placeholder="Spreadsheet ID"></div>'
    + '<button class="btn" onclick="saveOrdSs()">حفظ المعرّف</button></div>'
    + (sec('كلمة المرور',esc(str(ST.email)),null,null,'obl')
   + '<div class="card pad">'
   + '<div class="fld"><label>كلمة المرور الحالية</label><input id="cfgPw0" type="password" dir="ltr" autocomplete="current-password"></div>'
   + '<div class="fld"><label>كلمة المرور الجديدة</label><input id="cfgPw1" type="password" dir="ltr" autocomplete="new-password"></div>'
   + '<div class="fld"><label>أعد كتابتها</label><input id="cfgPw2" type="password" dir="ltr" autocomplete="new-password"></div>'
   + '<button class="btn" onclick="savePw()">تغيير كلمة المرور</button></div>'
   + (str(ST.me&&ST.me.owner)==='1'?(sec('نقل البيانات من الدفتر القديم',null,null,null,'sheet')
   + '<div class="card pad"><div class="fld" style="margin:0"><label>ملف xlsx</label><input id="impFile" type="file" accept=".xlsx" onchange="impOpen(this)"></div></div>'):''))
   + (ST.cfgLite?'':(''
   + sec('النسخ الاحتياطية',null,null,null,'cloud')
   + '<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
   +   'تُحفظ نسخة كاملة من دفترك كل ليلة، ويمكنك الرجوع إلى أي يوم منها.'
   + '</div>'
   + '<button class="btn g" style="width:100%" onclick="go(\'bk\')">افتح النسخ الاحتياطية</button></div>'
   + sec('المساعد الذكي', ST.aiOn?'مفعّل':'ليس مفعّل',null,null,'ai')
   + '<div class="card pad">'
   + '<div class="fld"><label>مفتاح OpenAI</label>'
   + '<input id="cfgAiKey" type="text" dir="ltr" autocomplete="off" placeholder="'
   +   (ST.aiOn?'محفوظ — الصق مفتاح جديد إذا تريد تبديله':'sk-…')+'"></div>'
   + '<button class="btn" onclick="aiSaveKey()">حفظ وتجربة</button>'
   + (ST.aiOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="aiRepick()">'
       + 'حاول الاتصال وابحث عن نموذج يعمل</button>'):'')
   + '<button class="btn g" style="width:100%;margin-top:9px" onclick="netCheck()">'
   +   'افحص إذن الوصول إلى الإنترنت</button>'
   + (ST.aiOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="aiDropKey()">'
       + 'إيقاف المساعد وإزالة المفتاح</button>'):'')
   + (ST.aiOn&&ST.aiModel
       ?('<div class="fhint">الموديل المستعمل: <bdi dir="ltr">'+esc(ST.aiModel)+'</bdi></div>')
       :'')
   + '<div class="fhint">المفتاح من <bdi dir="ltr">platform.openai.com/api-keys</bdi>'
   +   ' — يُحفظ في الخادم ولا يظهر على جهازك.</div></div>'
   + sec('بوت تيليغرام — التسجيل بالصوت', ST.tgOn?(str(ST.tgBot)||'مفعّل'):'ليس مفعّل',null,null,'note')
   + '<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
   +   'أرسل رسالة صوتية إلى البوت، فيحوّلها إلى بند مقترح يظهر في صفحة «مدخلات تيليغرام» للمراجعة.'
   + '</div>'
   + '<div class="fld"><label>توكن البوت من BotFather</label>'
   + '<input id="cfgTgTok" type="text" dir="ltr" autocomplete="off" placeholder="'
   +   (ST.tgOn?'محفوظ — الصق توكن جديد إذا تريد تبديله':'123456789:AA…')+'"></div>'
   + '<button class="btn" onclick="tgSaveToken()">حفظ وربط البوت</button>'
   + (ST.tgOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="tgRelayOpen()">'
       + (str(ST.tgRelay)?'الوسيط السريع — مفعّل ✓':'إعداد الوسيط السريع')+'</button>'):'')
   + (ST.tgOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="tgMakeCode()">'
       + 'أنشئ رمز ربط لمحادثة</button>'
       + '<button class="btn g" style="width:100%;margin-top:9px" onclick="tgHookRun()">'
       + 'أعد الربط</button>'
       + '<button class="btn g" style="width:100%;margin-top:9px" onclick="tgDropBot()">'
       + 'إيقاف البوت وإزالة التوكن</button>'):'')
   + '<div class="fhint">يُحفظ التوكن في الخادم ولا يظهر على جهازك. '
   +   'بعد الربط افتح البوت بتيليغرام وأرسل رمز دخولك مرة واحدة.</div></div>'))
   + sec('التصنيفات المسجّلة', ST.cats.length+' تصنيف',null,null,'box')
   + '<div class="card pad" style="color:var(--mut);font-size:13px;line-height:1.9">'
   + (ST.cats.length?ST.cats.map(esc).join(' · '):'لا يوجد تصنيفات')+'</div>';
}
function scrLook(){
  var sw=THEMES.map(function(t){
    var b=t.base; if(b==='auto') b='light';
    var pv=BASE[b];
    return '<button class="th'+(t.id===THEME?' on':'')+'" onclick="pickTheme(\''+t.id+'\')">'
      + '<span class="thb" style="background:'+pv.bg+'">'
      + '<span class="thh" style="background:'+t.nav+'"></span>'
      + '<span class="thc" style="background:'+pv.card+';border-color:'+pv.line+'"></span></span>'
      + '<span class="thn">'+esc(t.n)+'</span></button>';
  }).join('');
  return backBar()
   + sec('لون الواجهة', THEMES.length+' خيار',null,null,'cfg')
   + '<div class="card pad"><div class="ths">'+sw+'</div></div>'
   + sec('شكل النوافذ', esc(str(ST.skin)||'أساسي'),null,null,'box')
   + '<div class="card pad">'
   + SKINS.map(function(k){
       var on=(str(ST.skin)||'أساسي')===k[0];
       return '<button type="button" class="pk'+(on?' on':'')+'" '
         + 'style="display:block;width:100%;text-align:right;margin-bottom:8px" '
         + 'onclick="pickSkin(\''+k[0]+'\')">'
         + '<span style="font-weight:750">'+esc(k[0])+'</span>'
         + '<span style="display:block;font-size:11.5px;color:var(--mut);margin-top:2px">'
         + esc(k[1])+'</span></button>'; }).join('')
   + '<div class="fhint">يغيّر شكل البطاقات والقوائم بكل البرنامج.</div></div>'
   + '<div class="prange" style="margin-top:14px;text-align:center;line-height:1.9">'
   + 'اللون والشكل خاصّان بك — لا يتغيّران عند باقي الحسابات.</div>';
}
function pickTheme(id){
  applyTheme(id);
  renderBody();
  google.script.run
    .withSuccessHandler(function(){ if(ST) ST.theme=id; })
    .withFailureHandler(function(){ toast('اللون طُبّق ولم يُحفظ'); })
    .mutate(PIN,'cfg','setting',
      JSON.stringify({key:(str(ST&&ST.themeKey)||'الثيم'),value:id}));
}
function saveCfg(){
  var rate=parseNum($('cfgRate').value);
  if(rate==null||rate<=0){ toast('سعر الدولار غير صالح'); return; }
  var so=str(($('cfgShrOld')||{}).value).trim() || str(ST.shrOld);
  var sn=str(($('cfgShrNew')||{}).value).trim() || str(ST.shrNew);
  var sf=str(($('cfgShrFrom')||{}).value).trim();
  var cf=str(($('cfgCapF')||{}).value).trim() || str(ST.capFirst);
  var ce=str(($('cfgCapE')||{}).value).trim() || str(ST.capExp);
  var ef=str(($('cfgExpFrom')||{}).value).trim();
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false); ST.rate=rate;
      ST.shrOld=so; ST.shrNew=sn; ST.shrFrom=sf;
      ST.capFirst=cf; ST.capExp=ce; ST.expFrom=ef;
      render(); toast('حُفظ'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','settings',JSON.stringify({ pairs:{
      'سعر الدولار':rate,
      'نسب الشركاء السابقة':so, 'نسب الشركاء الحالية':sn,
      'بداية النسب الجديدة':sf,
      'نسب تحمّل التأسيس الأول':cf, 'نسب تحمّل التوسعة':ce,
      'بداية التوسعة':ef } }));
}

/* تغيير الرمز — الخانة لا تظهر إلا والقفل مفعّل */
/* ═══ نقل البيانات من ملف الدفتر القديم (xlsx) — للمدير فقط ═══
   الملف يُقرأ داخل المتصفح ويُرسل إلى الخادم مباشرة. تبويب المستخدمين والمفاتيح لا تُنقل. */
var IMPF=null;
function impUnzip(buf){
  var v=new DataView(buf), n=buf.byteLength, e=n-22; while(e>=0&&v.getUint32(e,true)!==0x06054b50) e--;
  if(e<0) throw new Error('الملف ليس بصيغة xlsx');
  var c=v.getUint16(e+10,true), p=v.getUint32(e+16,true), F={}, D=new TextDecoder();
  for(var i=0;i<c;i++){
    var nl=v.getUint16(p+28,true); F[D.decode(new Uint8Array(buf,p+46,nl))]={ m:v.getUint16(p+10,true), z:v.getUint32(p+20,true), o:v.getUint32(p+42,true) };
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  return function(name){
    var f=F[name]; if(!f) return Promise.resolve('');
    var s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true), b=new Blob([new Uint8Array(buf,s,f.z)]);
    return new Response(f.m?b.stream().pipeThrough(new DecompressionStream('deflate-raw')):b).text();
  };
}
function impXlsx(buf){
  var get=impUnzip(buf), P=function(t){ return new DOMParser().parseFromString(t,'application/xml'); };
  var all=function(x,t){ return Array.prototype.slice.call(x.getElementsByTagNameNS('*',t)); };
  return Promise.all(['xl/workbook.xml','xl/_rels/workbook.xml.rels','xl/sharedStrings.xml','xl/styles.xml'].map(get)).then(function(a){
    var rel={}; all(P(a[1]),'Relationship').forEach(function(r){ rel[r.getAttribute('Id')]=r.getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'); });
    var str=a[2]?all(P(a[2]),'si').map(function(s){ return all(s,'t').map(function(t){ return t.textContent; }).join(''); }):[];
    var st=P(a[3]), fm={}; all(st,'numFmt').forEach(function(f){ fm[f.getAttribute('numFmtId')]=f.getAttribute('formatCode'); });
    var xfs=st.getElementsByTagNameNS('*','cellXfs')[0], isD=all(xfs,'xf').map(function(x){ var i=x.getAttribute('numFmtId'), n=+i;
      return (n>=14&&n<=22)||(n>=45&&n<=47)||/[dyhs]/i.test(String(fm[i]||'').replace(/"[^"]*"|\\.|\[[^\]]*\]/g,'').replace(/General/ig,'')); });
    function day(x){ var d=new Date(Math.round((x-25569)*864e5)), s=d.toISOString(); return (x%1)?(s.slice(0,10)+' '+s.slice(11,19)):s.slice(0,10); }
    var names=all(P(a[0]),'sheet').map(function(s){ return { n:s.getAttribute('name').trim(), f:rel[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')] }; });
    return { names:names.map(function(x){ return x.n; }), sheet:function(n){
      var s=names.filter(function(x){ return x.n===n; })[0]; if(!s) return Promise.resolve(null);
      return get(s.f).then(function(t){ return all(P(t),'row').map(function(r){
        var o=[]; all(r,'c').forEach(function(c){
          var ref=c.getAttribute('r').replace(/\d/g,''), k=0, i; for(i=0;i<ref.length;i++) k=k*26+ref.charCodeAt(i)-64;
          var ty=c.getAttribute('t'), ve=c.getElementsByTagNameNS('*','v')[0], v=ve?ve.textContent:'';
          if(ty==='s') v=str[+v]; else if(ty==='inlineStr') v=all(c,'t').map(function(t){ return t.textContent; }).join('');
          else if(ty==='b') v=(v==='1'); else if(ty==='e') v=''; else if(ty!=='str'&&v!==''){ v=Number(v); if(isD[+c.getAttribute('s')||0]) v=day(v); }
          o[k-1]=v;
        }); return o; }); });
    } };
  });
}
function impOpen(inp){
  var f=inp.files&&inp.files[0]; if(!f) return;
  busy(true);
  var K=ZQ_CORE, X, R={ recs:[], settings:{}, log:[], warn:[], cnt:[], sum:{} };
  f.arrayBuffer().then(impXlsx).then(function(x){ X=x;
    return K.KEYS.reduce(function(p,k){ return p.then(function(){
      var nm=[K.TAB[k]].concat(k==='pri'?['ذمم معلقة','ديون قديمة']:[]).filter(function(n){ return X.names.indexOf(n)>-1; })[0];
      if(!nm){ R.warn.push('لا يوجد تبويب «'+K.TAB[k]+'»'); return; }
      return X.sheet(nm).then(function(rows){
        var C=K.COLS[k], seen={}, n=0;
        rows.slice(1).forEach(function(r){
          var o={}, any=0; C.forEach(function(c,i){ if(c.charAt(0)==='=') return; var v=r[i]; if(typeof v==='string') v=v.trim(); if(v===''||v==null) return;
            if(K.NUM.indexOf(c)>-1){ if(isNaN(Number(v))){ R.warn.push(nm+': قيمة غير رقمية «'+v+'»'); return; } v=Number(v); } o[c]=v; any=1; });
          if(!any) return;
          var id=str(o.id).trim(); delete o.id;
          if(!id||seen[id]){ if(id) R.warn.push(nm+': المعرّف '+id+' مكرّر'); id=k.charAt(0)+'-x'+Math.random().toString(36).slice(2,10); }
          seen[id]=1; n++; R.recs.push([k,id,o]);
        });
        R.cnt.push([nm,n]);
      }); }); },Promise.resolve());
  }).then(function(){ return X.sheet(K.TAB.cfg); }).then(function(rows){
    (rows||[]).slice(1).forEach(function(r){ var k=str(r[0]).trim(); if(k&&!K.secret(k)) R.settings[k]=str(r[1]); });
    R.settings['الشركاء']=str(R.settings['الشركاء'])||str(R.settings['نسب الشركاء الحالية']).split(/[·،,\n]+/).map(function(x){ return x.split(':')[0].trim(); }).filter(String).join(',')||PTRN.join(',');
    return X.sheet(K.TAB.log);
  }).then(function(rows){
    (rows||[]).slice(1).forEach(function(r){ var at=str(r[0]).trim(), m=at.match(/^(\d{2})[.\/-](\d{2})[.\/-](\d{4})(.*)$/); if(m) at=m[3]+'-'+m[2]+'-'+m[1]+m[4]; if(!at) return;
      var s=null; try{ s=r[8]?JSON.parse(r[8]):null; }catch(e){} if(r[4]==='usr') s=null;
      R.log.push([at,str(r[1]),str(r[2]),str(r[3]),str(r[4]),str(r[5]),str(r[6]),str(r[7]),s]); });
    return X.sheet(K.TAB.sum);
  }).then(function(rows){
    (rows||[]).forEach(function(r){ if(str(r[0]).trim()&&typeof r[1]==='number') R.sum[str(r[0]).trim()]=r[1]; });
    R.cmp=K.summary(R.recs,R.settings).map(function(x){ return [x[0],R.sum[x[0]],x[1]]; }).filter(function(x){ return x[0]&&typeof x[2]==='number'; });
    IMPF=R; busy(false); impShow();
  }).catch(function(e){ busy(false); fail(e); });
}
function impShow(){
  var R=IMPF, bad=R.cmp.filter(function(x){ return x[1]===undefined||Math.abs(x[1]-x[2])>0.011; }).length;
  $('modal').innerHTML='<h3>نقل البيانات</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'+R.recs.length+' سجلاً في '+R.cnt.length+' تبويباً · '+R.log.length+' سطراً في سجل التغييرات</div>'
    + '<div class="card" style="max-height:46vh;overflow:auto"><table style="width:100%;font-size:12.5px;border-collapse:collapse"><tr><th style="text-align:right;padding:8px">البند</th><th>الدفتر القديم</th><th>الجديد</th><th></th></tr>'
    + R.cmp.map(function(x){ var ok=x[1]!==undefined&&Math.abs(x[1]-x[2])<=0.011;
        return '<tr style="border-top:1px solid var(--line)"><td style="padding:8px">'+esc(x[0])+'</td><td dir="ltr" style="text-align:center">'+(x[1]===undefined?'—':esc(x[1].toLocaleString('en-US')))+'</td><td dir="ltr" style="text-align:center">'+esc(x[2].toLocaleString('en-US'))+'</td><td style="color:var(--'+(ok?'grn':'red')+')">'+(ok?'✓':'✗')+'</td></tr>'; }).join('')+'</table></div>'
    + '<div style="font-size:13px;line-height:1.9;margin:12px 0;font-weight:700;color:var(--'+(bad?'red':'grn')+')">'+(bad?(bad+' بنود غير مطابقة'):'كل البنود مطابقة ✓')+'</div>'
    + (R.warn.length?('<div style="font-size:12px;line-height:1.9;color:var(--mut);max-height:16vh;overflow:auto">'+R.warn.slice(0,60).map(esc).join('<br>')+'</div>'):'')
    + '<div class="mact"><button class="btn g" onclick="IMPF=null;closeM()">إلغاء</button><button class="btn" onclick="impSave()">استبدل البيانات الحالية</button></div>';
  $('mask').style.display='flex';
}
function impSave(){
  var R=IMPF; if(!R||!window.confirm('ستُستبدل كل البيانات الموجودة في هذه النسخة.\nتُحفظ نسخة احتياطية قبلها.')) return;
  closeM(); busy(true);
  ZQ.importAll({ recs:R.recs, settings:R.settings, log:R.log }).then(function(r){ IMPF=null; toast('نُقل '+r.n+' سجلاً ✓'); hardReload(); },function(e){ busy(false); fail(e); });
}


/* ═════════════════ الإدخال السريع — «اكتب سطر» ═════════════════ */
var QK = { text:'', res:null, err:'', ai:0, why:'', asking:0 };
function qkOpt(){
  return { rate: Number(ST.rate)||13100, cats: ST.cats||[], now: new Date() };
}
function qkData(){
  return { sal:ST.sales, pay:ST.payments, pri:ST.priors, pack:ST.packing,
           cap:ST.capital, obl:ST.obligations };
}
var QK_ICON = { sal:['sal','tl'], pay:['cash','in'], exp:['wallet','out'], syp:['syp','out'],
  cap:['cap','in'], pri:['debt','am'], pack:['truck','tl'], opay:['obl','out'],
  note:['note','tl'], task:['task','tl'], prod:['machine','tl'] };
function scrQuick(){
  var h='<div class="qkbox">'
   + '<textarea id="qkT" rows="3" placeholder="اكتب الحركة بسطر… مثلاً: بيعة أبو علي ١٠ دزينة سعر ١٢"'
   + ' oninput="QK.text=this.value">'+esc(QK.text)+'</textarea>'
   + '<div class="qkrow">'
   + '<button class="btn" onclick="qkRun()">'+svg('bolt')+'افهمها</button>'
   + (QK.text?'<button class="btn g" onclick="qkClear()">مسح</button>':'')
   + '</div>'
   + (QK.res?'':('<div class="qkex">'
      + WA_HELP.map(function(x,i){ return '<button onclick="qkEx('+i+')">'+esc(x)+'</button>'; }).join('')
      + '</div>'))
   + '</div>';
  if(QK.asking) h+='<div class="qkerr" style="border-color:var(--s1)"><b>'
    + 'ما فهمتها بسرعة —  أسأل المساعد الذكي…</b>'
    + 'ثوانٍ ويصلك الرد. سيظهر الجواب في الأسفل لتراجعه قبل الحفظ.</div>';
  else if(QK.err) h+='<div class="qkerr"><b>'+esc(QK.err)+'</b>'
    + (ST.aiOn
       ? 'لم يفهمها المساعد أيضاً. حاول كتابتها بوضوح أكبر — اذكر النوع (بيعة، دفعة، مصروف…) '
         + 'ومن الطرف والمبلغ.'
       : 'حاول كتابتها مثل الأمثلة أعلاه — الكلمة الأولى تذكر النوع (بيعة، دفعة، مصروف…)، '
         + 'وبعدها الاسم والأرقام.<br><br>'
         + '<b>نصيحة:</b> فعّل المساعد الذكي من الإعدادات، وعندها يفهم أي صياغة.')
    + '</div>';
  if(QK.res){
    var r=QK.res, ic=QK_ICON[r.key]||['dots','tl'];
    h+='<div class="qkres">'
      + '<div class="qkh"><span class="pki t-'+ic[1]+'">'+svg(ic[0],1.6)+'</span>'
      + '<div><b>'+esc(r.title)+'</b><span>'
      +   (r.date?esc(dmy(r.date)):(r.rec&&r.rec.date?esc(dmy(r.rec.date)):''))+'</span></div>'
      + (QK.ai?'<span class="qkai">'+svg('ai',1.3)+'المساعد</span>':'')
      + '</div>'
      + (QK.ai&&QK.why?('<div class="qkl" style="border:0"><span>لماذا هكذا فهمها</span><b>'
          + esc(QK.why)+'</b></div>'):'');
    r.lines.forEach(function(l){
      var vv=String(l[1]);
      h+='<div class="qkl"><span>'+esc(l[0])+'</span><b>'
       + (/^[\d$.\-]/.test(vv)?('<bdi dir="ltr">'+esc(vv)+'</bdi>'):esc(vv))+'</b></div>';
    });
    r.warn.forEach(function(w){
      h+='<div class="qkw"><i>'+svg('obl',1)+'</i><div>'+esc(w)+'</div></div>';
    });
    h+='</div><div class="qkrow" style="margin-top:12px">'
      + '<button class="btn" onclick="qkSave()">'+svg('save')+'احفظها</button>'
      + '<button class="btn g" onclick="qkForm()">عدّل بالنموذج</button></div>';
  }
  return h;
}
function qkEx(i){ QK.text=WA_HELP[i]; QK.err=''; QK.res=null; QK.ai=0; renderBody(); qkRun(); }
function qkClear(){ QK.text=''; QK.res=null; QK.err=''; QK.ai=0; QK.why=''; renderBody(); }
function qkRun(){
  var el=$('qkT'); if(el) QK.text=el.value;
  var t=str(QK.text).trim();
  QK.res=null; QK.err=''; QK.ai=0; QK.why='';
  if(!t){ QK.err='اكتب شيئاً أولاً'; renderBody(); return; }
  var r;
  try { r=waParse_(t, qkData(), qkOpt()); }
  catch(e){ QK.err='حدث خطأ في القراءة'; logErr('qkRun', e); r={ok:0,err:'حدث خطأ في القراءة'}; }
  if(r.ok){ QK.res=r; renderBody(); return; }

  /* المحرّك المحلّي عجز — منسأل المساعد إذا كان مفعّل */
  QK.err=r.err;
  if(!ST.aiOn){ renderBody(); return; }
  QK.asking=1; renderBody();
  google.script.run
    .withSuccessHandler(function(j){
      QK.asking=0;
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(!o.ok){ QK.err=o.err||QK.err; renderBody(); return; }
      /* منبني نفس شكل نتيجة المحرّك المحلّي حتى باقي الشاشة تشتغل كما هي */
      var F=FORMS[o.key];
      if(!F){ renderBody(); return; }
      var lines=[];
      F.f.forEach(function(f){
        var v=o.rec[f.k];
        if(v===null||v===undefined||v==='') return;
        lines.push([f.l, (f.t==='date')?dmy(v):String(v)]);
      });
      QK.err=''; QK.ai=1; QK.why=str(o.why);
      QK.res={ ok:1, key:o.key, title:F.title, rec:o.rec, lines:lines,
               warn:(Number(o.conf)&&Number(o.conf)<0.7)
                 ? ['المساعد غير متأكد تماماً — راجع الأرقام قبل الحفظ'] : [] };
      renderBody();
    })
    .withFailureHandler(function(e){
      QK.asking=0;
      var m=(e&&e.message)?e.message:String(e);
      if(m.indexOf('NOPERM:')===0) QK.err=m.slice(7);
      renderBody();
    })
    .aiParse(PIN, t, JSON.stringify({
      custs: customers().slice(0,60),
      cats:  (ST.cats||[]).slice(0,40),
      shops: shopNames().slice(0,30),
      rate:  ST.rate
    }));
}
/* نفس فحوص النموذج — ما منسمح لرقم غلط ينزل بالشيت */
function qkCheck(key,rec){
  var F=FORMS[key], i, f, v;
  for(i=0;i<F.f.length;i++){
    f=F.f[i]; v=rec[f.k];
    if(f.req&&(v===null||v===undefined||v==='')) return 'ناقص: '+f.l;
    if(f.t==='num'&&v!==null&&v!==undefined&&v!==''){
      var er=vldNum(f.k,Number(v),f.l);
      if(er) return er;
    }
  }
  return '';
}
function qkSave(){
  if(!QK.res) return;
  var key=QK.res.key, rec=JSON.parse(JSON.stringify(QK.res.rec));
  var er=qkCheck(key,rec);
  if(er){ toast(er); qkForm(); return; }
  if(key==='sal'&&rec.cost!=null&&rec.price!=null&&rec.price<rec.cost
     && !window.confirm('سعر البيع ('+usd(rec.price)+') أقل من الكلفة ('+usd(rec.cost)
        +') — أي خسارة. هل أتابع؟')) return;
  var tmp=localAdd(key,rec);
  undoPush({act:'add',key:key,id:tmp,lab:'إضافة '+undoLab(key,rec)});
  if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:key,act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  QK.text=''; QK.res=null; QK.err='';
  toast('أُضيف ✓ '+QK_TTL(key));
  go(QK_GO(key)||'home');
}
function QK_TTL(k){ return (FORMS[k]&&FORMS[k].title)||''; }
function QK_GO(k){
  var M={sal:'sal',pay:'cust',exp:'exp',syp:'exp',cap:'ptr',pri:'cust',
         pack:'pack',opay:'obl',note:'notes',task:'notes',prod:'prod'};
  return M[k]||'home';
}
function qkForm(){
  if(!QK.res) return;
  var key=QK.res.key, rec=JSON.parse(JSON.stringify(QK.res.rec));
  QK.text=''; QK.res=null; QK.err='';
  renderBody();
  openM(key,null,rec);
}
/* ═════════════════ الإقفال الشهري ═════════════════ */
/* المشكلة التي تواجه كل معمل: الخيط الذي تشتريه بالشهر ليس هو الخيط
   الذي استهلكته. الذي بقي بالمستودع يُفقد للشهر القادم.

   فمنستعمل معادلة المعامل المعروفة:
     الخيط المستهلك = مخزون أول الشهر + مشتريات الشهر − مخزون آخر الشهر

   يعني كل شهر يتحمّل خيطه هو فقط. واللي بقي يُحتسب على الشهر القادم.
   المصاريف التأسيسية (مكنات، تجهيزات) لا تدخل — هي مصروف تأسيس. */

var MCL = { m:'', end:null, gEnd:null, openBal:null, yOpen:null, gOpen:null, note:'' };

function ymNow(){ var d=new Date(); return d.getFullYear()+'-'+z2(d.getMonth()+1); }
function ymPrev(m){
  var p=str(m).split('-'), y=Number(p[0]), mm=Number(p[1])-1;
  if(mm<1){ mm=12; y--; }
  return y+'-'+z2(mm);
}
function ymNext(m){
  var p=str(m).split('-'), y=Number(p[0]), mm=Number(p[1])+1;
  if(mm>12){ mm=1; y++; }
  return y+'-'+z2(mm);
}
function ymLab(m){
  var p=str(m).split('-');
  var MN=['','كانون الثاني','شباط','آذار','نيسان','أيار','حزيران',
          'تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
  return (MN[Number(p[1])]||p[1])+' '+p[0];
}
function inYM(d,m){ return str(d).slice(0,7)===m; }

/* الشهور الذي فيها أي حركة */
function mclMonths(){
  var seen={};
  ['sales','expenses','syp','yarnInv','payments','capital'].forEach(function(L){
    (ST[L]||[]).forEach(function(x){ var k=str(x.date).slice(0,7); if(k) seen[k]=1; });
  });
  (ST.closes||[]).forEach(function(c){ var k=str(c.month).trim(); if(k) seen[k]=1; });
  var out=[]; for(var k in seen) out.push(k);
  return out.sort().reverse();
}
function mclRec(m){
  var L=ST.closes||[];
  for(var i=0;i<L.length;i++) if(str(L[i].month).trim()===m) return L[i];
  return null;
}
/* تصنيفات المصاريف الذي منعتبرها شراء خيط */
function yarnCats(){
  return str(ST.yarnCats||'خيوط').split(',').map(function(x){ return x.trim(); }).filter(String);
}
function isYarnExp(x){
  var c=str(x.cat).trim(), L=yarnCats();
  for(var i=0;i<L.length;i++) if(c===L[i]) return true;
  return false;
}

/* ═══════════════════════════════════════════════════════════════
   حساب ربح الشهر — بنظام الجرد الدوري، مثل أي برنامج محاسبة:

     المبيعات
   − كلفة البضاعة المباعة  =  مجمل الربح
   − المصاريف الإدارية      =  صافي ربح الشهر

   وكلفة البضاعة المباعة =
     بضاعة جاهزة أول الشهر + كلفة الإنتاج − بضاعة جاهزة آخر الشهر
   وكلفة الإنتاج = خيط مستهلك + أجور + امبلاج + مصاريف تشغيل
   والخيط المستهلك = مخزون أول + مشتريات − مخزون آخر

   المهم: إذا ما جردت بإيدك، البرنامج يقدّر الجرد من المستودع
   والإنتاج، فالربح يظهر دايماً ولا يوقف الشهر بلا نتيجة.
   ═══════════════════════════════════════════════════════════════ */

/* أساس الحساب: محاسبي (البضاعة المسلّمة) أو نقدي (المقبوض فعلياً) */
var MBASE='acc';
try{ var _mb=localStorage.getItem('daftarMBase'); if(_mb) MBASE=_mb; }catch(e){}
function setMBase(v){
  MBASE=v;
  try{ localStorage.setItem('daftarMBase',v); }catch(e){}
  render();
}

/* ═══ أساس كلفة البضاعة المباعة ═══
   'sale' = من كلفة الدزينة التي تكتبها بكل بيعة — يطابق هامشك الحقيقي،
            وبينفع عندما لا تجرد المستودع كل شهر.
   'inv'  = من الجرد (مخزون أول + مشتريات − مخزون آخر) — أدقّ فقط يحتاج جرد فعلي. */
var MCOGS='sale';
try{ var _mc=localStorage.getItem('daftarMCogs'); if(_mc) MCOGS=_mc; }catch(e){}
function setMCogs(v){
  MCOGS=v;
  try{ localStorage.setItem('daftarMCogs',v); }catch(e){}
  render();
}

/* أول شهر فيه بيانات — هو الشهر التأسيسي */
function mclFirst(){
  var ms=mclMonths();          /* مرتّبة من الأحدث للأقدم */
  return ms.length ? ms[ms.length-1] : ymNow();
}
function isFirstM(m){ return m===mclFirst(); }
/* آخر يوم بالشهر */
function ymEnd(m){
  var y=Number(str(m).slice(0,4)), mo=Number(str(m).slice(5,7));
  return ymd(new Date(y, mo, 0));
}

function mclCalc(m, skipBal){
  var o={ m:m, first:isFirstM(m),
          sales:0, salesN:0, got:0, gotN:0, disc:0, deliv:0, delivN:0,
          yarnBuy:0, yarnInvN:0, yarnExpN:0,
          openYarn:null, endYarn:null, endYarnAuto:0, used:null,
          openGoods:null, endGoods:null, endGoodsAuto:0, endGoodsQty:0,
          labor:0, packC:0, oper:0, admin:0, adminN:0,
          prodCost:null, cogs:null, gross:null, profit:null,
          founding:0, foundingN:0, unclassified:0, runExp:0, runExpN:0, sypExp:0,
          draw:0, drawBy:{}, payout:0,
          openBal:null, endBal:null, prevClosed:false };

  /* ═ ١ · المبيعات والمقبوض ═ */
  (ST.sales||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.delivN++;
    var c=saleCalc(x);
    if(c.dv!=null) o.deliv+=c.dv;
  });
  o.deliv=r2(o.deliv); o.salesN=o.delivN;
  (ST.payments||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    o.gotN++; o.got+=Number(x.amount)||0; o.disc+=Number(x.disc)||0;
  });
  o.got=r2(o.got); o.disc=r2(o.disc);
  /* الأساس المختار: محاسبي (المسلّم) أو نقدي (المقبوض) */
  o.sales = (MBASE==='cash') ? o.got : o.deliv;

  /* ═ ٢ · المصاريف مصنّفة حسب بنود التقرير ═ */
  (ST.yarnInv||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    /* الفواتير القديمة سُجّل معها مصروف «خيوط» — نحسبها من المصروف
       ليس من الفاتورة حتى لا تنعدّ مرتين */
    if(!invNew(x)) return;
    o.yarnInvN++; o.yarnBuy+=Number(x.total)||0;
  });
  (ST.expenses||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    var a=Number(x.amount)||0;
    if(expKind(x)==='تأسيسي'){ o.founding+=a; o.foundingN++; return; }
    if(payoutOf(x)){ o.payout+=a; return; }
    var _dw=drawOf(x);
    if(_dw){ o.draw+=a; o.drawBy[_dw]=r2((o.drawBy[_dw]||0)+a); return; }
    if(expNew(x)) o.unclassified++;
    var g = isYarnExp(x) ? 'yarn' : mrGroup(x.cat);
    if(g==='yarn'){ o.yarnBuy+=a; o.yarnExpN++; }
    else if(g==='labor') o.labor+=a;
    else if(g==='pack')  o.packC+=a;
    else if(g==='util'||g==='maint') o.oper+=a;
    else { o.admin+=a; o.adminN++; }
    o.runExp+=a; o.runExpN++;
  });
  (ST.syp||[]).forEach(function(x){
    if(!inYM(x.date,m)||!x.rate) return;
    if(expKind(x)==='تأسيسي'){ o.founding+=(Number(x.amount)||0)/Number(x.rate); return; }
    var _dw2=drawOf(x), _v2=(Number(x.amount)||0)/Number(x.rate);
    if(payoutOf(x)){ o.payout+=_v2; return; }
    if(_dw2){ o.draw+=_v2; o.drawBy[_dw2]=r2((o.drawBy[_dw2]||0)+_v2); return; }
    var v=_v2;
    o.sypExp+=v;
    var g=str(x.cat)?mrGroup(x.cat):mrGroup(x.desc);
    if(g==='yarn') o.yarnBuy+=v;
    else if(g==='labor') o.labor+=v;
    else if(g==='pack')  o.packC+=v;
    else if(g==='util'||g==='maint') o.oper+=v;
    else o.admin+=v;
  });
  /* أجرة الامبلاج المستحقة عن الدزينات المستلمة بالشهر */
  (ST.packing||[]).forEach(function(x){
    if(!inYM(x.date,m)||!pkOut(x)) return;
    var pr=pkPrice(x); if(pr>0) o.packC+=(Number(x.dozens)||0)*pr;
  });
  ['yarnBuy','labor','packC','oper','admin','founding','runExp','sypExp','draw','payout']
    .forEach(function(k){ o[k]=r2(o[k]); });

  /* ═ ٣ · الجرد: أول الشهر من إقفال الشهر السابق، وآخره يدوي أو مقدّر ═ */
  var cur=mclRec(m), prev=mclRec(ymPrev(m));

  if(o.first){
    /* الشهر التأسيسي: المخزون الافتتاحي الذي كتبه، وإلا صفر */
    o.openYarn  = (cur && cur.yarnOpen!=null && cur.yarnOpen!=='')  ? r2(Number(cur.yarnOpen)) : 0;
    o.openGoods = (cur && cur.goodsOpen!=null && cur.goodsOpen!=='')? r2(Number(cur.goodsOpen)): 0;
  } else {
    if(prev && prev.yarnEnd!=null && prev.yarnEnd!==''){
      o.openYarn=r2(Number(prev.yarnEnd)||0); o.prevClosed=true;
    } else {
      o.openYarn=mclEstYarn(); o.openYarnAuto=1;
    }
    if(prev && prev.goodsEnd!=null && prev.goodsEnd!==''){
      o.openGoods=r2(Number(prev.goodsEnd)||0);
    } else {
      /* بضاعة أول الشهر = بضاعة آخر الشهر الذي قبله، محسوبة بنفس الطريقة */
      var pc=null;
      try{ pc=mclCalc(ymPrev(m),1); }catch(e){}
      o.openGoods = pc ? pc.endGoods : 0;
      o.openGoodsAuto=1;
    }
  }

  if(cur && cur.yarnEnd!=null && cur.yarnEnd!==''){ o.endYarn=r2(Number(cur.yarnEnd)||0); }
  else { o.endYarn=mclEstYarn(); o.endYarnAuto=1; }

  /* ═ ٤ · الكلف ═ */
  o.used     = r2(o.openYarn + o.yarnBuy - o.endYarn);
  o.prodCost = r2(o.used + o.labor + o.packC + o.oper);

  /* البضاعة الجاهزة تتقيّم بالكلفة الفعلية للشهر ليس بكلفة مكتوبة بالإيد:
     كلفة الدزينة = (بضاعة أول الشهر + كلفة الإنتاج) ÷ (دزينات أول الشهر + المنتَج).
     هكذا كلفة المباع تظهر صح وما تتناقض مع مصاريفك الفعلية. */
  var qEnd=goodsAt(ymEnd(m)).qty;
  var qOpen=o.first ? 0 : goodsAt(ymEnd(ymPrev(m))).qty;
  var made=0;
  (ST.production||[]).forEach(function(x){
    if(inYM(x.date,m) && str(x.dir).indexOf('إخراج')<0) made+=Number(x.dozens)||0; });
  made=r2(made);
  o.madeQty=made; o.openGoodsQty=r2(qOpen); o.endGoodsQty=r2(qEnd);
  var avail=r2(qOpen+made);
  o.unitCost = avail>0 ? r4((o.openGoods+o.prodCost)/avail) : 0;

  if(cur && cur.goodsEnd!=null && cur.goodsEnd!==''){ o.endGoods=r2(Number(cur.goodsEnd)||0); }
  else if(avail>0){ o.endGoods=r2(Math.max(qEnd,0)*o.unitCost); o.endGoodsAuto=1; }
  else { o.endGoods=0; o.endGoodsAuto=1; }

  o.cogsInv  = r2(o.openGoods + o.prodCost - o.endGoods);

  /* كلفة البيعات المسجّلة — مجموع (دزينات مسلّمة × كلفة الدزينة) */
  o.saleCost=0; o.noCostN=0; o.estN=0; o.bareV=0;
  (ST.sales||[]).forEach(function(x){
    if(!inYM(x.date,m)) return;
    var c=saleCalc(x);
    if(c.dcU!=null){ o.saleCost+=c.dcU; if(c.est) o.estN++; }
    else if(c.dv!=null){ o.noCostN++; o.bareV+=c.dv; }
  });
  o.saleCost=r2(o.saleCost); o.bareV=r2(o.bareV);
  /* بالأساس النقدي منعدّل الكلفة بنسبة المقبوض من المسلّم */
  if(MBASE==='cash' && o.deliv>0) o.cogsSale=r2(o.saleCost*(o.got/o.deliv));
  else o.cogsSale=o.saleCost;

  o.cogs  = (MCOGS==='inv') ? o.cogsInv : o.cogsSale;
  /* بأساس «الكلفة من مبيعاتك»: البيعة التي ما لها ولا أساس كلفة منشيل قيمتها
     من المبيعات أيضاً — بلا هكذا تظهر ربح كامل وبتكسر الهامش.
     بأساس الجرد ما منشيل شيء، لأنه كلفة الجرد تغطّي كل المباع أصلاً. */
  o.salesU = (MCOGS==='inv') ? o.sales : r2(o.sales - o.bareV);
  o.gross = r2(o.salesU - o.cogs);
  o.margin = o.salesU>0 ? Math.round(o.gross/o.salesU*100) : null;
  /* بأساس كلفة البيعات، مصاريف الإنتاج مطروحة أصلاً جوّا الكلفة —
     فما منطرحها آخر، منطرح الإدارية فقط. */
  o.profit   = r2(o.gross - o.admin - (MBASE==='cash' ? o.disc : 0));
  /* الفرق بين مصاريفك الفعلية وكلفة البيعات — مخزون زايد أو كلف ما انحسبت */
  o.gap = r2(o.prodCost - o.cogsSale);
  /* بالأساس المحاسبي الخصم مطروح أصلاً من قيمة البيعة */

  /* ═ ٥ · رصيد المدة ═ */
  if(!skipBal){
    o.openBal=mclOpenBal(m);
    if(o.openBal!=null) o.endBal=r2(o.openBal+o.profit);
  }

  /* ═ ٦ · التدفّق النقدي — منفصل عن الربح ═ */
  o.cashIn  = o.got;
  o.cashOut = r2(o.runExp + o.sypExp + o.founding + o.draw + o.payout);
  o.cashNet = r2(o.cashIn - o.cashOut);
  return o;
}

/* قيمة الخيط الموجود بالمستودع — تقدير بسيط بلا دوران */
function mclEstYarn(){
  var yarn=0;
  (ST.materials||[]).forEach(function(mm){
    var st=matStock(mm.id);
    yarn += (Number(st.now)||0) * (Number(mm.price)||0);
  });
  return r2(yarn);
}
/* تقدير الجرد آخر شهر معيّن — للعرض بشاشة الإقفال */
function mclEstEnd(m){
  var g=goodsAt(ymEnd(m));
  var c=null;
  try{ c=mclCalc(m,1); }catch(e){}
  return { yarn:mclEstYarn(), goods:(c?c.endGoods:g.val), qty:g.qty,
           unit:(c?c.unitCost:g.avg) };
}

/* رصيد أول الشهر: إذا الشهر نفسه مكتوب فيه رصيد بداية مدة نعتمده،
   وإلا نرجع لورا شهر شهر: رصيد الشهر السابق + ربحه.
   منوقف عند أول شهر مكتوب فيه رصيد — هذا رصيد التأسيس. */
function mclOpenBal(m,depth){
  depth=depth||0;
  if(depth>60) return 0;
  var r=mclRec(m);
  /* رصيد بداية المدة ينكتب بالشهر التأسيسي فقط */
  if(r && r.openBal!=null && str(r.openBal)!=='') return r2(Number(r.openBal)||0);
  if(isFirstM(m)) return 0;
  var pm=ymPrev(m);
  var po=mclOpenBal(pm,depth+1);
  return r2(po + mclProfitOnly(pm));
}
/* ربح شهر بلا سلسلة الأرصدة — حتى لا ندور بحلقة.
   نستعمل نفس المحرك فقط بلا حساب الرصيد. */
function mclProfitOnly(m){
  var r=null;
  try{ r=mclCalc(m,1).profit; }catch(e){ r=null; }   /* بلا حساب الرصيد — لا يوجد دوران */
  return (r==null)?0:r;
}

/* اقتراح لقيمة مخزون الخيط — من المواد الخام المسجّلة بالمستودع */
function mclSuggest(){
  var t=0;
  (ST.materials||[]).forEach(function(mm){
    var c=str(mm.cat).trim();
    var isY=false; yarnCats().forEach(function(y){ if(c===y) isY=true; });
    if(isY || /خيط|خيوط|غزل/.test(str(mm.name))) t+=matStock(mm.id).val;
  });
  return r2(t);
}

function mclOpen(m){
  MCL.m=m;
  var r=mclRec(m);
  MCL.end  = (r && r.yarnEnd!=null && r.yarnEnd!=='')  ? Number(r.yarnEnd)  : null;
  MCL.gEnd = (r && r.goodsEnd!=null && r.goodsEnd!=='')? Number(r.goodsEnd) : null;
  MCL.openBal = (r && r.openBal!=null && r.openBal!=='') ? Number(r.openBal) : null;
  MCL.yOpen = (r && r.yarnOpen!=null && r.yarnOpen!=='') ? Number(r.yarnOpen) : null;
  MCL.gOpen = (r && r.goodsOpen!=null && r.goodsOpen!=='') ? Number(r.goodsOpen) : null;
  MCL.note = r ? str(r.note) : '';
  VIEW='mcl'; render(); window.scrollTo(0,0);
}

function mclLine(lab, val, cls, note){
  return '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="min-width:0"><div style="font-size:13.5px">'+lab+'</div>'
    + (note?('<div style="font-size:11.5px;color:var(--mut);margin-top:2px">'+note+'</div>'):'')
    + '</div>'
    + '<div class="'+(cls||'')+'" style="font-variant-numeric:tabular-nums;direction:ltr;'
    + 'white-space:nowrap;font-weight:700;font-size:14px">'+val+'</div></div>';
}

function scrMcl(){
  var months=mclMonths();
  if(!MCL.m) MCL.m = months.length?months[0]:ymNow();
  var m=MCL.m, o=mclCalc(m), first=o.first;

  var h=backBar();

  /* اختيار الشهر */
  h+='<div class="card pad" style="display:flex;align-items:center;gap:8px">'
   + '<button class="bkb" onclick="mclGo(-1)">‹ السابق</button>'
   + '<select style="flex:1;text-align:center" onchange="mclPick(this.value)">'
   +   months.map(function(k){
         return '<option value="'+esc(k)+'"'+(k===m?' selected':'')+'>'+esc(ymLab(k))
           + (isFirstM(k)?' — التأسيس':'')+'</option>';
       }).join('')
   + '</select>'
   + '<button class="bkb" onclick="mclGo(1)">التالي ›</button>'
   + '</div>';

  /* أساس الحساب */
  h+='<div class="seg sm">'
   + '<button class="'+(MBASE==='acc'?'on':'')+'" onclick="setMBase(\'acc\')">'
   +   'محاسبي — البضاعة المسلّمة</button>'
   + '<button class="'+(MBASE==='cash'?'on':'')+'" onclick="setMBase(\'cash\')">'
   +   'نقدي — المقبوض فعلياً</button>'
   + '</div>'
   + '<div class="seg sm">'
   + '<button class="'+(MCOGS==='sale'?'on':'')+'" onclick="setMCogs(\'sale\')">'
   +   'الكلفة من مبيعاتك</button>'
   + '<button class="'+(MCOGS==='inv'?'on':'')+'" onclick="setMCogs(\'inv\')">'
   +   'الكلفة من الجرد</button>'
   + '</div>';

  /* تنبيه الفرق — أهم سطر بالصفحة عندما الهامش يطلع غريب */
  if(Math.abs(o.gap)>1 || o.noCostN){
    var big=(o.gap>1);
    h+='<button class="card pad" onclick="go(\'mcl\')" style="display:block;width:100%;'
     + 'text-align:right;border:1px solid var(--amb);margin-bottom:12px;cursor:default">'
     + '<div style="font-weight:800;font-size:14px;margin-bottom:5px">'
     +   (big?'مصاريفك أكثر من كلفة ما بعته':'كلفة مبيعاتك أكثر من مصاريفك')+'</div>'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9">'
     +   'مصاريف الإنتاج في هذا الشهر <b>'+usd(o.prodCost)+'</b> · '
     +   'وكلفة ما بعته <b>'+usd(o.cogsSale)+'</b> · الفرق <b>'+usd(Math.abs(o.gap))+'</b>.<br>'
     +   (big
        ? ('غالباً اشتريت خيطاً أو مواد ما تزال في المستودع ولم تُستهلك. '
           + 'إذا اخترت «الكلفة من الجرد» دون أن تجري جرداً، يحسب البرنامج كل ما اشتريته '
           + 'مستهلكاً — فيظهر الهامش أقل من الحقيقة.')
        : 'قد تكون هناك مصاريف لم تُسجَّل بعد، أو أن كلفة الدزينة المسجّلة أعلى من الواقع.')
     +   (o.estN?('<br><b>'+o.estN+' بيعة</b> كلفتها مقدّرة بمتوسط كلفة مبيعاتك.'):'')
     +   (o.noCostN?('<br><b>'+o.noCostN+' بيعة</b> ليس لها أي أساس كلفة — '
          + 'أزلتها من المبيعات ومن الكلفة معاً (قيمتها '+usd(o.bareV)+') '
          + 'بدلاً من احتساب ربحها كاملاً.'):'')
     + '</div></button>';
  }

  if(o.unclassified) h+='<button class="card pad" onclick="go(\'expk\')" style="display:block;'
    + 'width:100%;text-align:right;border:1px solid var(--amb);cursor:pointer;margin-bottom:12px">'
    + '<div style="font-weight:750;font-size:14px">'+o.unclassified+' مصروف في هذا الشهر غير مصنَّف</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.8;margin-top:3px">'
    + 'نحسبها جارية حتى تصنّفها · اضغط هنا</div></button>';

  /* النتيجة */
  h+='<div class="hero"><div class="lab">صافي ربح '+esc(ymLab(m))+'</div>'
   + '<div class="val">$'+money(o.profit)+'</div>'
   + '<div class="sub">'+(MBASE==='cash'?'على أساس المقبوض':'على أساس البضاعة المسلّمة')+'</div>'
   + '<div class="split">'
   + '<div><div class="k">المبيعات</div><div class="v">$'+money(o.salesU)+'</div></div>'
   + '<div><div class="k">كلفة المباع</div><div class="v">$'+money(o.cogs)+'</div></div>'
   + '<div><div class="k">مجمل الربح</div><div class="v">$'+money(o.gross)+'</div></div>'
   + '</div></div>';

  var mg = o.margin;
  var nm = o.salesU>0 ? Math.round(o.profit/o.salesU*100) : null;
  var sm = (o.deliv-o.bareV)>0
           ? Math.round(((o.deliv-o.bareV)-o.saleCost)/(o.deliv-o.bareV)*100) : null;
  h+='<div class="grid">'
   + kpi('هامش مجمل الربح', mg==null?'—':(mg+'٪'), mg!=null&&mg>=20?'pos':'',null,'chart')
   + kpi('هامش الصافي', nm==null?'—':(nm+'٪'), (nm!=null&&nm>=0)?'pos':'neg',null,'chart')
   + kpi('هامش مبيعاتك', sm==null?'—':(sm+'٪'), (sm!=null&&sm>=20)?'pos':'',
       'من كلفة الدزينة التي تكتبها','sal')
   + kpi('بيعات بلا كلفة', o.noCostN, o.noCostN?'neg':'pos',
       o.noCostN?'مُزالة من الحساب':null,'pri')
   + kpi('كلفتها تقديرية', o.estN, o.estN?'amb':'pos',
       o.estN?'بمتوسط كلفة مبيعاتك':null,'pri')
   + '</div>';

  /* ═══ قائمة الدخل ═══ */
  h+= sec('قائمة الدخل','من أين جاء الرقم',null,null,'sheet')
   + '<div class="card pad">'

   + '<div class="mclg">المبيعات</div>'
   + mclLine(MBASE==='cash'?'المقبوض من الزبائن':'قيمة البضاعة المسلّمة',
       '$'+money(o.sales), 'pos',
       MBASE==='cash'?(o.gotN+' دفعة'):(o.delivN+' بيعة'))
   + (MBASE==='cash'&&o.disc?mclLine('خصومات ممنوحة','$'+money(o.disc),'neg'):'')

   + '<div class="mclg">كلفة البضاعة المباعة</div>'
   + (MCOGS==='sale'
      ? (mclLine('كلفة الدزينات المسلّمة', '$'+money(o.cogsSale), 'neg',
            'من كلفة الدزينة التي كتبتها بكل بيعة')
       + mclLine('للمقارنة: من الجرد', '$'+money(o.cogsInv), '',
            'مصاريف الإنتاج معدّلة بالمخزون'))
      : (mclLine('بضاعة جاهزة أول الشهر', '$'+money(o.openGoods), '',
            first?'مخزون التأسيس':(o.openGoodsAuto?'مقدّر من الإنتاج':'من إقفال '+ymLab(ymPrev(m))))
       + mclLine('+ كلفة الإنتاج بالشهر', '$'+money(o.prodCost), 'neg', 'التفصيل تحت')
       + mclLine('− بضاعة جاهزة آخر الشهر', '$'+money(o.endGoods), '',
            o.endGoodsAuto?('مقدّرة · '+qty(o.endGoodsQty)+' دزينة'):'جردتها يدوياً')
       + mclLine('للمقارنة: من مبيعاتك', '$'+money(o.cogsSale), '',
            'كلفة الدزينة التي كتبتها')))
   + '<div class="mcls">'
   + mclLine('<b>= كلفة البضاعة المباعة</b>', '$'+money(o.cogs), 'neg')
   + mclLine('<b>= مجمل الربح</b>', '$'+money(o.gross), o.gross>=0?'pos':'neg')
   + '</div>'

   + '<div class="mclg">المصاريف الإدارية والأخرى</div>'
   + mclLine('مصاريف إدارية وغيرها', '$'+money(o.admin), 'neg', o.adminN+' مصروف')
   + (MCOGS==='sale'
      ? '<div class="fhint" style="margin-top:6px">مصاريف الخيط والأجور والامبلاج '
        + 'مطروحة أصلاً ضمن كلفة الدزينة، فلا نطرحها مرتين.</div>' : '')

   + '<div class="mclt">'
   + mclLine('<b>صافي ربح الشهر</b>', '$'+money(o.profit), o.profit>=0?'pos':'neg')
   + '</div>'
   + (o.founding?('<div class="fhint" style="margin-top:8px">مصاريف تأسيسية في هذا الشهر: $'
       +money(o.founding)+' — لا تدخل بالربح (المادة ٧/٥ بالعقد)</div>'):'')
   + '</div>';

  /* ═══ كلفة الإنتاج ═══ */
  h+= sec('كلفة الإنتاج بالتفصيل',null,null,null,'cost')
   + '<div class="card pad">'
   + '<div class="mclg">الخيط المستهلك</div>'
   + mclLine('مخزون الخيط أول الشهر', '$'+money(o.openYarn), '',
       first?'مخزون التأسيس':(o.openYarnAuto?'مقدّر من المستودع':'من إقفال '+ymLab(ymPrev(m))))
   + mclLine('+ اشتريت بالشهر', '$'+money(o.yarnBuy), 'neg',
       o.yarnInvN+' فاتورة · '+o.yarnExpN+' مصروف خيط')
   + mclLine('− مخزون الخيط آخر الشهر', '$'+money(o.endYarn), '',
       o.endYarnAuto?'مقدّر من المستودع':'جردته يدوياً')
   + mclLine('<b>= خيط مستهلك</b>', '$'+money(o.used), 'neg')
   + '<div class="mclg">وباقي كلف الإنتاج</div>'
   + mclLine('أجور العمّال', '$'+money(o.labor), 'neg')
   + mclLine('أجور الامبلاج', '$'+money(o.packC), 'neg')
   + mclLine('كهرباء ومحروقات وصيانة', '$'+money(o.oper), 'neg')
   + '<div class="mclt">'
   + mclLine('<b>كلفة الإنتاج</b>', '$'+money(o.prodCost), 'neg')
   + '</div></div>';

  /* ═══ رصيد المدة ═══ */
  h+= sec('رصيد المدة',null,null,null,'cash')
   + '<div class="card pad">'
   + mclLine('رصيد أول '+ymLab(m), '$'+money(o.openBal), '',
       first?'رصيد التأسيس — تكتبه تحت':'من رصيد آخر '+ymLab(ymPrev(m)))
   + mclLine((o.profit>=0?'+ ربح الشهر':'− خسارة الشهر'),
       '$'+money(Math.abs(o.profit)), o.profit>=0?'pos':'neg')
   + '<div class="mclt">'
   + mclLine('<b>رصيد آخر '+ymLab(m)+'</b>', '$'+money(o.endBal),
       o.endBal>=0?'pos':'neg', 'يصبح رصيد أول الشهر القادم')
   + '</div></div>';

  /* ═══ التدفّق النقدي ═══ */
  h+= sec('الحركة النقدية','غير الربح — هذا ما دخل وخرج فعلاً',null,null,'wallet')
   + '<div class="card pad">'
   + mclLine('قبضت من الزبائن', '$'+money(o.cashIn), 'pos', o.gotN+' دفعة')
   + mclLine('دفعت (كل المصاريف)', '$'+money(o.cashOut), 'neg',
       o.founding?('منها $'+money(o.founding)+' تأسيسية'):null)
   + '<div class="mclt">'
   + mclLine('<b>صافي النقد</b>', '$'+money(o.cashNet), o.cashNet>=0?'pos':'neg')
   + '</div></div>';

  /* ═══ التقرير ═══ */
  h+= sec('التقرير الشهري','ملحق (٣) بعقد الشراكة',null,null,'pdf')
   + '<div class="card pad"><button class="btn" style="display:flex;align-items:center;'
   + 'justify-content:center;gap:8px" onclick="openMrep(\'' + esc(m) + '\')">'
   + svg('pdf',2.1)+'<span>اعرض تقرير '+esc(ymLab(m))+' واطبعه PDF</span></button>'
   + '<div class="fhint">بنفس بنود النموذج المرفق بالعقد، جاهز للشركاء.</div></div>';

  /* ═══ الجرد والإقفال ═══ */
  var est=mclEstEnd(m);
  h+= sec('جرد آخر الشهر','اكتبه يدوياً لتصبح الأرقام دقيقة',null,null,'save')
   + '<div class="card pad">'
   + '<div class="fhint" style="margin:0 0 12px">البرنامج  يقدّر الجرد تلقائياً من المستودع '
   + 'والإنتاج، فيظهر الربح دائماً. لكن الجرد الفعلي أدق — اكتبه عندما تعدّه.</div>'

   + '<div class="fld"><label>مخزون الخيط آخر '+esc(ymLab(m))+' ($)</label>'
   +   '<input id="mclEnd" type="text" inputmode="decimal" autocomplete="off" value="'
   +   esc(MCL.end==null?'':MCL.end)+'" placeholder="مقدّر: '+money(est.yarn)+'" '
   +   'oninput="prev(this)"><div class="prev"></div>'
   +   (est.yarn>0?('<div class="chps"><button type="button" class="chp" '
       + 'onclick="mclUseSug(\'mclEnd\','+est.yarn+')">اعتمد التقدير: $'+money(est.yarn)
       + '</button></div>'):'')
   +   '</div>'

   + '<div class="fld"><label>بضاعة جاهزة آخر '+esc(ymLab(m))+' ($)</label>'
   +   '<input id="mclGEnd" type="text" inputmode="decimal" autocomplete="off" value="'
   +   esc(MCL.gEnd==null?'':MCL.gEnd)+'" placeholder="مقدّر: '+money(est.goods)+'" '
   +   'oninput="prev(this)"><div class="prev"></div>'
   +   '<div class="chps"><button type="button" class="chp" '
   +     'onclick="mclUseSug(\'mclGEnd\','+est.goods+')">من الإنتاج ناقص المبيعات: $'
   +     money(est.goods)+' ('+qty(est.qty)+' دزينة)</button></div>'
   +   '<div class="fhint">التقدير = كل ما أنتجته ناقص ما بعته، بكلفة الدزينة.</div></div>';

  if(first){
    h+='<div class="mclg">مخزون التأسيس — بالشهر الأول فقط</div>'
     + '<div class="fld"><label>مخزون خيط كان موجوداً قبل أن تبدأ ($)</label>'
     +   '<input id="mclYOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.yOpen==null?'':MCL.yOpen)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div></div>'
     + '<div class="fld"><label>بضاعة جاهزة كانت موجودة قبل أن تبدأ ($)</label>'
     +   '<input id="mclGOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.gOpen==null?'':MCL.gOpen)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div></div>'
     + '<div class="fld"><label>رصيد بداية المدة ($)</label>'
     +   '<input id="mclOpen" type="text" inputmode="decimal" autocomplete="off" value="'
     +   esc(MCL.openBal==null?'':MCL.openBal)+'" placeholder="اتركه فارغاً = صفر" '
     +   'oninput="prev(this)"><div class="prev"></div>'
     +   '<div class="fhint">يُكتب مرة واحدة في شهر التأسيس، والأشهر التي بعده '
     +   'تُبنى عليه تلقائياً.</div></div>';
  }

  h+= '<div class="fld"><label>ملاحظة</label>'
   +   '<input id="mclNote" type="text" value="'+esc(MCL.note)+'"></div>'
   + '<button class="btn" onclick="mclSave()">'
   +   (mclRec(m)?'حدّث الإقفال':'أقفل الشهر')+'</button>'
   + (mclRec(m)?('<button class="btn g" style="width:100%;margin-top:9px" onclick="mclDel()">'
       + 'أزل الإقفال</button>'):'')
   + '</div>';

  /* الشهور المقفولة */
  var CL=(ST.closes||[]).slice().sort(function(a,b){ return str(b.month)>str(a.month)?1:-1; });
  if(CL.length){
    h+= sec('الشهور المقفولة', CL.length+' شهر',null,null,'sheet')
     + '<div class="card">'+CL.map(function(c){
         var cm=str(c.month).trim(), cc=mclCalc(cm);
         return '<button class="r" onclick="mclOpen(\''+esc(cm)+'\')">'
           + '<div class="chip">'+svg('sheet')+'</div>'
           + '<div class="m"><div class="t">'+esc(ymLab(cm))+'</div>'
           + '<div class="s">خيط '+usd(Number(c.yarnEnd)||0)
           +   ' · رصيد آخر الشهر '+usd(cc.endBal)+'</div></div>'
           + '<div class="x"><div class="a '+(cc.profit>=0?'in':'out')+'">'
           + usd(cc.profit)+'</div>'
           + '<div class="s">الربح</div></div></button>';
       }).join('')+'</div>';
  }
  return h;
}

function mclPick(v){ mclOpen(v); }
function mclGo(d){
  var months=mclMonths(), i=months.indexOf(MCL.m);
  /* القائمة من الأحدث للأقدم — «السابق» يعني أقدم */
  var to = i + (d<0 ? 1 : -1);
  if(to<0 || to>=months.length){
    mclOpen(d<0 ? ymPrev(MCL.m) : ymNext(MCL.m));
    return;
  }
  mclOpen(months[to]);
}
function mclUseSug(id,v){ setVal(id, String(v)); }
function setVal(id,v){
  var e=$(id); if(!e) return; e.value=v;
  try{ e.dispatchEvent(new Event('input')); }catch(err){}
}

function mclSave(){
  var end=parseNum(($('mclEnd')||{}).value);
  var g=parseNum(($('mclGEnd')||{}).value);
  var ob=parseNum(($('mclOpen')||{}).value);
  var yo=parseNum(($('mclYOpen')||{}).value);
  var go=parseNum(($('mclGOpen')||{}).value);
  if(end!=null && end<0){ toast('مخزون الخيط لا يصح بالسالب'); return; }
  var rec={ month:MCL.m, yarnEnd:(end==null?'':end), goodsEnd:(g==null?'':g),
            openBal:(ob==null?'':ob),
            yarnOpen:(yo==null?'':yo), goodsOpen:(go==null?'':go),
            note:str(($('mclNote')||{}).value) };
  var old=mclRec(MCL.m);
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false);
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(old){ for(var k in rec) old[k]=rec[k]; }
      else { rec.id=res.id||('m-'+Math.random().toString(36).slice(2,8));
             (ST.closes=ST.closes||[]).push(rec); }
      MCL.end=end; MCL.gEnd=g; MCL.openBal=ob; MCL.yOpen=yo; MCL.gOpen=go;
      render(); toast('أُقفل '+ymLab(MCL.m));
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'mcl', old?'update':'add',
      JSON.stringify(old?Object.assign({id:old.id},rec):rec));
}

function mclDel(){
  var old=mclRec(MCL.m); if(!old) return;
  if(!window.confirm('إزالة إقفال '+ymLab(MCL.m)+'؟\nسيفقد الشهر القادم مخزون أول المدة.')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      ST.closes=(ST.closes||[]).filter(function(x){ return x.id!==old.id; });
      MCL.end=null; MCL.gEnd=null; MCL.openBal=null; MCL.yOpen=null; MCL.gOpen=null; render(); toast('أُزيل الإقفال');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'mcl','delete',JSON.stringify({id:old.id}));
}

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
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      /* نحفظ الإعدادات أيضاً حتى تطلع جاهزة السنة الجاية */
      google.script.run.withSuccessHandler(function(){}).withFailureHandler(function(){})
        .mutate(PIN,'cfg','settings',JSON.stringify({ pairs:{
          'زكاة: النصاب':ZK.metal, 'زكاة: غرامات النصاب':ZK.grams,
          'زكاة: سعر الغرام':ZK.price, 'زكاة: تاريخ السعر':ZK.date,
          'زكاة: السنة':ZK.cal, 'زكاة: نصاب الشركاء':ZK.split } }));
      reload();
      toast('حُفظ حساب الزكاة');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'zak','add',JSON.stringify({
      date:ZK.date, base:c.base, nisab:c.nisab, rate:c.rate, zakat:c.due,
      settings:JSON.stringify(st), note:ZK.note }));
}

/* ═════════════════ المستخدمين والصلاحيات ═════════════════ */
/* إخفاء الأزرار هنا راحة للعين وبس. المنع الحقيقي محسوم بالخادم —
   حتى لو أحد فتح الصفحة وغيّر شيء بإيده، الخادم يرفض. */

var ROLES = [
  ['كامل',   'يعمل كل شيء — يضيف ويعدّل ويحذف ويغيّر الإعدادات'],
  ['إضافة',  'يضيف سجلات جديدة فقط — لا يعدّل ولا يحذف'],
  ['مشاهدة', 'يشاهد فقط — لا يستطيع كتابة أي حرف']
];

function myRole(){ return (ST&&ST.me&&ST.me.role)||'كامل'; }
/* حساب تجربة = تعديلاته لا تنحفظ بالشيت، بتضل بالشاشة حتى لا يطلع */
function isGhost(){ return !!(ST && ST.me && ST.me.keep===0); }
var GHOSTN=0;
function canEdit(){ return myRole()==='كامل'; }
function canAdd(){  var r=myRole(); return r==='كامل'||r==='إضافة'; }

/* الصفحات المسموحة — فارغاً = كل شيء مسموح */
function myPages(){
  var p=str(ST&&ST.me&&ST.me.pages).trim();
  if(!p) return null;
  var m={}, any=0;
  p.split(',').forEach(function(k){ k=k.trim();
    /* الذي يبلّش بـ «-» علامة قفل ليس صفحة مسموحة */
    if(!k || k.charAt(0)==='-') return;
    m[k]=1; any=1; });
  return any ? m : null;
}
/* صاحب الدفتر يستطيع يحجب الإعدادات عن حساب كامل — منعلّمها «-cfg» */
function noCfg(){ return str(ST&&ST.me&&ST.me.pages).indexOf('-cfg')>-1; }
/* قفل الأدوات: النسخ الاحتياطية · تصدير CSV · فتح الجدول · سجل الأخطاء ·
   الحسابات. تبقى «تحديث البيانات» و«خروج» و«الألوان». */
function noTools(){ return str(ST&&ST.me&&ST.me.pages).indexOf('-tools')>-1; }
function canSee(v){
  /* سجل التغييرات للحساب الإداري فقط — مهما كانت الصفحات المسموحة */
  if(v==='aud') return myRole()==='كامل';
  if(v==='cfg' && noCfg()) return false;
  if(noTools() && (v==='bk'||v==='usr')) return false;
  if(v==='look') return true;          /* اللون مسموح لكل حساب */
  if(!pageGated(v)) return true;       /* صفحة ما لها قفل — مفتوحة للكل */
  var m=myPages();
  if(!m) return true;
  if(v==='home'||v==='more') return true;   /* ما منقفل الرئيسية والمزيد أبداً */
  return !!m[v];
}

/* كل الصفحات التي تنعطى صلاحية — للاختيار بشاشة المستخدم */
var PAGEB = [
  ['home','الرئيسية'], ['exp','المصاريف'], ['sal','المبيعات'], ['cust','الزبائن'],
  ['cost','الكلفة'], ['sum','الملخص'], ['obl','التزامات وأقساط'],
  ['notes','الملاحظات والمهام'], ['merch','الزبائن والموردين'], ['wh','المستودع والإنتاج'],
  ['pack','الامبلاج'], ['ptr','الشركاء ورأس المال'], ['fx','تصريف العملة'],
  ['mcl','ربح الشهر'],
  ['zak','الزكاة'], ['ai','المساعد الذكي'], ['prof','بروفايل المعمل'],
  ['bk','النسخ الاحتياطية'], ['cfg','الإعدادات']
];
/* الصفحات التي ما لها زر بشاشة الصلاحيات — مسموحة للكل دايماً،
   حتى لا تنقفل عن طريق الخطأ عندما نضيف صفحة جديدة وننسى نضيفها فوق. */
function pageGated(v){
  for(var i=0;i<PAGEB.length;i++) if(PAGEB[i][0]===v) return true;
  return false;
}

var USRF = null;    /* الحساب الذي  نعدّله */

function usrNew(){
  USRF = { id:'', name:'', pin:'', role:'إضافة', pages:{}, noCfg:0, noTools:0,
           active:1, keep:1, note:'', isNew:1 };
  render();
}
function usrEdit(id){
  var L=ST.users||[], u=null;
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) u=L[i];
  if(!u) return;
  var pg={}, ncf=0;
  var ntl=0;
  str(u.pages).split(',').forEach(function(k){ k=k.trim();
    if(k==='-cfg'){ ncf=1; return; }
    if(k==='-tools'){ ntl=1; return; }
    if(k) pg[k]=1; });
  USRF = { id:u.id, name:str(u.name), pin:'', role:str(u.role)||'كامل',
           pages:pg, noCfg:ncf, noTools:ntl,
           active:u.active?1:0, keep:(u.keep===0?0:1),
           note:'', isNew:0, hasPin:u.hasPin, curPin:str(u.pin||'') };
  render();
}
var USRSHOW=0;


function usrCancel(){ USRF=null; USRSHOW=0; render(); }
function usrF(k,v){ USRF[k]=v; render(); }
function usrPg(k){ USRF.pages[k]=USRF.pages[k]?0:1; render(); }
function usrAllPg(v){
  PAGEB.forEach(function(p){ USRF.pages[p[0]]=v?1:0; });
  render();
}

function scrUsr(){
  if(!canEdit()) return backBar()
    + '<div class="card pad"><div class="empty">هذه الصفحة لصاحب الصلاحية الكاملة فقط</div></div>';

  var h=backBar();

  /* القفل شرط */
  if(!ST.lock){
    return h + '<div class="card pad" style="border:1px solid var(--amb)">'
      + '<div style="font-weight:800;font-size:15px;margin-bottom:8px">يجب تفعيل القفل أولاً</div>'
      + '<div style="font-size:13.5px;color:var(--mut);line-height:2;margin-bottom:14px">'
      +   'الحسابات لا تعمل والقفل متوقف — لأن الدفتر حينها يفتح لأي شخص لديه '
      +   'الرابط دون أن يسأل عن رمز، فلا معنى للصلاحيات.<br><br>'
      +   'فعّل القفل من الإعدادات، وضع رمزاً للمدير، ثم ارجع إلى هنا وأنشئ الحسابات.'
      + '</div>'
      + '<button class="btn" onclick="go(\'cfg\')">اذهب إلى الإعدادات</button></div>';
  }

  if(USRF) return h + usrForm();

  var L=ST.users||[];
  h+='<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.95;color:var(--mut)">'
   +   '<b style="color:var(--ink)">كامل</b> — يعمل كل شيء ويدير الحسابات.<br>'
   +   '<b style="color:var(--ink)">إضافة</b> — يسجّل حركات جديدة فقط، لا يعدّل ولا يحذف.<br>'
   +   '<b style="color:var(--ink)">مشاهدة</b> — يشاهد فقط.<br><br>'
   +   'ويمكنك أن تحدّد لكل حساب الصفحات التي يراها.'
   + '</div></div>'
   + '<div class="card pad"><button class="btn" onclick="usrNew()">أضف حساب</button></div>';

  h+= sec('الحسابات', L.length+' حساب',null,null,'cust');
  h+= L.length
    ? ('<div class="card">'+L.map(function(u){
        var pg=str(u.pages).trim();
        return '<div class="r">'
          + '<div class="chip">'+svg('cust')+'</div>'
          + '<div class="m"><div class="t">'+esc(u.name)
          +   (u.active?'':' <span style="color:var(--mut);font-weight:400">(موقوف)</span>')
          +   '</div>'
          + '<div class="s">'+esc(u.role)+(u.keep===0?' · وضع تجربة':'')+' · '
          +   (pg? (pg.split(',').length+' صفحة') : 'كل الصفحات')
          +   '</div></div>'
          + '<div class="x"><button class="bkb on" onclick="usrEdit(\''+esc(u.id)+'\')">'
          +   'عدّل</button></div></div>'; }).join('')+'</div>')
    : '<div class="empty">لا يوجد حسابات أخرى</div>';

  return h;
}

function usrForm(){
  var u=USRF;
  var allPg = !Object.keys(u.pages).filter(function(k){ return u.pages[k]; }).length;
  return '<div class="card pad">'
   + '<h3 style="margin:0 0 14px;font-size:17px">'+(u.isNew?'حساب جديد':'تعديل الحساب')+'</h3>'
   + '<div class="fld"><label>الاسم *</label>'
   +   '<input type="text" value="'+esc(u.name)+'" oninput="USRF.name=this.value" '
   +   'placeholder="مثلاً: المحاسب، أبو خالد"></div>'
   + '<div class="fld"><label>البريد الإلكتروني *</label>'
   +   '<input type="email" dir="ltr" autocomplete="off" value="'+esc(u.pin||u.curPin)+'" oninput="USRF.pin=this.value"></div>'
   + '<div class="fld"><label>الصلاحية</label>'
   +   ROLES.map(function(r){
         return '<button type="button" class="pk'+(u.role===r[0]?' on':'')+'" '
           + 'style="display:block;width:100%;text-align:right;margin-bottom:7px" '
           + 'onclick="usrF(\'role\',\''+r[0]+'\')">'
           + '<span style="font-weight:750">'+esc(r[0])+'</span>'
           + '<span style="display:block;font-size:11.5px;color:var(--mut);margin-top:2px">'
           + esc(r[1])+'</span></button>'; }).join('')
   + '</div>'

   + '<div class="fld"><label>الصفحات التي يراها</label>'
   +   '<div style="display:flex;gap:8px;margin-bottom:9px">'
   +   '<button type="button" class="bkb'+(allPg?' on':'')+'" onclick="usrAllPg(0)">كل الصفحات</button>'
   +   '<button type="button" class="bkb" onclick="usrAllPg(1)">حدّد الكل</button>'
   +   '</div>'
   +   '<div class="picks two">'+PAGEB.map(function(p){
         var on=allPg||u.pages[p[0]];
         return '<button type="button" class="pk'+(on?' on':'')+'" '
           + 'onclick="usrPg(\''+p[0]+'\')"><span>'+esc(p[1])+'</span></button>';
       }).join('')+'</div>'
   +   '<div class="fhint">لم تحدّد شيئاً = يرى كل الصفحات. الرئيسية والمزيد '
   +   'تبقيان ظاهرتين دائماً.</div></div>'

   + '<div class="fld"><label>الإعدادات</label>'
   +   '<div class="seg" style="margin:0">'
   +   '<button class="'+(u.noCfg?'':'on')+'" onclick="usrF(\'noCfg\',0)">'
   +     'يفتحها</button>'
   +   '<button class="'+(u.noCfg?'on':'')+'" onclick="usrF(\'noCfg\',1)">'
   +     'محجوبة عنه</button>'
   +   '</div>'
   +   '<div class="fhint">حتى الحساب الكامل يمكنك أن تحجب عنه صفحة الإعدادات، '
   +   'كي لا يعبث بسعر الدولار والنسب. ويبقى قادراً على تغيير لونه الخاص من '
   +   '«الألوان والتصميم» — واللون خاص به ولا يؤثر في باقي الحسابات.</div></div>'

   + '<div class="fld"><label>الأدوات</label>'
   +   '<div class="seg" style="margin:0">'
   +   '<button class="'+(u.noTools?'':'on')+'" onclick="usrF(\'noTools\',0)">'
   +     'يوصلها</button>'
   +   '<button class="'+(u.noTools?'on':'')+'" onclick="usrF(\'noTools\',1)">'
   +     'مقفولة عنه</button>'
   +   '</div>'
   +   '<div class="fhint">تقفل عنه: النسخ الاحتياطية · تصدير CSV · '
   +   'سجل الأخطاء · الحسابات والصلاحيات. أي لا يستطيع الوصول إلى البيانات الخام '
   +   'ولا سحب نسخة منها. ويبقى لديه «تحديث البيانات» و«الألوان» و«خروج».</div></div>'

   + '<div class="fld"><label>تعديلاته تُحفظ في الدفتر</label>'
   +   '<div class="seg" style="margin:0">'
   +   '<button class="'+(u.keep?'on':'')+'" onclick="usrF(\'keep\',1)">نعم — تُحفظ</button>'
   +   '<button class="'+(u.keep?'':'on')+'" onclick="usrF(\'keep\',0)">لا — وضع تجربة</button>'
   +   '</div>'
   +   '<div class="fhint">وضع التجربة: يعمل في البرنامج بشكل عادي لكن لا يُحفظ أي حرف في الدفتر، '
   +   'وتُفقد كل تعديلاته عند خروجه. مناسب للتدريب أو لشخص تريد أن تريه البرنامج '
   +   'دون أن تخاف على بياناتك.</div></div>'

   + '<div class="fld"><label>الحساب فعّال</label>'
   +   '<div class="seg" style="margin:0">'
   +   '<button class="'+(u.active?'on':'')+'" onclick="usrF(\'active\',1)">إيه</button>'
   +   '<button class="'+(u.active?'':'on')+'" onclick="usrF(\'active\',0)">لا — موقوف</button>'
   +   '</div></div>'

   + '<div class="mact"><button class="btn g" onclick="usrCancel()">إلغاء</button>'
   + '<button class="btn" onclick="usrSave()">حفظ</button></div>'
   + (u.isNew?'':('<button class="btn g" style="width:100%;margin-top:9px" '
       + 'onclick="usrDel()">احذف الحساب</button>'))
   + '</div>';
}

function usrSave(){
  var u=USRF;
  var name=str(u.name).trim();
  if(!name){ toast('اكتب اسم الحساب'); return; }
  var pin=str(u.pin).trim();
  if(!pin) pin=str(u.curPin).trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pin)){ toast('اكتب بريداً إلكترونياً صحيحاً'); return; }
  var pages=PAGEB.filter(function(p){ return u.pages[p[0]]; }).map(function(p){ return p[0]; });
  if(u.noCfg)   pages.push('-cfg');
  if(u.noTools) pages.push('-tools');
  var rec={ name:name, role:u.role, pages:pages.join(','),
            active:u.active?'إيه':'لأ', note:'',
            keep:u.keep?'إيه':'لأ' };
  if(pin) rec.pin=pin;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); USRF=null; reload(); toast('حُفظ الحساب'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'usr', u.isNew?'add':'update',
      JSON.stringify(u.isNew?rec:Object.assign({id:u.id},rec)));
}

function usrDel(){
  var u=USRF;
  if(!window.confirm('تحذف حساب «'+u.name+'»؟\nلن يستطيع الدخول بعدها.')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); USRF=null; reload(); toast('حُذف الحساب'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'usr','delete',JSON.stringify({id:u.id}));
}

/* ═════════════════ صفحة تفاصيل البيعة ═════════════════ */
/* منتذكّر من أين إجا حتى زر الرجوع يرجّعه لنفس المكان */
var DET={ sal:null, pay:null, from:'sal' };

/* يوديك على السجل نفسه — البيعة والدفعة لهم صفحة، والباقي يفتح قائمته */
function goRec(key,id){
  if(!id) return;
  if(key==='sal') return openSal1(id);
  if(key==='pay') return openPay1(id);
  if(key==='yinv') return openYinv1(id);
  if(key==='merch') return openMerch(id);
  if(key==='mat')  return openMat(id);
  if(key==='cst')  return loadCost(id);
  rowMenu(key,id);
}

function openSal1(id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  navPush(); DET.sal=id; DET.from=(VIEW==='sal1'||VIEW==='pay1')?DET.from:VIEW;
  VIEW='sal1'; render(); window.scrollTo(0,0);
}
function openPay1(id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  navPush(); DET.pay=id; DET.from=(VIEW==='sal1'||VIEW==='pay1')?DET.from:VIEW;
  VIEW='pay1'; render(); window.scrollTo(0,0);
}
function detBack(){
  var v=DET.from||'sal';
  VIEW=v; render(); window.scrollTo(0,0);
}
function detBackLab(){
  var T={ sal:'كل المبيعات', cust:'الزبائن', cust1:'صفحة الزبون', merch1:'صفحة المورّد',
          home:'الرئيسية', sum:'الملخص' };
  return '‹ '+(T[DET.from]||'رجوع');
}

/* شريط الأزرار براس الصفحة */
function detBar(btns){
  return '<div class="cta" style="margin-bottom:12px;flex-wrap:wrap">'
    + btns.filter(Boolean).join('') + '</div>';
}
function detBtn(ic,lab,fn,cls){
  return '<button class="btn'+(cls?' '+cls:' g')+'" onclick="'+fn+'">'
    + svg(ic)+esc(lab)+'</button>';
}
function detRow(lab,val,cls){
  return '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;'
    + 'border-bottom:1px solid var(--line)">'
    + '<div style="font-size:13.5px;color:var(--mut)">'+esc(lab)+'</div>'
    + '<div class="'+(cls||'')+'" style="font-size:14px;font-weight:700;direction:ltr;'
    + 'white-space:nowrap;font-variant-numeric:tabular-nums">'+val+'</div></div>';
}

/* ═══ دفعة تسليم من بيعة متفق عليها (v01.38) ═══
   البيعة تنسلّم على دفعات. كل دفعة تزيد «دزينات مسلّمة»،
   وبالتالي يُعدَّل «باقي للتسليم» وقيمة المسلّم وذمّة الزبون. */
function salDlv(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var s=findRec('sal',id); if(!s) return;
  var doz=Number(s.dozens)||0, dl=delivOf(s), rem=r2(doz-dl);
  if(!(rem>0.004)){ toast('البيعة مسلّمة كاملة'); return; }
  $('modal').innerHTML='<h3>دفعة تسليم — '+esc(str(s.customer))+'</h3>'
    + '<div class="fhint" style="margin-bottom:8px">متفق عليها '+qty(doz)+' · مسلّم '+qty(dl)
    + ' · باقي <b>'+qty(rem)+'</b> دزينة</div>'
    + '<div class="fld"><label>كم دزينة سلّمت هذه المرة؟</label>'
    + '<input id="dlvQ" type="number" inputmode="decimal" value="'+rem+'"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="salDlvDo(\''+esc(id)+'\')">سجّل التسليم</button></div>';
  $('mask').style.display='flex';
}
function salDlvDo(id){
  var s=findRec('sal',id); if(!s){ closeM(); return; }
  var q=Number(str($('dlvQ')&&$('dlvQ').value).replace(/,/g,''))||0;
  var doz=Number(s.dozens)||0, dl=delivOf(s), rem=r2(doz-dl);
  if(!(q>0)){ toast('اكتب عدد الدزينات'); return; }
  if(q>rem+0.004){ toast('أكثر من الباقي ('+qty(rem)+')'); return; }
  closeM();
  var up=JSON.parse(JSON.stringify(s));
  up.deliv=r2(dl+q);
  undoPush({act:'update',key:'sal',id:up.id, rec:JSON.parse(JSON.stringify(s)),
            lab:'تسليم '+qty(q)+' دزينة — '+str(s.customer)});
  localUpd('sal',up); enqueue('sal','update',up);
  render();
  toast('سُجّل تسليم '+qty(q)+' دزينة ✓'+(r2(rem-q)>0.004?(' · باقي '+qty(r2(rem-q))):' · انتهت'));
}
function scrSal1(){
  var s=findRec('sal',DET.sal);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="detBack()">'+esc(detBackLab())+'</button>';
  if(!s) return back+'<div class="card"><div class="empty">لم أجد هذه البيعة — قد حُذفت</div></div>';
  var c=saleCalc(s), can=canEdit();

  var h=back
   + detBar([
       detBtn('pdf','إصدار فاتورة',"openInv('"+esc(s.id)+"')",''),
       can?detBtn('edit','تعديل',"openM('sal','"+esc(s.id)+"')"):'',
       can?detBtn('del','حذف',"del('sal','"+esc(s.id)+"')",'g'):''
     ])
   + '<div class="hero"><div class="lab">'+esc(str(s.customer)||'زبون')+'</div>'
   + '<div class="val">'+(c.dv==null?'—':('$'+money(c.dv)))+'</div>'
   + '<div class="sub">بيعة رقم '+esc(s.id)+' · '+esc(dmy(s.date))+'</div>'
   + '<div class="split">'
   + '<div><div class="k">المقبوض</div><div class="v">$'+money(c.got)+'</div></div>'
   + '<div><div class="k">الباقي</div><div class="v">'
   +   (c.lft==null?'—':('$'+money(c.lft)))+'</div></div>'
   + '</div></div>';

  var _LN=saleLines(s);
  if(_LN.length>1){
    h+= sec('الأنواع', _LN.length+' نوع', null, null, 'box')
      + '<div class="card"><div class="rows">'
      + _LN.map(function(l){
          var d=Number(l.doz)||0;
          var pr=(l.price==null?null:Number(l.price));
          var cs=(l.cost==null?null:Number(l.cost));
          return '<div class="r"><div class="chip">'+svg('box')+'</div>'
           + '<div class="m"><div class="t">'+esc(str(l.item))+'</div>'
           + '<div class="s">'+qty(d)+' دزينة'
           +   ((str(l.clr)||YCN[ycOfText(l.item)])?(' · '+(str(l.clr)||YCN[ycOfText(l.item)])):'')
           +   (Number(l.wg)?(' · '+qty(l.wg)+' غ'):'')
           +   (pr==null?'':(' · سعر '+usd4(pr)))
           +   (cs==null?'':(' · كلفة '+usd4(cs)))+'</div></div>'
           + '<div class="x"><div class="t n">'+(pr==null?'—':usd(r2(d*pr)))+'</div>'
           + '<div class="s n">'+(cs==null?'—':('ربح '+usd(r2(d*(pr||0)-d*cs))))+'</div></div></div>';
        }).join('')
      + '</div></div>';
  }
  h+= sec('البضاعة',null,null,null,'box')
   + '<div class="card pad">'
   + detRow('البيان / النوع', esc(str(s.item)||'—'))
   + detRow('دزينات متفق عليها', qty(c.doz))
   + detRow('دزينات مسلّمة', qty(c.dl))
   + detRow('باقي للتسليم', qty(c.rem), c.rem>0?'amb':'')
   + (s.wt!=null&&s.wt!==''
      ? detRow('وزن الدزينة', qty(s.wt)+' غ')
      : '')
   + ((can && c.rem>0.004)
      ? ('<button class="btn" style="width:100%;margin-top:10px" '
         + 'onclick="salDlv(\''+esc(s.id)+'\')">'+svg('truck')+' إضافة دفعة تسليم</button>')
      : '')
   + '</div>';

  h+= sec('المال',null,null,null,'wallet')
   + '<div class="card pad">'
   + detRow('سعر بيع الدزينة', s.price==null?'—':usdP(s.price))
   + detRow('كلفة الدزينة', numOf(s.cost)==null
        ? (c.est?('~'+usdP(c.dcU/(c.dl||1))+' تقديري'):'— غير مسجّلة')
        : usdP(numOf(s.cost)), numOf(s.cost)==null?'amb':'')
   + detRow('إجمالي المتفق عليه', c.agr==null?'—':usd(c.agr))
   + detRow('قيمة المسلّم', c.dv==null?'—':usd(c.dv))
   + detRow('كلفة المسلّم', c.dc!=null?usd(c.dc)
        :(c.est?('~'+usd(c.dcU)+' تقديري'):'—'), c.dc==null?'amb':'')
   + detRow(c.est?'الربح (تقديري)':'الربح',
        c.prfU==null?'—':usd(c.prfU),
        c.prfU==null?'':(c.prfU>=0?'pos':'neg'))
   + detRow('المقبوض', usd(c.got), 'pos')
   + detRow('الباقي', c.lft==null?'—':usd(c.lft), (c.lft>0)?'neg':'')
   + '</div>';

  /* الدفعات التي وصلت لهالبيعة — مربوطة أو موزّعة */
  var A=allocMap(), rows=[];
  (ST.payments||[]).forEach(function(p){
    if(!isOnAcct(p) && String(p.saleId)===String(s.id))
      rows.push({ p:p, v:Number(p.amount)||0, how:'مرتبطة بهذه البيعة' });
  });
  var got=Number(A[String(s.id)]||0);
  if(got>0.004){
    var cust=str(s.customer).trim(), pool=0;
    (ST.payments||[]).forEach(function(p){
      if(isOnAcct(p) && str(p.customer).trim()===cust) pool+=(Number(p.amount)||0); });
    (ST.payments||[]).forEach(function(p){
      if(!isOnAcct(p) || str(p.customer).trim()!==cust) return;
      var share=pool>0?((Number(p.amount)||0)/pool):0;
      var v=r2(got*share);
      if(v>0.004) rows.push({ p:p, v:v, how:'على الحساب — حصّتها من هذه الدفعة' });
    });
  }
  h+= sec('دفعاتها', rows.length+' دفعة',null,null,'cash');
  h+= rows.length
    ? ('<div class="card"><div class="rows">'+rows.map(function(x){
        return '<button class="r" type="button" data-open="pay1:'+esc(x.p.id)+'">'
          + '<div class="chip">'+svg('cash')+'</div>'
          + '<div class="m"><div class="t">'+esc(dmy(x.p.date))+'</div>'
          + '<div class="s">'+esc(x.how)+'</div></div>'
          + '<div class="a in">+'+usd(x.v)+'</div></button>'; }).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد دفعات على هذه البيعة</div></div>';

  if(str(s.note).trim())
    h+= sec('ملاحظات')+'<div class="card pad" style="font-size:13.5px;line-height:1.9">'
      + esc(str(s.note))+'</div>';
  return h;
}

/* ═════════════════ صفحة تفاصيل الدفعة ═════════════════ */

/* ══════════════════════════════════════════════════
   استيراد فواتير المبيعات من برنامج الطلبيات
   ══════════════════════════════════════════════════ */
var ORD_ROWS=[];

function openOrdImport(){
  if(!ST.ordSsId){ toast('أضف معرّف جدول الطلبيات في الإعدادات أولاً'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false);
      var r=JSON.parse(j);
      ORD_ROWS=r.rows||[];
      renderOrdImportModal();
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .ordPending(PIN);
}

function renderOrdImportModal(){
  var rows=ORD_ROWS;
  if(!rows.length){
    $('modal').innerHTML='<h3>استيراد من الطلبيات</h3>'
      + '<div class="card"><div class="empty">لا توجد طلبيات جاهزة للاستيراد —<br>'
      + 'يجب أن تكون الطلبيات بحالة «مصدّرة» في البرنامج الآخر</div></div>'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
    $('mask').style.display='flex';
    return;
  }
  var items=rows.map(function(o,ix){
    var miss=0;
    var lns=o.lines.map(function(l){
      var c=(l.cost==null||!(Number(l.cost)>0))?null:Number(l.cost); if(c==null) miss++;
      return esc(l.item)+' '+esc(l.size)+(l.color?' / '+esc(l.color):'')+' \u00d7 '+qty(l.qty)+' دز'
        +(c==null?' · <b style="color:var(--amb)">كلفة تقديرية</b>':(' · كلفة '+usd4(c)));
    }).join('<br>');
    var disc=o.rejects>0?('<span style="color:var(--red)"> \u2212 '+usd(o.rejects)+' نخب</span>'):'';
    return '<div class="card" style="margin-bottom:10px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
      + '<div><b>'+esc(o.cust)+'</b> <span class="tag">#'+esc(o.no)+'</span></div>'
      + '<div style="font-size:12px;color:var(--mut)">'+esc(o.date)+'</div></div>'
      + '<div style="font-size:13px;color:var(--mut);margin-bottom:8px">'+lns+'</div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center">'
      + '<div><b>'+usd(o.total)+'</b>'+disc+' \u2192 صافي <b>'+usd(o.net)+'</b></div>'
      + '<button class="btn" style="padding:6px 14px;font-size:13px" '
      + 'onclick="doOrdImport('+ix+')">تثبيت بيعة</button>'
      + '</div></div>';
  }).join('');
  $('modal').innerHTML='<h3>استيراد من الطلبيات — '+rows.length+' طلبية</h3>'
    + '<div style="font-size:13px;color:var(--mut);margin-bottom:12px">'
    + 'كل طلبية تتحوّل إلى بيعة جديدة وتُثبَّت في البرنامج الآخر.</div>'
    + items
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}

function doOrdImport(ix){
  var ord=ORD_ROWS[ix];
  if(!ord){ toast('لم أجد الطلبية'); return; }
  if(!window.confirm('تثبيت طلبية «'+ord.cust+'» رقم #'+ord.no+'؟\n\nصافي: '+usd(ord.net)+'\n\nستُنشأ بيعة جديدة وتُثبَّت الطلبية.')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      busy(false);
      var r=JSON.parse(j);
      ORD_ROWS.splice(ix,1);
      toast('أُنشئت بيعة رقم '+r.id+' \u2713');
      closeM();
      google.script.run
        .withSuccessHandler(function(j2){ ST=JSON.parse(j2); render(); })
        .withFailureHandler(function(){})
        .getState(PIN);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .importOrd(PIN, JSON.stringify(ord));
}

function saveOrdSs(){
  var v=str(($('cfgOrdSs')||{}).value).trim();
  if(!v){ toast('اكتب معرّف الجدول'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      ST.ordSsId=v;
      render();
      toast('حُفظ المعرّف \u2713');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'معرّف شيت الطلبيات',value:v}));
}

function scrPay1(){
  var p=findRec('pay',DET.pay);
  var back='<button class="btn g" style="flex:0;padding:8px 14px;margin-bottom:12px;'
    + 'font-size:13.5px" onclick="detBack()">'+esc(detBackLab())+'</button>';
  if(!p) return back+'<div class="card"><div class="empty">لم أجد هذه الدفعة — قد حُذفت</div></div>';
  var can=canEdit(), cust=str(p.customer).trim();
  var sl=(!isOnAcct(p)) ? findRec('sal',p.saleId) : null;

  var me=null;
  ledger(null).forEach(function(r){ if(r.name===cust) me=r; });

  var h=back
   + detBar([
       detBtn('pdf','إصدار وصل',"openRcpt('pay','"+esc(p.id)+"')",''),
       can?detBtn('edit','تعديل',"openM('pay','"+esc(p.id)+"')"):'',
       can?detBtn('del','حذف',"del('pay','"+esc(p.id)+"')",'g'):''
     ])
   + '<div class="hero"><div class="lab">'+esc(cust||'زبون')+'</div>'
   + '<div class="val">$'+money(p.amount)+'</div>'
   + '<div class="sub">'+esc(dmy(p.date))
   +   (str(p.method).trim()?(' · '+esc(str(p.method))):'')+'</div>'
   + (me?('<div class="split">'
       + '<div><div class="k">الباقي عليه</div><div class="v">$'+money(me.left)+'</div></div>'
       + '<div><div class="k">قيمة المسلّم له</div><div class="v">$'+money(me.dlvV)+'</div></div>'
       + '</div>'):'')
   + '</div>';

  h+= sec('التفاصيل',null,null,null,'sheet')
   + '<div class="card pad">'
   + detRow('الزبون', esc(cust||'—'))
   + detRow('التاريخ', esc(dmy(p.date)))
   + detRow('المبلغ', usd(p.amount), 'pos')
   + (paySyp(p)?detRow('المقبوض بالليرة', esc(qty(p.samt)+' ل.س · سعر التعادل '+qty(p.rate))):'')
   + detRow('طريقة القبض', esc(str(p.method)||'—'))
   + detRow('نوعها', sl ? ('مربوطة ببيعة #'+esc(sl.id)) : 'على الحساب')
   + '</div>';

  if(sl){
    var cc=saleCalc(sl);
    h+= sec('البيعة المربوطة',null,null,null,'sal')
     + '<div class="card"><div class="rows">'
     + '<button class="r" type="button" data-open="sal1:'+esc(sl.id)+'">'
     +   '<div class="chip">'+svg(saleIcon(sl.item))+'</div>'
     +   '<div class="m"><div class="t">'+esc(saleLabel(sl))+'</div>'
     +   '<div class="s"><span class="tag">#'+esc(sl.id)+'</span>'
     +     qtyi(cc.dl)+' من '+qtyi(cc.doz)+' دزينة</div></div>'
     +   '<div class="x"><div class="a">'+(cc.dv==null?'—':usd(cc.dv))+'</div>'
     +   '<div class="s">'+(cc.lft==null?'—':(cc.lft>0?'باقي '+usdi(cc.lft):'مسدّدة'))
     +   '</div></div></button></div></div>';
  } else {
    var sp=acctSplit(p);
    h+= sec('وُزّعت هكذا', sp.lines.length+' بيعة',null,null,'chart')
     + '<div class="card pad" style="padding-bottom:6px">'
     + '<div style="font-size:12.5px;color:var(--mut);line-height:1.85">'
     +   'الدفعة محفوظة سطراً واحداً. ويكون التوزيع بالتناسب على البيعات التي عليها باقٍ، '
     +   'ويُعاد الحساب تلقائياً كلما تغيّر شيء.</div></div>';
    h+= sp.lines.length
      ? ('<div class="card"><div class="rows">'+sp.lines.map(function(x){
          return '<button class="r" type="button" data-open="sal1:'+esc(x.id)+'">'
            + '<div class="chip">'+svg('sal')+'</div>'
            + '<div class="m"><div class="t">'+esc(x.lab)+'</div>'
            + '<div class="s"><span class="tag">#'+esc(x.id)+'</span>حصّتها من هذه الدفعة</div></div>'
            + '<div class="a in">+'+usd(x.v)+'</div></button>'; }).join('')+'</div></div>')
      : '<div class="card"><div class="empty">لا توجد بيعات عليها باقٍ — رصيد زائد للزبون</div></div>';
    if(sp.extra>0.004)
      h+='<div class="fhint" style="padding:0 4px">'+usd(sp.extra)
        + ' منها زائدة عن كامل الباقي — تبقى رصيداً له.</div>';
  }

  if(str(p.note).trim())
    h+= sec('ملاحظات')+'<div class="card pad" style="font-size:13.5px;line-height:1.9">'
      + esc(str(p.note))+'</div>';
  return h;
}

/* ═════════════════ تفصيل أرقام الملخص ═════════════════ */
/* كل رقم بالملخص ينضغط، وبتطلع النافذة فيها كل عملية دخلت بالمجموع
   تاريخها ومبلغها — ومنها تفوت على السجل نفسه. */

function sumDrill(k){
  var R=periodRange(PERIOD), b=balances();
  var T={}, rows=[], note='', tot=null, unit='usd';

  function add(d,t,s,v,open){ rows.push({ d:d, t:t, s:s, v:v, open:open||'' }); }

  if(k==='cap'){
    T.t='الوارد لرأس المال';
    (ST.capital||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.from)||'دفعة',
          (str(x.partner).trim()?str(x.partner)+' · ':'')+(str(x.method)||''),
          Number(x.amount)||0); });
  }
  else if(k==='pay'){
    T.t='المقبوض من الزبائن';
    (ST.payments||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var sl=(!isOnAcct(x))?findRec('sal',x.saleId):null;
      add(x.date, str(x.customer)||'زبون',
          sl?('بيعة #'+sl.id):'على الحساب', Number(x.amount)||0, 'pay1:'+x.id); });
  }
  else if(k==='income'){
    T.t='إجمالي الوارد'; note='رأس المال + المقبوض من الزبائن';
    (ST.capital||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.from)||'دفعة', 'رأس المال', Number(x.amount)||0); });
    (ST.payments||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.customer)||'زبون', 'دفعة زبون', Number(x.amount)||0, 'pay1:'+x.id); });
  }
  else if(k==='exp'){
    T.t='المصاريف بالدولار';
    (ST.expenses||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف',
          (str(x.cat)||'بدون تصنيف')+(expKind(x)==='تأسيسي'?' · تأسيسي':''),
          Number(x.amount)||0); });
  }
  else if(k==='syp'){
    T.t='مصاريف الليرة'; note='المعادل بالدولار حسب سعر الصرف يوم المصروف'; unit='usd';
    (ST.syp||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var v=x.rate?((Number(x.amount)||0)/Number(x.rate)):0;
      add(x.date, str(x.desc)||'مصروف',
          qty(x.amount)+' ل.س · صرف '+qty(x.rate), v); });
  }
  else if(k==='allExp'){
    T.t='إجمالي المصاريف'; note='بالدولار + معادل مصاريف الليرة';
    (ST.expenses||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف', str(x.cat)||'بدون تصنيف', Number(x.amount)||0); });
    (ST.syp||[]).forEach(function(x){ if(!inRx(x,R)) return;
      add(x.date, str(x.desc)||'مصروف', qty(x.amount)+' ل.س', 
          x.rate?((Number(x.amount)||0)/Number(x.rate)):0); });
  }
  else if(k==='dlvV'||k==='dlvC'||k==='agrV'||k==='profit'){
    var f2=flows(R);
    T.t={dlvV:'قيمة البضاعة المسلّمة', dlvC:'كلفة البضاعة المسلّمة',
         agrV:'إجمالي المتفق عليه', profit:'الربح'}[k];
    if(k==='profit') note='قيمة المسلّم − كلفة المسلّم، لكل بيعة'
      + (f2.noCostN?(' · '+f2.noCostN+' بيعة بلا كلفة ربحها محسوب كامل'):'');
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x), v=null;
      if(k==='dlvV') v=c.dv; else if(k==='dlvC') v=c.dc;
      else if(k==='agrV') v=c.agr; else v=(c.prf!=null?c.prf:c.dv);
      if(v==null) return;
      var noc=(k==='profit'&&c.dc==null);
      add(x.date, (noc?'⚠ ':'')+(str(x.customer)||'زبون'),
          saleLabel(x)+' · '+qty(c.dl)+' دزينة'
          + (noc?' · بلا كلفة — ربحها محسوب كامل':''), v, 'sal1:'+x.id); });
  }
  else if(k==='salN'){
    T.t='بيعات الفترة'; unit='qty';
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x);
      add(x.date, str(x.customer)||'زبون',
          saleLabel(x)+' · '+(c.dv==null?'':usd(c.dv)), 1, 'sal1:'+x.id); });
  }
  else if(k==='custN'){
    T.t='الزبائن'; unit='qty';
    ledger(R).forEach(function(r){
      add('', str(r.name), 'باقي عليه '+usd(r.left), 1, 'cust:'+r.name); });
  }
  else if(k==='pkBal'){
    T.t='رصيدي عند ورشات الامبلاج'; unit='qty'; note='دزينات سلّمتها ولم تعد';
    packShops().forEach(function(g){
      if(!g.bal) return;
      add('', g.n, 'سلّمتُه '+qty(g.sent)+' · أُعيد إليّ '+qty(g.back), g.bal, 'pk:'+g.n); });
  }
  else if(k==='pkDue'||k==='pkPaid'||k==='pkRem'){
    T.t={pkDue:'مستحقّات ورشات الامبلاج', pkPaid:'ما دفعته للورشات',
         pkRem:'الباقي للورشات'}[k];
    note='من التأسيس، ليس بالفترة';
    if(k==='pkPaid'){
      packShops().forEach(function(g){
        pkPays(g.n).forEach(function(e){
          add(e.r.date, g.n, str(e.r.desc)||'دفعة'+(e.dsc?(' · خصم '+usd(e.dsc)):''),
              e.usd, 'rec:'+(e.sy?'syp':'exp')+':'+e.r.id); });
      });
    } else {
      packShops().forEach(function(g){
        var v=(k==='pkDue')?g.due:g.rem;
        if(!v) return;
        add('', g.n, (k==='pkRem')
              ? ('مستحقّ '+usd(g.due)+' · دفعت '+usd(g.paid))
              : (qty(g.back)+' دزينة استلمتها'), v, 'pk:'+g.n); });
    }
  }
  else if(k==='nofx'){
    var SF3=b.sf||{};
    T.t='مصاريف بالسوري بلا رصيد ليرة'; unit='qty';
    note='خُصمت من رصيد الدولار · اضغط على أي منها لتعديلها';
    (SF3.unc||[]).forEach(function(u){
      add(u.d, u.desc||'مصروف', 'خُصم '+usd(u.usd)+' من الدولار', u.syp, 'rec:syp:'+u.id); });
  }
  else if(k==='nocost'){
    T.t='بيعات بلا كلفة دزينة';
    note='لا تحمل كلفة، فربحها يُحتسب كامل والربح يظهر أعلى من الحقيقة';
    (ST.sales||[]).forEach(function(x){ if(!inRx(x,R)) return;
      var c=saleCalc(x);
      if(c.dv==null||c.dc!=null) return;
      add(x.date, str(x.customer)||'زبون',
          saleLabel(x)+' · '+qty(c.dl)+' دزينة · سعر '
          + (x.price==null?'—':usdP(x.price)), c.dv, 'sal1:'+x.id); });
  }
  else if(k==='cash'){
    var F=fxTotals();
    T.t='سيولة الدولار'; note='من التأسيس، ليس بالفترة';
    tot=b.usd;
    rows.push({ d:'', t:'الوارد لرأس المال', s:'كل الدفعات', v:r2((ST.capital||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    rows.push({ d:'', t:'المقبوض من الزبائن', s:'كل الدفعات', v:r2((ST.payments||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    rows.push({ d:'', t:'المصاريف بالدولار', s:'كلها', v:-r2((ST.expenses||[])
      .reduce(function(a,x){ return a+(Number(x.amount)||0); },0)) });
    if(F.usdOut) rows.push({ d:'', t:'صرّفته لليرة', s:F.n+' عملية تصريف', v:-F.usdOut });
    if(F.usdIn)  rows.push({ d:'', t:'صرّفته من ليرة لدولار', s:'', v:F.usdIn });
    if(b.sf && b.sf.fromUsd)
      rows.push({ d:'', t:'مصاريف ليرة ما كان لها رصيد',
                  s:b.sf.nUnc+' مصروف · '+qty(b.sf.uncSyp)+' ل.س', v:-b.sf.fromUsd });
    if(b.opay)
      rows.push({ d:'', t:'دفعات الأقساط', s:b.opayN+' دفعة من '+dmy(opayFrom()),
                  v:-b.opay });
    if(b.ptrx)
      rows.push({ d:'', t:'تسويات بين الشركاء', s:'من صندوق المعمل', v:-b.ptrx });
    /* ملاحظة: ذمم الموردين ليس خروج مال — هي التزام ما زال ما سُدّد */
    if(b.mpay && b.mpay.usd)
      rows.push({ d:'', t:'دفعات للموردين بالدولار',
                  s:'على فواتير الخيط', v:-b.mpay.usd });
    if(b.debt && b.debt.usdIn)
      rows.push({ d:'', t:'ديون استدنتها بالدولار', s:'زادت سيولتك', v:b.debt.usdIn });
    if(b.debt && b.debt.usdOut)
      rows.push({ d:'', t:'ديون سدّدتها بالدولار', s:'', v:-b.debt.usdOut });
  }
  else if(k==='mowe'){
    T.t='الباقي عليّ لموردين الخيط'; note='فواتير لم تُسدَّد كاملة بعد';
    var OB=yinvBatches(null).filter(function(x){ return x.left>0.005; });
    tot=r2(OB.reduce(function(a,x){ return a+x.left; },0));
    OB.forEach(function(x){
      rows.push({ d:x.o.date, t:str(x.o.merchant)||'مورّد',
                  s:'فاتورة '+usd(x.tot)+' · دفعت '+usd(x.paid), v:-x.left });
    });
    if(!rows.length) rows.push({ d:'', t:'لا يوجد ذمم مفتوحة', s:'كل الفواتير مسدّدة ✓', v:0 });
  }
  else if(k==='csyp'){
    var F2=fxTotals(), SF2=b.sf||{};
    T.t='رصيد الليرة';
    note='ما صرّفته ناقص ما غطّاه من مصاريف الليرة'; unit='qty';
    tot=b.syp;
    if(F2.sypIn)  rows.push({ d:'', t:'دخلت من التصريف', s:'دولار ← سوري', v:F2.sypIn });
    if(F2.sypOut) rows.push({ d:'', t:'خرجت بالتصريف', s:'سوري ← دولار', v:-F2.sypOut });
    if(SF2.covSyp) rows.push({ d:'', t:'غطّت مصاريف بالليرة', s:'خُصمت من هذا الرصيد',
                               v:-SF2.covSyp });
    if(SF2.uncSyp) rows.push({ d:'', t:'مصاريف ما كان لها رصيد',
                               s:'خُصمت من الدولار ('+usd(SF2.fromUsd)+') ليس من هنا', v:0 });
  }
  else if(k==='dues'){
    T.t='الباقي على الزبائن'; note='رصيد سابق + قيمة المسلّم − المقبوض، لكل زبون';
    ledger(null).forEach(function(r){
      if(Math.abs(r.left)<0.005) return;
      add('', r.name, 'مسلّم '+usd(r.dlvV)+' · مقبوض '+usd(r.paid), r.left, 'cust:'+r.name); });
  }
  else if(k==='remQ'||k==='undeliv'){
    T.t=(k==='remQ')?'باقي للتسليم (دزينات)':'قيمة الباقي للتسليم';
    unit=(k==='remQ')?'qty':'usd';
    (ST.sales||[]).forEach(function(x){
      var c=saleCalc(x);
      if(c.rem==null||c.rem<=0.004) return;
      var v=(k==='remQ')?c.rem:((c.agr==null||c.dv==null)?0:r2(c.agr-c.dv));
      if(!v) return;
      add(x.date, str(x.customer)||'زبون', saleLabel(x), v, 'sal1:'+x.id); });
  }
  else return null;

  rows.sort(function(a,b){ return str(b.d).localeCompare(str(a.d)); });
  if(tot==null){ tot=0; rows.forEach(function(r){ tot+=r.v; }); tot=r2(tot); }
  return { title:T.t, note:note, rows:rows, tot:tot, unit:unit };
}

function sumShow(k){
  var D=sumDrill(k); if(!D) return;
  var fmt=function(v){ return D.unit==='qty' ? qty(v) : usd(v); };
  $('modal').innerHTML='<h3>'+esc(D.title)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'
    +   esc(periodLab())+' · '+D.rows.length+' عملية'
    +   (D.note?(' — '+esc(D.note)):'')+'</div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;'
    +   'background:var(--card2);border:1px solid var(--line);border-radius:10px;'
    +   'padding:11px 12px;margin-bottom:12px">'
    +   '<span style="font-size:13px;font-weight:750">المجموع</span>'
    +   '<span style="font-size:17px;font-weight:800;direction:ltr">'+fmt(D.tot)+'</span>'
    + '</div>'
    + (D.rows.length
       ? ('<div style="max-height:52vh;overflow:auto;border:1px solid var(--line);'
          + 'border-radius:11px">'+D.rows.map(function(r){
            var tag=r.open?(' data-open="'+esc(r.open)+'"'):'';
            return '<'+(r.open?'button':'div')+' class="r" type="button"'+tag+'>'
              + '<div class="m"><div class="t">'+esc(r.t)+'</div>'
              + '<div class="s">'+(r.d?(esc(dmy(r.d))+(r.s?' · ':'')):'')+esc(r.s)+'</div></div>'
              + '<div class="a '+(r.v<0?'out':'')+'">'+fmt(r.v)+'</div>'
              + '</'+(r.open?'button':'div')+'>'; }).join('')+'</div>')
       : '<div class="empty">لا توجد عمليات في هذه الفترة</div>')
    + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
  $('mask').style.display='flex';
}

/* نفس بطاقة الرقم فقط تنضغط */
function kpiT(k,l,v,cls,ic){
  return '<button class="kpi tap '+(cls||'')+'" type="button" onclick="sumShow(\'' +k+ '\')">'
    + '<div class="l">'+(ic?('<i class="ki">'+svg(ic,2)+'</i>'):'')+esc(l)+'</div>'
    + '<div class="v">'+v+'</div>'
    + '<div class="h">اضغط للتفاصيل</div></button>';
}

/* ═════════════════ سجل تصريف العملة ═════════════════ */
function scrFx(){
  var R=periodRange(PERIOD), b=balances(), F=fxTotals();
  var L=(ST.fx||[]).filter(function(x){ return inRx(x,R) && match(x,['note','dir']); })
        .slice().sort(function(a,c){ return str(c.date).localeCompare(str(a.date)); });

  var h=backBar()+periodBar()+searchBar('ابحث بالملاحظة…',false);

  var negS = b.syp<0;
  h+='<div class="hero"><div class="lab">'
   +   (negS?'عجز بسيولة الليرة':'سيولة الليرة')+'</div>'
   + '<div class="val">'+qty(Math.abs(b.syp))
   +   ' <span style="font-size:18px">ل.س</span></div>'
   + '<div class="sub">'
   +   (negS
      ? 'مصاريفك بالليرة أكثر مما صرّفته — سجّل عمليات التصريف ليُضبط الحساب'
      : ('≈ '+usd(b.sypUsd)+' · بسعر '+qty(ST.rate)))
   + '</div>'
   + '<div class="split">'
   + '<div><div class="k">سيولة الدولار</div><div class="v">$'+money(b.usd)+'</div></div>'
   + '<div><div class="k">الإجمالي بالدولار</div><div class="v">$'+money(b.cash)+'</div></div>'
   + '</div></div>';

  h+='<div class="card pad"><div style="font-size:13px;line-height:1.9;color:var(--mut)">'
   + 'عندما تصرّف دولاراً إلى ليرة، يخرج الدولار من سيولة الدولار وتدخل الليرة في '
   + 'سيولة الليرة. وتُخصم مصاريفك بالليرة من سيولة الليرة لا من الدولار.'
   + '</div>'
   + '<button class="btn" style="width:100%;margin-top:12px" onclick="openM(\'fx\')">'
   +   svg('scale',2)+'<span>سجّل تصريف</span></button></div>';

  h+='<div class="grid">'
   + kpi('صرّفته لليرة', usd(F.usdOut),null,null,'wallet')
   + kpi('ما دخل', qty(F.sypIn)+' ل.س',null,null,'syp')
   + (F.usdIn?kpi('أعدته إلى الدولار', usd(F.usdIn),null,null,'cap'):'')
   + kpi('عدد العمليات', F.n,null,null,'sheet')
   + '</div>';

  h+=sec('العمليات', L.length+' عملية',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + 'لا توجد عمليات تصريف في هذه الفترة — اضغط «سجّل تصريف»</div></div>';

  h+='<div class="card"><div class="rows">'+L.map(function(x){
      var out=fxOut(x), sy=fxSyp(x);
      return '<button class="r" onclick="rowMenu(\'fx\',\''+esc(x.id)+'\')">'
        + '<div class="chip">'+svg('scale')+'</div>'
        + '<div class="m"><div class="t">'+(out?'دولار ← سوري':'سوري ← دولار')+'</div>'
        + '<div class="s">'+esc(dmy(x.date))+' · سعر '+qty(x.rate)
        +   (str(x.note).trim()?(' · '+esc(str(x.note))):'')+'</div></div>'
        + '<div class="x"><div class="a '+(out?'out':'in')+'">'
        +   (out?'−':'+')+usd(x.usd)+'</div>'
        + '<div class="s">'+(out?'+':'−')+qty(sy)+' ل.س</div></div></button>';
    }).join('')+'</div></div>';
  return h;
}

/* ═════════════════ كشوف الحركة ═════════════════ */
/* كشف = ترويسة + جدول حركات برصيد متدحرج + مجاميع.
   الطباعة تمرق من المتصفّح — «طباعة» ← «حفظ كـ PDF». هكذا ينقسّم
   لصفحات تلقائياً مهما طال الكشف، وبيشتغل على الآيفون والكمبيوتر. */

var STM=null;

var STMQ='';
function openStm(kind, id, mode){
  if(kind==='cust' && !mode){
    STMQ=str(id);
    $('modal').innerHTML='<h3>كشف حساب '+esc(STMQ)+'</h3>'
      + '<div style="display:flex;flex-direction:column;gap:10px;margin:6px 0 4px">'
      + '<button type="button" class="btn" style="display:flex;align-items:center;justify-content:center;gap:8px" onclick="closeM();openStm(\'cust\',STMQ,\'det\')">'+svg('pdf',2)+'<span>كشف تفصيلي</span></button>'
      + '<button type="button" class="btn g" style="display:flex;align-items:center;justify-content:center;gap:8px" onclick="closeM();openStm(\'cust\',STMQ,\'sum\')">'+svg('pdf',2)+'<span>كشف إجمالي</span></button>'
      + '</div>'
      + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button></div>';
    $('modal').className=''; $('mask').style.display='flex';
    return;
  }
  var D=null;
  if(kind==='cust') D=stmCust(id, mode);
  if(kind==='mat')  D=stmMat(id);
  if(kind==='yarn') D=stmYarn();
  if(!D){ toast('لم أجد بيانات للكشف'); return; }
  STM=D; DET.from=(VIEW==='stm')?DET.from:VIEW;
  VIEW='stm'; render(); window.scrollTo(0,0);
}

/* ── كشف حركة زبون ── */
function stmSaleDet(x){
  var L=saleLines(x), out=[], dl=delivOf(x);
  function ln(it,dz,p){
    out.push({ sub:1, t:str(it)||'صنف', s:qty(dz)+' دزينة × '+(p==null?'—':usdP(p))
      +(p==null?'':(' = '+usdP(r2(dz*p)))) });
  }
  if(L.length) L.forEach(function(l){ ln(l.item, numOf(l.doz)||0, numOf(l.price)); });
  else ln(x.item, dl, numOf(x.price));
  var od=Number(x.dozens)||0;
  if(od && od!==dl) out.push({ sub:1, t:'المطلوب '+qty(od)+' دزينة', s:'المسلّم '+qty(dl)+' دزينة' });
  return out;
}
function stmCust(name, mode){
  var n=str(name).trim(); if(!n) return null;
  var det=(mode==='det');
  /* كشف موحّد: بيع وشراء وامبلاج وديون — كل شي بيخص هالشخص */
  var rows=[];
  partyRows(n).forEach(function(x){
    var s=x.s, sl=null, yi=null;
    if(x.key==='sal'){
      sl=findRec('sal',x.id);
      if(sl){ var dl=delivOf(sl), pr=numOf(sl.price);
        s=(det?(saleLabel(sl)+' · '):'')+qty(dl)+' دزينة'+((pr==null||saleLines(sl).length>1)?'':(' × '+usdP(pr))); }
    }
    rows.push({ d:x.d, t:x.t, s:s, dr:x.dr, cr:x.cr, open:x.open });
    if(!det) return;
    if(sl) stmSaleDet(sl).forEach(function(r){ rows.push(r); });
    if(x.key==='yinv'){
      yi=yinvRec(x.id);
      if(yi) yinvLines(yi).forEach(function(y){
        rows.push({ sub:1, t:y.n, s:qty(y.w)+' كغ × '+usdP(y.p)+' = '+usdP(y.v) }); });
    }
  });
  var rec=custRec(n), mr=merchByName(n);
  var ph=rec?str(rec.phone):(mr?str(mr.phone):''), wa=rec?str(rec.whats||rec.phone):(mr?str(mr.whats||mr.phone):'');
  var ad=rec?str(rec.address):(mr?str(mr.address):'');
  return { kind:'cust', key:n,
    title:det?'كشف حساب تفصيلي':'كشف حساب إجمالي', party:n, mode:(det?'det':'sum'),
    sub: [ph, ad].filter(String).join(' · '),
    cols:['التاريخ','البيان','التفاصيل','عليه','له','الرصيد'],
    rows:rows, unit:'usd',
    drLab:'مجموع ما عليه', crLab:'مجموع ما له', balLab:'الباقي عليه', balLabNeg:'الباقي له علينا',
    phone: ph, whats: wa };
}

/* ── كشف حركة مادة بالمستودع ── */
function stmMat(id){
  var m=findRec('mat',id); if(!m) return null;
  var rows=[];
  var open=Number(m.open||0);
  if(open) rows.push({ d:'', t:'رصيد افتتاحي', s:'', dr:open, cr:0 });
  (ST.matMoves||[]).forEach(function(x){
    if(String(x.matId)!==String(id)) return;
    var q=Number(x.qty||0), out=str(x.dir).indexOf('صادر')>-1;
    rows.push({ d:x.date, t:out?'صادر':'وارد',
                s:[str(x.note), (x.price?('سعر '+usdP(x.price)):'')].filter(String).join(' · '),
                dr:out?0:q, cr:out?q:0 });
  });
  rows.sort(function(a,b){ return str(a.d).localeCompare(str(b.d)); });
  return { kind:'mat', key:id,
    title:'كشف حركة مادة', party:str(m.name)||'مادة',
    sub:[str(m.cat), str(m.unit)?('الوحدة: '+str(m.unit)):''].filter(String).join(' · '),
    cols:['التاريخ','الحركة','التفاصيل','وارد','صادر','الرصيد'],
    rows:rows, unit:'qty',
    drLab:'إجمالي الوارد', crLab:'إجمالي الصادر', balLab:'الرصيد الحالي' };
}

/* ── كشف حركة الخيط كله ── */
function stmYarn(){
  var rows=[];
  /* الفواتير — وارد */
  (ST.yarnInv||[]).forEach(function(x){
    var ln=yinvLines(x);
    var kg=r2(ln.reduce(function(a,y){ return a+y.w; },0));
    rows.push({ d:x.date, t:'شراء خيط', s:str(x.merchant)+(x.kind?(' · '+str(x.kind)):'')
                  +' · '+usd(x.total), dr:kg, cr:0, open:'yinv1:'+x.id });
  });
  /* حركات المستودع على مواد الخيط */
  var yarnIds={};
  (ST.materials||[]).forEach(function(m){
    var c=str(m.cat).trim(), isY=false;
    yarnCats().forEach(function(y){ if(c===y) isY=true; });
    if(isY || /خيط|خيوط|غزل|سباندكس/.test(str(m.name))) yarnIds[String(m.id)]=str(m.name);
  });
  (ST.matMoves||[]).forEach(function(x){
    var nm=yarnIds[String(x.matId)];
    if(!nm) return;
    var q=Number(x.qty||0), out=str(x.dir).indexOf('صادر')>-1;
    rows.push({ d:x.date, t:out?'صادر للإنتاج':'وارد للمستودع',
                s:nm+(str(x.note)?(' · '+str(x.note)):''), dr:out?0:q, cr:out?q:0 });
  });
  rows.sort(function(a,b){ return str(a.d).localeCompare(str(b.d)); });
  return { kind:'yarn', key:'',
    title:'كشف حركة الخيط', party:'كل الخيوط',
    sub:'الوارد من فواتير الشراء وحركات المستودع · الصادر للإنتاج',
    cols:['التاريخ','الحركة','التفاصيل','وارد (كغ)','صادر (كغ)','الرصيد'],
    rows:rows, unit:'qty',
    drLab:'إجمالي الوارد', crLab:'إجمالي الصادر', balLab:'الرصيد الحالي' };
}

function stmFmt(D,v){ return D.unit==='qty' ? qty(v) : usd(v); }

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
function catList(){
  var out=[], seen={};
  CATS.forEach(function(c){ out.push(c[0]); seen[c[0]]=1; });
  (ST.cats||[]).forEach(function(c){ if(c && !seen[c]){ out.push(c); seen[c]=1; } });
  return out;
}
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

/* ═════════════════ دفعات الزبائن بالليرة ═════════════════
   المبلغ ينحفظ بالدولار (amount) حتى تضل كل الحسابات كما هي،
   ومعه المبلغ بالليرة (samt) وسعر التعادل يوم القبض (rate).
   الدفعة بالليرة بتدخل رصيد الليرة — مش رصيد الدولار. */
function paySyp(x){ return !!x && str(x.cur)==='ل.س' && Number(x.samt)>0; }
function paySypTxt(x){ return paySyp(x) ? (' · '+qty(x.samt)+' ل.س بسعر '+qty(x.rate)) : ''; }
function payFxInit(){
  var f=$('frm'); if(!f) return;
  var cu=f.querySelector('[data-k="cur"]'), am=f.querySelector('[data-k="amount"]'),
      rt=f.querySelector('[data-k="rate"]');
  if(!cu||!am||!rt) return;
  var rf=rt.closest('.fld'), af=am.closest('.fld');
  var eq=document.createElement('div'); eq.className='fhint'; eq.id='payEq';
  if(rf) rf.appendChild(eq);
  var al=af?af.querySelector('label'):null;
  function upd(){
    var sy=(cu.value==='ل.س');
    if(rf) rf.style.display=sy?'':'none';
    if(al) al.textContent=(sy?'المبلغ بالليرة':'المبلغ $')+' *';
    if(sy){
      var a=parseNum(am.value), r=parseNum(rt.value);
      eq.innerHTML=(a!=null&&r)?('يعادل <b dir="ltr">'+usd(r2(a/r))+'</b>'):'';
    } else eq.innerHTML='';
    try{ acctPrev(); }catch(e){}
  }
  cu.addEventListener('change',upd); am.addEventListener('input',upd); rt.addEventListener('input',upd);
  upd();
}

/* ═════════════════ التصدير: Excel و PDF ═════════════════
   أي صفحة فيها جدول بيانات بتنصدّر من زر التصدير بالشريط العلوي.
   Excel = ملف .xlsx حقيقي منبنيه هون بلا مكتبات · PDF = صفحة طباعة مرتّبة. */
try{
  I.dl='<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>';
  I.idea='<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>';
}catch(eI){}
(function(){ try{
  var s=document.createElement('style');
  s.textContent='.stmt.xpt td{white-space:normal}.stmt.xpt td.n{white-space:nowrap}'
    + '.stmt.xpt tfoot td{font-weight:800;border-top:2px solid #cfd6d4;background:#f1f5f4}'
    + '@media print{.stmt.xpt{font-size:9.5px}.stmt.xpt td,.stmt.xpt th{padding:5px 4px}'
    + '.stmt.xpt tfoot td{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  document.head.appendChild(s);
}catch(e){} })();
var XT=null, _XCRC=null;
function xpCrc(u){
  if(!_XCRC){ _XCRC=[]; for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); _XCRC[n]=c>>>0; } }
  var c2=0xFFFFFFFF; for(var i=0;i<u.length;i++) c2=_XCRC[(c2^u[i])&0xFF]^(c2>>>8);
  return (c2^0xFFFFFFFF)>>>0;
}
function xpZip(files){
  var enc=new TextEncoder(), parts=[], cen=[], off=0;
  function u16(v){ return [v&255,(v>>>8)&255]; }
  function u32(v){ return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]; }
  files.forEach(function(f){
    var nm=enc.encode(f.n), d=f.d, cr=xpCrc(d);
    var lh=[].concat([0x50,0x4b,3,4],u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(cr),
                     u32(d.length),u32(d.length),u16(nm.length),u16(0));
    parts.push(new Uint8Array(lh), nm, d);
    var ch=[].concat([0x50,0x4b,1,2],u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(cr),
                     u32(d.length),u32(d.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off));
    cen.push(new Uint8Array(ch), nm);
    off+=lh.length+nm.length+d.length;
  });
  var cs=0; cen.forEach(function(x){ cs+=x.length; });
  var end=new Uint8Array([].concat([0x50,0x4b,5,6],u16(0),u16(0),u16(files.length),u16(files.length),
                                   u32(cs),u32(off),u16(0)));
  return new Blob(parts.concat(cen).concat([end]),
    {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xpEsc(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'');
}
function xpCol(i){ var s=''; i++; while(i>0){ var m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; }
function xpXlsxBlob(T){
  var rows=[], R=0, nc=T.cols.length;
  function row(cells,k){
    R++; var x='<row r="'+R+'">';
    cells.forEach(function(v,i){
      if(v==null||v==='') return;
      var ref=xpCol(i)+R, num=(typeof v==='number'&&isFinite(v));
      var s=(k==='title')?1:(k==='head')?2:(k==='tot')?(num?4:5):(num?3:0);
      x+= num ? ('<c r="'+ref+'" s="'+s+'"><v>'+v+'</v></c>')
              : ('<c r="'+ref+'" t="inlineStr" s="'+s+'"><is><t xml:space="preserve">'+xpEsc(v)+'</t></is></c>');
    });
    rows.push(x+'</row>');
  }
  row([T.title],'title');
  row([[T.party,T.sub,'تاريخ التصدير: '+dmy(today())].filter(function(x){ return str(x); }).join(' · ')],'sub');
  R++;
  var hr=R+1;
  row(T.cols,'head');
  T.rows.forEach(function(r){ row(r,'data'); });
  if(T.tot&&T.tot.length){ R++; T.tot.forEach(function(r){ row(r,'tot'); }); }
  var w=T.cols.map(function(c,i){
    var m=String(c).length;
    T.rows.forEach(function(r){ var v=r[i];
      var l=(typeof v==='number')?(String(Math.round(v*100)/100).length+4):String(v==null?'':v).length;
      if(l>m) m=l; });
    return Math.min(Math.max(m+2,9),60);
  });
  var X='<'+'?xml version="1.0" encoding="UTF-8" standalone="yes"?'+'>';
  var NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  var RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var sheet=X+'<worksheet '+NS+' xmlns:r="'+RN+'">'
    + '<sheetViews><sheetView workbookViewId="0" rightToLeft="1">'
    + '<pane ySplit="'+hr+'" topLeftCell="A'+(hr+1)+'" activePane="bottomLeft" state="frozen"/>'
    + '</sheetView></sheetViews>'
    + '<cols>'+w.map(function(x,i){ return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+x+'" customWidth="1"/>'; }).join('')+'</cols>'
    + '<sheetData>'+rows.join('')+'</sheetData>'
    + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
    + '</worksheet>';
  var styles=X+'<styleSheet '+NS+'>'
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>'
    + '<fonts count="3"><font><sz val="11"/><name val="Arial"/></font>'
    + '<font><b/><sz val="11"/><name val="Arial"/></font>'
    + '<font><b/><sz val="14"/><color rgb="FF0C5A55"/><name val="Arial"/></font></fonts>'
    + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    + '<fill><patternFill patternType="solid"><fgColor rgb="FFE3EFED"/><bgColor indexed="64"/></patternFill></fill></fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'
    + '<border><left/><right/><top/><bottom style="thin"><color rgb="FF8FA6A2"/></bottom><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="6">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'
    + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
    + '<xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';
  var sn=xpEsc(String(T.sheet||T.title||'Sheet1').replace(/[\[\]\*\?\/\\:]/g,' ').slice(0,31));
  var PK='http://schemas.openxmlformats.org/package/2006/';
  var CT='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  var F=[
    ['[Content_Types].xml', X+'<Types xmlns="'+PK+'content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="'+CT+'sheet.main+xml"/>'
      + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+CT+'worksheet+xml"/>'
      + '<Override PartName="/xl/styles.xml" ContentType="'+CT+'styles+xml"/></Types>'],
    ['_rels/.rels', X+'<Relationships xmlns="'+PK+'relationships">'
      + '<Relationship Id="rId1" Type="'+RN+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', X+'<workbook '+NS+' xmlns:r="'+RN+'"><sheets>'
      + '<sheet name="'+sn+'" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', X+'<Relationships xmlns="'+PK+'relationships">'
      + '<Relationship Id="rId1" Type="'+RN+'/worksheet" Target="worksheets/sheet1.xml"/>'
      + '<Relationship Id="rId2" Type="'+RN+'/styles" Target="styles.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml', sheet],
    ['xl/styles.xml', styles]
  ];
  var enc=new TextEncoder();
  return xpZip(F.map(function(f){ return { n:f[0], d:enc.encode(f[1]) }; }));
}
function xpName(T,ext){
  return (str(T.title)+(T.party?(' - '+str(T.party)):'')+' - '+dmy(today()))
    .replace(/[\\\/:*?"<>|#&']+/g,' ').replace(/\s+/g,' ').trim()+'.'+ext;
}
function xpDl(blob,fn){
  try{
    var u=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=u; a.download=fn;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },2000);
    toast('تم تنزيل الملف ✓');
  }catch(e){ logErr('تنزيل ملف',e); toast('لم أتمكن من تنزيل الملف'); }
}
function xpSave(blob,fn){
  try{
    var file=new File([blob],fn,{type:blob.type});
    if(navigator.canShare && navigator.share && navigator.canShare({files:[file]})){
      navigator.share({files:[file], title:fn}).catch(function(err){
        if(err && err.name==='AbortError') return;
        xpDl(blob,fn);
      });
      return;
    }
  }catch(e){}
  xpDl(blob,fn);
}
function xpXlsx(T){
  if(!T || !T.cols){ toast('لا يوجد جدول للتصدير'); return; }
  try{ xpSave(xpXlsxBlob(T), xpName(T,'xlsx')); }
  catch(e){ logErr('تصدير Excel',e); toast('لم أتمكن من تجهيز ملف Excel'); }
}
function xpPdf(T){ if(!T) return; XT=T; go('xtbl'); }
function xpPrint(){
  var old=document.title;
  try{ document.title=xpName(XT||{title:'جدول'},'pdf').replace(/\.pdf$/,''); window.print(); }
  catch(e){ toast('لم أتمكن من فتح الطباعة'); }
  setTimeout(function(){ document.title=old; },1500);
}
function xpFmt(v,T,i){
  if(typeof v!=='number') return esc(v==null?'':String(v));
  var f=(T.fmt&&T.fmt[i])||'m';
  if(f==='q') return qty(v);
  if(f==='i') return String(v);
  return money(v);
}
function scrXtbl(){
  var T=XT;
  if(!T) return backBar()+'<div class="card"><div class="empty">لا يوجد جدول</div></div>';
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">'
   + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px" onclick="navBack()">‹ رجوع</button>'
   + '<button class="btn g" style="flex:0 0 auto;display:flex;align-items:center;gap:7px;padding:9px 13px;font-size:13.5px"'
   +   ' onclick="xpXlsx(XT)">'+svg('csv',2.1)+'<span>Excel</span></button>'
   + '<button class="btn" style="flex:1;min-width:130px;display:flex;align-items:center;justify-content:center;'
   +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="xpPrint()">'+svg('pdf',2.1)+'<span>طباعة / حفظ PDF</span></button>'
   + '</div>';
  h+='<div id="invoice" class="inv stm">'
   + '<div class="invh">'
   +   '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   +   '<div><div class="invn">'+esc(FACT.name)+'</div>'
   +   '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   +   '<div class="invh-l"><div class="invt">'+esc(T.title)+'</div>'
   +   '<div class="invd">'+esc(arDate(today()))+'</div></div></div>'
   + ((T.party||T.sub)?('<div class="invsec">'
       + (T.party?('<div class="invlbl">الاسم</div><div class="invcust">'+esc(T.party)+'</div>'):'')
       + (T.sub?('<div class="invitem">'+esc(T.sub)+'</div>'):'')+'</div>'):'');
  if(!T.rows.length) return h+'<div class="empty">لا يوجد بيانات</div></div>';
  h+='<div style="overflow-x:auto"><table class="stmt xpt"><thead><tr>'
   + T.cols.map(function(c){ return '<th>'+esc(c)+'</th>'; }).join('')
   + '</tr></thead><tbody>'
   + T.rows.map(function(r){
       return '<tr>'+r.map(function(v,i){
         return '<td'+(typeof v==='number'?' class="n"':'')+'>'+xpFmt(v,T,i)+'</td>'; }).join('')+'</tr>'; }).join('')
   + '</tbody>'
   + ((T.tot&&T.tot.length)?('<tfoot>'+T.tot.map(function(r){
       return '<tr>'+r.map(function(v,i){
         return '<td'+(typeof v==='number'?' class="n"':'')+'>'+xpFmt(v,T,i)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tfoot>'):'')
   + '</table></div>'
   + '<div class="invf">'
   +   '<img class="invflogo" src="'+LOGO+'" alt="">'
   +   '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   +   '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div></div>'
   + '</div>';
  return h;
}
function xpMenu(){
  var T=xpSpec();
  if(!T){ toast('لا يوجد جدول للتصدير في هذه الصفحة'); return; }
  XT=T;
  var info=[T.party,T.sub].filter(function(x){ return str(x); }).join(' · ');
  $('modal').innerHTML='<h3>تصدير '+esc(T.title)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">'+esc((info?(info+' · '):'')+T.rows.length+' سطر')+'</div>'
    + '<div style="display:flex;flex-direction:column;gap:10px;margin:6px 0 4px">'
    + '<button type="button" class="btn" style="display:flex;align-items:center;justify-content:center;gap:8px"'
    +   ' onclick="closeM();xpXlsx(XT)">'+svg('csv',2)+'<span>ملف Excel</span></button>'
    + '<button type="button" class="btn g" style="display:flex;align-items:center;justify-content:center;gap:8px"'
    +   ' onclick="closeM();xpPdf(XT)">'+svg('pdf',2)+'<span>PDF</span></button>'
    + '</div>'
    + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
var XPV=['stm','cust1','merch1','cust','merch','sal','exp','cap','dbt','fx','obl','ast','sug'];
function xpCan(){ return XPV.indexOf(VIEW)>-1; }
function xpByDate(a,b){ return str(b.date).localeCompare(str(a.date)); }
function xpPer(){ var R=periodRange(PERIOD); return R?('الفترة: '+dmy(R.from)+' — '+dmy(R.to)):'كل الفترات'; }
function xpQ(){ return QUERY?(' · بحث: '+QUERY):''; }
function xpNum(v){ if(v==null||v==='') return ''; var n=Number(v); return isFinite(n)?r2(n):str(v); }
/* أي قائمة سجلات معرّفة بـFORMS — الأعمدة نفس حقول النموذج */
function xpForm(key,L,title,sub){
  var F=FORMS[key]; if(!F) return null;
  var fs=F.f.filter(function(f){ return f.t!=='adv' && f.t!=='lines'; });
  var hasCur=fs.some(function(f){ return f.k==='cur'; });
  var SUMK={ amount:1, disc:1, total:1, usd:1, syp:1, monthly:1 };
  var sums={};
  var rows=L.map(function(x){
    return fs.map(function(f,i){
      var v=x[f.k];
      if(v==null||v==='') return '';
      if(f.t==='date') return dmy(v);
      if(f.t==='num'||f.t==='cost'){
        var n=Number(v); if(!isFinite(n)) return str(v);
        if(SUMK[f.k] && !hasCur) sums[i]=(sums[i]||0)+n;
        return r2(n);
      }
      if(f.t==='sale') return '#'+v;
      try{
        if(f.t==='obl'){ var o=findRec('obl',v); if(o) return str(o.title); }
        if(f.t==='mat'){ var m=findRec('mat',v); if(m) return str(m.name); }
      }catch(e){}
      return str(v);
    });
  });
  var tot=null;
  if(Object.keys(sums).length){
    var t=fs.map(function(f,i){ return sums[i]!=null?r2(sums[i]):''; });
    t[0]=t[0]===''?'المجموع':t[0];
    tot=[t];
  }
  return { title:title||F.title, sub:sub||'', sheet:title||F.title,
           cols:fs.map(function(f){ return f.l.replace(/\s*\*$/,''); }), rows:rows, tot:tot };
}
function xpStm(D){
  if(!D) return null;
  var bal=0, dr=0, cr=0, rows=[];
  D.rows.forEach(function(r){
    if(r.sub){ rows.push(['', '— '+str(r.t), str(r.s||''), '', '', '']); return; }
    bal=r2(bal+(r.dr||0)-(r.cr||0)); dr=r2(dr+(r.dr||0)); cr=r2(cr+(r.cr||0));
    rows.push([r.d?dmy(r.d):'', str(r.t), str(r.s||''), r.dr?r2(r.dr):'', r.cr?r2(r.cr):'', bal]);
  });
  var q=(D.unit==='qty')?'q':'m', neg=!!(D.balLabNeg && bal<-0.005);
  return { title:D.title, party:D.party, sub:str(D.sub), sheet:'كشف حساب',
    cols:D.cols, fmt:['','','',q,q,q], rows:rows,
    tot:[[D.drLab,'','',dr,'',''],[D.crLab,'','','',cr,''],
         [neg?D.balLabNeg:D.balLab,'','','','',neg?-bal:bal]] };
}
function xpLed(){
  var R=periodRange(PERIOD);
  var L=ledger(R).filter(function(r){ return !QUERY || match({n:r.name},['n']); });
  var K=['pri','agrQ','dlvQ','remQ','dlvV','paid','left'], t={};
  K.forEach(function(k){ t[k]=0; });
  var rows=L.map(function(r){
    K.forEach(function(k){ t[k]+=Number(r[k])||0; });
    return [r.name].concat(K.map(function(k){ return r2(Number(r[k])||0); }));
  });
  return { title:'سجل الزبائن', sub:xpPer()+' · الأرصدة تراكمية'+xpQ(), sheet:'سجل الزبائن',
    cols:['الزبون','رصيد سابق $','المتفق عليه (دزينة)','المسلّم (دزينة)','باقي للتسليم (دزينة)',
          'قيمة المسلّم $','المقبوض $','الرصيد $'],
    fmt:['','m','q','q','q','m','m','m'], rows:rows,
    tot:[['المجموع'].concat(K.map(function(k){ return r2(t[k]); }))] };
}
function xpPay(){
  var R=periodRange(PERIOD);
  var L=(ST.payments||[]).filter(function(x){ return inRx(x,R) && match(x,['customer','method','note']); })
                         .sort(xpByDate);
  var tU=0, tS=0, tD=0;
  var rows=L.map(function(x){
    var sy=paySyp(x), sl=(!isOnAcct(x))?findRec('sal',x.saleId):null;
    tU+=Number(x.amount)||0; tD+=Number(x.disc)||0; if(sy) tS+=Number(x.samt)||0;
    return [dmy(x.date), str(x.customer), sl?('#'+sl.id):'على الحساب', r2(Number(x.amount)||0),
            sy?'ل.س':'$', sy?Number(x.samt):'', sy?Number(x.rate):'',
            Number(x.disc)?r2(Number(x.disc)):'', str(x.method), str(x.wal)||'نقدي', str(x.note)];
  });
  return { title:'سجل الدفعات', sub:xpPer()+xpQ(), sheet:'سجل الدفعات',
    cols:['التاريخ','الزبون','البيعة','المبلغ $','العملة','المبلغ بالليرة','سعر التعادل','خصم $',
          'طريقة القبض','المحفظة','ملاحظات'],
    fmt:['','','','m','','q','q','m','','',''], rows:rows,
    tot:[['المجموع','','',r2(tU),'',tS?Math.round(tS):'','',tD?r2(tD):'','','','']] };
}
function xpMpay(){
  var R=periodRange(PERIOD);
  var L=(ST.merchPays||[]).filter(function(x){ return inRx(x,R) && match(x,['merchant','method','note']); })
                          .sort(xpByDate);
  var tE=0;
  var rows=L.map(function(x){
    var sy=(str(x.cur)==='ل.س'), a=Number(x.amount)||0, rt=Number(x.rate)||Number(ST.rate)||13100;
    var eq=r2((sy?r2(a/rt):r2(a))*(mpIn(x)?-1:1)); tE+=eq;
    var iv=null; try{ iv=str(x.invId)?yinvRec(x.invId):null; }catch(e){}
    return [dmy(x.date), str(x.merchant), mpIn(x)?'قبضت منه':'دفعت له', iv?('فاتورة '+dmy(iv.date)):'على الحساب', r2(a),
            sy?'ل.س':'$', sy?rt:'', eq, str(x.method), str(x.wal)||'نقدي', str(x.note)];
  });
  return { title:'دفعات الموردين', sub:xpPer()+xpQ(), sheet:'دفعات الموردين',
    cols:['التاريخ','المورّد','الحركة','الفاتورة','المبلغ','العملة','سعر الدولار','المعادل $ (صافي)','طريقة الدفع','المحفظة','ملاحظات'],
    fmt:['','','','','m','','q','m','','',''], rows:rows,
    tot:[['المجموع','','','','','','',r2(tE),'','','']] };
}
function xpMerList(){
  var L=ST.merchants.filter(function(x){ return match(x,['name','phone','address','note']); }).slice()
          .sort(function(a,b){ return String(a.name||'').localeCompare(String(b.name||'')); });
  var tP=0, tL=0;
  var rows=L.map(function(x){
    var t=mpTotals(x.name), left=r2(-partyBal(x.name));
    tP+=Number(t.paid)||0; tL+=left;
    return [str(x.name), str(x.phone), str(x.address), Number(t.n)||0, r2(Number(t.paid)||0), left];
  });
  return { title:'سجل الموردين', sub:QUERY?('بحث: '+QUERY):'', sheet:'سجل الموردين',
    cols:['المورّد','الهاتف','العنوان','عدد الفواتير','المدفوع له $','الباقي له علينا $'],
    fmt:['','','','i','m','m'], rows:rows,
    tot:[['المجموع','','','',r2(tP),r2(tL)]] };
}
function xpCusList(){
  var L=customers().filter(function(n){ return !QUERY || match({n:n},['n']); }).slice()
          .sort(function(a,b){ return String(a).localeCompare(String(b)); });
  var tL=0;
  var rows=L.map(function(n){
    var rc=null; try{ rc=custRec(n); }catch(e){}
    var b=r2(partyBal(n)); tL+=b;
    return [str(n), rc?str(rc.phone):'', rc?str(rc.address):'', b];
  });
  return { title:'سجل الزبائن — بيانات الاتصال', sub:QUERY?('بحث: '+QUERY):'', sheet:'الزبائن',
    cols:['الزبون','الهاتف','العنوان','الباقي عليه $'], fmt:['','','','m'], rows:rows,
    tot:[['المجموع','','',r2(tL)]] };
}
function xpSales(){
  var R=periodRange(PERIOD);
  var L=ST.sales.filter(function(s){ return inRx(s,R) && match(s,['customer','item','id']); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var K=[4,5,7,8,9,10], t={};
  var rows=L.map(function(s){
    var c=saleCalc(s), pr=numOf(s.price);
    var r=[isFinite(Number(s.id))?Number(s.id):str(s.id), dmy(s.date), str(s.customer), saleLabel(s),
           xpNum(c.doz), xpNum(c.dl), pr==null?'':r2(pr), xpNum(c.dv), xpNum(c.got), xpNum(c.lft), xpNum(c.prfU)];
    K.forEach(function(i){ if(typeof r[i]==='number') t[i]=(t[i]||0)+r[i]; });
    return r;
  });
  var tot=['المجموع','','','','','','','','','',''];
  K.forEach(function(i){ if(t[i]!=null) tot[i]=r2(t[i]); });
  return { title:'سجل المبيعات', sub:xpPer()+xpQ(), sheet:'المبيعات',
    cols:['رقم البيعة','التاريخ','الزبون','الأصناف','المتفق (دزينة)','المسلّم (دزينة)','سعر الدزينة $',
          'قيمة المسلّم $','المقبوض $','الباقي $','الربح $'],
    fmt:['i','','','','q','q','m','m','m','m','m'], rows:rows, tot:[tot] };
}
function xpSpec(){
  try{
    var R=periodRange(PERIOD), L;
    if(VIEW==='stm' && STM) return xpStm(STM);
    if(VIEW==='cust1' && CUST1) return xpStm(stmCust(CUST1,'det'));
    if(VIEW==='merch1' && MERCH!=null){
      var mr=findRec('merch',MERCH); return mr?xpStm(stmCust(str(mr.name),'det')):null; }
    if(VIEW==='cust'){
      var sg=SEG.cust||'led';
      if(sg==='led')  return xpLed();
      if(sg==='pay')  return xpPay();
      if(sg==='mpay') return xpMpay();
      if(sg==='pri')  return xpForm('pri', (ST.priors||[]).filter(function(x){ return match(x,['customer']); }),
                                    'ذمم خارجية', QUERY?('بحث: '+QUERY):'');
    }
    if(VIEW==='merch') return (SEG.merch==='cus') ? xpCusList() : xpMerList();
    if(VIEW==='sal') return xpSales();
    if(VIEW==='exp'){
      var k=(SEG.exp==='syp')?'syp':'exp';
      L=(ST[FORMS[k].list]||[]).filter(function(x){
          return inRx(x,R) && (k!=='exp' || !CATF || x.cat===CATF)
            && match(x,(k==='exp')?['desc','cat']:['desc']); }).sort(xpByDate);
      return xpForm(k, L, (k==='syp')?'المصاريف بالليرة السورية':'المصاريف بالدولار', xpPer()+xpQ());
    }
    var GEN={ cap:'cap', dbt:'dbt', fx:'fx', obl:'obl', ast:'ast', sug:'sug' };
    if(GEN[VIEW]){
      var gk=GEN[VIEW], F=FORMS[gk]; if(!F) return null;
      L=(ST[F.list]||[]).slice();
      var per=(gk==='cap');
      if(per) L=L.filter(function(x){ return inRx(x,R) && match(x,['from','method','note']); });
      if(gk==='sug') L=sugList();
      else if(F.f.some(function(f){ return f.k==='date'; })) L.sort(xpByDate);
      return xpForm(gk, L, TITLES[VIEW]||F.title, per?(xpPer()+xpQ()):'');
    }
  }catch(e){ logErr('تجهيز التصدير',e); }
  return null;
}

/* ═════════════════ اقتراحات تطويرية ═════════════════
   مكان واحد تنكتب فيه الملاحظات والمشاكل والتعديلات المطلوبة على البرنامج،
   ومنه بتنسخها دفعة وحدة وبتبعتها للتطوير. */
var SUGF='open';
var SUGPRI={ 'عاجلة':0, 'مهمة':1, 'عادية':2 };
var SUGSTS=['جديد','قيد التنفيذ','منجز','مؤجل','مرفوض'];
function sugSt(x){ return str(x&&x.status)||'جديد'; }
function sugOpen(x){ var s=sugSt(x); return s==='جديد'||s==='قيد التنفيذ'; }
function sugClr(s){
  return s==='منجز'?'var(--grn)':(s==='قيد التنفيذ'?'var(--s1)':((s==='مرفوض'||s==='مؤجل')?'var(--mut)':'var(--amb)'));
}
function sugIc(k){ return k==='مشكلة'?'pri':(k==='فكرة جديدة'?'idea':(k==='ملاحظة'?'note':'edit')); }
function sugSetF(v){ SUGF=v; render(); }
function sugSort(L){
  return L.sort(function(a,b){
    var oa=sugOpen(a)?0:1, ob=sugOpen(b)?0:1; if(oa!==ob) return oa-ob;
    var pa=SUGPRI[str(a.prio)], pb=SUGPRI[str(b.prio)];
    if(pa==null) pa=2; if(pb==null) pb=2;
    if(pa!==pb) return pa-pb;
    return str(b.date).localeCompare(str(a.date));
  });
}
function sugList(){
  return sugSort((ST.suggestions||[]).filter(function(x){
    if(SUGF==='open' && !sugOpen(x)) return false;
    if(SUGF==='done' && sugOpen(x)) return false;
    return match(x,['title','body','page','kind','reply']);
  }));
}
function scrSug(){
  if(!ST.suggestions) ST.suggestions=[];
  var A=ST.suggestions;
  var nO=A.filter(sugOpen).length,
      nP=A.filter(function(x){ return sugSt(x)==='قيد التنفيذ'; }).length,
      nD=A.filter(function(x){ return sugSt(x)==='منجز'; }).length,
      nU=A.filter(function(x){ return sugOpen(x) && str(x.prio)==='عاجلة'; }).length;
  var h=backBar()+'<div class="grid">'
    + kpi('مفتوحة', nO, nO?'amb':'', nP?(nP+' قيد التنفيذ'):null, 'idea')
    + kpi('عاجلة', nU, nU?'neg':'', null, 'bolt')
    + kpi('منجزة', nD, nD?'pos':'', null, 'task')
    + '</div>';
  if(canAdd()) h+='<div class="cta" style="margin-bottom:12px">'
    + '<button class="btn" onclick="openM(\'sug\')">'+svg('edit')+'اقتراح جديد</button>'
    + (nO?('<button class="btn g" onclick="sugCopy()">'+svg('send')+'نسخ المفتوحة</button>'):'')
    + '</div>';
  h+='<div class="seg">'
    + [['open','المفتوحة'],['done','المغلقة'],['all','الكل']].map(function(s){
        return '<button class="'+(SUGF===s[0]?'on':'')+'" onclick="sugSetF(\''+s[0]+'\')">'+s[1]+'</button>';
      }).join('')
    + '</div>' + searchBar('ابحث في الاقتراحات…',false);
  var L=sugList();
  h+=sec('الاقتراحات', L.length+' اقتراح', null, null, 'idea');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY?'لا يوجد اقتراحات مطابقة':(SUGF==='open'?'لا يوجد اقتراحات مفتوحة':'لا يوجد اقتراحات'))
    + '</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var st=sugSt(x), c=sugClr(st), pr=str(x.prio)||'عادية';
    var meta=[str(x.kind)||'تعديل', str(x.page)||'عام', x.date?dmy(x.date):''].filter(String).join(' · ');
    var bd=str(x.body).trim(); if(bd.length>120) bd=bd.slice(0,120)+'…';
    return '<button class="r" type="button" onclick="sugMenu(\''+esc(x.id)+'\')">'
      + '<div class="chip" style="color:'+c+';background:color-mix(in srgb,'+c+' 14%,transparent)">'
      +   svg(sugIc(str(x.kind)))+'</div>'
      + '<div class="m"><div class="t">'+esc(str(x.title)||'—')+'</div>'
      +   '<div class="s">'+esc(meta)+'</div>'
      +   (bd?('<div class="s" style="margin-top:3px;white-space:normal;line-height:1.65">'+esc(bd)+'</div>'):'')
      + '</div>'
      + '<div class="x"><div class="a" style="color:'+c+';font-size:12.5px">'+esc(st)+'</div>'
      +   '<div class="s"'+(pr==='عاجلة'?' style="color:var(--red);font-weight:700"':'')+'>'+esc(pr)+'</div></div>'
      + '</button>';
  }).join('')+'</div></div>';
}
function sugMenu(id){
  var x=findRec('sug',id); if(!x) return;
  var st=sugSt(x), can=canEdit();
  $('modal').innerHTML='<h3>'+esc(str(x.title)||'اقتراح')+'</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'
    +   esc([str(x.kind)||'تعديل', str(x.page)||'عام', str(x.prio)||'عادية', x.date?dmy(x.date):''].filter(String).join(' · '))
    + '</div>'
    + (str(x.body)?('<div style="font-size:14px;line-height:1.9;white-space:pre-wrap;background:var(--card2);'
        + 'border:1px solid var(--line);border-radius:12px;padding:11px 13px;margin-bottom:12px">'+esc(str(x.body))+'</div>'):'')
    + (str(x.reply)?('<div style="font-size:13px;line-height:1.85;white-space:pre-wrap;border-inline-start:3px solid var(--grn);'
        + 'padding:4px 11px;margin-bottom:12px"><b>ملاحظة التنفيذ</b><br>'+esc(str(x.reply))+'</div>'):'')
    + (can?('<div class="fld"><label>الحالة</label><div class="chps">'+SUGSTS.map(function(s){
        return '<button type="button" class="chp" onclick="sugSet(\''+esc(id)+'\',\''+s+'\')"'
          + (s===st?' style="background:var(--nav);border-color:var(--nav);color:var(--navInk)"':'')+'>'+esc(s)+'</button>';
      }).join('')+'</div></div>'):'')
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden;margin-top:10px">'
    + '<button onclick="sugCopy(\''+esc(id)+'\')">'+svg('send')+'<span>نسخ النص</span></button>'
    + (can?('<button onclick="closeM();openM(\'sug\',\''+esc(id)+'\')">'+svg('edit')+'<span>تعديل</span></button>'
       + '<button onclick="closeM();del(\'sug\',\''+esc(id)+'\')" style="color:var(--red)">'+svg('del')+'<span>حذف</span></button>'):'')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function sugSet(id,s){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var o=findRec('sug',id); if(!o) return;
  if(sugSt(o)===s){ closeM(); return; }
  var rec=JSON.parse(JSON.stringify(o)); rec.status=s;
  undoPush({act:'update',key:'sug',id:rec.id,rec:JSON.parse(JSON.stringify(o)),lab:'تعديل حالة اقتراح'});
  localUpd('sug',rec); closeM(); render(); enqueue('sug','update',rec);
  toast('الحالة: '+s+' ✓');
}
function sugTxt(x,i){
  var head=(i!=null?((i+1)+') '):'')+'['+[str(x.prio)||'عادية', str(x.kind)||'تعديل', str(x.page)||'عام'].join(' · ')+'] '
    + str(x.title);
  var b=str(x.body).trim();
  return head
    + (b?('\n'+b.split('\n').map(function(l){ return '   '+l; }).join('\n')):'')
    + (sugSt(x)!=='جديد'?('\n   الحالة: '+sugSt(x)):'');
}
function sugCopy(id){
  var txt;
  if(id){ var x=findRec('sug',id); if(!x) return; txt='اقتراح تطويري — دفتر المعمل\n\n'+sugTxt(x); }
  else {
    var L=sugSort((ST.suggestions||[]).filter(sugOpen));
    if(!L.length){ toast('لا يوجد اقتراحات مفتوحة'); return; }
    txt='اقتراحات تطويرية — دفتر المعمل ('+dmy(today())+')\n\n'
      + L.map(function(x,i){ return sugTxt(x,i); }).join('\n\n');
  }
  xpClip(txt);
}
function xpClip(txt){
  function fb(){
    $('modal').innerHTML='<h3>انسخ النص</h3>'
      + '<textarea id="clipT" rows="12" style="width:100%;font-size:13px;line-height:1.7" readonly>'+esc(txt)+'</textarea>'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
    $('modal').className=''; $('mask').style.display='flex';
    setTimeout(function(){ var t=$('clipT'); if(t){ t.focus(); t.select(); } },80);
  }
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ closeM(); toast('نُسخ النص ✓'); })
        .catch(function(){ fb(); });
      return;
    }
  }catch(e){}
  try{
    var ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    var ok=document.execCommand('copy'); document.body.removeChild(ta);
    if(ok){ closeM(); toast('نُسخ النص ✓'); return; }
  }catch(e2){}
  fb();
}

/* ═════════════════ النسخ الاحتياطية ═════════════════ */
/* كل يوم الساعة ٢ الفجر يُحفظ ملف كامل من الجدول بمجلّد بالدرايف،
   اسمه فيه التاريخ والساعة. منخلّي آخر ٣٠ نسخة.
   وقت الرجوع منورّي أول شيء لن يُفقد بالضبط. */
var BK = { load:0, auto:false, keep:30, hour:2, items:null, err:'', diff:null, target:null, need:0 };

function bkSub(){
  if(!BK.items) return 'حماية بياناتك';
  return (BK.auto?'يعمل · ':'متوقف · ')+BK.items.length+' نسخة';
}
function bkWhen(ms){
  var d=new Date(Number(ms)||0);
  var z=function(n){ return (n<10?'0':'')+n; };
  return z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear()+' — '+z(d.getHours())+':'+z(d.getMinutes());
}
/* «تلقائي» / «يدوي» / «قبل الرجوع» — آخر مقطع من الاسم */
function bkTag(name){
  var p=str(name).split('—');
  return p.length>2 ? str(p[p.length-1]).trim() : '';
}

function bkLoad(force){
  if(BK.load===2 && !force) return;
  BK.load=1; BK.err='';
  google.script.run
    .withSuccessHandler(function(j){
      var o=JSON.parse(j);
      BK.load=2; BK.auto=!!o.auto; BK.keep=o.keep; BK.hour=o.hour; BK.items=o.items||[];
      BK.need=o.needAuth?1:0;
      if(VIEW==='bk') renderBody();
    })
    .withFailureHandler(function(e){
      BK.load=3; BK.err=(e&&e.message)?e.message:String(e);
      if(isAuthErr(BK.err)) BK.need=1;
      if(VIEW==='bk') renderBody();
    })
    .bkList(PIN);
}

/* رسايل جوجل عن الأذونات بتجي بلغة حساب جوجل — ألماني، إنكليزي، أي شيء.
   فما نعتمد على اللغة، نعتمد على الكلمات التي بتضل نفسها. */
function isAuthErr(m){
  m=str(m);
  return /Berechtigung|permission|PERMISSION|authoriz|Autoris|scriptapp|drive\.google\.com\/auth|auth\/drive|script\.scriptapp/i.test(m);
}

/* بطاقة واحدة تشرح لا يجب يعمل — بدل لا نرميلو رسالة جوجل بالألماني */
function bkAuthCard(){ return ''; }

/* خطوة واحدة برقمها */


function scrBk(){
  if(BK.load===0){ bkLoad(); }
  var h = backBar();

  if(BK.load===3){
    if(isAuthErr(BK.err)) return h + bkAuthCard();
    return h + '<div class="card pad"><div class="empty">لم أتمكن من الوصول إلى النسخ<br><span '
      + 'style="font-size:12px;opacity:.8">'+esc(BK.err)+'</span></div>'
      + '<button class="btn" onclick="bkLoad(1)">حاول مرة أخرى</button></div>';
  }
  if(BK.load!==2){
    return h + '<div class="card pad"><div class="empty"> جارٍ جلب النسخ…</div></div>';
  }

  if(BK.need) h += bkAuthCard();

  h += ''
    + sec('النسخ المحفوظة', BK.items.length+' نسخة',null,null,'sheet')
    + '<div class="card pad"><button class="btn" onclick="bkSaveNow()">احفظ نسخة الآن</button></div>';

  if(!BK.items.length){
    h += '<div class="empty">لا يوجد ولا نسخة بعد</div>';
    return h;
  }

  h += '<div class="card">'
    + BK.items.map(function(x,i){
        var tg=bkTag(x.name);
        return '<div class="r">'
          + '<div class="chip">'+svg('cloud')+'</div>'
          + '<div class="m">'
          +   '<div class="t">'+esc(bkWhen(x.when))+'</div>'
          +   '<div class="s">'+(i===0?'الأحدث · ':'')+esc(tg||'نسخة')+'</div>'
          + '</div>'
          + '<div class="x" style="display:flex;gap:6px;flex-shrink:0">'
          +   '<button class="bkb on" onclick="bkPreview(\''+esc(x.id)+'\')">استعادة</button>'
          +   '<button class="bkb" onclick="bkDown(\''+esc(x.id)+'\')">تنزيل</button>'
          + '</div></div>';
      }).join('')
    + '</div>'
    ;
  return h;
}

function bkFail(e){
  var m=(e&&e.message)?e.message:String(e);
  if(isAuthErr(m)){ BK.need=1; BK.load=2; renderBody();
    toast('ينقصه إذن — اقرأ الخطوات أعلاه'); return; }
  fail(e);
}



function bkSaveNow(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); bkLoad(1); toast('حُفظت نسخة'); })
    .withFailureHandler(function(e){ busy(false); bkFail(e); })
    .bkNow(PIN);
}

/* ─── لن يتغيّر لو رجعنا؟ ─── */
function bkPreview(id){
  BK.target=id; BK.diff=null;
  busy(true);
  google.script.run
    .withSuccessHandler(function(j){ busy(false); BK.diff=JSON.parse(j); bkShowDiff(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .bkDiff(PIN, id);
}

function bkGroup(title, arr, n, color){
  if(!n) return '';
  var more = n>arr.length ? ('<div class="rws" style="margin-top:6px">و'+(n-arr.length)+' غيرها…</div>') : '';
  return '<div style="margin-bottom:10px">'
    + '<div style="font-size:12px;font-weight:800;color:'+color+';margin-bottom:5px">'
    +   esc(title)+' — '+n+'</div>'
    + arr.map(function(t){
        return '<div class="rws" style="padding:3px 0;border-bottom:1px solid var(--line)">'
          + esc(t)+'</div>'; }).join('')
    + more + '</div>';
}

function bkShowDiff(){
  var D=BK.diff, t=D.total;
  var none = !t.gone && !t.back && !t.changed;
  var head = '<h3>الرجوع لنسخة ' + esc(bkWhen(D.when)) + '</h3>';

  var body;
  if(none){
    body = '<div class="empty">لا يوجد أي فرق بين دفترك الآن وهذه النسخة ✓<br>'
      + '<span style="font-size:12px;opacity:.8">الرجوع لن يغيّر شيئاً.</span></div>';
  } else {
    body = '<div class="prange" style="margin:-10px 0 12px">'
      + 'هذه كل الفروقات. اقرأها جيداً قبل الموافقة.</div>'
      + '<div style="background:var(--card2);border:1px solid var(--line);border-radius:10px;'
      +   'padding:10px;margin-bottom:12px;font-size:13px;line-height:2">'
      + (t.gone    ? '<div><b style="color:var(--red)">'+t.gone+'</b> سجلاً أُضيفت بعد النسخة — سوف <b>تُحذف</b></div>':'')
      + (t.changed ? '<div><b style="color:var(--amb)">'+t.changed+'</b> سجلاً عُدّلت — سوف <b>تعود إلى قيمها القديمة</b></div>':'')
      + (t.back    ? '<div><b style="color:var(--grn)">'+t.back+'</b> سجلاً كانت محذوفة — سوف <b>تعود</b></div>':'')
      + '</div>'
      + D.sheets.map(function(sh){
          return '<div style="background:var(--card2);border:1px solid var(--line);'
            + 'border-radius:10px;padding:10px;margin-bottom:8px">'
            + '<div style="font-size:13px;font-weight:800;margin-bottom:8px">'+esc(sh.name)+'</div>'
            + bkGroup('ستُحذف', sh.gone, sh.goneN, 'var(--red)')
            + bkGroup('ستعود إلى قيمها القديمة', sh.chg, sh.chgN, 'var(--amb)')
            + bkGroup('ستعود بعد أن كانت محذوفة', sh.back, sh.backN, 'var(--grn)')
            + '</div>';
        }).join('');
  }

  $('modal').innerHTML = head + body
    + '<div class="fhint" style="margin-bottom:10px">صفحة الإعدادات لا تُمسّ — مفتاح المساعد '
    + 'والألوان تبقى كما هي. وقبل الاستعادة نحفظ نسخة احتياطية من وضعك الحالي، '
    + 'فحتى لو ندمت يمكنك التراجع.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn'+(none?' g':'')+'" onclick="bkDoRestore()">'
    + (none?'استعادة دون تغيير':'استعد هذه النسخة')+'</button></div>';
  $('mask').style.display='flex';
}

function bkDoRestore(){
  if(!BK.target) return;
  if(!window.confirm('هل أنت متأكد أنك تريد الاستعادة؟\nنحفظ نسخة احتياطية من وضعك الحالي قبلها.')) return;
  closeM(); busy(true);
  google.script.run
    .withSuccessHandler(function(j){
      var r=JSON.parse(j);
      google.script.run
        .withSuccessHandler(function(js){
          busy(false); ST=JSON.parse(js); BK.load=0; BK.diff=null; BK.target=null;
          render(); toast('استُعيدت النسخة — وحُفظت النسخة الاحتياطية');
        })
        .withFailureHandler(function(e){ busy(false); fail(e); })
        .getState(PIN);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .bkRestore(PIN, BK.target);
}

/* ═════════════════ المساعد الذكي ═════════════════ */
var AIMSG = [];        /* {r:'u'|'a'|'e', t:'...'} */
var AIBUSY = false;
var AICHIPS = [
  ['حلّل لي وضع المعمل الآن — السيولة والربح والمخاطر','حلّل وضعي'],
  ['ما الذي يجب أن أنتبه إليه في هذه الفترة؟ أي بيعة خاسرة، أي مادة ستنفد، أي قسط أو زبون متأخر','ما الذي يجب أن أنتبه إليه'],
  ['ساعدني بالتسعير — ما سعر البيع المناسب للدزينة حسب كلفتي؟','ساعدني بالتسعير'],
  ['احسب لي كلفة الدزينة حسب أسعار الخيط والمصاريف المسجّلة','احسب لي الكلفة'],
  ['افرز لي المصاريف حسب نوعها، وأخبرني ما المصاريف التي بلا تصنيف وما التصنيف المقترح لكل منها','افرز لي المصاريف'],
  ['رتّب لي مهامي حسب الأولوية والاستحقاق، وأخبرني ماذا يجب أن أعمل اليوم','رتّب مهامي'],
  ['جهّز لي عملية: ','جهّز لي عملية'],
  ['من الزبائن الذين عليهم ذمم، وكم المبلغ؟','ذمم الزبائن'],
  ['ما البيعة الأكثر ربحاً وما الأقل؟','أفضل وأسوأ بيعة']
];
function scrAi(){
  if(!ST.aiOn) return scrAiSetup();
  AIACT={};
  var body = AIMSG.length
    ? AIMSG.map(function(m,i){
        if(m.r!=='a') return '<div class="aim '+m.r+'">'+esc(m.t)+'</div>';
        var sp=aiSplit(m.t);
        var h='<div class="aim a">'+esc(sp.t)+'</div>';
        if(sp.a){
          AIACT[i]=sp.a;
          h+='<div class="aiact"><button type="button" onclick="aiRun('+i+')">'
           + svg('bolt',2)+'<span>'+esc(sp.a.lab)+'</span></button>'
           + '<div class="aihint">تُفتح لك النافذة معبّأة — راجعها واحفظ</div></div>';
        }
        return h;
      }).join('')
    : '<div class="aim a">أهلاً 👋 أنا مساعدك بدفتر المعمل.\n'
      + 'لديّ كل أرقامك — الوارد والمصاريف والمبيعات والمخزون والامبلاج والمهام.\n'
      + 'اسألني عن أي شيء، أو اضغط على أحد الاقتراحات في الأسفل.</div>';
  if(AIBUSY) body += '<div class="aim a"><span class="aidot"></span>'
                   + '<span class="aidot"></span><span class="aidot"></span></div>';
  var chips = AICHIPS.map(function(c,i){
    return '<button class="aichip" onclick="aiChip('+i+')">'+esc(c[1])+'</button>';
  }).join('');
  return backBar()
   + sec('المساعد', AIMSG.length?(Math.ceil(AIMSG.length/2)+' سؤال'):'جاهز',null,null,'ai')
   + '<div class="card pad"><div class="aiw" id="aiw">'+body+'</div>'
   + '<div class="aibar">'
   +   '<textarea id="aiq" placeholder="اكتب سؤالك…" oninput="aiGrow(this)"></textarea>'
   +   '<button onclick="aiSend()"'+(AIBUSY?' disabled':'')+'>'+svg('send',2)+'</button>'
   + '</div></div>'
   + sec('اقتراحات',null,null,null,'bolt')
   + '<div class="card pad"><div class="aichips">'+chips+'</div></div>'
   + (AIMSG.length
      ? '<div class="card"><div class="menu">'
        + '<button onclick="aiClear()">'+svg('del')+'<span>مسح المحادثة</span></button>'
        + '</div></div>'
      : '')
   + '<div class="prange" style="margin-top:14px;text-align:center;line-height:1.9">'
   + 'يقرأ المساعد أرقامك من الدفتر ويجيب عنها.<br>'
   + 'ويمكنك أن تقول له «سجّل دفعة من معاذ ٢٠٠ دولار» فيجهّز لك زراً يفتح النافذة معبّأة.<br>'
   + 'دقّق دائماً في أي رقم قبل أن تعتمد عليه في قرار.</div>';
}
function scrAiSetup(){
  return backBar()
   + sec('تفعيل المساعد','خطوة واحدة',null,null,'ai')
   + '<div class="card pad" style="font-size:13px;line-height:2;color:var(--mut)">'
   + '<div style="color:var(--ink);font-weight:700;margin-bottom:8px">ماذا يفعل المساعد؟</div>'
   + 'يجيبك عن أرقامك · يحلّل وينبّهك · يساعدك في التسعير · '
   + 'يحسب لك الكلف · يفرز لك المصاريف حسب نوعها · يرتّب لك مهامك.'
   + '<div style="color:var(--ink);font-weight:700;margin:14px 0 8px">كيف تفعّله؟</div>'
   + '١. افتح <bdi dir="ltr">platform.openai.com/api-keys</bdi> وسجّل دخول بحسابك.<br>'
   + '٢. اضغط <b>Create new secret key</b> وانسخ المفتاح فوراً — لن يظهر لك مرة أخرى.<br>'
   + '٣. انسخ المفتاح والصقه في الأسفل.'
   + '<div class="fld" style="margin-top:14px"><label>مفتاح OpenAI</label>'
   + '<input id="aiKey" type="text" dir="ltr" autocomplete="off" placeholder="sk-…"></div>'
   + '<button class="btn" onclick="aiSaveKey()">حفظ وتجربة</button>'
   + '<div class="fhint">يُحفظ المفتاح في الخادم — ولا يظهر على الجهاز أبداً.</div>'
   + '</div>';
}
/* ═══ عمليات جاهزة من المساعد ═══
   المساعد بيحط سطر أخير [[ACT]]{...} فيه العملية. منفصله عن النص،
   منفحصه (نوع معروف + حقول معروفة فقط)، ومنعمل منه زر.
   لا نحفظ شيء تلقائياً أبداً — الزر يفتح النافذة والمستخدم يأكّد. */
function aiSplit(t){
  var s=str(t), i=s.indexOf('[[ACT]]');
  if(i<0) return {t:s, a:null};
  var head=s.slice(0,i).trim(), tail=s.slice(i+7).trim();
  var o=null;
  try{
    /* منقص عند آخر قوس حتى أي كلام زايد بعده لا يكسر التحليل */
    var j=tail.lastIndexOf('}');
    if(j>0) o=JSON.parse(tail.slice(0,j+1));
  }catch(e){ o=null; }
  var act=aiActOk(o);
  return { t:(head||s.slice(0,i)), a:act };
}
function aiActOk(o){
  if(!o || typeof o!=='object') return null;
  var key=str(o.key).trim();
  var F=FORMS[key];
  if(!F) return null;
  if(!canAdd()) return null;
  var ok={}, src=(o.rec&&typeof o.rec==='object')?o.rec:{};
  F.f.forEach(function(f){
    var v=src[f.k];
    if(v==null || v==='') return;
    if(typeof v==='object') return;
    ok[f.k]=String(v);
  });
  if(!Object.keys(ok).length) return null;
  return { key:key, lab:(str(o.lab).trim()||F.title), rec:ok };
}
var AIACT = {};        /* رقم الرسالة → العملية */
function aiRun(i){
  var a=AIACT[i]; if(!a){ toast('العملية لم تعد جاهزة'); return; }
  openM(a.key, null, a.rec);
}
function aiGrow(t){ t.style.height='auto'; t.style.height=Math.min(t.scrollHeight,130)+'px'; }
function aiChip(i){
  var q=AICHIPS[i]; if(!q) return;
  aiAsk(q[0]);
}
function aiSend(){
  var t=$('aiq'); if(!t) return;
  var q=String(t.value||'').trim();
  if(!q){ toast('اكتب سؤالك أولاً'); return; }
  t.value=''; aiGrow(t);
  aiAsk(q);
}
function aiAsk(q){
  if(AIBUSY){ toast('ما زال  يفكّر…'); return; }
  AIMSG.push({r:'u',t:q});
  AIBUSY=true; renderBody(); aiScroll();
  var hist = AIMSG.filter(function(m){ return m.r!=='e'; })
                  .slice(-7,-1)
                  .map(function(m){ return { r:(m.r==='u'?'me':'ai'), t:m.t }; });
  google.script.run
    .withSuccessHandler(function(res){
      AIBUSY=false;
      var o; try{ o=JSON.parse(res); }catch(e){ o={err:'BAD'}; }
      if(o && o.model) ST.aiModel=o.model;
      if(o && o.text) AIMSG.push({r:'a',t:o.text});
      else AIMSG.push({r:'e',t:aiErrMsg(o&&o.err)});
      renderBody(); aiScroll();
    })
    .withFailureHandler(function(e){
      AIBUSY=false;
      AIMSG.push({r:'e',t:'لم يصل الجواب: '+((e&&e.message)?e.message:String(e))});
      renderBody(); aiScroll();
    })
    .askAI(PIN,q,JSON.stringify(hist));
}
function aiErrMsg(k){
  if(k==='NOKEY')  return 'لا يوجد مفتاح مفعّل. اذهب إلى الإعدادات وأضف مفتاحاً OpenAI.';
  if(k==='BADKEY') return 'المفتاح مرفوض — تأكد أنك نسخته كاملاً من AI Studio.';
  if(k==='QUOTA')  return 'انتهى رصيد اليوم المجاني من الأسئلة. حاول غداً.';
  /* السيرفر يرجّع سبب مكتوب — منعرضه كما هو بدل جملة عامة لا تفيد */
  var t=str(k).trim();
  return t ? t : 'لم أتمكن من الإجابة الآن. حاول بعد قليل.';
}
function aiScroll(){
  setTimeout(function(){
    var w=$('aiw'); if(w) window.scrollTo(0,document.body.scrollHeight);
  },60);
}
function aiClear(){ AIMSG=[]; renderBody(); }
/* ═══ الوسيط السريع ═══ */

/* ══════════════════════════════════════════════════════════════
   شريط المقترحات الموحّد — قائمة وحدة تنكبس، مرتّبة حسب الأكثر
   استخداماً، وأي قيمة جديدة تنكتب تنضاف للقائمة تلقائياً.
   ══════════════════════════════════════════════════════════════ */
var PB={};
function pbRank(list){
  return list.slice().sort(function(a,b){
    var d=(Number(b[1])||0)-(Number(a[1])||0);
    if(d) return d;
    return String(a[0]).localeCompare(String(b[0]),'ar');
  });
}
function pbCount(getter){
  var c={}, i, out=[];
  try{ getter(function(v){ v=str(v).trim(); if(v) c[v]=(c[v]||0)+1; }); }catch(e){}
  for(i in c) out.push([i,c[i],'']);
  return pbRank(out);
}
function pbCusts(){
  var base=pbCount(function(add){
    (ST.sales||[]).forEach(function(x){ add(x.customer); });
    (ST.payments||[]).forEach(function(x){ add(x.customer); });
  });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (customers()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbItems(){
  return pbCount(function(add){
    (ST.sales||[]).forEach(function(x){
      var ln=saleLines(x);
      if(ln.length) ln.forEach(function(l){ add(l.item); });
      else add(x.item);
    });
  });
}
function pbCosts(){
  var out=[];
  (ST.costs||[]).forEach(function(c){
    if(!(Number(c.total)>0)) return;
    var v=CPACK?costWith(c):costNoPack(c);
    out.push([r4(v), 0, str(c.name)||'كلفة']);
  });
  return out;
}
function pbMake(id, val, opts, label, cb, numeric){
  PB[id]={o:opts||[], l:label||'', cb:cb||'', n:numeric?1:0, v:str(val)};
  var shown = str(val) ? esc(str(val)) : ('اختر '+esc(label));
  return '<button type="button" class="pbar'+(str(val)?'':' ph')+'" id="pbb_'+id+'" '
    + 'onclick="pbTog(\''+id+'\')"><span id="pbt_'+id+'">'+shown+'</span><i>▼</i></button>'
    + '<div class="pbl" id="pbl_'+id+'">'
    +   '<button type="button" class="pbcl" onclick="pbShut()">إغلاق ✕</button>'
    +   '<input type="text" class="pbq" id="pbq_'+id+'" autocomplete="off" '
    +     (numeric?'inputmode="decimal" ':'')
    +     'placeholder="ابحث أو اكتب قيمة جديدة" oninput="pbFill(\''+id+'\')"'
    +     ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();pbTake(\''+id+'\');}">'
    +   '<div class="pbo" id="pbo_'+id+'"></div></div>';
}
function pbVal(id){ return (PB[id]||{}).v||''; }
/* شريط بحقل مخفي — حتى يقرأه الحفظ متل أي حقل */
function pbFld(k, v, opts, label, cb){
  var id='f_'+k;
  return '<input type="hidden" data-k="'+esc(k)+'" id="pbh_'+id+'" value="'+esc(str(v))+'">'
    + pbMake(id, v, opts, label, cb||'');
}
function pbMerch(){
  var base=pbCount(function(add){
    (ST.yarnInv||[]).forEach(function(x){ add(x.merchant); });
    (ST.merchPays||[]).forEach(function(x){ add(x.merchant); });
  });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (merchNames()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbShops(){
  var base=pbCount(function(add){ (ST.packing||[]).forEach(function(x){ add(x.shop); }); });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (shopNames()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbMeth(){
  var base=pbCount(function(add){
    (ST.payments||[]).forEach(function(x){ add(x.method); });
    (ST.capital||[]).forEach(function(x){ add(x.method); });
  });
  if(!base.length) base=[['كاش',0,''],['حوالة',0,''],['شيك',0,'']];
  return base;
}
function onCustPick(v){ try{ onCustChange({ value: str(v) }); }catch(e){} }
var PBOPEN='';
function pbShut(){
  var all=document.querySelectorAll('.pbl'), i;
  for(i=0;i<all.length;i++){ all[i].classList.remove('on'); all[i].style.display='none'; }
  var ar=document.querySelectorAll('.pbar i');
  for(i=0;i<ar.length;i++) ar[i].textContent='▼';
  PBOPEN='';
}
function pbTog(id){
  var e=$('pbl_'+id); if(!e) return;
  var vis=(e.style.display==='block');
  pbShut();
  if(vis) return;              /* كانت مفتوحة → انسكّرت وخلصنا */
  e.classList.add('on');
  e.style.display='block';
  PBOPEN=id;
  var b=$('pbb_'+id);
  if(b){ var ic=b.querySelector('i'); if(ic) ic.textContent='▲'; }
  pbFill(id);
  var q=$('pbq_'+id); if(q){ q.value=''; try{ q.focus(); }catch(e2){} }
}
/* ضغطة برّا القائمة بتسكّرها */
document.addEventListener('click', function(ev){
  if(!PBOPEN) return;
  var t=ev.target;
  while(t && t!==document.body){
    var id=t.id||'';
    if(id==='pbl_'+PBOPEN || id==='pbb_'+PBOPEN) return;
    t=t.parentNode;
  }
  pbShut();
}, true);
function pbFill(id){
  var P=PB[id]; if(!P) return;
  var qel=$('pbq_'+id), q=str(qel?qel.value:'').trim();
  var L=P.o.filter(function(r){
    return !q || String(r[0]).indexOf(q)>-1 || String(r[2]||'').indexOf(q)>-1; });
  var h=L.slice(0,60).map(function(r){
    var hot=Number(r[1])>0;
    return '<button type="button" onclick="pbSet(\''+id+'\',\''+esc(String(r[0])).replace(/'/g,"\\'")+'\')">'
      + (hot?'<b>':'')+esc(String(r[0]))+(hot?'</b>':'')
      + (r[2]?('<span class="sub">'+esc(String(r[2]))+'</span>'):'')
      + (hot?('<span class="sub">'+r[1]+'×</span>'):'')+'</button>';
  }).join('');
  var exact=false; L.forEach(function(r){ if(String(r[0])===q) exact=true; });
  if(q && !exact)
    h = '<button type="button" onclick="pbTake(\''+id+'\')"><b>+ استعمل «'+esc(q)+'»</b></button>' + h;
  if(!h) h='<button type="button" onclick="pbTog(\''+id+'\')">لا يوجد خيارات</button>';
  var box=$('pbo_'+id); if(box) box.innerHTML=h;
}
function pbTake(id){
  var qel=$('pbq_'+id), q=str(qel?qel.value:'').trim();
  if(!q){ pbTog(id); return; }
  var P=PB[id], has=false;
  if(P){ P.o.forEach(function(r){ if(String(r[0])===q) has=true; });
         if(!has) P.o.unshift([q,0,'جديد']); }
  pbSet(id,q);
}
/* قبل الحفظ: أي اسم مكتوب بخانة البحث وما انختار، منعتبره هو المختار */
function pbCommitAll(){
  for(var id in PB){
    var P=PB[id]; if(!P || !P.o || P.v) continue;
    var q=$('pbq_'+id); if(!q || !document.body.contains(q)) continue;
    if(str(q.value).trim()) { try{ pbTake(id); }catch(e){} }
  }
}
function pbSet(id,v){
  var P=PB[id]; if(!P) return;
  P.v=str(v);
  var t=$('pbt_'+id), b=$('pbb_'+id);
  if(t) t.textContent = P.v || ('اختر '+P.l);
  if(b){ if(P.v) b.classList.remove('ph'); else b.classList.add('ph'); }
  var hid=$('pbh_'+id); if(hid) hid.value=P.v;
  pbShut();
  if(P.cb){ try{ window[P.cb](P.v); }catch(e3){} }
}

/* ══════════════════════════════════════════════════════════════
   محرّر أنواع البيعة — عدة أنواع بنفس البيعة، لكل نوع كلفته وسعره
   ══════════════════════════════════════════════════════════════ */
var LN=[];
function saleLines(s){
  var t=str(s&&s.lines); if(!t) return [];
  try{ var a=JSON.parse(t); return (a&&a.length)?a:[]; }catch(e){ return []; }
}
function lnInit(rec){
  LN=[];
  var ex=saleLines(rec);
  if(ex.length){
    ex.forEach(function(l){ LN.push({item:str(l.item), doz:numOf(l.doz),
      cost:numOf(l.cost), price:numOf(l.price), clr:str(l.clr), wg:numOf(l.wg)}); });
  } else if(rec && (str(rec.item)||rec.dozens!=null||rec.price!=null)){
    LN.push({item:str(rec.item), doz:numOf(rec.dozens), cost:numOf(rec.cost), price:numOf(rec.price)});
  } else {
    LN.push({item:'', doz:null, cost:null, price:null});
  }
}
function lnAdd(){ LN.push({item:'', doz:null, cost:null, price:null}); lnRender(); }
function lnDel(i){ if(LN.length<2){ toast('يلزم نوع واحد على الأقل'); return; } LN.splice(i,1); lnRender(); }
function lnSet(i,k,v){
  if(!LN[i]) return;
  LN[i][k] = (k==='item'||k==='clr') ? str(v) : parseNum(str(v));
  lnTot();
}
function lnSums(){
  var dz=0, val=0, cst=0, any=0;
  LN.forEach(function(l){
    var d=Number(l.doz)||0; if(!d) return;
    any=1; dz+=d;
    if(l.price!=null) val+=d*Number(l.price);
    if(l.cost!=null)  cst+=d*Number(l.cost);
  });
  return { dz:r2(dz), val:r2(val), cst:r2(cst), prof:r2(val-cst), any:any };
}
function lnTot(){
  var S=lnSums(), el=$('lnSum');
  if(el) el.innerHTML='إجمالي الدزينات: <b>'+qty(S.dz)+'</b>'
    + ' · قيمة البيعة: <b>'+usd(S.val)+'</b>'
    + ' · الكلفة: <b>'+usd(S.cst)+'</b>'
    + ' · الربح المتوقّع: <b>'+usd(S.prof)+'</b>';
}
function lnRender(){
  var box=$('lnBox'); if(!box) return;
  pbShut();
  var items=pbItems(), costs=pbCosts();
  box.innerHTML = LN.map(function(l,i){
    return '<div class="lnr">'
     + '<div class="lnh"><b>نوع '+(i+1)+'</b>'
     +   (LN.length>1?('<button type="button" class="lnx" onclick="lnDel('+i+')">×</button>'):'')
     + '</div>'
     + pbMake('ln'+i+'i', l.item, items, 'النوع', 'lnPick'+i)
     + '<div class="lng">'
     +   '<div><label>دزينات</label><input type="text" inputmode="decimal" value="'
     +     esc(l.doz==null?'':l.doz)+'" oninput="lnSet('+i+',\'doz\',this.value)"></div>'
     +   '<div><label>كلفة $</label><input type="text" inputmode="decimal" id="lnc'+i+'" value="'
     +     esc(l.cost==null?'':l.cost)+'" oninput="lnSet('+i+',\'cost\',this.value)"></div>'
     +   '<div><label>سعر $</label><input type="text" inputmode="decimal" value="'
     +     esc(l.price==null?'':l.price)+'" oninput="lnSet('+i+',\'price\',this.value)"></div>'
     + '</div>'
     + '<div class="lng" style="grid-template-columns:1fr 1fr">'
     +   '<div><label>لون الخيط</label><select onchange="lnSet('+i+',\'clr\',this.value)">'
     +     ['','أبيض','ملون','أسود'].map(function(c){
             var au=YCN[ycOfText(l.item)];
             return '<option value="'+c+'"'+((str(l.clr)===c)?' selected':'')+'>'
               + (c||(au?('تلقائي: '+au):'—'))+'</option>'; }).join('')
     +   '</select></div>'
     +   '<div><label>وزن الدزينة غ</label><input type="text" inputmode="decimal" value="'
     +     esc(l.wg==null?'':l.wg)+'" placeholder="'+(ycWeight(l.item)||'')+'" oninput="lnSet('+i+',\'wg\',this.value)"></div>'
     + '</div>'
     + (costs.length?('<div style="margin-top:6px">'
         + pbMake('ln'+i+'c','',costs,'كلفة محفوظة','lnCostCb'+i,1)+'</div>'):'')
     + '</div>';
  }).join('')
   + '<button type="button" class="btn g lnadd" onclick="lnAdd()">+ أضف نوع آخر</button>'
   + '<div class="lnsum" id="lnSum"></div>';
  LN.forEach(function(l,i){
    window['lnPick'+i]=function(v){ if(LN[i]){ LN[i].item=str(v); lnTot(); } };
    window['lnCostCb'+i]=function(v){
      if(!LN[i]) return;
      LN[i].cost=parseNum(str(v));
      var el=$('lnc'+i); if(el) el.value=str(v);
      lnTot();
    };
  });
  lnTot();
}

function tgLinkMe(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(!(o&&o.code)){ window.alert('تعذّر إنشاء رمز الربط'); return; }
      if(o.link){
        try{ window.open(o.link,'_blank'); }catch(e2){}
        $('modal').innerHTML='<h3>ربط بالتيليغرام</h3>'
         + '<div style="font-size:13.5px;line-height:1.95;margin-bottom:14px">'
         +   'فتحنا لك محادثة البوت. اضغط <b>Start</b> وسيرتبط حسابك تلقائياً.'
         + '</div>'
         + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:10px">'
         +   'إذا لم تُفتح المحادثة، افتح <b><bdi dir="ltr">'+esc(str(o.bot))+'</bdi></b> '
         +   'بتيليغرام وأرسل هذا الرمز:'
         + '</div>'
         + '<div style="font-size:30px;font-weight:800;text-align:center;letter-spacing:7px;'
         +   'direction:ltr;margin:6px 0 14px">'+esc(o.code)+'</div>'
         + '<div class="fhint">الرمز صالح ربع ساعة.</div>'
         + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
        $('mask').style.display='flex';
      } else {
        window.alert('رمز الربط: '+o.code);
      }
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgCode(PIN);
}
function tgRelayOpen(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o.err){ window.alert(o.err); return; }
      tgRelayShow(o);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgRelayInfo(PIN);
}
function tgRelayShow(o){
  var h='<h3>الوسيط السريع</h3>'
   + '<div style="font-size:13px;line-height:1.95;color:var(--mut);margin-bottom:14px">'
   +   '<b style="color:var(--ink)">١.</b> افتح <bdi dir="ltr">dash.cloudflare.com</bdi> وسجّل حساب مجاني (بلا بطاقة).<br>'
   +   '<b style="color:var(--ink)">٢.</b> من القائمة: Workers &amp; Pages ← Create ← Start with Hello World ← Deploy.<br>'
   +   '<b style="color:var(--ink)">٣.</b> اضغط Edit code، امسح كل الموجود، والصق الكود تحت، ثم Deploy.<br>'
   +   '<b style="color:var(--ink)">٤.</b> انسخ رابط الوركر (ينتهي بـ <bdi dir="ltr">.workers.dev</bdi>) والصقه بالأسفل.'
   + '</div>'
   + '<div class="fld"><label>كود الوسيط — انسخه كما هو</label>'
   + '<textarea id="tgCode" readonly style="height:180px;direction:ltr;text-align:left;'
   +   'font-family:ui-monospace,Menlo,monospace;font-size:11.5px">'+esc(str(o.code))+'</textarea></div>'
   + '<button class="btn g" style="width:100%" onclick="tgCopyCode()">نسخ الكود</button>'
   + '<div class="fld" style="margin-top:16px"><label>رابط الوركر</label>'
   + '<input id="tgRelayUrl" type="text" dir="ltr" autocomplete="off" '
   +   'placeholder="https://xxx.workers.dev" value="'+esc(str(o.relay))+'"></div>'
   + '<div class="mact"><button class="btn" onclick="tgRelaySave()">فعّل الوسيط</button>'
   + '<button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').innerHTML=h;
  $('mask').style.display='flex';
}
function tgCopyCode(){
  var t=$('tgCode'); if(!t) return;
  try{ t.select(); t.setSelectionRange(0,999999); document.execCommand('copy'); toast('انتُسخ الكود ✓'); }
  catch(e){ toast('حدّد الكود وانسخه يدوياً'); }
}
function tgRelaySave(){
  var el=$('tgRelayUrl'); var v=el?String(el.value||'').trim():'';
  if(!v){ toast('الصق رابط الوركر أولاً'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o.err){ window.alert(o.err); return; }
      ST.tgRelay=v; closeM(); render();
      window.alert('✔ الوسيط مفعّل.\n\nجرّب إرسال أمر إلى البوت — يُفترض أن يردّ خلال ثوانٍ دون توقف.');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgHookRelay(PIN, v);
}
function tgMakeCode(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(!(o&&o.code)){ window.alert('تعذّر إنشاء الرمز'); return; }
      window.alert('رمز الربط: '+o.code+'\n\nافتح البوت بتيليغرام وأرسل هذا الرمز خلال ربع ساعة.\nيُستعمل مرة واحدة.');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgCode(PIN);
}
function tgSaveToken(){
  var el=$('cfgTgTok');
  var v=el?String(el.value||'').trim():'';
  if(!v){ toast('الصق التوكن أولاً'); return; }
  if(v.indexOf(':')<0){ toast('التوكن غير صالح — انسخه كاملاً من BotFather'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.tgOn=true; tgHookRun(); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'توكن بوت تيليغرام',value:v}));
}
function tgHookRun(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o&&o.err){ window.alert(o.err); return; }
      if(!(o&&o.ok)){ window.alert('تعذّر الربط: '+((o&&o.desc)||'سبب مجهول')); return; }
      if(o.bot) ST.tgBot=o.bot;
      ST.tgOn=true; render();
      window.alert('✔ البوت متّصل '+(o.bot||'')+'\n\nافتحه بتيليغرام وأرسل رمز دخولك مرة واحدة ليرتبط حسابك.');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgHook(PIN);
}
function tgDropBot(){
  if(!window.confirm('إيقاف البوت وإزالة التوكن؟')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.tgOn=false; ST.tgBot=''; render(); toast('أُوقف البوت'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .tgDropToken(PIN);
}
function aiSaveKey(){
  var el=$('aiKey')||$('cfgAiKey');
  var k=el?String(el.value||'').trim():'';
  if(!k){ toast('الصق المفتاح أول'); return; }
  busy(true);
  google.script.run
    .withSuccessHandler(function(){
      google.script.run
        .withSuccessHandler(function(res){
          busy(false);
          var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
          if(o && o.text){
            ST.aiOn=true; if(o.model) ST.aiModel=o.model;
            VIEW='ai'; render(); toast('تم — المساعد يعمل');
          }
          else { window.alert(aiErrMsg(o&&o.err)); }
        })
        .withFailureHandler(function(e){ busy(false); fail(e); })
        .aiTest(PIN);
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'مفتاح المساعد',value:k}));
}
/* يفحص إذا السكربت إلو إذن يصل إلى الإنترنت — وهاد أكثر سبب يوقف المساعد */
function netCheck(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o&&o.ok) window.alert('✔ الإذن موجود — يستطيع البرنامج الوصول إلى الإنترنت.\n'
        + 'إذا كان المساعد ما يزال متوقفاً، اضغط «حاول الاتصال وابحث عن نموذج يعمل».');
      else if(o&&o.noauth) window.alert(aiErrMsg('NOAUTH'));
      else window.alert('لم أتمكن من الفحص: '+((o&&o.err)||'سبب مجهول'));
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .netOk(PIN);
}
/* ينسى الموديل المحفوظ وبيخلّي السيرفر يدوّر على واحدة شغّالة */
function aiRepick(){
  busy(true);
  google.script.run
    .withSuccessHandler(function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o && o.text){
        if(o.model) ST.aiModel=o.model;
        render();
        toast('تم — يعمل على '+(o.model||'المساعد'));
      } else {
        window.alert(aiErrMsg(o&&o.err));
      }
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .aiTest(PIN);
}
function aiDropKey(){
  if(!window.confirm('هل تريد إزالة المفتاح وإيقاف المساعد؟')) return;
  busy(true);
  google.script.run
    .withSuccessHandler(function(){ busy(false); ST.aiOn=false; render(); toast('أُزيل المفتاح'); })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','setting',JSON.stringify({key:'مفتاح المساعد',value:''}));
}
/* ═════════════════ بروفايل المعمل ═════════════════ */
/* بطاقة تعريف عامة — رابطها يُفتح دون رمز دخول، وما فيها ولا رقم من حساباتك.
   تنشارك مع الزبائن والموردين مثل أي بطاقة رقمية. */
function profUrl(){ return str(ST.appUrl||'') ? (str(ST.appUrl)+'?p=1') : ''; }
function profGet(){
  var P=ST.prof||{};
  return { name:str(P.name)||FACT.name, owner:str(P.owner)||FACT.owner,
           slogan:str(P.slogan)||FACT.slogan, items:str(P.items)||'',
           phone:str(P.phone)||FACT.phone, whats:str(P.whats)||FACT.phone,
           mail:str(P.mail)||FACT.mail, addr:str(P.addr)||FACT.addr,
           map:str(P.map)||'' };
}
/* رمز QR — ينتولّد مرة واحدة على الخادم وبينحفظ بالإعدادات،
   وبعدها منعرضه جاهز. ما عاد في محرّك QR بالواجهة. */
function qrSvgOf(){
  var v=str(ST.qrSvg||'');
  if(!v) return '<div class="empty">يُولَّد الرمز عند أول فتح للبروفايل — '
    + 'حدّث الصفحة إن لم يظهر</div>';
  return v.replace('<svg ','<svg id="qrsvg" ');
}
function scrProf(){
  var P=profGet(), url=profUrl();
  var h=backBar();
  h+='<div class="pfcard">'
   + '<div class="pfcov"></div>'
   + '<img class="pflogo" src="'+LOGO+'" alt="">'
   + '<div class="pfname">'+esc(P.name)+'</div>'
   + '<div class="pfown">'+esc(P.owner)+'</div>'
   + '<div class="pfslo">'+esc(P.slogan)+'</div>'
   + (P.items?('<div class="pfitm">'+esc(P.items)+'</div>'):'')
   + '<div class="pfacts">'
   +   pfAct('phone','اتصال', telHref(P.phone))
   +   pfAct('whats','واتساب','https://wa.me/'+str(P.whats).replace(/\D/g,''))
   +   pfAct('mail','إيميل','mailto:'+P.mail)
   +   pfAct('pin','الموقع', P.map||('https://www.google.com/maps/search/'+encodeURIComponent(P.addr)))
   + '</div></div>';
  if(!url){
    h+='<div class="card pad" style="margin-top:14px;color:var(--red);font-size:13.5px">'
     + 'لم أجد رابط التطبيق. أنشئ نشراً جديداً (Deploy ← New version) وسيظهر الرابط.</div>';
    return h;
  }
  h+= sec('الرابط الذي تشاركه','يُفتح دون رمز دخول',null,null,'share')
   + '<div class="card pad">'
   + '<div class="pflink"><bdi dir="ltr">'+esc(url)+'</bdi></div>'
   + '<div class="pfbtns">'
   +   '<button class="btn" onclick="profShare()">'+svg('share')+'مشاركة</button>'
   +   '<button class="btn g" onclick="profCopy()">'+svg('csv')+'نسخ</button>'
   +   '<button class="btn g" onclick="profOpen()">'+svg('out')+'فتح</button>'
   + '</div>'
   + '<div class="fhint">أرسله إلى الزبون أو المورّد، أو ضع الرمز أدناه على كرتونة البضاعة.</div>'
   + '</div>';
  h+= sec('رمز الـQR',null,null,null,'sheet')
   + '<div class="card pad" style="text-align:center">'
   + qrSvgOf()
   + '<div class="fhint" style="text-align:center;margin-top:10px">'
   +   'أي كاميرا هاتف تقرؤه وتفتح البطاقة</div>'
   + '<button class="btn g" style="width:100%;margin-top:10px" onclick="profQr()">'
   +   'تحميل الرمز</button>'
   + '</div>';
  h+= sec('المعلومات',null,null,null,'cfg')
   + '<div class="card"><div class="rows">'
   + pfRow('phone','الهاتف','<bdi dir="ltr">'+esc(P.phone)+'</bdi>')
   + pfRow('whats','واتساب','<bdi dir="ltr">'+esc(P.whats)+'</bdi>')
   + pfRow('mail','الإيميل','<bdi dir="ltr">'+esc(P.mail)+'</bdi>')
   + pfRow('pin','العنوان',esc(P.addr))
   + '</div>'
   + '<div class="pad"><button class="btn" onclick="openProfEdit()">عدّل معلومات البروفايل</button>'
   + '<button class="btn g" style="width:100%;margin-top:9px" onclick="profVcard()">'
   +   'حفظ بطاقة جهة الاتصال</button></div></div>';
  return h;
}
function pfAct(ic,t,href){
  return '<a class="pfa" href="'+esc(href)+'" target="_blank" rel="noopener">'
    + '<i>'+svg(ic,1.8)+'</i><span>'+esc(t)+'</span></a>';
}
function pfRow(ic,k,v){
  return '<div class="r"><div class="chip">'+svg(ic)+'</div>'
    + '<div class="m"><div class="s">'+esc(k)+'</div><div class="t">'+v+'</div></div></div>';
}
function profOpen(){ var u=profUrl(); if(u) window.open(u,'_blank'); }
function profCopy(){
  var u=profUrl(); if(!u) return;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(u).then(function(){ toast('انسخ الرابط ✓'); },
      function(){ profCopyFb(u); });
  } else profCopyFb(u);
}
function profCopyFb(u){
  var t=document.createElement('textarea');
  t.value=u; t.style.cssText='position:fixed;opacity:0';
  document.body.appendChild(t); t.select();
  try{ document.execCommand('copy'); toast('انسخ الرابط ✓'); }
  catch(e){ toast('لم ينجح النسخ'); }
  t.parentNode.removeChild(t);
}
function profShare(){
  var u=profUrl(), P=profGet();
  if(!u) return;
  if(navigator.share){
    navigator.share({ title:P.name, text:P.name+' — '+P.slogan, url:u })['catch'](function(){});
  } else profCopy();
}
function dlBlob(name,mime,text){
  try{
    var b=new Blob([text],{type:mime}), u=URL.createObjectURL(b);
    var a=document.createElement('a');
    a.href=u; a.download=name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(u); a.parentNode.removeChild(a); },900);
    return true;
  } catch(e){ return false; }
}
function profQr(){
  var el=$('qrsvg');
  if(!el){ toast('لم أجد الرمز'); return; }
  if(dlBlob('zoq-qr.svg','image/svg+xml;charset=utf-8', el.outerHTML)) toast('حُمّل الرمز ✓');
  else toast('لم ينجح التحميل');
}
function profVcard(){
  var P=profGet();
  var vc=['BEGIN:VCARD','VERSION:3.0','N:'+P.owner+';;;;','FN:'+P.name,'ORG:'+P.name,
          'TITLE:'+P.owner,'TEL;TYPE=CELL:'+P.phone,'EMAIL;TYPE=INTERNET:'+P.mail,
          'ADR;TYPE=WORK:;;'+P.addr+';;;;','NOTE:'+P.slogan,'END:VCARD'].join('\n');
  if(dlBlob('zoq.vcf','text/vcard;charset=utf-8',vc)) toast('حُفظت البطاقة ✓');
  else toast('لم ينجح التحميل');
}
var PROF_F = [
  ['name','اسم المعمل'], ['owner','صاحب المعمل'], ['slogan','النبذة'],
  ['items','المنتجات'], ['phone','الهاتف'], ['whats','رقم واتساب'],
  ['mail','الإيميل'], ['addr','العنوان'], ['map','رابط الموقع على الخرائط']
];
function openProfEdit(){
  var P=profGet();
  $('modal').innerHTML='<h3>معلومات البروفايل</h3>'
    + PROF_F.map(function(f){
        return '<div class="fld"><label>'+esc(f[1])+'</label>'
          + '<input id="pf_'+f[0]+'" type="text"'
          + (f[0]==='map'?' dir="ltr"':'')
          + ' value="'+esc(P[f[0]]||'')+'"></div>'; }).join('')
    + '<div class="fhint">ما تغيّره هنا يظهر في البطاقة العامة فوراً.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="saveProf()">حفظ</button></div>';
  $('mask').style.display='flex';
}
function saveProf(){
  var pairs={}, i, k, v;
  var MAP={ name:'بروفايل: الاسم', owner:'بروفايل: صاحب المعمل', slogan:'بروفايل: النبذة',
            items:'بروفايل: المنتجات', phone:'بروفايل: الهاتف', whats:'بروفايل: واتساب',
            mail:'بروفايل: الإيميل', addr:'بروفايل: العنوان', map:'بروفايل: رابط الموقع' };
  for(i=0;i<PROF_F.length;i++){
    k=PROF_F[i][0];
    var el=$('pf_'+k);
    v=el?str(el.value).trim():'';
    pairs[MAP[k]]=v;
  }
  if(!str(pairs['بروفايل: الاسم'])){ toast('اكتب اسم المعمل'); return; }
  closeM(); busy(true);
  google.script.run
    .withSuccessHandler(function(){
      busy(false);
      ST.prof=ST.prof||{};
      for(i=0;i<PROF_F.length;i++) ST.prof[PROF_F[i][0]]=pairs[MAP[PROF_F[i][0]]];
      render(); toast('حُفظت ✓');
    })
    .withFailureHandler(function(e){ busy(false); fail(e); })
    .mutate(PIN,'cfg','settings',JSON.stringify({pairs:pairs}));
}
/* ═════════════════ قفل الدخول ═════════════════ */
/* عندما يكون مفعّل، الرمز لا يُحفظ بالجهاز — فالتطبيق يسأل كل مرة يتفتح */


/* ══════════════════════════════════════════════════════════════════
   محلّل «اكتب سطر» — يفهم الجملة العادية وبيطلّع منها سجل جاهز.
   لا يكتب ولا شيء تلقائياً — التطبيق هو الذي يحفظ.
   ══════════════════════════════════════════════════════════════════ */
var WA_DIG = {
  '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
  '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
};
/* تطبيع كلمة واحدة: أرقام عربية، تشكيل، همزات، تاء مربوطة، ألف مقصورة */
function wnrm_(s) {
  s = String(s === null || s === undefined ? '' : s);
  s = s.replace(/(\d)[,٬](\d\d\d)(?!\d)/g, '$1$2');
  var out = '', i, c, cc;
  for (i = 0; i < s.length; i++) {
    c = s.charAt(i); cc = s.charCodeAt(i);
    if (WA_DIG[c] !== undefined) { out += WA_DIG[c]; continue; }
    if (cc >= 0x064B && cc <= 0x0652) continue;
    if (cc === 0x0640 || cc === 0x200E || cc === 0x200F || cc === 0x061C) continue;
    if (c === 'أ' || c === 'إ' || c === 'آ' || c === 'ٱ') { out += 'ا'; continue; }
    if (c === 'ى') { out += 'ي'; continue; }
    if (c === 'ة') { out += 'ه'; continue; }
    if (c === 'ؤ') { out += 'و'; continue; }
    if (c === 'ئ') { out += 'ي'; continue; }
    if (c === 'ء') continue;                    /* كهرباء ← كهرباء */
    if (c === '٫') { out += '.'; continue; }
    out += c;
  }
  return out.toLowerCase().replace(/\s+/g, ' ').trim();
}
function wnrmAll_(a) { var o = [], i; for (i = 0; i < a.length; i++) o.push(wnrm_(a[i])); return o; }
function wnum_(x) { var n = Number(x); return isFinite(n) ? n : null; }
function wr2_(n) { return Math.round(n * 100) / 100; }
function wIn_(a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return true; return false; }
/* ── الكلمات (كلها تنطبّع مرة واحدة بالتحميل) ──────────────────── */
var WA_UNIT = {
  dz:    wnrmAll_(['دزينة','دزينات','دزينتين','دز','دزن','دزينا']),
  price: wnrmAll_(['سعر','بسعر','السعر','سعرها','ب','بـ']),
  cost:  wnrmAll_(['كلفة','الكلفة','بكلفة','تكلفة','كلفتها','كلف']),
  usd:   wnrmAll_(['دولار','دولارات','$','خضرا','خضراء']),
  syp:   wnrmAll_(['سوري','بالسوري','ليرة','ليرات','لس','سورية','ل.س']),
  rate:  wnrmAll_(['صرف','الصرف','بصرف']),
  deliv: wnrmAll_(['مسلّم','مسلّمة','مسلم','مسلمة','سلّمنا منها','منها']),
  gram:  wnrmAll_(['غرام','غ','كغ','كيلو'])
};
/* ملاحظة: «على» و«ع» مشالوهم عن قصد — بعد التطبيع يصيروا «علي» ومنخسر اسم زبون */
var WA_NOISE = wnrmAll_(['من','إلى','الى','عند','مع','بتاريخ','تاريخ','يوم','عن','و',
  'في','فقط','أيضاً','قيمة','مبلغ','المبلغ','بمبلغ','وصل','واصل','بلغ','باقي','الباقي','رصيد',
  'حساب','لحساب','فردات','فردة','قطعة','قطع','جديد','جديدة','الجديد','هي','هو','هذا','هذا الـ']);
/* الكلمات التي تدلّ على النوع — تُستبعد قبل أن نطلع الاسم */
var WA_VERBS = wnrmAll_(['بيعة','بيع','بعت','بعنا','مبيع','مبيعة','بيعت','مبيعات',
  'دفعة','دفعات','قبضت','قبضنا','استلمت','استلمنا','وصلني','سدّد','سدد','سددت','تسديد','دفعني',
  'دفع','دفعت','مصروف','مصاريف','صرَفت','صرفنا','شريت','شرينا','شراء','اشتريت','اشترينا',
  'سوري','بالسوري','رأس','راس','مال','المال','رأسمال','راسمال','رسمال',
  'ذمة','ذمم','دين','ديون','قديم','قديمة','قسط','أقساط','اقساط','القسط',
  'امبلاج','مبلج','الامبلاج','تمبيج','ملاحظة','ملاحظات','لاحظ','مهمة','مهام','تذكير','ذكّرني',
  'ذكرني','إنتاج','انتاج','أنتجنا','انتجنا','صنعنا','تسليم','سلّمت','سلمت','سلّمنا','سلمنا',
  'استلام','استعادة','رجع','رجعت','ورشة','الورشة','لورشة','زبون','الزبون','لزبون','التزام']);
var WA_DIR_OUT = wnrmAll_(['تسليم','سلّمت','سلمت','سلّمنا','سلمنا','طلع','طلّعت','طلعت','رايح','رايحة','بعتنا']);
var WA_DIR_IN  = wnrmAll_(['استلام','استلمت','استلمنا','استعادة','رجع','رجعت','راجع','راجعة','جاب','جابت','وصلت']);
/* كلمات لا تصلح تميّز اسم تلقائياً */
var WA_STOP_NAME = wnrmAll_(['أبو','ابو','بو','أم','ام','الحاج','حاج','شركة','مؤسسة','معمل','ورشة',
  'محل','السيد','استاذ','أستاذ','','خال','ابن','بنت','عبد']);
/* بادئات تنلزق بأول الكلمة */
function wbare_(w) {
  var v = w;
  if (v.length > 3 && v.slice(0, 2) === 'لل') v = v.slice(2);
  else if (v.length > 2 && (v.charAt(0) === 'ل' || v.charAt(0) === 'و' || v.charAt(0) === 'ب' || v.charAt(0) === 'ف')) v = v.slice(1);
  if (v.length > 3 && v.slice(0, 2) === 'ال') v = v.slice(2);
  return v;
}
/* ── تقطيع الرسالة ─────────────────────────────────────────────── */
function waTok_(raw) {
  var s = String(raw === null || raw === undefined ? '' : raw);
  var i, c;
  /* أرقام عربية أول شيء، لتصير الفواصل والتقطيع صح */
  var conv = '';
  for (i = 0; i < s.length; i++) { c = s.charAt(i); conv += (WA_DIG[c] !== undefined ? WA_DIG[c] : c); }
  conv = conv
    .replace(/(\d)[,٬](\d\d\d)(?!\d)/g, '$1$2')
    .replace(/[،؛,;:!؟?*_"'()\[\]«»]/g, ' ')
    .replace(/\n+/g, ' ')
    .replace(/(\d)([؀-ۿ])/g, '$1 $2')
    .replace(/([؀-ۿ])(\d)/g, '$1 $2')
    .replace(/\$/g, ' $ ')
    .replace(/\s+/g, ' ')
    .trim();
  var org = conv ? conv.split(' ') : [];
  return { org: org, nrm: wnrmAll_(org), used: [], n: org.length };
}
function waUse_(t, i) { t.used[i] = 1; }
function waFreeIdx_(t) {
  var o = [], i;
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    if (wIn_(WA_NOISE, t.nrm[i]) || wIn_(WA_VERBS, t.nrm[i])) { waUse_(t, i); continue; }
    if (!/[؀-ۿa-z0-9]/.test(t.nrm[i])) { waUse_(t, i); continue; }
    o.push(i);
  }
  return o;
}
function waRest_(t, consume) {
  var idx = waFreeIdx_(t), o = [], i;
  for (i = 0; i < idx.length; i++) {
    o.push(t.org[idx[i]]);
    if (consume) waUse_(t, idx[i]);
  }
  return o.join(' ').trim();
}
function waHas_(t) {
  var s = ' ' + t.nrm.join(' ') + ' ', i;
  for (i = 1; i < arguments.length; i++) if (s.indexOf(' ' + wnrm_(arguments[i]) + ' ') > -1) return true;
  return false;
}
function waFirst_(t) {
  var f = t.nrm.length ? t.nrm[0] : '', i;
  for (i = 1; i < arguments.length; i++) if (f === wnrm_(arguments[i])) return true;
  return false;
}
/* ── التاريخ ───────────────────────────────────────────────────── */
function waToday_(now) { var d = now ? new Date(now.getTime()) : new Date(); d.setHours(12,0,0,0); return d; }
function waIso_(d) { function p(n){return (n<10?'0':'')+n;} return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); }
function waMkDate_(dd, mm, yy, base) {
  if (!(dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12)) return null;
  var y = yy === null || yy === undefined ? base.getFullYear() : (yy < 100 ? yy + 2000 : yy);
  var d = new Date(y, mm - 1, dd, 12, 0, 0, 0);
  if (d.getDate() !== dd) return null;
  /* بلا سنة وطالع بالمستقبل البعيد = السنة التي راحت */
  if ((yy === null || yy === undefined) && d.getTime() - base.getTime() > 200 * 864e5) d.setFullYear(y - 1);
  return d;
}
/* تدوّر على التاريخ وبتعلّم كلماته مستعملة. تنستدعى **بعد** ترقيم الأرقام
   لتتجنّب إنو تفهم «ب 11.5» على إنها ١١/٥ */
function waDate_(t, now, allNums, freeNums) {
  var base = waToday_(now), i, m, d;
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    m = t.nrm[i].match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
    if (m) {
      d = waMkDate_(Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : null, base);
      if (d) { waUse_(t, i); return waIso_(d); }
    }
  }
  /* «تاريخ ٢٠.٨» — الكلمة التي قبلها تأكّد إنو تاريخ */
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    m = t.nrm[i].match(/^(\d{1,2})\.(\d{1,2})$/);
    if (!m) continue;
    var pv = i > 0 ? wbare_(t.nrm[i - 1]) : '';
    var isDateWord = (pv === 'تاريخ' || pv === 'يوم' || pv === 'بتاريخ');
    /* بلا كلمة «تاريخ»: منقبلها فقط إذا الرقم بلا واحدة (ليس سعر ولا كلفة) وفي أرقام أخرى
       بالرسالة — هكذا «مصروف ١٢.٥» بيضل مبلغ، و«بعنا ٢٠.٨ … ١٢ دزينة» يصبح تاريخ */
    if (!isDateWord && (allNums.length < 2 || !wIn_(freeNums, i))) continue;
    d = waMkDate_(Number(m[1]), Number(m[2]), null, base);
    if (d) { waUse_(t, i); if (isDateWord && i > 0) waUse_(t, i - 1); return waIso_(d); }
  }
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    var w = wbare_(t.nrm[i]);
    if (w === 'مبارح' || w === 'امبارح' || w === 'البارحه' || w === 'امس') {
      if (i > 0 && wbare_(t.nrm[i - 1]) === 'اول') { waUse_(t, i - 1); waUse_(t, i); base.setDate(base.getDate() - 2); return waIso_(base); }
      waUse_(t, i); base.setDate(base.getDate() - 1); return waIso_(base);
    }
    if (w === 'اليوم' || w === 'هلق' || w === 'هلا') { waUse_(t, i); return waIso_(base); }
  }
  return waIso_(base);
}
/* ── الأرقام ───────────────────────────────────────────────────── */
function waTag_(w) {
  var b = wbare_(w), k;
  for (k in WA_UNIT) if (wIn_(WA_UNIT[k], w) || wIn_(WA_UNIT[k], b)) return k;
  return '';
}
function waNums_(t) {
  var out = [], i, before, after, tag;
  for (i = 0; i < t.n; i++) {
    if (!/^\d+(\.\d+)?$/.test(t.nrm[i])) continue;
    before = i > 0 ? waTag_(t.nrm[i - 1]) : '';
    after  = i < t.n - 1 ? waTag_(t.nrm[i + 1]) : '';
    tag = '';
    if (before === 'price' || before === 'cost' || before === 'rate' || before === 'deliv') tag = before;
    else if (after === 'dz' || after === 'usd' || after === 'syp' || after === 'gram') tag = after;
    else if (before === 'dz' || before === 'usd' || before === 'syp') tag = before;
    else if (after === 'price' || after === 'cost') tag = after;
    if (tag) { if (before) waUse_(t, i - 1); if (after && !before) waUse_(t, i + 1); }
    out.push({ v: Number(t.nrm[i]), tag: tag, i: i });
  }
  return out;
}
function waPick_(t, nums, tag) {
  for (var i = 0; i < nums.length; i++)
    if (nums[i].tag === tag && !nums[i].done) { nums[i].done = 1; waUse_(t, nums[i].i); return nums[i].v; }
  return null;
}
function waFree_(t, nums) {
  for (var i = 0; i < nums.length; i++)
    if (!nums[i].done) { nums[i].done = 1; waUse_(t, nums[i].i); return nums[i].v; }
  return null;
}
function waLeft_(nums) { var c = 0, i; for (i = 0; i < nums.length; i++) if (!nums[i].done) c++; return c; }
/* ── مطابقة الأسماء المسجّلة ───────────────────────────────────── */
function waNames_(rows, field) {
  var seen = {}, out = [], i, v;
  rows = rows || [];
  for (i = rows.length - 1; i >= 0; i--) {
    v = rows[i] ? String(rows[i][field] === undefined || rows[i][field] === null ? '' : rows[i][field]).trim() : '';
    if (v && !seen[v]) { seen[v] = 1; out.push(v); }
  }
  return out;
}
/* تدوّر على اسم مسجّل جوّا الكلمات الفاضية. ترجّع الاسم الأصلي كما هو
   مكتوب بالجدول (ليس المطبّع)، وبتعلّم كلماته مستعملة. */
function waUniq_(a) {
  var seen = {}, o = [], i;
  for (i = 0; i < a.length; i++) if (a[i] && !seen[a[i]]) { seen[a[i]] = 1; o.push(a[i]); }
  return o;
}
function waMatch_(t, known) {
  var idx = waFreeIdx_(t);
  if (!idx.length || !known.length) return null;
  var bare = [], i, j, k;
  for (i = 0; i < idx.length; i++) bare.push(wbare_(t.nrm[idx[i]]));
  /* ١) تطابق كامل ومتتالي — بناخد الأطول */
  var best = null, bestLen = 0, bestSpan = null;
  for (k = 0; k < known.length; k++) {
    var kw = wnrm_(known[k]).split(' '), m;
    for (m = 0; m < kw.length; m++) kw[m] = wbare_(kw[m]);
    if (!kw.length || !kw[0]) continue;
    for (i = 0; i + kw.length <= bare.length; i++) {
      var ok = true;
      for (j = 0; j < kw.length; j++) if (bare[i + j] !== kw[j]) { ok = false; break; }
      if (ok && kw.length > bestLen) { best = known[k]; bestLen = kw.length; bestSpan = [i, kw.length]; }
    }
  }
  if (best) {
    for (i = 0; i < bestSpan[1]; i++) waUse_(t, idx[bestSpan[0] + i]);
    return { name: best, known: 1 };
  }
  /* ٢) كلمة مميّزة واحدة — «علي» ترجّع «أبو علي»، فقط «أبو» ما ترجّع شيء */
  var cand = null, candLen = 0, candIdx = -1;
  for (i = 0; i < bare.length; i++) {
    if (bare[i].length < 3 || wIn_(WA_STOP_NAME, bare[i])) continue;
    var hits = [], seenHit = {}, kk;
    for (k = 0; k < known.length; k++) {
      if (seenHit[known[k]]) continue;
      var parts = wnrm_(known[k]).split(' ');
      for (kk = 0; kk < parts.length; kk++)
        if (wbare_(parts[kk]) === bare[i]) { hits.push(known[k]); seenHit[known[k]] = 1; break; }
    }
    /* فقط إذا الكلمة تدلّ على اسم واحد بالضبط — «علي» ترجّع «أبو علي»،
       فقط إذا في زبونين فيهم «علي» منتركها للمستخدم */
    if (hits.length === 1 && wnrm_(hits[0]).length > candLen) { cand = hits[0]; candLen = wnrm_(hits[0]).length; candIdx = i; }
  }
  if (cand) { waUse_(t, idx[candIdx]); return { name: cand, known: 1, part: 1 }; }
  return null;
}
/* ── تحديد نوع الحركة ──────────────────────────────────────────── */
function waKind_(t) {
  if (waHas_(t, 'امبلاج','مبلج','الامبلاج','تمبيج')) return 'pack';
  if (waHas_(t, 'قسط','أقساط','القسط','التزام')) return 'opay';
  if (waHas_(t, 'رأسمال','راسمال','رسمال') || (waHas_(t, 'رأس','راس') && waHas_(t, 'مال','المال'))) return 'cap';
  if (waHas_(t, 'ذمة','ذمم') || (waHas_(t, 'دين','ديون') && waHas_(t, 'قديم','قديمة'))) return 'pri';
  if (waFirst_(t, 'ملاحظة','ملاحظات','لاحظ')) return 'note';
  if (waFirst_(t, 'مهمة','مهام','تذكير','ذكّرني','ذكرني')) return 'task';
  if (waFirst_(t, 'إنتاج','انتاج','أنتجنا','انتجنا','صنعنا')) return 'prod';
  if (waFirst_(t, 'بيعة','بيع','بعت','بعنا','مبيع','مبيعة','بيعت')) return 'sal';
  if (waFirst_(t, 'دفعة','قبضت','قبضنا','استلمت','استلمنا','واصل','وصلني','سدّد','سدد','سددت','تسديد','دفعني'))
    return 'pay';
  if (waFirst_(t, 'مصروف','مصاريف','صرَفت','صرفنا','دفعت','دفع','شريت','شرينا','شراء','اشتريت','اشترينا'))
    return waHas_(t, 'سوري','بالسوري','ليرة','ليرات','لس') ? 'syp' : 'exp';
  if (waFirst_(t, 'سوري','بالسوري')) return 'syp';
  if (waHas_(t, 'بيعة','بعت','مبيع')) return 'sal';
  if (waHas_(t, 'دفعة','قبضت','استلمت','سدّد','سدد')) return 'pay';
  if (waHas_(t, 'مصروف','صرَفت','شريت')) return waHas_(t, 'سوري','ليرة') ? 'syp' : 'exp';
  return '';
}
/* ── المحرّك ───────────────────────────────────────────────────── */
/**
 * @param {string} raw  نص الرسالة
 * @param {object} S    البيانات {sal,pay,pri,pack,cap,obl,...}
 * @param {object} opt  {rate, cats:[], now:Date}
 * @return {object} {ok, key, title, rec, lines, warn, date} أو {ok:0, err}
 */
function waParse_(raw, S, opt) {
  opt = opt || {}; S = S || {};
  var t = waTok_(raw);
  if (!t.n) return { ok: 0, err: 'الرسالة فارغة', help: 1 };
  var kind = waKind_(t);
  if (!kind) return { ok: 0, err: 'لم أفهم نوع الحركة', help: 1 };
  /* ملاحظة/مهمة: النص كله يتحفظ كما هو، بلا تفكيك */
  if (kind === 'note' || kind === 'task') {
    var body = t.org.slice(1).join(' ').trim();
    if (!body) return { ok: 0, err: (kind === 'note' ? 'الملاحظة' : 'المهمة') + ' فارغة' };
    var iso0 = waIso_(waToday_(opt.now));
    var r0 = (kind === 'note')
      ? { title: body.length > 80 ? body.slice(0, 77) + '…' : body, body: body.length > 80 ? body : '', date: iso0 }
      : { title: body.length > 120 ? body.slice(0, 117) + '…' : body, prio: 'عادية', done: '', date: iso0 };
    return { ok: 1, key: kind, title: kind === 'note' ? 'ملاحظة' : 'مهمة', rec: r0,
             lines: [['النص', body]], warn: [], date: iso0 };
  }
  var nums0 = waNums_(t), allNums = [], freeNums = [], q;
  for (q = 0; q < nums0.length; q++) {
    allNums.push(nums0[q].i);
    if (!nums0[q].tag) freeNums.push(nums0[q].i);
  }
  var iso = waDate_(t, opt.now, allNums, freeNums);
  /* إذا التاريخ أكل رقم، منشيله من القائمة */
  var nums = [];
  for (q = 0; q < nums0.length; q++) if (!t.used[nums0[q].i]) nums.push(nums0[q]);
  var warn = [], rec = { date: iso }, title = '', lines = [];
  var custs = waUniq_(waNames_(S.sal, 'customer')
    .concat(waNames_(S.pay, 'customer'), waNames_(S.pri, 'customer')));
  function person(known, label) {
    var m = waMatch_(t, known);
    if (m) return { v: m.name, isNew: 0 };
    var n = waRest_(t, 1);
    if (!n) return null;
    warn.push(label + ' جديد: «' + n + '» — يُضاف لأول مرة');
    return { v: n, isNew: 1 };
  }
  if (kind === 'sal') {
    var dz = waPick_(t, nums, 'dz'), pr = waPick_(t, nums, 'price'),
        ct = waPick_(t, nums, 'cost'), dl = waPick_(t, nums, 'deliv');
    if (dz === null) dz = waFree_(t, nums);
    if (pr === null) pr = waPick_(t, nums, 'usd');
    if (pr === null) pr = waFree_(t, nums);
    if (ct === null) ct = waFree_(t, nums);
    if (dz === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    var c1 = person(custs, 'زبون');
    if (!c1) return { ok: 0, err: 'لم أجد اسم الزبون بالرسالة' };
    rec.customer = c1.v; rec.dozens = dz;
    if (pr !== null) rec.price = pr;
    if (ct !== null) rec.cost = ct;
    if (dl !== null) rec.deliv = dl;
    title = 'بيعة';
    lines.push(['الزبون', rec.customer], ['الدزينات', dz]);
    if (pr !== null) { lines.push(['سعر الدزينة', '$' + pr], ['الإجمالي', '$' + wr2_(dz * pr)]); }
    else warn.push('لا يوجد سعر — ستُسجَّل البيعة دون مبلغ متفق عليه');
    if (ct !== null) lines.push(['كلفة الدزينة', '$' + ct]);
    if (dl !== null) lines.push(['المسلّم', dl + ' دزينة']);
  }
  else if (kind === 'pay') {
    var am = waPick_(t, nums, 'usd');
    if (am === null) am = waFree_(t, nums);
    if (am === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var c2 = person(custs, 'زبون');
    if (!c2) return { ok: 0, err: 'لم أجد اسم الزبون بالرسالة' };
    rec.customer = c2.v; rec.amount = am;
    var mth = waRest_(t); if (mth) rec.method = mth;
    title = 'دفعة من زبون';
    lines.push(['الزبون', rec.customer], ['المبلغ', '$' + am]);
    if (rec.method) lines.push(['طريقة القبض', rec.method]);
    if (c2.isNew) warn.push('لا توجد بيعات مسجّلة لهذا الزبون — سيصبح رصيده سالباً');
  }
  else if (kind === 'exp') {
    var ea = waPick_(t, nums, 'usd');
    if (ea === null) ea = waFree_(t, nums);
    if (ea === null) return { ok: 0, err: 'لم أجد المبلغ' };
    rec.amount = ea;
    var cm = waMatch_(t, opt.cats || []);
    if (cm) rec.cat = cm.name;
    rec.desc = waRest_(t) || rec.cat || 'مصروف';
    if (!rec.cat) {
      if (/خيط|خيوط/.test(wnrm_(rec.desc))) rec.cat = 'خيوط';
      else warn.push('بلا تصنيف — يُحتسب ضمن «غير مصنّف»');
    }
    title = 'مصروف بالدولار';
    lines.push(['البيان', rec.desc]);
    if (rec.cat) lines.push(['التصنيف', rec.cat]);
    lines.push(['المبلغ', '$' + ea]);
    if (rec.cat === 'خيوط')
      warn.push('يُسجَّل في المصاريف فقط — إذا أردت تسجيله في المستودع أيضاً فسجّله من صفحة المستودع');
  }
  else if (kind === 'syp') {
    var sa = waPick_(t, nums, 'syp'), rt = waPick_(t, nums, 'rate'), i3;
    if (sa === null || rt === null) {
      var free = [];
      for (i3 = 0; i3 < nums.length; i3++) if (!nums[i3].done) free.push(nums[i3]);
      free.sort(function (a, b) { return b.v - a.v; });
      /* أكبر رقم = المبلغ بالليرة، واللي بعده = سعر الصرف */
      if (sa === null && free.length) { sa = free[0].v; free[0].done = 1; waUse_(t, free[0].i); free.shift(); }
      if (rt === null && free.length && free[0].v > 1000) { rt = free[0].v; free[0].done = 1; waUse_(t, free[0].i); }
    }
    if (sa === null) return { ok: 0, err: 'لم أجد المبلغ بالليرة' };
    if (rt === null) rt = wnum_(opt.rate) || 13100;
    rec.amount = sa; rec.rate = rt;
    rec.desc = waRest_(t) || 'مصروف بالسوري';
    title = 'مصروف بالسوري';
    lines.push(['البيان', rec.desc], ['المبلغ', sa + ' ل.س'],
               ['سعر الدولار', rt], ['يعني', '$' + wr2_(sa / rt)]);
  }
  else if (kind === 'cap') {
    var ca = waPick_(t, nums, 'usd');
    if (ca === null) ca = waFree_(t, nums);
    if (ca === null) return { ok: 0, err: 'لم أجد المبلغ' };
    rec.amount = ca;
    var pm = waMatch_(t, waNames_(S.cap, 'partner'));
    if (pm) rec.partner = pm.name;
    else { var pn = waRest_(t, 1); if (pn) { rec.partner = pn; warn.push('شريك جديد: «' + pn + '»'); } }
    rec.from = rec.partner || 'رأس المال';
    title = 'دفعة رأس مال';
    if (rec.partner) lines.push(['الشريك', rec.partner]);
    lines.push(['المبلغ', '$' + ca]);
  }
  else if (kind === 'pri') {
    var pa = waPick_(t, nums, 'usd');
    if (pa === null) pa = waFree_(t, nums);
    if (pa === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var c3 = person(custs, 'زبون');
    if (!c3) return { ok: 0, err: 'لم أجد اسم الزبون' };
    rec = { customer: c3.v, amount: pa };
    title = 'ذمة خارجية';
    lines.push(['الزبون', rec.customer], ['المبلغ', '$' + pa]);
  }
  else if (kind === 'pack') {
    var dir = '', d1;
    for (d1 = 0; d1 < t.n; d1++) {
      if (wIn_(WA_DIR_OUT, wbare_(t.nrm[d1]))) { dir = 'تسليم للورشة'; break; }
      if (wIn_(WA_DIR_IN, wbare_(t.nrm[d1]))) { dir = 'استلام من الورشة'; break; }
    }
    if (!dir) return { ok: 0, err: 'لم أفهم إن كان تسليماً أم استلاماً — اكتب «تسليم امبلاج» أو «استلام امبلاج»' };
    var pd = waPick_(t, nums, 'dz');
    if (pd === null) pd = waFree_(t, nums);
    if (pd === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    var pp = waPick_(t, nums, 'price');
    if (pp === null) pp = waPick_(t, nums, 'usd');
    if (pp === null && dir === 'استلام من الورشة') pp = waFree_(t, nums);
    var sm = waMatch_(t, waNames_(S.pack, 'shop'));
    if (sm) rec.shop = sm.name;
    else {
      var sn = waRest_(t, 1);
      if (!sn) return { ok: 0, err: 'لم أجد اسم الورشة' };
      rec.shop = sn; warn.push('ورشة جديدة: «' + sn + '»');
    }
    rec.dir = dir; rec.dozens = pd;
    if (pp !== null) rec.price = pp;
    title = dir;
    lines.push(['الورشة', rec.shop], ['الدزينات', pd]);
    if (pp !== null) lines.push(['سعر امبلاج الدزينة', '$' + pp]);
    else if (dir === 'استلام من الورشة') warn.push('بلا سعر امبلاج — لن يُحتسب مستحقّ للورشة');
  }
  else if (kind === 'opay') {
    var oa = waPick_(t, nums, 'usd');
    if (oa === null) oa = waFree_(t, nums);
    if (oa === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var obls = S.obl || [], names = [], k4;
    for (k4 = 0; k4 < obls.length; k4++) { if (obls[k4].title) names.push(obls[k4].title); }
    for (k4 = 0; k4 < obls.length; k4++) { if (obls[k4].party) names.push(obls[k4].party); }
    var om = waMatch_(t, waUniq_(names));
    if (!om) return { ok: 0, err: 'لم أعرف لأي التزام — اكتب اسم الالتزام أو الجهة' };
    var oid = null, oname = om.name;
    for (k4 = 0; k4 < obls.length; k4++)
      if (obls[k4].title === om.name || obls[k4].party === om.name) { oid = obls[k4].id; oname = obls[k4].title || om.name; break; }
    rec.oblId = oid; rec.amount = oa;
    var om2 = waRest_(t); if (om2) rec.method = om2;
    title = 'دفعة قسط';
    lines.push(['الالتزام', oname], ['المبلغ', '$' + oa]);
  }
  else if (kind === 'prod') {
    var qd = waPick_(t, nums, 'dz');
    if (qd === null) qd = waFree_(t, nums);
    if (qd === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    rec.dir = 'إنتاج'; rec.dozens = qd;
    var kinds = ['رجالي','نسواني','ولادي'], lens = ['قصير','طويل'],
        cols = ['أسود','أبيض','كحلي','جينز','فواتح','رمادي','مشكّل'];
    var km = waMatch_(t, kinds); if (km) rec.kind = km.name;
    var lm = waMatch_(t, lens);  if (lm) rec.len = lm.name;
    var com = waMatch_(t, cols); if (com) rec.color = com.name;
    var wg = waPick_(t, nums, 'gram'); if (wg !== null) rec.weight = wg;
    title = 'دفعة إنتاج';
    lines.push(['الدزينات', qd]);
    if (rec.kind) lines.push(['النوع', rec.kind]);
    if (rec.len) lines.push(['الطول', rec.len]);
    if (rec.color) lines.push(['اللون', rec.color]);
  }
  if (waLeft_(nums) > 0) warn.push('هناك أرقام في الرسالة لم أستخدمها — تأكّد من الأرقام في الأسفل');
  return { ok: 1, key: kind, title: title, rec: rec, lines: lines, warn: warn, date: iso };
}
var WA_HELP = [
  'بيعة أبو علي ١٠ دزينة سعر ١٢ كلفة ٨',
  'دفعة أبو علي ٥٠٠ كاش',
  'مصروف كهرباء ٤٠',
  'مصروف بالسوري أجور عمال ٥٠٠٠٠٠',
  'تسليم امبلاج ٢٠ دزينة أبو سامر',
  'استلام امبلاج ٢٠ دزينة أبو سامر سعر ٠.٥',
  'رأس مال ١٠٠٠ من الشريك',
  'ملاحظة يجب شراء خيط أسود'
];
/* ═════════════════ منتقي نوع السجل ═════════════════ */
function openPick(){
  if(VIEW==='obl'){
    return pickSheet('ماذا تريد أن تضيف؟','التزامات وأقساط',[
      ['', [['obl','obl','out','التزام جديد','اتفاقية أقساط أو دين علينا'],
            ['opay','cap','out','دفعة قسط','على التزام مسجّل']]]]);
  }
  if(VIEW==='notes'){
    return pickSheet('ماذا تريد أن تضيف؟','الملاحظات والمهام',[
      ['', [['note','note','tl','ملاحظة','شيء تريد تذكّره'],
            ['task','task','tl','مهمة','شيء يجب إنجازه']]]]);
  }
  if(VIEW==='merch1'){ return openM('merch'); }
  if(VIEW==='merch'){
    if(SEG.merch==='cus') return openM('cus');
    return pickSheet('ماذا تريد أن تضيف؟','الأرشيف',[
      ['', [['merch','merch','tl','مورّد','من تشتري منه الخيط أو تمبلج لديه'],
            ['cus','cust','in','زبون','من تبيعه البضاعة']]]]);
  }
  if(VIEW==='wh'){
    if(SEG.wh==='inv') return openYinv();
    if(SEG.wh==='fin') return openProd();
    return pickSheet('ماذا تريد أن تسجّل؟','المستودع',[
      ['', [['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار بفاتورة واحدة'],
            ['mat','box','tl','مادة خام جديدة','عرّف مادة لأول مرة'],
            ['mmov','cap','tl','حركة مستودع','وارد أو صادر']]]]);
  }
  if(VIEW==='fx'){ return openM('fx'); }
  if(VIEW==='dbt'){ return openM('dbt'); }
  /* المبيعات — خيارات البيعة والدفعة فقط */
  if(VIEW==='sal'||VIEW==='sal1'){
    return pickSheet('ماذا تريد أن تسجّل؟','المبيعات',[
      ['', [['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
            ['pay','cash','in','دفعة من زبون','قبضت مالاً']]]]);
  }
  /* الزبائن */
  if(VIEW==='cust'||VIEW==='cust1'){
    if(SEG.cust==='pay')
      return pickSheet('ماذا تريد أن تسجّل؟','الدفعات',[
        ['', [['pay','cash','in','دفعة من زبون','قبضت مالاً'],
              ['cap','cap','in','دفعة رأس مال','مال دخل إلى المعمل'],
              ['pri','debt','am','دفعة ذمة خارجية','دين قديم على زبون'],
              ['opay','obl','out','دفعة قسط','على التزام مسجّل']]]]);
    return pickSheet('ماذا تريد أن تسجّل؟','الزبائن',[
      ['', [['pay','cash','in','دفعة من زبون','قبضت مالاً'],
            ['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
            ['cus','cust','tl','زبون جديد','بطاقة زبون بالأرشيف'],
            ['pri','debt','am','ذمة خارجية','دين قديم على زبون']]]]);
  }
  /* المصاريف — حسب القسم المفتوح */
  if(VIEW==='exp'||VIEW==='cat1'){
    if(SEG.exp==='syp') return openM('syp');
    return pickSheet('ماذا تريد أن تسجّل؟','المصاريف',[
      ['', [['exp','wallet','out','مصروف بالدولار','أي مصروف على المعمل'],
            ['syp','syp','out','مصروف بالسوري','يتحوّل للدولار تلقائياً'],
            ['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار'],
            ['opay','obl','out','دفعة قسط','على التزام مسجّل']]]]);
  }
  /* الشركاء */
  if(VIEW==='ptr'||VIEW==='ptr1'){ return openM('cap'); }
  /* الموردين والزبائن بالأرشيف */
  if(VIEW==='mov'){ return go('quick'); }
  if(VIEW==='mat1'){ return openM('mmov',null,{matId:MAT1}); }
  if(VIEW==='prod'){ return openProd(); }
  if(VIEW==='pack'||VIEW==='pk1'){
    return pickSheet('ماذا تريد أن تسجّل؟','الامبلاج',[
      ['', [['pkOut','truck','tl','تسليم للورشة','دزينات ذاهبة للتمبليج'],
            ['pkIn','box','tl','استلام من الورشة','دزينات عائدة ممبلجة'],
            ['pkPay','cash','out','تسديد دفعة على الحساب',
             'أجرة امبلاج — تُسجَّل في المصاريف تلقائياً وتُنقص من مستحقّاته']]]]);
  }
  pickSheet('ماذا تريد أن تضيف؟', null, [
    ['تصريف', [
      ['fx','scale','tl','تصريف عملة','دولار ← سوري أو العكس'],
      ['wtr','cash','tl','تعبئة شام كاش','نقل بين الصندوق النقدي ومحفظة شام كاش']
    ]],
    ['أموال خارجة', [
      ['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار بفاتورة واحدة'],
      ['exp','wallet','out','مصروف بالدولار','أي مصروف على المعمل'],
      ['syp','syp','out','مصروف بالسوري','يتحوّل للدولار تلقائياً'],
      ['opay','obl','out','دفعة قسط','على التزام مسجّل']
    ]],
    ['أموال داخلة', [
      ['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
      ['pay','cash','in','دفعة من زبون','قبضت مالاً'],
      ['cap','cap','in','دفعة رأس مال','مال دخل إلى المعمل'],
      ['pri','debt','am','ذمة خارجية','دين قديم على زبون']
    ]],
    ['بضاعة ومستودع', [
      ['pkOut','truck','tl','تسليم للامبلاج','دزينات ذاهبة إلى الورشة'],
      ['pkIn','box','tl','استلام من الامبلاج','دزينات عائدة ممبلجة']
    ]],
    ['', [
      ['quick','bolt','tl','اكتب سطر','اكتب الحركة بأسلوبك والبرنامج يفهمها']
    ]]
  ]);
}
/* لا ينعمل عندما تضغط الخيار */
function pkAct(k){
  if(k==='quick') return "go('quick')";
  if(k==='yarn')  return 'openYinv()';
  if(k==='pkPay') return "openM('pkpay',null,{"
    + (VIEW==='pk1'&&PK1?("shop:'"+esc(PK1).replace(/'/g,"\\'")+"'"):"")+"})";
  if(k==='pkOut') return "openM('pack',null,{dir:'تسليم للورشة'"
                       + (VIEW==='pk1'?(",shop:'"+esc(PK1)+"'"):'')+'})';
  if(k==='pkIn')  return "openM('pack',null,{dir:'استلام من الورشة'"
                       + (VIEW==='pk1'?(",shop:'"+esc(PK1)+"'"):'')+'})';
  return "openM('"+k+"')";
}
/* نوافذ كبيرة مقسومة لمجموعات — كل خيار بأيقونة ملوّنة وسطر شرح */
function pickSheet(title,sub,groups){
  var h='<div class="pkgrab"></div><div class="pkh"><div><h3>'+esc(title)+'</h3>'
    + (sub?('<div class="pksub">'+esc(sub)+'</div>'):'')+'</div>'
    + '<button class="pkx" onclick="closeM()" aria-label="إغلاق">✕</button></div>';
  groups.forEach(function(g){
    if(g[0]) h+='<div class="pkg">'+esc(g[0])+'</div>';
    h+='<div class="pkc">'+g[1].map(function(o){
      return '<button class="pkb" onclick="closeM();'+pkAct(o[0])+'">'
        + '<span class="pki t-'+o[2]+'">'+svg(o[1],1.85)+'</span>'
        + '<span class="pkt">'+esc(o[3])+'</span>'
        + (o[4]?('<span class="pks">'+esc(o[4])+'</span>'):'')+'</button>';
    }).join('')+'</div>';
  });
  $('modal').innerHTML=h;
  $('mask').style.display='flex';
}
/* ═════════════════ النموذج ═════════════════ */
var CUSTALL=[];
/* «سدّد كامل المبلغ» — تحسب الدزينات × السعر */
function advFull(){
  var f=$('frm'); if(!f) return;
  function gv(k){ var e=f.querySelector('[data-k="'+k+'"]'); return e?parseNum(e.value):null; }
  var d=gv('dozens'), p=gv('price');
  if(d==null||p==null){ toast('املأ الدزينات وسعر البيع أولاً'); return; }
  setFld('advance', String(r2(d*p)));
}
function findRec(key,id){
  var L=ST[FORMS[key].list];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) return L[i];
  return null;
}
function saleOpts(cust,current){
  var L=ST.sales.filter(function(s){ return !cust||s.customer===cust; })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var out=['<option value="">على الحساب — يتوزّع على كل البيعات المفتوحة</option>'];
  L.forEach(function(s){
    var c=saleCalc(s);
    var t=saleLabel(s)+' · باقي '+(c.lft==null?'—':(usd(c.lft)));
    out.push('<option value="'+esc(s.id)+'"'+(String(current)===String(s.id)?' selected':'')+'>'
      +esc(t)+'</option>');
  });
  return out.join('');
}
function onCustChange(el){
  var sel=document.getElementById('fSale');
  if(sel) sel.innerHTML=saleOpts(el.value.trim(),sel.value);
  acctPrev();
}

/* معاينة حيّة: لن يصير بالدفعة لو حفظتها الآن «على الحساب» */
function acctPrev(){
  var box=$('acctPrev'); if(!box) return;
  var f=$('frm'); if(!f) return;
  function gv(k){ var e=f.querySelector('[data-k="'+k+'"]'); return e?e.value:''; }
  var sid=str(gv('saleId')).trim();
  if(sid){ box.innerHTML=''; return; }          /* مربوطة ببيعة — لا يوجد توزيع */

  var cust=str(gv('customer')).trim();
  var amt=parseNum(gv('amount'));
  if(str(gv('cur'))==='ل.س'){ var _prt=parseNum(gv('rate')); amt=(amt!=null && _prt)?r2(amt/_prt):null; }
  if(!cust || amt==null || amt<=0){
    box.innerHTML='<div class="fhint">اكتب الزبون والمبلغ لعرض التوزيع.</div>';
    return;
  }

  /* باقي كل بيعة — بحسب الوضع الحالي قبل هذه الدفعة */
  var L=[];
  (ST.sales||[]).forEach(function(sl){
    if(str(sl.customer).trim()!==cust) return;
    var c=saleCalc(sl);
    if(c.lft!=null && c.lft>0.004) L.push({ id:sl.id, lab:saleLabel(sl), left:c.lft });
  });
  if(!L.length){
    box.innerHTML='<div class="fhint" style="color:var(--amb)">'
      + 'لا توجد بيعات عليها باقٍ لهذا الزبون — ستُسجَّل الدفعة رصيداً زائداً له.</div>';
    return;
  }
  L.sort(function(a,b){ return b.left-a.left; });
  var tot=0; L.forEach(function(x){ tot+=x.left; }); tot=r2(tot);

  var rows=[], used=0;
  L.forEach(function(x,i){
    var v;
    if(amt>=tot) v=x.left;
    else if(i===L.length-1) v=r2(amt-used);
    else { v=r2(amt*(x.left/tot)); used=r2(used+v); }
    if(v>x.left) v=x.left;
    if(v>0.004) rows.push({ lab:x.lab, v:v, left:x.left });
  });
  var extra=r2(amt-Math.min(amt,tot));

  box.innerHTML='<div style="background:var(--card2);border:1px solid var(--line);'
    + 'border-radius:10px;padding:10px;margin-top:8px">'
    + '<div style="font-size:12px;font-weight:800;margin-bottom:7px">ستُوزَّع هكذا:</div>'
    + rows.map(function(r){
        return '<div style="display:flex;justify-content:space-between;gap:10px;'
          + 'font-size:12.5px;padding:4px 0;border-bottom:1px solid var(--line)">'
          + '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;'
          +   'white-space:nowrap">'+esc(r.lab)+'</span>'
          + '<span style="direction:ltr;white-space:nowrap;font-weight:700">'
          +   usd(r.v)+' <span style="opacity:.55;font-weight:400">من '+usd(r.left)+'</span>'
          + '</span></div>'; }).join('')
    + (extra>0.004
       ? ('<div style="font-size:12px;color:var(--amb);margin-top:7px">'
          + 'و'+usd(extra)+' زائدة عن كامل الباقي — تبقى رصيداً له.</div>')
       : '')
    + '</div>';
}
function openM(key,id,pre){
  if(id&&isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  /* فاتورة الخيط لها نموذجها الخاص — النموذج العام يمسح أعمدتها */
  if(key==='yinv'){ if(id) yiLoad(id); else openYinv(); return; }
  if(id && !canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(!id && !canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var F=FORMS[key], rec=id?findRec(key,id):null, custs=customers();
  CUSTALL=custs;
  if(!rec&&pre){ rec={}; for(var pk in pre) rec[pk]=pre[pk]; }
  var curCust=rec?rec.customer:'';
  /* دفعة بالليرة: الحقل بيعرض المبلغ بالليرة متل ما انقبض */
  if(key==='pay' && rec && paySyp(rec)){ var _rc={}; for(var _rk in rec) _rc[_rk]=rec[_rk]; _rc.amount=rec.samt; rec=_rc; }
  var body=F.f.map(function(f){
    /* الدفعة المقبوضة تنسجّل مع البيعة الجديدة فقط — بالتعديل تُعدَّل من صفحة الدفعات */
    if(f.t==='adv' && id) return '';
    var v=rec?rec[f.k]:'';
    if(v===''||v==null){
      if(f.def!=null&&!id) v=f.def;
      else if(f.t==='date') v=today();
      else if(f.k==='rate') v=(key==='syp'||key==='pkpay') ? sypDefRate() : ST.rate;
      else v='';
    }
    if(v==null) v='';
    var inp;
    if(f.t==='date')      inp='<input type="date" data-k="'+f.k+'" value="'+esc(v)+'">';
    else if(f.t==='num')  inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'
                             +f.k+'" value="'+esc(v)+'" oninput="prev(this)'
                             +(key==='pay'&&f.k==='amount'?';acctPrev()':'')
                             +'"><div class="prev"></div>';
    else if(f.t==='cat'){
      var _cv=str(v), _extra=(_cv && !catBand(_cv));
      inp='<input type="hidden" data-k="'+f.k+'" id="catV" value="'+esc(_cv)+'">'
         +'<div class="picks" id="catPicks">'
         + CATS.map(function(c){
             return '<button type="button" class="pk'+(_cv===c[0]?' on':'')+'" '
               + 'onclick="pickCat(\''+esc(c[0]).replace(/'/g,"\\'")+'\')">'
               + svg(c[3],2)+'<span>'+esc(c[0])+'</span></button>';
           }).join('')
         + (_extra?('<button type="button" class="pk on" onclick="pickCat(\''
             +esc(_cv).replace(/'/g,"\\'")+'\')">'+svg('wallet',2)
             +'<span>'+esc(_cv)+'</span></button>'):'')
         + '</div>'
         +'<div class="fhint" id="catHint">'
         +(_cv?('يظهر في التقرير الشهري تحت: <b>'+esc(catBand(_cv)||'الإدارية')+'</b>')
              :'اضغط على التصنيف — وهي نفسها بنود التقرير الشهري.')
         +'</div>';
    }
    else if(f.t==='cost'){
      var CL=(ST.costs||[]).filter(function(c){ return Number(c.total)>0; });
      inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'+f.k
         +'" value="'+esc(v)+'" oninput="prev(this)"><div class="prev"></div>'
         +(CL.length?(
            '<div class="seg sm" style="margin:9px 0 7px">'
          + '<button type="button" class="'+(CPACK?'':'on')+'" onclick="cPack(0)">'
          +   'بدون امبلاج</button>'
          + '<button type="button" class="'+(CPACK?'on':'')+'" onclick="cPack(1)">'
          +   'مع الامبلاج</button>'
          + '</div>'
          + '<div class="chps" id="costChps">'+CL.slice(0,10).map(function(c){
              var vv=CPACK?costWith(c):costNoPack(c);
              return '<button type="button" class="chp" onclick="setFld(\''+f.k+'\',\''
                +esc(r4(vv))+'\')">'+esc(str(c.name)||'كلفة')+' · '
                +usd4(vv)+'</button>'; }).join('')+'</div>'
          + '<div class="fhint">الربح يُحتسب من هذا الرقم بالضبط — البرنامج لا يزيد عليه '
          + 'لا امبلاج ولا غيره. إذا سلّمت البيعة بلا امبلاج فاختر «بدون امبلاج».</div>')
          :'<div class="fhint">لا يوجد كلف محفوظة — احسب واحدة من صفحة حاسبة الكلفة</div>');
    }
        else if(f.t==='cust') inp=pbFld(f.k, v, pbCusts(), 'الزبون', 'onCustPick');
        else if(f.t==='merch') inp=pbFld(f.k, v, pbMerch(), 'المورّد');
        else if(f.t==='shop')  inp=pbFld(f.k, v, pbShops(), 'الورشة');
    else if(f.t==='pkref'){
      var _sh=str(rec&&rec.shop);
      var _op=_sh?packOpen(_sh):[];
      inp='<select data-k="'+f.k+'" id="pkRef" onchange="pkRefPick(this.value)">'
        + '<option value="">— بلا ربط —</option>'
        + _op.map(function(b){
            return '<option value="'+esc(b.o.id)+'"'+(String(v)===String(b.o.id)?' selected':'')+'>'
              + esc(pkItem(b.o))+' · باقي '+qty(b.left)+' من '+qty(b.sent)
              + ' · '+dmy(b.o.date)+'</option>'; }).join('')
        + '</select>'
        + (_sh&&!_op.length?'<div class="fhint">لا توجد تسليمات مفتوحة لهذه الورشة</div>':'');
    }
    else if(f.t==='sale') inp='<select id="fSale" data-k="'+f.k+'" onchange="acctPrev()">'
                              +saleOpts(curCust,v)+'</select><div id="acctPrev"></div>';
    else if(f.t==='pick') inp='<select data-k="'+f.k+'">'+f.opts.map(function(o){
                              return '<option value="'+esc(o)+'"'+(String(v)===o?' selected':'')
                                +'>'+esc(o)+'</option>'; }).join('')+'</select>';
    else if(f.t==='yinv'){
      var _mn=str(rec&&rec.merchant);
      var _iv=yinvOpen(_mn);
      inp='<select data-k="'+f.k+'">'
        + '<option value="">— على الحساب —</option>'
        + _iv.map(function(b){
            return '<option value="'+esc(b.o.id)+'"'
              + (String(v)===String(b.o.id)?' selected':'')+'>'
              + dmy(b.o.date)+' · '+usd(b.tot)+' · باقي '+usd(b.left)+'</option>';
          }).join('')
        + '</select>'
        + (_mn&&!_iv.length
           ? '<div class="fhint">لا توجد فواتير مفتوحة لهذا المورّد</div>' : '');
    }
    else if(f.t==='obl')  inp='<select data-k="'+f.k+'"><option value="">— اختر —</option>'
                              +ST.obligations.map(function(o){
                                var c=oblCalc(o);
                                return '<option value="'+esc(o.id)+'"'+(String(v)===String(o.id)?' selected':'')
                                  +'>'+esc(o.title)+' · باقي '+usd(c.left)+'</option>'; }).join('')+'</select>';
    else if(f.t==='item'){
      var sug=sockTypes(), past=pastItems(), pi;
      for(pi=0;pi<past.length;pi++) if(sug.indexOf(past[pi])<0) sug.push(past[pi]);
      inp='<input data-k="'+f.k+'" value="'+esc(v)+'" placeholder="اختر النوع من تحت">'
         +chips(f.k, sug);
    }
    else if(f.t==='adv'){
      inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'+f.k
         +'" value="'+esc(v)+'" oninput="prev(this)"><div class="prev"></div>'
         +'<div class="chps"><button type="button" class="chp" onclick="advFull()">'
         +'سدّد كامل المبلغ</button>'
         +'<button type="button" class="chp" onclick="setFld(\'advance\',\'\')">'
         +'لم أقبض شيئاً</button></div>';
    }
    else if(f.t==='area') inp='<textarea data-k="'+f.k+'" rows="4">'+esc(v)+'</textarea>';
    else if(f.t==='tel')  inp='<input type="tel" inputmode="tel" dir="ltr" data-k="'+f.k
                              +'" value="'+esc(v)+'">';
    else if(f.t==='mat')  inp='<select data-k="'+f.k+'"><option value="">— اختر —</option>'
                              +(ST.materials||[]).map(function(o){
                                var st=matStock(o.id);
                                return '<option value="'+esc(o.id)+'"'
                                  +(String(v)===String(o.id)?' selected':'')+'>'
                                  +esc(o.name)+' · '+qty(st.now)+' '+esc(str(o.unit))
                                  +'</option>'; }).join('')+'</select>';
    else if(f.t==='ptr')  inp='<input list="dlPtr" data-k="'+f.k+'" value="'+esc(v)+'">'
                             +'<datalist id="dlPtr">'+partners().map(function(c){
                                return '<option value="'+esc(c.n)+'">'; }).join('')+'</datalist>';
    else if(f.t==='folder') inp='<input list="dlFold" data-k="'+f.k+'" value="'+esc(v)+'">'
                              +'<datalist id="dlFold">'+folders().map(function(c){
                                return '<option value="'+esc(c)+'">'; }).join('')+'</datalist>';
        else if(f.k==='method') inp=pbFld(f.k, v, pbMeth(), 'الطريقة');


    else if(f.t==='lines') inp='<div id="lnBox"></div>';
    else                  inp='<input type="text" data-k="'+f.k+'" value="'+esc(v)+'">';
    return '<div class="fld"><label>'+esc(f.l)+(f.req?' *':'')+'</label>'+inp
      +(f.hint?'<div class="fhint">'+esc(f.hint)+'</div>':'')+'</div>';
  }).join('');
  $('modal').innerHTML='<h3>'+(rec?'تعديل ':'إضافة ')+esc(F.title)+'</h3>'
    + '<form id="frm" onsubmit="submitM(event,\''+key+'\',\''+(id?esc(id):'')+'\')">'
    + body
    + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button type="submit" class="btn">حفظ</button></div></form>';
  $('mask').style.display='flex';
  $('modal').className = (key==='sal') ? 'cmp' : '';
  if(key==='sal'){ try{ lnInit(rec); lnRender(); }catch(eL){} }
  if(key==='pay'){ payFxInit(); acctPrev(); }
  /* استلام من الورشة مربوط تسليم — نُعبّئ النوع والطول والسعر تلقائياً */
  if(!id && key==='pack' && rec && rec.ref){
    try{ pkRefPick(str(rec.ref)); }catch(e){}
  }
}
function closeM(){
  var m=$('mask'); if(!m || m.style.display==='none' || !m.style.display) { if(m) m.style.display='none'; return; }
  var still=false;   /* الحركات شغّالة دايماً — طلب صاحب المعمل */
  if(still){ m.style.display='none'; return; }
  /* خروج سريع (180ms) — وإذا انفتحت نافذة جديدة خلالها ما منسكّرها */
  var md=$('modal'), snap=md?md.innerHTML:'';
  m.classList.add('out');
  clearTimeout(m._t);
  m._t=setTimeout(function(){
    m.classList.remove('out');
    if(!md || md.innerHTML===snap) m.style.display='none';
  },160);
}
/* نافذة جديدة انفتحت وهي عم تسكّر القديمة؟ منوقّف حركة الخروج فوراً */
(function(){ try{
  var md=document.getElementById('modal'); if(!md || !window.MutationObserver) return;
  new MutationObserver(function(){
    var m=document.getElementById('mask');
    if(m && m.classList.contains('out')){ m.classList.remove('out'); clearTimeout(m._t); }
  }).observe(md,{childList:true});
}catch(e){} })();
/* فتح نافذة: محتواها بينزل سطر ورا سطر */
(function(){ try{
  var m=document.getElementById('mask'); if(!m || !window.MutationObserver) return;
  var was=false;
  new MutationObserver(function(){
    var on=(m.style.display==='flex');
    if(on && !was){
      m.classList.remove('zqo'); void m.offsetWidth; m.classList.add('zqo');
      clearTimeout(m._zo); m._zo=setTimeout(function(){ m.classList.remove('zqo'); },600);
    }
    was=on;
  }).observe(m,{attributes:true,attributeFilter:['style']});
}catch(e){} })();
/* ═══ فحص المدخلات ═══
   كل حقل رقمي له حدود منطقية — منمنع الغلط قبل أن يُحفظ بالشيت */
var VLD = {
  amount:{min:0,     max:10000000, l:'المبلغ'},
  advance:{min:0,    max:10000000, l:'الدفعة المقبوضة'},
  rate:  {min:1,     max:10000000, l:'سعر الدولار'},
  dozens:{min:0,     max:1000000,  l:'عدد الدزينات'},
  deliv: {min:0,     max:1000000,  l:'الدزينات المسلّمة'},
  cost:  {min:0,     max:100000,   l:'الكلفة'},
  price: {min:0,     max:100000,   l:'السعر'},
  total: {min:0,     max:10000000, l:'المبلغ الكلي'},
  monthly:{min:0,    max:10000000, l:'القسط الشهري'},
  months:{min:0,     max:600,      l:'عدد الأشهر', int:1},
  qty:   {min:0,     max:10000000, l:'الكمية'},
  unitP: {min:0,     max:1000000,  l:'سعر الوحدة'}
};
function vldNum(k,n,label,mul){
  var v=VLD[k];
  if(!v) return null;
  if(v.int && Math.round(n)!==n) return label+': يجب أن يكون رقم صحيح بلا كسور';
  if(n<v.min) return label+': لا يصح أقل من '+v.min;
  if(n>v.max*(mul||1)) return label+': الرقم كبير جداً — تأكّد منه';
  return null;
}
/* تاريخ منطقي: ليس قبل ٢٠٢٠ ولا بعد سنة من اليوم */
function vldDate(d,label){
  if(!d) return null;
  var y=Number(String(d).slice(0,4));
  if(!y || y<2020) return label+': التاريخ قديم جداً';
  var mx=new Date(); mx.setFullYear(mx.getFullYear()+1);
  if(d>ymd(mx)) return label+': التاريخ بالمستقبل البعيد';
  return null;
}
function submitM(ev,key,id){
  ev.preventDefault();
  var F=FORMS[key], rec={}, els=$('frm').querySelectorAll('[data-k]');
  pbCommitAll();
  /* المبالغ بالسوري أكبر بكتير — الحد الأعلى بيتضاعف 1000 مرة */
  var _cu=$('frm').querySelector('[data-k="cur"]');
  var _syp=(key==='syp') || !!(_cu && /سوري|ل\.س/.test(str(_cu.value)));
  for(var i=0;i<els.length;i++){
    var k=els[i].getAttribute('data-k'), val=str(els[i].value).trim();
    var f=F.f.filter(function(x){ return x.k===k; })[0];
    if(!f) continue;                       /* حقل ليس معرّف — منتجاهله بدل لا نوقف */
    if(f.req&&val===''){ toast('املأ حقل: '+f.l); els[i].focus(); return; }
    if(f.t==='num'||f.t==='adv'||f.t==='cost'){
      if(val===''){ rec[k]=null; }
      else { var n=parseNum(val);
        if(n==null){ toast('رقم غير صالح بحقل: '+f.l); els[i].focus(); return; }
        var er=vldNum(k,n,f.l, (_syp && (k==='amount'||k==='total'||k==='monthly'||k==='price')) ? 1000 : 1);
        if(er){ toast(er); els[i].focus(); return; }
        rec[k]=n; }
    }
    else if(f.t==='date'){
      var ed=vldDate(val,f.l);
      if(ed){ toast(ed); els[i].focus(); return; }
      rec[k]=(val===''?null:val);
    }
    else if(f.t==='sale') rec[k]=(val===''?null:Number(val));
    else if(f.t==='tel'){
      if(val && !/^[+\d\s\-()]{6,}$/.test(val)){
        toast(f.l+': رقم هاتف غير صالح'); els[i].focus(); return; }
      rec[k]=(val===''?null:val);
    }
    else                  rec[k]=(val===''?null:val);
  }
  /* دفعة زبون بالليرة: المبلغ بالدولار = المبلغ بالليرة ÷ سعر التعادل */
  if(key==='pay'){
    if(str(rec.cur)==='ل.س'){
      if(!rec.rate){ toast('اكتب سعر التعادل'); return; }
      if((rec.rate<1000||rec.rate>100000) && !window.confirm('سعر التعادل ('+qty(rec.rate)+') مستغرب. هل أتابع؟')) return;
      rec.samt=rec.amount; rec.amount=r2(rec.samt/rec.rate);
    } else { rec.cur=null; rec.samt=null; rec.rate=null; }
  }
  /* البيعة: المجاميع تُبنى من محرّر الأنواع */
  if(key==='sal'){
    var LNs=[], bad='';
    LN.forEach(function(l){
      var it=str(l.item).trim(), d=Number(l.doz)||0;
      if(!it && !d) return;
      if(!it) bad='اكتب نوع المنتج لكل سطر';
      else if(!d) bad='اكتب عدد الدزينات للنوع: '+it;
      else if(l.price==null) bad='اكتب سعر البيع للنوع: '+it;
      LNs.push({item:it, doz:d, cost:(l.cost==null?null:Number(l.cost)),
                price:(l.price==null?null:Number(l.price)),
                clr:(str(l.clr)||undefined), wg:(Number(l.wg)>0?Number(l.wg):undefined)});
    });
    if(!LNs.length){ toast('أضف نوع واحد على الأقل'); return; }
    if(bad){ toast(bad); return; }
    var TD=0, TV=0, TC=0, anyC=0;
    LNs.forEach(function(l){
      TD+=l.doz; TV+=l.doz*(l.price||0);
      if(l.cost!=null){ TC+=l.doz*l.cost; anyC=1; }
    });
    rec.lines  = JSON.stringify(LNs);
    rec.item   = LNs.map(function(l){ return l.item; }).join(' + ');
    rec.dozens = r2(TD);
    rec.price  = TD? r4(TV/TD) : null;
    rec.cost   = (anyC && TD) ? r4(TC/TD) : null;
  }
  /* فحوص متقاطعة بين الحقول */
  if(key==='sal'&&rec.deliv!=null&&rec.dozens!=null&&rec.deliv>rec.dozens){
    if(!window.confirm('المسلّم ('+qty(rec.deliv)+') أكثر من المتفق عليه ('
      +qty(rec.dozens)+'). هل أتابع؟')) return;
  }
  if(key==='sal'&&rec.cost!=null&&rec.price!=null&&rec.price<rec.cost){
    if(!window.confirm('سعر البيع ('+usd(rec.price)+') أقل من الكلفة ('
      +usd(rec.cost)+') — أي خسارة. هل أتابع؟')) return;
  }
  if(key==='sal'&&rec.advance!=null&&rec.dozens!=null&&rec.price!=null){
    var agr=r2(rec.dozens*rec.price);
    if(rec.advance>agr && !window.confirm('الدفعة ('+usd(rec.advance)
      +') أكبر من قيمة البيعة ('+usd(agr)+'). هل أتابع؟')) return;
  }
  if(key==='obl'&&rec.monthly!=null&&rec.total!=null&&rec.monthly>rec.total){
    toast('القسط الشهري أكبر من المبلغ الكلي'); return;
  }
  if(key==='syp'&&rec.rate!=null&&(rec.rate<1000||rec.rate>100000)){
    if(!window.confirm('سعر الدولار ('+qty(rec.rate)+') مستغرب. هل أتابع؟')) return;
  }
  /* دفعة الورشة ليس صفحة تلقائياً — تنزل مصروف مربوط باسم الورشة */
  if(key==='pkpay'){
    var _sy=(str(rec.cur)==='ل.س'), _sh=str(rec.shop).trim();
    var _d={ date:rec.date, shop:_sh,
             desc:'أجرة امبلاج — '+_sh+(rec.note?(' · '+str(rec.note)):''),
             amount:rec.amount, disc:rec.disc };
    if(_sy){ _d.rate=Number(rec.rate)||Number(ST.rate)||13100; key='syp'; }
    else   { _d.cat='امبلاج'; _d.kind='جاري'; key='exp'; }
    rec=_d;
  }
  /* تغيير اسم ببطاقة الزبون = تغيير اسمه بكل حركاته */
  var _ren=null;
  if(key==='cus' && id){ var _oc=findRec('cus',id);
    if(_oc && rec.name && str(rec.name).trim()!==str(_oc.name).trim()){
      _ren=[str(_oc.name).trim(), str(rec.name).trim()]; rec.name=_oc.name; } }
  closeM();
  if(_ren) setTimeout(function(){ custRenameRun(_ren[0],_ren[1],0); },0);
  if(id){
    if(key==='sal') delete rec.advance;
    rec.id=(key==='sal'?(Number(id)||id):id);
    var _old=findRec(key,id);
    if(_old) undoPush({act:'update',key:key,id:rec.id,
      rec:JSON.parse(JSON.stringify(_old)), lab:'تعديل '+undoLab(key,rec)});
    localUpd(key,rec);
    if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
    render(); enqueue(key,'update',rec); toast('حُفظ التعديل ✓');
  } else {
    /* الدفعة المقبوضة مع البيعة ليس عمود بصفحة المبيعات — منشيلها ومنعملها دفعة تلقائياً */
    var adv=null;
    if(key==='sal'){ adv=rec.advance; delete rec.advance; }
    var tmp=localAdd(key,rec);
    undoPush({act:'add',key:key,id:tmp,lab:'إضافة '+undoLab(key,rec)});
    if(isGhost()) GHOSTN++;
    if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
    var wire=JSON.parse(JSON.stringify(rec));
    if(isTmp(wire.id)) delete wire.id;
    Q.push({key:key,act:'add',rec:wire,tmpId:tmp}); setSync();
    var extra='';
    if(key==='sal' && adv!=null && Number(adv)>0){
      var pay={ date:rec.date, customer:rec.customer, saleId:tmp,
                amount:Number(adv), method:null, note:'دفعة مع البيعة' };
      var pt=localAdd('pay',pay);
      var pw=JSON.parse(JSON.stringify(pay));
      if(isTmp(pw.id)) delete pw.id;
      Q.push({key:'pay',act:'add',rec:pw,tmpId:pt}); setSync();
      extra=' · قُبض '+usd(Number(adv));
    }
    render(); toast('أُضيف ✓'+extra); tgDone(); flashRow(tmp);
    pump();
  }
}
function del(key,id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  if(key==='cus'){ var _cc=findRec('cus',id); if(_cc && custTxCount(_cc.name)>0){ custDel(_cc.name); return; } }
  var rec=findRec(key,id);
  var name=rec?(rec.desc||rec.from||rec.customer||rec.item||rec.name||rec.title||id):id;
  if(!window.confirm('هل أنت متأكد من الحذف: '+name+' ؟')) return;
  var wid=(key==='sal'?(Number(id)||id):id);
  undoPush({act:'delete',key:key,id:wid,
    rec:JSON.parse(JSON.stringify(rec||{id:wid})), lab:'حذف '+undoLab(key,rec)});
  localDel(key,id);
  if(key==='cst'&&String(CT.edit)===String(id)) CT.edit=null;
  render(); enqueue(key,'delete',{id:wid});
}
/* منلفّ الدوال الذي ينضغط عليها — أي خطأ فيها ينعرض بدل لا يبلع.
   يجب أن يكون بعد تعريفها كلها. */
(function(){
  var names=['openMerch','openCust','openPtr','loadCost','submitM','openM','rowMenu',
             'del','undoLast','undoMenu','undoTo','undoCommit','navBack','navPush','setRate','setCust','setDBase','audSet','audCust','audLoad','openMrep','mrepPick','setMBase','setMCogs','catHint','pickCat','cPack','pkRefPick','pkDone','pkReopen','openPick','pickSheet','toggleTask','askPtr','setPtr','doSaveCost',
             'askSaveCost','saveCfgG','openExport','doExport','go','setPeriod','setSeg',
             'openInv','printInv','shareInv','previewInv','waInv','noShareHelp',
             'openMat','savePw','bkDown','bkLoad','bkSaveNow','bkPreview','bkDoRestore',
             'moreMove','moreSwap','moreReset','openSal1','openPay1','detBack','sumShow','openStm','stmPrint','openMatStm','goRec','pickSkin','openHomeEdit','openHomeLinks','homeLinkTog','expkSet','expkAll','expkSave','expkClear','expkOnly','excSet','excOnly','excCur','excSave','excClear',
             'custSave','partyAll','yiPickAll','mclOpen','mclPick','mclGo','mclSave','mclDel','mclUseSug',
             'zkSet','zkSetS','zkToggle','zkSave','acctShow',
             'usrNew','usrEdit','usrCancel','usrF','usrPg','usrAllPg','usrSave','usrDel','openBuyYarn','doBuyYarn','ybKind','ybColor','openPk',
             'openRcpt','shareRcpt','previewRcpt','printRcpt',
             'qkRun','qkSave','qkForm','qkEx','qkClear','cSetDef','expGrp','expCat','expTog',
             'setFld','pickList','pickPick','advFull','openProd','doProd','prbStep','prbSet',
             'openYinv','doYinv','yiKind','yiMerch','yiStep','yiSetDisc','openYinv1','togAvg','yiAddPay',
             'aiSend','aiChip','aiAsk','aiClear','aiRun','aiSaveKey','aiDropKey','aiRepick',
    'tgApprove','tgDrop','tgBack','tgKill','tgEmpty','tgSaveToken','tgHookRun','tgDropBot','tgMakeCode',
    'tgRelayOpen','tgCopyCode','tgRelaySave','tgLinkMe',
    'pbTog','pbFill','pbTake','pbSet','pbShut','onCustPick','lnAdd','lnDel','lnSet',
             'astOpen','splSet','revOpen','revSet','revRow','revGo','revEdit','revComplete','revChk','revAct','revDots','revUndoAsk','swAct','revDiff','opFold','splSave','splPay','whCount',
             'capkSet','capkSave','capkClear','ptrxPay','capPayToggle','yiLoad','yiDel','invReopen',
             'oblCapSet','astPick','astPickDo','astLinkSet','astSubOpen','astInfoEdit','astInfoDo','astSubEdit','astSubDo','salDlv','salDlvDo',
             'ph1Set','ph1Seg','ph1Pick','ph1All','ph1Roll',
             'profShare','profCopy','profOpen','profQr','profVcard','openProfEdit','saveProf',
             'netCheck'];
  for(var i=0;i<names.length;i++){
    var n=names[i];
    if(typeof window[n]==='function') window[n]=guard(n,window[n]);
  }
})();
/* الوصل مع الخادم: الدخول بالبريد وكلمة المرور، ثم كل نداءات الواجهة تمر من هنا.
   الواجهة تنادي google.script.run كما كانت، وهذا الملف يحوّل كل نداء إلى دالة في قاعدة البيانات. */
(function(){
'use strict';
var C=window.ZQ_CONFIG, KEY='zoqSession', S=null, REFR=null;
try{ S=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
function keep(s){ S=s; try{ if(s) localStorage.setItem(KEY,JSON.stringify(s)); else localStorage.removeItem(KEY); }catch(e){} }

function http(path,body,tok,method){
  return fetch(C.url+path,{ method:method||'POST',
    headers:Object.assign({ 'Content-Type':'application/json', apikey:C.key },tok?{ Authorization:'Bearer '+tok }:{}),
    body:body===undefined?undefined:JSON.stringify(body) })
  .then(function(r){ return r.text().then(function(t){
    var j=null; try{ j=t?JSON.parse(t):null; }catch(e){}
    if(r.ok) return j;
    var e=new Error((r.status>=500||r.status===429)?('HTTP 50'+(r.status===429?3:r.status%10)):((j&&(j.message||j.msg||j.error_description))||('HTTP '+r.status)));
    e.status=r.status; e.code=j&&(j.error_code||j.code); throw e;
  }); }, function(){ throw new Error('Failed to fetch'); });
}
function session(j){ keep({ at:j.access_token, rt:j.refresh_token, exp:Date.now()+(j.expires_in||3600)*1000, email:(j.user&&j.user.email)||(S&&S.email)||'' }); }
/* تجديد الدخول — نداء واحد مهما كثرت الطلبات معاً، وبين النوافذ المفتوحة */
function refresh(){
  if(REFR) return REFR;
  var go=function(){
    try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&S&&o.rt!==S.rt&&o.exp>Date.now()+30000){ S=o; return Promise.resolve(); } }catch(e){}
    return http('/auth/v1/token?grant_type=refresh_token',{ refresh_token:S.rt }).then(session,function(e){
      if(e.status>=400&&e.status<500){ keep(null); throw new Error('BADPIN'); } throw e; });
  };
  REFR=((navigator.locks&&navigator.locks.request)?navigator.locks.request('zoq-refresh',go):go());
  var done=function(){ REFR=null; }; REFR.then(done,done); return REFR;
}
function token(){
  if(!S) return Promise.reject(new Error('BADPIN'));
  return (S.exp<Date.now()+30000)?refresh().then(function(){ return S.at; }):Promise.resolve(S.at);
}
function rpc(name,args){
  var call=function(t){ return http('/rest/v1/rpc/'+name,args||{},t); };
  return token().then(call).catch(function(e){
    if(e.status!==401||!S) throw e;
    return refresh().then(function(){ return call(S.at); });
  });
}

/* ───── من بيانات الخادم إلى الشكل الذي تفهمه الواجهة ───── */
var K=window.ZQ_CORE, CAT0=null;
function row(tab,r){
  var o={}; K.COLS[tab].forEach(function(k){
    if(k.charAt(0)==='=') return;
    var v=r[k]; if(typeof v==='string') v=v.trim();
    o[k]=(v===''||v===undefined)?null:v;
  });
  o.id=String(r.id);
  if(tab==='sal') o.id=Number(o.id)||o.id;
  if(tab==='pay') o.saleId=(o.saleId===null)?null:Number(o.saleId);
  K.NUM.forEach(function(k){ if(o.hasOwnProperty(k)) o[k]=(o[k]===null)?null:Number(o[k]); });
  return o;
}
K.row=row;
function snap(tabs){ var s={}; K.KEYS.forEach(function(k){ s[k]=(tabs[k]||[]).map(function(r){ return row(k,r); }); }); return s; }
function build(j){
  var me=j.me, cfg=Object.assign({},j.cfg);
  cfg['مفتاح المساعد']=j.has.ai?'1':''; cfg['توكن بوت تيليغرام']=j.has.tg?'1':''; cfg['قفل عند الفتح']='1';
  var st=K.state(snap(j.tabs),cfg,
    { id:me.owner?'owner':me.id, name:me.name, role:me.role, pages:me.pages, owner:me.owner?1:0, keep:me.keep },
    (j.users||[]).map(function(u){ return { id:u.id, name:u.name, role:u.role, pages:u.pages, active:u.active, keep:u.keep, pin:u.email }; }));
  st.email=(S&&S.email)||'';
  /* أسماء الشركاء وبيانات المعمل من الإعدادات — لا تُكتب في الكود المنشور */
  window.PTRN=String(cfg['الشركاء']||'').split(',').map(function(x){ return x.trim(); }).filter(String);
  CAT0=CAT0||window.CATS.slice();
  window.CATS=CAT0.slice(0,7).concat(window.PTRN.map(function(n){ return ['مصروف '+n,'draw','مسحوبات شركاء','cust']; }),CAT0.slice(7));
  Object.assign(window.FACT,{ name:st.prof.name, owner:st.prof.owner, phone:st.prof.phone, addr:st.prof.addr, mail:st.prof.mail, slogan:st.prof.slogan });
  return JSON.stringify(st);
}
function state(){ return rpc('zq_state').then(build); }
function js(p){ return p.then(function(r){ return JSON.stringify(r); }); }
function later(t){ return function(){ return Promise.reject(new Error('NOPERM:'+t)); }; }

/* ───── ما الذي سيتغيّر لو رجعنا إلى نسخة؟ ───── */
function diff(id){
  return Promise.all([rpc('zq_backup_get',{ b:id }), rpc('zq_state')]).then(function(a){
    var b=a[0], bt={}, out=[], tot={ gone:0, back:0, changed:0 };
    b.recs.forEach(function(x){ (bt[x[0]]=bt[x[0]]||[]).push(Object.assign({},x[2],{ id:x[1] })); });
    K.KEYS.forEach(function(k){
      var N={}, B={}, gone=[], back=[], chg=[], i;
      (a[1].tabs[k]||[]).forEach(function(r){ N[r.id]=r; }); (bt[k]||[]).forEach(function(r){ B[r.id]=r; });
      for(i in N){ if(!B[i]) gone.push(K.label(k,N[i])); else if(K.sig(k,N[i])!==K.sig(k,B[i])) chg.push(K.label(k,N[i])); }
      for(i in B) if(!N[i]) back.push(K.label(k,B[i]));
      if(!gone.length&&!back.length&&!chg.length) return;
      tot.gone+=gone.length; tot.back+=back.length; tot.changed+=chg.length;
      out.push({ key:k, name:K.TAB[k], gone:gone.slice(0,60), goneN:gone.length, back:back.slice(0,60), backN:back.length, chg:chg.slice(0,60), chgN:chg.length });
    });
    return JSON.stringify({ name:b.tag, when:b.when, total:tot, sheets:out });
  });
}

var API={
  getState:state, freshState:state, refreshSheet:state,
  refreshSheetBg:function(){ return Promise.resolve(1); },
  mutate:function(p,key,act,rec,op){
    var r=rec?JSON.parse(rec):{};
    if(act==='settings'){ var o={}; for(var k in (r.pairs||{})) o[K.COST_KEYS[k]||k]=r.pairs[k]; r={ pairs:o }; }
    if(key==='usr'&&r.pin){ r.email=r.pin; delete r.pin; }
    return js(rpc('zq_mutate',{ t:key, a:act, r:r, op:op||null }));
  },
  logList:function(p,f,t,n,s){ return js(rpc('zq_log',{ dfrom:f||'', dto:t||'', lim:n||400, since:s||'' })); },
  revInfo:function(){ return js(rpc('zq_rev_info')); },
  revDone:function(p,s){ return js(rpc('zq_rev_done',{ stamp:s||'' })); },
  revItem:function(p,l){ return js(rpc('zq_rev_item',{ l:l })); },
  revSnap:function(p,l){ return js(rpc('zq_rev_snap',{ l:l })); },
  revUndo:function(p,l){ return js(rpc('zq_rev_undo',{ l:l })); },
  mtcSet:function(p,t){ return js(rpc('zq_match',{ txt:t })); },
  cashChkAdd:function(p,j){ return js(rpc('zq_cash',{ a:'add', r:JSON.parse(j) })); },
  cashChkDel:function(p,id){ return js(rpc('zq_cash',{ a:'del', r:{ id:id } })); },
  bkList:function(){ return rpc('zq_backups').then(function(l){ return JSON.stringify({ keep:30, hour:'٣', auto:1,
    items:l.map(function(x){ return { id:x.id, when:x.when, name:'دفتر — '+x.when+' — '+x.tag }; }) }); }); },
  bkNow:function(){ return js(rpc('zq_backup_now')); },
  bkDiff:function(p,id){ return diff(id); },
  bkRestore:function(p,id){ return js(rpc('zq_backup_restore',{ b:id })); },
  ordPending:later('ربط برنامج الطلبيات غير مفعّل بعد.'), importOrd:later('ربط برنامج الطلبيات غير مفعّل بعد.')
};
['aiParse','aiTest','askAI','netOk'].forEach(function(n){ API[n]=later('المساعد الذكي غير مفعّل بعد.'); });
['tgCode','tgDropToken','tgHook','tgHookRelay','tgRelayInfo'].forEach(function(n){ API[n]=later('بوت تيليغرام غير مفعّل بعد.'); });

function runner(ok,bad){
  return new Proxy({},{ get:function(_,n){
    if(n==='withSuccessHandler') return function(f){ return runner(f,bad); };
    if(n==='withFailureHandler') return function(f){ return runner(ok,f); };
    return function(){
      var f=API[n], p=f?f.apply(null,arguments):Promise.reject(new Error('دالة غير معروفة: '+String(n)));
      p.then(function(r){ if(ok) ok(r); },function(e){ if(bad) bad(e); else console.error(e); });
    };
  } });
}
window.google={ script:{ run:runner() } };

window.ZQ={
  has:function(){ return !!S; }, email:function(){ return S?S.email:''; },
  login:function(mail,pw){ return http('/auth/v1/token?grant_type=password',{ email:mail, password:pw }).then(session); },
  logout:function(){ var t=S&&S.at; keep(null); if(t) http('/auth/v1/logout?scope=local',{},t).catch(function(){}); },
  password:function(cur,pw){ return http('/auth/v1/token?grant_type=password',{ email:S.email, password:cur }).then(function(j){ session(j); return http('/auth/v1/user',{ password:pw },S.at,'PUT'); }); },
  importAll:function(d){ return rpc('zq_import',{ d:d }); },
  backup:function(id){ return rpc('zq_backup_get',{ b:id }); }
};
})();
startSplash();
/* بلا رمز دخول — يفتح مباشرة */
window.addEventListener('load',function(){ doLogin(true); });
window.addEventListener('beforeunload',function(e){
  if(Q.length||SENDING){ e.preventDefault(); e.returnValue=''; return ''; }
});
