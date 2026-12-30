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
  if(PAGES[v]&&PAGES[v].cfg) return !!cfgDef(v).own||canSee('cfg');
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
  ['zak','الزكاة'], ['ai','المساعد الذكي'], ['prof','بطاقة المعمل'],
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
   + (ST.me&&ST.me.owner
     ? '<div class="fld"><label for="usrPw">'+(u.isNew?'كلمة المرور':'كلمة مرور جديدة')+'</label><div class="pwr">'
       + '<input id="usrPw" type="'+(USRSHOW?'text':'password')+'" dir="ltr" autocomplete="new-password" placeholder="10 أحرف على الأقل" value="'+esc(u.pw||'')+'" oninput="USRF.pw=this.value">'
       + '<button type="button" class="bkb" onclick="USRSHOW=USRSHOW?0:1;render()">'+(USRSHOW?'إخفاء':'إظهار')+'</button></div></div>'
     : '')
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
  var pw=str(u.pw);
  if(pw&&pw.length<10){ toast('كلمة المرور: 10 أحرف على الأقل'); return; }
  var pages=PAGEB.filter(function(p){ return u.pages[p[0]]; }).map(function(p){ return p[0]; });
  if(u.noCfg)   pages.push('-cfg');
  if(u.noTools) pages.push('-tools');
  var rec={ name:name, role:u.role, pages:pages.join(','),
            active:u.active?'إيه':'لأ', note:'',
            keep:u.keep?'إيه':'لأ' };
  if(pin) rec.pin=pin;
  busy(true);
  srv('mutate',['usr', u.isNew?'add':'update', u.isNew?rec:Object.assign({id:u.id},rec)], function(){
    var end=function(m){ busy(false); USRF=null; USRSHOW=0; reload(m); };
    if(!pw){ end('حُفظ الحساب'); return; }
    ZQ.setPw(pin,pw).then(function(){ end('حُفظ الحساب وكلمة المرور ✓'); },
      function(e){ end('حُفظ الحساب، ولم تُحفظ كلمة المرور: '+(/Failed to fetch|HTTP/.test(e.message)?'تعذّر الاتصال':e.message.replace(/^NOPERM:/,''))); });
  }, function(e){ busy(false); fail(e); });
}

function usrDel(){
  var u=USRF;
  if(!window.confirm('تحذف حساب «'+u.name+'»؟\nلن يستطيع الدخول بعدها.')) return;
  busy(true);
  srv('mutate',['usr', 'delete', {id:u.id}], function(){ busy(false); USRF=null; reload(); toast('حُذف الحساب'); }, function(e){ busy(false); fail(e); });
}
