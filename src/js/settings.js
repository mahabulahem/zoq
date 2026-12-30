/* ═════════════════ الإعدادات ═════════════════ */
function scrCfg(){
  var sw=themeCards();
  return backBar()
   + sec('لون الواجهة', THEMES.length+' خيار',null,null,'cfg')
   + '<div class="card pad"><div class="ths">'+sw+'</div></div>'
   + sec('شكل النوافذ', esc(str(ST.skin)||'أساسي'),null,null,'box')
   + '<div class="card pad">'
   + SKINS.map(function(k){
       var on=(str(ST.skin)||'أساسي')===k[0];
       return '<button type="button" class="pk'+(on?' on':'')+'" '
         + 'style="display:block;width:100%;text-align:right;margin-bottom:8px" '
         + 'onclick="pickSkin(\''+k[0]+'\')">'
         + '<span style="font-weight:750">'+esc(k[0])+'</span>'
         + '<span style="display:block;font-size:11.5px;color:var(--mut);margin-top:2px">'
         + esc(k[1])+'</span></button>'; }).join('')
   + '<div class="fhint">يغيّر شكل البطاقات والقوائم بكل البرنامج. '
   + 'جرّبها واختر ما يريح عينك.</div></div>'
   + sec('عام',null,null,null,'cfg')
   + '<div class="card pad">'
   + '<div class="fld"><label>سعر الدولار (ل.س)</label>'
   + '<input id="cfgRate" type="text" inputmode="decimal" autocomplete="off" value="'
   + esc(ST.rate)+'" oninput="prev(this)"><div class="prev"></div></div>'
   + '<div class="fhint" style="margin:-4px 0 12px">تواريخ البداية (رصيد الليرة '
   + '<b>'+esc(dmy(fxFrom()))+'</b> · خصم المستودع <b>'+esc(dmy(whFrom()))+'</b> · '
   + 'خصم الأقساط <b>'+esc(dmy(opayFrom()))+'</b>) صارت ثابتة بالبرنامج — '
   + 'لم تعد فيها خانات تُمسح تلقائياً.</div>'
   + '<div class="fld"><label>نسب الشركاء — السابقة</label>'
   + '<input id="cfgShrOld" type="text" value="'+esc(str(ST.shrOld))+'">'
   + '<div class="fhint">اكتبها هكذا: <bdi>الشريك الأول:50 · الشريك الثاني:50</bdi></div></div>'
   + '<div class="fld"><label>نسب الشركاء — الحالية</label>'
   + '<input id="cfgShrNew" type="text" value="'+esc(str(ST.shrNew))+'">'
   + '<div class="fhint">مثال: <bdi>الأول:33.34 · الثاني:33.33 · الثالث:33.33</bdi></div></div>'
   + '<div class="fld"><label>بداية النسب الجديدة</label>'
   + '<input id="cfgShrFrom" type="date" value="'+esc(shrFrom())+'">'
   + '<div class="fhint">الأرباح قبل هذا التاريخ تتوزّع بالنسب السابقة، ومن هذا التاريخ '
   + 'فصاعداً بالنسب الحالية. اتركه فارغاً إذا النسب لا تغيّرت أبداً.</div></div>'
   + '</div>'
   + sec('تحمّل كلفة التأسيس','منفصل عن الأرباح',null,null,'box')
   + '<div class="card pad">'
   + '<div class="fhint" style="margin-bottom:12px">هذه النسب تحدّد <b>من يتحمّل '
   + 'كلفة المكنات والتجهيزات</b> — ما لها علاقة تقاسم الأرباح أبداً.</div>'
   + '<div class="fld"><label>نسب تحمّل التأسيس الأول</label>'
   + '<input id="cfgCapF" type="text" value="'+esc(str(ST.capFirst))+'">'
   + '<div class="fhint">مكنات وتجهيزات المرحلة الأولى. مثال: '
   + '<bdi>الشريك الأول:50 · الشريك الثاني:50</bdi></div></div>'
   + '<div class="fld"><label>نسب تحمّل التوسعة</label>'
   + '<input id="cfgCapE" type="text" value="'+esc(str(ST.capExp))+'">'
   + '<div class="fhint">المكنات الجديدة. مثال: '
   + '<bdi>الأول:33.34 · الثاني:33.33 · الثالث:33.33</bdi></div></div>'
   + '<div class="fld"><label>بداية التوسعة</label>'
   + '<input id="cfgExpFrom" type="date" value="'+esc(expFrom())+'">'
   + '<div class="fhint">المصاريف التأسيسية من هذا التاريخ تُحتسب توسعة تلقائياً. '
   + 'وأي مصروف تريد تصحيحه يدوياً يكون من صفحة الشركاء ← <b>فرز</b>.</div></div>'
   + '<button class="btn" onclick="saveCfg()">حفظ الإعدادات</button></div>'
   + sec('ربط برنامج الطلبيات', ST.ordSsId?'مربوط':'غير مربوط',null,null,'link')
    + '<div class="card pad">'
    + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
    + 'اكتب معرّف جدول الطلبيات (الحروف بين /d/ و /edit في الرابط) لتتمكن من استيراد البيعات من برنامج الطلبيات مباشرة.</div>'
    + '<div class="fld"><label>معرّف شيت الطلبيات</label>'
    + '<input id="cfgOrdSs" type="text" value="'+esc(str(ST.ordSsId))+'" placeholder="Spreadsheet ID"></div>'
    + '<button class="btn" onclick="saveOrdSs()">حفظ المعرّف</button></div>'
    + (sec('كلمة المرور',esc(str(ST.email)),null,null,'obl')
   + '<div class="card pad">'
   + '<div class="fld"><label>كلمة المرور الحالية</label><input id="cfgPw0" type="password" dir="ltr" autocomplete="current-password"></div>'
   + '<div class="fld"><label>كلمة المرور الجديدة</label><input id="cfgPw1" type="password" dir="ltr" autocomplete="new-password"></div>'
   + '<div class="fld"><label>أعد كتابتها</label><input id="cfgPw2" type="password" dir="ltr" autocomplete="new-password"></div>'
   + '<button class="btn" onclick="savePw()">تغيير كلمة المرور</button></div>'
   + (str(ST.me&&ST.me.owner)==='1'?(sec('نقل البيانات من الدفتر القديم',null,null,null,'sheet')
   + '<div class="card pad"><div class="fld" style="margin:0"><label>ملف xlsx</label><input id="impFile" type="file" accept=".xlsx" onchange="impOpen(this)"></div></div>'):''))
   + (ST.cfgLite?'':(''
   + sec('النسخ الاحتياطية',null,null,null,'cloud')
   + '<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
   +   'تُحفظ نسخة كاملة من دفترك كل ليلة، ويمكنك الرجوع إلى أي يوم منها.'
   + '</div>'
   + '<button class="btn g" style="width:100%" onclick="go(\'bk\')">افتح النسخ الاحتياطية</button></div>'
   + sec('المساعد الذكي', ST.aiOn?'مفعّل':'ليس مفعّل',null,null,'ai')
   + '<div class="card pad">'
   + '<div class="fld"><label>مفتاح OpenAI</label>'
   + '<input id="cfgAiKey" type="text" dir="ltr" autocomplete="off" placeholder="'
   +   (ST.aiOn?'محفوظ — الصق مفتاح جديد إذا تريد تبديله':'sk-…')+'"></div>'
   + '<button class="btn" onclick="aiSaveKey()">حفظ وتجربة</button>'
   + (ST.aiOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="aiRepick()">'
       + 'حاول الاتصال وابحث عن نموذج يعمل</button>'):'')
   + '<button class="btn g" style="width:100%;margin-top:9px" onclick="netCheck()">'
   +   'افحص إذن الوصول إلى الإنترنت</button>'
   + (ST.aiOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="aiDropKey()">'
       + 'إيقاف المساعد وإزالة المفتاح</button>'):'')
   + (ST.aiOn&&ST.aiModel
       ?('<div class="fhint">الموديل المستعمل: <bdi dir="ltr">'+esc(ST.aiModel)+'</bdi></div>')
       :'')
   + '<div class="fhint">المفتاح من <bdi dir="ltr">platform.openai.com/api-keys</bdi>'
   +   ' — يُحفظ في الخادم ولا يظهر على جهازك.</div></div>'
   + sec('بوت تيليغرام — التسجيل بالصوت', ST.tgOn?(str(ST.tgBot)||'مفعّل'):'ليس مفعّل',null,null,'note')
   + '<div class="card pad">'
   + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:12px">'
   +   'أرسل رسالة صوتية إلى البوت، فيحوّلها إلى بند مقترح يظهر في صفحة «مدخلات تيليغرام» للمراجعة.'
   + '</div>'
   + '<div class="fld"><label>توكن البوت من BotFather</label>'
   + '<input id="cfgTgTok" type="text" dir="ltr" autocomplete="off" placeholder="'
   +   (ST.tgOn?'محفوظ — الصق توكن جديد إذا تريد تبديله':'123456789:AA…')+'"></div>'
   + '<button class="btn" onclick="tgSaveToken()">حفظ وربط البوت</button>'
   + (ST.tgOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="tgRelayOpen()">'
       + (str(ST.tgRelay)?'الوسيط السريع — مفعّل ✓':'إعداد الوسيط السريع')+'</button>'):'')
   + (ST.tgOn?('<button class="btn g" style="width:100%;margin-top:9px" onclick="tgMakeCode()">'
       + 'أنشئ رمز ربط لمحادثة</button>'
       + '<button class="btn g" style="width:100%;margin-top:9px" onclick="tgHookRun()">'
       + 'أعد الربط</button>'
       + '<button class="btn g" style="width:100%;margin-top:9px" onclick="tgDropBot()">'
       + 'إيقاف البوت وإزالة التوكن</button>'):'')
   + '<div class="fhint">يُحفظ التوكن في الخادم ولا يظهر على جهازك. '
   +   'بعد الربط افتح البوت بتيليغرام وأرسل رمز دخولك مرة واحدة.</div></div>'))
   + sec('التصنيفات المسجّلة', ST.cats.length+' تصنيف',null,null,'box')
   + '<div class="card pad" style="color:var(--mut);font-size:13px;line-height:1.9">'
   + (ST.cats.length?ST.cats.map(esc).join(' · '):'لا يوجد تصنيفات')+'</div>';
}
function scrLook(){
  var sw=themeCards();
  return backBar()
   + sec('لون الواجهة', THEMES.length+' خيار',null,null,'cfg')
   + '<div class="card pad"><div class="ths">'+sw+'</div></div>'
   + sec('شكل النوافذ', esc(str(ST.skin)||'أساسي'),null,null,'box')
   + '<div class="card pad">'
   + SKINS.map(function(k){
       var on=(str(ST.skin)||'أساسي')===k[0];
       return '<button type="button" class="pk'+(on?' on':'')+'" '
         + 'style="display:block;width:100%;text-align:right;margin-bottom:8px" '
         + 'onclick="pickSkin(\''+k[0]+'\')">'
         + '<span style="font-weight:750">'+esc(k[0])+'</span>'
         + '<span style="display:block;font-size:11.5px;color:var(--mut);margin-top:2px">'
         + esc(k[1])+'</span></button>'; }).join('')
   + '</div>';
}
function themeCards(){
  return THEMES.map(function(t){
    var b=t.base==='auto'?document.documentElement.getAttribute('data-base'):t.base, pv=t.duo?DUO[b]:BASE[b];
    return '<button class="th'+(t.id===THEME?' on':'')+'" onclick="pickTheme(\''+t.id+'\')">'
      + '<span class="thb" style="background:'+pv.bg+'">'
      + '<span class="thh" style="background:'+(t.duo?pv.nav:t.nav)+'"></span>'
      + '<span class="thc" style="background:'+pv.card+';border-color:'+pv.line+'"></span></span>'
      + '<span class="thn">'+esc(t.n)+'</span></button>';
  }).join('');
}
function pickTheme(id){
  applyTheme(id);
  renderBody();
  srv('mutate',['cfg', 'setting', {key:(str(ST&&ST.themeKey)||'الثيم'),value:id}], function(){ if(ST) ST.theme=id; }, function(){ toast('اللون طُبّق ولم يُحفظ'); });
}
function saveCfg(){
  var rate=parseNum($('cfgRate').value);
  if(rate==null||rate<=0){ toast('سعر الدولار غير صالح'); return; }
  var so=str(($('cfgShrOld')||{}).value).trim() || str(ST.shrOld);
  var sn=str(($('cfgShrNew')||{}).value).trim() || str(ST.shrNew);
  var sf=str(($('cfgShrFrom')||{}).value).trim();
  var cf=str(($('cfgCapF')||{}).value).trim() || str(ST.capFirst);
  var ce=str(($('cfgCapE')||{}).value).trim() || str(ST.capExp);
  var ef=str(($('cfgExpFrom')||{}).value).trim();
  busy(true);
  srv('mutate',['cfg', 'settings', { pairs:{
      'سعر الدولار':rate,
      'نسب الشركاء السابقة':so, 'نسب الشركاء الحالية':sn,
      'بداية النسب الجديدة':sf,
      'نسب تحمّل التأسيس الأول':cf, 'نسب تحمّل التوسعة':ce,
      'بداية التوسعة':ef } }], function(){
      busy(false); ST.rate=rate;
      ST.shrOld=so; ST.shrNew=sn; ST.shrFrom=sf;
      ST.capFirst=cf; ST.capExp=ce; ST.expFrom=ef;
      render(); toast('حُفظ'); }, function(e){ busy(false); fail(e); });
}

/* تغيير الرمز — الخانة لا تظهر إلا والقفل مفعّل */
/* ═══ نقل البيانات من ملف الدفتر القديم (xlsx) — للمدير فقط ═══
   الملف يُقرأ داخل المتصفح ويُرسل إلى الخادم مباشرة. تبويب المستخدمين والمفاتيح لا تُنقل. */
var IMPF=null;
function impUnzip(buf){
  var v=new DataView(buf), n=buf.byteLength, e=n-22; while(e>=0&&v.getUint32(e,true)!==0x06054b50) e--;
  if(e<0) throw new Error('الملف ليس بصيغة xlsx');
  var c=v.getUint16(e+10,true), p=v.getUint32(e+16,true), F={}, D=new TextDecoder();
  for(var i=0;i<c;i++){
    var nl=v.getUint16(p+28,true); F[D.decode(new Uint8Array(buf,p+46,nl))]={ m:v.getUint16(p+10,true), z:v.getUint32(p+20,true), o:v.getUint32(p+42,true) };
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  return function(name){
    var f=F[name]; if(!f) return Promise.resolve('');
    var s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true), b=new Blob([new Uint8Array(buf,s,f.z)]);
    return new Response(f.m?b.stream().pipeThrough(new DecompressionStream('deflate-raw')):b).text();
  };
}
function impXlsx(buf){
  var get=impUnzip(buf), P=function(t){ return new DOMParser().parseFromString(t,'application/xml'); };
  var all=function(x,t){ return Array.prototype.slice.call(x.getElementsByTagNameNS('*',t)); };
  return Promise.all(['xl/workbook.xml','xl/_rels/workbook.xml.rels','xl/sharedStrings.xml','xl/styles.xml'].map(get)).then(function(a){
    var rel={}; all(P(a[1]),'Relationship').forEach(function(r){ rel[r.getAttribute('Id')]=r.getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/'); });
    var str=a[2]?all(P(a[2]),'si').map(function(s){ return all(s,'t').map(function(t){ return t.textContent; }).join(''); }):[];
    var st=P(a[3]), fm={}; all(st,'numFmt').forEach(function(f){ fm[f.getAttribute('numFmtId')]=f.getAttribute('formatCode'); });
    var xfs=st.getElementsByTagNameNS('*','cellXfs')[0], isD=all(xfs,'xf').map(function(x){ var i=x.getAttribute('numFmtId'), n=+i;
      return (n>=14&&n<=22)||(n>=45&&n<=47)||/[dyhs]/i.test(String(fm[i]||'').replace(/"[^"]*"|\\.|\[[^\]]*\]/g,'').replace(/General/ig,'')); });
    function day(x){ var d=new Date(Math.round((x-25569)*864e5)), s=d.toISOString(); return (x%1)?(s.slice(0,10)+' '+s.slice(11,19)):s.slice(0,10); }
    var names=all(P(a[0]),'sheet').map(function(s){ return { n:s.getAttribute('name').trim(), f:rel[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')] }; });
    return { names:names.map(function(x){ return x.n; }), sheet:function(n){
      var s=names.filter(function(x){ return x.n===n; })[0]; if(!s) return Promise.resolve(null);
      return get(s.f).then(function(t){ return all(P(t),'row').map(function(r){
        var o=[]; all(r,'c').forEach(function(c){
          var ref=c.getAttribute('r').replace(/\d/g,''), k=0, i; for(i=0;i<ref.length;i++) k=k*26+ref.charCodeAt(i)-64;
          var ty=c.getAttribute('t'), ve=c.getElementsByTagNameNS('*','v')[0], v=ve?ve.textContent:'';
          if(ty==='s') v=str[+v]; else if(ty==='inlineStr') v=all(c,'t').map(function(t){ return t.textContent; }).join('');
          else if(ty==='b') v=(v==='1'); else if(ty==='e') v=''; else if(ty!=='str'&&v!==''){ v=Number(v); if(isD[+c.getAttribute('s')||0]) v=day(v); }
          o[k-1]=v;
        }); return o; }); });
    } };
  });
}
function impOpen(inp){
  var f=inp.files&&inp.files[0]; if(!f) return;
  busy(true);
  var K=ZQ_CORE, X, R={ recs:[], settings:{}, log:[], warn:[], cnt:[], sum:{} };
  f.arrayBuffer().then(impXlsx).then(function(x){ X=x;
    return K.KEYS.reduce(function(p,k){ return p.then(function(){
      var nm=[K.TAB[k]].concat(k==='pri'?['ذمم معلقة','ديون قديمة']:[]).filter(function(n){ return X.names.indexOf(n)>-1; })[0];
      if(!nm){ R.warn.push('لا يوجد تبويب «'+K.TAB[k]+'»'); return; }
      return X.sheet(nm).then(function(rows){
        var C=K.COLS[k], seen={}, n=0;
        rows.slice(1).forEach(function(r){
          var o={}, any=0; C.forEach(function(c,i){ if(c.charAt(0)==='=') return; var v=r[i]; if(typeof v==='string') v=v.trim(); if(v===''||v==null) return;
            if(K.NUM.indexOf(c)>-1){ if(isNaN(Number(v))){ R.warn.push(nm+': قيمة غير رقمية «'+v+'»'); return; } v=Number(v); } o[c]=v; any=1; });
          if(!any) return;
          var id=str(o.id).trim(); delete o.id;
          if(!id||seen[id]){ if(id) R.warn.push(nm+': المعرّف '+id+' مكرّر'); id=k.charAt(0)+'-x'+Math.random().toString(36).slice(2,10); }
          seen[id]=1; n++; R.recs.push([k,id,o]);
        });
        R.cnt.push([nm,n]);
      }); }); },Promise.resolve());
  }).then(function(){ return X.sheet(K.TAB.cfg); }).then(function(rows){
    (rows||[]).slice(1).forEach(function(r){ var k=str(r[0]).trim(); if(k&&!K.secret(k)) R.settings[k]=str(r[1]); });
    R.settings['الشركاء']=str(R.settings['الشركاء'])||str(R.settings['نسب الشركاء الحالية']).split(/[·،,\n]+/).map(function(x){ return x.split(':')[0].trim(); }).filter(String).join(',')||PTRN.join(',');
    return X.sheet(K.TAB.log);
  }).then(function(rows){
    (rows||[]).slice(1).forEach(function(r){ var at=str(r[0]).trim(), m=at.match(/^(\d{2})[.\/-](\d{2})[.\/-](\d{4})(.*)$/); if(m) at=m[3]+'-'+m[2]+'-'+m[1]+m[4]; if(!at) return;
      var s=null; try{ s=r[8]?JSON.parse(r[8]):null; }catch(e){} if(r[4]==='usr') s=null;
      R.log.push([at,str(r[1]),str(r[2]),str(r[3]),str(r[4]),str(r[5]),str(r[6]),str(r[7]),s]); });
    return X.sheet(K.TAB.sum);
  }).then(function(rows){
    (rows||[]).forEach(function(r){ if(str(r[0]).trim()&&typeof r[1]==='number') R.sum[str(r[0]).trim()]=r[1]; });
    R.cmp=K.summary(R.recs,R.settings).map(function(x){ return [x[0],R.sum[x[0]],x[1]]; }).filter(function(x){ return x[0]&&typeof x[2]==='number'; });
    IMPF=R; busy(false); impShow();
  }).catch(function(e){ busy(false); fail(e); });
}
function impShow(){
  var R=IMPF, bad=R.cmp.filter(function(x){ return x[1]===undefined||Math.abs(x[1]-x[2])>0.011; }).length;
  $('modal').innerHTML='<h3>نقل البيانات</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'+R.recs.length+' سجلاً في '+R.cnt.length+' تبويباً · '+R.log.length+' سطراً في سجل التغييرات</div>'
    + '<div class="card" style="max-height:46vh;overflow:auto"><table style="width:100%;font-size:12.5px;border-collapse:collapse"><tr><th style="text-align:right;padding:8px">البند</th><th>الدفتر القديم</th><th>الجديد</th><th></th></tr>'
    + R.cmp.map(function(x){ var ok=x[1]!==undefined&&Math.abs(x[1]-x[2])<=0.011;
        return '<tr style="border-top:1px solid var(--line)"><td style="padding:8px">'+esc(x[0])+'</td><td dir="ltr" style="text-align:center">'+(x[1]===undefined?'—':esc(x[1].toLocaleString('en-US')))+'</td><td dir="ltr" style="text-align:center">'+esc(x[2].toLocaleString('en-US'))+'</td><td style="color:var(--'+(ok?'grn':'red')+')">'+(ok?'✓':'✗')+'</td></tr>'; }).join('')+'</table></div>'
    + '<div style="font-size:13px;line-height:1.9;margin:12px 0;font-weight:700;color:var(--'+(bad?'red':'grn')+')">'+(bad?(bad+' بنود غير مطابقة'):'كل البنود مطابقة ✓')+'</div>'
    + (R.warn.length?('<div style="font-size:12px;line-height:1.9;color:var(--mut);max-height:16vh;overflow:auto">'+R.warn.slice(0,60).map(esc).join('<br>')+'</div>'):'')
    + '<div class="mact"><button class="btn g" onclick="IMPF=null;closeM()">إلغاء</button><button class="btn" onclick="impSave()">استبدل البيانات الحالية</button></div>';
  $('mask').style.display='flex';
}
function impSave(){
  var R=IMPF; if(!R||!window.confirm('ستُستبدل كل البيانات الموجودة في هذه النسخة.\nتُحفظ نسخة احتياطية قبلها.')) return;
  closeM(); busy(true);
  ZQ.importAll({ recs:R.recs, settings:R.settings, log:R.log }).then(function(r){ IMPF=null; toast('نُقل '+r.n+' سجلاً ✓'); hardReload(); },function(e){ busy(false); fail(e); });
}
