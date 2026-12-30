/* ═════════════════ الوصولات ═════════════════ */
/* مولّد عام: ياخد «مواصفة وصل» وبيرسمها على canvas ومنها PDF.
   ينستعمل لوصل استلام الدفعات من الزبائن ولوصولات الامبلاج. */
var RCPT=null;   /* المواصفة الحالية */
function openRcpt(kind,id){
  var D=null;
  if(kind==='pay')  D=payRcpt(id);
  if(kind==='pack') D=packRcpt(id);
  if(!D){ toast('لم أجد السجل'); return; }
  RCPT=D; VIEW='rcpt'; render(); window.scrollTo(0,0);
}
/* ── وصل استلام دفعة من زبون ── */
function payRcpt(id){
  var p=findRec('pay',id); if(!p) return null;
  var cust=str(p.customer).trim();
  var sl=(p.saleId!=null)?findRec('sal',p.saleId):null;
  var info=[['التاريخ', arDate(p.date)]];
  if(p.method) info.push(['طريقة القبض', str(p.method)]);
  if(sl) info.push(['عن البيعة', 'رقم '+sl.id+' — '+saleLabel(sl)]);
  if(p.note) info.push(['ملاحظات', str(p.note)]);
  /* الوصل يثبت المبلغ المقبوض فقط — رصيد الزبون شغل داخلي
     وما له محل بورقة توصل لإيده. */
  var sums=[['المبلغ المقبوض', usdP(p.amount), 1]];
  return {
    kind:'pay', id:id,
    title:'وصل استلام مبلغ',
    no: str(id).slice(-6),
    date: p.date,
    partyLabel:'استلمنا من السّادة',
    party: cust,
    lead:'نُقرّ باستلام المبلغ المبيّن أدناه:',
    info: info,
    sums: sums,
    sign: ['توقيع المستلِم', 'توقيع الدافع'],
    fileParty: cust
  };
}
/* ── وصل تسليم/استلام امبلاج ── */
function packRcpt(id){
  var p=findRec('pack',id); if(!p) return null;
  var out=pkOut(p);
  var shop=str(p.shop).trim();
  /* ═══ وصل الورشة: كميات وتواريخ فقط ═══
     ما منحط أجور ولا أسعار ولا مواعيد — الورقة التي توصل لإيد
     الورشة تثبت البضاعة التي راحت واللي رجعت، والحساب شغل داخلي. */
  var info=[[out?'تاريخ الاستلام':'تاريخ التسليم', arDate(p.date)],
            ['الصنف', pkItem(p)],
            ['عدد الدزينات', qty(p.dozens)+' دزينة']];
  if(out && str(p.ref)){
    var o2=findRec('pack',str(p.ref));
    if(o2) info.push(['تاريخ التسليم للورشة', arDate(o2.date)]);
  }
  if(p.note) info.push(['ملاحظات', str(p.note)]);

  var sums=[[out?'الكمية المستلَمة':'الكمية المسلَّمة', qty(p.dozens)+' دزينة', 1]];
  return {
    kind:'pack', id:id,
    title: out?'وصل استلام من الورشة':'وصل تسليم للورشة',
    no: str(id).slice(-6),
    date: p.date,
    partyLabel:'ورشة الامبلاج',
    party: shop,
    lead: out ? 'نُقرّ باستلام البضاعة المبيّنة أدناه من الورشة:'
              : 'نُقرّ تسليم البضاعة المبيّنة أدناه إلى الورشة:',
    info: info,
    sums: sums,
    sign: out?['توقيع المستلِم','توقيع الورشة']:['توقيع المسلِّم','توقيع الورشة'],
    fileParty: shop
  };
}
function rcptFileName(){
  var D=RCPT; if(!D) return 'وصل';
  var pt=str(D.fileParty).replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim();
  var d=str(D.date).split('-');
  var dm=(d.length===3)?(d[2]+'-'+d[1]):'';
  var t=(D.kind==='pay')?'وصل استلام':(D.kind==='yinv')?'فاتورة خيط':'وصل امبلاج';
  return 'معمل ذوق - '+t+' - '+(pt||'—')+' - '+D.no+' - '+dm;
}
/* ── الشاشة ── */
function scrRcpt(){
  var D=RCPT;
  if(!D) return '<div class="card"><div class="empty">لا يوجد وصل</div></div>';
  var backTo = (D.kind==='pay') ? 'cust' : 'pack';
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'' +backTo+ '\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="previewRcpt()">معاينة</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printRcpt()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;justify-content:center;'
    +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareRcpt()">'
    +   svg('share',2.1)+'<span>مشاركة</span></button>'
    + '</div>';
  h+='<div id="invoice" class="inv">';
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">'+esc(D.title)+'</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(D.no)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(D.date))+'</div></div></div>';
  h+='<div class="invsec"><div class="invlbl">'+esc(D.partyLabel)+'</div>'
   + '<div class="invcust">'+esc(D.party)+'</div>'
   + '<div class="invitem">'+esc(D.lead)+'</div></div>';
  h+='<table class="invt2"><tbody>'+D.info.map(function(r){
      return '<tr><td>'+esc(r[0])+'</td><td class="n">'+esc(r[1])+'</td></tr>';
    }).join('')+'</tbody></table>';
  h+='<div class="invsum">'+D.sums.map(function(r){
      return '<div class="invrow'+(r[2]?' tot':'')+'"><span>'+esc(r[0])+'</span>'
        + '<b>'+esc(r[1])+'</b></div>';
    }).join('')+'</div>';
  h+='<div class="invsig"><div><div class="sigl"></div>'+esc(D.sign[0])+'</div>'
   + '<div><div class="sigl"></div>'+esc(D.sign[1])+'</div></div>';
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div></div>';
  h+='</div>';
  return h;
}
/* ── الرسم على canvas ── */
function rcptCanvas(cb){
  var D=RCPT; if(!D){ cb(null); return; }
  var W=1000, PAD=64;
  var cv=document.createElement('canvas');
  var ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=true;
  try{ ctx.imageSmoothingQuality='high'; }catch(e){}
  var GREEN='#0C5A55', INK='#15171c', MUT='#61697a', LINE='#dfe3e8', SOFT='#f1f5f4';
  var F='"Noto Naskh Arabic","Segoe UI",system-ui,-apple-system,sans-serif';
  function txt(t,x,y,sz,w,col,align,ltr){
    ctx.font=(w||'400')+' '+sz+'px '+F; ctx.fillStyle=col||INK;
    ctx.textAlign=align||'right'; ctx.direction=ltr?'ltr':'rtl';
    ctx.fillText(str(t),x,y);
  }
  function line(x1,y1,x2,y2,col,wd){
    ctx.strokeStyle=col||LINE; ctx.lineWidth=wd||1;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  function box(x,y,w,h,fill,stroke){
    if(fill){ ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); }
    if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.strokeRect(x+.5,y+.5,w-1,h-1); }
  }
  cv.width=W; cv.height=2200;
  ctx.textBaseline='alphabetic';
  box(0,0,W,cv.height,'#ffffff');
  var img=new Image();
  img.onload=function(){ draw(img); };
  img.onerror=function(){ draw(null); };
  img.src=LOGO;
  function draw(logo){
    var R=W-PAD, L=PAD, y=PAD;
    if(logo){ ctx.save(); ctx.beginPath();
      var lx=R-132;
      if(ctx.roundRect) ctx.roundRect(lx,y,132,132,18); else ctx.rect(lx,y,132,132);
      ctx.clip(); ctx.drawImage(logo,lx,y,132,132); ctx.restore(); }
    /* العنوان أول — منقيس عرضه ومنحجز له مكان، والباقي لاسم المعمل */
    ctx.font='800 25px '+F;
    var tw=ctx.measureText(str(D.title)).width;
    var tsz=25;
    if(tw>300){ tsz=21; ctx.font='800 21px '+F; tw=ctx.measureText(str(D.title)).width; }
    txt(D.title, L, y+40, tsz, '800', INK, 'left');
    txt('رقم '+D.no, L, y+72, 19, '400', MUT, 'left');
    txt(arDate(D.date), L, y+100, 19, '400', MUT, 'left');
    var tx=logo?(R-150):R;
    var room=tx-(L+tw+30);            /* المساحة المتاحة لاسم المعمل */
    var nsz=34;
    ctx.font='800 34px '+F;
    while(nsz>20 && ctx.measureText(FACT.name).width>room){
      nsz-=2; ctx.font='800 '+nsz+'px '+F;
    }
    txt(FACT.name, tx, y+44, nsz, '800', GREEN);
    var ssz=18; ctx.font='400 18px '+F;
    while(ssz>12 && ctx.measureText(FACT.slogan).width>room){
      ssz-=1; ctx.font='400 '+ssz+'px '+F;
    }
    txt(FACT.slogan, tx, y+78, ssz, '400', MUT);
    y+=154; line(L,y,R,y,GREEN,3.5); y+=48;
    txt(D.partyLabel, R, y, 18, '700', MUT); y+=40;
    txt(D.party, R, y, 32, '750', INK); y+=34;
    txt(D.lead, R, y, 20, '400', '#3d4453'); y+=48;
    D.info.forEach(function(r){
      box(L,y,R-L,52,null,LINE);
      txt(r[0], R-16, y+34, 20, '400');
      txt(r[1], L+16, y+34, 20, '650', INK, 'left', true);
      y+=52;
    });
    y+=32;
    D.sums.forEach(function(r){
      var hgt=r[2]?66:52;
      box(L,y,R-L,hgt, r[2]?SOFT:null, LINE);
      txt(r[0], R-16, y+(r[2]?43:34), r[2]?24:20, r[2]?'800':'400');
      txt(r[1], L+16, y+(r[2]?43:34), r[2]?26:20, r[2]?'800':'650', INK, 'left', true);
      y+=hgt;
    });
    y+=90;
    var mid=(L+R)/2;
    line(mid+40, y, R, y, '#9aa3b0', 1);
    line(L, y, mid-40, y, '#9aa3b0', 1);
    txt(D.sign[0], (mid+40+R)/2, y+32, 19, '400', MUT, 'center');
    txt(D.sign[1], (L+mid-40)/2, y+32, 19, '400', MUT, 'center');
    y+=76;
    line(L,y,R,y,LINE,1); y+=30;
    if(logo){ ctx.save(); ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(mid-30,y-6,60,60,12); else ctx.rect(mid-30,y-6,60,60);
      ctx.clip(); ctx.drawImage(logo,mid-30,y-6,60,60); ctx.restore(); y+=72; }
    txt(FACT.name+' — '+FACT.owner, mid, y+16, 21, '750', GREEN, 'center');
    txt('‎'+FACT.phone+'‎  ·  '+FACT.addr, mid, y+46, 18, '400', MUT, 'center');
    txt(FACT.mail, mid, y+74, 18, '400', MUT, 'center');
    y+=86;
    var fin=Math.min(Math.ceil(y+PAD+20), cv.height);
    var out=document.createElement('canvas');
    out.width=W; out.height=fin;
    var o=out.getContext('2d');
    o.fillStyle='#ffffff'; o.fillRect(0,0,W,fin);
    o.drawImage(cv,0,0,W,fin,0,0,W,fin);
    cb(out);
  }
}
function rcptPDF(cb){
  rcptCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(jb){
      if(!jb){ cb(null); return; }
      var fr=new FileReader();
      fr.onload=function(){
        try{ cb(buildPDF(new Uint8Array(fr.result), cv.width, cv.height)); }
        catch(e){ logErr('بناء PDF للوصل',e); cb(null); }
      };
      fr.onerror=function(){ cb(null); };
      fr.readAsArrayBuffer(jb);
    },'image/jpeg',0.92);
  });
}
function shareRcpt(){
  var D=RCPT; if(!D){ toast('لا يوجد وصل'); return; }
  busy(true);
  rcptPDF(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الوصل'); return; }
    var fn=rcptFileName()+'.pdf';
    var cap=D.title+' — '+FACT.name+'\n'+str(D.party)+' · '+arDate(D.date);
    var file=null;
    try{ file=new File([blob], fn, {type:'application/pdf'}); }catch(e){}
    if(file && navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      navigator.share({ files:[file], title:D.title, text:cap })
        .then(function(){ toast('تمت المشاركة'); })
        .catch(function(err){
          if(err && err.name==='AbortError') return;
          logErr('مشاركة وصل',err); saveBlob(blob,fn);
        });
      return;
    }
    noShareHelp(blob,fn);
  });
}
function previewRcpt(){
  busy(true);
  rcptCanvas(function(cv){
    busy(false);
    if(!cv){ toast('لم أتمكن من تجهيز الوصل'); return; }
    cv.toBlob(function(bl){
      var u=URL.createObjectURL(bl);
      $('modal').innerHTML='<h3>معاينة الوصل</h3>'
        + '<img src="'+u+'" style="width:100%;border-radius:10px;border:1px solid var(--line)">'
        + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
        + '<button class="btn" onclick="closeM();shareRcpt()">مشاركة</button></div>';
      $('mask').style.display='flex';
    },'image/png');
  });
}
function printRcpt(){
  var old=document.title;
  document.title=rcptFileName();
  try{ window.print(); setTimeout(function(){ document.title=old; },1500); }
  catch(e){ document.title=old; toast('استعمل زر المشاركة'); }
}
