/* ═════════════════ شاشة الافتتاح ═════════════════
   أسطوانة ماكينة الجوارب: الخيط الذهبي يدخل ويدور، والإبر ترتفع واحدة بعد الأخرى،
   ثم يقفز الشعار إلى الوسط وتنحاك الصفوف تحته. إذا تأخّرت البيانات تستمر الإبر بالعمل.
   لا تختفي إلا بعد اكتمال الحركة ووصول البيانات، وتخرج بفتحة دائرية من الشعار. */
var SP = { el:null, min:false, ready:false, gone:false, go:0 }, SPMIN=3000;
function splashDraw(el){
  var N=32, s='', i, a, r, c, k, row='';
  for(i=0;i<N;i++) s+='<g transform="rotate('+(i*360/N).toFixed(2)+')"><g class="nd" style="--i:'+i+'"><path d="M0 -106V-133"/><path d="M0 -133q0 -6 4 -6t4 6v3"/></g></g>';
  for(r=0;r<3;r++) for(c=0;c<9;c++){ k=r*9+(r%2?8-c:c); row+='<path style="--k:'+k+'" transform="translate('+(c*22)+' '+(r*15)+')" d="M2 2Q7 2.500 11 16Q15 2.500 20 2"/>'; }
  el.innerHTML='<div class="spGlow"></div><div class="spBox"><svg class="spCyl" viewBox="-170 -170 340 340"><defs><linearGradient id="spG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fe9de"/><stop offset=".5" stop-color="#17b8ac"/><stop offset="1" stop-color="#00827b"/></linearGradient></defs>'
    + '<g class="turn"><circle class="rim" r="102"/><circle class="rim b" r="147"/>'+s+'</g>'
    + '<path class="yarn" pathLength="100" d="M420 -330C250 -250 210 -60 118 0A118 118 0 1 1 117.900 -4"/><circle class="yarn two" pathLength="100" r="112" transform="rotate(-90)"/></svg>'
    + '<div class="spMark"><img alt="" src="'+LOGO+'"></div></div>'
    + '<div class="spName">معمل ذوق</div><svg class="spRow" viewBox="-2 -2 202 52">'+row+'</svg><div class="spSub">دفتر المعمل</div>';
}
function splashPlay(){
  var el=SP.el; clearTimeout(SP._t1); clearTimeout(SP._t2); SP.go=1;
  el.classList.add('go');
  SP._t1=setTimeout(function(){ SP.min=true; splashTry(); },SPMIN);
  SP._t2=setTimeout(function(){ if(!SP.ready&&!SP.gone) el.classList.add('wait'); },SPMIN);
}
function startSplash(){
  var el=$('splash'); if(!el) return;
  SP.el=el;
  splashDraw(el);

  /* الحركة تبدأ عندما تظهر الشاشة فعلاً — الآيفون يحمّل الصفحة وهي مخفية */
  function go(){ if(!SP.go) splashPlay(); }
  /* منستنّى دليلين إنو الشاشة فعلاً قدّام العين:
     ١) الإطار ظاهر بالشاشة (IntersectionObserver)
     ٢) المتصفح عم يرسم فريمات متتالية بسرعة طبيعية — الآيفون ما بيرسم إطار مخفي */
  var seen=!('IntersectionObserver' in window), smooth=0, last=0;
  if(!seen){
    try{
      var io=new IntersectionObserver(function(es){
        for(var i=0;i<es.length;i++) if(es[i].isIntersecting){ seen=true; io.disconnect(); break; }
      },{ threshold:[0,0.25,0.5] });
      io.observe(el);
    }catch(e){ seen=true; }
  }
  var raf=window.requestAnimationFrame||function(f){ return setTimeout(function(){ f(Date.now()); },16); };
  function tick(ts){
    if(SP.go) return;
    var now=(typeof ts==='number')?ts:Date.now();
    if(last && (now-last)<50 && document.visibilityState!=='hidden') smooth++; else smooth=0;
    last=now;
    if(seen && smooth>=4){ go(); return; }
    raf(tick);
  }
  raf(tick);
  setTimeout(go, 3000);          /* حبل أمان: إذا ما وصلنا ولا إشارة، منبلّش بكل الأحوال */

  /* حبل أمان: لو الشبكة وقفت، ما منخلّي الشاشة على القة للأبد */
  setTimeout(function(){ SP.min=true; SP.ready=true; splashTry(); }, 25000);

  /* ضغطة مطوّلة تتخطّاها — الضغطة العادية لا تقطع الحركة عن طريق الخطأ */
  var pt=0;
  el.addEventListener('pointerdown', function(){ pt=Date.now(); });
  el.addEventListener('pointerup', function(){
    if(Date.now()-pt>450){ SP.min=true; SP.ready=true; splashTry(); }
  });
}

/* تنندى من doLogin عندما البرنامج يصير فعلاً جاهز — نجح أو فشل */
function splashReady(){ SP.ready=true; splashTry(); }

/* بعد كتابة رمز الدخول: شاشة الافتتاح بترجع وبتضل تتحرّك طول ما البرنامج عم يجهز */
function splashReplay(){
  var el=$('splash');
  try{ if(document.activeElement) document.activeElement.blur(); }catch(e){}
  el.classList.remove('go','wait','out'); el.style.display='';
  SP.el=el; SP.gone=false; SP.ready=false; SP.min=false; SP.replay=1;
  void el.offsetWidth; splashPlay();
}
/* عرضها من الأدوات */
function splashShow(){ splashReplay(); SP.ready=true; }
/* الرمز غلط أو انقطع الاتصال: الشاشة بتختفي بسرعة وبترجع شاشة الرمز */
function splashAbort(){
  var el=$('splash'); SP.gone=true; SP.replay=0;
  clearTimeout(SP._t1); clearTimeout(SP._t2);
  if(!el || el.style.display==='none') return;
  el.classList.remove('wait'); el.classList.add('out');
  setTimeout(function(){ el.style.display='none'; el.classList.remove('go','wait','rdy','out'); }, 450);
}

/* الأرقام الكبيرة بالرئيسية بتعدّ من صفر لقيمتها — مرة وحدة بس عند فتح التطبيق */
var CU_DONE=0;
function countUp(){
  if(CU_DONE) return;
  if(!document.querySelector('#main .hero, #main .kpi')) return;   /* لسّا ما دخلنا البرنامج */
  CU_DONE=1;
  var els=document.querySelectorAll('#main .hero .val, #main .kpi .v');
  var list=[];
  for(var i=0;i<els.length && list.length<8;i++){
    var e=els[i]; if(e.children.length) continue;
    var tx=e.textContent, m=tx.match(/-?[\d,]*\.?\d+/);
    if(!m) continue;
    var raw=m[0], num=Number(raw.replace(/,/g,''));
    if(!isFinite(num) || Math.abs(num)<2) continue;
    var dec=(raw.split('.')[1]||'').length;
    list.push({ e:e, pre:tx.slice(0,m.index), post:tx.slice(m.index+raw.length), n:num, dec:dec, comma:raw.indexOf(',')>-1 });
  }
  if(!list.length) return;
  function fmt(v,o){ var s=v.toFixed(o.dec); if(o.comma){ var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=p.join('.'); } return o.pre+s+o.post; }
  var t0=null, D=900;
  function step(ts){
    if(t0==null) t0=ts;
    var k=Math.min(1,(ts-t0)/D), ez=1-Math.pow(1-k,3);
    for(var j=0;j<list.length;j++){ var o=list[j]; if(document.body.contains(o.e)) o.e.textContent=fmt(o.n*ez,o); }
    if(k<1) requestAnimationFrame(step);
  }
  for(var j=0;j<list.length;j++) list[j].e.textContent=fmt(0,list[j]);
  requestAnimationFrame(step);
}
function splashTry(){
  var el=SP.el;
  if(!el||SP.gone||!SP.min||!SP.ready) return;
  SP.gone=true; el.classList.remove('wait'); el.classList.add('out');
  setTimeout(countUp,280);
  setTimeout(function(){ el.style.display='none'; el.classList.remove('go','out'); },820);
}
