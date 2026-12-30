/* ═══ سحب السطر لليسار ليكشف الخيارات (v01.42) ═══ */
var SWROWS=[];
var SW={ el:null, w:0, x0:0, y0:0, dx:0, drag:0, open:null };
function swSet(el,px,anim){
  if(!el) return;
  el.style.transition = anim ? 'transform .32s cubic-bezier(.32,.72,0,1)' : 'none';
  el.style.transform  = 'translateX('+px+'px)';
}
function swShut(){ if(SW.open){ swSet(SW.open,0,1); SW.open=null; } }
function swReset(){ SW.el=null; SW.open=null; }
function swStart(el,x,y){
  if(SW.open && SW.open!==el) swShut();
  SW.el=el; SW.w=Number(el.getAttribute('data-w'))||0;
  SW.x0=x; SW.y0=y; SW.dx=(SW.open===el)?SW.w:0; SW.drag=0;
  SW.t0=Date.now(); SW.lx=x; SW.lt=SW.t0; SW.vx=0;
}
function swMove(x,y){
  if(!SW.el || !SW.w) return;
  var dx=x-SW.x0, dy=y-SW.y0;
  if(!SW.drag){
    if(Math.abs(dx)<10) return;
    if(Math.abs(dy)>Math.abs(dx)){ SW.el=null; return; }
    SW.drag=1;
  }
  var base=(SW.open===SW.el)?SW.w:0, raw=base+dx;
  /* بعد الحد: مقاومة تدريجية بدل وقفة مفاجئة */
  if(raw > SW.w) raw = SW.w + (raw-SW.w)/3;
  if(raw < 0)    raw = Math.max(raw/4, -18);
  SW.dx=raw;
  var now=Date.now(), dt=now-(SW.lt||now);
  if(dt>0) SW.vx = 0.8*((x-(SW.lx==null?x:SW.lx))/dt) + 0.2*(SW.vx||0);
  SW.lx=x; SW.lt=now;
  swSet(SW.el, SW.dx, 0);
}
function swEnd(){
  var el=SW.el; SW.el=null;
  if(!el || !SW.drag) return;
  SW.just=Date.now();
  /* سحبة سريعة بتكفي حتى لو ما وصلت للنص */
  var fl=(Math.abs(SW.vx||0)>0.35) ? (SW.vx<0?-1:1) : 0;
  if(fl>0 || (!fl && SW.dx > SW.w/2)){ swSet(el,SW.w,1); SW.open=el; }
  else { swSet(el,0,1); if(SW.open===el) SW.open=null; }
}
document.addEventListener('touchstart',function(e){
  var t=e.target, el=(t&&t.closest)?t.closest('.swr'):null;
  if(t&&t.closest&&t.closest('.swb')) return;
  if(!el){ swShut(); return; }
  swStart(el, e.touches[0].clientX, e.touches[0].clientY);
},{passive:true});
document.addEventListener('touchmove',function(e){
  if(SW.el) swMove(e.touches[0].clientX, e.touches[0].clientY);
},{passive:true});
document.addEventListener('touchend',swEnd,{passive:true});
document.addEventListener('touchcancel',swEnd,{passive:true});
document.addEventListener('click',function(e){
  var t=e.target;
  /* بعد السحب لا نفتح السطر — السحب ليس نقرة */
  if(SW.just && (Date.now()-SW.just)<450 && t && t.closest && t.closest('.swr')
     && !t.closest('.swb') && !t.closest('.swdot')){
    e.preventDefault(); e.stopPropagation(); SW.just=0; return;
  }
  if(t&&t.closest&&(t.closest('.swb')||t.closest('.swr'))) return;
  swShut();
},true);

/* ═══ السحب على كل سطر فيه خيارات بالبرنامج ═══
   منلفّ السطور بعد لا تنرسم، فبتشتغل بكل صفحة بلا لا نعيد كتابة أي شاشة. */
/* انتقال الصفحات — للأمام أو رجوع */
var IOSV='', NAVDIR=1;
function zqIdx(el){
  try{
    var ch=el.children;
    for(var i=0;i<ch.length;i++) ch[i].style.setProperty('--i', Math.min(i,8));
    var gs=el.querySelectorAll('.rows,.grid,.menu');
    for(var g=0;g<gs.length;g++){ var c=gs[g].children; for(var j=0;j<c.length;j++) c[j].style.setProperty('--j', Math.min(j,12)); }
  }catch(e){}
}
function iosAnim(){
  var el=document.querySelector('main'); if(!el) return;
  if(IOSV===VIEW){
    /* رسم جديد لنفس الصفحة: إذا لسّا ببداية الحركة منكمّلها، وإلا بلا حركة */
    if(el._zqS && Date.now()-el._zqS<300){ zqIdx(el); return; }
    el.classList.remove('zq-in','zq-back','zq-tab'); return;
  }
  IOSV=VIEW;
  var k=NAVDIR===0?'zq-tab':(NAVDIR<0?'zq-back':'zq-in');
  NAVDIR=1;
  el.classList.remove('ios-in','ios-back','ios-tab','zq-in','zq-back','zq-tab');
  zqIdx(el);
  void el.offsetWidth;
  el.classList.add(k); el._zqS=Date.now();
  clearTimeout(el._zqT);
  el._zqT=setTimeout(function(){ el.classList.remove('zq-in','zq-back','zq-tab'); el._zqS=0; }, 1300);
}
function swAct(k,key,id){
  swShut();
  if(k==='edt'){ if(key==='cst') loadCost(id); else openM(key,id); return; }
  if(k==='del'){ del(key,id); return; }
  rowMenu(key,id);
}
var SWACTS=[['edt','تعديل','#0b6fc2'],['del','حذف','#b23b32'],['opt','خيارات','#5a6a6d']];
/* أسماء بديلة لمفاتيح السجلات داخل صفات data-open */
var SWALIAS={ sal1:'sal', pay1:'pay', cost:'cst', mat:'mat', merch:'merch', mmov:'mmov', prod:'prod' };
function swKeyId(el){
  try{
    var d=str(el.getAttribute('data-open'));
    if(d){
      var p=d.split(':');
      if(p.length>=3 && (p[0]==='row' || p[0]==='rec')) return [p[1], p.slice(2).join(':')];
      if(p.length>=2 && SWALIAS[p[0]]) return [SWALIAS[p[0]], p.slice(1).join(':')];
    }
    var oc=str(el.getAttribute('onclick'));
    var mm=oc.match(/(?:rowMenu|openM)\(\s*'([a-zA-Z]+)'\s*,\s*'([^']+)'/);
    if(mm) return [mm[1], mm[2]];
  }catch(e){}
  return null;
}
function swDecorate(){
  swReset();
  if(!canEdit()) return;
  var dot=false;
  try{ dot=window.matchMedia && window.matchMedia('(hover:hover)').matches; }catch(e){}
  var list=document.querySelectorAll('[data-open],.r[onclick]');
  for(var i=0;i<list.length;i++){
    var el=list[i];
    if(!el.closest || el.closest('.swx')) continue;
    if(el.tagName==='TR' || el.closest('table') || el.closest('.inv')) continue;
    var ki=swKeyId(el); if(!ki) continue;
    var key=ki[0], id=ki[1];
    if(!id || isTmp(id)) continue;
    if(key!=='cst' && (!FORMS[key] || !FORMS[key].list)) continue;
    var W=SWACTS.length*74;
    var wrap=document.createElement('div'); wrap.className='swx';
    var act=document.createElement('div'); act.className='swa'; act.style.width=W+'px';
    act.innerHTML=SWACTS.map(function(x){
      return '<button type="button" class="swb" style="flex:1;background:'+x[2]+'" '
        + 'onclick="swAct(\''+x[0]+'\',\''+esc(key)+'\',\''+esc(id)+'\')">'+x[1]+'</button>';
    }).join('');
    var rw=document.createElement('div'); rw.className='swr'; rw.setAttribute('data-w',W);
    el.parentNode.insertBefore(wrap, el);
    rw.appendChild(el);
    wrap.appendChild(act); wrap.appendChild(rw);
    if(dot){
      el.style.paddingLeft='32px';
      var b=document.createElement('button');
      b.type='button'; b.className='swdot'; b.title='خيارات'; b.textContent='⋮';
      b.setAttribute('onclick','event.stopPropagation();swAct(\'opt\',\''+esc(key)+'\',\''+esc(id)+'\')');
      wrap.appendChild(b);
    }
  }
}

/* خيارات السطر بسجل التغييرات */
function revOpts(r){
  var o=[], known=!!(FORMS[r.key]&&FORMS[r.key].list);
  var alive = known && r.recId && r.act!=='delete';
  if(r.lid && VIEW==='rev') o.push(['ok','تمت المراجعة','#1f8a4c']);
  if(alive) o.push(['rev','مراجعة','#0f7a4d']);
  if(alive && canEdit()) o.push(['edt','تعديل','#0b6fc2']);
  if(canEdit() && r.recId && (r.act==='add' || r.snap)) o.push(['und','تراجع','#c2730b']);
  return o;
}
function revAct(k,i){
  swShut();
  var r=SWROWS[i]; if(!r) return;
  if(k==='ok'){ revItemAsk(i); return; }
  if(k==='rev'){ REV.skip=1; try{ goRec(r.key,r.recId); } finally { REV.skip=0; } return; }
  if(k==='edt'){ rowMenu(r.key,r.recId); return; }
  if(k==='und') revUndoAsk(i);
}
function revDots(i){
  var r=SWROWS[i]; if(!r) return;
  var o=revOpts(r);
  $('modal').innerHTML='<h3>'+esc(audAct(r.act))+' '+esc(audTab(r.key))+'</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:10px">'
    +   esc(r.desc||'—')+'</div>'
    + (o.length
       ? ('<div style="display:flex;flex-direction:column;gap:8px">'+o.map(function(a){
            return '<button class="btn" style="width:100%;background:'+a[2]+';color:#fff;border:0" '
              + 'onclick="closeM();revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')+'</div>')
       : '')
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn" onclick="closeM();revDiff('+i+')">عرض التغيير</button></div>';
  $('mask').style.display='flex';
}
/* تثبيت «تمت المراجعة» لبند واحد — بعد تأكيد (v01.46) */
function revItemAsk(i){
  var r=SWROWS[i]; if(!r) return;
  if(!r.lid){ toast('هذا التغيير بلا رقم بالسجل — لا يمكن تثبيته'); return; }
  if(!window.confirm('تثبيت «تمت المراجعة» لهذا البند:\n'
      + str(r.user)+' · '+audAct(r.act)+' '+audTab(r.key)+'\n'
      + str(r.desc||'—')+'\n\nهل أنت متأكد؟')) return;
  var lid=str(r.lid);
  busy(true);
  srv('revItem',[lid], function(){
      busy(false);
      REV.rows=(REV.rows||[]).filter(function(x){ return str(x.lid)!==lid; });
      REV.n=REV.rows.length;
      swReset(); render();
      toast('تمّ تثبيت المراجعة ✓');
    }, function(e){ busy(false); fail(e); });
}
function revUndoAsk(i){
  var r=SWROWS[i]; if(!r) return;
  var what = (r.act==='delete') ? 'سيُستعاد السجل المحذوف كما كان.'
           : (r.act==='update') ? 'ستعود قيمته السابقة قبل التعديل.'
           : 'سيُستبعد السجل الذي أُضيف.';
  if(!window.confirm('تراجع عن:\n'+str(r.desc||audTab(r.key))+'\n\n'+what+'\n\nهل أنت متأكد؟')) return;
  busy(true);
  srv('revUndo',[r.lid], function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      srv('refreshSheet',[], function(st){
          busy(false);
          try{ ST=JSON.parse(st); }catch(e){}
          toast(str(o.done)||'تمّ التراجع ✓');
          swReset();
          if(VIEW==='aud') audLoad(); else revLoad();
        }, function(){ busy(false); toast('تمّ التراجع ✓'); swReset();
          if(VIEW==='aud') audLoad(); else revLoad(); });
    }, function(e){ busy(false); fail(e); });
}
function scrRev(){
  var h=backBar();
  if(!REV.rev) return h+'<div class="card"><div class="empty">هذه الصفحة لحساب المحاسب</div></div>';
  var top='<button class="btn" style="width:100%;margin-bottom:12px" onclick="revComplete()">'
    + svg('edit')+' إتمام المراجعات</button>';
  if(REV.err) return h+'<div class="card pad" style="border:1px solid var(--red)">'+esc(REV.err)+'</div>';
  if(REV.load===1||REV.rows===null) return h+'<div class="card"><div class="empty"> جارٍ جلب التغييرات…</div></div>';
  var R=REV.rows;
  h+='<div class="fhint" style="padding:0 4px 8px">'
   + (REV.at?('من آخر مراجعة: '+esc(dmy(REV.at.slice(0,10)))+' '+esc(REV.at.slice(11,16))):'كل التغييرات المسجّلة')+'</div>';
  h+=top;
  var us={}, ks={}; R.forEach(function(r){ us[str(r.user)||'—']=1; ks[r.key]=1; });
  var nFl=0, view=[];
  R.forEach(function(r){
    var F=revFlags(r); r._f=F;
    if(F.f.length) nFl++;
    if(REV.f.u && (str(r.user)||'—')!==REV.f.u) return;
    if(REV.f.k && r.key!==REV.f.k) return;
    if(REV.f.a && r.act!==REV.f.a) return;
    if(REV.f.fl && !F.f.length) return;
    view.push(r);
  });
  REV.view=view; SWROWS=view; swReset();
  h+='<div class="grid">'
   + kpi('تغييرات', R.length,null,null,'sheet')
   + kpi('إضافات', R.filter(function(r){return r.act==='add';}).length,'pos',null,'in')
   + kpi('تعديلات', R.filter(function(r){return r.act==='update';}).length,'amb',null,'edit')
   + kpi('حذف', R.filter(function(r){return r.act==='delete';}).length,'neg',null,'out')
   + '</div>';
  function sel(k,lab,opts){
    return '<select onchange="revSet(\''+k+'\',this.value)" style="flex:1;min-width:0">'
      + '<option value="">'+lab+'</option>'
      + opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(REV.f[k]===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')
      + '</select>';
  }
  h+='<div class="card pad" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
   + sel('u','كل المستخدمين',Object.keys(us).map(function(u){ return [u,u]; }))
   + sel('k','كل الأنواع',Object.keys(ks).map(function(k){ return [k,audTab(k)]; }))
   + sel('a','كل الحركات',[['add','إضافة'],['update','تعديل'],['delete','حذف']])
   + '<button type="button" class="bkb'+(REV.f.fl?' on':'')+'" onclick="revSet(\'fl\')">'
   +   'فقط ما عليه ملاحظة ('+nFl+')</button>'
   + '</div>';
  h+=sec('التغييرات', view.length+' تغيير',null,null,'sheet');
  if(!view.length) h+='<div class="card"><div class="empty">'+(R.length?'لا يوجد تغييرات مطابقة':'لا يوجد تغييرات جديدة')+'</div></div>';
  else h+='<div class="card"><div class="rows">'+view.map(function(r,i){
      var F=r._f, O=revOpts(r), W=O.length*74;
      var inner='<div class="r" onclick="revRow('+i+')" style="cursor:pointer">'
        + '<div class="chip" style="color:'+audColor(r.act)+'">'+svg(audIcon(r.act))+'</div>'
        + '<div class="m"><div class="t">'+esc(r.user)+' '
        +   '<span style="color:'+audColor(r.act)+';font-weight:700">'+esc(audAct(r.act))+'</span> '
        +   esc(audTab(r.key))+'</div>'
        + '<div class="s">'+esc(r.desc||'—')+'</div>'
        + (F.f.length?('<div class="s" style="color:var(--amb)">⚑ '+F.f.map(function(t){ return esc(t[0]); }).join(' · ')+'</div>'):'')
        + '</div>'
        + '<div class="x">'+(F.v!=null?('<div class="a">'+usd(F.v)+'</div>'):'')
        + '<div class="s" style="white-space:nowrap">'+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))+'</div></div>'
        + (O.length?('<button type="button" class="swd" title="خيارات" '
            + 'onclick="event.stopPropagation();revDots('+i+')">⋮</button>'):'')
        + '</div>';
      if(!O.length) return inner;
      return '<div class="swx">'
        + '<div class="swa" style="width:'+W+'px">'
        + O.map(function(a){
            return '<button type="button" class="swb" style="flex:1;background:'+a[2]+';white-space:normal;line-height:1.25;text-align:center" '
              + 'onclick="revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
        + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
    }).join('')+'</div></div>';
  var C=revChecks();
  h+=sec('فحص سريع للبيانات',null,null,null,'chart')
   + '<div class="card"><div class="rows">'+C.map(function(c){
       var op=(REV.chk===c.k)&&c.L.length;
       return '<button class="r" type="button" onclick="revChk(\''+c.k+'\')">'
         + '<div class="chip">'+svg(c.L.length?'pri':'in')+'</div>'
         + '<div class="m"><div class="t">'+esc(c.t)+'</div></div>'
         + '<div class="x"><div class="a" style="color:var(--'+(c.L.length?'amb':'grn')+')">'+c.L.length+'</div></div></button>'
         + (op?('<div class="r" style="display:block;background:var(--card2)">'+c.L.slice(0,40).map(function(p){
             var x=p[1], v=revAmt(p[0],x);
             var inner='<span>'+esc(str(x.desc||x.customer||x.item||'—'))+' <span style="opacity:.6">'+esc(dmy(str(x.date||'')))+'</span></span>'
               + '<bdi style="direction:ltr">'+(v!=null?usd(v):'')+'</bdi>';
             return x.id
               ? '<button type="button" data-open="rec:'+esc(p[0])+':'+esc(x.id)+'" style="all:unset;cursor:pointer;display:flex;width:100%;justify-content:space-between;font-size:12.5px;line-height:2">'+inner+'</button>'
               : '<div style="display:flex;justify-content:space-between;font-size:12.5px;line-height:2">'+inner+'</div>';
           }).join('')+'</div>'):'');
     }).join('')+'</div></div>';
  h+='<div style="margin-top:14px">'+top+'</div>';
  return h;
}
function scrAud(){
  var h=backBar();
  if(myRole()!=='كامل')
    return h+'<div class="card pad"><div class="empty">'
      + 'هذه الصفحة للحساب الإداري (صلاحية كاملة) فقط</div></div>';

  h+='<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.95;color:var(--mut)">'
   +   'كل إضافة أو تعديل أو حذف يُسجَّل هنا باسم صاحبه ووقته. '
   +   'اضغط على أي سطر لفتح العملية نفسها لمراجعتها أو تعديلها.'
   + '</div></div>';

  h+='<div class="seg" style="flex-wrap:wrap">'+AUDP.map(function(x){
      return '<button class="'+(AUD.p===x[0]?'on':'')+'" onclick="audSet(\''+x[0]+'\')">'
        + esc(x[1])+'</button>'; }).join('')+'</div>';

  if(AUD.p==='cust'){
    h+='<div class="cust2" style="margin-bottom:12px">'
     + '<label>من<input type="date" value="'+esc(AUD.from)+'"'
     +   ' onchange="audCust(\'from\',this.value)"></label>'
     + '<label>لـ<input type="date" value="'+esc(AUD.to)+'"'
     +   ' onchange="audCust(\'to\',this.value)"></label>'
     + '</div>';
  }

  if(AUD.err) return h+'<div class="card pad" style="border:1px solid var(--red)">'
    + '<div style="font-size:13.5px;line-height:1.9">'+esc(AUD.err)+'</div></div>';
  if(AUD.load===1) return h+'<div class="card"><div class="empty"> جارٍ جلب السجل…</div></div>';
  if(AUD.rows===null) return h+'<div class="card pad">'
    + '<button class="btn" onclick="audLoad()">اعرض التغييرات</button></div>';

  var L=AUD.rows.filter(function(r){
    return !QUERY || match({a:r.user,b:r.desc,c:audTab(r.key),d:r.at},['a','b','c','d']);
  });
  /* من عمل أكثر شيء */
  var byU={};
  AUD.rows.forEach(function(r){ var u=str(r.user)||'—'; byU[u]=(byU[u]||0)+1; });
  var us=[]; for(var u in byU) us.push([u,byU[u]]);
  us.sort(function(a,b){ return b[1]-a[1]; });

  h+=searchBar('ابحث باسم المستخدم أو البيان…',false);
  h+='<div class="grid">'
   + kpi('عدد التغييرات', AUD.rows.length,null,null,'sheet')
   + kpi('عدد المستخدمين', us.length,null,null,'cust')
   + kpi('إضافات', AUD.rows.filter(function(r){return r.act==='add';}).length,'pos',null,'in')
   + kpi('تعديلات وحذف',
       AUD.rows.filter(function(r){return r.act!=='add';}).length,'amb',null,'edit')
   + '</div>';

  if(us.length>1){
    h+=sec('حسب المستخدم',null,null,null,'cust')
     + '<div class="card"><div class="rows">'+us.map(function(x){
         return '<div class="r"><div class="chip">'+svg('cust')+'</div>'
           + '<div class="m"><div class="t">'+esc(x[0])+'</div></div>'
           + '<div class="x"><div class="a">'+x[1]+'</div>'
           + '<div class="s">تغيير</div></div></div>';
       }).join('')+'</div></div>';
  }

  h+=sec('التغييرات', L.length+' تغيير',null,null,'sheet');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد تغييرات مطابقة':'لا توجد تغييرات في هذه المدة')+'</div></div>';

  SWROWS=L; swReset();
  h+='<div class="card"><div class="rows">'+L.map(function(r,i){
    var O=revOpts(r), W=O.length*74;
    var inner='<div class="r" onclick="revRow('+i+')" style="cursor:pointer">'
      + '<div class="chip" style="color:'+audColor(r.act)+'">'+svg(audIcon(r.act))+'</div>'
      + '<div class="m"><div class="t">'+esc(r.user)+' '
      +   '<span style="color:'+audColor(r.act)+';font-weight:700">'+esc(audAct(r.act))+'</span> '
      +   esc(audTab(r.key))+'</div>'
      + '<div class="s">'+esc(r.desc||'—')+'</div></div>'
      + '<div class="x"><div class="s" style="white-space:nowrap">'
      +   esc(str(r.at).slice(11,16))+'</div>'
      + '<div class="s">'+esc(dmy(str(r.at).slice(0,10)))+'</div></div>'
      + (O.length?('<button type="button" class="swd" title="خيارات" '
          + 'onclick="event.stopPropagation();revDots('+i+')">⋮</button>'):'')
      + '</div>';
    if(!O.length) return inner;
    return '<div class="swx">'
      + '<div class="swa" style="width:'+W+'px">'
      + O.map(function(a){
          return '<button type="button" class="swb" style="flex:1;background:'+a[2]+'" '
            + 'onclick="revAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
      + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
  }).join('')+'</div></div>';
  if(AUD.rows.length>=400)
    h+='<div class="fhint" style="padding:6px 4px"> نعرض آخر 400 تغيير — ضيّق المدة لعرض الأقدم.</div>';
  return h;
}
