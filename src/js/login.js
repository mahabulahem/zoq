/* ═════════════════ دخول ═════════════════ */
$('mail').addEventListener('keydown',function(e){ if(e.key==='Enter') $('pw').focus(); });
$('pw').addEventListener('keydown',function(e){ if(e.key==='Enter') doLogin(); });
/* يتذكّر الرمز بالجهاز — تكتبه مرة واحدة وبعدها يفتح تلقائياً */

var LOGTRY=0;
/* تُستبدل بها دوال الدخول القديمة (رمز الدخول) */

function loginBox(on,msg,err){
  $('login').style.display=on?'flex':'none';
  ['mail','pw','lbtn'].forEach(function(i){ $(i).style.display=on?'block':'none'; });
  $('pkbox').style.display=on&&pkOk()?'block':'none';
  if(on&&!$('mail').value) $('mail').value=ZQ.email()||(function(){ try{ return localStorage.getItem('zoqMail')||''; }catch(e){ return ''; } })();
  $('login').classList.toggle('haspk',!!(on&&pkOk()&&pkMine()));
  $('lmsg').textContent=on&&pkOk()&&pkMine()?'ادخل ببصمة الوجه أو الإصبع':(msg||''); $('pinErr').textContent=err||'';
}
function doLogin(auto){
  var quiet=(auto===true), mail=str($('mail').value).trim(), pw=$('pw').value;
  if(quiet&&!ZQ.has()){ splashReady(); loginBox(1,'سجّل الدخول ببريدك وكلمة المرور'); pkAuto(); return; }
  if(!quiet&&(!mail||!pw)){ $('pinErr').textContent='اكتب البريد وكلمة المرور'; return; }
  $('pinErr').textContent='';
  if(!quiet) splashReplay(); else busy(true);
  (quiet?Promise.resolve():ZQ.login(mail,pw)).then(function(){ openBook(quiet); },function(e){ loginFail(e,quiet); });
}
/* بعد قبول الدخول بأي طريقة: اقرأ الدفتر وافتحه */
var WHO='';
function openBook(quiet){
  PK=null;
  srv('getState',[], function(j){
    busy(false); LOGTRY=0; ST=JSON.parse(j); $('pw').value='';
    if(WHO&&WHO!==ZQ.email()){ closeM(); VIEW='home'; NAVH=[]; }     /* حساب آخر فتح بعد القفل: لا يرى ما كان مفتوحاً */
    WHO=ZQ.email(); document.body.classList.remove('locked');
    try{ localStorage.setItem('zoqMail',ZQ.email()); }catch(e){}
    applyTheme(ST.theme||'zoq');
    applySkin(str(ST.skin)||'أساسي');
    loadMixDef(); CT.mix=mixFromDef();
    ST.yarnInv=ST.yarnInv||[];
    loginBox(0); $('app').style.display='block';
    buildNav(); render();
    revFetch();
    splashReady();
  }, function(e){ loginFail(e,quiet); });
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
/* ═══ القفل بعد الغياب ═══
   العودة إلى البرنامج بعد خمس دقائق تُعدّ فتحاً جديداً. ما كان مفتوحاً يبقى مكانه مخفياً حتى الدخول. */
var LOCKMS=5*60000, HIDAT=0;
function lockNow(){
  if(!ST||!ZQ.has()||!ZQ.lockOn()) return;
  if(Q.length||SENDING){ setTimeout(lockNow,1500); return; }
  ZQ.logout(); document.body.classList.add('locked');
  var f=$('find'); if(f&&f.open) f.close();
  loginBox(1,'سجّل الدخول ببريدك وكلمة المرور'); pkAuto();
}
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden'){ HIDAT=Date.now(); return; }
  if(HIDAT&&Date.now()-HIDAT>=LOCKMS) lockNow();
  HIDAT=0;
});
function lockCard(){
  var on=ZQ.lockOn();
  return [[1,'عند كل فتح'],[0,'مرة واحدة، ويبقى الدفتر مفتوحاً على هذا الجهاز']].map(function(o){
    return '<button type="button" class="pk lkc'+(!!o[0]===on?' on':'')+'" aria-pressed="'+(!!o[0]===on)+'" onclick="ZQ.setLock('+o[0]+');render();toast(\'حُفظ ✓\')">'+o[1]+'</button>'; }).join('');
}
function savePw(){
  var a=$('cfgPw0').value, b=$('cfgPw1').value;
  if(b.length<10){ toast('كلمة المرور الجديدة: 10 أحرف على الأقل'); return; }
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
function reload(msg){
  if(Q.length||SENDING){ toast('انتظر حتى تنتهي عمليات الحفظ'); return; }
  if(RELOADING) return; RELOADING=1;
  /* أيقونة التحديث بتدور — والبيانات بتنجاب بسرعة بلا ما نستنّى إعادة بناء صفحات الشيت */
  var bt=document.querySelectorAll('[onclick="reload()"]'); for(var i=0;i<bt.length;i++) bt[i].classList.add('spin');
  setSyncTxt('جارٍ التحديث');
  function done(){ RELOADING=0; for(var i=0;i<bt.length;i++) bt[i].classList.remove('spin'); }
  srv('freshState',[], function(j){
      done(); ST=JSON.parse(j); render(); setSync(); toast(msg||'تم التحديث ✓');
    }, function(e){ done(); setSync(); fail(e); });
}
var RELOADING=0;
function setSyncTxt(t){ var el=$('sync'); if(!el) return; clearTimeout(el._t); el.className='on'; el.textContent=t; }
