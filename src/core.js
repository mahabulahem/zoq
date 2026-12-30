/* مولَّد من كود البرنامج القديم — نفس حساب الحالة حرفياً */
window.ZQ_CORE=(function(){
'use strict';
var _CFG={},_USR=null,_USERS=[];
function cfgAll_(){ return _CFG; }
function users_(){ return _USERS; }
function role_(){ return _USR.role; }
function liteCfg_(){ return String(_USR.pages||'').indexOf('cfglite')>-1; }
function ss_(){ return { getUrl:function(){ return ''; }, getSpreadsheetTimeZone:function(){ return ''; } }; }
var _OUT=null, Utilities={ formatDate:function(d){ var z=function(n){ return (n<10?'0':'')+n; }; return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); } };
function sheet_(){ return { getRange:function(){ return { setNumberFormat:function(){} }; } }; }
function writeBlock_(s,v){ _OUT=v; }
/* عنوان بطاقة المعمل العامة: مجلد card بجانب البرنامج */
function appUrl_(){ return typeof location==='undefined'||_CFG['بطاقة المعمل العامة']==='موقوفة' ? '' : location.origin+location.pathname.replace(/[^\/]*$/,'')+'card/'; }
function qrCached_(t,px){ return qrSvg_(t,px); }
var SECRET=['مفتاح المساعد','توكن بوت تيليغرام','سر رابط تيليغرام','رمز الدخول','رمز ربط تيليغرام','محادثات تيليغرام','تتبّع تيليغرام'];
var TAB = {
  cap:  'رأس المال',
  exp:  'المصاريف',
  syp:  'مصاريف الليرة',
  sal:  'المبيعات',
  pay:  'دفعات الزباين',
  pri:  'ذمم خارجية',
  obl:  'التزامات وأقساط',
  opay: 'دفعات الالتزامات',
  note: 'دفتر الملاحظات',
  task: 'المهام',
  merch:'أرشيف التجار',
  cus:  'أرشيف الزباين',
  usr:  'المستخدمين',
  mcl:  'إقفال الشهر',
  zak:  'سجل الزكاة',
  fx:   'تصريف العملة',
  dbt:  'الديون الخارجية',
  spl:  'تسويات الأرباح',
  mpay: 'دفعات الموردين',
  ptrx: 'تسويات بين الشركاء',
  ast:  'أصول المعمل',
  mat:  'المواد الخام',
  mmov: 'حركة المستودع',
  prod: 'الإنتاج',
  pack: 'الامبلاج',
  cst:  'الكلف المحفوظة',
  yinv: 'فواتير الخيط',
  led:  'سجل الزباين',
  tgin: 'مدخلات تيليغرام',
  wtr:  'تعبئة شام كاش',
  sug:  'اقتراحات تطويرية',
  sum:  'الملخص',
  log:  'سجل التغييرات',
  cfg:  'الإعدادات'
};
var COLS = {
  cap: ['date', 'from',     'amount',  'method',  'note',   'id',  'partner', 'addedAt', 'wal'],
  exp: ['date', 'desc',     'cat',     'amount',  'id',   'kind', 'shop', 'disc', 'addedAt', 'wal'],
  syp: ['date', 'desc',     'amount',  'rate',    '=usd',   'id',  'shop', 'disc',
        'cat', 'kind', 'addedAt', 'wal'],
  sal: ['id',   'date',     'customer','item',    'dozens', 'deliv', 'cost', 'price',
        '=remain', '=agreed', '=delivVal', '=delivCost', '=profit', '=paid', '=left', 'disc', 'addedAt', 'lines', 'discNote'],
  pay: ['date', 'customer', 'saleId',  'amount',  'method', 'note', 'id', 'disc', 'addedAt', 'wal',
        'cur', 'samt', 'rate'],
  pri: ['customer', 'amount', 'id', 'addedAt'],
  obl:  ['title','party','total','monthly','months','start','dueDay','note','id',
         '=paid','=left','=next','prePaid','dueDate', 'addedAt'],
  opay: ['date','oblId','amount','method','note','id', 'addedAt', 'wal'],
  note: ['folder','title','body','date','id', 'addedAt'],
  task: ['title','prio','due','done','note','date','id', 'addedAt'],
  merch:['name','phone','whats','address','note','id', 'addedAt'],
  cus:  ['name','phone','whats','address','note','id', 'addedAt'],
  usr:  ['name','pin','role','pages','active','note','id','keep', 'addedAt'],
  mcl:  ['month','yarnEnd','goodsEnd','note','id','openBal','yarnOpen','goodsOpen', 'addedAt'],
  zak:  ['date','base','nisab','rate','zakat','settings','note','id', 'addedAt'],
  fx:   ['date','dir','usd','syp','rate','note','id', 'addedAt'],
  dbt:  ['date','dir','party','cur','amount','rate','note','id','addedAt'],
  spl:  ['date','from','to','partner','pct','profit','share','draws','net','paid','note','id','addedAt'],
  mpay: ['date','merchant','invId','amount','cur','rate','method','note','id','addedAt', 'wal', 'dir'],
  ptrx: ['date','from','to','amount','src','note','id','addedAt'],
  ast:  ['name','date','note','id','addedAt'],
  sug:  ['date','kind','page','title','body','prio','status','reply','id','addedAt'],
  mat:  ['name','cat','unit','open','price','minQty','note','id', 'addedAt'],
  mmov: ['date','matId','dir','qty','price','note','id', 'addedAt'],
  prod: ['date','dir','kind','len','color','dozens','weight','cost','note','id', 'addedAt'],
  pack: ['date','dir','shop','kind','len','dozens','price','due','note','id','cur','rate',
         'ref','done', 'addedAt'],
  yinv: ['date','merchant','kind',
         'blackW','blackP','whiteW','whiteP','navyW','navyP','jeansW','jeansP',
         'lightW','lightP','greyW','greyP','spW','spP',
         'gross','disc','total','note','id', 'addedAt',
         'polyW','polyP','lyW','lyP', 'xl', 'discNote'],
  cst:  ['name','date','type','black','white','navy','jeans','light','grey',
         'spandexCost','yarnCost','fixedCost','packCost','total','price','profit','note','id', 'addedAt'],
  tgin: ['at','chat','user','key','text','rec','status','note','id','addedAt'],
  wtr:  ['date','amount','cur','dir','note','id','addedAt'],
  log:  ['at','user','role','act','key','recId','desc','id','snap']
};
var COST_KEYS = {
  rent:'اجار المحل الأسبوعي', labor:'اجار العمال الأسبوعي',
  supplies:'مستلزمات المعمل الأسبوعي', power:'الكهرباء الأسبوعي',
  weekly:'الإنتاج الأسبوعي (دزينة)', pack:'الامبلاج للدزينة',
  priceBlack:'سعر الخيط اسود', priceLight:'سعر الخيط فواتح',
  priceNavy:'سعر الخيط كحلي وجينز', priceWhite:'سعر الخيط ابيض',
  priceGrey:'سعر الخيط رمادي', priceSpandex:'سعر السباندكس',
  spandexPct:'نسبة السباندكس',
  pricePoly:'سعر البوليستر', polyPct:'نسبة البوليستر',
  wMenS:'وزن دزينة رجالي قصير (غ)',   wMenL:'وزن دزينة رجالي طويل (غ)',
  wWomenS:'وزن دزينة نسواني قصير (غ)', wWomenL:'وزن دزينة نسواني طويل (غ)',
  wKidsS:'وزن دزينة ولادي قصير (غ)',   wKidsL:'وزن دزينة ولادي طويل (غ)',
  wVizonS:'وزن دزينة فيزون قصير (غ)', wVizonL:'وزن دزينة فيزون طويل (غ)'
};
var COST_OLD = { wMenS:'وزن دزينة رجالي (غ)', wWomenS:'وزن دزينة نسواني (غ)',
                 wKidsS:'وزن دزينة ولادي (غ)' };
var COST_DEF = {
  rent:30, labor:150, supplies:35, power:150, weekly:1000, pack:0.3,
  priceBlack:2.25, priceLight:2.55, priceNavy:2.65, priceWhite:2.9,
  priceGrey:2.25, priceSpandex:2.65, spandexPct:0.4,
  pricePoly:2.4, polyPct:0,
  wMenS:550, wMenL:750, wWomenS:470, wWomenL:640, wKidsS:370, wKidsL:500,
  wVizonS:430, wVizonL:590
};
var DATA_KEYS = ['cap','exp','syp','sal','pay','pri','obl','opay','note','task','merch','cus','cst',
                 'mat','mmov','prod','pack','yinv','usr','mcl','zak','fx','dbt','spl','mpay','ptrx','ast','tgin','wtr','sug'];
var R_VIEW = 'مشاهدة', R_ADD = 'إضافة', R_FULL = 'كامل';
var AI_KEY_NAME   = 'مفتاح المساعد';      
var AI_MODEL_NAME = 'موديل المساعد';      
var LOCK_NAME = 'قفل عند الفتح';
var CFG_ORD_SS = 'معرّف شيت الطلبيات';
var PROF_KEYS = {
  name:  'بروفايل: الاسم',
  owner: 'بروفايل: صاحب المعمل',
  slogan:'بروفايل: النبذة',
  items: 'بروفايل: المنتجات',
  phone: 'بروفايل: الهاتف',
  whats: 'بروفايل: واتساب',
  mail:  'بروفايل: الإيميل',
  addr:  'بروفايل: العنوان',
  map:   'بروفايل: رابط الموقع'
};
var BK_LBL = {
  cap:['date','from','amount'],      exp:['date','desc','amount'],
  syp:['date','desc','amount'],      sal:['id','date','customer','item'],
  pay:['date','customer','amount'],  pri:['customer','amount'],
  obl:['title','party','total'],     opay:['date','amount'],
  note:['title','date'],             task:['title','due'],
  merch:['name','phone'],            cst:['name','date'],
  mat:['name','cat'],                mmov:['date','dir','qty'],
  prod:['date','kind','dozens'],     pack:['date','shop','dozens'],
  yinv:['date','merchant','total']
};
var QR_V = {
  1:[16,10,1,16,0,0],   2:[28,16,1,28,0,0],   3:[44,26,1,44,0,0],
  4:[64,18,2,32,0,0],   5:[86,24,2,43,0,0],   6:[108,16,4,27,0,0],
  7:[124,18,4,31,0,0],  8:[154,22,2,38,2,39], 9:[182,22,3,36,2,37],
  10:[216,26,4,43,1,44]
};
var QR_AL = {
  1:[], 2:[6,18], 3:[6,22], 4:[6,26], 5:[6,30],
  6:[6,34], 7:[6,22,38], 8:[6,24,42], 9:[6,26,46], 10:[6,28,50]
};
var QR_EXP = [], QR_LOG = [];
(function () {
  var x = 1, i;
  for (i = 0; i < 255; i++) {
    QR_EXP[i] = x; QR_LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 285;                 /* كثير الحدود ١٠٠٠١١١٠١ */
  }
  for (i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255];
})();
var PROF_DEF={name:'معمل ذوق للجوارب الفاخرة',owner:'',slogan:'تصنيع جوارب بجودة فاخرة وأسعار منافسة',items:'',phone:'',whats:'',mail:'',addr:'',map:''};
var NUM=['amount', 'rate', 'dozens', 'deliv', 'cost', 'price',
     'total', 'monthly', 'months', 'done',
     'black', 'white', 'navy', 'jeans', 'light', 'grey',
     'open', 'minQty', 'qty', 'weight',
     'spandexCost', 'yarnCost', 'fixedCost', 'packCost', 'profit',
     'blackW', 'blackP', 'whiteW', 'whiteP', 'navyW', 'navyP', 'jeansW', 'jeansP',
     'lightW', 'lightP', 'greyW', 'greyP', 'spW', 'spP',
     'polyW', 'polyP', 'lyW', 'lyP',
     'gross', 'disc', 'advance','samt'];
function costCfg_(cfg) {
  var out = {};
  for (var k in COST_KEYS) {
    var v = cfg[COST_KEYS[k]];
    if ((v === '' || v === null || v === undefined) && COST_OLD[k]) v = cfg[COST_OLD[k]];
    out[k] = (v === '' || v === null || v === undefined) ? COST_DEF[k] : Number(v);
  }
  return out;
}
function csv_(s) {
  return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(String);
}
function delivOf_(rec) {
  if (rec.deliv === null || rec.deliv === undefined || rec.deliv === '') return (rec.dozens || 0);
  return Number(rec.deliv) || 0;
}
function stateFrom_(S) {
  var cfg = cfgAll_();
  var st = {
    capital:  S.cap, expenses: S.exp, syp: S.syp,
    sales:    S.sal, payments: S.pay, priors: S.pri,
    obligations: S.obl, oblPays: S.opay,
    notes:    S.note, tasks: S.task, merchants: S.merch, custRecs: S.cus,
    closes:   S.mcl, zakats: S.zak, fx: S.fx,
    users:    (role_() === R_FULL) ? users_().map(function (u) {
                return { id: u.id, name: u.name, role: u.role, pages: u.pages,
                         active: u.active, keep: u.keep ? 1 : 0, hasPin: u.pin ? 1 : 0,
                         pin: u.pin };
              }) : [],
    costs:    S.cst, cost: costCfg_(cfg), yarnInv: S.yinv, debts: S.dbt, splits: S.spl,
    merchPays: S.mpay, ptrTx: S.ptrx, assets: S.ast, suggestions: S.sug,
    materials: S.mat, matMoves: S.mmov, production: S.prod, packing: S.pack,
    tgIn:     S.tgin,
    walTx:    S.wtr,
    tgOn:     !!String(cfg['توكن بوت تيليغرام'] || '').trim(),
    tgBot:    String(cfg['اسم بوت تيليغرام'] || ''),
    tgRelay:  String(cfg['وسيط تيليغرام'] || ''),
    cfgLite:  liteCfg_() ? 1 : 0,
    rate:     Number(cfg['سعر الدولار'] || 13100),
    cats:     csv_(cfg['التصنيفات']),
    theme:    String(cfg['الثيم:' + (((_USR && _USR.id) || 'owner'))]
                     || cfg['الثيم'] || 'zoq'),
    themeKey: 'الثيم:' + (((_USR && _USR.id) || 'owner')),
    aiOn:     !!String(cfg[AI_KEY_NAME] || '').trim(),
    aiModel:  String(cfg[AI_MODEL_NAME] || '').trim(),
    mixDef:   String(cfg['توزيع الألوان الافتراضي'] || '2,2,2,2,2,2'),
    homeCards: (cfg['بطاقات الرئيسية'] === undefined) ? null
               : String(cfg['بطاقات الرئيسية']),
    nameLinks: String(cfg['ربط الأسماء'] || ''),
    yarnVars: String(cfg['أصناف الخيط'] || ''),
    yarnCount: String(cfg['جرد الخيط'] || ''),
    pkSplit: (cfg['فصل الامبلاج'] === undefined) ? '' : String(cfg['فصل الامبلاج']),
    moreOrder: String(cfg['ترتيب المزيد'] || ''),
    homeLinks: String(cfg['اختصارات الرئيسية'] === 'none' ? '' : (cfg['اختصارات الرئيسية'] || '')),
    yarnCats: String(cfg['تصنيفات شراء الخيط'] || 'خيوط'),
    fxFrom:   String(cfg['بداية نظام رصيد الليرة'] || '2026-09-01'),
    whFrom:   String(cfg['بداية خصم المستودع'] || '2026-09-01'),
    opayFrom: String(cfg['بداية خصم الأقساط'] || '2026-09-05'),
    shrFrom:  String(cfg['بداية النسب الجديدة'] || ''),
    capFirst: String(cfg['نسب تحمّل التأسيس الأول'] || ''),
    capExp:   String(cfg['نسب تحمّل التوسعة'] || ''),
    expFrom:  String(cfg['بداية التوسعة'] || ''),
    expIds:    String(cfg['مصاريف التوسعة'] || ''),
    capPayIds: String(cfg['دفعات رأس مال للتأسيس'] || ''),
    invOpen:   String(cfg['فواتير قديمة مفتوحة'] || ''),
    oblCap:    String(cfg['التزامات تأسيسية'] || ''),
    astLink:   String(cfg['ربط الأصول'] || ''),
    mtc:       String(cfg['مطابقة'] || ''),
    cashChk:   String(cfg['مطابقة السيولة'] || ''),
    astInfo:   String(cfg['تفاصيل الأصول'] || ''),
    astSub:    String(cfg['تصنيف بنود الأصول'] || ''),
    shrOld:   String(cfg['نسب الشركاء السابقة'] || ''),
    shrNew:   String(cfg['نسب الشركاء الحالية'] || ''),
    skin:     String(cfg['شكل النوافذ'] || 'أساسي'),
    zkCfg: {
      metal:  String(cfg['زكاة: النصاب'] || 'فضة'),
      grams:  Number(cfg['زكاة: غرامات النصاب'] || 0) || 0,
      price:  Number(cfg['زكاة: سعر الغرام'] || 0) || 0,
      priceAt:String(cfg['زكاة: تاريخ السعر'] || ''),
      cal:    String(cfg['زكاة: السنة'] || 'قمرية'),
      inv:    String(cfg['زكاة: تقييم المخزون'] || 'سعر السوق'),
      split:  String(cfg['زكاة: نصاب الشركاء'] || 'على المعمل ككل'),
      day:    String(cfg['زكاة: يوم الحساب'] || '')
    },
    sheetUrl: ss_().getUrl(),
    appUrl:   appUrl_(),
    prof:     profCfg_(cfg),
    lock:     String(cfg[LOCK_NAME] || '') === '1',
    me:       { name: (_USR && _USR.name) || 'المدير',
                role: role_(),
                pages: (_USR && _USR.pages) || '',
                owner: (_USR && _USR.owner) ? 1 : 0,
                keep: (_USR && _USR.keep === false) ? 0 : 1 },
    hasUsers: users_().filter(function (u) { return u.active && u.pin; }).length,
    qrSvg:    (function () {
                try { var u = appUrl_(); return u ? qrCached_(u, 206) : ''; }
                catch (e) { return ''; }
              })(),
    ordSsId:  String(cfg[CFG_ORD_SS] || '').trim(),
    stamp:    new Date().getTime()
  };
  var mx = 0;
  st.sales.forEach(function (s) { var n = Number(s.id); if (n > mx) mx = n; });
  st.nextSale = mx + 1;
  return st;
}
function profCfg_(cfg) {
  cfg = cfg || cfgAll_();
  var o = {}, k;
  for (k in PROF_KEYS) {
    var v = String(cfg[PROF_KEYS[k]] === undefined ? '' : cfg[PROF_KEYS[k]]).trim();
    o[k] = v || PROF_DEF[k];
  }
  if (!o.map) o.map = 'https://www.google.com/maps/search/' + encodeURIComponent(o.addr);
  return o;
}
function bkVal_(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return Utilities.formatDate(v, bkTz_(), 'yyyy-MM-dd');
  if (typeof v === 'number') return String(Math.round(v * 1e6) / 1e6);
  return String(v).trim();
}
function bkSig_(key, rec) {
  var C = COLS[key], out = [];
  for (var i = 0; i < C.length; i++) {
    if (C[i].charAt(0) === '=' ) continue;
    out.push(bkVal_(rec[C[i]]));
  }
  return out.join('§');
}
function bkLabel_(key, rec) {
  var L = BK_LBL[key] || COLS[key].slice(0, 3), out = [];
  for (var i = 0; i < L.length; i++) {
    var v = bkVal_(rec[L[i]]);
    if (v !== '') out.push(v);
  }
  return out.join(' · ') || '(سجل)';
}
function qrSvg_(text, px) {
  var m;
  try { m = qrMatrix(text); } catch (e) { return ''; }
  var n = m.length, q = 3, tot = n + q * 2, i, j, d = '';
  for (i = 0; i < n; i++) for (j = 0; j < n; j++)
    if (m[i][j]) d += 'M' + (j + q) + ' ' + (i + q) + 'h1v1h-1z';
  return '<svg viewBox="0 0 ' + tot + ' ' + tot + '" width="' + px + '" height="' + px
    + '" shape-rendering="crispEdges" role="img" aria-label="QR">'
    + '<rect width="' + tot + '" height="' + tot + '" fill="#fff"/>'
    + '<path d="' + d + '" fill="#002623"/></svg>';
}
function qrMul(a, b) { return (a === 0 || b === 0) ? 0 : QR_EXP[QR_LOG[a] + QR_LOG[b]]; }
function qrGen(n) {
  var g = [1], i, j;
  for (i = 0; i < n; i++) {
    var ng = new Array(g.length + 1);
    for (j = 0; j < ng.length; j++) ng[j] = 0;
    for (j = 0; j < g.length; j++) {
      ng[j] ^= qrMul(g[j], QR_EXP[i]);
      ng[j + 1] ^= g[j];
    }
    g = ng;
  }
  return g.reverse();
}
function qrEc(data, n) {
  var g = qrGen(n), res = data.slice(), i, j;
  for (i = 0; i < n; i++) res.push(0);
  for (i = 0; i < data.length; i++) {
    var f = res[i];
    if (f === 0) continue;
    for (j = 0; j < g.length; j++) res[i + j] ^= qrMul(g[j], f);
  }
  return res.slice(data.length);
}
function qrBytes(s) {
  var out = [], i, c;
  for (i = 0; i < s.length; i++) {
    c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
    else if (c < 0xD800 || c >= 0xE000) {
      out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    } else {                                    
      i++;
      var c2 = 0x10000 + ((c & 0x3FF) << 10) + (s.charCodeAt(i) & 0x3FF);
      out.push(0xF0 | (c2 >> 18), 0x80 | ((c2 >> 12) & 63),
               0x80 | ((c2 >> 6) & 63), 0x80 | (c2 & 63));
    }
  }
  return out;
}
function qrBch(v, poly, bits) {
  var d = v << bits, i;
  var top = 0; for (i = 31; i >= 0; i--) if (poly & (1 << i)) { top = i; break; }
  while (true) {
    var hi = -1;
    for (i = 31; i >= 0; i--) if (d & (1 << i)) { hi = i; break; }
    if (hi < top) break;
    d ^= poly << (hi - top);
  }
  return (v << bits) | d;
}
function qrBase(ver) {
  var n = ver * 4 + 17, i, j;
  var m = [], r = [];
  for (i = 0; i < n; i++) { m.push(new Array(n)); r.push(new Array(n)); }
  for (i = 0; i < n; i++) for (j = 0; j < n; j++) { m[i][j] = 0; r[i][j] = 0; }
  function put(y, x, v) { if (y >= 0 && y < n && x >= 0 && x < n) { m[y][x] = v; r[y][x] = 1; } }
  function finder(y0, x0) {
    for (i = -1; i <= 7; i++) for (j = -1; j <= 7; j++) {
      var y = y0 + i, x = x0 + j;
      if (y < 0 || y >= n || x < 0 || x >= n) continue;
      var on = (i >= 0 && i <= 6 && (j === 0 || j === 6)) ||
               (j >= 0 && j <= 6 && (i === 0 || i === 6)) ||
               (i >= 2 && i <= 4 && j >= 2 && j <= 4);
      put(y, x, on ? 1 : 0);
    }
  }
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (i = 8; i < n - 8; i++) {
    put(6, i, (i % 2 === 0) ? 1 : 0);
    put(i, 6, (i % 2 === 0) ? 1 : 0);
  }
  var al = QR_AL[ver];
  for (i = 0; i < al.length; i++) for (j = 0; j < al.length; j++) {
    var cy = al[i], cx = al[j];
    if ((cy === 6 && cx === 6) || (cy === 6 && cx === n - 7) || (cy === n - 7 && cx === 6)) continue;
    for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
      var on2 = (Math.max(Math.abs(dy), Math.abs(dx)) !== 1);
      put(cy + dy, cx + dx, on2 ? 1 : 0);
    }
  }
  put(n - 8, 8, 1);
  for (i = 0; i <= 8; i++) { if (i !== 6) { r[8][i] = 1; r[i][8] = 1; } }
  for (i = 0; i < 8; i++) { r[8][n - 1 - i] = 1; r[n - 1 - i][8] = 1; }
  r[8][8] = 1;
  if (ver >= 7) {
    var vi = qrBch(ver, 0x1F25, 12);
    for (i = 0; i < 18; i++) {
      var b = (vi >> i) & 1;
      put(Math.floor(i / 3), n - 11 + (i % 3), b);
      put(n - 11 + (i % 3), Math.floor(i / 3), b);
    }
  }
  return { m: m, r: r, n: n };
}
function qrFormat(m, n, mask) {
  var f = qrBch((0 << 3) | mask, 0x537, 10) ^ 0x5412;
  for (var i = 0; i < 15; i++) {
    var b = (f >> i) & 1;
    if (i < 6) m[i][8] = b;
    else if (i < 8) m[i + 1][8] = b;
    else m[n - 15 + i][8] = b;
    if (i < 8) m[8][n - 1 - i] = b;
    else if (i === 8) m[8][7] = b;
    else m[8][14 - i] = b;
  }
}
function qrMaskFn(k, y, x) {
  switch (k) {
    case 0: return (y + x) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (y + x) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((y * x) % 2 + (y * x) % 3) === 0;
    case 6: return (((y * x) % 2 + (y * x) % 3) % 2) === 0;
    default: return (((y + x) % 2 + (y * x) % 3) % 2) === 0;
  }
}
function qrPenalty(m, n) {
  var p = 0, i, j, k;
  for (i = 0; i < n; i++) {
    var rc = 1, cc = 1;
    for (j = 1; j < n; j++) {
      if (m[i][j] === m[i][j - 1]) rc++; else { if (rc >= 5) p += 3 + (rc - 5); rc = 1; }
      if (m[j][i] === m[j - 1][i]) cc++; else { if (cc >= 5) p += 3 + (cc - 5); cc = 1; }
    }
    if (rc >= 5) p += 3 + (rc - 5);
    if (cc >= 5) p += 3 + (cc - 5);
  }
  for (i = 0; i < n - 1; i++) for (j = 0; j < n - 1; j++) {
    var v = m[i][j];
    if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) p += 3;
  }
  var pat1 = [1,0,1,1,1,0,1,0,0,0,0], pat2 = [0,0,0,0,1,0,1,1,1,0,1];
  for (i = 0; i < n; i++) for (j = 0; j + 11 <= n; j++) {
    var okR1 = true, okR2 = true, okC1 = true, okC2 = true;
    for (k = 0; k < 11; k++) {
      if (m[i][j + k] !== pat1[k]) okR1 = false;
      if (m[i][j + k] !== pat2[k]) okR2 = false;
      if (m[j + k][i] !== pat1[k]) okC1 = false;
      if (m[j + k][i] !== pat2[k]) okC2 = false;
    }
    if (okR1) p += 40; if (okR2) p += 40; if (okC1) p += 40; if (okC2) p += 40;
  }
  var dark = 0;
  for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (m[i][j]) dark++;
  var pct = dark * 100 / (n * n);
  p += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return p;
}
function qrMatrix(text) {
  var data = qrBytes(String(text));
  var ver = 0, v;
  for (v = 1; v <= 10; v++) {
    var cap = QR_V[v][0];
    var cci = (v <= 9) ? 8 : 16;               
    if (data.length + 2 + Math.ceil(cci / 8) <= cap) { ver = v; break; }
  }
  if (!ver) throw new Error('النص طويل جداً على رمز QR');
  var T = QR_V[ver], totalData = T[0], ecPer = T[1];
  var cci2 = (ver <= 9) ? 8 : 16;
  var bits = [];
  function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); }
  push(4, 4);
  push(data.length, cci2);
  for (var i = 0; i < data.length; i++) push(data[i], 8);
  var cap8 = totalData * 8;
  for (i = 0; i < 4 && bits.length < cap8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  var cw = [];
  for (i = 0; i < bits.length; i += 8) {
    var b = 0;
    for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    cw.push(b);
  }
  var padA = 0xEC, padB = 0x11, t = 0;
  while (cw.length < totalData) { cw.push(t++ % 2 ? padB : padA); }
  var blocks = [], ecs = [], pos = 0, g;
  for (g = 0; g < T[2]; g++) { blocks.push(cw.slice(pos, pos + T[3])); pos += T[3]; }
  for (g = 0; g < T[4]; g++) { blocks.push(cw.slice(pos, pos + T[5])); pos += T[5]; }
  for (g = 0; g < blocks.length; g++) ecs.push(qrEc(blocks[g], ecPer));
  var out = [], maxD = Math.max(T[3], T[5] || 0);
  for (i = 0; i < maxD; i++) for (g = 0; g < blocks.length; g++)
    if (i < blocks[g].length) out.push(blocks[g][i]);
  for (i = 0; i < ecPer; i++) for (g = 0; g < ecs.length; g++) out.push(ecs[g][i]);
  var B = qrBase(ver), m = B.m, r = B.r, n = B.n;
  var bitIdx = 0, total = out.length * 8;
  function nextBit() {
    if (bitIdx >= total) return 0;
    var byteI = bitIdx >> 3, bitI = 7 - (bitIdx & 7);
    bitIdx++;
    return (out[byteI] >> bitI) & 1;
  }
  var up = true;
  for (var col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;                       
    for (var rowI = 0; rowI < n; rowI++) {
      var y = up ? (n - 1 - rowI) : rowI;
      for (var c2 = 0; c2 < 2; c2++) {
        var x = col - c2;
        if (r[y][x]) continue;
        m[y][x] = nextBit();
      }
    }
    up = !up;
  }
  var best = null, bestP = Infinity, mk;
  for (mk = 0; mk < 8; mk++) {
    var mm = [];
    for (i = 0; i < n; i++) mm.push(m[i].slice());
    for (i = 0; i < n; i++) for (var j = 0; j < n; j++)
      if (!r[i][j] && qrMaskFn(mk, i, j)) mm[i][j] ^= 1;
    qrFormat(mm, n, mk);
    var p = qrPenalty(mm, n);
    if (p < bestP) { bestP = p; best = mm; }
  }
  return best;
}
function n2_(x) { return Math.round((Number(x) || 0) * 100) / 100; }
function addMonths_(ymd, n, dueDay) {
  if (!ymd) return '';
  var p = String(ymd).split('-');
  if (p.length !== 3) return '';
  var y = Number(p[0]), m = Number(p[1]) - 1 + Number(n || 0);
  y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
  var last = new Date(y, m + 1, 0).getDate();
  var d;
  if (dueDay === 'أول الشهر')      d = 1;
  else if (dueDay === 'نص الشهر')  d = Math.min(15, last);
  else if (dueDay === 'آخر الشهر') d = last;
  else { d = Number(p[2]) || 1; if (d > last) d = last; }
  var z = function (x) { return (x < 10 ? '0' : '') + x; };
  return y + '-' + z(m + 1) + '-' + z(d);
}
function oblCalc_(o, pays) {
  var paid = Number(o.prePaid) || 0;    
  pays.forEach(function (p) { if (String(p.oblId) === String(o.id)) paid += (p.amount || 0); });
  paid = n2_(paid);
  var total = Number(o.total) || 0;
  var left = n2_(total - paid);
  var mo = Number(o.monthly) || 0;
  var done = (mo > 0) ? Math.floor((paid + 0.005) / mo) : 0;
  var months = Number(o.months) || 0;
  var next = '';
  if (left > 0.005 && (!months || done < months)) next = addMonths_(o.start, done, o.dueDay);
  return { paid: paid, left: left, doneN: done, next: next,
           leftN: months ? Math.max(months - done, 0) : null };
}
function ledgerRows_(S) {
  var seen = {}, order = [];
  function push(n) { if (n && !seen[n]) { seen[n] = 1; order.push(n); } }
  S.sal.forEach(function (x) { push(x.customer); });
  S.pay.forEach(function (x) { push(x.customer); });
  S.pri.forEach(function (x) { push(x.customer); });
  order.sort();
  return order.map(function (n) {
    var pri = 0, agrQ = 0, dlvQ = 0, dlvV = 0, pd = 0;
    S.pri.forEach(function (x) { if (x.customer === n) pri += (x.amount || 0); });
    S.sal.forEach(function (x) {
      if (x.customer !== n) return;
      var doz = Number(x.dozens || 0), dl = delivOf_(x);
      agrQ += doz; dlvQ += dl;
      if (x.price != null) dlvV += n2_(dl * x.price);
      dlvV -= (Number(x.disc) || 0);            
    });
    S.pay.forEach(function (x) { if (x.customer === n) pd += (x.amount || 0) + (Number(x.disc) || 0); });
    return [n, n2_(pri), n2_(agrQ), n2_(dlvQ), n2_(agrQ - dlvQ), n2_(dlvV), n2_(pd),
            n2_(pri + dlvV - pd)];
  });
}
function derSum_(S) {
  var capT = 0; S.cap.forEach(function (x) { capT += (x.amount || 0); });
  var expT = 0, thr = 0;
  S.exp.forEach(function (x) { expT += (x.amount || 0); if (x.cat === 'خيوط') thr += (x.amount || 0); });
  var sypT = 0; S.syp.forEach(function (x) { if (x.rate) sypT += (x.amount || 0) / x.rate; });
  var payT = 0; S.pay.forEach(function (x) { payT += (x.amount || 0); });
  var dlvV = 0, dlvC = 0, agrV = 0, remQ = 0;
  S.sal.forEach(function (x) {
    var doz = Number(x.dozens || 0), dl = delivOf_(x);
    remQ += (doz - dl);
    // الكلفة بتنحسب بس للبيعات اللي إلها سعر — غير هيك بيطلع الربح ناقص بلا إيراد مقابل
    if (x.price != null) {
      dlvV += n2_(dl * x.price);
      agrV += n2_(doz * x.price);
      if (x.cost != null) dlvC += n2_(dl * x.cost);
    }
  });
  var dues = 0; ledgerRows_(S).forEach(function (r) { dues += r[7]; });
  var ptr = {}, ptrOrder = [];
  S.cap.forEach(function (x) {
    var n = (x.partner == null || String(x.partner).trim() === '') ? 'غير محدّد'
          : String(x.partner).trim();
    if (ptr[n] === undefined) { ptr[n] = 0; ptrOrder.push(n); }
    ptr[n] += (x.amount || 0);
  });
  ptrOrder.sort(function (a, b) { return ptr[b] - ptr[a]; });
  var oblLeft = 0, oblMonthly = 0;
  S.obl.forEach(function (o) {
    var c = oblCalc_(o, S.opay);
    oblLeft += c.left;
    if (c.left > 0.005) oblMonthly += (Number(o.monthly) || 0);
  });
  var all = n2_(expT + sypT);
  var vals = [
    ['الوارد من رأس المال', n2_(capT)],
    ['المقبوض من الزباين', n2_(payT)],
    ['إجمالي الوارد', n2_(capT + payT)],
    ['إجمالي المصاريف', all],
    ['السيولة الحالية بالمعمل', n2_(capT + payT - all)],
    ['', ''],
    ['قيمة البضاعة المسلّمة', n2_(dlvV)],
    ['كلفة البضاعة المسلّمة', n2_(dlvC)],
    ['الربح من البيعات', n2_(dlvV - dlvC)],
    ['الباقي على الزباين (ذمم)', n2_(dues)],
    ['', ''],
    ['إجمالي البيعات المتفق عليها', n2_(agrV)],
    ['باقي للتسليم (دزينات)', n2_(remQ)],
    ['', ''],
    ['المتبقّي من الالتزامات والأقساط', n2_(oblLeft)],
    ['أقساط الشهر الواجبة', n2_(oblMonthly)],
    ['', ''],
    ['— دفعات الشركاء —', '']
  ].concat(ptrOrder.map(function (n) {
    return ['دفعات ' + n, n2_(ptr[n])];
  })).concat([
    ['المدفوع لشراء الخيط', n2_(thr)],
    ['المصاريف اليومية بالليرة (بالدولار)', n2_(sypT)]
  ]).concat(sumExtra_(S)).concat([
    ['آخر تحديث', Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), 'dd.MM.yyyy HH:mm')]
  ]);
  var sm = sheet_('sum');
  writeBlock_(sm, vals, 2);
  sm.getRange(2, 2, vals.length, 1).setNumberFormat('#,##0.00');
}
function sumExtra_(S) {
  var cfg = cfgAll_();
  var ST = { capital: S.cap || [], payments: S.pay || [], expenses: S.exp || [], syp: S.syp || [],
             fx: S.fx || [], debts: S.dbt || [], oblPays: S.opay || [], merchPays: S.mpay || [],
             ptrTx: S.ptrx || [], walTx: S.wtr || [], yarnInv: S.yinv || [], sales: S.sal || [],
             rate: Number(cfg['سعر الدولار'] || 13100),
             invOpen: String(cfg['فواتير قديمة مفتوحة'] || '') };
  function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
  function str(v) { return (v === null || v === undefined) ? '' : String(v); }
  function fxSyp(x) { var v = Number(x && x.syp) || 0; if (v) return v;
    return r2((Number(x && x.usd) || 0) * (Number(x && x.rate) || 0)); }
  function fxOut(x) { return str(x && x.dir).indexOf('سوري ←') !== 0; }
  function fxFrom() { return '2026-08-25'; }
  function dbtSyp(x) { return str(x && x.cur).indexOf('سور') > -1; }
  function dbtIn(x) { return str(x && x.dir).indexOf('سدّد') < 0; }
  function dbtRate(x) { return Number(x && x.rate) || Number(ST.rate) || 13100; }
  function opayIn(x) { return true; }
  function paySyp(x) { return str(x && x.cur) === 'ل.س' && Number(x && x.samt) > 0; }
  function mpIn(x) { return /قبض/.test(str(x && x.dir)); }
  function fxTotals() {
    var o = { usdOut: 0, usdIn: 0, sypIn: 0, sypOut: 0, n: 0 };
    ST.fx.forEach(function (x) { var u = Number(x.usd) || 0, sy = fxSyp(x); o.n++;
      if (fxOut(x)) { o.usdOut += u; o.sypIn += sy; } else { o.usdIn += u; o.sypOut += sy; } });
    o.usdOut = r2(o.usdOut); o.usdIn = r2(o.usdIn);
    return o;
  }
  function sypFlow() {
    var ev = [], FROM = fxFrom();
    ST.fx.forEach(function (x) { ev.push({ d: str(x.date), k: fxOut(x) ? 'in' : 'out', syp: fxSyp(x), rate: Number(x.rate) || 0 }); });
    ST.syp.forEach(function (x) { ev.push({ d: str(x.date), k: 'exp', syp: Number(x.amount) || 0,
      rate: Number(x.rate) || Number(ST.rate) || 13100 }); });
    ST.payments.forEach(function (x) { if (!paySyp(x)) return;
      ev.push({ d: str(x.date), k: 'in', syp: Number(x.samt) || 0, rate: Number(x.rate) || Number(ST.rate) || 13100 }); });
    ST.merchPays.forEach(function (x) { if (str(x.cur) !== 'ل.س') return; var a = Number(x.amount) || 0; if (!a) return;
      ev.push({ d: str(x.date), k: mpIn(x) ? 'in' : 'exp', syp: a, rate: (Number(x.rate) || Number(ST.rate) || 13100) }); });
    ST.debts.forEach(function (x) { if (!dbtSyp(x)) return; var a = Number(x.amount) || 0; if (!a) return;
      ev.push({ d: str(x.date), k: dbtIn(x) ? 'in' : 'out', syp: a, rate: dbtRate(x) }); });
    var ord = { 'in': 0, out: 1, exp: 2 };
    ev.sort(function (a, b) { var c = str(a.d).localeCompare(str(b.d)); return c !== 0 ? c : (ord[a.k] - ord[b.k]); });
    var pool = 0, fromUsd = 0;
    ev.forEach(function (e) {
      if (e.k === 'in') { pool += e.syp; return; }
      if (e.k === 'out') { pool -= Math.min(pool, e.syp); return; }
      if (e.d >= FROM) { pool -= e.syp; return; }
      var cov = Math.min(pool, e.syp); pool -= cov;
      var rest = e.syp - cov;
      if (rest > 0.5) fromUsd += rest / (e.rate || 13100);
    });
    return { pool: Math.round(pool), fromUsd: r2(fromUsd) };
  }
  function dbtTotals() {
    var t = { usdIn: 0, usdOut: 0 };
    ST.debts.forEach(function (x) { var a = Number(x.amount) || 0; if (!a) return;
      if (dbtSyp(x)) return; if (dbtIn(x)) t.usdIn += a; else t.usdOut += a; });
    t.usd = r2(t.usdIn - t.usdOut);
    return t;
  }
  function mpFlow() { var o = { usd: 0 }; ST.merchPays.forEach(function (x) {
      var a = (Number(x.amount) || 0) * (mpIn(x) ? -1 : 1); if (str(x.cur) !== 'ل.س') o.usd += a; }); o.usd = r2(o.usd); return o; }
  function ptrxCash() { var t = 0; ST.ptrTx.forEach(function (x) {
      if (str(x.src) === 'صندوق المعمل') t += Number(x.amount) || 0; }); return r2(t); }
  var cap = 0, pay = 0, exp = 0;
  ST.capital.forEach(function (x) { cap += (x.amount || 0); });
  ST.payments.forEach(function (x) { if (!paySyp(x)) pay += (x.amount || 0); });
  ST.expenses.forEach(function (x) { exp += (x.amount || 0); });
  var F = fxTotals(), SF = sypFlow(), D = dbtTotals(), MP = mpFlow(), PX = ptrxCash();
  var opay = 0; ST.oblPays.forEach(function (x) { if (opayIn(x)) opay += Number(x.amount) || 0; });
  opay = r2(opay);
  var usd = r2(cap + pay - exp - F.usdOut + F.usdIn - SF.fromUsd + D.usd - opay - MP.usd - PX);
  var syp = SF.pool;
  var SH = { usd: 0, syp: 0 };
  function _sh(x) { return str(x && x.wal) === 'شام كاش'; }
  ST.capital.forEach(function (x) { if (_sh(x)) SH.usd += Number(x.amount) || 0; });
  ST.payments.forEach(function (x) { if (!_sh(x)) return;
    if (paySyp(x)) SH.syp += Number(x.samt) || 0; else SH.usd += Number(x.amount) || 0; });
  ST.expenses.forEach(function (x) { if (_sh(x)) SH.usd -= Number(x.amount) || 0; });
  ST.oblPays.forEach(function (x) { if (_sh(x) && opayIn(x)) SH.usd -= Number(x.amount) || 0; });
  ST.merchPays.forEach(function (x) { if (!_sh(x)) return; var a = (Number(x.amount) || 0) * (mpIn(x) ? -1 : 1);
    if (str(x.cur) === 'ل.س' || str(x.cur) === 'سوري') SH.syp -= a; else SH.usd -= a; });
  ST.syp.forEach(function (x) { if (_sh(x)) SH.syp -= Number(x.amount) || 0; });
  ST.walTx.forEach(function (x) { var a = Number(x.amount) || 0, sy = (str(x.cur) === 'سوري');
    var into = (str(x.dir) !== 'شام كاش ← نقدي');
    if (sy) SH.syp += into ? a : -a; else SH.usd += into ? a : -a; });
  var cshUsd = r2(usd - r2(SH.usd)), cshSyp = r2(syp - r2(SH.syp));
  var tz = ss_().getSpreadsheetTimeZone(), now = new Date();
  var to = Utilities.formatDate(now, tz, 'yyyy-MM-dd'), from = to.slice(0, 8) + '01';
  function inM(x) { var d = str(x.date); return d && d >= from && d <= to; }
  var mSales = 0;
  ST.sales.forEach(function (x) { if (!inM(x) || x.price == null) return;
    mSales += r2(delivOf_(x) * Number(x.price) - (Number(x.disc) || 0)); });
  var mExp = 0;
  ST.expenses.forEach(function (x) { if (inM(x)) mExp += (x.amount || 0); });
  ST.syp.forEach(function (x) { if (inM(x) && x.rate) mExp += (x.amount || 0) / x.rate; });
  function invFrom() { return '2026-09-11'; }
  var openIds = {};
  str(ST.invOpen).split(/[,\s]+/).forEach(function (k) { k = str(k).trim(); if (k) openIds[k] = 1; });
  function invNew(o) { if (!o) return false; if (openIds[String(o.id)]) return true; return str(o.date) >= invFrom(); }
  function mpUsd(x) { var a = (Number(x && x.amount) || 0) * (mpIn(x) ? -1 : 1);
    if (str(x && x.cur) === 'ل.س') { var rt = Number(x.rate) || Number(ST.rate) || 13100; return rt ? r2(a / rt) : 0; }
    return r2(a); }
  var L = ST.yarnInv.filter(function (o) { return invNew(o); })
    .sort(function (a, b) { return str(a.date).localeCompare(str(b.date)); });
  var ALLINV = {}; ST.yarnInv.forEach(function (o) { ALLINV[String(o.id)] = invNew(o) ? 1 : 0; });
  var M = {}, out = [];
  L.forEach(function (o) { M[String(o.id)] = { o: o, tot: r2(Number(o.total) || 0), paid: 0 }; out.push(M[String(o.id)]); });
  var loose = [];
  ST.merchPays.forEach(function (x) { var r = str(x.invId).trim();
    if (r && M[r]) { M[r].paid += mpUsd(x); return; }
    if (r && ALLINV[r] === 0) return;
    loose.push(x); });
  loose.forEach(function (x) { var q = mpUsd(x), xd = str(x.date);
    for (var i = 0; i < out.length && q > 0.005; i++) { var b = out[i], room = r2(b.tot - b.paid);
      if (room <= 0.005) continue; if (xd && str(b.o.date) > xd) continue;
      var take = Math.min(room, q); b.paid = r2(b.paid + take); q = r2(q - take); } });
  var mLeft = 0; out.forEach(function (b) { mLeft += r2(Math.max(b.tot - r2(b.paid), 0)); });
  return [
    ['سيولة كاش دولار', cshUsd],
    ['سيولة كاش ليرة سوري', cshSyp],
    ['مبيعات الشهر الحالي', n2_(mSales)],
    ['مصاريف الشهر الحالي', n2_(mExp)],
    ['ذمم الموردين', n2_(mLeft)]
  ];
}
return { TAB:TAB, COLS:COLS, KEYS:DATA_KEYS.filter(function(k){ return k!=='usr'; }), COST_KEYS:COST_KEYS, NUM:NUM, secret:function(k){ return SECRET.indexOf(k)>-1; },
  /* نفس أرقام صفحة «الملخص» القديمة */
  summary:function(recs,cfg){ var S={},K=this; DATA_KEYS.forEach(function(k){ S[k]=[]; }); recs.forEach(function(x){ S[x[0]].push(K.row(x[0],Object.assign({},x[2],{ id:x[1] }))); });
    var c=_CFG; _CFG=cfg; try{ derSum_(S); } finally{ _CFG=c; } return _OUT; },
  label:bkLabel_, sig:bkSig_,
  state:function(S,cfg,usr,users){ _CFG=cfg; _USR=usr; _USERS=users; return stateFrom_(S); } };
})();
