/* ══════════════════════════════════════════════════════════════
   شريط المقترحات الموحّد — قائمة وحدة تنكبس، مرتّبة حسب الأكثر
   استخداماً، وأي قيمة جديدة تنكتب تنضاف للقائمة تلقائياً.
   ══════════════════════════════════════════════════════════════ */
var PB={};
function pbRank(list){
  return list.slice().sort(function(a,b){
    var d=(Number(b[1])||0)-(Number(a[1])||0);
    if(d) return d;
    return String(a[0]).localeCompare(String(b[0]),'ar');
  });
}
function pbCount(getter){
  var c={}, i, out=[];
  try{ getter(function(v){ v=str(v).trim(); if(v) c[v]=(c[v]||0)+1; }); }catch(e){}
  for(i in c) out.push([i,c[i],'']);
  return pbRank(out);
}
function pbCusts(){
  var base=pbCount(function(add){
    (ST.sales||[]).forEach(function(x){ add(x.customer); });
    (ST.payments||[]).forEach(function(x){ add(x.customer); });
  });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (customers()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbItems(){
  return pbCount(function(add){
    (ST.sales||[]).forEach(function(x){
      var ln=saleLines(x);
      if(ln.length) ln.forEach(function(l){ add(l.item); });
      else add(x.item);
    });
  });
}
function pbCosts(){
  var out=[];
  (ST.costs||[]).forEach(function(c){
    if(!(Number(c.total)>0)) return;
    var v=CPACK?costWith(c):costNoPack(c);
    out.push([r4(v), 0, str(c.name)||'كلفة']);
  });
  return out;
}
function pbMake(id, val, opts, label, cb, numeric){
  PB[id]={o:opts||[], l:label||'', cb:cb||'', n:numeric?1:0, v:str(val)};
  var shown = str(val) ? esc(str(val)) : ('اختر '+esc(label));
  return '<button type="button" class="pbar'+(str(val)?'':' ph')+'" id="pbb_'+id+'" '
    + 'onclick="pbTog(\''+id+'\')"><span id="pbt_'+id+'">'+shown+'</span><i>▼</i></button>'
    + '<div class="pbl" id="pbl_'+id+'">'
    +   '<button type="button" class="pbcl" onclick="pbShut()">إغلاق ✕</button>'
    +   '<input type="text" class="pbq" id="pbq_'+id+'" autocomplete="off" '
    +     (numeric?'inputmode="decimal" ':'')
    +     'placeholder="ابحث أو اكتب قيمة جديدة" oninput="pbFill(\''+id+'\')"'
    +     ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();pbTake(\''+id+'\');}">'
    +   '<div class="pbo" id="pbo_'+id+'"></div></div>';
}
function pbVal(id){ return (PB[id]||{}).v||''; }
/* شريط بحقل مخفي — حتى يقرأه الحفظ متل أي حقل */
function pbFld(k, v, opts, label, cb){
  var id='f_'+k;
  return '<input type="hidden" data-k="'+esc(k)+'" id="pbh_'+id+'" value="'+esc(str(v))+'">'
    + pbMake(id, v, opts, label, cb||'')
    /* الأكثر استخداماً بضغطة واحدة */
    + (opts.length>1?'<div class="chps">'+opts.slice(0,4).map(function(r){
        return '<button type="button" class="chp" onclick="pbSet(\''+id+'\',\''+esc(String(r[0])).replace(/'/g,"\\'")+'\')">'+esc(r[0])+'</button>'; }).join('')+'</div>':'');
}
function pbMerch(){
  var base=pbCount(function(add){
    (ST.yarnInv||[]).forEach(function(x){ add(x.merchant); });
    (ST.merchPays||[]).forEach(function(x){ add(x.merchant); });
  });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (merchNames()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbShops(){
  var base=pbCount(function(add){ (ST.packing||[]).forEach(function(x){ add(x.shop); }); });
  var seen={}; base.forEach(function(r){ seen[r[0]]=1; });
  (shopNames()||[]).forEach(function(n){ n=str(n).trim(); if(n&&!seen[n]){ base.push([n,0,'']); seen[n]=1; } });
  return base;
}
function pbMeth(){
  var base=pbCount(function(add){
    (ST.payments||[]).forEach(function(x){ add(x.method); });
    (ST.capital||[]).forEach(function(x){ add(x.method); });
  });
  if(!base.length) base=[['كاش',0,''],['حوالة',0,''],['شيك',0,'']];
  return base;
}
function onCustPick(v){ try{ onCustChange({ value: str(v) }); }catch(e){} }
var PBOPEN='';
function pbShut(){
  var all=document.querySelectorAll('.pbl'), i;
  for(i=0;i<all.length;i++){ all[i].classList.remove('on'); all[i].style.display='none'; }
  var ar=document.querySelectorAll('.pbar i');
  for(i=0;i<ar.length;i++) ar[i].textContent='▼';
  PBOPEN='';
}
function pbTog(id){
  var e=$('pbl_'+id); if(!e) return;
  var vis=(e.style.display==='block');
  pbShut();
  if(vis) return;              /* كانت مفتوحة → انسكّرت وخلصنا */
  e.classList.add('on');
  e.style.display='block';
  PBOPEN=id;
  var b=$('pbb_'+id);
  if(b){ var ic=b.querySelector('i'); if(ic) ic.textContent='▲'; }
  pbFill(id);
  var q=$('pbq_'+id); if(q){ q.value=''; try{ q.focus(); }catch(e2){} }
}
/* ضغطة برّا القائمة بتسكّرها */
document.addEventListener('click', function(ev){
  if(!PBOPEN) return;
  var t=ev.target;
  while(t && t!==document.body){
    var id=t.id||'';
    if(id==='pbl_'+PBOPEN || id==='pbb_'+PBOPEN) return;
    t=t.parentNode;
  }
  pbShut();
}, true);
function pbFill(id){
  var P=PB[id]; if(!P) return;
  var qel=$('pbq_'+id), q=str(qel?qel.value:'').trim();
  var L=P.o.filter(function(r){
    return !q || fnorm(r[0]+' '+(r[2]||'')).indexOf(fnorm(q))>-1; });
  var h=L.slice(0,60).map(function(r){
    var hot=Number(r[1])>0;
    return '<button type="button" onclick="pbSet(\''+id+'\',\''+esc(String(r[0])).replace(/'/g,"\\'")+'\')">'
      + (hot?'<b>':'')+esc(String(r[0]))+(hot?'</b>':'')
      + (r[2]?('<span class="sub">'+esc(String(r[2]))+'</span>'):'')
      + (hot?('<span class="sub">'+r[1]+'×</span>'):'')+'</button>';
  }).join('');
  var exact=false; L.forEach(function(r){ if(String(r[0])===q) exact=true; });
  if(q && !exact)
    h = '<button type="button" onclick="pbTake(\''+id+'\')"><b>+ استعمل «'+esc(q)+'»</b></button>' + h;
  if(!h) h='<button type="button" onclick="pbTog(\''+id+'\')">لا يوجد خيارات</button>';
  var box=$('pbo_'+id); if(box) box.innerHTML=h;
}
function pbTake(id){
  var qel=$('pbq_'+id), q=str(qel?qel.value:'').trim();
  if(!q){ pbTog(id); return; }
  var P=PB[id], has=false;
  if(P){ P.o.forEach(function(r){ if(String(r[0])===q) has=true; });
         if(!has) P.o.unshift([q,0,'جديد']); }
  pbSet(id,q);
}
/* قبل الحفظ: أي اسم مكتوب بخانة البحث وما انختار، منعتبره هو المختار */
function pbCommitAll(){
  for(var id in PB){
    var P=PB[id]; if(!P || !P.o || P.v) continue;
    var q=$('pbq_'+id); if(!q || !document.body.contains(q)) continue;
    if(str(q.value).trim()) { try{ pbTake(id); }catch(e){} }
  }
}
function pbSet(id,v){
  var P=PB[id]; if(!P) return;
  P.v=str(v);
  var t=$('pbt_'+id), b=$('pbb_'+id);
  if(t) t.textContent = P.v || ('اختر '+P.l);
  if(b){ if(P.v) b.classList.remove('ph'); else b.classList.add('ph'); }
  var hid=$('pbh_'+id); if(hid) hid.value=P.v;
  pbShut();
  if(P.cb){ try{ window[P.cb](P.v); }catch(e3){} }
}

