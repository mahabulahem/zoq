/* ═════════════════ دفعات التسليم ومبيعات الصنف ═════════════════ */
/* «deliv» يبقى مجموع المسلّم، و«dlv» سجل الدفعات: [{d:تاريخ, q:دزينات}].
   ما سُلّم قبل أول دفعة مسجّلة = المجموع ناقص السجل، ويظهر بتاريخ البيعة. */
function dlvLog(s){
  try{ var a=JSON.parse(str(s&&s.dlv)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; }
}
function dlvRows(s){
  var L=dlvLog(s), sum=0;
  var R=L.map(function(x,i){ var q=Number(x.q)||0; sum+=q; return { d:str(x.d), q:q, i:i, t:'دفعة تسليم' }; });
  R.sort(function(a,b){ return a.d.localeCompare(b.d)||(a.i-b.i); });
  var base=r2(delivOf(s)-sum);
  if(base>0.004) R.unshift({ d:str(s.date), q:base, i:-1, t:'مسلّم مع البيعة' });
  else if(base<-0.004) R.push({ d:'', q:base, i:-1, t:'تعديل على المسلّم' });
  return R;
}
function salDlv(id){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var s=findRec('sal',id); if(!s) return;
  var doz=Number(s.dozens)||0, dl=delivOf(s), rem=r2(doz-dl);
  if(!(rem>0.004)){ toast('البيعة مسلّمة كاملة'); return; }
  $('modal').innerHTML='<h3>دفعة تسليم — '+esc(str(s.customer))+'</h3>'
    + '<div class="fhint" style="margin-bottom:8px">متفق عليها '+qty(doz)+' · مسلّم '+qty(dl)
    + ' · باقي <b>'+qty(rem)+'</b> دزينة</div>'
    + '<div class="fld"><label for="dlvQ">الدزينات المسلّمة</label>'
    + '<input id="dlvQ" type="text" inputmode="decimal" autocomplete="off" value="'+rem+'"></div>'
    + '<div class="fld"><label for="dlvD">تاريخ التسليم</label>'
    + '<input id="dlvD" type="date" value="'+today()+'"></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="salDlvDo(\''+esc(id)+'\')">سجّل التسليم</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
/* التراجع يرسل الحقل فارغاً إن لم يكن موجوداً، لأن الخادم يُبقي الحقل الغائب كما هو */
function dlvPut(s,log,deliv,lab){
  var old=JSON.parse(JSON.stringify(s)); old.dlv=str(s.dlv);
  var up=JSON.parse(JSON.stringify(s)); up.dlv=log.length?JSON.stringify(log):''; up.deliv=deliv;
  undoPush({act:'update',key:'sal',id:up.id, rec:old, lab:lab+' — '+str(s.customer)});
  localUpd('sal',up); enqueue('sal','update',up); render();
}
function salDlvDo(id){
  var s=findRec('sal',id); if(!s){ closeM(); return; }
  var q=r2(parseNum(str($('dlvQ')&&$('dlvQ').value))||0), d=str($('dlvD')&&$('dlvD').value)||today();
  var dl=delivOf(s), rem=r2((Number(s.dozens)||0)-dl);
  if(!(q>0)){ toast('اكتب عدد الدزينات'); return; }
  if(q>rem+0.004){ toast('أكثر من الباقي ('+qty(rem)+')'); return; }
  closeM();
  dlvPut(s, dlvLog(s).concat([{d:d,q:q}]), r2(dl+q), 'تسليم '+qty(q)+' دزينة');
  toast('سُجّل تسليم '+qty(q)+' دزينة ✓'+(r2(rem-q)>0.004?(' · باقي '+qty(r2(rem-q))):' · انتهت'));
}
function dlvDel(id,i){
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var s=findRec('sal',id), L=dlvLog(s), x=L[i]; if(!x) return;
  if(!window.confirm('حذف تسليم '+qty(x.q)+' دزينة بتاريخ '+dmy(x.d)+'؟')) return;
  L.splice(i,1);
  dlvPut(s, L, Math.max(0,r2(delivOf(s)-(Number(x.q)||0))), 'حذف تسليم '+qty(x.q)+' دزينة');
  toast('حُذفت دفعة التسليم');
}
/* سجل التسليم داخل صفحة البيعة */
function dlvCard(s){
  var R=dlvRows(s), doz=Number(s.dozens)||0, run=0, can=canEdit();
  if(!R.length || !(dlvLog(s).length || doz-delivOf(s)>0.004)) return '';
  return sec('سجل التسليم', R.length===1?'دفعة واحدة':(R.length+' دفعات'), null, null, 'truck')
    + '<div class="card"><div class="rows">'+R.map(function(x){
        run=r2(run+x.q);
        return '<div class="r"><div class="chip">'+svg('truck')+'</div>'
          + '<div class="m"><div class="t">'+(x.d?dmy(x.d):'—')+'</div><div class="s">'+esc(x.t)+'</div></div>'
          + '<div class="x"><div class="a" style="direction:rtl">'+qty(x.q)+' دزينة</div>'
          + '<div class="s">باقي '+qty(r2(doz-run))+'</div></div>'
          + (can&&x.i>=0?('<button type="button" class="dlvx" aria-label="حذف دفعة التسليم" onclick="dlvDel(\''+esc(s.id)+'\','+x.i+')">'+svg('del')+'</button>'):'')
          + '</div>';
      }).join('')+'</div></div>';
}

/* ═══ مبيعات صنف لزبون ═══ */
var CI={ n:'', q:'' };
/* المسلّم يُحفظ للبيعة كلها؛ في بيعة من عدة أنواع لم تكتمل يوزَّع على الأنواع بالنسبة (est) */
function saleItems(s){
  var L=saleLines(s), dl=delivOf(s), tot=0;
  if(L.length<2){ var p=numOf(s.price); return [{ it:str(s.item)||str(L[0]&&L[0].item), q:dl, doz:Number(s.dozens)||0, p:p, v:p==null?null:r2(dl*p), est:0 }]; }
  L.forEach(function(l){ tot+=Number(l.doz)||0; });
  var k=tot?dl/tot:0;
  return L.map(function(l){ var d=Number(l.doz)||0, p=numOf(l.price), q=r2(d*k);
    return { it:str(l.item), q:q, doz:d, p:p, v:p==null?null:r2(q*p), est:Math.abs(k-1)>0.0001?1:0 }; });
}
function ciFind(n,q){
  var W=cnorm(q).split(' ').filter(String), R=[];
  if(!W.length) return R;
  (ST.sales||[]).forEach(function(s){
    if(!sameName(s.customer,n)) return;
    saleItems(s).forEach(function(l){
      var t=cnorm(l.it);
      if(W.every(function(w){ return t.indexOf(w)>-1; })){ l.s=s; R.push(l); } });
  });
  return R.sort(function(a,b){ return str(a.s.date).localeCompare(str(b.s.date))||(Number(a.s.id)-Number(b.s.id)); });
}
function ciTop(n){
  var m={}, o=[];
  (ST.sales||[]).forEach(function(s){ if(sameName(s.customer,n)) saleItems(s).forEach(function(l){
    var k=cnorm(l.it); if(!k) return; if(!m[k]) o.push(m[k]={ t:l.it, q:0 }); m[k].q+=l.q; }); });
  return o.sort(function(a,b){ return b.q-a.q; }).slice(0,8);
}
function ciOut(){
  if(!cnorm(CI.q)) return '';
  var R=ciFind(CI.n,CI.q), Q=0, V=0, rem=0, est=0, dsc=0, ids={};
  if(!R.length) return '<div class="card"><div class="empty">لا توجد مبيعات لهذا الصنف</div></div>';
  var h=R.map(function(l){
    Q+=l.q; V+=l.v||0; rem+=Math.max(0,l.doz-l.q); if(l.est) est=1;
    if(!ids[l.s.id]){ ids[l.s.id]=1; dsc+=Number(l.s.disc)||0; }
    return '<button class="r" type="button" data-open="sal1:'+esc(l.s.id)+'">'
      + '<div class="chip">'+svg(saleIcon(l.it))+'</div>'
      + '<div class="m"><div class="t">'+dmy(l.s.date)+'</div>'
      + '<div class="s"><span class="tag">#'+esc(l.s.id)+'</span>'+esc(l.it)+'</div></div>'
      + '<div class="x"><div class="a">'+(l.v==null?'—':usd(l.v))+'</div>'
      + '<div class="s">'+(l.est?'≈ ':'')+qty(l.q)+(l.doz-l.q>0.004?(' من '+qty(l.doz)):'')+' دزينة'
      + (l.p==null?'':(' × '+(Math.abs(r2(l.p)-l.p)<0.00005?usd(l.p):usd4(l.p))))+'</div></div></button>'; }).join('');
  return '<div class="card"><div class="rows">'+h+'</div></div>'
    + '<div class="card pad citot">'
    + detRow('عدد البيعات', Object.keys(ids).length)
    + detRow('مجموع الدزينات المسلّمة', (est?'≈ ':'')+qty(r2(Q)))
    + (rem>0.004?detRow('باقي للتسليم', qty(r2(rem)), 'amb'):'')
    + detRow('مجموع سعر البيع'+(dsc?' قبل الخصم':''), (est?'≈ ':'')+usd(r2(V)))
    + '</div>';
}
function ciSet(v,pick){
  CI.q=str(v); var o=$('ciOut'); if(o) o.innerHTML=ciOut();
  if(pick&&$('ciQ')) $('ciQ').value=CI.q;
}
function ciCard(n){
  if(CI.n!==n) CI={ n:n, q:'' };
  var T=ciTop(n); if(!T.length) return '';
  return sec('مبيعات صنف', null, null, null, 'find')
    + '<div class="ciq"><input id="ciQ" type="search" autocomplete="off" enterkeyhint="search" aria-label="اسم المنتج" placeholder="اسم المنتج" value="'+esc(CI.q)+'" oninput="ciSet(this.value)"></div>'
    + '<div class="chps ciT">'+T.map(function(x){ return '<button type="button" class="chp" data-v="'+esc(x.t)+'" onclick="ciSet(this.getAttribute(\'data-v\'),1)">'+esc(x.t)+'</button>'; }).join('')+'</div>'
    + '<div id="ciOut">'+ciOut()+'</div>';
}
