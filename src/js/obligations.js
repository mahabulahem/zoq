/* ═════════════════ التزامات وأقساط ═════════════════ */
function scrObl(){
  var sub=SEG.obl||'list';
  var h=backBar()
    + '<div class="seg">'
    + '<button class="'+(sub==='list'?'on':'')+'" onclick="setSeg(\'obl\',\'list\')">الالتزامات</button>'
    + '<button class="'+(sub==='pays'?'on':'')+'" onclick="setSeg(\'obl\',\'pays\')">الدفعات</button>'
    + '</div>';
  var L=ST.obligations.filter(function(o){ return match(o,['title','party','note']); });
  var t={total:0,paid:0,left:0,due:0,open:0};
  ST.obligations.forEach(function(o){
    var c=oblCalc(o);
    t.total+=c.total; t.paid+=c.paid; t.left+=c.left;
    if(c.left>0.005){ t.open++; t.due+=(Number(o.monthly)||0); }
  });
  h+='<div class="grid">'
   + kpi('المتبقّي علينا', usd(t.left), t.left>0?'neg':'')
   + kpi('أقساط الشهر', usd(t.due), t.due>0?'amb':'')
   + kpi('المدفوع', usd(t.paid))
   + kpi('التزامات شغّالة', '<bdi dir="rtl">'+t.open+' من '+ST.obligations.length+'</bdi>')
   + '</div>';
  if(sub==='pays'){
    h+=searchBar('ابحث…',false);
    var P=ST.oblPays.filter(function(x){ return match(x,['method','note']); }).slice().reverse();
    h+=sec('دفعات الأقساط', P.length+' دفعة');
    if(!P.length) return h+'<div class="card"><div class="empty">لا يوجد دفعات بعد</div></div>';
    return h+'<div class="card"><div class="rows">'+P.map(function(x){
      var o=oblById(x.oblId);
      return '<button class="r" onclick="rowMenu(\'opay\',\''+esc(x.id)+'\')">'
        + '<div class="chip">'+svg('cap')+'</div>'
        + '<div class="m"><div class="t">'+esc(o?o.title:'قسط')+'</div>'
        + '<div class="s">'+dmy(x.date)+(x.method?' · '+esc(x.method):'')+'</div></div>'
        + '<div class="a out">'+usd(-(x.amount||0))+'</div></button>';
    }).join('')+'</div></div>';
  }
  h+=searchBar('ابحث عن التزام…',false)+sec('الالتزامات', L.length+' التزام');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    +(QUERY?'لا يوجد التزامات مطابقة':'لا يوجد التزامات — اضغط + لإضافة اتفاقية أقساط')+'</div></div>';
  var TD=today();
  return h+'<div class="card"><div class="rows">'+L.map(function(o){
    var c=oblCalc(o), late=(c.next&&c.next<TD);
    var st = (c.left<=0.005) ? '<span class="pill ok">مسدّدة</span>'
           : (late ? '<span class="pill bad">متأخّر</span>' : '');
    return '<button class="r ob" onclick="rowMenu(\'obl\',\''+esc(o.id)+'\')">'
      + '<div class="chip">'+svg('obl')+'</div>'
      + '<div class="m"><div class="t">'+esc(o.title)+' '+st+'</div>'
      + '<div class="s">'+(o.party?esc(o.party)+' · ':'')
      + 'قسط '+usdi(o.monthly)+(c.months?(' · '+c.doneN+' من '+c.months):'')
      + (c.next?(' · القادم '+dmy(c.next)):'')+'</div>'
      + '<div class="bar" style="margin-top:7px"><i style="width:'+c.pct.toFixed(1)+'%"></i></div></div>'
      + '<div class="x"><div class="a '+(c.left>0.005?'out':'in')+'">'+usd(c.left)+'</div>'
      + '<div class="s">من '+usdi(c.total)+'</div></div></button>';
  }).join('')+'</div></div>';
}
/* ═════════════════ الملاحظات والمهام ═════════════════ */
function scrNotes(){
  var sub=SEG.notes||'task';
  var h=backBar()
    + '<div class="seg">'
    + '<button class="'+(sub==='task'?'on':'')+'" onclick="setSeg(\'notes\',\'task\')">المهام</button>'
    + '<button class="'+(sub==='note'?'on':'')+'" onclick="setSeg(\'notes\',\'note\')">الملاحظات</button>'
    + '</div>';
  if(sub==='task'){
    var T=ST.tasks.filter(function(x){ return match(x,['title','note','prio']); });
    var open=T.filter(function(x){ return !x.done; });
    var TD=today();
    var late=open.filter(function(x){ return x.due && x.due<TD; });
    h+='<div class="grid">'
      + kpi('مهام مفتوحة', open.length)
      + kpi('متأخّرة', late.length, late.length?'neg':'')
      + kpi('منفّذة', T.length-open.length,'pos')
      + '</div>' + searchBar('ابحث عن مهمة…',false);
    var PR={'مهمة جدًا':0,'مهمة':1,'عادية':2};
    T=T.slice().sort(function(a,b){
      if(!!a.done!==!!b.done) return a.done?1:-1;
      var pa=PR[a.prio]==null?3:PR[a.prio], pb=PR[b.prio]==null?3:PR[b.prio];
      if(pa!==pb) return pa-pb;
      return String(a.due||'9999').localeCompare(String(b.due||'9999'));
    });
    h+=sec('المهام', T.length+' مهمة',null,null,'task');
    if(!T.length) return h+'<div class="card"><div class="empty">'
      +(QUERY?'لا يوجد مهام مطابقة':'لا يوجد مهام — اضغط + لإضافة واحدة')+'</div></div>';
    return h+'<div class="card"><div class="rows">'+T.map(function(x){
      var dn=!!x.done, lt=(!dn&&x.due&&x.due<TD);
      var pc = x.prio==='مهمة جدًا'?'bad':(x.prio==='مهمة'?'warn':'');
      return '<div class="r'+(dn?' dim':'')+'">'
        + '<button class="ck'+(dn?' on':'')+'" onclick="toggleTask(\''+esc(x.id)+'\')" '
        + 'aria-label="تبديل التنفيذ">'+(dn?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"'
        + ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>':'')
        + '</button>'
        + '<button class="mbtn" onclick="rowMenu(\'task\',\''+esc(x.id)+'\')">'
        + '<div class="t'+(dn?' st':'')+'">'+esc(x.title)+'</div>'
        + '<div class="s">'+(x.prio?'<span class="pill '+pc+'">'+esc(x.prio)+'</span> ':'')
        + (x.due?(lt?'<span style="color:var(--red)">متأخّرة · '+dmy(x.due)+'</span>':'لـ '+dmy(x.due)):'بلا موعد')
        + (x.note?' · '+esc(x.note):'')+'</div></button></div>';
    }).join('')+'</div></div>';
  }
  var N=ST.notes.filter(function(x){ return match(x,['title','body','folder']); });
  var F=folders();
  h+=searchBar('ابحث بالملاحظات…',false);
  if(F.length) h+='<div class="chips"><button class="cp'+(CATF===''?' on':'')
    +'" onclick="onCat(\'\')">الكل</button>'
    + F.map(function(f){ return '<button class="cp'+(CATF===f?' on':'')
        +'" onclick="onCat(\''+esc(f)+'\')">'+esc(f)+'</button>'; }).join('')+'</div>';
  if(CATF) N=N.filter(function(x){ return x.folder===CATF; });
  N=N.slice().reverse();
  h+=sec('الملاحظات', N.length+' ملاحظة',null,null,'note');
  if(!N.length) return h+'<div class="card"><div class="empty">'
    +((QUERY||CATF)?'لا يوجد ملاحظات مطابقة':'لا يوجد ملاحظات — اضغط + لإضافة واحدة')+'</div></div>';
  return h+'<div class="card"><div class="rows">'+N.map(function(x){
    return '<button class="r" onclick="rowMenu(\'note\',\''+esc(x.id)+'\')">'
      + '<div class="chip">'+svg('note')+'</div>'
      + '<div class="m"><div class="t">'+esc(x.title)+'</div>'
      + '<div class="s">'+(x.folder?'<span class="pill">'+esc(x.folder)+'</span> ':'')
      + esc((x.body||'').slice(0,70))+(x.date?' · '+dmy(x.date):'')+'</div></div></button>';
  }).join('')+'</div></div>';
}
function toggleTask(id){
  var r=findRec('task',id); if(!r) return;
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var rec=JSON.parse(JSON.stringify(r));
  rec.done = r.done ? null : 1;
  localUpd('task',rec); renderBody(); enqueue('task','update',rec);
}
