/* ═════════════════ التصدير: Excel و PDF ═════════════════
   أي صفحة فيها جدول بيانات بتنصدّر من زر التصدير بالشريط العلوي.
   Excel = ملف .xlsx حقيقي منبنيه هون بلا مكتبات · PDF = صفحة طباعة مرتّبة. */
try{
  I.dl='<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>';
  I.idea='<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>';
}catch(eI){}
(function(){ try{
  var s=document.createElement('style');
  s.textContent='.stmt.xpt td{white-space:normal}.stmt.xpt td.n{white-space:nowrap}'
    + '.stmt.xpt tfoot td{font-weight:800;border-top:2px solid #cfd6d4;background:#f1f5f4}'
    + '@media print{.stmt.xpt{font-size:9.5px}.stmt.xpt td,.stmt.xpt th{padding:5px 4px}'
    + '.stmt.xpt tfoot td{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  document.head.appendChild(s);
}catch(e){} })();
var XT=null, _XCRC=null;
function xpCrc(u){
  if(!_XCRC){ _XCRC=[]; for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); _XCRC[n]=c>>>0; } }
  var c2=0xFFFFFFFF; for(var i=0;i<u.length;i++) c2=_XCRC[(c2^u[i])&0xFF]^(c2>>>8);
  return (c2^0xFFFFFFFF)>>>0;
}
function xpZip(files){
  var enc=new TextEncoder(), parts=[], cen=[], off=0;
  function u16(v){ return [v&255,(v>>>8)&255]; }
  function u32(v){ return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]; }
  files.forEach(function(f){
    var nm=enc.encode(f.n), d=f.d, cr=xpCrc(d);
    var lh=[].concat([0x50,0x4b,3,4],u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(cr),
                     u32(d.length),u32(d.length),u16(nm.length),u16(0));
    parts.push(new Uint8Array(lh), nm, d);
    var ch=[].concat([0x50,0x4b,1,2],u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(cr),
                     u32(d.length),u32(d.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off));
    cen.push(new Uint8Array(ch), nm);
    off+=lh.length+nm.length+d.length;
  });
  var cs=0; cen.forEach(function(x){ cs+=x.length; });
  var end=new Uint8Array([].concat([0x50,0x4b,5,6],u16(0),u16(0),u16(files.length),u16(files.length),
                                   u32(cs),u32(off),u16(0)));
  return new Blob(parts.concat(cen).concat([end]),
    {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xpEsc(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'');
}
function xpCol(i){ var s=''; i++; while(i>0){ var m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; }
function xpXlsxBlob(T){
  var rows=[], R=0, nc=T.cols.length;
  function row(cells,k){
    R++; var x='<row r="'+R+'">';
    cells.forEach(function(v,i){
      if(v==null||v==='') return;
      var ref=xpCol(i)+R, num=(typeof v==='number'&&isFinite(v));
      var s=(k==='title')?1:(k==='head')?2:(k==='tot')?(num?4:5):(num?3:0);
      x+= num ? ('<c r="'+ref+'" s="'+s+'"><v>'+v+'</v></c>')
              : ('<c r="'+ref+'" t="inlineStr" s="'+s+'"><is><t xml:space="preserve">'+xpEsc(v)+'</t></is></c>');
    });
    rows.push(x+'</row>');
  }
  row([T.title],'title');
  row([[T.party,T.sub,'تاريخ التصدير: '+dmy(today())].filter(function(x){ return str(x); }).join(' · ')],'sub');
  R++;
  var hr=R+1;
  row(T.cols,'head');
  T.rows.forEach(function(r){ row(r,'data'); });
  if(T.tot&&T.tot.length){ R++; T.tot.forEach(function(r){ row(r,'tot'); }); }
  var w=T.cols.map(function(c,i){
    var m=String(c).length;
    T.rows.forEach(function(r){ var v=r[i];
      var l=(typeof v==='number')?(String(Math.round(v*100)/100).length+4):String(v==null?'':v).length;
      if(l>m) m=l; });
    return Math.min(Math.max(m+2,9),60);
  });
  var X='<'+'?xml version="1.0" encoding="UTF-8" standalone="yes"?'+'>';
  var NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  var RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var sheet=X+'<worksheet '+NS+' xmlns:r="'+RN+'">'
    + '<sheetViews><sheetView workbookViewId="0" rightToLeft="1">'
    + '<pane ySplit="'+hr+'" topLeftCell="A'+(hr+1)+'" activePane="bottomLeft" state="frozen"/>'
    + '</sheetView></sheetViews>'
    + '<cols>'+w.map(function(x,i){ return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+x+'" customWidth="1"/>'; }).join('')+'</cols>'
    + '<sheetData>'+rows.join('')+'</sheetData>'
    + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
    + '</worksheet>';
  var styles=X+'<styleSheet '+NS+'>'
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>'
    + '<fonts count="3"><font><sz val="11"/><name val="Arial"/></font>'
    + '<font><b/><sz val="11"/><name val="Arial"/></font>'
    + '<font><b/><sz val="14"/><color rgb="FF0C5A55"/><name val="Arial"/></font></fonts>'
    + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    + '<fill><patternFill patternType="solid"><fgColor rgb="FFE3EFED"/><bgColor indexed="64"/></patternFill></fill></fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'
    + '<border><left/><right/><top/><bottom style="thin"><color rgb="FF8FA6A2"/></bottom><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="6">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'
    + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
    + '<xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>'
    + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
    + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';
  var sn=xpEsc(String(T.sheet||T.title||'Sheet1').replace(/[\[\]\*\?\/\\:]/g,' ').slice(0,31));
  var PK='http://schemas.openxmlformats.org/package/2006/';
  var CT='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  var F=[
    ['[Content_Types].xml', X+'<Types xmlns="'+PK+'content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="'+CT+'sheet.main+xml"/>'
      + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+CT+'worksheet+xml"/>'
      + '<Override PartName="/xl/styles.xml" ContentType="'+CT+'styles+xml"/></Types>'],
    ['_rels/.rels', X+'<Relationships xmlns="'+PK+'relationships">'
      + '<Relationship Id="rId1" Type="'+RN+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', X+'<workbook '+NS+' xmlns:r="'+RN+'"><sheets>'
      + '<sheet name="'+sn+'" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', X+'<Relationships xmlns="'+PK+'relationships">'
      + '<Relationship Id="rId1" Type="'+RN+'/worksheet" Target="worksheets/sheet1.xml"/>'
      + '<Relationship Id="rId2" Type="'+RN+'/styles" Target="styles.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml', sheet],
    ['xl/styles.xml', styles]
  ];
  var enc=new TextEncoder();
  return xpZip(F.map(function(f){ return { n:f[0], d:enc.encode(f[1]) }; }));
}
function xpName(T,ext){
  return (str(T.title)+(T.party?(' - '+str(T.party)):'')+' - '+dmy(today()))
    .replace(/[\\\/:*?"<>|#&']+/g,' ').replace(/\s+/g,' ').trim()+'.'+ext;
}
function xpDl(blob,fn){
  try{
    var u=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=u; a.download=fn;
    document.body.appendChild(a); a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },2000);
    toast('تم تنزيل الملف ✓');
  }catch(e){ logErr('تنزيل ملف',e); toast('لم أتمكن من تنزيل الملف'); }
}
function xpSave(blob,fn){
  try{
    var file=new File([blob],fn,{type:blob.type});
    if(navigator.canShare && navigator.share && navigator.canShare({files:[file]})){
      navigator.share({files:[file], title:fn}).catch(function(err){
        if(err && err.name==='AbortError') return;
        xpDl(blob,fn);
      });
      return;
    }
  }catch(e){}
  xpDl(blob,fn);
}
function xpXlsx(T){
  if(!T || !T.cols){ toast('لا يوجد جدول للتصدير'); return; }
  try{ xpSave(xpXlsxBlob(T), xpName(T,'xlsx')); }
  catch(e){ logErr('تصدير Excel',e); toast('لم أتمكن من تجهيز ملف Excel'); }
}
function xpPdf(T){ if(!T) return; XT=T; go('xtbl'); }
function xpPrint(){
  var old=document.title;
  try{ document.title=xpName(XT||{title:'جدول'},'pdf').replace(/\.pdf$/,''); window.print(); }
  catch(e){ toast('لم أتمكن من فتح الطباعة'); }
  setTimeout(function(){ document.title=old; },1500);
}
function xpFmt(v,T,i){
  if(typeof v!=='number') return esc(v==null?'':String(v));
  var f=(T.fmt&&T.fmt[i])||'m';
  if(f==='q') return qty(v);
  if(f==='i') return String(v);
  return money(v);
}
function scrXtbl(){
  var T=XT;
  if(!T) return backBar()+'<div class="card"><div class="empty">لا يوجد جدول</div></div>';
  var h='<div class="noprint" style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">'
   + '<button class="btn g" style="flex:0 0 auto;padding:9px 13px;font-size:13.5px" onclick="navBack()">‹ رجوع</button>'
   + '<button class="btn g" style="flex:0 0 auto;display:flex;align-items:center;gap:7px;padding:9px 13px;font-size:13.5px"'
   +   ' onclick="xpXlsx(XT)">'+svg('csv',2.1)+'<span>Excel</span></button>'
   + '<button class="btn" style="flex:1;min-width:130px;display:flex;align-items:center;justify-content:center;'
   +   'gap:7px;padding:9px 12px;font-size:13.5px" onclick="xpPrint()">'+svg('pdf',2.1)+'<span>طباعة / حفظ PDF</span></button>'
   + '</div>';
  h+='<div id="invoice" class="inv stm">'
   + '<div class="invh">'
   +   '<div class="invh-r"><img class="invlogo" src="'+LOGO+'" alt="">'
   +   '<div><div class="invn">'+esc(FACT.name)+'</div>'
   +   '<div class="invs">'+esc(FACT.slogan)+'</div></div></div>'
   +   '<div class="invh-l"><div class="invt">'+esc(T.title)+'</div>'
   +   '<div class="invd">'+esc(arDate(today()))+'</div></div></div>'
   + ((T.party||T.sub)?('<div class="invsec">'
       + (T.party?('<div class="invlbl">الاسم</div><div class="invcust">'+esc(T.party)+'</div>'):'')
       + (T.sub?('<div class="invitem">'+esc(T.sub)+'</div>'):'')+'</div>'):'');
  if(!T.rows.length) return h+'<div class="empty">لا يوجد بيانات</div></div>';
  h+='<div style="overflow-x:auto"><table class="stmt xpt"><thead><tr>'
   + T.cols.map(function(c){ return '<th>'+esc(c)+'</th>'; }).join('')
   + '</tr></thead><tbody>'
   + T.rows.map(function(r){
       return '<tr>'+r.map(function(v,i){
         return '<td'+(typeof v==='number'?' class="n"':'')+'>'+xpFmt(v,T,i)+'</td>'; }).join('')+'</tr>'; }).join('')
   + '</tbody>'
   + ((T.tot&&T.tot.length)?('<tfoot>'+T.tot.map(function(r){
       return '<tr>'+r.map(function(v,i){
         return '<td'+(typeof v==='number'?' class="n"':'')+'>'+xpFmt(v,T,i)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tfoot>'):'')
   + '</table></div>'
   + '<div class="invf">'
   +   '<img class="invflogo" src="'+LOGO+'" alt="">'
   +   '<div class="invf-n">'+esc(FACT.name)+' — '+esc(FACT.owner)+'</div>'
   +   '<div><bdi dir="ltr">'+esc(FACT.phone)+'</bdi> · '+esc(FACT.addr)+'</div></div>'
   + '</div>';
  return h;
}
function xpMenu(){
  var T=xpSpec();
  if(!T){ toast('لا يوجد جدول للتصدير في هذه الصفحة'); return; }
  XT=T;
  var info=[T.party,T.sub].filter(function(x){ return str(x); }).join(' · ');
  $('modal').innerHTML='<h3>تصدير '+esc(T.title)+'</h3>'
    + '<div class="prange" style="margin:-10px 0 15px">'+esc((info?(info+' · '):'')+T.rows.length+' سطر')+'</div>'
    + '<div style="display:flex;flex-direction:column;gap:10px;margin:6px 0 4px">'
    + '<button type="button" class="btn" style="display:flex;align-items:center;justify-content:center;gap:8px"'
    +   ' onclick="closeM();xpXlsx(XT)">'+svg('csv',2)+'<span>ملف Excel</span></button>'
    + '<button type="button" class="btn g" style="display:flex;align-items:center;justify-content:center;gap:8px"'
    +   ' onclick="closeM();xpPdf(XT)">'+svg('pdf',2)+'<span>PDF</span></button>'
    + '</div>'
    + '<div class="mact"><button type="button" class="btn g" onclick="closeM()">إلغاء</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
var XPV=['stm','cust1','merch1','cust','merch','sal','exp','cap','dbt','fx','obl','ast','sug'];
function xpCan(){ return XPV.indexOf(VIEW)>-1; }
function xpByDate(a,b){ return str(b.date).localeCompare(str(a.date)); }
function xpPer(){ var R=periodRange(PERIOD); return R?('الفترة: '+dmy(R.from)+' — '+dmy(R.to)):'كل الفترات'; }
function xpQ(){ return QUERY?(' · بحث: '+QUERY):''; }
function xpNum(v){ if(v==null||v==='') return ''; var n=Number(v); return isFinite(n)?r2(n):str(v); }
/* أي قائمة سجلات معرّفة بـFORMS — الأعمدة نفس حقول النموذج */
function xpForm(key,L,title,sub){
  var F=FORMS[key]; if(!F) return null;
  var fs=F.f.filter(function(f){ return f.t!=='adv' && f.t!=='lines'; });
  var hasCur=fs.some(function(f){ return f.k==='cur'; });
  var SUMK={ amount:1, disc:1, total:1, usd:1, syp:1, monthly:1 };
  var sums={};
  var rows=L.map(function(x){
    return fs.map(function(f,i){
      var v=x[f.k];
      if(v==null||v==='') return '';
      if(f.t==='date') return dmy(v);
      if(f.t==='num'||f.t==='cost'){
        var n=Number(v); if(!isFinite(n)) return str(v);
        if(SUMK[f.k] && !hasCur) sums[i]=(sums[i]||0)+n;
        return r2(n);
      }
      if(f.t==='sale') return '#'+v;
      try{
        if(f.t==='obl'){ var o=findRec('obl',v); if(o) return str(o.title); }
        if(f.t==='mat'){ var m=findRec('mat',v); if(m) return str(m.name); }
      }catch(e){}
      return str(v);
    });
  });
  var tot=null;
  if(Object.keys(sums).length){
    var t=fs.map(function(f,i){ return sums[i]!=null?r2(sums[i]):''; });
    t[0]=t[0]===''?'المجموع':t[0];
    tot=[t];
  }
  return { title:title||F.title, sub:sub||'', sheet:title||F.title,
           cols:fs.map(function(f){ return f.l.replace(/\s*\*$/,''); }), rows:rows, tot:tot };
}
function xpStm(D){
  if(!D) return null;
  var bal=0, dr=0, cr=0, rows=[];
  D.rows.forEach(function(r){
    if(r.sub){ rows.push(['', '— '+str(r.t), str(r.s||''), '', '', '']); return; }
    bal=r2(bal+(r.dr||0)-(r.cr||0)); dr=r2(dr+(r.dr||0)); cr=r2(cr+(r.cr||0));
    rows.push([r.d?dmy(r.d):'', str(r.t), str(r.s||''), r.dr?r2(r.dr):'', r.cr?r2(r.cr):'', bal]);
  });
  var q=(D.unit==='qty')?'q':'m', neg=!!(D.balLabNeg && bal<-0.005);
  return { title:D.title, party:D.party, sub:str(D.sub), sheet:'كشف حساب',
    cols:D.cols, fmt:['','','',q,q,q], rows:rows,
    tot:[[D.drLab,'','',dr,'',''],[D.crLab,'','','',cr,''],
         [neg?D.balLabNeg:D.balLab,'','','','',neg?-bal:bal]] };
}
function xpLed(){
  var R=periodRange(PERIOD);
  var L=ledger(R).filter(function(r){ return !QUERY || match(r,['name','also']); });
  var K=['pri','agrQ','dlvQ','remQ','dlvV','paid','left'], t={};
  K.forEach(function(k){ t[k]=0; });
  var rows=L.map(function(r){
    K.forEach(function(k){ t[k]+=Number(r[k])||0; });
    return [r.name].concat(K.map(function(k){ return r2(Number(r[k])||0); }));
  });
  return { title:'سجل الزبائن', sub:xpPer()+' · الأرصدة تراكمية'+xpQ(), sheet:'سجل الزبائن',
    cols:['الزبون','رصيد سابق $','المتفق عليه (دزينة)','المسلّم (دزينة)','باقي للتسليم (دزينة)',
          'قيمة المسلّم $','المقبوض $','الرصيد $'],
    fmt:['','m','q','q','q','m','m','m'], rows:rows,
    tot:[['المجموع'].concat(K.map(function(k){ return r2(t[k]); }))] };
}
function xpPay(){
  var R=periodRange(PERIOD);
  var L=(ST.payments||[]).filter(function(x){ return inRx(x,R) && match(x,['customer','method','note']); })
                         .sort(xpByDate);
  var tU=0, tS=0, tD=0;
  var rows=L.map(function(x){
    var sy=paySyp(x), sl=(!isOnAcct(x))?findRec('sal',x.saleId):null;
    tU+=Number(x.amount)||0; tD+=Number(x.disc)||0; if(sy) tS+=Number(x.samt)||0;
    return [dmy(x.date), str(x.customer), sl?('#'+sl.id):'على الحساب', r2(Number(x.amount)||0),
            sy?'ل.س':'$', sy?Number(x.samt):'', sy?Number(x.rate):'',
            Number(x.disc)?r2(Number(x.disc)):'', str(x.method), str(x.wal)||'نقدي', str(x.note)];
  });
  return { title:'سجل الدفعات', sub:xpPer()+xpQ(), sheet:'سجل الدفعات',
    cols:['التاريخ','الزبون','البيعة','المبلغ $','العملة','المبلغ بالليرة','سعر التعادل','خصم $',
          'طريقة القبض','المحفظة','ملاحظات'],
    fmt:['','','','m','','q','q','m','','',''], rows:rows,
    tot:[['المجموع','','',r2(tU),'',tS?Math.round(tS):'','',tD?r2(tD):'','','','']] };
}
function xpMpay(){
  var R=periodRange(PERIOD);
  var L=(ST.merchPays||[]).filter(function(x){ return inRx(x,R) && match(x,['merchant','method','note']); })
                          .sort(xpByDate);
  var tE=0;
  var rows=L.map(function(x){
    var sy=(str(x.cur)==='ل.س'), a=Number(x.amount)||0, rt=Number(x.rate)||Number(ST.rate)||13100;
    var eq=r2((sy?r2(a/rt):r2(a))*(mpIn(x)?-1:1)); tE+=eq;
    var iv=null; try{ iv=str(x.invId)?yinvRec(x.invId):null; }catch(e){}
    return [dmy(x.date), str(x.merchant), mpIn(x)?'قبضت منه':'دفعت له', iv?('فاتورة '+dmy(iv.date)):'على الحساب', r2(a),
            sy?'ل.س':'$', sy?rt:'', eq, str(x.method), str(x.wal)||'نقدي', str(x.note)];
  });
  return { title:'دفعات الموردين', sub:xpPer()+xpQ(), sheet:'دفعات الموردين',
    cols:['التاريخ','المورّد','الحركة','الفاتورة','المبلغ','العملة','سعر الدولار','المعادل $ (صافي)','طريقة الدفع','المحفظة','ملاحظات'],
    fmt:['','','','','m','','q','m','','',''], rows:rows,
    tot:[['المجموع','','','','','','',r2(tE),'','','']] };
}
function xpMerList(){
  var L=ST.merchants.filter(function(x){ return match(x,['name','phone','address','note']); }).slice()
          .sort(function(a,b){ return String(a.name||'').localeCompare(String(b.name||'')); });
  var tP=0, tL=0, one=oncePer();
  var rows=L.map(function(x){
    var t=mpTotals(x.name), left=r2(-partyBal(x.name));
    if(one(x.name)){ tP+=Number(t.paid)||0; tL+=left; }
    return [str(x.name), str(x.phone), str(x.address), Number(t.n)||0, r2(Number(t.paid)||0), left];
  });
  return { title:'سجل الموردين', sub:QUERY?('بحث: '+QUERY):'', sheet:'سجل الموردين',
    cols:['المورّد','الهاتف','العنوان','عدد الفواتير','المدفوع له $','الباقي له علينا $'],
    fmt:['','','','i','m','m'], rows:rows,
    tot:[['المجموع','','','',r2(tP),r2(tL)]] };
}
function xpCusList(){
  var L=customers().filter(function(n){ return !QUERY || match({n:n},['n']); }).slice()
          .sort(function(a,b){ return String(a).localeCompare(String(b)); });
  var tL=0, one=oncePer();
  var rows=L.map(function(n){
    var rc=null; try{ rc=custRec(n); }catch(e){}
    var b=r2(partyBal(n)); if(one(n)) tL+=b;
    return [str(n), rc?str(rc.phone):'', rc?str(rc.address):'', b];
  });
  return { title:'سجل الزبائن — بيانات الاتصال', sub:QUERY?('بحث: '+QUERY):'', sheet:'الزبائن',
    cols:['الزبون','الهاتف','العنوان','الباقي عليه $'], fmt:['','','','m'], rows:rows,
    tot:[['المجموع','','',r2(tL)]] };
}
function xpSales(){
  var R=periodRange(PERIOD);
  var L=ST.sales.filter(function(s){ return inRx(s,R) && match(s,['customer','item','id']); })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var K=[4,5,7,8,9,10], t={};
  var rows=L.map(function(s){
    var c=saleCalc(s), pr=numOf(s.price);
    var r=[isFinite(Number(s.id))?Number(s.id):str(s.id), dmy(s.date), str(s.customer), saleLabel(s),
           xpNum(c.doz), xpNum(c.dl), pr==null?'':r2(pr), xpNum(c.dv), xpNum(c.got), xpNum(c.lft), xpNum(c.prfU)];
    K.forEach(function(i){ if(typeof r[i]==='number') t[i]=(t[i]||0)+r[i]; });
    return r;
  });
  var tot=['المجموع','','','','','','','','','',''];
  K.forEach(function(i){ if(t[i]!=null) tot[i]=r2(t[i]); });
  return { title:'سجل المبيعات', sub:xpPer()+xpQ(), sheet:'المبيعات',
    cols:['رقم البيعة','التاريخ','الزبون','الأصناف','المتفق (دزينة)','المسلّم (دزينة)','سعر الدزينة $',
          'قيمة المسلّم $','المقبوض $','الباقي $','الربح $'],
    fmt:['i','','','','q','q','m','m','m','m','m'], rows:rows, tot:[tot] };
}
function xpSpec(){
  try{
    var R=periodRange(PERIOD), L;
    if(VIEW==='stm' && STM) return xpStm(STM);
    if(VIEW==='cust1' && CUST1) return xpStm(stmCust(CUST1,'det'));
    if(VIEW==='merch1' && MERCH!=null){
      var mr=findRec('merch',MERCH); return mr?xpStm(stmCust(str(mr.name),'det')):null; }
    if(VIEW==='cust'){
      var sg=SEG.cust||'led';
      if(sg==='led')  return xpLed();
      if(sg==='pay')  return xpPay();
      if(sg==='mpay') return xpMpay();
      if(sg==='pri')  return xpForm('pri', (ST.priors||[]).filter(function(x){ return match(x,['customer']); }),
                                    'ذمم خارجية', QUERY?('بحث: '+QUERY):'');
    }
    if(VIEW==='merch') return (SEG.merch==='cus') ? xpCusList() : xpMerList();
    if(VIEW==='sal') return xpSales();
    if(VIEW==='exp'){
      var k=(SEG.exp==='syp')?'syp':'exp';
      L=(ST[FORMS[k].list]||[]).filter(function(x){
          return inRx(x,R) && (k!=='exp' || !CATF || x.cat===CATF)
            && match(x,(k==='exp')?['desc','cat']:['desc']); }).sort(xpByDate);
      return xpForm(k, L, (k==='syp')?'المصاريف بالليرة السورية':'المصاريف بالدولار', xpPer()+xpQ());
    }
    var GEN={ cap:'cap', dbt:'dbt', fx:'fx', obl:'obl', ast:'ast', sug:'sug' };
    if(GEN[VIEW]){
      var gk=GEN[VIEW], F=FORMS[gk]; if(!F) return null;
      L=(ST[F.list]||[]).slice();
      var per=(gk==='cap');
      if(per) L=L.filter(function(x){ return inRx(x,R) && match(x,['from','method','note']); });
      if(gk==='sug') L=sugList();
      else if(F.f.some(function(f){ return f.k==='date'; })) L.sort(xpByDate);
      return xpForm(gk, L, (PAGES[VIEW]||{}).title||F.title, per?(xpPer()+xpQ()):'');
    }
  }catch(e){ logErr('تجهيز التصدير',e); }
  return null;
}
