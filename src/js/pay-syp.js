/* ═════════════════ دفعات الزبائن بالليرة ═════════════════
   المبلغ ينحفظ بالدولار (amount) حتى تضل كل الحسابات كما هي،
   ومعه المبلغ بالليرة (samt) وسعر التعادل يوم القبض (rate).
   الدفعة بالليرة بتدخل رصيد الليرة — مش رصيد الدولار. */
function paySyp(x){ return !!x && str(x.cur)==='ل.س' && Number(x.samt)>0; }
function paySypTxt(x){ return paySyp(x) ? (' · '+qty(x.samt)+' ل.س بسعر '+qty(x.rate)) : ''; }
function payFxInit(){
  var f=$('frm'); if(!f) return;
  var cu=f.querySelector('[data-k="cur"]'), am=f.querySelector('[data-k="amount"]'),
      rt=f.querySelector('[data-k="rate"]');
  if(!cu||!am||!rt) return;
  var rf=rt.closest('.fld'), af=am.closest('.fld');
  var eq=document.createElement('div'); eq.className='fhint'; eq.id='payEq';
  if(rf) rf.appendChild(eq);
  var al=af?af.querySelector('label'):null;
  function upd(){
    var sy=(cu.value==='ل.س');
    if(rf) rf.style.display=sy?'':'none';
    if(al) al.textContent=(sy?'المبلغ بالليرة':'المبلغ $')+' *';
    if(sy){
      var a=parseNum(am.value), r=parseNum(rt.value);
      eq.innerHTML=(a!=null&&r)?('يعادل <b dir="ltr">'+usd(r2(a/r))+'</b>'):'';
    } else eq.innerHTML='';
    try{ acctPrev(); }catch(e){}
  }
  cu.addEventListener('change',upd); am.addEventListener('input',upd); rt.addEventListener('input',upd);
  upd();
}
