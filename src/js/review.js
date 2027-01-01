/* ═══════════ آخر التغييرات — الحساب الإداري ═══════════
   يقرا سجل الجدول: من عمل ما وإيمتى. الضغط على أي سطر يفتح العملية. */
var AUD = { p:'week', from:'', to:'', rows:null, load:0, err:'' };
var AUDP = [['day','اليوم'],['week','آخر أسبوع'],['month','آخر شهر'],['cust','مدة أحدّدها']];

function audRange(){
  var n=new Date(), y=n.getFullYear(), m=n.getMonth(), d=n.getDate();
  if(AUD.p==='day')   return { from:ymd(n), to:ymd(n) };
  if(AUD.p==='week')  return { from:ymd(new Date(y,m,d-6)), to:ymd(n) };
  if(AUD.p==='month') return { from:ymd(new Date(y,m-1,d)), to:ymd(n) };
  return { from:AUD.from||'', to:AUD.to||'' };
}
function audSet(p){ AUD.p=p; AUD.rows=null; AUD.err=''; renderBody(); if(p!=='cust') audLoad(); }
function audCust(k,v){
  AUD[k]=str(v);
  if(AUD.from && AUD.to && AUD.from>AUD.to){ var t=AUD.from; AUD.from=AUD.to; AUD.to=t; }
  AUD.rows=null; renderBody();
  if(AUD.from || AUD.to) audLoad();
}
function audLoad(){
  var R=audRange();
  AUD.load=1; AUD.err=''; renderBody();
  srv('logList',[R.from, R.to, 400], function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      AUD.rows=o.rows||[]; AUD.load=2; renderBody();
    }, function(e){
      AUD.load=2; AUD.rows=[];
      var m=(e&&e.message)?e.message:String(e);
      AUD.err = (m.indexOf('NOPERM')===0) ? m.slice(7) : m;
      renderBody();
    });
}
/* اسم الصفحة بالعربي */
function audTab(k){
  var M={ cap:'رأس المال', exp:'مصروف بالدولار', syp:'مصروف بالسوري', sal:'بيعة',
          pay:'دفعة زبون', pri:'ذمة خارجية', obl:'التزام', opay:'دفعة قسط',
          note:'ملاحظة', task:'مهمة', merch:'مورّد', cus:'زبون', cst:'كلفة محفوظة',
          mat:'مادة خام', mmov:'حركة مستودع', prod:'إنتاج', pack:'حركة امبلاج',
          yinv:'فاتورة خيط', usr:'حساب مستخدم', mcl:'إقفال شهر', zak:'زكاة',
          fx:'تصريف عملة' };
  return M[k]||k;
}
function audAct(a){
  return { add:'أضاف', update:'عدّل', delete:'حذف' }[a] || a;
}
function audIcon(a){ return a==='add'?'in':(a==='delete'?'out':'edit'); }
function audColor(a){ return a==='add'?'var(--grn)':(a==='delete'?'var(--red)':'var(--amb)'); }

/* ══════════════════════════════════════════════════════════════
   مراجعة آخر التغييرات — لحساب المحاسب (v01.40)
   ══════════════════════════════════════════════════════════════ */
var REV={ rev:0, n:0, at:'', rows:null, load:0, err:'', done:0, skip:0,
          f:{ u:'', k:'', a:'', fl:0 }, chk:'' };
var REVBIG=500;
/* المراجعة فقط على المدخلات والمخرجات المالية */
var REVKEYS=['cap','exp','syp','sal','pay','opay','mpay','fx','dbt','yinv','obl','pri','ptrx','spl','pack'];
function revKeep(r){ return REVKEYS.indexOf(str(r&&r.key))>=0; }
function revFetch(){
  try{
    srv('revInfo',[], function(j){
        var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
        REV.rev=o.rev?1:0; REV.n=Number(o.n)||0; REV.at=str(o.at);
        if(VIEW==='home') render();
      });
  }catch(e){}
}
function revBtn(){
  if(!REV.rev) return '';
  var on=REV.n>0;
  return '<button type="button" class="btn'+(on?'':' g')+'" onclick="revOpen()" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;'
    + (on?'background:#d6ebff;color:#0b4a7a;border:1px solid #9fcaf2;':'')+'">'
    + svg('sheet')+'<span>مراجعة آخر التغييرات</span>'
    + (on?('<span style="background:#0b6fc2;color:#fff;border-radius:20px;padding:1px 9px;font-size:12px">'
        + REV.n+'</span>'):'')
    + '</button>';
}

/* ══════════════════════════════════════════════════════════════
   مدخلات تيليغرام — بنود مقترحة وصلت من البوت بانتظار المراجعة
   ══════════════════════════════════════════════════════════════ */
var TGP=null;   /* المُدخَل الذي يراجعه المستخدم الآن */
function tgList(){ try{ return ST.tgIn||[]; }catch(e){ return []; } }
function tgWait(){ return tgList().filter(function(x){ return str(x.status)==='بانتظار المراجعة'; }); }
function tgName(k){
  return ({sal:'بيعة',pay:'دفعة من زبون',exp:'مصروف بالدولار',syp:'مصروف بالليرة',
    cap:'دفعة رأس مال',pri:'ذمة قديمة',pack:'حركة امبلاج',note:'ملاحظة',task:'مهمة'})[k]||k;
}
function tgRec(x){ var o={}; try{ o=JSON.parse(str(x&&x.rec)||'{}')||{}; }catch(e){ o={}; } return o; }
function tgFind(id){
  var A=tgList(), i;
  for(i=0;i<A.length;i++) if(String(A[i].id)===String(id)) return A[i];
  return null;
}
var TGLAB={date:'التاريخ',desc:'البيان',cat:'التصنيف',amount:'المبلغ',kind:'النوع',
  customer:'الزبون',item:'البيان',dozens:'الدزينات',deliv:'المسلّم',cost:'الكلفة',
  price:'السعر',method:'الطريقة',note:'ملاحظة',rate:'سعر الدولار',shop:'الورشة',
  dir:'الحركة',len:'الطول',title:'العنوان',body:'النص',prio:'الأولوية',
  due:'الاستحقاق',from:'المصدر',partner:'الشريك'};
function tgSum(r){
  var out=[], k;
  for(k in r){ if(r[k]===''||r[k]==null) continue; out.push((TGLAB[k]||k)+': '+r[k]); }
  return out.join(' · ');
}
function tgBtn(){
  /* الزر ثابت بالرئيسية — يخضرّ لما يوصل مُدخَل جديد ويرجع عادي بعد المراجعة */
  var n=tgWait().length, on=n>0;
  return '<button type="button" class="btn'+(on?'':' g')+'" onclick="go(\'tgin\')" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;'
    + (on?'background:#e3f2e9;color:#0f5132;border:1px solid #a9d6bb;':'')+'">'
    + svg('note')+'<span>مدخلات تيليغرام</span>'
    + (on?('<span style="background:#0f7a4d;color:#fff;border-radius:20px;padding:1px 9px;font-size:12px">'
        + n+'</span>'):'')
    + '</button>';
}
function tgRow(x){
  var r=tgRec(x), k=str(x.key);
  return '<div class="r" style="flex-direction:column;align-items:stretch;gap:7px">'
   + '<div style="display:flex;align-items:center;gap:9px">'
   +   '<div class="chip">'+svg('note')+'</div>'
   +   '<div class="m"><div class="t">'+esc(tgName(k))+'</div>'
   +     '<div class="s">'+esc(str(x.user))+' · '+esc(str(x.at))+'</div></div>'
   + '</div>'
   + '<div class="s" style="white-space:normal;line-height:1.65">🎧 '+esc(str(x.text))+'</div>'
   + '<div class="s" style="white-space:normal;line-height:1.65;color:var(--ink)">'
   +   esc(tgSum(r))+'</div>'
   + '<div style="display:flex;gap:8px">'
   +   '<button class="btn" type="button" onclick="tgApprove(\''+esc(x.id)+'\')">مراجعة واعتماد</button>'
   +   '<button class="btn g" type="button" onclick="tgDrop(\''+esc(x.id)+'\')">حذف</button>'
   + '</div></div>';
}
function tgOld(x, del){
  return '<div class="r" style="flex-direction:column;align-items:stretch;gap:6px">'
   + '<div style="display:flex;align-items:center;gap:9px">'
   +   '<div class="chip">'+svg('note')+'</div>'
   +   '<div class="m"><div class="t">'+esc(tgName(str(x.key)))+'</div>'
   +     '<div class="s">'+esc(str(x.text))+'</div></div>'
   +   '<div class="x"><div class="s">'+esc(str(x.status))+'</div></div>'
   + '</div>'
   + (del
      ? ('<div style="display:flex;gap:8px">'
         + '<button class="btn g" type="button" onclick="tgBack(\''+esc(x.id)+'\')">استرجاع للمراجعة</button>'
         + '<button class="btn g" type="button" style="color:var(--red)" '
         + 'onclick="tgKill(\''+esc(x.id)+'\')">حذف نهائي</button></div>')
      : '')
   + '</div>';
}
function scrTg(){
  var A=tgList().slice().reverse();
  var W=A.filter(function(x){ return str(x.status)==='بانتظار المراجعة'; });
  var Dn=A.filter(function(x){ return str(x.status)==='مُضاف للدفتر'; });
  var Dl=A.filter(function(x){ return str(x.status)==='محذوف'; });
  var h=backBar()
    + '<div class="grid">'+kpi('بانتظار المراجعة', W.length)
    + kpi('مُضافة', Dn.length, 'pos')
    + kpi('محذوفة', Dl.length)+'</div>';
  h+=sec('بانتظار المراجعة', W.length?(W.length+' مُدخَل'):null, null, null, 'note');
  h+= W.length
    ? ('<div class="card"><div class="rows">'+W.map(tgRow).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد مدخلات بانتظار المراجعة</div></div>';
  if(Dn.length){
    h+=sec('مُضافة للدفتر', Dn.length+' مُدخَل', null, null, 'note')
     + '<div class="card"><div class="rows">'
     + Dn.map(function(x){ return tgOld(x,0); }).join('')+'</div></div>';
  }
  if(Dl.length){
    h+=sec('سلّة المحذوفات', Dl.length+' مُدخَل', 'تفريغ السلّة', 'tgEmpty()', 'note')
     + '<div class="card"><div class="rows">'
     + Dl.map(function(x){ return tgOld(x,1); }).join('')+'</div></div>';
  }
  return h;
}
function tgApprove(id){
  var x=tgFind(id); if(!x){ toast('لم يُعثر على المُدخَل'); return; }
  var k=str(x.key);
  if(!FORMS[k]){ toast('نوع غير معروف: '+k); return; }
  TGP=id;
  openM(k, null, tgRec(x));
}
function tgSet(id, status){
  var x=tgFind(id); if(!x) return;
  x.status=status;
  try{ enqueue('tgin','update', JSON.parse(JSON.stringify(x))); }catch(e){}
  render();
}
function tgDone(){
  if(!TGP) return;
  var id=TGP; TGP=null;
  tgSet(id, 'مُضاف للدفتر');
}
function tgDrop(id){
  if(!window.confirm('نقل هذا المُدخَل إلى سلّة المحذوفات؟')) return;
  tgSet(id, 'محذوف');
}
function tgBack(id){ tgSet(id, 'بانتظار المراجعة'); toast('أُعيد للمراجعة ✓'); }
function tgEmpty(){
  var A=tgList(), D=A.filter(function(x){ return str(x.status)==='محذوف'; });
  if(!D.length){ toast('السلّة فارغة'); return; }
  if(!window.confirm('حذف '+D.length+' مُدخَل نهائياً؟ لا يمكن التراجع.')) return;
  D.forEach(function(x){
    var i;
    for(i=0;i<A.length;i++) if(String(A[i].id)===String(x.id)){ A.splice(i,1); break; }
    try{ enqueue('tgin','delete',{id:x.id}); }catch(e){}
  });
  render(); toast('فُرّغت السلّة ✓');
}
function tgKill(id){
  if(!window.confirm('حذف نهائي — لا يمكن التراجع. متابعة؟')) return;
  var A=tgList(), i;
  for(i=0;i<A.length;i++) if(String(A[i].id)===String(id)){ A.splice(i,1); break; }
  try{ enqueue('tgin','delete',{id:id}); }catch(e){}
  render(); toast('حُذف نهائياً ✓');
}

/* ══════════════════════════════════════════════════════════════
   مطابقة حساب زبون أو مورّد — بند ببند (v01.47)
   ─────────────────────────────────────────────────────────────
   كشف كامل مع رصيد تراكمي. كل بند منعلّمه «مطابق» أو «مختلف»
   (مع ملاحظة ومبلغه حسب كشف الطرف التاني). إذا تعدّل البند بعد
   ما طابقناه بيطلع «تغيّر بعد المطابقة». والإقفال بيوثّق الرصيد
   المتفق عليه لغاية تاريخ معيّن.
   كل شي محفوظ بخانة «مطابقة» بالإعدادات — بلا ما نلمس السجلات.
   ══════════════════════════════════════════════════════════════ */
var MTC=null, _MTCraw=null, _MTCdb=null, MTCBUSY=0, MTCAGAIN=0;
var MTCS={ pend:['بانتظار','var(--mut)'], ok:['مطابق','var(--grn)'],
           diff:['مختلف','var(--red)'], chg:['تغيّر بعد المطابقة','var(--amb)'] };
function mtcDb(){
  var raw=str(ST&&ST.mtc);
  if(_MTCdb && _MTCraw===raw) return _MTCdb;
  var o={}; try{ o=raw?(JSON.parse(raw)||{}):{}; }catch(e){ o={}; }
  _MTCraw=raw; _MTCdb=o; return o;
}
function mtcParty(k,n,make){
  var D=mtcDb(), pk=k+'|'+cnorm(n);
  if(!D[pk] && make) D[pk]={ m:{}, s:[], th:null };
  var p=D[pk]||{ m:{}, s:[], th:null };
  if(!p.m) p.m={}; if(!p.s) p.s=[];
  return p;
}
function mtcSave(){
  var txt=JSON.stringify(mtcDb());
  ST.mtc=txt; _MTCraw=txt;
  if(MTCBUSY){ MTCAGAIN=1; return; }
  MTCBUSY=1;
  srv('mtcSet',[txt], function(){ MTCBUSY=0; if(MTCAGAIN){ MTCAGAIN=0; mtcSave(); } }, function(e){ MTCBUSY=0; MTCAGAIN=0; fail(e); });
}
/* كل بنود الحساب مرتّبة بالتاريخ مع رصيد تراكمي */
function mtcRows(k,n){
  /* نفس الكشف الموحّد — من صفحة الزبون أو صفحة المورّد بيطلع نفس الحساب */
  var R=partyRows(n).map(function(x){
    var o={ key:x.key, id:x.id, d:x.d, t:x.t, s:x.s, dr:x.dr, cr:x.cr };
    o.amt=r2(o.dr||o.cr);
    return o;
  });
  var bal=0;
  R.forEach(function(r){ bal=r2(bal+(k==='cust'?(r.dr-r.cr):(r.cr-r.dr))); r.bal=bal; });
  return R;
}
function mtcSt(p,r){
  var x=p.m[r.key+':'+r.id];
  if(!x) return { s:'pend' };
  var chg=Math.abs((Number(x[1])||0)-r.amt)>0.005 || str(x[2])!==str(r.d);
  if(x[0]==='ok') return { s:(chg?'chg':'ok'), x:x };
  return { s:(chg?'chg':'diff'), x:x, v:(x[3]==null||x[3]===''?null:Number(x[3])), n:str(x[4]) };
}
function mtcBalLab(k,b){
  if(k==='cust') return b>=-0.005?'الباقي عليه':'له عندنا';
  return b>=-0.005?'الباقي له علينا':'عليه لنا';
}
function mtcOpen(k,n,mid){
  n=str(n).trim(); if(!n){ toast('لا يوجد اسم'); return; }
  navPush();
  MTC={ k:k, n:n, mid:mid||'', f:'all', q:'', from:'', to:'' };
  VIEW='mtc'; render(); window.scrollTo(0,0);
}
function mtcSetF(k,v){ if(!MTC) return; MTC[k]=str(v); render(); }
function mtcRowAt(i){ return (MTC&&MTC.view)?MTC.view[i]:null; }
function mtcOpts(st){
  var o=[];
  if(st.s!=='ok')   o.push(['ok','مطابق','#1f8a4c']);
  if(st.s!=='diff') o.push(['diff','مختلف','#b23b32']);
  if(st.s!=='pend') o.push(['clr','إلغاء العلامة','#5a6a6d']);
  if(canEdit())     o.push(['edt','تعديل','#0b6fc2']);
  return o;
}
function mtcAct(k,i){
  swShut();
  if(k==='ok'||k==='clr') return mtcMark(i,k);
  if(k==='diff') return mtcDiffAsk(i);
  if(k==='edt')  return mtcEdit(i);
  if(k==='open') return mtcOpenRec(i);
}
function mtcMark(i,s){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,1), id=r.key+':'+r.id;
  if(s==='ok') p.m[id]=['ok', r.amt, r.d];
  else delete p.m[id];
  mtcSave(); swReset(); render();
  toast(s==='ok'?'✓ مطابق':'أُزيلت العلامة');
}
function mtcDiffAsk(i){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,0), x=p.m[r.key+':'+r.id];
  var v=(x&&x[0]==='diff'&&x[3]!=null)?x[3]:'', nt=(x&&x[0]==='diff')?str(x[4]):'';
  var Q=['غير مسجّلة لديه','المبلغ مختلف','التاريخ مختلف','مكرّرة عندنا','الكمية مختلفة','مسجّلة على حساب غيره'];
  $('modal').innerHTML='<h3>بند مختلف</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:8px">'
    +   esc(r.t)+' · '+esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+usd(r.amt)+'<br>'+esc(r.s)+'</div>'
    + '<div class="fld"><label>المبلغ حسب كشفه $</label>'
    +   '<input id="mtcV" type="text" inputmode="decimal" value="'+esc(v)
    +   '" placeholder="فارغ = البند غير موجود لديه إطلاقاً"></div>'
    + '<div class="fld"><label>ما الخلاف؟</label>'
    +   '<input id="mtcN" type="text" value="'+esc(nt)+'" placeholder="اكتب السبب أو اختر من الأسفل">'
    +   '<div class="chps">'+Q.map(function(t){
          return '<button type="button" class="chp" data-v="'+esc(t)+'" '
            + 'onclick="$(\'mtcN\').value=this.getAttribute(\'data-v\')">'+esc(t)+'</button>'; }).join('')
    +   '</div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="mtcDiffSave('+i+')">تثبيت كمختلف</button></div>';
  $('mask').style.display='flex';
}
function mtcDiffSave(i){
  var r=mtcRowAt(i); if(!r) return;
  var vt=str(($('mtcV')||{}).value).trim(), nt=str(($('mtcN')||{}).value).trim();
  var v=null;
  if(vt){ v=parseNum(vt); if(v==null){ toast('المبلغ غير صحيح'); return; } }
  var p=mtcParty(MTC.k,MTC.n,1);
  p.m[r.key+':'+r.id]=['diff', r.amt, r.d, v, nt];
  closeM(); mtcSave(); swReset(); render(); toast('⚑ ثُبّت كمختلف');
}
/* أسطر الخصم والامبلاج بالكشف الموحّد بترجع لسجلها الأصلي */
function mtcRK(k){
  return ({ sald:'sal', payd:'pay', pke:'exp', pked:'exp', pks:'syp', pksd:'syp', yinvx:'yinv' })[k] || k;
}
function mtcOpenRec(i){
  var r=mtcRowAt(i); if(!r) return;
  closeM(); swShut();
  var k=mtcRK(r.key);
  if(k==='pri' || k==='mpay' || k==='dbt' || k==='pack'){ rowMenu(k,r.id); return; }
  if(k==='yinv'){ navPush(); openYinv1(r.id); return; }
  goRec(k,r.id);
}
function mtcEdit(i){
  var r=mtcRowAt(i); if(!r) return;
  closeM(); swShut();
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var k=mtcRK(r.key);
  if(k==='yinv'){ yiLoad(r.id); return; }
  openM(k,r.id);
}
function mtcRow(i){
  var r=mtcRowAt(i); if(!r) return;
  var p=mtcParty(MTC.k,MTC.n,0), st=mtcSt(p,r), L=MTCS[st.s], O=mtcOpts(st);
  var isD=!!(st.x && st.x[0]==='diff');
  $('modal').innerHTML='<h3>'+esc(r.t)+'</h3>'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut)">'
    +   esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+esc(r.s)+'</div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:10px 0">'
    +   '<div class="l"><div class="k">المبلغ</div><div class="v">'+usd(r.amt)+'</div></div>'
    +   '<div class="l"><div class="k">الرصيد بعد هذا البند</div><div class="v">'+usd(r.bal)+'</div></div>'
    +   '<div class="l"><div class="k">الحالة</div><div class="v" style="color:'+L[1]+'">'+esc(L[0])+'</div></div>'
    +   (isD?('<div class="l"><div class="k">حسب كشفه</div><div class="v">'
          +(st.v==null?'غير موجود لديه':usd(st.v))+'</div></div>'):'')
    +   (st.s==='chg'?('<div class="l"><div class="k">وقت المطابقة كان</div><div class="v">'
          +usd(Number(st.x[1])||0)+' · '+esc(st.x[2]?dmy(st.x[2]):'بلا تاريخ')+'</div></div>'):'')
    + '</div>'
    + (st.n?('<div class="prange" style="margin:0 0 10px">⚑ '+esc(st.n)+'</div>'):'')
    + '<div style="display:flex;flex-direction:column;gap:8px">'
    +   O.map(function(a){
          return '<button class="btn" style="width:100%;background:'+a[2]+';color:#fff;border:0" '
            + 'onclick="closeM();mtcAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn g" onclick="mtcOpenRec('+i+')">فتح السجل</button></div>';
  $('mask').style.display='flex';
}
function mtcTh(){
  var t=str(($('mtcTh')||{}).value).trim(), v=null;
  if(t){ v=parseNum(t); if(v==null){ toast('الرصيد غير صحيح'); return; } }
  var p=mtcParty(MTC.k,MTC.n,1); p.th=v;
  mtcSave(); render(); toast(v==null?'أُزيل رصيده':'حُفظ رصيده ✓');
}
function mtcAdd(t){
  if(!MTC) return;
  var n=MTC.n;
  if(t==='yinv'){ YI=yiNew(); YI.merchant=n; openYinv(); return; }
  if(t==='mpay'){ openM('mpay',null,{ merchant:n }); return; }
  if(t==='pri'){  openM('pri',null,{ customer:n }); return; }
  if(t==='pay'){  openM('pay',null,{ customer:n }); return; }
  if(t==='sal'){  openM('sal',null,{ customer:n }); return; }
}
function mtcAllOk(){
  if(!MTC || !MTC.view) return;
  var L=MTC.view.filter(function(r){
    return r._st && (r._st.s==='pend' || (r._st.s==='chg' && r._st.x && r._st.x[0]==='ok')); });
  if(!L.length){ toast('لا توجد بنود بانتظار المطابقة في القائمة الظاهرة'); return; }
  if(!window.confirm('تثبيت «مطابق» على '+L.length+' بند ظاهر بالقائمة؟\n'
      + '(البنود المعلّمة «مختلف» لا تتغيّر)\n\nهل أنت متأكد؟')) return;
  var p=mtcParty(MTC.k,MTC.n,1);
  L.forEach(function(r){ p.m[r.key+':'+r.id]=['ok', r.amt, r.d]; });
  mtcSave(); swReset(); render(); toast('✓ تمّت مطابقة '+L.length+' بند');
}
function mtcPhone(){
  var n=MTC.n;
  if(MTC.k==='cust'){
    var cr=custRec(n), m=cr||merchByName(n);
    return str((cr&&(cr.whats||cr.phone))||(m&&(m.whats||m.phone)));
  }
  var mm=(MTC.mid?findRec('merch',MTC.mid):null)||merchByName(n);
  return str(mm&&(mm.whats||mm.phone));
}
function mtcShare(){
  if(!MTC) return;
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,0), R=mtcRows(k,n);
  var bal=R.length?R[R.length-1].bal:0;
  var D=R.filter(function(r){ var st=mtcSt(p,r); r._st=st; return !!(st.x && st.x[0]==='diff'); });
  var t='مطابقة الحساب — '+n+'\nبتاريخ '+dmy(today())+'\n'
    + mtcBalLab(k,bal)+' حسب دفترنا: '+usd(Math.abs(bal))+'\n';
  if(p.th!=null && p.th!=='') t+='الرصيد حسب كشفكم: '+usd(Number(p.th))+'\n';
  if(D.length){
    t+='\nبنود بحاجة توضيح:\n'+D.map(function(r){
      var st=r._st;
      return '- '+(r.d?dmy(r.d)+' · ':'')+r.t+' · '+usd(r.amt)
        + (st.v!=null?(' (عندكم '+usd(st.v)+')'):' (غير موجودة لديكم)')
        + (st.n?(' — '+st.n):'');
    }).join('\n')+'\n';
  } else t+='\nكل البنود متطابقة ✓\n';
  var ph=mtcPhone().replace(/\D/g,'');
  window.open((ph?waHref(ph):'https://wa.me/')+'?text='+encodeURIComponent(t),'_blank');
}
function mtcCloseAsk(){
  if(!MTC) return;
  var p=mtcParty(MTC.k,MTC.n,0);
  $('modal').innerHTML='<h3>إقفال المطابقة</h3>'
    + '<div class="fld"><label>مطابقة لغاية تاريخ</label>'
    +   '<input id="mtcUp" type="date" value="'+esc(MTC.to||today())+'"></div>'
    + '<div class="fld"><label>رصيده حسب كشفه $ (اختياري)</label>'
    +   '<input id="mtcTh2" type="text" inputmode="decimal" value="'+esc(p.th==null?'':p.th)+'"></div>'
    + '<div class="fld"><label>ملاحظة</label>'
    +   '<input id="mtcNt" type="text" placeholder="مثلاً: طابقنا على التلفون، أو بالمعمل"></div>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:6px 2px">'
    +   '<input type="checkbox" id="mtcAll" checked> ثبّت «مطابق» على البنود التي ما زالت بانتظار المطابقة حتى هذا التاريخ</label>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="mtcCloseDo()">إقفال</button></div>';
  $('mask').style.display='flex';
}
function mtcCloseDo(){
  var up=str(($('mtcUp')||{}).value)||today();
  var tht=str(($('mtcTh2')||{}).value).trim(), th=null;
  if(tht){ th=parseNum(tht); if(th==null){ toast('الرصيد غير صحيح'); return; } }
  var nt=str(($('mtcNt')||{}).value).trim(), all=!!(($('mtcAll')||{}).checked);
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,1), R=mtcRows(k,n);
  var In=R.filter(function(r){ return !r.d || r.d<=up; });
  var bal=In.length?In[In.length-1].bal:0;
  var c={ ok:0, diff:0, pend:0 }, fix=[];
  In.forEach(function(r){
    var st=mtcSt(p,r), s=st.s;
    if(all && (s==='pend' || (s==='chg' && st.x[0]==='ok'))){ fix.push(r); s='ok'; }
    if(s==='ok') c.ok++; else if(s==='pend') c.pend++; else c.diff++;
  });
  var msg='إقفال مطابقة '+n+' لغاية '+dmy(up)+'\n\n'
    + mtcBalLab(k,bal)+': '+usd(Math.abs(bal))+'\n'
    + c.ok+' مطابق · '+c.diff+' مختلف'+(c.pend?(' · '+c.pend+' بانتظار'):'')
    + (th!=null?('\nرصيده حسب كشفه: '+usd(th)+(Math.abs(r2(th-bal))>0.005?(' (فرق '+usd(r2(th-bal))+')'):' ✓')):'')
    + '\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  fix.forEach(function(r){ p.m[r.key+':'+r.id]=['ok', r.amt, r.d]; });
  p.s.push({ at:today(), upto:up, bal:bal, th:th, ok:c.ok, diff:c.diff, pend:c.pend,
             n:nt, u:str(ST&&ST.me&&ST.me.name) });
  if(th!=null) p.th=th;
  closeM(); mtcSave(); swReset(); render(); toast('ثُبّتت المطابقة ✓');
}
function scrMtc(){
  var h=backBar();
  if(!MTC) return h+'<div class="card"><div class="empty">لا يوجد حساب مفتوح للمطابقة</div></div>';
  var k=MTC.k, n=MTC.n, p=mtcParty(k,n,0), R=mtcRows(k,n);
  var bal=R.length?R[R.length-1].bal:0;
  var cnt={ pend:0, ok:0, diff:0, chg:0 }, dsum=0;
  R.forEach(function(r){
    var st=mtcSt(p,r); r._st=st; cnt[st.s]++;
    if(st.x && st.x[0]==='diff'){
      var tv=(st.v==null?0:st.v);
      var sg=(k==='cust')?(r.dr?1:-1):(r.cr?1:-1);
      dsum+=sg*(tv-r.amt);
    }
  });
  dsum=r2(dsum);
  var last=p.s.length?p.s[p.s.length-1]:null;
  h+='<div class="hero"><div class="lab">مطابقة حساب '+(k==='cust'?'زبون':'مورّد')+' · '+esc(n)+'</div>'
   + '<div class="val">$'+money(Math.abs(bal))+'</div>'
   + '<div class="sub">'+esc(mtcBalLab(k,bal))+' — حسب دفترنا</div>'
   + '<div class="split">'
   +   '<div><div class="k">مطابق</div><div class="v">'+cnt.ok+' / '+R.length+'</div></div>'
   +   '<div><div class="k">آخر إقفال</div><div class="v">'+(last?esc(dmy(last.upto)):'—')+'</div></div>'
   + '</div></div>';
  var pc=R.length?Math.round(cnt.ok/R.length*100):0;
  h+='<div style="height:8px;border-radius:8px;background:var(--card2);overflow:hidden;margin:10px 2px">'
   + '<div style="height:100%;width:'+pc+'%;background:var(--grn)"></div></div>';
  /* رصيده عنده */
  var th=(p.th==null||p.th==='')?null:Number(p.th);
  var gap=(th==null)?null:r2(th-bal);
  h+=sec('رصيده حسب كشفه',null,null,null,'scale')
   + '<div class="card pad">'
   + '<div style="display:flex;gap:8px;align-items:center">'
   +   '<input id="mtcTh" type="text" inputmode="decimal" style="flex:1;min-width:0" value="'
   +   esc(th==null?'':th)+'" placeholder="اكتب الرصيد الموجود لديه $">'
   +   '<button class="btn" style="flex:0 0 auto" onclick="mtcTh()">حفظ</button></div>'
   + '<div class="fhint" style="padding-top:6px">'
   +   (k==='cust'?'موجب = عليه لنا · سالب = له عندنا':'موجب = له علينا · سالب = عليه لنا')+'</div>'
   + (gap==null?'':('<div style="margin-top:6px;font-size:13.5px;font-weight:700;color:'
       + (Math.abs(gap)<=0.005?'var(--grn)':'var(--red)')+'">'
       + (Math.abs(gap)<=0.005 ? '✓ الرصيدان متطابقان'
          : ('الفرق: '+usd(gap)
             + (cnt.diff ? (Math.abs(r2(gap-dsum))<=0.005
                  ? ' · مفسَّر بالكامل بالبنود المختلفة'
                  : (' · البنود المختلفة تفسّر '+usd(dsum)+' منه')) : '')))
       + '</div>'))
   + '</div>';
  h+='<div class="grid">'
   + kpi('بانتظار المراجعة', cnt.pend, cnt.pend?'amb':'pos', null,'sheet')
   + kpi('مطابق', cnt.ok,'pos',null,'in')
   + kpi('مختلف', cnt.diff, cnt.diff?'neg':'', dsum?('أثرها على الرصيد '+usd(dsum)):null,'out')
   + kpi('تغيّر بعد المطابقة', cnt.chg, cnt.chg?'amb':'', null,'edit')
   + '</div>';
  /* أدوات */
  var ad=(k==='cust')
    ? [['sal','بيعة'],['pay','دفعة منه'],['pri','رصيد سابق']]
    : [['yinv','فاتورة خيط'],['mpay','دفعة له']];
  if(canAdd()) h+='<div class="cta" style="flex-wrap:wrap;margin:10px 0 0">'
   + ad.map(function(a){
       return '<button class="btn g" onclick="mtcAdd(\''+a[0]+'\')">+ '+esc(a[1])+'</button>'; }).join('')
   + '</div>';
  h+='<div class="cta" style="flex-wrap:wrap;margin:8px 0 10px">'
   + '<button class="btn g" onclick="mtcAllOk()">✓ مطابقة كل الظاهر</button>'
   + '<button class="btn g" onclick="mtcShare()">'+svg('whats')+'إرسال له</button>'
   + '<button class="btn g" data-n="'+esc(n)+'" onclick="openStm(\'cust\',this.getAttribute(\'data-n\'))">'
       + svg('pdf')+'كشف PDF</button>'
   + '<button class="btn" onclick="mtcCloseAsk()">إقفال المطابقة</button>'
   + '</div>';
  /* فلاتر */
  var F=[['all','الكل',R.length],['pend','بانتظار',cnt.pend],['ok','مطابق',cnt.ok],
         ['diff','مختلف',cnt.diff],['chg','تغيّر',cnt.chg]];
  h+='<div class="seg" style="flex-wrap:wrap">'+F.map(function(x){
      return '<button class="'+(MTC.f===x[0]?'on':'')+'" onclick="mtcSetF(\'f\',\''+x[0]+'\')">'
        + esc(x[1])+' ('+x[2]+')</button>'; }).join('')+'</div>';
  h+='<div class="card pad" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
   + '<input type="date" title="من تاريخ" value="'+esc(MTC.from)+'" onchange="mtcSetF(\'from\',this.value)" style="flex:1;min-width:120px">'
   + '<input type="date" title="لتاريخ" value="'+esc(MTC.to)+'" onchange="mtcSetF(\'to\',this.value)" style="flex:1;min-width:120px">'
   + (last?('<button type="button" class="bkb'+(MTC.from===last.upto?' on':'')+'" data-v="'+esc(last.upto)
       + '" onclick="mtcSetF(\'from\',this.getAttribute(\'data-v\'))">من آخر إقفال</button>'):'')
   + ((MTC.from||MTC.to)?'<button type="button" class="bkb" onclick="MTC.from=\'\';MTC.to=\'\';render()">كل الفترات</button>':'')
   + '<input type="search" placeholder="ابحث بالبيان أو المبلغ…" value="'+esc(MTC.q)
   +   '" onchange="mtcSetF(\'q\',this.value)" style="flex:2;min-width:160px">'
   + '</div>';
  var q=str(MTC.q).trim().toLowerCase();
  var V=R.filter(function(r){
    if(MTC.f!=='all' && r._st.s!==MTC.f) return false;
    if(MTC.from && (!r.d || r.d<MTC.from)) return false;
    if(MTC.to && r.d && r.d>MTC.to) return false;
    if(q){
      var tx=(r.t+' '+r.s+' '+r.amt+' '+(r.d?dmy(r.d):'')+' '+str(r._st.n)).toLowerCase();
      if(tx.indexOf(q)<0) return false;
    }
    return true;
  });
  MTC.view=V; swReset();
  h+=sec('البنود', V.length+' بند',null,null,'sheet');
  if(!V.length) h+='<div class="card"><div class="empty">لا توجد بنود بهذا التصفية</div></div>';
  else h+='<div class="card"><div class="rows">'+V.map(function(r,i){
      var st=r._st, L=MTCS[st.s], O=mtcOpts(st), W=O.length*74;
      var isD=!!(st.x && st.x[0]==='diff');
      var up=(k==='cust')?(r.dr>0):(r.cr>0);
      var ic=(st.s==='ok')?'✓':(st.s==='diff')?'⚑':(st.s==='chg')?'!':'○';
      var inner='<div class="r" onclick="mtcRow('+i+')" style="cursor:pointer">'
        + '<div class="chip" style="color:'+L[1]+';font-weight:800">'+ic+'</div>'
        + '<div class="m"><div class="t">'+esc(r.t)
        +   ' <span style="font-size:11.5px;color:'+L[1]+';font-weight:700">'+esc(L[0])+'</span></div>'
        + '<div class="s">'+esc(r.d?dmy(r.d):'بلا تاريخ')+' · '+esc(r.s)+'</div>'
        + (isD?('<div class="s" style="color:var(--red)">⚑ '+esc(st.n||'مختلف')
            +(st.v!=null?(' · عنده '+usd(st.v)):' · غير موجود لديه')+'</div>'):'')
        + '</div>'
        + '<div class="x"><div class="a">'+(up?'+':'−')+usd(r.amt)+'</div>'
        + '<div class="s" style="white-space:nowrap">رصيد '+usd(r.bal)+'</div></div>'
        + '<button type="button" class="swd" title="خيارات" onclick="event.stopPropagation();mtcRow('+i+')">⋮</button>'
        + '</div>';
      return '<div class="swx"><div class="swa" style="width:'+W+'px">'
        + O.map(function(a){
            return '<button type="button" class="swb" style="flex:1;background:'+a[2]
              + ';white-space:normal;line-height:1.25;text-align:center" '
              + 'onclick="mtcAct(\''+a[0]+'\','+i+')">'+esc(a[1])+'</button>'; }).join('')
        + '</div><div class="swr" data-w="'+W+'">'+inner+'</div></div>';
    }).join('')+'</div></div>';
  /* سجل الإقفالات */
  if(p.s.length){
    h+=sec('سجل المطابقات', p.s.length+' إقفال',null,null,'sheet')
     + '<div class="card"><div class="rows">'+p.s.slice().reverse().map(function(s){
         var g=(s.th==null)?null:r2(s.th-s.bal);
         var bad=(g!=null&&Math.abs(g)>0.005)||s.diff;
         return '<div class="r"><div class="chip" style="color:var(--'+(bad?'amb':'grn')+')">✓</div>'
           + '<div class="m"><div class="t">لغاية '+esc(dmy(s.upto))+' · '+esc(mtcBalLab(k,s.bal))+' '+usd(Math.abs(s.bal))+'</div>'
           + '<div class="s">'+esc(s.u||'')+' · '+esc(s.at?dmy(s.at):'')+' · '+s.ok+' مطابق'
           +   (s.diff?(' · '+s.diff+' مختلف'):'')+(s.pend?(' · '+s.pend+' بانتظار'):'')
           +   (g!=null?(' · رصيده '+usd(s.th)+(Math.abs(g)>0.005?(' (فرق '+usd(g)+')'):' ✓')):'')+'</div>'
           + (s.n?('<div class="s">'+esc(s.n)+'</div>'):'')+'</div></div>';
       }).join('')+'</div></div>';
  }
  return h;
}

/* ══════════════════════════════════════════════════════════════
   مطابقة السيولة — جرد الصندوق (v01.47)
   للمحاسب والحساب الإداري: نعدّ الموجود فعلياً ومنثبّته مع تاريخه،
   والبرنامج بيقارنه بالرصيد المحسوب بالدفتر. ما بيعمل أي قيد تلقائي.
   ══════════════════════════════════════════════════════════════ */
var CC=null;
var CCF=[['cu','الصندوق النقدي — دولار','$'],['cs','الصندوق النقدي — سوري','ل.س'],
         ['su','شام كاش — دولار','$'],['ss','شام كاش — سوري','ل.س']];
function ccList(){ var L=[]; try{ L=JSON.parse(str(ST&&ST.cashChk)||'[]')||[]; }catch(e){ L=[]; } return L; }
function ccBtn(){
  if(!REV.rev) return '';
  var L=ccList(), last=L.length?L[L.length-1]:null;
  var bad=last && Math.abs(Number(last.gap)||0)>0.005;
  return '<button type="button" class="btn g" onclick="ccOpen()" '
    + 'style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 12px">'
    + svg('wallet')+'<span>مطابقة السيولة</span>'
    + '<span style="font-size:12px;opacity:.8'+(bad?';color:var(--red)':'')+'">'
    +   (last?('آخر جرد '+dmy(str(last.date))+(bad?' · فيه فرق':' ✓')):'لا يوجد جرد سابق')+'</span></button>';
}
function ccNew(){ return { date:today(), cu:'', cs:'', su:'', ss:'', note:'' }; }
function ccOpen(){ CC=ccNew(); go('cash'); }
function ccSys(){
  var b=balances();
  return { cu:r2(b.csh.usd), cs:r2(b.csh.syp), su:r2(b.sham.usd), ss:r2(b.sham.syp) };
}
function ccNum(v){ var t=str(v).trim(); if(!t) return null; var n=parseNum(t); return n==null?null:n; }
function ccFmt(u,v){ return u==='$'?usd(v):(qty(v)+' ل.س'); }
function ccCalc(){
  var S=ccSys(), rt=Number(ST.rate)||13100, o={ lines:[], gapUsd:0, any:0, rate:rt, sys:S };
  CCF.forEach(function(f){
    var c=ccNum(CC[f[0]]), s=S[f[0]];
    var g=(c==null)?null:r2(c-s);
    if(g!=null){ o.any++; o.gapUsd+=(f[2]==='$'?g:(rt?g/rt:0)); }
    o.lines.push({ k:f[0], l:f[1], u:f[2], s:s, c:c, g:g });
  });
  o.gapUsd=r2(o.gapUsd);
  return o;
}
function ccLine(x){
  return 'بالدفتر: <b>'+ccFmt(x.u,x.s)+'</b>'
    + (x.g==null?'':(' · الفرق: <b style="color:var(--'+(Math.abs(x.g)<=0.005?'grn':'red')+')">'
        + (Math.abs(x.g)<=0.005?'مطابق ✓':((x.g>0?'زيادة ':'نقص ')+ccFmt(x.u,Math.abs(x.g))))+'</b>'));
}
function ccSum(C){
  var tot=r2(C.sys.cu+C.sys.su+(C.rate?(C.sys.cs+C.sys.ss)/C.rate:0));
  return '<div class="l"><div class="k">السيولة بالدفتر<div class="sub">سعر الدولار '+qty(C.rate)+'</div></div>'
    + '<div class="v">'+usd(tot)+'</div></div>'
    + '<div class="l tot"><div class="k">الفرق الإجمالي'
    + (C.any<4?('<div class="sub">على '+C.any+' من 4 خانات</div>'):'')+'</div>'
    + '<div class="v" style="color:var(--'+(Math.abs(C.gapUsd)<=0.005?'grn':'red')+')">'
    + (C.any?usd(C.gapUsd):'—')+'</div></div>';
}
function ccSet(k,v){ CC[k]=v; ccRef(); }
function ccSame(k){ var S=ccSys(); CC[k]=String(S[k]); var e=$('cc-'+k); if(e) e.value=CC[k]; ccRef(); }
function ccRef(){
  var C=ccCalc();
  C.lines.forEach(function(x){ var e=$('ccg-'+x.k); if(e) e.innerHTML=ccLine(x); });
  var s=$('ccSum'); if(s) s.innerHTML=ccSum(C);
}
function scrCash(){
  var h=backBar();
  if(!REV.rev) return h+'<div class="card"><div class="empty">هذه الصفحة للمحاسب والحساب الإداري</div></div>';
  if(!CC) CC=ccNew();
  var C=ccCalc();
  h+='<div class="card pad"><div class="fld"><label>تاريخ الجرد</label>'
   + '<input type="date" value="'+esc(CC.date)+'" onchange="CC.date=this.value"></div>';
  C.lines.forEach(function(x){
    h+='<div class="fld"><label>'+esc(x.l)+'</label>'
     + '<div style="display:flex;gap:8px;align-items:center">'
     + '<input id="cc-'+x.k+'" type="text" inputmode="decimal" style="flex:1;min-width:0" value="'+esc(CC[x.k])
     + '" placeholder="الموجود فعلياً'+(x.u==='$'?' $':' ل.س')+'" oninput="ccSet(\''+x.k+'\',this.value)">'
     + '<button type="button" class="chp" onclick="ccSame(\''+x.k+'\')">نفس الدفتر</button></div>'
     + '<div class="fhint" id="ccg-'+x.k+'">'+ccLine(x)+'</div></div>';
  });
  h+='<div class="fld"><label>ملاحظة</label><input type="text" value="'+esc(CC.note)
   + '" oninput="CC.note=this.value" placeholder="مثلاً: جرد آخر الأسبوع"></div></div>';
  h+='<div class="brk" id="ccSum" style="border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:10px 0">'
   + ccSum(C)+'</div>';
  h+='<button class="btn" style="width:100%" onclick="ccSave()">تثبيت مطابقة السيولة</button>';
  var L=ccList().slice().reverse();
  h+=sec('سجل الجرد', L.length?(L.length+' جرد'):null,null,null,'wallet');
  h+= L.length ? ('<div class="card"><div class="rows">'+L.map(function(x){
        var ok=Math.abs(Number(x.gap)||0)<=0.005;
        return '<button class="r" type="button" data-v="'+esc(x.id)+'" onclick="ccShow(this.getAttribute(\'data-v\'))">'
          + '<div class="chip" style="color:var(--'+(ok?'grn':'red')+');font-weight:800">'+(ok?'✓':'!')+'</div>'
          + '<div class="m"><div class="t">'+esc(dmy(str(x.date)))+' · '+esc(str(x.user))+'</div>'
          + '<div class="s">'+(ok?'مطابق':('فرق '+usd(Number(x.gap)||0)))
          +   (x.note?(' · '+esc(str(x.note))):'')+'</div></div>'
          + '<div class="x"><div class="a">'+usd(Number(x.cnt&&x.cnt.cu)||0)+'</div>'
          + '<div class="s">نقدي $</div></div></button>';
      }).join('')+'</div></div>')
    : '<div class="card"><div class="empty">لا يوجد جرد مسجّل بعد</div></div>';
  return h;
}
function ccSave(){
  if(ccNum(CC.cu)==null){ toast('اكتب المبلغ الموجود بالصندوق النقدي بالدولار'); var e=$('cc-cu'); if(e) e.focus(); return; }
  for(var i=0;i<CCF.length;i++){
    var t=str(CC[CCF[i][0]]).trim();
    if(t && ccNum(t)==null){ toast('رقم غير صحيح: '+CCF[i][1]); return; }
  }
  var C=ccCalc();
  var msg='تثبيت مطابقة السيولة بتاريخ '+dmy(CC.date||today())+'\n\n'
    + C.lines.filter(function(x){ return x.c!=null; }).map(function(x){
        return x.l+': '+ccFmt(x.u,x.c)+' (الدفتر '+ccFmt(x.u,x.s)+')'; }).join('\n')
    + '\n\nالفرق الإجمالي: '+usd(C.gapUsd)+'\n\nهل أنت متأكد؟';
  if(!window.confirm(msg)) return;
  var rec={ date:CC.date||today(), rate:C.rate, sys:C.sys,
            cnt:{ cu:ccNum(CC.cu), cs:ccNum(CC.cs), su:ccNum(CC.su), ss:ccNum(CC.ss) },
            gap:C.gapUsd, note:str(CC.note).trim() };
  busy(true);
  srv('cashChkAdd',[JSON.stringify(rec)], function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(o.list) ST.cashChk=JSON.stringify(o.list);
      CC=ccNew(); render(); window.scrollTo(0,0); toast('ثُبّتت مطابقة السيولة ✓');
    }, function(e){ busy(false); fail(e); });
}
function ccShow(id){
  var x=null; ccList().forEach(function(y){ if(str(y.id)===str(id)) x=y; });
  if(!x) return;
  var rows=CCF.map(function(f){
    var c=x.cnt?x.cnt[f[0]]:null, s=x.sys?x.sys[f[0]]:null;
    if(c==null) return '';
    var g=r2((Number(c)||0)-(Number(s)||0));
    return '<div class="l"><div class="k">'+esc(f[1])+'<div class="sub">الدفتر '+ccFmt(f[2],Number(s)||0)+'</div></div>'
      + '<div class="v">'+ccFmt(f[2],Number(c)||0)
      + (Math.abs(g)>0.005?('<div class="sub" style="color:var(--red)">'+(g>0?'زيادة ':'نقص ')+ccFmt(f[2],Math.abs(g))+'</div>'):'')
      + '</div></div>';
  }).join('');
  $('modal').innerHTML='<h3>جرد '+esc(dmy(str(x.date)))+'</h3>'
    + '<div style="font-size:12.5px;color:var(--mut);margin-bottom:8px;line-height:1.8">'+esc(str(x.user))
    +   ' · سُجّل '+esc(str(x.at))+(x.note?('<br>'+esc(str(x.note))):'')+'</div>'
    + '<div class="brk" style="border:1px solid var(--line);border-radius:12px;overflow:hidden">'+rows
    + '<div class="l tot"><div class="k">الفرق الإجمالي</div><div class="v">'+usd(Number(x.gap)||0)+'</div></div></div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
    + (canEdit()?('<button class="btn g" style="color:var(--red)" data-v="'+esc(x.id)
        + '" onclick="ccDel(this.getAttribute(\'data-v\'))">حذف</button>'):'')+'</div>';
  $('mask').style.display='flex';
}
function ccDel(id){
  if(!window.confirm('حذف هذا الجرد من السجل؟\n\nهل أنت متأكد؟')) return;
  closeM(); busy(true);
  srv('cashChkDel',[id], function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(o.list) ST.cashChk=JSON.stringify(o.list);
      render(); toast('حُذف ✓');
    }, function(e){ busy(false); fail(e); });
}

function revOpen(){
  REV.rows=null; REV.err=''; REV.done=0; REV.f={u:'',k:'',a:'',fl:0}; REV.chk='';
  go('rev'); revLoad();
}
function revLoad(){
  REV.load=1; render();
  srv('logList',['', '', 1500, REV.at||''], function(j){
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      var D={}; (o.revd||[]).forEach(function(x){ D[str(x)]=1; });
      REV.rows=(o.rows||[]).filter(revKeep).filter(function(r){ return !(r.lid && D[str(r.lid)]); });
      REV.load=2; REV.n=REV.rows.length; render();
    }, function(e){
      REV.load=2; REV.rows=[];
      var m=(e&&e.message)?e.message:String(e);
      REV.err=(m.indexOf('NOPERM')===0)?m.slice(7):m; render();
    });
}
/* قيمة العملية بالدولار — للتنبيه على المبالغ الكبيرة */
function revAmt(key,x){
  if(!x) return null;
  if(key==='syp'){ var rt=Number(x.rate)||0; return rt?r2((Number(x.amount)||0)/rt):null; }
  if(key==='sal') return r2((Number(x.dozens)||0)*(Number(x.price)||0));
  if(key==='mpay'&&str(x.cur)==='ل.س'){ var r=Number(x.rate)||0; return r?r2((Number(x.amount)||0)/r):null; }
  if(x.amount!=null&&x.amount!=='') return r2(Number(x.amount)||0);
  if(x.total!=null&&x.total!=='') return r2(Number(x.total)||0);
  return null;
}
function revDays(a,b){
  var x=new Date(str(a).slice(0,10)), y=new Date(str(b).slice(0,10));
  if(isNaN(x)||isNaN(y)) return 0;
  return Math.round((y-x)/864e5);
}
/* ملاحظات التدقيق على كل تغيير */
function revFlags(r){
  var known=!!(FORMS[r.key]&&FORMS[r.key].list);
  var f=[], x=null;
  try{ x=(known&&r.recId&&r.act!=='delete')?findRec(r.key,r.recId):null; }catch(e){ x=null; }
  if(r.act==='delete') f.push(['حذف','red']);
  var v=revAmt(r.key,x);
  if(v!=null && Math.abs(v)>=REVBIG) f.push(['مبلغ كبير '+usd(v),'amb']);
  var d=x?str(x.date):'';
  if(d){
    var g=revDays(d, r.at);
    if(r.act==='update' && g>7) f.push(['تعديل عملية قديمة ('+dmy(d)+')','amb']);
    if(r.act==='add' && g>3) f.push(['سُجّلت متأخرة '+g+' يوم','amb']);
    if(g<-1) f.push(['تاريخها بالمستقبل','red']);
  }
  if(known && r.recId && r.act!=='delete' && !x) f.push(['لم تعد موجودة','red']);
  return { f:f, x:x, v:v };
}
function revSet(k,v){ REV.f[k]=(k==='fl')?(REV.f.fl?0:1):str(v); render(); }
/* ═══ عرض التغيير: ما كان وما صار ═══ */
var FLAB={ date:'التاريخ', amount:'المبلغ', desc:'البيان', cat:'التصنيف', note:'ملاحظات',
  customer:'العميل', rate:'سعر الدولار', method:'طريقة الدفع', kind:'النوع', dozens:'الدزينات',
  deliv:'المسلَّم', price:'سعر البيع', cost:'الكلفة', item:'البيان', disc:'الخصم',
  party:'الجهة', title:'البيان', total:'الإجمالي', name:'الاسم', from:'المصدر', to:'إلى',
  partner:'الشريك', saleId:'رقم البيعة', oblId:'رقم الالتزام', matId:'المادة', dir:'الحركة',
  qty:'الكمية', shop:'الورشة', merchant:'المورّد', phone:'الهاتف', address:'العنوان',
  prePaid:'مدفوع سابقاً', monthly:'القسط الشهري', months:'عدد الأشهر', start:'تاريخ البداية',
  due:'الموعد', dueDay:'موعد الدفع', dueDate:'تاريخ الاستحقاق', cur:'العملة', len:'الطول',
  color:'اللون', weight:'الوزن', unit:'الوحدة', open:'الرصيد الافتتاحي', src:'مصدر المال',
  addedAt:'وقت الإضافة', id:'المعرّف', folder:'المجلّد', prio:'الأولوية', done:'منفَّذ',
  invId:'رقم الفاتورة', pct:'النسبة', ref:'مرجع', wt:'وزن الدزينة', dlv:'دفعات التسليم' };
function fLab(key,k){
  var F=FORMS[key];
  if(F&&F.f) for(var i=0;i<F.f.length;i++) if(F.f[i].k===k) return F.f[i].l;
  return FLAB[k]||k;
}
function fVal(v){
  if(v===null||v===undefined||v==='') return '—';
  var t=str(v);
  if(/^\[\{"d":/.test(t)) return dlvLog({dlv:t}).map(function(x){ return dmy(x.d)+': '+qty(x.q); }).join('، ');
  if(/^\d{4}-\d{2}-\d{2}$/.test(t)) return dmy(t);
  return t;
}
function revDiff(i){
  var r=SWROWS[i]; if(!r||!r.lid){ toast('لا تتوفّر تفاصيل لهذا التغيير'); return; }
  busy(true);
  srv('revSnap',[r.lid], function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      revDiffShow(r,o);
    }, function(e){ busy(false); fail(e); });
}
function revDiffShow(r,o){
  var B=o.before||null, A=o.after||null, key=str(o.key)||r.key;
  var ttl = (r.act==='delete') ? 'سجلّ محذوف'
          : (r.act==='update') ? 'تعديل على سجلّ' : 'سجلّ مُضاف';
  var keys={}, k;
  if(B) for(k in B) if(k!=='addedAt') keys[k]=1;
  if(A) for(k in A) if(k!=='addedAt') keys[k]=1;
  var ks=[]; for(k in keys) ks.push(k);
  var rows=[], chg=0;
  ks.forEach(function(k){
    var bv=B?B[k]:undefined, av=A?A[k]:undefined;
    var same=(str(bv)===str(av));
    if(r.act==='update'&&same) return;
    if(!same) chg++;
    var cell=function(x,c){ return '<td style="padding:5px 8px;color:'+c+'">'+esc(fVal(x))+'</td>'; };
    rows.push('<tr style="border-top:1px solid var(--line)">'
      + '<td style="padding:5px 8px;color:var(--mut);white-space:nowrap">'+esc(fLab(key,k))+'</td>'
      + (r.act==='add' ? cell(av,'var(--ink)')
         : r.act==='delete' ? cell(bv,'var(--ink)')
         : (cell(bv,'var(--red)')+cell(av,'var(--grn)'))) + '</tr>');
  });
  var head = (r.act==='update')
    ? '<tr><th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">الحقل</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--red)">كان</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--grn)">صار</th></tr>'
    : '<tr><th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">الحقل</th>'
      + '<th style="text-align:right;padding:5px 8px;font-size:11.5px;color:var(--mut)">القيمة</th></tr>';
  $('modal').innerHTML='<h3>'+esc(ttl)+' · '+esc(audTab(key))+'</h3>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9;margin-bottom:8px">'
    +   esc(r.user)+' · '+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))
    +   (r.desc?(' · '+esc(r.desc)):'')+'</div>'
    + (rows.length
       ? ('<div style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:12px">'
          + '<table style="width:100%;border-collapse:collapse;font-size:12.5px">'
          + head + rows.join('') + '</table></div>'
          + (r.act==='update'?('<div class="fhint" style="padding:6px 2px">عدد الحقول المتغيّرة: '+chg+'</div>'):''))
       : '<div class="empty">'
         + (r.snap? 'لا توجد فروقات ظاهرة' : 'لا توجد نسخة محفوظة لهذا التغيير (سابق لتحديث الاسترجاع)')
         + '</div>')
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}
function revRow(i){
  var r=SWROWS[i]; if(!r) return;
  var F=revFlags(r), ok=!!F.x;
  $('modal').innerHTML='<h3>'+esc(audAct(r.act))+' '+esc(audTab(r.key))+'</h3>'
    + '<div style="font-size:13.5px;line-height:1.9;margin-bottom:6px">'+esc(r.desc||'—')+'</div>'
    + '<div style="font-size:12.5px;color:var(--mut);line-height:1.9">'
    +   esc(r.user)+' · '+esc(dmy(str(r.at).slice(0,10)))+' '+esc(str(r.at).slice(11,16))+'</div>'
    + (F.f.length?('<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">'+F.f.map(function(t){
        return '<span style="font-size:12px;padding:2px 9px;border-radius:20px;background:var(--card2);color:var(--'+t[1]+')">'+esc(t[0])+'</span>';
      }).join('')+'</div>'):'')
    + '<div class="mact">'
    + '<button class="btn g" onclick="closeM()">إغلاق</button>'
    + '<button class="btn g" onclick="closeM();revDiff('+i+')">عرض التغيير</button>'
    + (ok?('<button class="btn g" onclick="revGo(\''+esc(r.key)+'\',\''+esc(r.recId)+'\')">مكانه</button>'):'')
    + ((ok&&canEdit())?('<button class="btn" onclick="revEdit(\''+esc(r.key)+'\',\''+esc(r.recId)+'\')">تعديل</button>'):'')
    + '</div>';
  $('mask').style.display='flex';
}
function revGo(k,id){ closeM(); REV.skip=1; try{ goRec(k,id); } finally { REV.skip=0; } }
function revEdit(k,id){ closeM(); openM(k,id); }
/* يسأل قبل أن يطلع من الصفحة بلا إتمام */
function revAsk(next){
  if(REV.skip||REV.done||!REV.rows||!REV.rows.length) return false;
  if(window.confirm('هل تريد إتمام المراجعات؟')){ revComplete(next); return true; }
  REV.done=1; return false;
}
function revComplete(next){
  var mx=''; (REV.rows||[]).forEach(function(r){ if(str(r.at)>mx) mx=str(r.at); });
  if(!mx && !REV.rows){ toast('انتظر حتى يتم تحميل التغييرات'); return; }
  busy(true);
  srv('revDone',[mx], function(j){
      busy(false); var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      REV.at=str(o.at)||mx; REV.n=0; REV.done=1;
      toast('تمّت المراجعة ✓');
      go(next||'home');
    }, function(e){ busy(false); fail(e); });
}
/* فحوصات سريعة على كل البيانات */
function revChecks(){
  var C=[];
  var noCat=[];
  (ST.expenses||[]).forEach(function(x){ if(!str(x.cat).trim()) noCat.push(['exp',x]); });
  (ST.syp||[]).forEach(function(x){ if(!str(x.cat).trim()) noCat.push(['syp',x]); });
  C.push({ k:'cat', t:'مصاريف بلا تصنيف', L:noCat });
  var noCost=[];
  (ST.sales||[]).forEach(function(x){ if(numOf(x.cost)==null) noCost.push(['sal',x]); });
  C.push({ k:'cost', t:'مبيعات بلا كلفة دزينة', L:noCost });
  var seen={}, dup=[];
  [['exp',ST.expenses],['syp',ST.syp],['pay',ST.payments],['cap',ST.capital]].forEach(function(p){
    (p[1]||[]).forEach(function(x){
      var k=p[0]+'|'+str(x.date)+'|'+str(x.amount)+'|'+str(x.customer||'');
      if(seen[k]){ dup.push([p[0],seen[k]]); dup.push([p[0],x]); } else seen[k]=x;
    });
  });
  C.push({ k:'dup', t:'عمليات متشابهة (نفس التاريخ والمبلغ)', L:dup });
  var over=[];
  var names={}; (ST.sales||[]).forEach(function(x){ names[str(x.customer).trim()]=1; });
  Object.keys(names).forEach(function(n){
    if(!n) return; var st=custStats(n);
    if(st.left< -0.5) over.push(['cus',{ id:'', desc:n, amount:st.left }]);
  });
  C.push({ k:'over', t:'زبائن دافعين أكثر من مبيعاتهم', L:over });
  return C;
}
function revChk(k){ REV.chk=(REV.chk===k?'':k); render(); }
