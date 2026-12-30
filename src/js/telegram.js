function tgLinkMe(){
  busy(true);
  srv('tgCode',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(!(o&&o.code)){ window.alert('تعذّر إنشاء رمز الربط'); return; }
      if(o.link){
        try{ window.open(o.link,'_blank'); }catch(e2){}
        $('modal').innerHTML='<h3>ربط بالتيليغرام</h3>'
         + '<div style="font-size:13.5px;line-height:1.95;margin-bottom:14px">'
         +   'فتحنا لك محادثة البوت. اضغط <b>Start</b> وسيرتبط حسابك تلقائياً.'
         + '</div>'
         + '<div style="font-size:13px;line-height:1.9;color:var(--mut);margin-bottom:10px">'
         +   'إذا لم تُفتح المحادثة، افتح <b><bdi dir="ltr">'+esc(str(o.bot))+'</bdi></b> '
         +   'بتيليغرام وأرسل هذا الرمز:'
         + '</div>'
         + '<div style="font-size:30px;font-weight:800;text-align:center;letter-spacing:7px;'
         +   'direction:ltr;margin:6px 0 14px">'+esc(o.code)+'</div>'
         + '<div class="fhint">الرمز صالح ربع ساعة.</div>'
         + '<div class="mact"><button class="btn" onclick="closeM()">تم</button></div>';
        $('mask').style.display='flex';
      } else {
        window.alert('رمز الربط: '+o.code);
      }
    }, function(e){ busy(false); fail(e); });
}
function tgRelayOpen(){
  busy(true);
  srv('tgRelayInfo',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o.err){ window.alert(o.err); return; }
      tgRelayShow(o);
    }, function(e){ busy(false); fail(e); });
}
function tgRelayShow(o){
  var h='<h3>الوسيط السريع</h3>'
   + '<div style="font-size:13px;line-height:1.95;color:var(--mut);margin-bottom:14px">'
   +   '<b style="color:var(--ink)">1.</b> افتح <bdi dir="ltr">dash.cloudflare.com</bdi> وسجّل حساب مجاني (بلا بطاقة).<br>'
   +   '<b style="color:var(--ink)">2.</b> من القائمة: Workers &amp; Pages ← Create ← Start with Hello World ← Deploy.<br>'
   +   '<b style="color:var(--ink)">3.</b> اضغط Edit code، امسح كل الموجود، والصق الكود تحت، ثم Deploy.<br>'
   +   '<b style="color:var(--ink)">4.</b> انسخ رابط الوركر (ينتهي بـ <bdi dir="ltr">.workers.dev</bdi>) والصقه بالأسفل.'
   + '</div>'
   + '<div class="fld"><label>كود الوسيط — انسخه كما هو</label>'
   + '<textarea id="tgCode" readonly style="height:180px;direction:ltr;text-align:left;'
   +   'font-family:ui-monospace,Menlo,monospace;font-size:11.5px">'+esc(str(o.code))+'</textarea></div>'
   + '<button class="btn g" style="width:100%" onclick="tgCopyCode()">نسخ الكود</button>'
   + '<div class="fld" style="margin-top:16px"><label>رابط الوركر</label>'
   + '<input id="tgRelayUrl" type="text" dir="ltr" autocomplete="off" '
   +   'placeholder="https://xxx.workers.dev" value="'+esc(str(o.relay))+'"></div>'
   + '<div class="mact"><button class="btn" onclick="tgRelaySave()">فعّل الوسيط</button>'
   + '<button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').innerHTML=h;
  $('mask').style.display='flex';
}
function tgCopyCode(){
  var t=$('tgCode'); if(!t) return;
  try{ t.select(); t.setSelectionRange(0,999999); document.execCommand('copy'); toast('انتُسخ الكود ✓'); }
  catch(e){ toast('حدّد الكود وانسخه يدوياً'); }
}
function tgRelaySave(){
  var el=$('tgRelayUrl'); var v=el?String(el.value||'').trim():'';
  if(!v){ toast('الصق رابط الوركر أولاً'); return; }
  busy(true);
  srv('tgHookRelay',[v], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o.err){ window.alert(o.err); return; }
      ST.tgRelay=v; closeM(); render();
      window.alert('✔ الوسيط مفعّل.\n\nجرّب إرسال أمر إلى البوت — يُفترض أن يردّ خلال ثوانٍ دون توقف.');
    }, function(e){ busy(false); fail(e); });
}
function tgMakeCode(){
  busy(true);
  srv('tgCode',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(!(o&&o.code)){ window.alert('تعذّر إنشاء الرمز'); return; }
      window.alert('رمز الربط: '+o.code+'\n\nافتح البوت بتيليغرام وأرسل هذا الرمز خلال ربع ساعة.\nيُستعمل مرة واحدة.');
    }, function(e){ busy(false); fail(e); });
}
function tgSaveToken(){
  var el=$('cfgTgTok');
  var v=el?String(el.value||'').trim():'';
  if(!v){ toast('الصق التوكن أولاً'); return; }
  if(v.indexOf(':')<0){ toast('التوكن غير صالح — انسخه كاملاً من BotFather'); return; }
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'توكن بوت تيليغرام',value:v}], function(){ busy(false); ST.tgOn=true; tgHookRun(); }, function(e){ busy(false); fail(e); });
}
function tgHookRun(){
  busy(true);
  srv('tgHook',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o&&o.err){ window.alert(o.err); return; }
      if(!(o&&o.ok)){ window.alert('تعذّر الربط: '+((o&&o.desc)||'سبب مجهول')); return; }
      if(o.bot) ST.tgBot=o.bot;
      ST.tgOn=true; render();
      window.alert('✔ البوت متّصل '+(o.bot||'')+'\n\nافتحه بتيليغرام وأرسل رمز دخولك مرة واحدة ليرتبط حسابك.');
    }, function(e){ busy(false); fail(e); });
}
function tgDropBot(){
  if(!window.confirm('إيقاف البوت وإزالة التوكن؟')) return;
  busy(true);
  srv('tgDropToken',[], function(){ busy(false); ST.tgOn=false; ST.tgBot=''; render(); toast('أُوقف البوت'); }, function(e){ busy(false); fail(e); });
}
function aiSaveKey(){
  var el=$('aiKey')||$('cfgAiKey');
  var k=el?String(el.value||'').trim():'';
  if(!k){ toast('الصق المفتاح أول'); return; }
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'مفتاح المساعد',value:k}], function(){
      srv('aiTest',[], function(res){
          busy(false);
          var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
          if(o && o.text){
            ST.aiOn=true; if(o.model) ST.aiModel=o.model;
            VIEW='ai'; render(); toast('تم — المساعد يعمل');
          }
          else { window.alert(aiErrMsg(o&&o.err)); }
        }, function(e){ busy(false); fail(e); });
    }, function(e){ busy(false); fail(e); });
}
/* يفحص إذا السكربت إلو إذن يصل إلى الإنترنت — وهاد أكثر سبب يوقف المساعد */
function netCheck(){
  busy(true);
  srv('netOk',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o&&o.ok) window.alert('✔ الإذن موجود — يستطيع البرنامج الوصول إلى الإنترنت.\n'
        + 'إذا كان المساعد ما يزال متوقفاً، اضغط «حاول الاتصال وابحث عن نموذج يعمل».');
      else if(o&&o.noauth) window.alert(aiErrMsg('NOAUTH'));
      else window.alert('لم أتمكن من الفحص: '+((o&&o.err)||'سبب مجهول'));
    }, function(e){ busy(false); fail(e); });
}
/* ينسى الموديل المحفوظ وبيخلّي السيرفر يدوّر على واحدة شغّالة */
function aiRepick(){
  busy(true);
  srv('aiTest',[], function(res){
      busy(false);
      var o; try{ o=JSON.parse(res); }catch(e){ o={}; }
      if(o && o.text){
        if(o.model) ST.aiModel=o.model;
        render();
        toast('تم — يعمل على '+(o.model||'المساعد'));
      } else {
        window.alert(aiErrMsg(o&&o.err));
      }
    }, function(e){ busy(false); fail(e); });
}
function aiDropKey(){
  if(!window.confirm('هل تريد إزالة المفتاح وإيقاف المساعد؟')) return;
  busy(true);
  srv('mutate',['cfg', 'setting', {key:'مفتاح المساعد',value:''}], function(){ busy(false); ST.aiOn=false; render(); toast('أُزيل المفتاح'); }, function(e){ busy(false); fail(e); });
}
