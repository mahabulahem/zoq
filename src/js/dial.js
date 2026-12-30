/* ═════════════════ دولاب الاختصارات (للهاتف) ═════════════════
   زر صغير على حافة الشاشة اليسرى يفتح نصف دولاب: سبع قطع ظاهرة، ويدور بالإصبع إن زادت الاختصارات.
   الزاوية صفر نحو اليمين، والسالب إلى الأعلى */
(function(){
var NS='http://www.w3.org/2000/svg', SLOTS=7, STEP=180/SLOTS, R=300, R0=64, d=null;
var tab=document.createElement('button'); tab.id='dtab'; tab.type='button'; tab.setAttribute('aria-haspopup','menu'); tab.setAttribute('aria-label','دولاب الاختصارات'); tab.innerHTML='<i></i>';
$('app').appendChild(tab); tab.onclick=function(){ open(); };
function el(n,a,p){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
function pt(a,r){ return (r*Math.cos(a*Math.PI/180)).toFixed(2)+' '+(r*Math.sin(a*Math.PI/180)).toFixed(2); }
function ring(a,x,y){ return 'M'+pt(-a,x)+'L'+pt(-a,y)+'A'+y+' '+y+' 0 0 1 '+pt(a,y)+'L'+pt(a,x)+'A'+x+' '+x+' 0 0 0 '+pt(-a,x)+'Z'; }
function mod(a,n){ return ((a%n)+n)%n; }
function node(v){
  var n=d.list.length, i=n>SLOTS?mod(v,n):v, x=d.list[i], a=STEP/2-.45;
  var g=el('g',{ class:'dw '+(mod(v,2)?'b':'y')+(x?'':' free'), role:'menuitem', tabindex:'-1', 'aria-label':x?(i+1)+'. '+x.n:'إضافة اختصار' }), pop=el('g',{ class:'pop' },g);
  g.v=v; g.x=x; g.wedge=el('g',{},pop); el('path',{ class:'base', d:ring(a,R0,R) },g.wedge);
  var k=el('g',{ class:'knit' },g.wedge); for(var q=-4;q<=4;q++) if(q||!x) el('path',{ transform:'translate('+pt(q*2.6,R-13)+') rotate('+(90+q*2.6)+')', d:'M-5 -4Q-1.500 -3.500 0 4.500Q1.500 -3.500 5 -4' },k);
  g.no=el('text',{ class:'no', y:4 },pop); if(x) g.no.textContent=i+1;
  g.c=el('g',{},pop);
  if(x){ var l=two(x.n), h=26+l.length*16, ic=el('g',{ class:'ic', transform:'translate(-13 '+(-h/2-2)+') scale(1.08)' },g.c); ic.innerHTML=I[x.ic]||I.dots; l.forEach(function(s,k){ el('text',{ y:-h/2+39+k*16 },g.c).textContent=s; }); }
  else el('path',{ class:'plus', d:'M0 -9V9M-9 0H9' },g.c);
  return g;
}
/* يضع القطع في أماكنها حسب الدوران، والقطعة الخارجة من الطرف تتلاشى */
function place(){
  var turn=d.list.length>SLOTS, lo=Math.floor(d.off), hi=Math.ceil(d.off)+SLOTS-1;
  d.nodes.forEach(function(g,v){ if(v<lo||v>hi){ g.remove(); d.nodes.delete(v); } });
  for(var v=lo;v<=hi;v++){
    var g=d.nodes.get(v);
    if(!g){ g=node(v); d.nodes.set(v,g); d.wheel.appendChild(g); g.c.querySelectorAll('text').forEach(function(e){ var w=e.getComputedTextLength(); if(w>86) e.style.fontSize=(15*86/w).toFixed(1)+'px'; }); }
    var k=v-d.off, a=(k-(SLOTS-1)/2)*STEP, c=pt(a,200).split(' '), n=pt(a,R-13).split(' '), p=pt(a,10).split(' ');
    g.wedge.setAttribute('transform','rotate('+a.toFixed(3)+')'); g.c.setAttribute('transform','translate('+c.join(' ')+')'); g.no.setAttribute('transform','translate('+n.join(' ')+')');
    g.style.setProperty('--px',p[0]+'px'); g.style.setProperty('--py',p[1]+'px'); g.a=a;
    g.style.opacity=turn?Math.max(0,Math.min(1,k<0?1+k:k>SLOTS-1?SLOTS-k:1)).toFixed(3):'';
  }
  d.spool.setAttribute('transform','rotate('+(-d.off*STEP).toFixed(2)+')');
}
function items(){ var l=[]; d.nodes.forEach(function(g){ l.push(g); }); return l.sort(function(a,b){ return a.v-b.v; }); }
function glide(to){
  var s=d, last=performance.now(); cancelAnimationFrame(s.raf); s.to=to;
  function f(now){ if(d!==s) return; var dt=Math.min(40,now-last); last=now; s.off+=(s.to-s.off)*(1-Math.exp(-dt/88)); if(Math.abs(s.to-s.off)<.002){ s.off=s.to; return place(); } place(); s.raf=requestAnimationFrame(f); }
  s.raf=requestAnimationFrame(f);
}
function spin(n){ if(d&&d.list.length>SLOTS) glide(Math.round(d.to==null?d.off:d.to)+n); }
function size(){ if(!d) return; var s=.8*Math.min(1.15,(innerHeight-40)/(2*R+16),(innerWidth-18)/(R+44)), w=(R+60)*s, h=(2*R+40)*s; d.s=s; d.svg.style.cssText='width:'+w+'px;height:'+h+'px;left:0;top:'+((innerHeight-h)/2)+'px'; }
function anim(e,k,o){ return e.animate(k,Object.assign({ easing:'cubic-bezier(.3,1.35,.5,1)', fill:'backwards' },o)); }
function open(){
  if(d||!ST||desk()) return; var box=document.createElement('div'); box.id='dial'; box.dir='ltr'; box.tabIndex=-1; box.setAttribute('role','menu'); box.setAttribute('aria-label','دولاب الاختصارات');
  d={ box:box, list:keyList(), nodes:new Map(), off:0, to:0 }; var turn=d.list.length>SLOTS, i;
  var s=d.svg=el('svg',{ viewBox:'-40 '+(-R-20)+' '+(R+60)+' '+(2*R+40) },box); d.wheel=el('g',{},s);
  /* المركز بكرة خيط تدور مع الدولاب */
  var hub=d.hub=el('g',{ class:'dhub', role:'menuitem', tabindex:'0', 'aria-label':'إغلاق' },s); el('circle',{ r:46, class:'hit' },hub); var hh=el('g',{},hub); el('circle',{ r:45, class:'core' },hh);
  d.spool=el('g',{ class:'spool' },hh); for(i=0;i<12;i++) el('path',{ d:'M0 -39Q12 -27 0 -17', transform:'rotate('+i*30+')' },d.spool); el('path',{ class:'x', d:'M-7 -7L7 7M7 -7L-7 7' },hh);
  box.insertAdjacentHTML('beforeend','<div class="dbar" dir="rtl">'+(turn?'<button type="button" data-d="-1" aria-label="السابق">▲</button><button type="button" data-d="1" aria-label="التالي">▼</button>':'')+'<button type="button" data-d="find">بحث</button><button type="button" data-d="edit">تعديل</button></div>');
  document.body.appendChild(box); size(); place(); tab.classList.add('away'); bind(box,s);
  anim(box,[{ backgroundColor:'#0000' },{}],{ duration:220, easing:'ease-out' });
  anim(hh,[{ transform:'translateX(-90px) rotate(-300deg) scale(.4)' },{ transform:'none' }],{ duration:460 });
  /* القطع تخرج من المركز واحدة بعد الأخرى وتفرش نفسها كالمروحة */
  items().forEach(function(g,i){ anim(g.firstChild,[{ transform:'rotate('+(-70-g.a*.4)+'deg) scale(.08)', opacity:0 },{ opacity:1, offset:.45 },{ transform:'none', opacity:1 }],{ duration:480, delay:90+i*62 }); });
  anim(box.querySelector('.dbar'),[{ opacity:0, transform:'translateY(30px)' },{ opacity:1, transform:'none' }],{ duration:260, delay:420, easing:'ease-out' });
  hub.focus({ preventScroll:true });
}
function shut(hit,then){
  if(!d) return; var s=d, o={ fill:'forwards', easing:'cubic-bezier(.6,-.2,.8,.4)' }, l=items(); d=null; cancelAnimationFrame(s.raf); s.box.classList.add('off'); if(hit) hit.classList.add('hit');
  l.reverse().forEach(function(g,i){ g.firstChild.animate([{ transform:'none', opacity:1 },{ opacity:1, offset:.6 },{ transform:'rotate('+(-90-g.a)+'deg) scale(.06)', opacity:0 }],Object.assign({},o,{ duration:270, delay:(g===hit?150:0)+i*32 })); });
  s.hub.lastChild.animate([{ transform:'none' },{ transform:'translateX(-120px) rotate(-420deg) scale(.5)' }],Object.assign({},o,{ duration:330, delay:270 }));
  s.box.querySelector('.dbar').animate([{},{ opacity:0, transform:'translateY(30px)' }],Object.assign({},o,{ duration:150 }));
  s.box.animate([{},{ backgroundColor:'#0000' }],Object.assign({},o,{ duration:520, easing:'ease-in' }));
  setTimeout(function(){ s.box.remove(); tab.classList.remove('away'); },600); if(then) setTimeout(then,hit?260:120);
}
function choose(g){ if(g.x) shut(g,g.x.f); else shut(null,function(){ go('keys'); }); }
function bind(box,s){
  var p=null, acc=0, wt;
  function ang(e){ var r=s.getBoundingClientRect(); return Math.atan2(e.clientY-(r.top+r.height/2),Math.max(8,e.clientX-(r.left+40*d.s)))*180/Math.PI; }
  function turn(){ return d.list.length>SLOTS; }
  box.addEventListener('pointerdown',function(e){ if(!d||!e.isPrimary||e.button||e.target.closest('.dbar')) return; p={ id:e.pointerId, a:ang(e), off:d.off, x:e.clientX, y:e.clientY, t:e.target, v:0, at:performance.now(), last:d.off }; cancelAnimationFrame(d.raf); });
  box.addEventListener('pointermove',function(e){
    if(!d||!p||e.pointerId!==p.id) return;
    if(!p.on){ if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<8) return; p.on=1; if(turn()){ box.classList.add('drag'); box.setPointerCapture(p.id); } }
    if(!turn()) return; var now=performance.now(); d.off=d.to=p.off-.8*(ang(e)-p.a)/STEP; p.v=.7*p.v+.3*(d.off-p.last)/Math.max(1,now-p.at); p.last=d.off; p.at=now; place(); });
  function up(e){
    if(!d||!p) return; var q=p; p=null; box.classList.remove('drag');
    if(q.on){ if(turn()) glide(Math.round(d.off+(performance.now()-q.at<80?q.v*170:0))); return; }
    if(d.off%1) glide(Math.round(d.off)); if(e.type==='pointercancel') return;
    var g=q.t.closest&&q.t.closest('.dw'); if(g) choose(g); else shut(); }
  box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
  box.addEventListener('wheel',function(e){ e.preventDefault(); if(!d||!turn()) return; acc+=e.deltaMode?e.deltaY*30:e.deltaY; var n=Math.trunc(acc/62); if(n){ acc-=n*62; spin(n); } clearTimeout(wt); wt=setTimeout(function(){ acc=0; },160); },{ passive:false });
  box.addEventListener('click',function(e){ var b=e.target.closest('[data-d]'), k=b&&b.getAttribute('data-d'); if(!k) return; if(k==='edit') shut(null,function(){ go('keys'); }); else if(k==='find') shut(null,findOpen); else spin(+k); });
}
document.addEventListener('keydown',function(e){
  if(!d) return; var l=items(), i=l.indexOf(document.activeElement);
  if(e.key==='Escape'){ e.preventDefault(); shut(); }
  else if(/^Arrow(Up|Down)$/.test(e.key)){ e.preventDefault(); var n=e.key==='ArrowDown'?1:-1, j=i<0?0:i+n; if(l[j]) l[j].focus(); else spin(n); }
  else if((e.key==='Enter'||e.key===' ')&&!(e.target.closest&&e.target.closest('.dbar'))){ e.preventDefault(); if(i>=0) choose(l[i]); else shut(); }
},true);
window.addEventListener('resize',size);
window.dialOpen=open;
})();
