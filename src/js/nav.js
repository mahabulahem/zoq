/* ═════════════════ التنقّل ═════════════════ */
function buildNav(){
  if(ezOn()){ $('bnav').innerHTML=ezNav(); $('side').innerHTML=''; return; }
  /* الهاتف: شريط سفلي. الكمبيوتر: شريط جانبي فيه كل الصفحات */
  $('bnav').innerHTML = NAV.filter(function(v){ return v[0]!=='add'||canAdd(); }).map(function(v){
    var add=v[0]==='add';
    return '<button data-v="'+v[0]+'"'+(add?' class="add" aria-label="إضافة"':'')+' onclick="navTap(\''+v[0]+'\')">'
      + svg(add?'plus':v[0],add?2.4:0) + (add?'':'<span>'+esc(v[1])+'</span>')+'</button>';
  }).join('');
  function line(k,n,ic,fn){ return '<button data-s="'+k+'" onclick="'+(fn||("NAVDIR=0;go('"+k+"')"))+'">'+svg(ic)+'<span>'+esc(n)+'</span></button>'; }
  var main=NAV.filter(function(v){ return v[0]!=='add'&&v[0]!=='more'&&canSee(v[0]); }), o=moreOrder();
  var pages=o.top.concat(o.bot).filter(function(k){ return canSee(k)&&k!=='cost'; }).map(moreDef);
  var T=tools().filter(function(t){ return t.g==='set'&&t.k!=='a:play'; });
  $('side').innerHTML='<div class="slogo"><img src="'+LOGO+'" alt="ذوق"></div>'
    + '<button class="sfind" onclick="findOpen()">'+svg('find')+'<span>بحث</span><kbd>'+(/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K')+'</kbd></button>'
    + (canAdd()?'<button class="sadd" onclick="openPick()">'+svg('plus',2.4)+'<span>إضافة</span></button>':'')
    + '<div class="slist">'+main.map(function(v){ return line(v[0],v[1],v[0]); }).join('')+'<hr>'
    + pages.map(function(d){ return line(d[0],d[1],d[2]); }).join('')+'<hr>'
    + T.map(function(t){ return line(t.k,t.n,t.ic,"toolRun('"+t.k+"')"); }).join('')+'</div>';
}
/* ═══ التنقّل ═══
   NAVH = تاريخ الصفحات التي مريت فيها، حتى زر الرجوع.
   الأقسام الفرعية (SEG) و«أين كنت» تنحفظ لكل صفحة، فلما ترجع
   ترجع لنفس المكان ليس من البداية. */
var NAVH=[], NAVBACK=0;
/* آخر سجل مفتوح بكل صفحة تفصيلية */
var LASTIN={};

function navRemember(){
  if(!VIEW) return;
  LASTIN.view=VIEW;
  if(VIEW==='merch1') LASTIN.merch1=MERCH;
  if(VIEW==='cust1')  LASTIN.cust1=CUST1;
  if(VIEW==='ptr1')   LASTIN.ptr1=PTR1;
  if(VIEW==='mat1')   LASTIN.mat1=MAT1;
  if(VIEW==='pk1')    LASTIN.pk1=PK1;
  if(VIEW==='sal1')   LASTIN.sal1=DET.sal;
  if(VIEW==='pay1')   LASTIN.pay1=DET.pay;
  if(VIEW==='cat1')   LASTIN.cat1=CAT1;
  if(VIEW==='yinv1')  LASTIN.yinv1=YINV;
  if(VIEW==='mcl')    LASTIN.mcl=MCL.m;
  if(VIEW==='mrep')   LASTIN.mrep=MREP;
}
function go(v,noPush){
  if(VIEW==='rev' && v!=='rev' && revAsk(v)) return;
  if(!canSee(v)){ toast('هذه الصفحة غير مسموحة لحسابك'); return; }
  if(!noPush && VIEW && VIEW!==v){
    navRemember();
    NAVH.push({ v:VIEW, seg:JSON.parse(JSON.stringify(SEG||{})),
                per:PERIOD, y:window.pageYOffset||0,
                id:navId(VIEW) });
    if(NAVH.length>25) NAVH.shift();
  }
  VIEW=v; QUERY=''; CATF=''; MCUR=-1; render(); window.scrollTo(0,0);
}
/* معرّف السجل المفتوح بالصفحة الحالية */
/* تسجّل الصفحة الحالية بتاريخ التنقّل قبل أن نفتح صفحة تفصيلية */
function navPush(){
  if(!VIEW) return;
  navRemember();
  NAVH.push({ v:VIEW, seg:JSON.parse(JSON.stringify(SEG||{})),
              per:PERIOD, y:window.pageYOffset||0, id:navId(VIEW) });
  if(NAVH.length>25) NAVH.shift();
}
function navId(v){
  return { merch1:MERCH, cust1:CUST1, ptr1:PTR1, mat1:MAT1, pk1:PK1,
           sal1:DET.sal, pay1:DET.pay, cat1:CAT1, yinv1:YINV,
           mcl:MCL.m, mrep:MREP,
           mtc:(MTC?JSON.stringify({ k:MTC.k, n:MTC.n, mid:MTC.mid||'' }):null) }[v];
}
/* يرجّع المعرّف لمكانه عندما نرجع لصفحة تفصيلية */
function navSet(v,id){
  if(id==null) return;
  if(v==='merch1') MERCH=id;
  else if(v==='cust1') CUST1=id;
  else if(v==='ptr1')  PTR1=id;
  else if(v==='mat1')  MAT1=id;
  else if(v==='pk1')   PK1=id;
  else if(v==='sal1')  DET.sal=id;
  else if(v==='pay1')  DET.pay=id;
  else if(v==='cat1')  CAT1=id;
  else if(v==='yinv1') YINV=id;
  else if(v==='mcl')   MCL.m=id;
  else if(v==='mrep')  MREP=id;
  else if(v==='mtc'){
    try{
      var mo=JSON.parse(id);
      if(!MTC || MTC.k!==mo.k || MTC.n!==mo.n)
        MTC={ k:mo.k, n:mo.n, mid:mo.mid||'', f:'all', q:'', from:'', to:'' };
    }catch(e){}
  }
}
function navBack(){
  if(ezBack()) return;
  NAVDIR=-1;
  if(VIEW==='rev' && revAsk('home')) return;
  if(!NAVH.length){ go('home',1); return; }
  var st=NAVH.pop();
  NAVBACK=1;
  if(st.seg) SEG=st.seg;
  if(st.per) PERIOD=st.per;
  navSet(st.v, st.id);
  VIEW=st.v; QUERY=''; CATF=''; MCUR=-1;
  render();
  var y=st.y||0;
  setTimeout(function(){ window.scrollTo(0,y); },30);
  NAVBACK=0;
  paintBack();
}
function paintBack(){
  var b=$('bbtn'); if(!b) return;
  b.style.display = NAVH.length ? 'grid' : 'none';
}
function setPeriod(p){ PERIOD=p; MCUR=-1; render(); }
function setSeg(scr,val){ SEG[scr]=val; QUERY=''; CATF=''; render(); }
function toggleSearch(){
  var b=$('sbtn'), s=document.querySelector('.search');
  if(!s) return findOpen();
  var on=s.classList.toggle('on');
  b.classList.toggle('on',on);
  if(on){ var i=s.querySelector('input'); if(i) i.focus(); }
  else { QUERY=''; CATF=''; render(); }
}
/* البحث يعيد رسم الصفحة — يجب نستعيد المؤشر لخانة الكتابة
   وإلا يطير بعد أول حرف والمستخدم لا يستطيع يكمّل */
var QFOCUS=0;
function onQuery(v){
  QUERY=v; QFOCUS=1;
  var el=document.activeElement, pos=(el&&el.selectionStart!=null)?el.selectionStart:null;
  renderBody();
  var inp=document.querySelector('main .search input');
  if(inp){ inp.focus();
    try{ if(pos!=null) inp.setSelectionRange(pos,pos); }catch(e){} }
  QFOCUS=0;
}
function onCat(v){ CATF=v; renderBody(); }
/* المدة اليدوية — كل تغيير يُحفظ وبيعيد الرسم */
function setCust(k,v){
  CUST[k]=str(v);
  try{ localStorage.setItem(k==='from'?'daftarCustFrom':'daftarCustTo', CUST[k]); }catch(e){}
  if(CUST.from && CUST.to && CUST.from>CUST.to){
    var t=CUST.from; CUST.from=CUST.to; CUST.to=t;
    try{ localStorage.setItem('daftarCustFrom',CUST.from);
         localStorage.setItem('daftarCustTo',CUST.to); }catch(e){}
    toast('بدّلت التاريخين — كانت البداية بعد النهاية');
  }
  renderBody();
}
function render(){
  ezBody();
  var ns=$('bnav').getElementsByTagName('button');
  var pg=PAGES[VIEW]||{}, top=pg.nav||VIEW;
  for(var i=0;i<ns.length;i++) ns[i].classList.toggle('on',ns[i].getAttribute('data-v')===top);
  var S=$('side').querySelectorAll('[data-s]'), hit=0, k;
  for(k=0;k<S.length;k++) if(S[k].getAttribute('data-s')===VIEW) hit=1;
  for(k=0;k<S.length;k++) S[k].classList.toggle('on',S[k].getAttribute('data-s')===(hit?VIEW:top));
  $('sbtn').classList.remove('on');
  paintBack();
  renderBody();
  try{ $('xbtn').style.display = xpCan() ? 'grid' : 'none'; }catch(eX){}
  /* العنوان ينكتب بعد الجسم — لأن بعض الشاشات ترجع لغيرها
     إذا السجل غير موجود، وهيك العنوان بيضل مطابق لللي ظاهر */
  $('ttl').textContent = pg.title||'دفتر المعمل';
}
/* ═══ حماية الكتابة ═══
   إذا انعادت رسم الصفحة وأنت  تكتب بخانة، المؤشّر يضيع وبتنقطع
   عليك الكتابة. فمنحفظ أين كنت قبل الرسم ومنرجّعك بعده. */
function keepFocus(fn){
  var el=document.activeElement, id='', pos=null, scr=0;
  try{
    if(el && el.id && (el.tagName==='INPUT'||el.tagName==='TEXTAREA')){
      id=el.id;
      if(el.selectionStart!=null) pos=el.selectionStart;
    }
    scr=window.pageYOffset||0;
  }catch(e){}
  fn();
  if(!id) return;
  try{
    var n=$(id);
    if(n && n!==document.activeElement){
      n.focus({preventScroll:true});
      if(pos!=null && n.setSelectionRange) n.setSelectionRange(pos,pos);
      window.scrollTo(0,scr);
    }
  }catch(e){}
}
function renderBody(){
  try { keepFocus(renderBody_); try{ swDecorate(); iosAnim(); }catch(e2){} }
  catch(err){
    /* بدل لا تتجمّد الشاشة بصمت، نعرض الخطأ ليقدر يتصوّر ويبعتو */
    var m=$('main');
    m.innerHTML='<div class="card pad" style="border-color:var(--red)">'
      + '<div style="font-weight:700;color:var(--red);margin-bottom:8px">حدث خطأ في عرض الصفحة</div>'
      + '<div style="font-size:12.5px;color:var(--mut);margin-bottom:10px">'
      + 'صوّر هذه الرسالة وأرسلها. التطبيق يعمل، لكن هذه الصفحة لم تُعرض.</div>'
      + '<div dir="ltr" style="font-size:11.5px;font-family:monospace;background:var(--card2);'
      + 'padding:10px;border-radius:9px;white-space:pre-wrap;word-break:break-word">'
      + esc('VIEW=' + VIEW + '  BUILD=' + BUILD + '\n'
            + ((err && err.message) ? err.message : String(err)) + '\n'
            + ((err && err.stack) ? String(err.stack).split('\n').slice(0,4).join('\n') : ''))
      + '</div>'
      + '<button class="btn g" style="margin-top:12px" onclick="go(\'home\')">رجوع للرئيسية</button>'
      + '</div>';
  }
}
/* كل خانة بلا اسم تأخذ اسم عنوانها، ليقرأه قارئ الشاشة */
function labelize(){
  document.querySelectorAll('#app :is(input,select,textarea):not([aria-label],[type=hidden]),#modal :is(input,select,textarea):not([aria-label],[type=hidden])').forEach(function(e){
    var w=e.closest('.fld,.r,label,.yif,.ratebar,.search,.pbar'), l=w&&w.querySelector('label,.t,.rb-t');
    var t=str(l&&l!==e?l.textContent:'').trim()||str(e.placeholder).trim()||(e.closest('.pbar')?'المدة':'');
    if(t) e.setAttribute('aria-label',t);
  });
}
(function(){
  var t=0; new MutationObserver(function(){ if(!t) t=setTimeout(function(){ t=0; labelize(); },120); }).observe(document.body,{ childList:true, subtree:true });
  document.addEventListener('keydown',function(e){ var a=e.target; if((e.key==='Enter'||e.key===' ')&&a.matches&&a.matches('a[role=button]')){ e.preventDefault(); a.click(); } });
})();
/* يجمع كل عنوان مع ما تحته في مربع واحد، ويرتّب المربعات بعمودين */
function cols(m){
  var first=m.querySelector(':scope > .sec'); if(!first) return;
  var w=document.createElement('div'), b=null, n=first, nx; w.className='cols'; m.insertBefore(w,first);
  while(n){ nx=n.nextSibling; if(n.nodeType===1&&n.classList.contains('cust')) break; if(n.nodeType===1&&n.classList.contains('sec')){ b=document.createElement('section'); w.appendChild(b); } b.appendChild(n); n=nx; }
}
function renderBody_(){
  _RENDN++;
  var m=$('main'), h='';
  var pg=PAGES[VIEW]; if(pg) h=pg.draw();
  m.innerHTML=h;
  m.setAttribute('data-p',VIEW);
  if(desk()&&(VIEW==='home'||VIEW==='sum')) cols(m);
  var s=m.querySelector('.search');
  if(s && (QUERY||CATF)){ s.classList.add('on'); $('sbtn').classList.add('on'); }
  var inp=m.querySelector('.search input');
  if(inp && QUERY){ inp.value=QUERY; }
}
/* عبور حدّ الهاتف والكمبيوتر يعيد الرسم */
(function(){ var was=desk(); window.addEventListener('resize',function(){ if(was!==desk()){ was=desk(); if(ST) render(); } }); })();
