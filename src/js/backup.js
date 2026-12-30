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
  srv('bkList',[], function(j){
      var o=JSON.parse(j);
      BK.load=2; BK.auto=!!o.auto; BK.keep=o.keep; BK.hour=o.hour; BK.items=o.items||[];
      BK.need=o.needAuth?1:0;
      if(VIEW==='bk') renderBody();
    }, function(e){
      BK.load=3; BK.err=(e&&e.message)?e.message:String(e);
      if(isAuthErr(BK.err)) BK.need=1;
      if(VIEW==='bk') renderBody();
    });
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
  srv('bkNow',[], function(){ busy(false); bkLoad(1); toast('حُفظت نسخة'); }, function(e){ busy(false); bkFail(e); });
}

/* ─── لن يتغيّر لو رجعنا؟ ─── */
function bkPreview(id){
  BK.target=id; BK.diff=null;
  busy(true);
  srv('bkDiff',[id], function(j){ busy(false); BK.diff=JSON.parse(j); bkShowDiff(); }, function(e){ busy(false); fail(e); });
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
  srv('bkRestore',[BK.target], function(j){
      var r=JSON.parse(j);
      srv('getState',[], function(js){
          busy(false); ST=JSON.parse(js); BK.load=0; BK.diff=null; BK.target=null;
          render(); toast('استُعيدت النسخة — وحُفظت النسخة الاحتياطية');
        }, function(e){ busy(false); fail(e); });
    }, function(e){ busy(false); fail(e); });
}
