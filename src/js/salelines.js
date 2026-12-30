/* ══════════════════════════════════════════════════════════════
   محرّر أنواع البيعة — عدة أنواع بنفس البيعة، لكل نوع كلفته وسعره
   ══════════════════════════════════════════════════════════════ */
var LN=[];
function saleLines(s){
  var t=str(s&&s.lines); if(!t) return [];
  try{ var a=JSON.parse(t); return (a&&a.length)?a:[]; }catch(e){ return []; }
}
function lnInit(rec){
  LN=[];
  var ex=saleLines(rec);
  if(ex.length){
    ex.forEach(function(l){ LN.push({item:str(l.item), doz:numOf(l.doz),
      cost:numOf(l.cost), price:numOf(l.price), clr:str(l.clr), wg:numOf(l.wg)}); });
  } else if(rec && (str(rec.item)||rec.dozens!=null||rec.price!=null)){
    LN.push({item:str(rec.item), doz:numOf(rec.dozens), cost:numOf(rec.cost), price:numOf(rec.price)});
  } else {
    LN.push({item:'', doz:null, cost:null, price:null});
  }
}
function lnAdd(){ LN.push({item:'', doz:null, cost:null, price:null}); lnRender(); }
function lnDel(i){ if(LN.length<2){ toast('يلزم نوع واحد على الأقل'); return; } LN.splice(i,1); lnRender(); }
function lnSet(i,k,v){
  if(!LN[i]) return;
  LN[i][k] = (k==='item'||k==='clr') ? str(v) : parseNum(str(v));
  lnTot();
}
function lnSums(){
  var dz=0, val=0, cst=0, any=0;
  LN.forEach(function(l){
    var d=Number(l.doz)||0; if(!d) return;
    any=1; dz+=d;
    if(l.price!=null) val+=d*Number(l.price);
    if(l.cost!=null)  cst+=d*Number(l.cost);
  });
  return { dz:r2(dz), val:r2(val), cst:r2(cst), prof:r2(val-cst), any:any };
}
function lnTot(){
  var S=lnSums(), el=$('lnSum');
  if(el) el.innerHTML='إجمالي الدزينات: <b>'+qty(S.dz)+'</b>'
    + ' · قيمة البيعة: <b>'+usd(S.val)+'</b>'
    + ' · الكلفة: <b>'+usd(S.cst)+'</b>'
    + ' · الربح المتوقّع: <b>'+usd(S.prof)+'</b>';
}
function lnRender(){
  var box=$('lnBox'); if(!box) return;
  pbShut();
  var items=pbItems(), costs=pbCosts();
  box.innerHTML = LN.map(function(l,i){
    return '<div class="lnr">'
     + '<div class="lnh"><b>نوع '+(i+1)+'</b>'
     +   (LN.length>1?('<button type="button" class="lnx" onclick="lnDel('+i+')">×</button>'):'')
     + '</div>'
     + pbMake('ln'+i+'i', l.item, items, 'النوع', 'lnPick'+i)
     + '<div class="lng">'
     +   '<div><label>دزينات</label><input type="text" inputmode="decimal" value="'
     +     esc(l.doz==null?'':l.doz)+'" oninput="lnSet('+i+',\'doz\',this.value)"></div>'
     +   '<div><label>كلفة $</label><input type="text" inputmode="decimal" id="lnc'+i+'" value="'
     +     esc(l.cost==null?'':l.cost)+'" oninput="lnSet('+i+',\'cost\',this.value)"></div>'
     +   '<div><label>سعر $</label><input type="text" inputmode="decimal" value="'
     +     esc(l.price==null?'':l.price)+'" oninput="lnSet('+i+',\'price\',this.value)"></div>'
     + '</div>'
     + '<div class="lng" style="grid-template-columns:1fr 1fr">'
     +   '<div><label>لون الخيط</label><select onchange="lnSet('+i+',\'clr\',this.value)">'
     +     ['','أبيض','ملون','أسود'].map(function(c){
             var au=YCN[ycOfText(l.item)];
             return '<option value="'+c+'"'+((str(l.clr)===c)?' selected':'')+'>'
               + (c||(au?('تلقائي: '+au):'—'))+'</option>'; }).join('')
     +   '</select></div>'
     +   '<div><label>وزن الدزينة غ</label><input type="text" inputmode="decimal" value="'
     +     esc(l.wg==null?'':l.wg)+'" placeholder="'+(ycWeight(l.item)||'')+'" oninput="lnSet('+i+',\'wg\',this.value)"></div>'
     + '</div>'
     + (costs.length?('<div style="margin-top:6px">'
         + pbMake('ln'+i+'c','',costs,'كلفة محفوظة','lnCostCb'+i,1)+'</div>'):'')
     + '</div>';
  }).join('')
   + '<button type="button" class="btn g lnadd" onclick="lnAdd()">+ أضف نوع آخر</button>'
   + '<div class="lnsum" id="lnSum"></div>';
  LN.forEach(function(l,i){
    window['lnPick'+i]=function(v){ if(LN[i]){ LN[i].item=str(v); lnTot(); } };
    window['lnCostCb'+i]=function(v){
      if(!LN[i]) return;
      LN[i].cost=parseNum(str(v));
      var el=$('lnc'+i); if(el) el.value=str(v);
      lnTot();
    };
  });
  lnTot();
}
