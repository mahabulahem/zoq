/* ═════════════════ الحالة ═════════════════ */
var BUILD = '__VERSION__';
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
  toast('حدث خطأ — راجع «سجل الأخطاء» في صفحة المزيد');
});
window.addEventListener('unhandledrejection',function(e){ logErr('وعد', e.reason||{message:'?'}); });

var ST=null, VIEW='home', PERIOD='all', QUERY='', CATF='', SEG={}, MCUR=-1, THEME='zoq';
var NAV = [
  ['home','الرئيسية'],
  ['exp','المصاريف'],
  ['sal','المبيعات'],
  ['add','إضافة'],
  ['cust','الزبائن'],
  ['cost','الكلفة'],
  ['more','المزيد']
];
/* كل صفحة: الدالة التي ترسمها، عنوانها، القسم الذي تتبع له في الشريط، وهل يظهر زر الإضافة */
var PAGES = {
  keys:{ draw:function(){ return scrKeys(); }, title:'اختصاراتي', nav:'more' },
  ezf:{ draw:function(){ return scrEzf(); }, title:'إضافة' },
  ezlist:{ draw:function(){ return scrEzList(); }, title:'ما سجّلته' },
  ezcash:{ draw:function(){ return scrEzCash(); }, title:'الصندوق' },
  ezdue:{ draw:function(){ return scrEzDue(); }, title:'من عليه لنا' },
  ezwin:{ draw:function(){ return scrEzWin(); }, title:'كم ربحنا' },
  eztools:{ draw:function(){ return scrEzTools(); }, title:'الأدوات' },
  ezday:{ draw:function(){ return scrEzDay(); }, title:'ملخص اليوم' },
  ezagain:{ draw:function(){ return scrEzAgain(); }, title:'تكرار بيعة' },
  ezowe:{ draw:function(){ return scrEzOwe(); }, title:'ماذا علينا' },
  ezlana:{ draw:function(){ return scrEzLana(); }, title:'ماذا لنا' },
  ezws:{ draw:function(){ return scrEzWs(); }, title:'عند الورشات' },
  ezdates:{ draw:function(){ return scrEzDates(); }, title:'مواعيد ومهام' },
  ezprice:{ draw:function(){ return scrEzPrice(); }, title:'حساب سعر البيع' },
  ezcount:{ draw:function(){ return scrEzCount(); }, title:'عدّ النقود' },
  ezcalc:{ draw:function(){ return scrEzCalc(); }, title:'آلة حاسبة' },
  ezset:{ draw:function(){ return scrEzSet(); }, title:'الإعدادات' },
  ezcfg:{ draw:function(){ return scrEzCfg(); }, title:'أزرار الوضع السهل' },
  quick:{ draw:function(){ return scrQuick(); }, title:'اكتب سطر', nav:'more' },
  cat1:{ draw:function(){ return scrCat1(); }, title:'حركة تصنيف', nav:'exp' },
  yinv1:{ draw:function(){ return scrYinv1(); }, title:'فاتورة شراء خيط', nav:'more' },
  ai:{ draw:function(){ return scrAi(); }, title:'المساعد الذكي', nav:'more' },
  prof:{ draw:function(){ return scrProf(); }, title:'بطاقة المعمل', nav:'more' },
  home:{ draw:function(){ return ezOn()?ezHome():scrHome(); }, title:'دفتر المعمل' },
  exp:{ draw:function(){ return scrExp(); }, title:'المصاريف' },
  sal:{ draw:function(){ return scrSal(); }, title:'المبيعات' },
  cust:{ draw:function(){ return scrCust(); }, title:'الزبائن' },
  more:{ draw:function(){ return scrMore(); }, title:'المزيد' },
  more1:{ draw:function(){ return scrMore1(); }, title:'ترتيب الصفحات', nav:'more' },
  expk:{ draw:function(){ return scrExpk(); }, title:'تصنيف المصاريف', nav:'more' },
  mcl:{ draw:function(){ return scrMcl(); }, title:'ربح الشهر', nav:'more' },
  zak:{ draw:function(){ return scrZak(); }, title:'الزكاة', nav:'more' },
  usr:{ draw:function(){ return scrUsr(); }, title:'الحسابات والصلاحيات', nav:'more' },
  sal1:{ draw:function(){ return scrSal1(); }, title:'تفاصيل البيعة', nav:'sal' },
  pay1:{ draw:function(){ return scrPay1(); }, title:'تفاصيل الدفعة', nav:'cust' },
  stm:{ draw:function(){ return scrStm(); }, title:'كشف حركة', nav:'more' },
  fx:{ draw:function(){ return scrFx(); }, title:'تصريف العملة', nav:'more' },
  cap:{ draw:function(){ return scrOne('cap'); }, title:'الدفعات الواردة لرأس المال', nav:'more' },
  sum:{ draw:function(){ return scrSum(); }, title:'الملخص التفصيلي', nav:'more' },
  cfg:{ draw:function(){ return scrCfg(); }, title:'الإعدادات', nav:'more' },
  bk:{ draw:function(){ return scrBk(); }, title:'النسخ الاحتياطية', nav:'more' },
  obl:{ draw:function(){ return scrObl(); }, title:'التزامات وأقساط', nav:'more' },
  notes:{ draw:function(){ return scrNotes(); }, title:'الملاحظات والمهام', nav:'more' },
  tgin:{ draw:function(){ return scrTg(); }, title:'دفتر المعمل', nav:'more' },
  merch:{ draw:function(){ return scrMerch(); }, title:'الزبائن والموردين', nav:'more' },
  merch1:{ draw:function(){ return scrMerch1(); }, title:'صفحة المورّد', nav:'more' },
  mtc:{ draw:function(){ return scrMtc(); }, title:'مطابقة حساب', nav:'more' },
  cash:{ draw:function(){ return scrCash(); }, title:'مطابقة السيولة', nav:'more' },
  cost:{ draw:function(){ return scrCost(); }, title:'حاسبة كلفة الدزينة' },
  ord:{ draw:function(){ return scrOrder(); }, title:'حاسبة الطلبية', nav:'cost' },
  dbt:{ draw:function(){ return scrDebt(); }, title:'الديون الخارجية', nav:'more' },
  look:{ draw:function(){ return scrLook(); }, title:'الألوان والتصميم' },
  capk:{ draw:function(){ return scrCapk(); }, title:'دفتر المعمل' },
  ph1:{ draw:function(){ return scrPh1(); }, title:'دفتر المعمل' },
  ast:{ draw:function(){ return scrAssets(); }, title:'دفتر المعمل' },
  spl:{ draw:function(){ return scrSplit(); }, title:'دفتر المعمل' },
  cfgWeek:{ draw:function(){ return scrCfgG('week'); }, title:'المصاريف الأسبوعية', nav:'cost' },
  cfgYarn:{ draw:function(){ return scrCfgG('yarn'); }, title:'أسعار الخيوط', nav:'cost' },
  cfgWt:{ draw:function(){ return scrCfgG('wt'); }, title:'أوزان الدزينة', nav:'cost' },
  ptr:{ draw:function(){ return scrPtr(); }, title:'الشركاء ورأس المال', nav:'more' },
  ptr1:{ draw:function(){ return scrPtr1(); }, title:'صفحة الشريك', nav:'more' },
  cust1:{ draw:function(){ return scrCust1(); }, title:'صفحة الزبون', nav:'cust' },
  inv:{ draw:function(){ return scrInv(); }, title:'فاتورة مبيع', nav:'sal' },
  wh:{ draw:function(){ return scrWh(); }, title:'المستودع', nav:'more' },
  mat1:{ draw:function(){ return scrMat1(); }, title:'صفحة المادة', nav:'more' },
  prod:{ draw:function(){ return scrProd(); }, title:'سجل الإنتاج', nav:'more' },
  pack:{ draw:function(){ return scrPack(); }, title:'الامبلاج', nav:'more' },
  pk1:{ draw:function(){ return scrPk1(); }, title:'ورشة امبلاج', nav:'more' },
  rcpt:{ draw:function(){ return scrRcpt(); }, title:'وصل', nav:'more' },
  mov:{ draw:function(){ return scrMov(); }, title:'كل حركات المال', nav:'more' },
  aud:{ draw:function(){ return scrAud(); }, title:'آخر التغييرات', nav:'more' },
  rev:{ draw:function(){ return scrRev(); }, title:'مراجعة التغييرات' },
  und:{ draw:function(){ return scrRev(); }, title:'دفتر المعمل' },
  mrep:{ draw:function(){ return scrMrep(); }, title:'التقرير الشهري', nav:'more' },
  excat:{ draw:function(){ return scrExcat(); }, title:'مراجعة التصنيفات', nav:'more' },
  sug:{ draw:function(){ return scrSug(); }, title:'اقتراحات تطويرية', nav:'more' },
  xtbl:{ draw:function(){ return scrXtbl(); }, title:'تصدير جدول', nav:'more' }
};
/* الفترة: يوم d:2026-12-30، شهر cur أو m:2026-11، سنة y:2026، الكل all، وتحت «مخصص» مدد جاهزة أو تاريخان */
var PERIODS=[['m3','آخر 3 أشهر'],['m6','آخر 6 أشهر'],['y1','آخر سنة'],['cust','من تاريخ إلى تاريخ']];
/* المدة اليدوية — تنحفظ بالجهاز حتى لا تضيع عندما تنقّل بين الصفحات */
var CUST = { from:'', to:'' };
try{
  var _cf=localStorage.getItem('daftarCustFrom'), _ct=localStorage.getItem('daftarCustTo');
  if(_cf) CUST.from=_cf; if(_ct) CUST.to=_ct;
}catch(e){}
var FORMS = {
  wtr: { list:'walTx', title:'تعبئة شام كاش', f:[
    {k:'dir',l:'الاتجاه',t:'pick',opts:['نقدي ← شام كاش','شام كاش ← نقدي'],def:'نقدي ← شام كاش',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['دولار','سوري'],def:'دولار',req:1},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  cap: { list:'capital', title:'دفعة واردة لرأس المال', f:[
    {k:'partner',l:'الشريك — من دفعها',t:'ptr',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'from',l:'من من / المصدر',t:'text',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'method',l:'طريقة الاستلام',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
  exp: { list:'expenses', title:'مصروف بالدولار', f:[
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'cat',l:'التصنيف',t:'cat'},
    {k:'desc',l:'البيان',t:'text',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'kind',l:'نوع المصروف',t:'pick',opts:['جاري','تأسيسي'],def:'جاري'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
  syp: { list:'syp', title:'مصروف بالسوري', f:[
    {k:'amount',l:'المبلغ (ل.س)',t:'num',req:1},
    {k:'rate',l:'سعر الدولار',t:'num',req:1},
    {k:'cat',l:'التصنيف',t:'cat'},
    {k:'desc',l:'البيان',t:'text',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'kind',l:'نوع المصروف',t:'pick',opts:['جاري','تأسيسي'],def:'جاري'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
  sal: { list:'sales', title:'بيعة', f:[
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'lines',l:'الأنواع والأسعار',t:'lines'},
    {k:'date',l:'تاريخ البيعة',t:'date'},
    {k:'deliv',l:'دزينات مسلّمة',ph:'كاملة',t:'num'},
    {k:'disc',l:'خصم على البيعة $',t:'num'},
    {k:'discNote',l:'ملاحظة الخصم',t:'text'},
    {k:'advance',l:'دفعة مقبوضة مع البيعة $',t:'adv'} ]},
  pay: { list:'payments', title:'دفعة من زبون', f:[
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'rate',l:'سعر التعادل (ليرة لكل دولار)',t:'num'},
    {k:'saleId',l:'البيعة',t:'sale'},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'disc',l:'خصم ممنوح للزبون $',t:'num'},
    {k:'method',l:'طريقة القبض',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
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
    {k:'name',l:'اسم الأصل',t:'text',req:1},
    {k:'date',l:'تاريخ الشراء',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  ptrx:{ list:'ptrTx', title:'تسوية بين شريكين', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'from',l:'من شريك — الدافع',t:'ptr',req:1},
    {k:'to',l:'لشريك — المستلم',t:'ptr',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'src',l:'مصدر المال',t:'pick',opts:['خاص','صندوق المعمل'],def:'خاص'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mpay:{ list:'merchPays', title:'دفعة مورّد', f:[
    {k:'merchant',l:'المورّد',t:'merch',req:1},
    {k:'dir',l:'الحركة',t:'pick',opts:['دفعت له','قبضت منه'],def:'دفعت له'},
    {k:'cur',l:'العملة',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'rate',l:'سعر الدولار',t:'num'},
    {k:'invId',l:'الفاتورة',t:'yinv'},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'method',l:'طريقة الدفع',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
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
    {k:'dir',l:'الحركة',t:'pick',opts:['استدنت','سدّدت'],def:'استدنت'},
    {k:'party',l:'من من',t:'text',req:1},
    {k:'cur',l:'العملة',t:'pick',opts:['دولار','سوري'],def:'دولار'},
    {k:'amount',l:'المبلغ',t:'num',req:1},
    {k:'rate',l:'سعر الدولار',ph:'آخر سعر',t:'num'},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pri: { list:'priors', title:'ذمة خارجية', f:[
    {k:'customer',l:'الزبون',t:'cust',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1} ]},
  obl: { list:'obligations', title:'التزام / اتفاقية أقساط', f:[
    {k:'title',l:'البيان — ما الذي اشتُري',t:'text',req:1},
    {k:'party',l:'الجهة / لمن',t:'text'},
    {k:'total',l:'المبلغ الكلي $',t:'num',req:1},
    {k:'monthly',l:'القسط الشهري $',t:'num',req:1},
    {k:'months',l:'عدد الأشهر',ph:'مفتوحة',t:'num'},
    {k:'prePaid',l:'مدفوع سابقاً $',t:'num'},
    {k:'start',l:'تاريخ أول قسط',t:'date'},
    {k:'dueDay',l:'موعد الدفع بالشهر',t:'pick',
     opts:['أول الشهر','نص الشهر','آخر الشهر','تاريخ أحدّده'],def:'آخر الشهر'},
    {k:'dueDate',l:'تاريخ الاستحقاق — إذا اخترت «تاريخ أحدّده»',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  opay:{ list:'oblPays', title:'دفعة قسط', f:[
    {k:'oblId',l:'الالتزام',t:'obl',req:1},
    {k:'amount',l:'المبلغ $',t:'num',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'method',l:'طريقة الدفع',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'},
    {k:'wal',l:'المحفظة',t:'pick',opts:['نقدي','شام كاش'],def:'نقدي'} ]},
  note:{ list:'notes', title:'ملاحظة', f:[
    {k:'title',l:'العنوان',t:'text',req:1},
    {k:'folder',l:'المجلّد',ph:'بلا مجلّد',t:'folder'},
    {k:'body',l:'النص',t:'area'},
    {k:'date',l:'التاريخ',t:'date'} ]},
  task:{ list:'tasks', title:'مهمة', f:[
    {k:'title',l:'المهمة',t:'text',req:1},
    {k:'prio',l:'الأولوية',t:'pick',opts:['مهمة جدًا','مهمة','عادية']},
    {k:'due',l:'تاريخ وجوب التنفيذ',t:'date'},
    {k:'note',l:'تفاصيل',t:'area'},
    {k:'date',l:'تاريخ الإضافة',t:'date'} ]},
  fx:{ list:'fx', title:'تصريف عملة', f:[
    {k:'dir',l:'الاتجاه',t:'pick',opts:['دولار ← سوري','سوري ← دولار'],def:'دولار ← سوري',req:1},
    {k:'usd',l:'المبلغ بالدولار $',t:'num',req:1},
    {k:'rate',l:'سعر الصرف',t:'num',req:1},
    {k:'date',l:'التاريخ',t:'date'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  cus:{ list:'custRecs', title:'زبون', f:[
    {k:'name',l:'اسم الزبون',t:'text',req:1},
    {k:'phone',l:'رقم الهاتف',ph:'مع رمز الدولة',t:'tel'},
    {k:'whats',l:'رقم واتساب',ph:'نفس رقم الهاتف',t:'tel'},
    {k:'address',l:'العنوان',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  merch:{ list:'merchants', title:'مورّد', f:[
    {k:'name',l:'اسم المورّد',t:'text',req:1},
    {k:'phone',l:'رقم الهاتف',ph:'مع رمز الدولة',t:'tel'},
    {k:'whats',l:'رقم واتساب',ph:'نفس رقم الهاتف',t:'tel'},
    {k:'address',l:'العنوان',t:'text'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pack:{ list:'packing', title:'حركة امبلاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['تسليم للورشة','استلام من الورشة'],req:1},
    {k:'shop',l:'ورشة الامبلاج',t:'shop',req:1},
    {k:'ref',l:'عن أي تسليم؟',t:'pkref'},
    {k:'kind',l:'النوع',t:'pick',opts:['رجالي','نسواني','ولادي']},
    {k:'len',l:'الطول',t:'pick',opts:['قصير','طويل']},
    {k:'dozens',l:'عدد الدزينات',t:'num',req:1},
    {k:'cur',l:'عملة السعر',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'price',l:'سعر امبلاج الدزينة',t:'num'},
    {k:'rate',l:'سعر الدولار وقتها',t:'num'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  pkpay:{ list:'expenses', title:'دفعة لورشة امبلاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'shop',l:'ورشة الامبلاج',t:'shop',req:1},
    {k:'cur',l:'عملة الدفع',t:'pick',opts:['$','ل.س'],def:'$'},
    {k:'amount',l:'المبلغ المدفوع',t:'num',req:1},
    {k:'disc',l:'خصم من الورشة',t:'num'},
    {k:'rate',l:'سعر الدولار وقتها',t:'num'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mat:{ list:'materials', title:'مادة خام', f:[
    {k:'name',l:'اسم المادة',t:'text',req:1},
    {k:'cat',l:'التصنيف',t:'pick',opts:['خيط','سباندكس','بوليستر','ليكرا','امبلاج','قطع غيار','أخرى']},
    {k:'unit',l:'واحدة القياس',t:'pick',opts:['كغ','قطعة','متر','علبة','دزينة']},
    {k:'open',l:'الرصيد الافتتاحي',t:'num'},
    {k:'price',l:'سعر الوحدة $',t:'num'},
    {k:'minQty',l:'حد التنبيه',t:'num'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  mmov:{ list:'matMoves', title:'حركة مستودع', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'matId',l:'المادة',t:'mat',req:1},
    {k:'dir',l:'نوع الحركة',t:'pick',opts:['وارد — شراء','صادر — استهلاك','وارد — جرد','صادر — تالف']},
    {k:'qty',l:'الكمية',t:'num',req:1},
    {k:'price',l:'سعر الوحدة $',t:'num'},
    {k:'note',l:'ملاحظات',t:'text'} ]},
  prod:{ list:'production', title:'دفعة إنتاج', f:[
    {k:'date',l:'التاريخ',t:'date'},
    {k:'dir',l:'الحركة',t:'pick',opts:['إنتاج','إخراج من المستودع']},
    {k:'kind',l:'النوع',t:'pick',opts:['رجالي','نسواني','ولادي']},
    {k:'len',l:'الطول',t:'pick',opts:['قصير','طويل']},
    {k:'color',l:'اللون',t:'pick',opts:['أسود','أبيض','كحلي','جينز','فواتح','رمادي','مشكّل']},
    {k:'dozens',l:'الكمية (دزينة)',t:'num',req:1},
    {k:'weight',l:'وزن الدزينة (غ)',ph:'من الحاسبة',t:'num'},
    {k:'cost',l:'كلفة الدزينة $',ph:'من الحاسبة',t:'num'},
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
