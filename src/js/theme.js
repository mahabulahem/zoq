/* ═════════════════ الثيمات ═════════════════ */
/* كل ثيم = أساس (فاتح/داكن) + لون رئيسي. ألوان المخططات ثابتة عن قصد —
   هي مفحوصة لعمى الألوان وتغييرها يكسر القراءة. */
var THEMES = [
  /* هوية ذوق: لونان فقط، أخضر عميق ورملي ذهبي، على صفحة بيضاء أو سوداء */
  {id:'zoq',      n:'هوية ذوق · حسب الجهاز',    base:'auto',  duo:1},
  {id:'zoq-w',    n:'هوية ذوق · خلفية بيضاء',   base:'light', duo:1},
  {id:'zoq-b',    n:'هوية ذوق · خلفية سوداء',   base:'dark',  duo:1},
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
/* هوية ذوق: الأخضر للرأس والأزرار، والصفحة بيضاء أو سوداء، والبلاطات رمادي خفيف. التفاصيل في css/duo.css */
var ZQG='#002623', ZQT='#988561';
var DUOB={ nav:ZQG, navInk:'#ffffff', gold:ZQT, goldInk:ZQG };
var DUO = {
  light:Object.assign({},DUOB,{ bg:'#ffffff', card:'#f4f5f3', card2:'#ffffff', ink:'#0d1f1d', mut:'#5c6b68', line:'#e0e4e2', grid:'#e0e4e2',
    acc:ZQG, hdr:'#0d1f1d', num:'#0d1f1d', numD:'#33504c', a2:'#7a6946', a3:'#7a6946', a2bg:'#f4f0e6', a3bg:'#f4f0e6', accBg:'#e9efed',
    red:'#4a151e', grn:'#146c2e', amb:'#8a5a00', s1:ZQG, s2:ZQT, sh:'none', sh2:'0 8px 28px rgba(0,38,35,.16)' }),
  dark: Object.assign({},DUOB,{ bg:'#161616', card:'#222423', card2:'#2b2e2c', ink:'#ffffff', mut:'#b4bdba', line:'#363a38', grid:'#363a38',
    acc:'#c9b892', hdr:'#ffffff', num:'#ffffff', numD:'#cfdcd8', a2:'#c9b896', a3:'#c9b896', a2bg:'#2b2e2c', a3bg:'#2b2e2c', accBg:'#2b2e2c',
    red:'#e8a0ab', grn:'#a5e3bd', amb:'#f0c674', s1:'#c9b892', s2:'#6fb3a4', sh:'none', sh2:'0 8px 28px rgba(0,0,0,.4)' })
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
  srv('mutate',['cfg', 'setting', {
      key:(str(ST&&ST.themeKey)||'الثيم').replace('الثيم','الشكل'),value:v}], null, function(){ toast('الشكل طُبّق ولم يُحفظ'); });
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
  var B=BASE[base], D=t.duo?DUO[base]:null, k;
  for(k in B) r.setProperty('--'+k, B[k]);
  r.setProperty('--nav', D?D.nav:t.nav);
  r.setProperty('--navInk', D?D.navInk:t.ink);
  r.setProperty('--tl', D?D.nav:t.nav);
  r.setProperty('--acc', D?D.acc:((base==='dark' && t.accD) ? t.accD : t.acc));
  r.removeProperty('--gold'); r.removeProperty('--goldInk');
  applyFamily(D?D.nav:t.nav, base==='dark');
  if(D) for(k in D) r.setProperty('--'+k, D[k]);
  document.documentElement.setAttribute('data-duo', D?base:'');
  document.documentElement.setAttribute('data-base', base);
  document.querySelector('meta[name=theme-color]').content=t.duo?ZQG:t.nav;
  try{ localStorage.setItem('zoqTheme',t.id); }catch(e){}
  THEME=t.id;
}
/* آخر لون استُعمل على هذا الجهاز يظهر من أول لحظة، والافتراضي هوية ذوق */
function themeStart(){
  var id='zoq'; try{ id=localStorage.getItem('zoqTheme')||id; }catch(e){}
  applyTheme(id);
  try{ matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(){ if(themeById(THEME).base==='auto') applyTheme(THEME); }); }catch(e){}
}
/* أبيض ↔ أسود بضغطة */
function flipDuo(){ pickTheme(document.documentElement.getAttribute('data-base')==='dark'?'zoq-w':'zoq-b'); }
