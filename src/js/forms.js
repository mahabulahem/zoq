/* ═════════════════ منتقي نوع السجل ═════════════════ */
function openPick(){
  if(VIEW==='obl'){
    return pickSheet('ماذا تريد أن تضيف؟','التزامات وأقساط',[
      ['', [['obl','obl','out','التزام جديد','اتفاقية أقساط أو دين علينا'],
            ['opay','cap','out','دفعة قسط','على التزام مسجّل']]]]);
  }
  if(VIEW==='notes'){
    return pickSheet('ماذا تريد أن تضيف؟','الملاحظات والمهام',[
      ['', [['note','note','tl','ملاحظة','شيء تريد تذكّره'],
            ['task','task','tl','مهمة','شيء يجب إنجازه']]]]);
  }
  if(VIEW==='merch1'){ return openM('merch'); }
  if(VIEW==='merch'){
    if(SEG.merch==='cus') return openM('cus');
    return pickSheet('ماذا تريد أن تضيف؟','الأرشيف',[
      ['', [['merch','merch','tl','مورّد','من تشتري منه الخيط أو تمبلج لديه'],
            ['cus','cust','in','زبون','من تبيعه البضاعة']]]]);
  }
  if(VIEW==='wh'){
    if(SEG.wh==='inv') return openYinv();
    if(SEG.wh==='fin') return openProd();
    return pickSheet('ماذا تريد أن تسجّل؟','المستودع',[
      ['', [['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار بفاتورة واحدة'],
            ['mat','box','tl','مادة خام جديدة','عرّف مادة لأول مرة'],
            ['mmov','cap','tl','حركة مستودع','وارد أو صادر']]]]);
  }
  if(VIEW==='fx'){ return openM('fx'); }
  if(VIEW==='dbt'){ return openM('dbt'); }
  /* المبيعات — خيارات البيعة والدفعة فقط */
  if(VIEW==='sal'||VIEW==='sal1'){
    return pickSheet('ماذا تريد أن تسجّل؟','المبيعات',[
      ['', [['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
            ['pay','cash','in','دفعة من زبون','قبضت مالاً']]]]);
  }
  /* الزبائن */
  if(VIEW==='cust'||VIEW==='cust1'){
    if(SEG.cust==='pay')
      return pickSheet('ماذا تريد أن تسجّل؟','الدفعات',[
        ['', [['pay','cash','in','دفعة من زبون','قبضت مالاً'],
              ['cap','cap','in','دفعة رأس مال','مال دخل إلى المعمل'],
              ['pri','debt','am','دفعة ذمة خارجية','دين قديم على زبون'],
              ['opay','obl','out','دفعة قسط','على التزام مسجّل']]]]);
    return pickSheet('ماذا تريد أن تسجّل؟','الزبائن',[
      ['', [['pay','cash','in','دفعة من زبون','قبضت مالاً'],
            ['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
            ['cus','cust','tl','زبون جديد','بطاقة زبون بالأرشيف'],
            ['pri','debt','am','ذمة خارجية','دين قديم على زبون']]]]);
  }
  /* المصاريف — حسب القسم المفتوح */
  if(VIEW==='exp'||VIEW==='cat1'){
    if(SEG.exp==='syp') return openM('syp');
    return pickSheet('ماذا تريد أن تسجّل؟','المصاريف',[
      ['', [['exp','wallet','out','مصروف بالدولار','أي مصروف على المعمل'],
            ['syp','syp','out','مصروف بالسوري','يتحوّل للدولار تلقائياً'],
            ['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار'],
            ['opay','obl','out','دفعة قسط','على التزام مسجّل']]]]);
  }
  /* الشركاء */
  if(VIEW==='ptr'||VIEW==='ptr1'){ return openM('cap'); }
  /* الموردين والزبائن بالأرشيف */
  if(VIEW==='mov'){ return go('quick'); }
  if(VIEW==='mat1'){ return openM('mmov',null,{matId:MAT1}); }
  if(VIEW==='prod'){ return openProd(); }
  if(VIEW==='pack'||VIEW==='pk1'){
    return pickSheet('ماذا تريد أن تسجّل؟','الامبلاج',[
      ['', [['pkOut','truck','tl','تسليم للورشة','دزينات ذاهبة للتمبليج'],
            ['pkIn','box','tl','استلام من الورشة','دزينات عائدة ممبلجة'],
            ['pkPay','cash','out','تسديد دفعة على الحساب',
             'أجرة امبلاج — تُسجَّل في المصاريف تلقائياً وتُنقص من مستحقّاته']]]]);
  }
  pickSheet('ماذا تريد أن تضيف؟', null, [
    ['تصريف', [
      ['fx','scale','tl','تصريف عملة','دولار ← سوري أو العكس'],
      ['wtr','cash','tl','تعبئة شام كاش','نقل بين الصندوق النقدي ومحفظة شام كاش']
    ]],
    ['أموال خارجة', [
      ['yarn','thread','out','فاتورة شراء خيط','ألوان وأوزان وأسعار بفاتورة واحدة'],
      ['exp','wallet','out','مصروف بالدولار','أي مصروف على المعمل'],
      ['syp','syp','out','مصروف بالسوري','يتحوّل للدولار تلقائياً'],
      ['opay','obl','out','دفعة قسط','على التزام مسجّل']
    ]],
    ['أموال داخلة', [
      ['sal','sal','tl','بيعة جديدة','زبون · دزينات · سعر'],
      ['pay','cash','in','دفعة من زبون','قبضت مالاً'],
      ['cap','cap','in','دفعة رأس مال','مال دخل إلى المعمل'],
      ['pri','debt','am','ذمة خارجية','دين قديم على زبون']
    ]],
    ['بضاعة ومستودع', [
      ['pkOut','truck','tl','تسليم للامبلاج','دزينات ذاهبة إلى الورشة'],
      ['pkIn','box','tl','استلام من الامبلاج','دزينات عائدة ممبلجة']
    ]],
    ['', [
      ['quick','bolt','tl','اكتب سطر','اكتب الحركة بأسلوبك والبرنامج يفهمها']
    ]]
  ]);
}
/* لا ينعمل عندما تضغط الخيار */
function pkRun(k){
  var sh=(VIEW==='pk1'&&PK1)?{ shop:PK1 }:{};
  if(k==='quick') return openPage('quick');
  if(k==='yarn')  return function(){ openYinv(); };
  if(k==='pkPay') return openNew('pkpay',sh);
  if(k==='pkOut') return openNew('pack',Object.assign({ dir:'تسليم للورشة' },sh));
  if(k==='pkIn')  return openNew('pack',Object.assign({ dir:'استلام من الورشة' },sh));
  return openNew(k);
}
/* نوافذ كبيرة مقسومة لمجموعات — كل خيار بأيقونة ملوّنة وسطر شرح */
function pickSheet(title,sub,groups,full){
  var few=[], b=document.querySelector('#bnav .add');
  groups.forEach(function(g){ few=few.concat(g[1]); });
  if(b && !desk() && !full){
    if(few.length>6){
      var all=few; few=['sal','pay','exp','syp','yarn'].map(function(k){ return all.filter(function(o){ return o[0]===k; })[0]; });
      few=few.map(function(o){ return [o[0],o[3].replace('شراء ','').replace('من زبون','زبون'),o[1],pkRun(o[0])]; }).concat([['more','كل الأنواع','more',function(){ pickSheet(title,sub,groups,1); }]]);
    } else few=few.map(function(o){ return [o[0],o[3],o[1],pkRun(o[0])]; });
    return fanOpen(b,few,sub||'إضافة','');
  }
  var h='<div class="pkgrab"></div><div class="pkh"><div><h3>'+esc(title)+'</h3>'
    + (sub?('<div class="pksub">'+esc(sub)+'</div>'):'')+'</div>'
    + '<button class="pkx" onclick="closeM()" aria-label="إغلاق">✕</button></div>';
  groups.forEach(function(g){
    if(g[0]) h+='<div class="pkg">'+esc(g[0])+'</div>';
    h+='<div class="pkc">'+g[1].map(function(o){
      return '<button class="pkb" onclick="closeM();pkRun(\''+o[0]+'\')()">'
        + '<span class="pki t-'+o[2]+'">'+svg(o[1],1.85)+'</span>'
        + '<span class="pkt">'+esc(o[3])+'</span>'
        +'</button>';
    }).join('')+'</div>';
  });
  $('modal').innerHTML=h;
  $('mask').style.display='flex';
}
/* ═════════════════ النموذج ═════════════════ */
var CUSTALL=[];
/* «سدّد كامل المبلغ» — تحسب الدزينات × السعر */
function advFull(){
  var f=$('frm'); if(!f) return;
  function gv(k){ var e=f.querySelector('[data-k="'+k+'"]'); return e?parseNum(e.value):null; }
  var d=gv('dozens'), p=gv('price');
  if(d==null||p==null){ toast('املأ الدزينات وسعر البيع أولاً'); return; }
  setFld('advance', String(r2(d*p)));
}
function findRec(key,id){
  var L=ST[FORMS[key].list];
  for(var i=0;i<L.length;i++) if(String(L[i].id)===String(id)) return L[i];
  return null;
}
function saleOpts(cust,current){
  var L=ST.sales.filter(function(s){ return !cust||s.customer===cust; })
                .sort(function(a,b){ return Number(b.id)-Number(a.id); });
  var out=['<option value="">على الحساب — يتوزّع على كل البيعات المفتوحة</option>'];
  L.forEach(function(s){
    var c=saleCalc(s);
    var t=saleLabel(s)+' · باقي '+(c.lft==null?'—':(usd(c.lft)));
    out.push('<option value="'+esc(s.id)+'"'+(String(current)===String(s.id)?' selected':'')+'>'
      +esc(t)+'</option>');
  });
  return out.join('');
}
function onCustChange(el){
  var sel=document.getElementById('fSale');
  if(sel) sel.innerHTML=saleOpts(el.value.trim(),sel.value);
  acctPrev();
}

/* معاينة حيّة: لن يصير بالدفعة لو حفظتها الآن «على الحساب» */
function acctPrev(){
  var box=$('acctPrev'); if(!box) return;
  var f=$('frm'); if(!f) return;
  function gv(k){ var e=f.querySelector('[data-k="'+k+'"]'); return e?e.value:''; }
  var sid=str(gv('saleId')).trim();
  if(sid){ box.innerHTML=''; return; }          /* مربوطة ببيعة — لا يوجد توزيع */

  var cust=str(gv('customer')).trim();
  var amt=parseNum(gv('amount'));
  if(str(gv('cur'))==='ل.س'){ var _prt=parseNum(gv('rate')); amt=(amt!=null && _prt)?r2(amt/_prt):null; }
  if(!cust || amt==null || amt<=0){
    box.innerHTML='';
    return;
  }

  /* باقي كل بيعة — بحسب الوضع الحالي قبل هذه الدفعة */
  var L=[];
  (ST.sales||[]).forEach(function(sl){
    if(str(sl.customer).trim()!==cust) return;
    var c=saleCalc(sl);
    if(c.lft!=null && c.lft>0.004) L.push({ id:sl.id, lab:saleLabel(sl), left:c.lft });
  });
  if(!L.length){
    box.innerHTML='<div class="fhint" style="color:var(--amb)">'
      + 'لا توجد بيعات عليها باقٍ لهذا الزبون — ستُسجَّل الدفعة رصيداً زائداً له.</div>';
    return;
  }
  L.sort(function(a,b){ return b.left-a.left; });
  var tot=0; L.forEach(function(x){ tot+=x.left; }); tot=r2(tot);

  var rows=[], used=0;
  L.forEach(function(x,i){
    var v;
    if(amt>=tot) v=x.left;
    else if(i===L.length-1) v=r2(amt-used);
    else { v=r2(amt*(x.left/tot)); used=r2(used+v); }
    if(v>x.left) v=x.left;
    if(v>0.004) rows.push({ lab:x.lab, v:v, left:x.left });
  });
  var extra=r2(amt-Math.min(amt,tot));

  box.innerHTML='<div style="background:var(--card2);border:1px solid var(--line);'
    + 'border-radius:10px;padding:10px;margin-top:8px">'
    + '<div style="font-size:12px;font-weight:800;margin-bottom:7px">ستُوزَّع هكذا:</div>'
    + rows.map(function(r){
        return '<div style="display:flex;justify-content:space-between;gap:10px;'
          + 'font-size:12.5px;padding:4px 0;border-bottom:1px solid var(--line)">'
          + '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;'
          +   'white-space:nowrap">'+esc(r.lab)+'</span>'
          + '<span style="direction:ltr;white-space:nowrap;font-weight:700">'
          +   usd(r.v)+' <span style="opacity:.55;font-weight:400">من '+usd(r.left)+'</span>'
          + '</span></div>'; }).join('')
    + (extra>0.004
       ? ('<div style="font-size:12px;color:var(--amb);margin-top:7px">'
          + 'و'+usd(extra)+' زائدة عن كامل الباقي — تبقى رصيداً له.</div>')
       : '')
    + '</div>';
}
function openM(key,id,pre){
  if(id&&isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  /* فاتورة الخيط لها نموذجها الخاص — النموذج العام يمسح أعمدتها */
  if(key==='yinv'){ if(id) yiLoad(id); else openYinv(); return; }
  if(id && !canEdit()){ toast('حسابك لا يملك صلاحية التعديل'); return; }
  if(!id && !canAdd()){ toast('حسابك للمشاهدة فقط'); return; }
  var F=FORMS[key], rec=id?findRec(key,id):null, custs=customers();
  CUSTALL=custs;
  if(!rec&&pre){ rec={}; for(var pk in pre) rec[pk]=pre[pk]; }
  var curCust=rec?rec.customer:'';
  /* دفعة بالليرة: الحقل بيعرض المبلغ بالليرة متل ما انقبض */
  if(key==='pay' && rec && paySyp(rec)){ var _rc={}; for(var _rk in rec) _rc[_rk]=rec[_rk]; _rc.amount=rec.samt; rec=_rc; }
  var body=F.f.map(function(f){
    /* الدفعة المقبوضة تنسجّل مع البيعة الجديدة فقط — بالتعديل تُعدَّل من صفحة الدفعات */
    if(f.t==='adv' && id) return '';
    var v=rec?rec[f.k]:'';
    if(v===''||v==null){
      if(f.def!=null&&!id) v=f.def;
      else if(f.t==='date') v=today();
      else if(f.k==='rate') v=(key==='syp'||key==='pkpay') ? sypDefRate() : ST.rate;
      else v='';
    }
    if(v==null) v='';
    var inp;
    if(f.t==='date')      inp='<div class="dtr"><input type="date" data-k="'+f.k+'" value="'+esc(v)+'">'
                             +(f.k==='date'?'<button type="button" class="chp" onclick="dayPick(this,0)">اليوم</button><button type="button" class="chp" onclick="dayPick(this,1)">أمس</button>':'')+'</div>';
    else if(f.t==='num')  inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'
                             +f.k+'" value="'+esc(v)+'" oninput="prev(this)'
                             +(key==='pay'&&f.k==='amount'?';acctPrev()':'')
                             +'"'+(f.ph?' placeholder="'+esc(f.ph)+'"':'')+'><div class="prev"></div>';
    else if(f.t==='cat'){
      var _cv=str(v), _extra=(_cv && !catBand(_cv));
      inp='<input type="hidden" data-k="'+f.k+'" id="catV" value="'+esc(_cv)+'">'
         +'<div class="picks" id="catPicks">'
         + CATS.map(function(c){
             return '<button type="button" class="pk'+(_cv===c[0]?' on':'')+'" '
               + 'onclick="pickCat(\''+esc(c[0]).replace(/'/g,"\\'")+'\')">'
               + svg(c[3],2)+'<span>'+esc(c[0])+'</span></button>';
           }).join('')
         + (_extra?('<button type="button" class="pk on" onclick="pickCat(\''
             +esc(_cv).replace(/'/g,"\\'")+'\')">'+svg('wallet',2)
             +'<span>'+esc(_cv)+'</span></button>'):'')
         + '</div>'
         +'<div class="fhint" id="catHint">'
         +(_cv?('يظهر في التقرير الشهري تحت: <b>'+esc(catBand(_cv)||'الإدارية')+'</b>')
              :'')
         +'</div>';
    }
    else if(f.t==='cost'){
      var CL=(ST.costs||[]).filter(function(c){ return Number(c.total)>0; });
      inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'+f.k
         +'" value="'+esc(v)+'" oninput="prev(this)"><div class="prev"></div>'
         +(CL.length?(
            '<div class="seg sm" style="margin:9px 0 7px">'
          + '<button type="button" class="'+(CPACK?'':'on')+'" onclick="cPack(0)">'
          +   'بدون امبلاج</button>'
          + '<button type="button" class="'+(CPACK?'on':'')+'" onclick="cPack(1)">'
          +   'مع الامبلاج</button>'
          + '</div>'
          + '<div class="chps" id="costChps">'+CL.slice(0,10).map(function(c){
              var vv=CPACK?costWith(c):costNoPack(c);
              return '<button type="button" class="chp" onclick="setFld(\''+f.k+'\',\''
                +esc(r4(vv))+'\')">'+esc(str(c.name)||'كلفة')+' · '
                +usd4(vv)+'</button>'; }).join('')+'</div>')
          :'<div class="fhint">لا يوجد كلف محفوظة — احسب واحدة من صفحة حاسبة الكلفة</div>');
    }
        else if(f.t==='cust') inp=pbFld(f.k, v, pbCusts(), 'الزبون', 'onCustPick');
        else if(f.t==='merch') inp=pbFld(f.k, v, pbMerch(), 'المورّد');
        else if(f.t==='shop')  inp=pbFld(f.k, v, pbShops(), 'الورشة');
    else if(f.t==='pkref'){
      var _sh=str(rec&&rec.shop);
      var _op=_sh?packOpen(_sh):[];
      inp='<select data-k="'+f.k+'" id="pkRef" onchange="pkRefPick(this.value)">'
        + '<option value="">— بلا ربط —</option>'
        + _op.map(function(b){
            return '<option value="'+esc(b.o.id)+'"'+(String(v)===String(b.o.id)?' selected':'')+'>'
              + esc(pkItem(b.o))+' · باقي '+qty(b.left)+' من '+qty(b.sent)
              + ' · '+dmy(b.o.date)+'</option>'; }).join('')
        + '</select>'
        + (_sh&&!_op.length?'<div class="fhint">لا توجد تسليمات مفتوحة لهذه الورشة</div>':'');
    }
    else if(f.t==='sale') inp='<select id="fSale" data-k="'+f.k+'" onchange="acctPrev()">'
                              +saleOpts(curCust,v)+'</select><div id="acctPrev"></div>';
    else if(f.t==='pick') inp=(f.opts.length<4?'<div class="sgm">'+f.opts.map(function(o){
                              return '<button type="button" data-v="'+esc(o)+'" onclick="sgPick(this)">'+esc(o)+'</button>'; }).join('')+'</div>':'')
                              +'<select data-k="'+f.k+'"'+(f.opts.length<4?' class="hid" tabindex="-1"':'')+'>'+f.opts.map(function(o){
                              return '<option value="'+esc(o)+'"'+(String(v)===o?' selected':'')
                                +'>'+esc(o)+'</option>'; }).join('')+'</select>';
    else if(f.t==='yinv'){
      var _mn=str(rec&&rec.merchant);
      var _iv=yinvOpen(_mn);
      inp='<select data-k="'+f.k+'">'
        + '<option value="">— على الحساب —</option>'
        + _iv.map(function(b){
            return '<option value="'+esc(b.o.id)+'"'
              + (String(v)===String(b.o.id)?' selected':'')+'>'
              + dmy(b.o.date)+' · '+usd(b.tot)+' · باقي '+usd(b.left)+'</option>';
          }).join('')
        + '</select>'
        + (_mn&&!_iv.length
           ? '<div class="fhint">لا توجد فواتير مفتوحة لهذا المورّد</div>' : '');
    }
    else if(f.t==='obl')  inp='<select data-k="'+f.k+'"><option value="">— اختر —</option>'
                              +ST.obligations.map(function(o){
                                var c=oblCalc(o);
                                return '<option value="'+esc(o.id)+'"'+(String(v)===String(o.id)?' selected':'')
                                  +'>'+esc(o.title)+' · باقي '+usd(c.left)+'</option>'; }).join('')+'</select>';
    else if(f.t==='item'){
      var sug=sockTypes(), past=pastItems(), pi;
      for(pi=0;pi<past.length;pi++) if(sug.indexOf(past[pi])<0) sug.push(past[pi]);
      inp='<input data-k="'+f.k+'" value="'+esc(v)+'" placeholder="اختر النوع من تحت">'
         +chips(f.k, sug);
    }
    else if(f.t==='adv'){
      inp='<input type="text" inputmode="decimal" autocomplete="off" data-k="'+f.k
         +'" value="'+esc(v)+'" oninput="prev(this)"><div class="prev"></div>'
         +'<div class="chps"><button type="button" class="chp" onclick="advFull()">'
         +'سدّد كامل المبلغ</button>'
         +'<button type="button" class="chp" onclick="setFld(\'advance\',\'\')">'
         +'لم أقبض شيئاً</button></div>';
    }
    else if(f.t==='area') inp='<textarea data-k="'+f.k+'" rows="4">'+esc(v)+'</textarea>';
    else if(f.t==='tel')  inp='<input type="tel" placeholder="'+esc(f.ph||'')+'" inputmode="tel" dir="ltr" data-k="'+f.k
                              +'" value="'+esc(v)+'">';
    else if(f.t==='mat')  inp='<select data-k="'+f.k+'"><option value="">— اختر —</option>'
                              +(ST.materials||[]).map(function(o){
                                var st=matStock(o.id);
                                return '<option value="'+esc(o.id)+'"'
                                  +(String(v)===String(o.id)?' selected':'')+'>'
                                  +esc(o.name)+' · '+qty(st.now)+' '+esc(str(o.unit))
                                  +'</option>'; }).join('')+'</select>';
    else if(f.t==='ptr')  inp='<input list="dlPtr" data-k="'+f.k+'" value="'+esc(v)+'">'
                             +'<datalist id="dlPtr">'+partners().map(function(c){
                                return '<option value="'+esc(c.n)+'">'; }).join('')+'</datalist>';
    else if(f.t==='folder') inp='<input list="dlFold" placeholder="'+esc(f.ph||'')+'" data-k="'+f.k+'" value="'+esc(v)+'">'
                              +'<datalist id="dlFold">'+folders().map(function(c){
                                return '<option value="'+esc(c)+'">'; }).join('')+'</datalist>';
        else if(f.k==='method') inp=pbFld(f.k, v, pbMeth(), 'الطريقة');

    else if(f.t==='lines') inp='<div id="lnBox"></div>';
    else                  inp='<input type="text" data-k="'+f.k+'" value="'+esc(v)+'">';
    return '<div class="fld'+((f.t==='num'&&(f.k==='amount'||f.k==='usd'))?' big':'')+'"><label>'+esc(f.l)+(f.req?' *':'')+'</label>'+inp
      +(f.hint?'<div class="fhint">'+esc(f.hint)+'</div>':'')+'</div>';
  }).join('');
  $('modal').innerHTML='<h3>'+(rec?'تعديل ':'إضافة ')+esc(F.title)+'</h3>'
    + '<form id="frm" onsubmit="submitM(event,\''+key+'\',\''+(id?esc(id):'')+'\')">'
    + body
    + '<div class="mact"><button type="button" class="btn g no" onclick="closeM()">إلغاء</button>'
    + (AGAIN[key]&&!id?'<button type="submit" class="btn g" value="again">حفظ + جديد</button>':'')
    + '<button type="submit" class="btn" id="fsave">حفظ</button></div></form>';
  sgPaint();
  $('mask').style.display='flex';
  $('modal').className = (key==='sal') ? 'cmp' : '';
  if(key==='sal'){ try{ lnInit(rec); lnRender(); }catch(eL){} }
  if(key==='pay'){ payFxInit(); acctPrev(); }
  if(!id&&desk()){ var _f1=$('frm').querySelector('input:not([type=hidden]):not([type=date])'); if(_f1&&key!=='sal') _f1.focus(); }
  /* استلام من الورشة مربوط تسليم — نُعبّئ النوع والطول والسعر تلقائياً */
  if(!id && key==='pack' && rec && rec.ref){
    try{ pkRefPick(str(rec.ref)); }catch(e){}
  }
}
function closeM(){
  var m=$('mask'); if(!m || m.style.display==='none' || !m.style.display) { if(m) m.style.display='none'; return; }
  var still=false;   /* الحركات شغّالة دايماً — طلب صاحب المعمل */
  if(still){ m.style.display='none'; return; }
  /* خروج سريع (180ms) — وإذا انفتحت نافذة جديدة خلالها ما منسكّرها */
  var md=$('modal'), snap=md?md.innerHTML:'';
  m.classList.add('out');
  clearTimeout(m._t);
  m._t=setTimeout(function(){
    m.classList.remove('out');
    if(!md || md.innerHTML===snap) m.style.display='none';
  },160);
}
/* نافذة جديدة انفتحت وهي عم تسكّر القديمة؟ منوقّف حركة الخروج فوراً */
(function(){ try{
  var md=document.getElementById('modal'); if(!md || !window.MutationObserver) return;
  new MutationObserver(function(){
    var m=document.getElementById('mask');
    if(m && m.classList.contains('out')){ m.classList.remove('out'); clearTimeout(m._t); }
  }).observe(md,{childList:true});
}catch(e){} })();
/* فتح نافذة: محتواها بينزل سطر ورا سطر */
(function(){ try{
  var m=document.getElementById('mask'); if(!m || !window.MutationObserver) return;
  var was=false;
  new MutationObserver(function(){
    var on=(m.style.display==='flex');
    if(on && !was){
      m.classList.remove('zqo'); void m.offsetWidth; m.classList.add('zqo');
      clearTimeout(m._zo); m._zo=setTimeout(function(){ m.classList.remove('zqo'); },600);
    }
    was=on;
  }).observe(m,{attributes:true,attributeFilter:['style']});
}catch(e){} })();
/* ═══ فحص المدخلات ═══
   كل حقل رقمي له حدود منطقية — منمنع الغلط قبل أن يُحفظ بالشيت */
var VLD = {
  amount:{min:0,     max:10000000, l:'المبلغ'},
  advance:{min:0,    max:10000000, l:'الدفعة المقبوضة'},
  rate:  {min:1,     max:10000000, l:'سعر الدولار'},
  dozens:{min:0,     max:1000000,  l:'عدد الدزينات'},
  deliv: {min:0,     max:1000000,  l:'الدزينات المسلّمة'},
  cost:  {min:0,     max:100000,   l:'الكلفة'},
  price: {min:0,     max:100000,   l:'السعر'},
  total: {min:0,     max:10000000, l:'المبلغ الكلي'},
  monthly:{min:0,    max:10000000, l:'القسط الشهري'},
  months:{min:0,     max:600,      l:'عدد الأشهر', int:1},
  qty:   {min:0,     max:10000000, l:'الكمية'},
  unitP: {min:0,     max:1000000,  l:'سعر الوحدة'}
};
function vldNum(k,n,label,mul){
  var v=VLD[k];
  if(!v) return null;
  if(v.int && Math.round(n)!==n) return label+': يجب أن يكون رقم صحيح بلا كسور';
  if(n<v.min) return label+': لا يصح أقل من '+v.min;
  if(n>v.max*(mul||1)) return label+': الرقم كبير جداً — تأكّد منه';
  return null;
}
/* تاريخ منطقي: ليس قبل ٢٠٢٠ ولا بعد سنة من اليوم */
function vldDate(d,label){
  if(!d) return null;
  var y=Number(String(d).slice(0,4));
  if(!y || y<2020) return label+': التاريخ قديم جداً';
  var mx=new Date(); mx.setFullYear(mx.getFullYear()+1);
  if(d>ymd(mx)) return label+': التاريخ بالمستقبل البعيد';
  return null;
}
/* حقول تبقى كما هي عند «حفظ وإضافة غيرها» */
var AGAIN={ exp:['date','kind','wal'], syp:['date','rate','kind','wal'], pay:['date','cur','rate','wal'], sal:['date'], mpay:['date','cur','rate','wal'], opay:['date','wal'], pack:['date','dir','shop','cur','price','rate'], mmov:['date','dir'], pri:[], cus:[], merch:[], task:[] };
function sgPick(b){
  var s=b.closest('.fld').querySelector('select'); s.value=b.getAttribute('data-v'); sgPaint();
  s.dispatchEvent(new Event('change',{ bubbles:true }));
}
function sgPaint(){
  document.querySelectorAll('#frm .sgm').forEach(function(g){
    var v=g.parentNode.querySelector('select').value;
    g.querySelectorAll('button').forEach(function(b){ var on=b.getAttribute('data-v')===v; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  });
}
function dayPick(b,back){ var d=new Date(); d.setDate(d.getDate()-back); b.parentNode.querySelector('input').value=ymd(d); }
/* يضيف سجلاً جديداً محلياً وفي طابور الحفظ، ومعه الدفعة المقبوضة مع البيعة إن وُجدت.
   تستعمله النوافذ والوضع السهل. يرجّع المعرّف المؤقت، ثم يُستدعى pump() بعد الرسم */
function addRec(key,rec){
  function push(k,r){
    var id=localAdd(k,r), w=JSON.parse(JSON.stringify(r));
    if(isTmp(w.id)) delete w.id;
    Q.push({key:k,act:'add',rec:w,tmpId:id}); return id;
  }
  var adv=0;
  if(key==='sal'){ adv=Number(rec.advance)||0; delete rec.advance; }
  var tmp=push(key,rec);
  undoPush({act:'add',key:key,id:tmp,lab:'إضافة '+undoLab(key,rec)});
  if(isGhost()) GHOSTN++;
  if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
  if(adv>0){
    var pay={ date:rec.date, customer:rec.customer, saleId:tmp, amount:adv, method:null, note:'دفعة مع البيعة' };
    undoPush({act:'add',key:'pay',id:push('pay',pay),lab:'إضافة '+undoLab('pay',pay)});
  }
  setSync();
  return { id:tmp, adv:adv };
}
function submitM(ev,key,id){
  ev.preventDefault();
  var F=FORMS[key], key0=key, raw={}, rec={}, els=$('frm').querySelectorAll('[data-k]');
  pbCommitAll();
  els.forEach(function(e){ raw[e.getAttribute('data-k')]=str(e.value).trim(); });
  /* المبالغ بالسوري أكبر بكتير — الحد الأعلى بيتضاعف 1000 مرة */
  var _cu=$('frm').querySelector('[data-k="cur"]');
  var _syp=(key==='syp') || !!(_cu && /سوري|ل\.س/.test(str(_cu.value)));
  for(var i=0;i<els.length;i++){
    var k=els[i].getAttribute('data-k'), val=str(els[i].value).trim();
    var f=F.f.filter(function(x){ return x.k===k; })[0];
    if(!f) continue;                       /* حقل ليس معرّف — منتجاهله بدل لا نوقف */
    if(f.req&&val===''){ toast('املأ حقل: '+f.l); els[i].focus(); return; }
    if(f.t==='num'||f.t==='adv'||f.t==='cost'){
      if(val===''){ rec[k]=null; }
      else { var n=parseNum(val);
        if(n==null){ toast('رقم غير صالح بحقل: '+f.l); els[i].focus(); return; }
        var er=vldNum(k,n,f.l, (_syp && (k==='amount'||k==='total'||k==='monthly'||k==='price')) ? 1000 : 1);
        if(er){ toast(er); els[i].focus(); return; }
        rec[k]=n; }
    }
    else if(f.t==='date'){
      var ed=vldDate(val,f.l);
      if(ed){ toast(ed); els[i].focus(); return; }
      rec[k]=(val===''?null:val);
    }
    else if(f.t==='sale') rec[k]=(val===''?null:Number(val));
    else if(f.t==='tel'){
      if(val && !/^[+\d\s\-()]{6,}$/.test(val)){
        toast(f.l+': رقم هاتف غير صالح'); els[i].focus(); return; }
      rec[k]=(val===''?null:val);
    }
    else                  rec[k]=(val===''?null:val);
  }
  /* دفعة زبون بالليرة: المبلغ بالدولار = المبلغ بالليرة ÷ سعر التعادل */
  if(key==='pay'){
    if(str(rec.cur)==='ل.س'){
      if(!rec.rate){ toast('اكتب سعر التعادل'); return; }
      if((rec.rate<1000||rec.rate>100000) && !window.confirm('سعر التعادل ('+qty(rec.rate)+') مستغرب. هل أتابع؟')) return;
      rec.samt=rec.amount; rec.amount=r2(rec.samt/rec.rate);
    } else { rec.cur=null; rec.samt=null; rec.rate=null; }
  }
  /* البيعة: المجاميع تُبنى من محرّر الأنواع */
  if(key==='sal'){
    var LNs=[], bad='';
    LN.forEach(function(l){
      var it=str(l.item).trim(), d=Number(l.doz)||0;
      if(!it && !d) return;
      if(!it) bad='اكتب نوع المنتج لكل سطر';
      else if(!d) bad='اكتب عدد الدزينات للنوع: '+it;
      else if(l.price==null) bad='اكتب سعر البيع للنوع: '+it;
      LNs.push({item:it, doz:d, cost:(l.cost==null?null:Number(l.cost)),
                price:(l.price==null?null:Number(l.price)),
                clr:(str(l.clr)||undefined), wg:(Number(l.wg)>0?Number(l.wg):undefined)});
    });
    if(!LNs.length){ toast('أضف نوع واحد على الأقل'); return; }
    if(bad){ toast(bad); return; }
    var TD=0, TV=0, TC=0, anyC=0;
    LNs.forEach(function(l){
      TD+=l.doz; TV+=l.doz*(l.price||0);
      if(l.cost!=null){ TC+=l.doz*l.cost; anyC=1; }
    });
    rec.lines  = JSON.stringify(LNs);
    rec.item   = LNs.map(function(l){ return l.item; }).join(' + ');
    rec.dozens = r2(TD);
    rec.price  = TD? r4(TV/TD) : null;
    rec.cost   = (anyC && TD) ? r4(TC/TD) : null;
  }
  /* فحوص متقاطعة بين الحقول */
  if(key==='sal'&&rec.deliv!=null&&rec.dozens!=null&&rec.deliv>rec.dozens){
    if(!window.confirm('المسلّم ('+qty(rec.deliv)+') أكثر من المتفق عليه ('
      +qty(rec.dozens)+'). هل أتابع؟')) return;
  }
  if(key==='sal'&&rec.cost!=null&&rec.price!=null&&rec.price<rec.cost){
    if(!window.confirm('سعر البيع ('+usd(rec.price)+') أقل من الكلفة ('
      +usd(rec.cost)+') — أي خسارة. هل أتابع؟')) return;
  }
  if(key==='sal'&&rec.advance!=null&&rec.dozens!=null&&rec.price!=null){
    var agr=r2(rec.dozens*rec.price);
    if(rec.advance>agr && !window.confirm('الدفعة ('+usd(rec.advance)
      +') أكبر من قيمة البيعة ('+usd(agr)+'). هل أتابع؟')) return;
  }
  if(key==='obl'&&rec.monthly!=null&&rec.total!=null&&rec.monthly>rec.total){
    toast('القسط الشهري أكبر من المبلغ الكلي'); return;
  }
  if(key==='syp'&&rec.rate!=null&&(rec.rate<1000||rec.rate>100000)){
    if(!window.confirm('سعر الدولار ('+qty(rec.rate)+') مستغرب. هل أتابع؟')) return;
  }
  /* دفعة الورشة ليس صفحة تلقائياً — تنزل مصروف مربوط باسم الورشة */
  if(key==='pkpay'){
    var _sy=(str(rec.cur)==='ل.س'), _sh=str(rec.shop).trim();
    var _d={ date:rec.date, shop:_sh,
             desc:'أجرة امبلاج — '+_sh+(rec.note?(' · '+str(rec.note)):''),
             amount:rec.amount, disc:rec.disc };
    if(_sy){ _d.rate=Number(rec.rate)||Number(ST.rate)||13100; key='syp'; }
    else   { _d.cat='امبلاج'; _d.kind='جاري'; key='exp'; }
    rec=_d;
  }
  /* تغيير اسم ببطاقة الزبون = تغيير اسمه بكل حركاته */
  var _ren=null;
  if(key==='cus' && id){ var _oc=findRec('cus',id);
    if(_oc && rec.name && str(rec.name).trim()!==str(_oc.name).trim()){
      _ren=[str(_oc.name).trim(), str(rec.name).trim()]; rec.name=_oc.name; } }
  var keep=null;
  if(!id&&ev.submitter&&ev.submitter.value==='again'){
    keep={}; AGAIN[key0].forEach(function(k){ if(raw[k]!=null&&raw[k]!=='') keep[k]=raw[k]; });
    setTimeout(function(){ openM(key0,null,keep); },190);
  }
  closeM();
  if(_ren) setTimeout(function(){ custRenameRun(_ren[0],_ren[1],0); },0);
  if(id){
    if(key==='sal') delete rec.advance;
    rec.id=(key==='sal'?(Number(id)||id):id);
    var _old=findRec(key,id);
    if(_old) undoPush({act:'update',key:key,id:rec.id,
      rec:JSON.parse(JSON.stringify(_old)), lab:'تعديل '+undoLab(key,rec)});
    localUpd(key,rec);
    if(key==='exp'&&rec.cat&&ST.cats.indexOf(rec.cat)<0) ST.cats.push(rec.cat);
    render(); enqueue(key,'update',rec); toast('حُفظ التعديل ✓');
  } else {
    var N=addRec(key,rec);
    render(); toast('أُضيف ✓'+(N.adv?' · قُبض '+usd(N.adv):'')); tgDone(); flashRow(N.id);
    pump();
  }
}
function del(key,id){
  if(isTmp(id)){ toast('انتظر حتى يتم الحفظ'); return; }
  if(key==='cus'){ var _cc=findRec('cus',id); if(_cc && custTxCount(_cc.name)>0){ custDel(_cc.name); return; } }
  var rec=findRec(key,id);
  var name=rec?(rec.desc||rec.from||rec.customer||rec.item||rec.name||rec.title||id):id;
  if(!window.confirm('هل أنت متأكد من الحذف: '+name+' ؟')) return;
  var wid=(key==='sal'?(Number(id)||id):id);
  undoPush({act:'delete',key:key,id:wid,
    rec:JSON.parse(JSON.stringify(rec||{id:wid})), lab:'حذف '+undoLab(key,rec)});
  localDel(key,id);
  if(key==='cst'&&String(CT.edit)===String(id)) CT.edit=null;
  render(); enqueue(key,'delete',{id:wid});
}
