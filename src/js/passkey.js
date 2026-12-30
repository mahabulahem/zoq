/* ═════════════════ الدخول ببصمة الوجه أو الإصبع ═════════════════
   مفتاح مرور (WebAuthn): البصمة لا تغادر الجهاز، والخادم يحفظ المفتاح العام فقط.
   النطاق مشترك مع برامج أخرى على نفس العنوان، لذلك يتذكّر الجهاز رقم مفتاح هذا الدفتر ويطلبه وحده. */
var PK=null, PKID='zoqPass';
function pkOk(){ return !!(window.PublicKeyCredential&&navigator.credentials&&window.isSecureContext); }
function pkMine(v){ try{ if(v===undefined) return localStorage.getItem(PKID)||''; if(v) localStorage.setItem(PKID,v); else localStorage.removeItem(PKID); }catch(e){} return v||''; }
function pkBuf(s){ s=atob(s.replace(/-/g,'+').replace(/_/g,'/')); var a=new Uint8Array(s.length), i; for(i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return a.buffer; }
function pkStr(b){ if(!b) return undefined; var s='', a=new Uint8Array(b), i; for(i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function pkIds(l){ return (l||[]).map(function(x){ return Object.assign({},x,{ id:pkBuf(x.id) }); }); }
function pkJson(c,names){
  var r={}; names.forEach(function(n){ var v=pkStr(c.response[n]); if(v) r[n]=v; });
  if(c.response.getTransports) r.transports=c.response.getTransports();
  return { id:c.id, rawId:pkStr(c.rawId), type:c.type, authenticatorAttachment:c.authenticatorAttachment||undefined,
    clientExtensionResults:c.getClientExtensionResults(), response:r };
}
function pkMsg(e){
  var c=e&&(e.code||''), n=e&&e.name, m=String((e&&e.message)||e);
  if(n==='NotAllowedError'||n==='AbortError') return '';
  if(n==='InvalidStateError'||c==='webauthn_credential_exists') return 'البصمة مفعّلة على هذا الجهاز من قبل';
  if(c==='passkey_disabled') return 'الدخول بالبصمة غير مفعّل على الخادم بعد';
  if(c==='webauthn_credential_not_found'||c==='webauthn_verification_failed') return 'هذه البصمة غير مقبولة في الدفتر. ادخل بكلمة المرور ثم فعّلها من الإعدادات';
  if(c==='too_many_passkeys') return 'وصلت إلى أقصى عدد من الأجهزة. أزل جهازاً قديماً أولاً';
  if(/Failed to fetch|HTTP 50/.test(m)) return 'تعذّر الاتصال. تأكّد من الإنترنت وحاول مرة أخرى';
  if(m==='BADPIN') return 'انتهت مدة الدخول. ادخل من جديد';
  return 'تعذّر التحقق من البصمة. حاول مرة أخرى';
}

/* ───── شاشة الدخول ───── */
/* عند الفتح: يطلب البصمة وحده إن كانت مفعّلة على الجهاز. إن رفض المتصفح يبقى الزر */
function pkAuto(){
  if(!pkOk()||!pkMine()) return;
  var n=0, t=setInterval(function(){
    if(++n>120||ZQ.has()||$('login').style.display==='none') return clearInterval(t);
    if($('splash').style.display!=='none'||document.visibilityState!=='visible'||!document.hasFocus()) return;
    clearInterval(t); pkLogin(true);
  },250);
}
function pkLogin(auto){
  var b=$('pkbtn'), known=pkMine(); if(b.disabled) return;
  b.disabled=true; $('pinErr').textContent='';
  ZQ.auth('/passkeys/authentication/options',{}).then(function(j){
    var o=Object.assign({},j.options.publicKey||j.options); o.challenge=pkBuf(o.challenge);
    if(known) o.allowCredentials=[{ type:'public-key', id:pkBuf(known) }]; else delete o.allowCredentials;
    o.userVerification='required';
    return navigator.credentials.get({ publicKey:o }).then(function(c){
      return ZQ.auth('/passkeys/authentication/verify',{ challenge_id:j.challenge_id,
        credential:pkJson(c,['clientDataJSON','authenticatorData','signature','userHandle']) }).then(function(s){ ZQ.enter(s); pkMine(c.id); });
    });
  }).then(function(){ b.disabled=false; splashReplay(); openBook(false); },
  function(e){
    b.disabled=false; if(auto===true&&e&&e.name) return;
    if((e&&e.name==='NotAllowedError')||/^webauthn_(credential_not_found|verification_failed)$/.test(e&&e.code)) pkMine('');   /* المحاولة التالية تعرض كل المفاتيح المتاحة */
    $('pinErr').textContent=pkMsg(e)||(known?'لم يكتمل التحقق. حاول مرة أخرى':'لم يكتمل التحقق. إذا لم تكن البصمة مفعّلة فادخل بكلمة المرور ثم فعّلها من الإعدادات');
  });
}

/* ───── الإعدادات: تفعيل وإزالة ───── */
function pkCard(){
  if(PK===null&&!pkCard.wait) pkLoad();
  var h='<div id="pkcard" class="pkl">'+(PK===null?'<div class="pkr"><span>…</span></div>':PK.map(function(k,i){
    return '<div class="pkr"><span><b dir="auto">'+esc(pkName(k))+'</b><small>'+dmy(String(k.created_at).slice(0,10))+'</small></span><button class="btn g" onclick="pkDel('+i+')">إزالة</button></div>'; }).join(''));
  return h+(pkOk()?'<button class="btn" id="pkadd" onclick="pkAdd()">'+svg('faceid')+'تفعيل على هذا الجهاز</button>':'<div class="pkr"><span>هذا الجهاز لا يدعم البصمة</span></div>')+'</div>';
}
function pkName(k){ var n=str(k.friendly_name); return !n||n==='Passkey'?'مفتاح بصمة':n; }
function pkDraw(){ var c=$('pkcard'); if(c) c.outerHTML=pkCard(); }
function pkLoad(){
  pkCard.wait=1;
  ZQ.auth('/passkeys',undefined,'GET').then(function(l){ PK=l||[]; pkCard.wait=0; pkDraw(); },function(){ PK=[]; pkCard.wait=0; pkDraw(); });
}
function pkAdd(){
  var b=$('pkadd'); if(b.disabled) return; b.disabled=true;
  ZQ.auth('/passkeys/registration/options',{},'POST',1).then(function(j){
    var o=Object.assign({},j.options.publicKey||j.options); o.challenge=pkBuf(o.challenge);
    /* الاسم الذي يظهر في نافذة الجهاز، ليتميّز عن برامج أخرى بنفس البريد */
    o.user=Object.assign({},o.user,{ id:pkBuf(o.user.id), name:'ذوق · '+ZQ.email(), displayName:'دفتر معمل ذوق' });
    o.authenticatorSelection=Object.assign({},o.authenticatorSelection,{ residentKey:'required', requireResidentKey:true, userVerification:'required' });
    o.excludeCredentials=pkIds(o.excludeCredentials);
    return navigator.credentials.create({ publicKey:o }).then(function(c){
      return ZQ.auth('/passkeys/registration/verify',{ challenge_id:j.challenge_id, credential:pkJson(c,['clientDataJSON','attestationObject']) },'POST',1)
        .then(function(){ pkMine(c.id); });
    });
  }).then(function(){ toast('فُعّل الدخول بالبصمة على هذا الجهاز ✓'); pkLoad(); },
  function(e){ b.disabled=false; toast(pkMsg(e)||'لم يكتمل التفعيل'); });
}
function pkDel(i){
  var k=PK[i]; if(!k||!window.confirm('إزالة الدخول بالبصمة: '+pkName(k)+'؟')) return;
  ZQ.auth('/passkeys/'+encodeURIComponent(k.id),undefined,'DELETE').then(function(){ toast('أُزيلت ✓'); pkLoad(); },function(e){ toast(pkMsg(e)||'لم تكتمل الإزالة'); });
}
