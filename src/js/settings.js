/* ═════════════════ الإعدادات ═════════════════
   مجموعات فيها صفوف، وكل صف يفتح قسمه وحده. قسم جديد = سطر جديد هنا فقط.
   صف له draw يصير صفحة باسم مفتاحه، وصف بلا draw يفتح صفحة موجودة.
   own: يخص حساب المستخدم نفسه، فيبقى متاحاً ولو كانت الإعدادات محجوبة عنه. */
var CFGRP=[['me','الدخول والأمان'],['ui','المظهر'],['acc','حسابات المعمل'],['data','البيانات'],['link','الربط والمساعد']];
function cfgFld(l,inp){ return '<div class="fld"><label>'+l+'</label>'+inp+'</div>'; }
function cfgTxt(id,v,ph){ return '<input id="'+id+'" type="text" value="'+esc(str(v))+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>'; }
function cfgSave(fn,n){ return '<button class="btn" onclick="'+fn+'()">'+(n||'حفظ')+'</button>'; }
function cfgMore(fn,n){ return '<button class="btn g" onclick="'+fn+'()">'+n+'</button>'; }
var CFGS=[
  { k:'s-pass', g:'me', n:'بصمة الوجه أو الإصبع', ic:'faceid', own:1, w:'بصمة وجه إصبع دخول face id touch', draw:pkCard },
  { k:'s-lock', g:'me', n:'طلب الدخول', ic:'lock', own:1, w:'قفل فتح بصمة', sub:function(){ return ZQ.lockOn()?'عند كل فتح':'مرة واحدة'; }, draw:lockCard },
  { k:'s-pw', g:'me', n:'كلمة المرور', ic:'pin', own:1, w:'رمز سر دخول', sub:function(){ return ST.email; }, draw:function(){
    return cfgFld('كلمة المرور الحالية','<input id="cfgPw0" type="password" dir="ltr" autocomplete="current-password">')
      + cfgFld('كلمة المرور الجديدة','<input id="cfgPw1" type="password" dir="ltr" autocomplete="new-password">')
      + cfgFld('أعد كتابتها','<input id="cfgPw2" type="password" dir="ltr" autocomplete="new-password">')+cfgSave('savePw','تغيير كلمة المرور'); } },
  { k:'usr', g:'me', n:'الحسابات والصلاحيات', ic:'cust', off:function(){ return !canEdit(); }, sub:function(){ return (ST.users||[]).length||''; } },
  { k:'look', g:'ui', n:'الألوان والتصميم', ic:'drop', sub:function(){ var t=THEMES.filter(function(x){ return x.id===THEME; })[0]; return t?t.n:''; } },
  { k:'ezcfg', g:'ui', n:'الوضع السهل', ic:'bolt', sub:function(){ return ezOn()?'يعمل':'متوقف'; } },
  { k:'s-rate', g:'acc', n:'سعر الدولار', ic:'syp', w:'ليرة صرف', sub:function(){ return qty(ST.rate); }, draw:function(){
    return cfgFld('سعر الدولار (ل.س)','<input id="cfgRate" type="text" inputmode="decimal" autocomplete="off" value="'+esc(ST.rate)+'" oninput="prev(this)"><div class="prev"></div>')+cfgSave('saveCfg'); } },
  { k:'s-shr', g:'acc', n:'نسب الشركاء', ic:'scale', w:'حصص أرباح شريك', draw:function(){
    return cfgFld('النسب السابقة',cfgTxt('cfgShrOld',ST.shrOld,'الشريك الأول:50 · الشريك الثاني:50'))
      + cfgFld('النسب الحالية',cfgTxt('cfgShrNew',ST.shrNew,'الأول:33.34 · الثاني:33.33 · الثالث:33.33'))
      + cfgFld('بداية النسب الجديدة','<input id="cfgShrFrom" type="date" value="'+esc(shrFrom())+'">')+cfgSave('saveCfg'); } },
  { k:'s-cap', g:'acc', n:'تحمّل كلفة التأسيس', ic:'cap', w:'توسعة شركاء مكنات', draw:function(){
    return cfgFld('نسب تحمّل التأسيس الأول',cfgTxt('cfgCapF',ST.capFirst,'الشريك الأول:50 · الشريك الثاني:50'))
      + cfgFld('نسب تحمّل التوسعة',cfgTxt('cfgCapE',ST.capExp,'الأول:33.34 · الثاني:33.33 · الثالث:33.33'))
      + cfgFld('بداية التوسعة','<input id="cfgExpFrom" type="date" value="'+esc(expFrom())+'">')+cfgSave('saveCfg'); } },
  { k:'s-cats', g:'acc', n:'التصنيفات المسجّلة', ic:'box', w:'تصنيف مصاريف', sub:function(){ return ST.cats.length||''; }, draw:function(){
    return '<div class="cfgcat">'+(ST.cats.length?ST.cats.map(function(c){ return '<span>'+esc(c)+'</span>'; }).join(''):'لا يوجد تصنيفات')+'</div>'; } },
  { k:'cfgWeek', g:'acc', n:'المصاريف الأسبوعية', ic:'cal' },
  { k:'cfgYarn', g:'acc', n:'أسعار الخيوط', ic:'thread' },
  { k:'cfgWt', g:'acc', n:'أوزان الدزينة', ic:'sock' },
  { k:'bk', g:'data', n:'النسخ الاحتياطية', ic:'cloud', off:function(){ return ST.cfgLite; } },
  { k:'a:exportc', g:'data', n:'تصدير CSV', ic:'csv', off:noTools },
  { k:'s-sync', g:'data', n:'ربط الدفتر القديم', ic:'sheet', own:1, off:function(){ return !(ST.me&&ST.me.owner); }, w:'مزامنة نقل تلقائي غوغل شيت', draw:syncCard },
  { k:'s-imp', g:'data', n:'نقل البيانات من الدفتر القديم', ic:'sheet', w:'استيراد إكسل xlsx', off:function(){ return str(ST.me&&ST.me.owner)!=='1'; }, draw:function(){
    return cfgFld('ملف xlsx','<input id="impFile" type="file" accept=".xlsx" onchange="impOpen(this)">'); } },
  { k:'s-ord', g:'link', n:'برنامج الطلبيات', ic:'share', w:'ربط شيت', sub:function(){ return ST.ordSsId?'مربوط':'غير مربوط'; }, draw:function(){
    return cfgFld('معرّف شيت الطلبيات','<input id="cfgOrdSs" type="text" dir="ltr" value="'+esc(str(ST.ordSsId))+'" placeholder="Spreadsheet ID">')+cfgSave('saveOrdSs'); } },
  { k:'s-ai', g:'link', n:'المساعد الذكي', ic:'ai', w:'openai مفتاح', off:function(){ return ST.cfgLite; }, sub:function(){ return ST.aiOn?'مفعّل':'غير مفعّل'; }, draw:function(){
    return cfgFld('مفتاح OpenAI','<input id="cfgAiKey" type="text" dir="ltr" autocomplete="off" placeholder="'+(ST.aiOn?'محفوظ':'sk-…')+'">')
      + (ST.aiOn&&ST.aiModel?cfgFld('النموذج المستعمل','<bdi dir="ltr">'+esc(ST.aiModel)+'</bdi>'):'')
      + cfgSave('aiSaveKey','حفظ وتجربة')+(ST.aiOn?cfgMore('aiRepick','ابحث عن نموذج يعمل'):'')+cfgMore('netCheck','افحص الاتصال')+(ST.aiOn?cfgMore('aiDropKey','إيقاف المساعد وإزالة المفتاح'):''); } },
  { k:'s-tg', g:'link', n:'بوت تيليغرام', ic:'send', w:'صوت توكن', off:function(){ return ST.cfgLite; }, sub:function(){ return ST.tgOn?(str(ST.tgBot)||'مفعّل'):'غير مفعّل'; }, draw:function(){
    return cfgFld('توكن البوت من BotFather','<input id="cfgTgTok" type="text" dir="ltr" autocomplete="off" placeholder="'+(ST.tgOn?'محفوظ':'123456789:AA…')+'">')
      + cfgSave('tgSaveToken','حفظ وربط البوت')
      + (ST.tgOn?cfgMore('tgRelayOpen',str(ST.tgRelay)?'الوسيط السريع — مفعّل':'إعداد الوسيط السريع')+cfgMore('tgMakeCode','أنشئ رمز ربط لمحادثة')+cfgMore('tgHookRun','أعد الربط')+cfgMore('tgDropBot','إيقاف البوت وإزالة التوكن'):''); } }
];
function cfgDef(k){ return CFGS.filter(function(s){ return s.k===k; })[0]; }
function cfgCan(s){ return !(s.off&&s.off())&&(s.own||((s.k.indexOf(':')>-1||canSee(s.k))&&canSee('cfg'))); }
function cfgOpen(k){
  SYN=null;
  if(k.indexOf(':')>-1) return toolRun(k);
  /* على الكمبيوتر القائمة ظاهرة جنب القسم، فالانتقال بين الأقسام لا يطيل طريق الرجوع */
  go(k,desk()&&PAGES[VIEW]&&PAGES[VIEW].cfg&&PAGES[k].cfg);
}
/* صف واحد، تستعمله الإعدادات وصفحة «المزيد» */
function cfgRow(k,n,ic,x,fn,cls){
  var on=VIEW===k;
  return '<button class="r cfgr'+(on?' on':'')+(cls?' '+cls:'')+'" data-c="'+k+'"'+(on?' aria-current="page"':'')+' onclick="'+fn+'"><span class="chip">'+svg(ic)+'</span><span class="t">'+esc(n)+'</span>'
    + (x?'<bdi class="cfgx">'+esc(x)+'</bdi>':'')+'<i class="cfga" aria-hidden="true">›</i></button>';
}
function cfgList(){
  return CFGRP.map(function(g){
    var L=CFGS.filter(function(s){ return s.g===g[0]&&cfgCan(s); }); if(!L.length) return '';
    return '<section class="cfgg"><h2>'+g[1]+'</h2><div class="card">'+L.map(function(s){
      var x=s.sub?str(s.sub()):'';
      return cfgRow(s.k,s.n,s.ic,x,"cfgOpen('"+s.k+"')"); }).join('')+'</div></section>';
  }).join('');
}
function scrCfg(){ return backBar()+'<div class="cfgall">'+cfgList()+'</div>'; }
function scrCfgS(k){
  var s=cfgDef(k), b=sec(s.n,null,null,null,s.ic)+'<div class="card pad cfgp">'+s.draw()+'</div>';
  return backBar()+(desk()?'<div class="cfgw"><nav class="cfgall" aria-label="الإعدادات">'+cfgList()+'</nav><div>'+b+'</div></div>':b);
}
CFGS.forEach(function(s){ if(s.draw) PAGES[s.k]={ draw:function(){ return scrCfgS(s.k); }, title:s.n, nav:'more', cfg:1 }; });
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
/* يحفظ خانات القسم المفتوح فقط. نسبة فارغة تعني: ابقَ على القديمة */
function saveCfg(){
  var P={}, set={}, bad=0;
  [['cfgRate','سعر الدولار','rate'],['cfgShrOld','نسب الشركاء السابقة','shrOld',1],['cfgShrNew','نسب الشركاء الحالية','shrNew',1],['cfgShrFrom','بداية النسب الجديدة','shrFrom'],
   ['cfgCapF','نسب تحمّل التأسيس الأول','capFirst',1],['cfgCapE','نسب تحمّل التوسعة','capExp',1],['cfgExpFrom','بداية التوسعة','expFrom']].forEach(function(x){
    var el=$(x[0]); if(!el) return;
    var v=str(el.value).trim();
    if(x[2]==='rate'){ v=parseNum(v); if(v==null||v<=0) bad=1; } else if(x[3]) v=v||str(ST[x[2]]);
    P[x[1]]=v; set[x[2]]=v;
  });
  if(bad){ toast('سعر الدولار غير صالح'); return; }
  busy(true);
  srv('mutate',['cfg','settings',{ pairs:P }],function(){ busy(false); Object.assign(ST,set); render(); toast('حُفظ ✓'); },function(e){ busy(false); fail(e); });
}

/* ═══ ربط الدفتر القديم: برنامج غوغل يرسل ما تغيّر كل ليلة (zq_sync) ═══ */
var SYN=null;
function syncCard(){
  if(!SYN) ZQ.syncInfo().then(function(r){ SYN=r; if(VIEW==='s-sync') renderBody(); },function(e){ fail(e); });
  if(!SYN) return '<div class="empty">…</div>';
  if(!SYN.on) return cfgFld('رمز الربط','<input id="synh" type="text" dir="ltr" autocomplete="off" autocapitalize="none" spellcheck="false">')+cfgSave('syncOn','تفعيل');
  var r=SYN.res||{}, L=[['add','جديد'],['upd','تعديل'],['del','حذف'],['ren','بيعة تغيّر رقمها']].filter(function(x){ return r[x[0]]; }).map(function(x){ return x[1]+': '+r[x[0]]; });
  return '<div class="rows"><div class="r"><div class="m"><div class="s">آخر نقل</div><div class="t">'+(SYN.at?'<bdi dir="ltr">'+esc(SYN.at.slice(0,16))+'</bdi>':'لم يصل شيء بعد')+'</div></div></div>'
    + (SYN.at?'<div class="r"><div class="m"><div class="s">النتيجة</div><div class="t">'+(r.err?'توقف: وصلت بيانات ناقصة':(L.join(' · ')||'لا تغيير'))+'</div></div></div>':'')+'</div>'
    + '<button class="btn g" style="width:100%;margin-top:12px" onclick="syncOff()">إيقاف الربط</button>';
}
function syncPut(h,t){ busy(true); ZQ.syncSet(h).then(function(){ busy(false); SYN=null; renderBody(); toast(t); },function(e){ busy(false); fail(e); }); }
function syncOn(){ var h=$('synh').value.trim().toLowerCase(); if(!/^[0-9a-f]{64}$/.test(h)) return toast('رمز الربط غير صحيح'); syncPut(h,'فُعّل الربط ✓'); }
function syncOff(){ if(window.confirm('إيقاف نقل المدخلات من الدفتر القديم؟')) syncPut('','توقف الربط'); }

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
          if(o.month) o.month=str(o.month).slice(0,7);
          var id=str(o.id).trim(); delete o.id;
          if(!id||seen[id]){ if(id) R.warn.push(nm+': المعرّف '+id+' مكرّر'); id=k.charAt(0)+'-x'+Math.random().toString(36).slice(2,10); }
          seen[id]=1; n++; R.recs.push([k,id,o]);
        });
        R.cnt.push([nm,n]);
      }); }); },Promise.resolve());
  }).then(function(){ return X.sheet(K.TAB.cfg); }).then(function(rows){
    (rows||[]).slice(1).forEach(function(r){ var k=str(r[0]).trim(); if(k&&!K.secret(k)) R.settings[k]=str(r[1]); });
    /* لون كل مستخدم وشكله في هذه النسخة يبقيان كما اختارهما */
    if(ST.themeKey){ R.settings[ST.themeKey]=THEME; R.settings[ST.themeKey.replace('الثيم','الشكل')]=SKIN; }
    delete R.settings['الثيم'];
    /* المراجعة تكمل من أقدم تاريخ مراجعة في الدفتر القديم، لا من الصفر */
    var rv=Object.keys(R.settings).filter(function(k){ return k.indexOf('مراجعة:')===0&&R.settings[k]; }).map(function(k){ return R.settings[k]; }).sort()[0];
    if(rv&&ST.me&&!R.settings['مراجعة:'+ST.me.name]) R.settings['مراجعة:'+ST.me.name]=rv;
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
