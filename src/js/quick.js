/* ═════════════════ الإدخال السريع — «اكتب سطر» ═════════════════ */
var QK = { text:'', res:null, err:'', ai:0, why:'', asking:0 };
function qkOpt(){
  return { rate: Number(ST.rate)||13100, cats: ST.cats||[], now: new Date() };
}
function qkData(){
  return { sal:ST.sales, pay:ST.payments, pri:ST.priors, pack:ST.packing,
           cap:ST.capital, obl:ST.obligations };
}
var QK_ICON = { sal:['sal','tl'], pay:['cash','in'], exp:['wallet','out'], syp:['syp','out'],
  cap:['cap','in'], pri:['debt','am'], pack:['truck','tl'], opay:['obl','out'],
  note:['note','tl'], task:['task','tl'], prod:['machine','tl'] };
function scrQuick(){
  var h='<div class="qkbox">'
   + '<textarea id="qkT" rows="3" placeholder="اكتب الحركة بسطر… مثلاً: بيعة أبو علي ١٠ دزينة سعر ١٢"'
   + ' oninput="QK.text=this.value">'+esc(QK.text)+'</textarea>'
   + '<div class="qkrow">'
   + '<button class="btn" onclick="qkRun()">'+svg('bolt')+'افهمها</button>'
   + (QK.text?'<button class="btn g" onclick="qkClear()">مسح</button>':'')
   + '</div>'
   + (QK.res?'':('<div class="qkex">'
      + WA_HELP.map(function(x,i){ return '<button onclick="qkEx('+i+')">'+esc(x)+'</button>'; }).join('')
      + '</div>'))
   + '</div>';
  if(QK.asking) h+='<div class="qkerr" style="border-color:var(--s1)"><b>'
    + 'ما فهمتها بسرعة —  أسأل المساعد الذكي…</b>'
    + 'ثوانٍ ويصلك الرد. سيظهر الجواب في الأسفل لتراجعه قبل الحفظ.</div>';
  else if(QK.err) h+='<div class="qkerr"><b>'+esc(QK.err)+'</b>'
    + (ST.aiOn
       ? 'لم يفهمها المساعد أيضاً. حاول كتابتها بوضوح أكبر — اذكر النوع (بيعة، دفعة، مصروف…) '
         + 'ومن الطرف والمبلغ.'
       : 'حاول كتابتها مثل الأمثلة أعلاه — الكلمة الأولى تذكر النوع (بيعة، دفعة، مصروف…)، '
         + 'وبعدها الاسم والأرقام.<br><br>'
         + '<b>نصيحة:</b> فعّل المساعد الذكي من الإعدادات، وعندها يفهم أي صياغة.')
    + '</div>';
  if(QK.res){
    var r=QK.res, ic=QK_ICON[r.key]||['dots','tl'];
    h+='<div class="qkres">'
      + '<div class="qkh"><span class="pki t-'+ic[1]+'">'+svg(ic[0],1.6)+'</span>'
      + '<div><b>'+esc(r.title)+'</b><span>'
      +   (r.date?esc(dmy(r.date)):(r.rec&&r.rec.date?esc(dmy(r.rec.date)):''))+'</span></div>'
      + (QK.ai?'<span class="qkai">'+svg('ai',1.3)+'المساعد</span>':'')
      + '</div>'
      + (QK.ai&&QK.why?('<div class="qkl" style="border:0"><span>لماذا هكذا فهمها</span><b>'
          + esc(QK.why)+'</b></div>'):'');
    r.lines.forEach(function(l){
      var vv=String(l[1]);
      h+='<div class="qkl"><span>'+esc(l[0])+'</span><b>'
       + (/^[\d$.\-]/.test(vv)?('<bdi dir="ltr">'+esc(vv)+'</bdi>'):esc(vv))+'</b></div>';
    });
    r.warn.forEach(function(w){
      h+='<div class="qkw"><i>'+svg('obl',1)+'</i><div>'+esc(w)+'</div></div>';
    });
    h+='</div><div class="qkrow" style="margin-top:12px">'
      + '<button class="btn" onclick="qkSave()">'+svg('save')+'احفظها</button>'
      + '<button class="btn g" onclick="qkForm()">عدّل بالنموذج</button></div>';
  }
  return h;
}
function qkEx(i){ QK.text=WA_HELP[i]; QK.err=''; QK.res=null; QK.ai=0; renderBody(); qkRun(); }
function qkClear(){ QK.text=''; QK.res=null; QK.err=''; QK.ai=0; QK.why=''; renderBody(); }
function qkRun(){
  var el=$('qkT'); if(el) QK.text=el.value;
  var t=str(QK.text).trim();
  QK.res=null; QK.err=''; QK.ai=0; QK.why='';
  if(!t){ QK.err='اكتب شيئاً أولاً'; renderBody(); return; }
  var r;
  try { r=waParse_(t, qkData(), qkOpt()); }
  catch(e){ QK.err='حدث خطأ في القراءة'; logErr('qkRun', e); r={ok:0,err:'حدث خطأ في القراءة'}; }
  if(r.ok){ QK.res=r; renderBody(); return; }

  /* المحرّك المحلّي عجز — منسأل المساعد إذا كان مفعّل */
  QK.err=r.err;
  if(!ST.aiOn){ renderBody(); return; }
  QK.asking=1; renderBody();
  srv('aiParse',[t, JSON.stringify({
      custs: customers().slice(0,60),
      cats:  (ST.cats||[]).slice(0,40),
      shops: shopNames().slice(0,30),
      rate:  ST.rate
    })], function(j){
      QK.asking=0;
      var o={}; try{ o=JSON.parse(j)||{}; }catch(e){}
      if(!o.ok){ QK.err=o.err||QK.err; renderBody(); return; }
      /* منبني نفس شكل نتيجة المحرّك المحلّي حتى باقي الشاشة تشتغل كما هي */
      var F=FORMS[o.key];
      if(!F){ renderBody(); return; }
      var lines=[];
      F.f.forEach(function(f){
        var v=o.rec[f.k];
        if(v===null||v===undefined||v==='') return;
        lines.push([f.l, (f.t==='date')?dmy(v):String(v)]);
      });
      QK.err=''; QK.ai=1; QK.why=str(o.why);
      QK.res={ ok:1, key:o.key, title:F.title, rec:o.rec, lines:lines,
               warn:(Number(o.conf)&&Number(o.conf)<0.7)
                 ? ['المساعد غير متأكد تماماً — راجع الأرقام قبل الحفظ'] : [] };
      renderBody();
    }, function(e){
      QK.asking=0;
      var m=(e&&e.message)?e.message:String(e);
      if(m.indexOf('NOPERM:')===0) QK.err=m.slice(7);
      renderBody();
    });
}
/* نفس فحوص النموذج — ما منسمح لرقم غلط ينزل بالشيت */
function qkCheck(key,rec){
  var F=FORMS[key], i, f, v;
  for(i=0;i<F.f.length;i++){
    f=F.f[i]; v=rec[f.k];
    if(f.req&&(v===null||v===undefined||v==='')) return 'ناقص: '+f.l;
    if(f.t==='num'&&v!==null&&v!==undefined&&v!==''){
      var er=vldNum(f.k,Number(v),f.l);
      if(er) return er;
    }
  }
  return '';
}
function qkSave(){
  if(!QK.res) return;
  var key=QK.res.key, rec=JSON.parse(JSON.stringify(QK.res.rec));
  var er=qkCheck(key,rec);
  if(er){ toast(er); qkForm(); return; }
  if(key==='sal'&&rec.cost!=null&&rec.price!=null&&rec.price<rec.cost
     && !window.confirm('سعر البيع ('+usd(rec.price)+') أقل من الكلفة ('+usd(rec.cost)
        +') — أي خسارة. هل أتابع؟')) return;
  var tmp=localAdd(key,rec);
  undoPush({act:'add',key:key,id:tmp,lab:'إضافة '+undoLab(key,rec)});
  if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
  var wire=JSON.parse(JSON.stringify(rec));
  if(isTmp(wire.id)) delete wire.id;
  Q.push({key:key,act:'add',rec:wire,tmpId:tmp}); setSync(); pump();
  QK.text=''; QK.res=null; QK.err='';
  toast('أُضيف ✓ '+QK_TTL(key));
  go(QK_GO(key)||'home');
}
function QK_TTL(k){ return (FORMS[k]&&FORMS[k].title)||''; }
function QK_GO(k){
  var M={sal:'sal',pay:'cust',exp:'exp',syp:'exp',cap:'ptr',pri:'cust',
         pack:'pack',opay:'obl',note:'notes',task:'notes',prod:'prod'};
  return M[k]||'home';
}
function qkForm(){
  if(!QK.res) return;
  var key=QK.res.key, rec=JSON.parse(JSON.stringify(QK.res.rec));
  QK.text=''; QK.res=null; QK.err='';
  renderBody();
  openM(key,null,rec);
}
