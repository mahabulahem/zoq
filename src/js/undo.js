/* ═════ التراجع عن آخر الحركات ═════
   كل حركة نسجّل عكسها. الرجوع ينفّذ العكس ومنشيله من المكدّس.
   المعرّفات المؤقتة منرقّعها عندما يُستعاد المعرّف الحقيقي من الجدول. */
var UNDO=[], UNDO_MAX=10;
function undoPush(u){
  UNDO.push(u);
  while(UNDO.length>UNDO_MAX) UNDO.shift();
  paintUndo();
}
function undoPatchId(o,n){
  UNDO.forEach(function(u){
    if(String(u.id)===String(o)) u.id=n;
    if(u.rec && String(u.rec.id)===String(o)) u.rec.id=n;
  });
}
function paintUndo(){
  var b=$('ubtn'); if(!b) return;
  b.style.display = UNDO.length ? 'grid' : 'none';
  b.setAttribute('aria-label','تراجع ('+UNDO.length+')');
  var c=$('ucnt'); if(c) c.textContent=UNDO.length;
}
/* قائمة التراجع — تختار من أين ترجع، أو تثبّت الكل */
function undoMenu(){
  if(!UNDO.length){ toast('لا يوجد ما يمكن التراجع عنه'); return; }
  var L=UNDO.slice().reverse();
  $('modal').innerHTML='<h3>التراجع عن حركة</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">آخر '+UNDO.length
    +   ' حركة · اضغط على إحداها للتراجع عنها وعمّا بعدها</div>'
    + '<div style="max-height:52vh;overflow:auto;border:1px solid var(--line);'
    +   'border-radius:11px">'
    + L.map(function(u,i){
        var n=UNDO.length-1-i;      /* الفهرس الحقيقي بالمكدّس */
        return '<button class="r" type="button" onclick="undoTo('+n+')">'
          + '<div class="chip" style="color:'
          +   (u.act==='add'?'var(--grn)':(u.act==='delete'?'var(--red)':'var(--amb)'))+'">'
          +   svg(u.act==='add'?'in':(u.act==='delete'?'out':'edit'))+'</div>'
          + '<div class="m"><div class="t">'+esc(u.lab)+'</div>'
          + '<div class="s">'+(i===0?'آخر حركة':('قبلها بـ'+i))+'</div></div>'
          + '<div class="x"><div class="s">رجوع</div></div></button>';
      }).join('')
    + '</div>'
    + '<button class="btn g" style="width:100%;margin-top:12px" onclick="undoCommit()">'
    +   '✓ ثبّت الكل وصفّر العدّاد</button>'
    + '<div class="fhint">التثبيت يُلغي إمكانية التراجع عن هذه الحركات — '
    +   'استخدمه عندما تتأكد من صحة عملك.</div>'
    + '<div class="mact"><button class="btn" onclick="closeM()">إغلاق</button></div>';
  $('mask').style.display='flex';
}
/* يرجع عن الحركة رقم n وكل الذي بعدها */
function undoTo(n){
  closeM();
  var cnt=UNDO.length-n;
  if(cnt>1 && !window.confirm('سنتراجع عن '+cnt+' حركة — من الأحدث إلى هنا. هل أنت متأكد؟')) return;
  UNDOALL=(cnt>1);
  undoStep(cnt);
}
function undoStep(cnt){
  if(cnt<=0){ UNDOALL=0; return; }
  undoLast(1);
  var self=this;
  setTimeout(function(){ undoStep(cnt-1); }, 60);
}
function undoCommit(){
  closeM();
  if(!UNDO.length) return;
  var n=UNDO.length;
  if(!window.confirm('تثبيت '+n+' حركة؟ لن تستطيع التراجع عنها بعدها.')) return;
  UNDO=[]; paintUndo();
  toast('ثُبّتت '+n+' حركة ✓');
}
var UNDOALL=0;

function undoLast(quiet){
  if(!UNDO.length){ toast('لا يوجد ما يمكن التراجع عنه'); return; }
  if(!canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  var u=UNDO[UNDO.length-1];
  /* ما زال ما حُفظ بالشيت؟ إذا ما زال بالطابور منشيله من الطابور ومنكتفي —
     لا داعي نبعت إضافة وبعدها حذف */
  var pend=-1;
  if(isTmp(u.id)) for(var qi=0;qi<Q.length;qi++)
    if(Q[qi].tmpId!=null && String(Q[qi].tmpId)===String(u.id)) pend=qi;
  if(isTmp(u.id) && pend<0){ toast('انتظر حتى يتم الحفظ'); return; }
  if(!quiet && !UNDOALL && !window.confirm('تتراجع عن: '+u.lab+' ؟')) return;
  UNDO.pop();
  /*  يُحفظ الآن؟ منشيله محلياً ومنعلّم عليه — أول ما يُستعاد معرّفه
     من الجدول منبعت الحذف. المستخدم لا يستنّى. */
  if(pend===0 && SENDING && u.act==='add'){
    Q[0].undoAfter=1; localDel(u.key,u.id);
    paintUndo(); render(); toast('تراجعنا عن: '+u.lab+' ✓'); return;
  }
  if(u.act==='add'){                       /* كان إضافة → نحذفه */
    localDel(u.key,u.id);
    if(pend>=0){ Q.splice(pend,1); setSync(); }
    else enqueue(u.key,'delete',{id:(u.key==='sal'?(Number(u.id)||u.id):u.id)});
  } else if(u.act==='update'){              /* كان تعديل → نستعيد القديم */
    localUpd(u.key,u.rec);
    enqueue(u.key,'update',u.rec);
  } else {                                  /* كان حذف → نرجّعه كما كان */
    ST[FORMS[u.key].list].push(u.rec);
    enqueue(u.key,'add',u.rec);
  }
  paintUndo(); render();
  if(!UNDOALL) toast('تراجعنا عن: '+u.lab+' ✓');
}
/* وصف قصير للحركة ليعرف عن ما  يُستعاد */
function undoLab(key,rec){
  var t=(FORMS[key]&&FORMS[key].title)?FORMS[key].title:key;
  var n=str(rec&&(rec.desc||rec.customer||rec.from||rec.name||rec.title||rec.shop||rec.item));
  return t+(n?(' · '+n):'');
}
function swapId(key,o,n){
  var L=ST[FORMS[key].list];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(o)){ L[i].id=n; break; }
  if(key==='sal') ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)===String(o)) p.saleId=n; });
}
/* أرقام مؤقتة: كل شي بيبلّش بـ ~ ، والبيعات الجديدة (رقمها عادي) لحد ما يرجع رقمها من الشيت */
var PENDID={};
function isTmp(id){ var s=String(id); return s.charAt(0)==='~' || PENDID[s]===1; }
/* الحقول اللي بتربط سجل بسجل تاني — لازم تتبدّل لما يرجع الرقم الحقيقي */
var LINKF=['saleId','invId','matId','oblId','ref'];
function relinkTmp(o,n){
  o=String(o);
  function fix(r){ if(!r) return; for(var i=0;i<LINKF.length;i++){ var f=LINKF[i];
    if(r[f]!=null && String(r[f])===o) r[f]=(typeof r[f]==='number')?Number(n):n; } }
  for(var k in ST){ var L=ST[k]; if(Object.prototype.toString.call(L)==='[object Array]') L.forEach(fix); }
  Q.forEach(function(jb){ fix(jb.rec); });
}
function localAdd(key,rec){
  if(key==='sal'){ var mx=0; ST.sales.forEach(function(s){ var n=Number(s.id); if(n>mx) mx=n; }); rec.id=mx+1; PENDID[String(rec.id)]=1; }
  else rec.id='~'+Date.now().toString(36)+Math.floor(Math.random()*1e4);
  ST[FORMS[key].list].push(rec); return rec.id;
}
function localUpd(key,rec){
  var L=ST[FORMS[key].list];
  /* دمج: الحقول اللي مو بالنموذج (متل الورشة والخصم بدفعة الامبلاج) بتضل متل ما هي */
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(rec.id)){ var o=L[i]; for(var k in rec) o[k]=rec[k]; return; }
}
function localDel(key,id){
  var L=ST[FORMS[key].list];
  for(var i=L.length-1;i>=0;i--) if(String(L[i].id)===String(id)) L.splice(i,1);
  if(key==='sal') ST.payments.forEach(function(p){
    if(p.saleId!=null&&String(p.saleId)===String(id)) p.saleId=null; });
}
