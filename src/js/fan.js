/* ═════════════════ نصف الدائرة فوق شريط التنقّل (للهاتف) ═════════════════
   كل زر في الشريط يفتح خيارات قسمه. الضغط على المركز أو على الزر نفسه مرة ثانية يفتح الصفحة،
   ويمكن أيضاً الضغط مع السحب حتى القطعة ثم الإفلات. */
var FAN=null;
function desk(){ return window.innerWidth>820; }
/* خيارات كل قسم: المفتاح، الاسم، الأيقونة، ما يحدث */
var FANS={
  sal:function(){ return [['new','بيعة جديدة','sal',openNew('sal'),1],['pay','دفعة من زبون','cash',openNew('pay'),1],['cur','مبيعات الشهر','cal',openPeriod('sal','cur')],['all','كل المبيعات','sheet',openPeriod('sal','all')]]; },
  exp:function(){ return [['usd','مصروف بالدولار','wallet',openNew('exp'),1],['syp','مصروف بالسوري','syp',openNew('syp'),1],['yarn','فاتورة خيط','thread',function(){ openYinv(); },1],['cat','حسب التصنيف','chart',function(){ EXPG=1; EXPO={}; go('exp'); }],['cur','مصاريف الشهر','cal',openPeriod('exp','cur')]]; },
  cust:function(){ return [['list','سجل الزبائن','cust',openPage('cust','led')],['pay','الدفعات','cash',openPage('cust','pay')],['mpay','دفعات الموردين','wallet',openPage('cust','mpay')],['pri','ذمم خارجية','debt',openPage('cust','pri')]]; },
  cost:function(){ return [['one','كلفة الدزينة','cost',openPage('cost')],['ord','حاسبة الطلبية','box',openPage('ord')],['yarn','أسعار الخيوط','thread',openPage('cfgYarn')],['wt','أوزان الدزينة','scale',openPage('cfgWt')]]; },
  more:function(){ return [['sum','الملخص','sum'],['wh','المستودع','box'],['pack','الامبلاج','truck'],['ptr','الشركاء','cust'],['mcl','ربح الشهر','chart']].filter(function(x){ return canSee(x[0]); }).map(function(x){ return x.concat([openPage(x[0])]); }); }
};
function fanPt(a,d){ return (d*Math.cos(a*Math.PI/180)).toFixed(1)+' '+(-d*Math.sin(a*Math.PI/180)).toFixed(1); }
function fanSec(a,b,x,y){ return 'M'+fanPt(a,x)+'L'+fanPt(a,y)+'A'+y+' '+y+' 0 0 '+(b>a?0:1)+' '+fanPt(b,y)+'L'+fanPt(b,x)+'A'+x+' '+x+' 0 0 '+(b>a?1:0)+' '+fanPt(a,x)+'Z'; }
/* غرزة حياكة على حافة القطعة */
function knit(n,r,a,b){
  var s='', k, m;
  for(k=0;k<n;k++){ m=a+(b-a)*(k+.5)/n; s+='<path transform="translate('+fanPt(m,r)+') rotate('+(90-m).toFixed(1)+')" d="M-4.5 -3.5Q-1.5 -3 0 4Q1.500 -3 4.500 -3.500"/>'; }
  return '<g class="knit">'+s+'</g>';
}
function two(t){
  if(t.length<9) return [t];
  var w=t.split(' '), best=0, bl=99;
  for(var i=1;i<w.length;i++){ var l=Math.max(w.slice(0,i).join(' ').length,w.slice(i).join(' ').length); if(l<bl){ bl=l; best=i; } }
  return best?[w.slice(0,best).join(' '),w.slice(best).join(' ')]:[t];
}
function fanOpen(btn,list,title,page){
  if(FAN) return fanShut();
  var n=list.length, W=180/n, r=btn.getBoundingClientRect(), R=Math.min(204,innerWidth/2-7), r0=48, bx=r.left+r.width/2, cx=innerWidth/2, cy=r.top+r.height/2-4;
  var w=document.createElement('div'); w.id='fan'; if(n>5) w.className='six'; w.setAttribute('role','menu'); w.setAttribute('aria-label',title);
  w.innerHTML='<svg style="--ox:'+(bx-cx)+'px;left:'+(cx-R-14)+'px;top:'+(cy-R-14)+'px;width:'+(2*R+28)+'px;height:'+(2*R+28)+'px" viewBox="'+(-R-14)+' '+(-R-14)+' '+(2*R+28)+' '+(2*R+28)+'">'
    + list.map(function(x,i){
        /* من اليمين إلى اليسار */
        var a=i*W+1.3, b=(i+1)*W-1.3, m=(a+b)/2, p=fanPt(m,(r0+R)/2+(n>5?24:4)).split(' '), d=fanPt(m,10).split(' '), l=two(x[1]);
        return '<g class="sl '+(i%2?'b':'y')+'" role="menuitem" tabindex="0" data-i="'+i+'" aria-label="'+esc(x[1])+'" style="--i:'+i+';--dx:'+d[0]+'px;--dy:'+d[1]+'px;--turn:'+(i*W+30)+'deg">'
          + '<path class="base" d="'+fanSec(a,b,r0,R)+'"/>'+knit(Math.round(W/4.4),R-9,a+1,b-1)
          + '<g transform="translate('+p.join(' ')+')"><g class="ic" transform="translate(-13 -27) scale(1.08)">'+(I[x[2]]||I.dots)+'</g>'
          + l.map(function(s,k){ return '<text y="'+(l.length>1?13+k*15:17)+'">'+esc(s)+'</text>'; }).join('')+'</g></g>'; }).join('')
    + '<g class="hub" role="menuitem" tabindex="0" data-i="" aria-label="'+(page?'فتح الصفحة':'إغلاق')+'"><circle r="32"/><g class="hi" transform="translate(-13.5 -13.500) scale(1.12)">'+(page?I[page]:'<path d="M12 4V20M4 12H20"/>')+'</g></g></svg>'
    + '<p class="cap" style="top:'+(cy-R-46)+'px">'+esc(title)+'</p>';
  document.body.appendChild(w); if(!page) w.classList.add('plus');
  FAN={ el:w, btn:btn, list:list, page:page };
  w.addEventListener('click',function(e){
    if(!FAN||FAN.el!==w) return;
    var s=e.target.closest('[data-i]'), q=btn.getBoundingClientRect();
    if(s) return fanPick(s.getAttribute('data-i'));
    if(page&&e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top) return fanPick('');
    fanShut();
  });
}
function fanShut(i){
  if(!FAN) return; var w=FAN.el, h=(i!=null&&i!=='')?w.querySelector('.sl[data-i="'+i+'"]'):null; FAN=null;
  w.classList.add('off'); if(h) h.classList.add('hit'); setTimeout(function(){ w.remove(); },240);
}
function fanPick(i){
  var f=FAN; if(!f) return; fanShut(i);
  setTimeout(function(){ if(i!=='') f.list[i][3](); else if(f.page){ NAVDIR=0; go(f.page); } },i===''?0:90);
}
/* النقر على زر في الشريط */
function navTap(v){
  var b=document.querySelector('#bnav [data-v="'+v+'"]');
  if(v==='add') return openPick();
  if(v==='home'||desk()||!canSee(v)){ NAVDIR=0; go(v); return; }
  var L=FANS[v]().filter(function(x){ return !x[4]||canAdd(); });
  if(L.length<2){ NAVDIR=0; go(v); return; }
  fanOpen(b,L,PAGES[v].title,v);
}
(function(){
  var from=null;
  function at(e){ var x=document.elementFromPoint(e.clientX,e.clientY); return x&&x.closest('#fan .sl'); }
  function mark(x){ if(FAN) FAN.el.querySelectorAll('.sl').forEach(function(g){ g.classList.toggle('on',g===x); }); }
  document.addEventListener('pointerdown',function(e){ if(ezOn()) return; var b=e.target.closest&&e.target.closest('#bnav button:not([data-v="home"])'); from=(b&&e.isPrimary&&!e.button)?{ b:b, x:e.clientX, y:e.clientY }:null; });
  document.addEventListener('pointermove',function(e){
    if(!from) return;
    if(!from.on){ if(Math.hypot(e.clientX-from.x,e.clientY-from.y)<14) return; from.on=1; if(!FAN) navTap(from.b.getAttribute('data-v')); }
    mark(at(e)); });
  document.addEventListener('pointerup',function(e){ var f=from; from=null; if(!f||!f.on) return; var x=at(e); if(x) fanPick(x.getAttribute('data-i')); else mark(null); });
  document.addEventListener('pointercancel',function(){ from=null; mark(null); });
  document.addEventListener('keydown',function(e){
    if(!FAN) return; var l=[].slice.call(FAN.el.querySelectorAll('[role=menuitem]')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape') fanShut();
    else if(/^Arrow|^Tab$/.test(e.key)){ e.preventDefault(); l[(i+((/Right|Up/.test(e.key)||e.shiftKey)?-1:1)+l.length)%l.length].focus(); }
    else if((e.key==='Enter'||e.key===' ')&&i>=0){ e.preventDefault(); fanPick(l[i].getAttribute('data-i')); } });
  window.addEventListener('resize',function(){ fanShut(); });
})();
