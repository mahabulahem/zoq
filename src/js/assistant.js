/* ═════════════════ المساعد الذكي ═════════════════ */
var AIMSG = [];        /* {r:'u'|'a'|'e', t:'...'} */
var AIBUSY = false;
var AICHIPS = [
  ['حلّل لي وضع المعمل الآن — السيولة والربح والمخاطر','حلّل وضعي'],
  ['ما الذي يجب أن أنتبه إليه في هذه الفترة؟ أي بيعة خاسرة، أي مادة ستنفد، أي قسط أو زبون متأخر','ما الذي يجب أن أنتبه إليه'],
  ['ساعدني بالتسعير — ما سعر البيع المناسب للدزينة حسب كلفتي؟','ساعدني بالتسعير'],
  ['احسب لي كلفة الدزينة حسب أسعار الخيط والمصاريف المسجّلة','احسب لي الكلفة'],
  ['افرز لي المصاريف حسب نوعها، وأخبرني ما المصاريف التي بلا تصنيف وما التصنيف المقترح لكل منها','افرز لي المصاريف'],
  ['رتّب لي مهامي حسب الأولوية والاستحقاق، وأخبرني ماذا يجب أن أعمل اليوم','رتّب مهامي'],
  ['جهّز لي عملية: ','جهّز لي عملية'],
  ['من الزبائن الذين عليهم ذمم، وكم المبلغ؟','ذمم الزبائن'],
  ['ما البيعة الأكثر ربحاً وما الأقل؟','أفضل وأسوأ بيعة']
];
function scrAi(){
  if(!ST.aiOn) return scrAiSetup();
  AIACT={};
  var body = AIMSG.length
    ? AIMSG.map(function(m,i){
        if(m.r!=='a') return '<div class="aim '+m.r+'">'+esc(m.t)+'</div>';
        var sp=aiSplit(m.t);
        var h='<div class="aim a">'+esc(sp.t)+'</div>';
        if(sp.a){
          AIACT[i]=sp.a;
          h+='<div class="aiact"><button type="button" onclick="aiRun('+i+')">'
           + svg('bolt',2)+'<span>'+esc(sp.a.lab)+'</span></button>'
           + '<div class="aihint">تُفتح لك النافذة معبّأة — راجعها واحفظ</div></div>';
        }
        return h;
      }).join('')
    : '<div class="aim a">أهلاً 👋 أنا مساعدك بدفتر المعمل.\n'
      + 'لديّ كل أرقامك — الوارد والمصاريف والمبيعات والمخزون والامبلاج والمهام.\n'
      + 'اسألني عن أي شيء، أو اضغط على أحد الاقتراحات في الأسفل.</div>';
  if(AIBUSY) body += '<div class="aim a"><span class="aidot"></span>'
                   + '<span class="aidot"></span><span class="aidot"></span></div>';
  var chips = AICHIPS.map(function(c,i){
    return '<button class="aichip" onclick="aiChip('+i+')">'+esc(c[1])+'</button>';
  }).join('');
  return backBar()
   + sec('المساعد', AIMSG.length?(Math.ceil(AIMSG.length/2)+' سؤال'):'جاهز',null,null,'ai')
   + '<div class="card pad"><div class="aiw" id="aiw">'+body+'</div>'
   + '<div class="aibar">'
   +   '<textarea id="aiq" placeholder="اكتب سؤالك…" oninput="aiGrow(this)"></textarea>'
   +   '<button onclick="aiSend()"'+(AIBUSY?' disabled':'')+'>'+svg('send',2)+'</button>'
   + '</div></div>'
   + sec('اقتراحات',null,null,null,'bolt')
   + '<div class="card pad"><div class="aichips">'+chips+'</div></div>'
   + (AIMSG.length
      ? '<div class="card"><div class="menu">'
        + '<button onclick="aiClear()">'+svg('del')+'<span>مسح المحادثة</span></button>'
        + '</div></div>'
      : '')
   + '<div class="prange" style="margin-top:14px;text-align:center;line-height:1.9">'
   + 'يقرأ المساعد أرقامك من الدفتر ويجيب عنها.<br>'
   + 'ويمكنك أن تقول له «سجّل دفعة من معاذ ٢٠٠ دولار» فيجهّز لك زراً يفتح النافذة معبّأة.<br>'
   + 'دقّق دائماً في أي رقم قبل أن تعتمد عليه في قرار.</div>';
}
function scrAiSetup(){
  return backBar()
   + sec('تفعيل المساعد','خطوة واحدة',null,null,'ai')
   + '<div class="card pad" style="font-size:13px;line-height:2;color:var(--mut)">'
   + '<div style="color:var(--ink);font-weight:700;margin-bottom:8px">ماذا يفعل المساعد؟</div>'
   + 'يجيبك عن أرقامك · يحلّل وينبّهك · يساعدك في التسعير · '
   + 'يحسب لك الكلف · يفرز لك المصاريف حسب نوعها · يرتّب لك مهامك.'
   + '<div style="color:var(--ink);font-weight:700;margin:14px 0 8px">كيف تفعّله؟</div>'
   + '١. افتح <bdi dir="ltr">platform.openai.com/api-keys</bdi> وسجّل دخول بحسابك.<br>'
   + '٢. اضغط <b>Create new secret key</b> وانسخ المفتاح فوراً — لن يظهر لك مرة أخرى.<br>'
   + '٣. انسخ المفتاح والصقه في الأسفل.'
   + '<div class="fld" style="margin-top:14px"><label>مفتاح OpenAI</label>'
   + '<input id="aiKey" type="text" dir="ltr" autocomplete="off" placeholder="sk-…"></div>'
   + '<button class="btn" onclick="aiSaveKey()">حفظ وتجربة</button>'
   + '<div class="fhint">يُحفظ المفتاح في الخادم — ولا يظهر على الجهاز أبداً.</div>'
   + '</div>';
}
/* ═══ عمليات جاهزة من المساعد ═══
   المساعد بيحط سطر أخير [[ACT]]{...} فيه العملية. منفصله عن النص،
   منفحصه (نوع معروف + حقول معروفة فقط)، ومنعمل منه زر.
   لا نحفظ شيء تلقائياً أبداً — الزر يفتح النافذة والمستخدم يأكّد. */
function aiSplit(t){
  var s=str(t), i=s.indexOf('[[ACT]]');
  if(i<0) return {t:s, a:null};
  var head=s.slice(0,i).trim(), tail=s.slice(i+7).trim();
  var o=null;
  try{
    /* منقص عند آخر قوس حتى أي كلام زايد بعده لا يكسر التحليل */
    var j=tail.lastIndexOf('}');
    if(j>0) o=JSON.parse(tail.slice(0,j+1));
  }catch(e){ o=null; }
  var act=aiActOk(o);
  return { t:(head||s.slice(0,i)), a:act };
}
function aiActOk(o){
  if(!o || typeof o!=='object') return null;
  var key=str(o.key).trim();
  var F=FORMS[key];
  if(!F) return null;
  if(!canAdd()) return null;
  var ok={}, src=(o.rec&&typeof o.rec==='object')?o.rec:{};
  F.f.forEach(function(f){
    var v=src[f.k];
    if(v==null || v==='') return;
    if(typeof v==='object') return;
    ok[f.k]=String(v);
  });
  if(!Object.keys(ok).length) return null;
  return { key:key, lab:(str(o.lab).trim()||F.title), rec:ok };
}
var AIACT = {};        /* رقم الرسالة → العملية */
function aiRun(i){
  var a=AIACT[i]; if(!a){ toast('العملية لم تعد جاهزة'); return; }
  openM(a.key, null, a.rec);
}
function aiGrow(t){ t.style.height='auto'; t.style.height=Math.min(t.scrollHeight,130)+'px'; }
function aiChip(i){
  var q=AICHIPS[i]; if(!q) return;
  aiAsk(q[0]);
}
function aiSend(){
  var t=$('aiq'); if(!t) return;
  var q=String(t.value||'').trim();
  if(!q){ toast('اكتب سؤالك أولاً'); return; }
  t.value=''; aiGrow(t);
  aiAsk(q);
}
function aiAsk(q){
  if(AIBUSY){ toast('ما زال  يفكّر…'); return; }
  AIMSG.push({r:'u',t:q});
  AIBUSY=true; renderBody(); aiScroll();
  var hist = AIMSG.filter(function(m){ return m.r!=='e'; })
                  .slice(-7,-1)
                  .map(function(m){ return { r:(m.r==='u'?'me':'ai'), t:m.t }; });
  srv('askAI',[q, JSON.stringify(hist)], function(res){
      AIBUSY=false;
      var o; try{ o=JSON.parse(res); }catch(e){ o={err:'BAD'}; }
      if(o && o.model) ST.aiModel=o.model;
      if(o && o.text) AIMSG.push({r:'a',t:o.text});
      else AIMSG.push({r:'e',t:aiErrMsg(o&&o.err)});
      renderBody(); aiScroll();
    }, function(e){
      AIBUSY=false;
      AIMSG.push({r:'e',t:'لم يصل الجواب: '+((e&&e.message)?e.message:String(e))});
      renderBody(); aiScroll();
    });
}
function aiErrMsg(k){
  if(k==='NOKEY')  return 'لا يوجد مفتاح مفعّل. اذهب إلى الإعدادات وأضف مفتاحاً OpenAI.';
  if(k==='BADKEY') return 'المفتاح مرفوض — تأكد أنك نسخته كاملاً من AI Studio.';
  if(k==='QUOTA')  return 'انتهى رصيد اليوم المجاني من الأسئلة. حاول غداً.';
  /* السيرفر يرجّع سبب مكتوب — منعرضه كما هو بدل جملة عامة لا تفيد */
  var t=str(k).trim();
  return t ? t : 'لم أتمكن من الإجابة الآن. حاول بعد قليل.';
}
function aiScroll(){
  setTimeout(function(){
    var w=$('aiw'); if(w) window.scrollTo(0,document.body.scrollHeight);
  },60);
}
function aiClear(){ AIMSG=[]; renderBody(); }
