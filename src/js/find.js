/* ═════════════════ البحث في كل البرنامج ═════════════════
   أدوات وصفحات وزبائن وموردون من خانة واحدة. على الكمبيوتر: ⌘K أو Ctrl K */
var FINDL=[];
function fnorm(s){ return str(s).toLowerCase().replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي'); }
function findHits(q){
  var w=fnorm(q).split(/\s+/).filter(Boolean);
  function ok(t){ t=fnorm(t); return w.every(function(y){ return t.indexOf(y)>-1||(y.indexOf('ال')===0&&y.length>4&&t.indexOf(y.slice(2))>-1); }); }
  var L=tools().filter(function(t){ return ok(t.n+' '+t.w+' '+TOOLG[t.g]); }).map(function(t){ return { n:t.n, ic:t.ic, s:TOOLG[t.g], f:t.f }; });
  if(canSee('cust')) customers().filter(ok).slice(0,8).forEach(function(n){ L.push({ n:n, ic:'cust', s:'زبون', f:function(){ openCust(n); } }); });
  if(canSee('merch')) (ST.merchants||[]).filter(function(m){ return ok(m.name); }).slice(0,8).forEach(function(m){ L.push({ n:m.name, ic:'merch', s:'مورّد', f:function(){ openMerch(m.id); } }); });
  return L.slice(0,40);
}
function findLine(x,i,sub){ return '<button type="button" class="fl" data-f="'+i+'">'+svg(x.ic)+'<span>'+esc(x.n)+'</span>'+(sub?'<small>'+esc(x.s)+'</small>':'')+'</button>'; }
function findPaint(q){
  var h='';
  if(q.trim()){ FINDL=findHits(q); h=FINDL.length?'<div class="fres">'+FINDL.map(function(x,i){ return findLine(x,i,1); }).join('')+'</div>':emp('sheet','لا توجد نتائج',''); }
  else {
    var K=keyList(), T=tools(); FINDL=K.concat(T);
    h='<div class="fkeys">'+K.map(function(x,i){ return '<button type="button" class="fk '+(i%2?'b':'y')+'" data-f="'+i+'" style="--i:'+i+'">'+svg(x.ic)+'<span>'+esc(x.n)+'</span>'+(i<9?'<kbd>'+(i+1)+'</kbd>':'')+'</button>'; }).join('')+'</div><div class="fgr">'
      + Object.keys(TOOLG).map(function(g){ return '<section><h3>'+TOOLG[g]+'</h3>'+T.map(function(x,i){ return x.g===g?findLine(x,K.length+i):''; }).join('')+'</section>'; }).join('')+'</div>';
  }
  var b=$('fbody'); b.innerHTML=h; b.scrollTop=0;
}
function findOpen(){
  if(!ST||$('find').open) return; var f=$('find');
  f.innerHTML='<div class="fhead">'+svg('find')+'<input id="fq" type="search" autocomplete="off" spellcheck="false" placeholder="أداة أو صفحة أو زبون أو مورّد" aria-label="بحث"><button type="button" class="fx" onclick="findShut()" aria-label="إغلاق">✕</button></div><div id="fbody"></div>';
  f.showModal(); findPaint(''); $('fq').addEventListener('input',function(){ findPaint(this.value); }); $('fq').focus();
}
function findShut(then){ var f=$('find'); if(!f.open){ if(typeof then==='function') then(); return; } f.classList.add('off'); setTimeout(function(){ f.classList.remove('off'); f.close(); if(typeof then==='function') then(); },150); }
function findRun(i){ var x=FINDL[i]; if(x) findShut(x.f); }
(function(){
  var f=$('find');
  f.addEventListener('cancel',function(e){ e.preventDefault(); findShut(); });
  f.addEventListener('click',function(e){ if(e.target===f) return findShut(); var b=e.target.closest('[data-f]'); if(b) findRun(+b.getAttribute('data-f')); });
  f.addEventListener('keydown',function(e){
    var q=$('fq'), l=[].slice.call(f.querySelectorAll('[data-f]')), i=l.indexOf(document.activeElement); if(e.isComposing||e.metaKey||e.ctrlKey) return;
    if(e.key==='Enter'&&document.activeElement===q){ e.preventDefault(); if(q.value.trim()) findRun(0); }
    else if(/^[1-9]$/.test(e.key)&&!q.value&&keyList()[e.key-1]){ e.preventDefault(); findRun(e.key-1); }
    else if(/^Arrow(Up|Down)$/.test(e.key)){ e.preventDefault(); var j=i+(e.key==='ArrowDown'?1:-1); if(j<0) q.focus(); else if(l[j]) l[j].focus(); } });
  document.addEventListener('keydown',function(e){ if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&e.code==='KeyK'&&ST){ e.preventDefault(); if(f.open) findShut(); else findOpen(); } });
})();
