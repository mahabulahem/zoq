/* ═════════════════ بروفايل المعمل ═════════════════ */
/* بطاقة تعريف عامة — رابطها يُفتح دون رمز دخول، وما فيها ولا رقم من حساباتك.
   تنشارك مع الزبائن والموردين مثل أي بطاقة رقمية. */
function profUrl(){ return str(ST.appUrl||'') ? (str(ST.appUrl)+'?p=1') : ''; }
function profGet(){
  var P=ST.prof||{};
  return { name:str(P.name)||FACT.name, owner:str(P.owner)||FACT.owner,
           slogan:str(P.slogan)||FACT.slogan, items:str(P.items)||'',
           phone:str(P.phone)||FACT.phone, whats:str(P.whats)||FACT.phone,
           mail:str(P.mail)||FACT.mail, addr:str(P.addr)||FACT.addr,
           map:str(P.map)||'' };
}
/* رمز QR — ينتولّد مرة واحدة على الخادم وبينحفظ بالإعدادات،
   وبعدها منعرضه جاهز. ما عاد في محرّك QR بالواجهة. */
function qrSvgOf(){
  var v=str(ST.qrSvg||'');
  if(!v) return '<div class="empty">يُولَّد الرمز عند أول فتح للبروفايل — '
    + 'حدّث الصفحة إن لم يظهر</div>';
  return v.replace('<svg ','<svg id="qrsvg" ');
}
function scrProf(){
  var P=profGet(), url=profUrl();
  var h=backBar();
  h+='<div class="pfcard">'
   + '<div class="pfcov"></div>'
   + '<img class="pflogo" src="'+LOGO+'" alt="">'
   + '<div class="pfname">'+esc(P.name)+'</div>'
   + '<div class="pfown">'+esc(P.owner)+'</div>'
   + '<div class="pfslo">'+esc(P.slogan)+'</div>'
   + (P.items?('<div class="pfitm">'+esc(P.items)+'</div>'):'')
   + '<div class="pfacts">'
   +   pfAct('phone','اتصال', telHref(P.phone))
   +   pfAct('whats','واتساب','https://wa.me/'+str(P.whats).replace(/\D/g,''))
   +   pfAct('mail','إيميل','mailto:'+P.mail)
   +   pfAct('pin','الموقع', P.map||('https://www.google.com/maps/search/'+encodeURIComponent(P.addr)))
   + '</div></div>';
  if(!url){
    h+='<div class="card pad" style="margin-top:14px;color:var(--red);font-size:13.5px">'
     + 'لم أجد رابط التطبيق. أنشئ نشراً جديداً (Deploy ← New version) وسيظهر الرابط.</div>';
    return h;
  }
  h+= sec('الرابط الذي تشاركه','يُفتح دون رمز دخول',null,null,'share')
   + '<div class="card pad">'
   + '<div class="pflink"><bdi dir="ltr">'+esc(url)+'</bdi></div>'
   + '<div class="pfbtns">'
   +   '<button class="btn" onclick="profShare()">'+svg('share')+'مشاركة</button>'
   +   '<button class="btn g" onclick="profCopy()">'+svg('csv')+'نسخ</button>'
   +   '<button class="btn g" onclick="profOpen()">'+svg('out')+'فتح</button>'
   + '</div>'
   + '<div class="fhint">أرسله إلى الزبون أو المورّد، أو ضع الرمز أدناه على كرتونة البضاعة.</div>'
   + '</div>';
  h+= sec('رمز الـQR',null,null,null,'sheet')
   + '<div class="card pad" style="text-align:center">'
   + qrSvgOf()
   + '<div class="fhint" style="text-align:center;margin-top:10px">'
   +   'أي كاميرا هاتف تقرؤه وتفتح البطاقة</div>'
   + '<button class="btn g" style="width:100%;margin-top:10px" onclick="profQr()">'
   +   'تحميل الرمز</button>'
   + '</div>';
  h+= sec('المعلومات',null,null,null,'cfg')
   + '<div class="card"><div class="rows">'
   + pfRow('phone','الهاتف','<bdi dir="ltr">'+esc(P.phone)+'</bdi>')
   + pfRow('whats','واتساب','<bdi dir="ltr">'+esc(P.whats)+'</bdi>')
   + pfRow('mail','الإيميل','<bdi dir="ltr">'+esc(P.mail)+'</bdi>')
   + pfRow('pin','العنوان',esc(P.addr))
   + '</div>'
   + '<div class="pad"><button class="btn" onclick="openProfEdit()">عدّل معلومات البروفايل</button>'
   + '<button class="btn g" style="width:100%;margin-top:9px" onclick="profVcard()">'
   +   'حفظ بطاقة جهة الاتصال</button></div></div>';
  return h;
}
function pfAct(ic,t,href){
  return '<a class="pfa" href="'+esc(href)+'" target="_blank" rel="noopener">'
    + '<i>'+svg(ic,1.8)+'</i><span>'+esc(t)+'</span></a>';
}
function pfRow(ic,k,v){
  return '<div class="r"><div class="chip">'+svg(ic)+'</div>'
    + '<div class="m"><div class="s">'+esc(k)+'</div><div class="t">'+v+'</div></div></div>';
}
function profOpen(){ var u=profUrl(); if(u) window.open(u,'_blank'); }
function profCopy(){
  var u=profUrl(); if(!u) return;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(u).then(function(){ toast('انسخ الرابط ✓'); },
      function(){ profCopyFb(u); });
  } else profCopyFb(u);
}
function profCopyFb(u){
  var t=document.createElement('textarea');
  t.value=u; t.style.cssText='position:fixed;opacity:0';
  document.body.appendChild(t); t.select();
  try{ document.execCommand('copy'); toast('انسخ الرابط ✓'); }
  catch(e){ toast('لم ينجح النسخ'); }
  t.parentNode.removeChild(t);
}
function profShare(){
  var u=profUrl(), P=profGet();
  if(!u) return;
  if(navigator.share){
    navigator.share({ title:P.name, text:P.name+' — '+P.slogan, url:u })['catch'](function(){});
  } else profCopy();
}
function dlBlob(name,mime,text){
  try{
    var b=new Blob([text],{type:mime}), u=URL.createObjectURL(b);
    var a=document.createElement('a');
    a.href=u; a.download=name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(u); a.parentNode.removeChild(a); },900);
    return true;
  } catch(e){ return false; }
}
function profQr(){
  var el=$('qrsvg');
  if(!el){ toast('لم أجد الرمز'); return; }
  if(dlBlob('zoq-qr.svg','image/svg+xml;charset=utf-8', el.outerHTML)) toast('حُمّل الرمز ✓');
  else toast('لم ينجح التحميل');
}
function profVcard(){
  var P=profGet();
  var vc=['BEGIN:VCARD','VERSION:3.0','N:'+P.owner+';;;;','FN:'+P.name,'ORG:'+P.name,
          'TITLE:'+P.owner,'TEL;TYPE=CELL:'+P.phone,'EMAIL;TYPE=INTERNET:'+P.mail,
          'ADR;TYPE=WORK:;;'+P.addr+';;;;','NOTE:'+P.slogan,'END:VCARD'].join('\n');
  if(dlBlob('zoq.vcf','text/vcard;charset=utf-8',vc)) toast('حُفظت البطاقة ✓');
  else toast('لم ينجح التحميل');
}
var PROF_F = [
  ['name','اسم المعمل'], ['owner','صاحب المعمل'], ['slogan','النبذة'],
  ['items','المنتجات'], ['phone','الهاتف'], ['whats','رقم واتساب'],
  ['mail','الإيميل'], ['addr','العنوان'], ['map','رابط الموقع على الخرائط']
];
function openProfEdit(){
  var P=profGet();
  $('modal').innerHTML='<h3>معلومات البروفايل</h3>'
    + PROF_F.map(function(f){
        return '<div class="fld"><label>'+esc(f[1])+'</label>'
          + '<input id="pf_'+f[0]+'" type="text"'
          + (f[0]==='map'?' dir="ltr"':'')
          + ' value="'+esc(P[f[0]]||'')+'"></div>'; }).join('')
    + '<div class="fhint">ما تغيّره هنا يظهر في البطاقة العامة فوراً.</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button>'
    + '<button class="btn" onclick="saveProf()">حفظ</button></div>';
  $('mask').style.display='flex';
}
function saveProf(){
  var pairs={}, i, k, v;
  var MAP={ name:'بروفايل: الاسم', owner:'بروفايل: صاحب المعمل', slogan:'بروفايل: النبذة',
            items:'بروفايل: المنتجات', phone:'بروفايل: الهاتف', whats:'بروفايل: واتساب',
            mail:'بروفايل: الإيميل', addr:'بروفايل: العنوان', map:'بروفايل: رابط الموقع' };
  for(i=0;i<PROF_F.length;i++){
    k=PROF_F[i][0];
    var el=$('pf_'+k);
    v=el?str(el.value).trim():'';
    pairs[MAP[k]]=v;
  }
  if(!str(pairs['بروفايل: الاسم'])){ toast('اكتب اسم المعمل'); return; }
  closeM(); busy(true);
  srv('mutate',['cfg', 'settings', {pairs:pairs}], function(){
      busy(false);
      ST.prof=ST.prof||{};
      for(i=0;i<PROF_F.length;i++) ST.prof[PROF_F[i][0]]=pairs[MAP[PROF_F[i][0]]];
      render(); toast('حُفظت ✓');
    }, function(e){ busy(false); fail(e); });
}
