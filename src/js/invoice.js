/* ═════════════════ فاتورة البيع ═════════════════ */
/* صفحة مستقلة بالفصحى، مهيّأة للطباعة أو الحفظ PDF.
   كل ما هو خارج الفاتورة ينخفي وقت الطباعة. */
/* الصورة محفوظة بمكان واحد فقط — بـCode.gs — والخادم يحطّها هنا وقت الفتح. */

var FACT = {
  name:'معمل ذوق للجوارب الفاخرة',
  owner:'', phone:'',
  addr:'',
  mail:'',
  slogan:'تصنيع جوارب بجودة فاخرة وأسعار منافسة'
};
var INV=null;
function openInv(id){ INV=id; VIEW='inv'; render(); window.scrollTo(0,0); }
function arDate(d){
  if(!d) return '—';
  var p=String(d).split('-');
  if(p.length!==3) return String(d);
  var M=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب',
         'أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
  return Number(p[2])+' '+M[Number(p[1])-1]+' '+p[0];
}
function scrInv(){
  var s=findRec('sal',INV);
  if(!s) return '<div class="card"><div class="empty">لم أجد البيعة</div></div>';
  var c=saleCalc(s);
  var pays=ST.payments.filter(function(p){
    return p.saleId!=null && String(p.saleId)===String(s.id); });
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px">'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="go(\'sal\')">‹ رجوع</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="previewInv()">معاينة</button>'
    + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px"'
    +   ' onclick="printInv()">طباعة</button>'
    + '<button class="btn" style="flex:1;display:flex;align-items:center;'
    +   'justify-content:center;gap:7px;padding:9px 12px;font-size:13.5px" onclick="shareInv()">'
    +   svg('share',2.1)+'<span>مشاركة</span></button>'
    + '</div>';
  h+='<div id="invoice" class="inv">';
  /* الترويسة */
  h+='<div class="invh">'
   + '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   + '<div><div class="invn">'+esc(FACT.name)+'</div>'
   + '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   + '<div class="invh-l"><div class="invt">فاتورة مبيع</div>'
   + '<div class="invno">رقم <bdi dir="ltr">'+esc(s.id)+'</bdi></div>'
   + '<div class="invd">'+esc(arDate(s.date))+'</div></div></div>';
  /* بيانات الزبون */
  h+='<div class="invsec"><div class="invlbl">السّادة</div>'
   + '<div class="invcust">'+esc(s.customer||'—')+'</div>'
   + (s.item?('<div class="invitem">البيان: '+esc(s.item)+'</div>'):'')+'</div>';
  /* جدول الكميات */
  var pr=(s.price==null)?null:Number(s.price);
  h+='<table class="invt2"><thead><tr>'
   + '<th>البيان</th><th>الكمية (دزينة)</th><th>سعر الدزينة</th><th>القيمة</th>'
   + '</tr></thead><tbody>'
   + '<tr><td>الكمية المتّفق على توريدها</td><td class="n">'+qty(c.doz)+'</td>'
   +   '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
   +   '<td class="n">'+(c.agr==null?'—':usd(c.agr))+'</td></tr>'
   + '<tr><td>الكمية المسلَّمة فعلياً</td><td class="n">'+qty(c.dl)+'</td>'
   +   '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
   +   '<td class="n">'+(c.dv==null?'—':usd(c.dv))+'</td></tr>'
   + (c.rem>0?('<tr><td>المتبقّي للتسليم لاحقاً</td><td class="n">'+qty(c.rem)+'</td>'
       + '<td class="n">'+(pr==null?'—':usd(pr))+'</td>'
       + '<td class="n">'+(pr==null?'—':usd(r2(c.rem*pr)))+'</td></tr>'):'')
   + '</tbody></table>';
  /* الحساب */
  var dsc=Number(s.disc)||0, dnote=str(s.discNote).trim();
  h+='<div class="invsum">'
   + (dsc?('<div class="invrow"><span>قيمة البضاعة قبل الخصم</span><b>'
       + (c.dv==null?'—':usd(r2(c.dv+dsc)))+'</b></div>'
       + '<div class="invrow"><span>الخصم</span><b>−'+usd(dsc)+'</b></div>'):'')
   + '<div class="invrow"><span>قيمة البضاعة المسلَّمة'+(dsc?' بعد الخصم':'')+'</span><b>'
   +   (c.dv==null?'—':usd(c.dv))+'</b></div>'
   + '<div class="invrow"><span>المبالغ المقبوضة</span><b>'+usd(c.got)+'</b></div>'
   + '<div class="invrow tot"><span>الرصيد المستحقّ</span><b>'
   +   (c.lft==null?'—':usd(c.lft))+'</b></div></div>';
  if(dnote) h+='<div class="invnote"><b>تفاصيل الخصم:</b> '+esc(dnote)+'</div>';
  /* التسليم */
  if(dlvLog(s).length){
    h+='<div class="invsec"><div class="invlbl">بيان التسليم</div>'
     + '<table class="invt2"><thead><tr><th>التاريخ</th><th>البيان</th><th>الكمية (دزينة)</th></tr></thead><tbody>'
     + dlvRows(s).map(function(x){
         return '<tr><td>'+esc(arDate(x.d))+'</td><td>'+esc(x.t)+'</td><td class="n">'+qty(x.q)+'</td></tr>'; }).join('')
     + '</tbody></table></div>';
  }
  /* الدفعات */
  if(pays.length){
    h+='<div class="invsec"><div class="invlbl">بيان الدفعات المقبوضة</div>'
     + '<table class="invt2"><thead><tr><th>التاريخ</th><th>طريقة القبض</th>'
     + '<th>المبلغ</th></tr></thead><tbody>'
     + pays.map(function(p){
         return '<tr><td>'+esc(arDate(p.date))+'</td><td>'+esc(p.method||'—')+'</td>'
           + '<td class="n">'+usd(p.amount)+'</td></tr>'; }).join('')
     + '</tbody></table></div>';
  }
  if(c.rem>0){
    h+='<div class="invnote">تُسلَّم الكمية المتبقّية البالغة '+qty(c.rem)
     + ' دزينة وفق ما يُتَّفق عليه بين الطرفين.</div>';
  }
  /* التوقيعان */
  h+='<div class="invsig"><div><div class="sigl"></div>توقيع البائع</div>'
   + '<div><div class="sigl"></div>توقيع المستلِم</div></div>';
  /* الذيل */
  h+='<div class="invf">'
   + '<img class="invflogo" src="'+LOGO+'" alt="">'
   + '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div>'
   + '<div><bdi dir="ltr">'+esc(FACT.mail)+'</bdi></div>'
   + '</div>';
  h+='</div>';
  return h;
}
/* ═══ رسم الفاتورة كصورة ومشاركتها ═══
   منرسمها على canvas بدل لا نصوّر الصفحة — هكذا ما منحتاج أي مكتبة
   خارجية، والنتيجة صورة نظيفة تنشارك كما هي على واتساب. */
function invCanvas(cb){
  var s=findRec('sal',INV);
  if(!s){ cb(null); return; }
  var c=saleCalc(s);
  var pays=ST.payments.filter(function(p){
    return p.saleId!=null && String(p.saleId)===String(s.id); });
  var W=1000, PAD=64;
  var cv=document.createElement('canvas');
  var ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=true;
  try{ ctx.imageSmoothingQuality='high'; }catch(e){}
  var GREEN='#0C5A55', INK='#15171c', MUT='#61697a', LINE='#dfe3e8', SOFT='#f1f5f4';
  var F='"Noto Naskh Arabic","Segoe UI",system-ui,-apple-system,sans-serif';
  function fnt(sz,w){ ctx.font=(w||'400')+' '+sz+'px '+F; }
  function txt(t,x,y,sz,w,col,align,ltr){
    fnt(sz,w); ctx.fillStyle=col||INK;
    ctx.textAlign=align||'right';
    ctx.direction=ltr?'ltr':'rtl';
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
  var rows=[['الكمية المتّفق على توريدها',c.doz,c.agr],
            ['الكمية المسلَّمة فعلياً',c.dl,c.dv]];
  if(c.rem>0) rows.push(['المتبقّي للتسليم لاحقاً',c.rem,
                         (s.price==null?null:r2(c.rem*s.price))]);
  /* منرسم على لوحة طويلة ومنقصّها بالآخر على الارتفاع الفعلي —
     أضمن من حساب الطول مسبقًا، لا ينقطع ولا يبقى فراغ */
  var dlvs=dlvLog(s).length?dlvRows(s):[];
  cv.width=W; cv.height=2600+48*(dlvs.length+pays.length);
  ctx.textBaseline='alphabetic';
  box(0,0,W,cv.height,'#ffffff');
  var img=new Image();
  img.onload=function(){ draw(img); };
  img.onerror=function(){ draw(null); };
  img.src=LOGO;
  function draw(logo){
    var R=W-PAD, L=PAD, y=PAD;
    /* ── الترويسة ── */
    if(logo){ ctx.save(); ctx.beginPath();
      var lx=R-132, ly=y;
      if(ctx.roundRect){ ctx.roundRect(lx,ly,132,132,18); } else { ctx.rect(lx,ly,132,132); }
      ctx.clip(); ctx.drawImage(logo,lx,ly,132,132); ctx.restore(); }
    txt('فاتورة مبيع', L, y+40, 28, '800', INK, 'left');
    ctx.font='800 28px '+F;
    var tw2=ctx.measureText('فاتورة مبيع').width;
    var tx = logo ? (R-150) : R;
    var room2=tx-(L+tw2+30), nsz2=34;
    ctx.font='800 34px '+F;
    while(nsz2>20 && ctx.measureText(FACT.name).width>room2){
      nsz2-=2; ctx.font='800 '+nsz2+'px '+F;
    }
    txt(FACT.name, tx, y+44, nsz2, '800', GREEN);
    var ssz2=18; ctx.font='400 18px '+F;
    while(ssz2>12 && ctx.measureText(FACT.slogan).width>room2){
      ssz2-=1; ctx.font='400 '+ssz2+'px '+F;
    }
    txt(FACT.slogan, tx, y+78, ssz2, '400', MUT);
    txt('رقم '+s.id, L, y+72, 19, '400', MUT, 'left');
    txt(arDate(s.date), L, y+100, 19, '400', MUT, 'left');
    y+=154;
    line(L,y,R,y,GREEN,3.5);
    y+=48;
    /* ── الزبون ── */
    txt('السّادة', R, y, 18, '700', MUT);
    y+=40;
    txt(str(s.customer)||'—', R, y, 32, '750', INK);
    y+=34;
    if(s.item){ txt('البيان: '+str(s.item), R, y, 20, '400', '#3d4453'); y+=28; }
    y+=24;
    /* ── الجدول ── */
    var cw=[ (R-L)*0.40, (R-L)*0.20, (R-L)*0.18, (R-L)*0.22 ];
    var cx=[R, R-cw[0], R-cw[0]-cw[1], R-cw[0]-cw[1]-cw[2]];
    var hh=50;
    box(L,y,R-L,hh,SOFT,LINE);
    txt('البيان',       cx[0]-14, y+33, 19, '700');
    txt('الكمية (دزينة)',cx[1]-14, y+33, 19, '700');
    txt('سعر الدزينة',   cx[2]-14, y+33, 19, '700');
    txt('القيمة',        cx[3]-14, y+33, 19, '700');
    y+=hh;
    rows.forEach(function(rw){
      box(L,y,R-L,54,null,LINE);
      txt(rw[0], cx[0]-14, y+35, 20, '400');
      txt(qty(rw[1]), cx[1]-14, y+35, 20, '400', INK, 'right', true);
      txt(s.price==null?'—':usdP(s.price), cx[2]-14, y+35, 20, '400', INK, 'right', true);
      txt(rw[2]==null?'—':usdP(rw[2]), cx[3]-14, y+35, 20, '600', INK, 'right', true);
      y+=54;
    });
    y+=34;
    /* ── الحساب ── */
    var dsc=Number(s.disc)||0, dnote=str(s.discNote).trim();
    var sums=(dsc?[['قيمة البضاعة قبل الخصم', (c.dv==null?null:r2(c.dv+dsc)), false],
                   ['الخصم', '−'+usdP(dsc), false]]:[])
      .concat([[dsc?'قيمة البضاعة المسلَّمة بعد الخصم':'قيمة البضاعة المسلَّمة', c.dv, false],
              ['المبالغ المقبوضة', c.got, false],
              ['الرصيد المستحقّ', c.lft, true]]);
    sums.forEach(function(sm){
      var hgt=sm[2]?62:52;
      box(L,y,R-L,hgt, sm[2]?SOFT:null, LINE);
      txt(sm[0], R-16, y+(sm[2]?41:35), sm[2]?23:20, sm[2]?'800':'400');
      txt(sm[1]==null?'—':(typeof sm[1]==='string'?sm[1]:usdP(sm[1])), L+16, y+(sm[2]?41:35),
          sm[2]?24:20, sm[2]?'800':'600', INK, 'left', true);
      y+=hgt;
    });
    if(dnote){
      /* تفاصيل الخصم — سطر أو أكتر حسب الطول */
      y+=30;
      txt('تفاصيل الخصم', R, y, 18, '700', MUT);
      y+=32;
      ctx.font='400 20px '+F;
      var wds=dnote.split(/\s+/), cur='', lines=[];
      wds.forEach(function(wd){
        var t2=cur?(cur+' '+wd):wd;
        if(ctx.measureText(t2).width>(R-L-10) && cur){ lines.push(cur); cur=wd; } else cur=t2;
      });
      if(cur) lines.push(cur);
      lines.forEach(function(ln){ txt(ln, R, y, 20, '400', INK); y+=30; });
    }
    y+=36;
    /* ── التسليم ── */
    if(dlvs.length){
      txt('بيان التسليم', R, y, 18, '700', MUT);
      y+=26;
      box(L,y,R-L,46,SOFT,LINE);
      txt('التاريخ', R-14, y+31, 18, '700');
      txt('البيان', R-(R-L)*0.40-14, y+31, 18, '700');
      txt('الكمية (دزينة)', L+(R-L)*0.24-14, y+31, 18, '700');
      y+=46;
      dlvs.forEach(function(x){
        box(L,y,R-L,48,null,LINE);
        txt(arDate(x.d), R-14, y+32, 19, '400');
        txt(x.t, R-(R-L)*0.40-14, y+32, 19, '400');
        txt(qty(x.q), L+16, y+32, 19, '600', INK, 'left', true);
        y+=48;
      });
      y+=40;
    }
    /* ── الدفعات ── */
    if(pays.length){
      txt('بيان الدفعات المقبوضة', R, y, 18, '700', MUT);
      y+=26;
      box(L,y,R-L,46,SOFT,LINE);
      txt('التاريخ', R-14, y+31, 18, '700');
      txt('طريقة القبض', R-(R-L)*0.40-14, y+31, 18, '700');
      txt('المبلغ', L+(R-L)*0.24-14, y+31, 18, '700');
      y+=46;
      pays.forEach(function(p){
        box(L,y,R-L,48,null,LINE);
        txt(arDate(p.date), R-14, y+32, 19, '400');
        txt(str(p.method)||'—', R-(R-L)*0.40-14, y+32, 19, '400');
        txt(usdP(p.amount), L+16, y+32, 19, '600', INK, 'left', true);
        y+=48;
      });
      y+=30;
    }
    if(c.rem>0){
      box(L,y,R-L,54,'#f8f9fa',null);
      box(R-4,y,4,54,GREEN,null);
      txt('تُسلَّم الكمية المتبقّية البالغة '+qty(c.rem)+' دزينة وفق ما يُتَّفق عليه بين الطرفين.',
          R-18, y+34, 19, '400', '#3d4453');
      y+=76;
    }
    /* ── التواقيع ── */
    y+=54;
    var mid=(L+R)/2;
    line(mid+40, y, R, y, '#9aa3b0', 1);
    line(L, y, mid-40, y, '#9aa3b0', 1);
    txt('توقيع البائع', (mid+40+R)/2, y+32, 19, '400', MUT, 'center');
    txt('توقيع المستلِم', (L+mid-40)/2, y+32, 19, '400', MUT, 'center');
    y+=76;
    /* ── الذيل ── */
    line(L,y,R,y,LINE,1);
    y+=30;
    if(logo){ ctx.save(); ctx.beginPath();
      if(ctx.roundRect){ ctx.roundRect(mid-30,y-6,60,60,12); } else { ctx.rect(mid-30,y-6,60,60); }
      ctx.clip(); ctx.drawImage(logo,mid-30,y-6,60,60); ctx.restore(); y+=72; }
    txt(FACT.name+' — '+FACT.owner, mid, y+16, 21, '750', GREEN, 'center');
    txt('\u200E'+FACT.phone+'\u200E  ·  '+FACT.addr, mid, y+46, 18, '400', MUT, 'center');
    txt(FACT.mail, mid, y+74, 18, '400', MUT, 'center');
    y+=86;
    /* القصّ على الارتفاع الفعلي + هامش سفلي */
    var fin=Math.min(Math.ceil(y+PAD+20), cv.height);
    var out=document.createElement('canvas');
    out.width=W; out.height=fin;
    var o=out.getContext('2d');
    o.fillStyle='#ffffff'; o.fillRect(0,0,W,fin);
    o.drawImage(cv,0,0,W,fin,0,0,W,fin);
    cb(out);
  }
}
function invPNG(cb){
  invCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(b){ cb(b); },'image/png');
  });
}
/* نسخة بلا وسوم HTML — الرسم على canvas لا يفهم <bdi> */
function usdP(x){
  if(x==null||x==='') return '—';
  var n=Number(x)||0;
  return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',
    {minimumFractionDigits:2,maximumFractionDigits:2});
}
/* ═══ بناء ملف PDF حقيقي بلا أي مكتبة خارجية ═══
   منحط صورة الفاتورة (JPEG) جوّا هيكل PDF بسيط: صفحة واحدة
   بمقاس الصورة نفسها. النتيجة ملف .pdf ينفتح بأي جهاز. */
function buildPDF(jpegBytes, iw, ih){
  var PW=595.28, PH=PW*ih/iw;                  /* عرض A4 والارتفاع بالتناسب */
  var enc=function(s){
    var a=new Uint8Array(s.length);
    for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i)&0xff;
    return a;
  };
  var parts=[], len=0, offs=[];
  function push(x){
    var b=(typeof x==='string')?enc(x):x;
    parts.push(b); len+=b.length;
  }
  function obj(n,body,stream){
    offs[n]=len;
    push(n+' 0 obj\n'+body+'\n');
    if(stream){ push('stream\n'); push(stream); push('\nendstream\n'); }
    push('endobj\n');
  }
  var f2=function(x){ return (Math.round(x*100)/100).toString(); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+f2(PW)+' '+f2(PH)+']'
      + ' /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4,'<< /Type /XObject /Subtype /Image /Width '+iw+' /Height '+ih
      + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '
      + jpegBytes.length+' >>', jpegBytes);
  var cont='q '+f2(PW)+' 0 0 '+f2(PH)+' 0 0 cm /Im0 Do Q';
  obj(5,'<< /Length '+cont.length+' >>', enc(cont));
  var xref=len;
  var x='xref\n0 6\n0000000000 65535 f \n';
  for(var i=1;i<=5;i++){
    var o=String(offs[i]); while(o.length<10) o='0'+o;
    x+=o+' 00000 n \n';
  }
  push(x);
  push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  var out=new Uint8Array(len), p=0;
  for(var k=0;k<parts.length;k++){ out.set(parts[k],p); p+=parts[k].length; }
  return new Blob([out],{type:'application/pdf'});
}
/* يرسم الفاتورة وبيرجّعها PDF */
function invPDF(cb){
  invCanvas(function(cv){
    if(!cv){ cb(null); return; }
    cv.toBlob(function(jb){
      if(!jb){ cb(null); return; }
      var fr=new FileReader();
      fr.onload=function(){
        try { cb(buildPDF(new Uint8Array(fr.result), cv.width, cv.height)); }
        catch(e){ logErr('بناء PDF',e); cb(null); }
      };
      fr.onerror=function(){ cb(null); };
      fr.readAsArrayBuffer(jb);
    },'image/jpeg',0.92);
  });
}
/* اسم الملف: معمل ذوق - الزبون - رقم الفاتورة - يوم-شهر */
function invFileName(){
  var s=findRec('sal',INV);
  var cust=str(s&&s.customer).trim().replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ');
  var d=str(s&&s.date).split('-');
  var dm=(d.length===3)?(d[2]+'-'+d[1]):'';
  return 'معمل ذوق - '+(cust||'زبون')+' - '+(s?s.id:'')+' - '+dm;
}
/* ═══ إرسال بالواتساب ═══
   واتساب لا يستقبل ملف عبر رابط — النص فقط. فمنبعت الفاتورة
   كنص مرتّب، ومنفتح محادثة الزبون مباشرة إذا رقمه مسجّل. */
function invText(){
  var s=findRec('sal',INV);
  if(!s) return '';
  var c=saleCalc(s);
  var L=[];
  L.push('*'+FACT.name+'*');
  L.push(FACT.slogan);
  L.push('━━━━━━━━━━━━━');
  L.push('*فاتورة مبيع رقم '+s.id+'*');
  L.push('التاريخ: '+arDate(s.date));
  L.push('السّادة: '+str(s.customer));
  if(s.item) L.push('البيان: '+str(s.item));
  L.push('━━━━━━━━━━━━━');
  L.push('الكمية المتّفق على توريدها: '+qty(c.doz)+' دزينة');
  L.push('الكمية المسلَّمة فعلياً: '+qty(c.dl)+' دزينة');
  if(c.rem>0) L.push('المتبقّي للتسليم: '+qty(c.rem)+' دزينة');
  if(s.price!=null) L.push('سعر الدزينة: '+usdP(s.price));
  L.push('━━━━━━━━━━━━━');
  if(Number(s.disc)){
    L.push('الخصم: −'+usdP(Number(s.disc)));
    if(str(s.discNote).trim()) L.push('تفاصيل الخصم: '+str(s.discNote).trim());
  }
  L.push('قيمة البضاعة المسلَّمة: '+(c.dv==null?'—':usdP(c.dv)));
  L.push('المبالغ المقبوضة: '+usdP(c.got));
  L.push('*الرصيد المستحقّ: '+(c.lft==null?'—':usdP(c.lft))+'*');
  L.push('━━━━━━━━━━━━━');
  L.push(FACT.name+' — '+FACT.owner);
  L.push(FACT.phone);
  L.push(FACT.addr);
  return L.join('\n');
}
function waInv(){
  var s=findRec('sal',INV);
  if(!s){ toast('لم أجد البيعة'); return; }
  var m=merchByName(str(s.customer).trim());
  var num=m?str(m.whats||m.phone).replace(/\D/g,''):'';
  var url='https://wa.me/'+num+'?text='+encodeURIComponent(invText());
  var w=window.open(url,'_blank');
  if(!w) location.href=url;
  toast(num?(' يفتح محادثة '+str(s.customer)):'اختر المستلِم من واتساب');
}
function shareInv(){
  var s=findRec('sal',INV);
  if(!s){ toast('لم أجد البيعة'); return; }
  busy(true);
  invPDF(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الفاتورة'); return; }
    var fn=invFileName()+'.pdf';
    var cap='فاتورة مبيع رقم '+s.id+' — '+FACT.name
          + '\n' + str(s.customer) + ' · ' + arDate(s.date);
    var file=null;
    try { file=new File([blob], fn, {type:'application/pdf'}); } catch(e){}
    /* المشاركة المباشرة — هنا يظهر واتساب بقائمة النظام */
    if(file && navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      navigator.share({ files:[file], title:'فاتورة مبيع رقم '+s.id, text:cap })
        .then(function(){ toast('تمت المشاركة'); })
        .catch(function(err){
          if(err && err.name==='AbortError') return;
          logErr('مشاركة PDF', err); saveBlob(blob,fn);
        });
      return;
    }
    /* الجهاز لا يدعم مشاركة الملفات — منشرح ومنعطي البدائل */
    noShareHelp(blob,fn);
  });
}
/* إذا المشاركة المباشرة ليس متاحة */
function noShareHelp(blob,fn){
  var u=URL.createObjectURL(blob);
  $('modal').innerHTML='<h3>مشاركة الفاتورة</h3>'
    + '<div class="prange" style="margin:-10px 0 14px">'
    + 'متصفّحك لا يسمح بإرسال الملف مباشرة. اختر واحدة من هاتين الطريقتين:</div>'
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden">'
    + '<a href="'+u+'" download="'+esc(fn)+'" onclick="closeM()" '
    +   'style="display:flex;align-items:center;gap:12px;padding:14px;text-decoration:none;'
    +   'color:var(--ink);font-weight:600;font-size:14.5px">'
    +   svg('pdf')+'<span>نزّل الـPDF وشاركه من الملفات</span></a>'
    + '<button onclick="closeM();waInv()">'+svg('whats')
    +   '<span>أرسل تفاصيل الفاتورة نصّاً بالواتساب</span></button>'
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('mask').style.display='flex';
}
function saveBlob(b,fn){
  try{
    var u=URL.createObjectURL(b), a=document.createElement('a');
    a.href=u; a.download=fn;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },1500);
    toast('نزّلت الصورة — شاركها من معرض الصور');
  }catch(e){ logErr('تنزيل الفاتورة',e); toast('لم أتمكن من تنزيل الصورة'); }
}
/* معاينة الصورة قبل المشاركة */
function previewInv(){
  busy(true);
  invPNG(function(blob){
    busy(false);
    if(!blob){ toast('لم أتمكن من تجهيز الصورة'); return; }
    var u=URL.createObjectURL(blob);
    $('modal').innerHTML='<h3>معاينة الفاتورة</h3>'
      + '<img src="'+u+'" style="width:100%;border-radius:10px;border:1px solid var(--line)">'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button>'
      + '<button class="btn" onclick="closeM();shareInv()">مشاركة</button></div>';
    $('mask').style.display='flex';
  });
}
function printInv(){
  var old=document.title;
  document.title=invFileName();
  var back=function(){ document.title=old; };
  try {
    window.print();
    setTimeout(back,1500);
  } catch(e){ back(); toast('استعمل زر المشاركة ← طباعة'); }
}
