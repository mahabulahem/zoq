/* ═════════════════ اقتراحات تطويرية ═════════════════
   مكان واحد تنكتب فيه الملاحظات والمشاكل والتعديلات المطلوبة على البرنامج،
   ومنه بتنسخها دفعة وحدة وبتبعتها للتطوير. */
var SUGF='open';
var SUGPRI={ 'عاجلة':0, 'مهمة':1, 'عادية':2 };
var SUGSTS=['جديد','قيد التنفيذ','منجز','مؤجل','مرفوض'];
function sugSt(x){ return str(x&&x.status)||'جديد'; }
function sugOpen(x){ var s=sugSt(x); return s==='جديد'||s==='قيد التنفيذ'; }
function sugClr(s){
  return s==='منجز'?'var(--grn)':(s==='قيد التنفيذ'?'var(--s1)':((s==='مرفوض'||s==='مؤجل')?'var(--mut)':'var(--amb)'));
}
function sugIc(k){ return k==='مشكلة'?'pri':(k==='فكرة جديدة'?'idea':(k==='ملاحظة'?'note':'edit')); }
function sugSetF(v){ SUGF=v; render(); }
function sugSort(L){
  return L.sort(function(a,b){
    var oa=sugOpen(a)?0:1, ob=sugOpen(b)?0:1; if(oa!==ob) return oa-ob;
    var pa=SUGPRI[str(a.prio)], pb=SUGPRI[str(b.prio)];
    if(pa==null) pa=2; if(pb==null) pb=2;
    if(pa!==pb) return pa-pb;
    return str(b.date).localeCompare(str(a.date));
  });
}
function sugList(){
  return sugSort((ST.suggestions||[]).filter(function(x){
    if(SUGF==='open' && !sugOpen(x)) return false;
    if(SUGF==='done' && sugOpen(x)) return false;
    return match(x,['title','body','page','kind','reply']);
  }));
}
function scrSug(){
  if(!ST.suggestions) ST.suggestions=[];
  var A=ST.suggestions;
  var nO=A.filter(sugOpen).length,
      nP=A.filter(function(x){ return sugSt(x)==='قيد التنفيذ'; }).length,
      nD=A.filter(function(x){ return sugSt(x)==='منجز'; }).length,
      nU=A.filter(function(x){ return sugOpen(x) && str(x.prio)==='عاجلة'; }).length;
  var h=backBar()+'<div class="grid">'
    + kpi('مفتوحة', nO, nO?'amb':'', nP?(nP+' قيد التنفيذ'):null, 'idea')
    + kpi('عاجلة', nU, nU?'neg':'', null, 'bolt')
    + kpi('منجزة', nD, nD?'pos':'', null, 'task')
    + '</div>';
  if(canAdd()) h+='<div class="cta" style="margin-bottom:12px">'
    + '<button class="btn" onclick="openM(\'sug\')">'+svg('edit')+'اقتراح جديد</button>'
    + (nO?('<button class="btn g" onclick="sugCopy()">'+svg('send')+'نسخ المفتوحة</button>'):'')
    + '</div>';
  h+='<div class="seg">'
    + [['open','المفتوحة'],['done','المغلقة'],['all','الكل']].map(function(s){
        return '<button class="'+(SUGF===s[0]?'on':'')+'" onclick="sugSetF(\''+s[0]+'\')">'+s[1]+'</button>';
      }).join('')
    + '</div>' + searchBar('ابحث في الاقتراحات…',false);
  var L=sugList();
  h+=sec('الاقتراحات', L.length+' اقتراح', null, null, 'idea');
  if(!L.length) return h+'<div class="card"><div class="empty">'
    + (QUERY?'لا يوجد اقتراحات مطابقة':(SUGF==='open'?'لا يوجد اقتراحات مفتوحة':'لا يوجد اقتراحات'))
    + '</div></div>';
  return h+'<div class="card"><div class="rows">'+L.map(function(x){
    var st=sugSt(x), c=sugClr(st), pr=str(x.prio)||'عادية';
    var meta=[str(x.kind)||'تعديل', str(x.page)||'عام', x.date?dmy(x.date):''].filter(String).join(' · ');
    var bd=str(x.body).trim(); if(bd.length>120) bd=bd.slice(0,120)+'…';
    return '<button class="r" type="button" onclick="sugMenu(\''+esc(x.id)+'\')">'
      + '<div class="chip" style="color:'+c+';background:color-mix(in srgb,'+c+' 14%,transparent)">'
      +   svg(sugIc(str(x.kind)))+'</div>'
      + '<div class="m"><div class="t">'+esc(str(x.title)||'—')+'</div>'
      +   '<div class="s">'+esc(meta)+'</div>'
      +   (bd?('<div class="s" style="margin-top:3px;white-space:normal;line-height:1.65">'+esc(bd)+'</div>'):'')
      + '</div>'
      + '<div class="x"><div class="a" style="color:'+c+';font-size:12.5px">'+esc(st)+'</div>'
      +   '<div class="s"'+(pr==='عاجلة'?' style="color:var(--red);font-weight:700"':'')+'>'+esc(pr)+'</div></div>'
      + '</button>';
  }).join('')+'</div></div>';
}
function sugMenu(id){
  var x=findRec('sug',id); if(!x) return;
  var st=sugSt(x), can=canEdit();
  $('modal').innerHTML='<h3>'+esc(str(x.title)||'اقتراح')+'</h3>'
    + '<div class="prange" style="margin:-10px 0 12px">'
    +   esc([str(x.kind)||'تعديل', str(x.page)||'عام', str(x.prio)||'عادية', x.date?dmy(x.date):''].filter(String).join(' · '))
    + '</div>'
    + (str(x.body)?('<div style="font-size:14px;line-height:1.9;white-space:pre-wrap;background:var(--card2);'
        + 'border:1px solid var(--line);border-radius:12px;padding:11px 13px;margin-bottom:12px">'+esc(str(x.body))+'</div>'):'')
    + (str(x.reply)?('<div style="font-size:13px;line-height:1.85;white-space:pre-wrap;border-inline-start:3px solid var(--grn);'
        + 'padding:4px 11px;margin-bottom:12px"><b>ملاحظة التنفيذ</b><br>'+esc(str(x.reply))+'</div>'):'')
    + (can?('<div class="fld"><label>الحالة</label><div class="chps">'+SUGSTS.map(function(s){
        return '<button type="button" class="chp" onclick="sugSet(\''+esc(id)+'\',\''+s+'\')"'
          + (s===st?' style="background:var(--nav);border-color:var(--nav);color:var(--navInk)"':'')+'>'+esc(s)+'</button>';
      }).join('')+'</div></div>'):'')
    + '<div class="menu" style="border:1px solid var(--line);border-radius:13px;overflow:hidden;margin-top:10px">'
    + '<button onclick="sugCopy(\''+esc(id)+'\')">'+svg('send')+'<span>نسخ النص</span></button>'
    + (can?('<button onclick="closeM();openM(\'sug\',\''+esc(id)+'\')">'+svg('edit')+'<span>تعديل</span></button>'
       + '<button onclick="closeM();del(\'sug\',\''+esc(id)+'\')" style="color:var(--red)">'+svg('del')+'<span>حذف</span></button>'):'')
    + '</div>'
    + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
  $('modal').className=''; $('mask').style.display='flex';
}
function sugSet(id,s){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  var o=findRec('sug',id); if(!o) return;
  if(sugSt(o)===s){ closeM(); return; }
  var rec=JSON.parse(JSON.stringify(o)); rec.status=s;
  undoPush({act:'update',key:'sug',id:rec.id,rec:JSON.parse(JSON.stringify(o)),lab:'تعديل حالة اقتراح'});
  localUpd('sug',rec); closeM(); render(); enqueue('sug','update',rec);
  toast('الحالة: '+s+' ✓');
}
function sugTxt(x,i){
  var head=(i!=null?((i+1)+') '):'')+'['+[str(x.prio)||'عادية', str(x.kind)||'تعديل', str(x.page)||'عام'].join(' · ')+'] '
    + str(x.title);
  var b=str(x.body).trim();
  return head
    + (b?('\n'+b.split('\n').map(function(l){ return '   '+l; }).join('\n')):'')
    + (sugSt(x)!=='جديد'?('\n   الحالة: '+sugSt(x)):'');
}
function sugCopy(id){
  var txt;
  if(id){ var x=findRec('sug',id); if(!x) return; txt='اقتراح تطويري — دفتر المعمل\n\n'+sugTxt(x); }
  else {
    var L=sugSort((ST.suggestions||[]).filter(sugOpen));
    if(!L.length){ toast('لا يوجد اقتراحات مفتوحة'); return; }
    txt='اقتراحات تطويرية — دفتر المعمل ('+dmy(today())+')\n\n'
      + L.map(function(x,i){ return sugTxt(x,i); }).join('\n\n');
  }
  xpClip(txt);
}
function xpClip(txt){
  function fb(){
    $('modal').innerHTML='<h3>انسخ النص</h3>'
      + '<textarea id="clipT" rows="12" style="width:100%;font-size:13px;line-height:1.7" readonly>'+esc(txt)+'</textarea>'
      + '<div class="mact"><button class="btn g" onclick="closeM()">إغلاق</button></div>';
    $('modal').className=''; $('mask').style.display='flex';
    setTimeout(function(){ var t=$('clipT'); if(t){ t.focus(); t.select(); } },80);
  }
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ closeM(); toast('نُسخ النص ✓'); })
        .catch(function(){ fb(); });
      return;
    }
  }catch(e){}
  try{
    var ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    var ok=document.execCommand('copy'); document.body.removeChild(ta);
    if(ok){ closeM(); toast('نُسخ النص ✓'); return; }
  }catch(e2){}
  fb();
}
