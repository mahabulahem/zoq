/* ═════════════════ الحفظ بالخلفية ═════════════════ */
var Q=[], SENDING=false;
var SYNCW=0;
function setSync(){
  var el=$('sync'); if(!el) return;
  clearTimeout(el._t);
  if(Q.length || SENDING){
    SYNCW=1; el.className='on';
    el.textContent='جارٍ الحفظ'+(Q.length>1?(' · '+Q.length):'');
  } else if(SYNCW){
    /* خلص الطابور: علامة ✓ لحظة وبتختفي */
    SYNCW=0; el.className='ok'; el.textContent='✓ تم الحفظ';
    sumSoon();
    el._t=setTimeout(function(){ if(el.className==='ok'){ el.className=''; el.textContent=''; } },1700);
  } else { el.className=''; el.textContent=''; }
}
/* بعد ما يخلص الحفظ: «الملخص» و«سجل الزباين» والأعمدة المحسوبة بالشيت تتحدّث بالخلفية.
   ننتظر ٤ ثواني بعد آخر حفظ حتى ما ننده عليها مع كل حركة إذا انحفظ كذا شي ورا بعض. */
var _SUMT=null;
function sumSoon(){
  try{ if(typeof isGhost==='function' && isGhost()) return; }catch(e){}
  clearTimeout(_SUMT);
  _SUMT=setTimeout(function(){
    if(Q.length||SENDING){ sumSoon(); return; }
  },4000);
}
function enqueue(k,a,r){ if(isGhost()) GHOSTN++; Q.push({key:k,act:a,rec:r}); setSync(); pump(); }
function pump(){
  if(SENDING||!Q.length) return;
  SENDING=true; var job=Q[0];
  srv('mutate',[job.key, job.act, job.rec, job.op=job.op||(Date.now().toString(36)+Math.random().toString(36).slice(2,10))], function(j){
      var res={}; try{ res=JSON.parse(j)||{}; }catch(e){}
      if(job.act==='add'&&job.tmpId!=null){
        delete PENDID[String(job.tmpId)];
        if(res.id!=null && String(res.id)!==String(job.tmpId)){
          swapId(job.key,job.tmpId,res.id);
          undoPatchId(job.tmpId,res.id);
          relinkTmp(job.tmpId,res.id);       /* كل سجل مربوط فيه (دفعات، حركات، أقساط…) */
          patchIds(job.tmpId,res.id);
        }
      }
      job.tries=0;
      if(res.cat&&ST.cats.indexOf(res.cat)<0) ST.cats.push(res.cat);
      var undoIt = job.undoAfter ? ((res.id!=null)?res.id:job.tmpId) : null;
      Q.shift(); SENDING=false; setSync();
      if(undoIt!=null){
        localDel(job.key,undoIt);
        Q.push({key:job.key,act:'delete',
                rec:{id:(job.key==='sal'?(Number(undoIt)||undoIt):undoIt)}});
        setSync();
      }
      /* ما منعيد رسم الشاشة أبدًا بعد الحفظ — انرسمت خلاص وقت الإضافة،
         فما يصبح ولا وقفة ولا رجّة قدّام المستخدم */
      if(Q.length) pump();
    }, function(e){
      SENDING=false;
      var m=(e&&e.message)?String(e.message):String(e||'');
      logErr('حفظ '+job.key+'/'+job.act, e||{message:'فشل الإرسال'});
      if(m==='BADPIN'){ Q.length=0; PENDID={}; setSync(); fail(e); return; }
      /* انقطاع نت أو ضغط على السيرفر: الطابور بيضل متل ما هو ومنعيد المحاولة */
      var net = !m || /network|timed?\s*out|timeout|NetworkError|Failed to fetch|50[0-9]|Exceeded|too many|Lock|try again/i.test(m);
      job.tries=(job.tries||0)+1;
      if(net){
        var el=$('sync'); el.className='err';
        if(job.tries<6){
          el.textContent='لا يوجد اتصال — ستُعاد المحاولة ('+Q.length+')';
          setTimeout(pump, Math.min(30000, 2000*Math.pow(2,job.tries-1)));
        } else {
          el.textContent='ما حُفظ '+Q.length+' — اضغط لإعادة المحاولة';
          el.onclick=function(){ el.onclick=null; job.tries=0; setSync(); pump(); };
        }
        return;
      }
      /* السيرفر رفض هالعملية بالذات: منشيلها هي بس، والباقي بيكمّل */
      Q.shift();
      if(job.tmpId!=null) delete PENDID[String(job.tmpId)];
      fail(e); setSync();
      if(Q.length) pump(); else hardReload();
    });
}
/* إعادة رسم مؤجّلة: إذا المستخدم  يكتب بحقل أو في نافذة مفتوحة،
   منأجّل الرسم حتى لا ينتهي — هكذا ما تسكّر القوائم ولا يضيع الذي كتبه */
var PENDR=false;
function busyUI(){
  if($('mask').style.display==='flex') return true;
  var a=document.activeElement;
  if(!a) return false;
  var t=(a.tagName||'').toLowerCase();
  return (t==='input'||t==='textarea'||t==='select');
}
function softRender(){
  if(busyUI()){ PENDR=true; return; }
  PENDR=false; render();
}
document.addEventListener('focusout',function(){
  setTimeout(function(){ if(PENDR && !busyUI()) softRender(); },120);
});
/* يبدّل المعرّف المؤقت بالحقيقي جوّا الأزرار الموجودة بالشاشة،
   بدل لا نعيد رسم الصفحة كلها */
/* السطر الجديد بيلمع لحظة بلون خفيف — تأكيد بصري إنو أُضيف */
function flashRow(id){
  setTimeout(function(){
    var s=String(id), q=["#main [onclick*=\"'"+s+"'\"]", "#main [onclick*=\","+s+")\"]", "#main [data-open$=\":"+s+"\"]"];
    for(var i=0;i<q.length;i++){
      var el=null; try{ el=document.querySelector(q[i]); }catch(e){}
      if(el){ var row=el.closest('.swx')||el.closest('.r')||el; row.classList.remove('flashnew'); void row.offsetWidth; row.classList.add('flashnew'); return; }
    }
  },80);
}
function patchIds(oldId,newId){
  var o=String(oldId), n=String(newId); if(o===n) return;
  /* بس الرقم كامل بين فواصل أو أقواس — مشان 12 ما تتبدّل جوّا 120 */
  var re=new RegExp('([\'"(,\\s])'+o.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')+'(?=[\'"),\\s])','g');
  var els=document.querySelectorAll('#main [onclick]');
  for(var i=0;i<els.length;i++){
    var a=els[i].getAttribute('onclick');
    if(a && a.indexOf(o)>-1){ var b=a.replace(re,'$1'+n); if(b!==a) els[i].setAttribute('onclick', b); }
  }
}
function hardReload(){
  busy(true);
  srv('getState',[], function(j){ busy(false); ST=JSON.parse(j);
      if(!Q.length) PENDID={};
      $('sync').className=''; setSync(); render(); }, function(e){ busy(false); fail(e); });
}
