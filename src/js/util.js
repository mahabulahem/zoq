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
function toast(m){ var t=$('toast'); t.textContent=m;
  /* علامة الصح تُرسم كغرزة */
  if(/✓/.test(m)) t.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7 12.500l3.500 3.500L17 8.500"/></svg>'+esc(m.replace(/\s*✓/,''));
  t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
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
