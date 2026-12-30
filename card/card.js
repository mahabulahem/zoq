/* بطاقة المعمل العامة: تقرأ معلومات التواصل من الخادم وتعرضها. لا دخول ولا حسابات هنا */
(function(){
'use strict';
var C=window.ZQ_CONFIG, $=function(i){ return document.getElementById(i); };
var IC={ phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  whats:'M4 20l1.4-4A8 8 0 1 1 8.6 19zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1.1-1 .9a5 5 0 0 1-2-2l.9-1-1.1-2z',
  mail:'M3 6h18v12H3zM3 7l9 6 9-6', pin:'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' };
function s(v){ return String(v==null?'':v).trim(); }
function act(k,t,href){
  var a=document.createElement('a'), v=document.createElementNS('http://www.w3.org/2000/svg','svg'), p=document.createElementNS('http://www.w3.org/2000/svg','path');
  v.setAttribute('viewBox','0 0 24 24'); v.setAttribute('aria-hidden','true'); p.setAttribute('d',IC[k]); v.appendChild(p);
  a.href=href; if(/^https/.test(href)){ a.target='_blank'; a.rel='noopener'; } a.appendChild(v); a.appendChild(document.createTextNode(t)); $('acts').appendChild(a);
}
function row(t,v,ltr){
  var d=document.createElement('div'), a=document.createElement('dt'), b=document.createElement('dd'); a.textContent=t; b.textContent=v; if(ltr) b.dir='ltr';
  d.appendChild(a); d.appendChild(b); $('info').appendChild(d);
}
function show(P){
  var tel=s(P.phone).replace(/[^+\d]/g,''), wa=s(P.whats||P.phone).replace(/\D/g,'').replace(/^00/,''), mail=s(P.mail), addr=s(P.addr), map=/^https:\/\//.test(s(P.map))?s(P.map):(addr?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(addr):'');
  document.title=s(P.name)||document.title;
  ['name','owner','slogan','items'].forEach(function(k){ $(k).textContent=s(P[k]); });
  if(tel) act('phone','اتصال','tel:'+tel);
  if(wa) act('whats','واتساب','https://wa.me/'+wa);
  if(mail) act('mail','البريد','mailto:'+mail);
  if(map) act('pin','الموقع',map);
  if(tel) row('الهاتف',s(P.phone),1);
  if(mail) row('البريد',mail,1);
  if(addr) row('العنوان',addr);
  $('btns').hidden=false;
  $('save').onclick=function(){
    var e=function(v){ return s(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&'); };
    var L=['BEGIN:VCARD','VERSION:3.0','N:'+e(P.owner||P.name)+';;;;','FN:'+e(P.name),'ORG:'+e(P.name)];
    if(tel) L.push('TEL;TYPE=CELL:'+tel); if(mail) L.push('EMAIL;TYPE=INTERNET:'+e(mail)); if(addr) L.push('ADR;TYPE=WORK:;;'+e(addr)+';;;;');
    L.push('URL:'+location.href,'END:VCARD');
    var u=URL.createObjectURL(new Blob([L.join('\r\n')],{ type:'text/vcard;charset=utf-8' })), a=document.createElement('a');
    a.href=u; a.download='zoq.vcf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },2000);
  };
  $('share').onclick=function(){
    if(navigator.share) navigator.share({ title:s(P.name), url:location.href })['catch'](function(){});
    else if(navigator.clipboard) navigator.clipboard.writeText(location.href).then(function(){ $('msg').textContent='نُسخ الرابط'; },function(){ $('msg').textContent=location.href; });
    else $('msg').textContent=location.href;
  };
}
$('logo').src=window.LOGO||'../icon-180.png';
fetch(C.url+'/rest/v1/rpc/zq_card',{ method:'POST', headers:{ apikey:C.key, 'Content-Type':'application/json' }, body:'{}' })
  .then(function(r){ if(!r.ok) throw 0; return r.json(); })
  .then(function(P){ if(!P||!s(P.name)) $('msg').textContent='البطاقة غير متاحة حالياً'; else show(P); })
  ['catch'](function(){ $('msg').textContent='تعذّر الاتصال. تحقّق من الإنترنت ثم أعد فتح البطاقة'; })
  .then(function(){ $('c').removeAttribute('aria-busy'); });
})();
