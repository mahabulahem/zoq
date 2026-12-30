/* الوصل مع الخادم: الدخول بالبريد وكلمة المرور، ثم كل نداءات الواجهة تمر من هنا.
   الواجهة تنادي srv(اسم، معطيات، نجاح، فشل) وكل نداء يصير دالة في قاعدة البيانات. */
(function(){
'use strict';
var C=window.ZQ_CONFIG, KEY='zoqSession', S=null, REFR=null;
/* القفل عند الفتح: الجلسة تعيش ما دامت النافذة مفتوحة فقط، فلا يبقى على الجهاز ما يفتح الدفتر.
   من يوقف القفل على جهازه تُحفظ جلسته كالسابق. */
var LOCKK='zoqLock', OLD=null;
function lockOn(){ try{ return localStorage.getItem(LOCKK)!=='0'; }catch(e){ return true; } }
function box(){ return lockOn()?sessionStorage:localStorage; }
try{
  S=JSON.parse(box().getItem(KEY)||'null');
  if(lockOn()){ OLD=JSON.parse(localStorage.getItem(KEY)||'null'); localStorage.removeItem(KEY); }
}catch(e){}
function keep(s){ S=s; try{ if(s) box().setItem(KEY,JSON.stringify(s)); else { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } }catch(e){} }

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
    try{ var o=JSON.parse(box().getItem(KEY)||'null'); if(o&&S&&o.rt!==S.rt&&o.exp>Date.now()+30000){ S=o; return Promise.resolve(); } }catch(e){}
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
  st.email=(S&&S.email)||''; st.prefs=me.prefs||{};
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
  mutate:function(key,act,rec,op){
    var r=Object.assign({},rec);
    if(act==='settings'){ var o={}; for(var k in (r.pairs||{})) o[K.COST_KEYS[k]||k]=r.pairs[k]; r={ pairs:o }; }
    if(key==='usr'&&r.pin){ r.email=r.pin; delete r.pin; }
    return js(rpc('zq_mutate',{ t:key, a:act, r:r, op:op||null }));
  },
  prefs:function(p){ return rpc('zq_prefs',{ p:p }); },
  logList:function(f,t,n,s){ return js(rpc('zq_log',{ dfrom:f||'', dto:t||'', lim:n||400, since:s||'' })); },
  revInfo:function(){ return js(rpc('zq_rev_info')); },
  revDone:function(s){ return js(rpc('zq_rev_done',{ stamp:s||'' })); },
  revItem:function(l){ return js(rpc('zq_rev_item',{ l:l })); },
  revSnap:function(l){ return js(rpc('zq_rev_snap',{ l:l })); },
  revUndo:function(l){ return js(rpc('zq_rev_undo',{ l:l })); },
  mtcSet:function(t){ return js(rpc('zq_match',{ txt:t })); },
  cashChkAdd:function(j){ return js(rpc('zq_cash',{ a:'add', r:JSON.parse(j) })); },
  cashChkDel:function(id){ return js(rpc('zq_cash',{ a:'del', r:{ id:id } })); },
  bkList:function(){ return rpc('zq_backups').then(function(l){ return JSON.stringify({ keep:30, hour:'3', auto:1,
    items:l.map(function(x){ return { id:x.id, when:x.when, name:'دفتر — '+x.when+' — '+x.tag }; }) }); }); },
  bkNow:function(){ return js(rpc('zq_backup_now')); },
  bkDiff:function(id){ return diff(id); },
  bkRestore:function(id){ return js(rpc('zq_backup_restore',{ b:id })); },
  ordPending:later('ربط برنامج الطلبيات غير مفعّل بعد.'), importOrd:later('ربط برنامج الطلبيات غير مفعّل بعد.')
};
['aiParse','aiTest','askAI','netOk'].forEach(function(n){ API[n]=later('المساعد الذكي غير مفعّل بعد.'); });
['tgCode','tgDropToken','tgHook','tgHookRelay','tgRelayInfo'].forEach(function(n){ API[n]=later('بوت تيليغرام غير مفعّل بعد.'); });

window.srv=function(name,args,ok,bad){
  var f=API[name];
  (f?f.apply(null,args||[]):Promise.reject(new Error('دالة غير معروفة: '+name)))
    .then(function(r){ if(ok) ok(r); },function(e){ if(bad) bad(e); });
};
/* حفظ إعداد واحد، مع رسالة إن لم يُحفظ */
window.saveSetting=function(key,value,msg){
  srv('mutate',['cfg','setting',{ key:key, value:value }],null,function(){ toast(msg); });
};

/* جلسة محفوظة من نسخة سابقة: تُنهى على الخادم أيضاً */
if(OLD&&OLD.at) http('/auth/v1/logout?scope=local',{},OLD.at).catch(function(){});

window.ZQ={
  lockOn:lockOn,
  setLock:function(on){ var s=S; try{ localStorage.setItem(LOCKK,on?'1':'0'); sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); }catch(e){} if(s) keep(s); },
  has:function(){ return !!S; }, email:function(){ return S?S.email:''; },
  login:function(mail,pw){ return http('/auth/v1/token?grant_type=password',{ email:mail, password:pw }).then(session); },
  /* نداءات مفاتيح المرور: ما عدا الدخول نفسه تحتاج جلسة */
  auth:function(path,body,method,signed){
    var go=function(t){ return http('/auth/v1'+path,body,t,method); };
    return (signed||(method&&method!=='POST'))?token().then(go):go();
  },
  enter:session,
  logout:function(){ var t=S&&S.at; keep(null); if(t) http('/auth/v1/logout?scope=local',{},t).catch(function(){}); },
  password:function(cur,pw){ return http('/auth/v1/token?grant_type=password',{ email:S.email, password:cur }).then(function(j){ session(j); return http('/auth/v1/user',{ password:pw },S.at,'PUT'); }); },
  /* كلمة مرور حساب آخر: الخادم يقبلها من المدير فقط */
  setPw:function(mail,pw){ return token().then(function(t){ return http('/functions/v1/member-password',{ email:mail, password:pw },t); }); },
  importAll:function(d){ return rpc('zq_import',{ d:d }); },
  syncInfo:function(){ return rpc('zq_sync_info'); }, syncSet:function(h){ return rpc('zq_sync_set',{ h:h }); },
  backup:function(id){ return rpc('zq_backup_get',{ b:id }); }
};
})();
