
/* ══════════════════════════════════════════════════════════════════
   محلّل «اكتب سطر» — يفهم الجملة العادية وبيطلّع منها سجل جاهز.
   لا يكتب ولا شيء تلقائياً — التطبيق هو الذي يحفظ.
   ══════════════════════════════════════════════════════════════════ */
var WA_DIG = {
  '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
  '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
};
/* تطبيع كلمة واحدة: أرقام عربية، تشكيل، همزات، تاء مربوطة، ألف مقصورة */
function wnrm_(s) {
  s = String(s === null || s === undefined ? '' : s);
  s = s.replace(/(\d)[,٬](\d\d\d)(?!\d)/g, '$1$2');
  var out = '', i, c, cc;
  for (i = 0; i < s.length; i++) {
    c = s.charAt(i); cc = s.charCodeAt(i);
    if (WA_DIG[c] !== undefined) { out += WA_DIG[c]; continue; }
    if (cc >= 0x064B && cc <= 0x0652) continue;
    if (cc === 0x0640 || cc === 0x200E || cc === 0x200F || cc === 0x061C) continue;
    if (c === 'أ' || c === 'إ' || c === 'آ' || c === 'ٱ') { out += 'ا'; continue; }
    if (c === 'ى') { out += 'ي'; continue; }
    if (c === 'ة') { out += 'ه'; continue; }
    if (c === 'ؤ') { out += 'و'; continue; }
    if (c === 'ئ') { out += 'ي'; continue; }
    if (c === 'ء') continue;                    /* كهرباء ← كهرباء */
    if (c === '٫') { out += '.'; continue; }
    out += c;
  }
  return out.toLowerCase().replace(/\s+/g, ' ').trim();
}
function wnrmAll_(a) { var o = [], i; for (i = 0; i < a.length; i++) o.push(wnrm_(a[i])); return o; }
function wnum_(x) { var n = Number(x); return isFinite(n) ? n : null; }
function wr2_(n) { return Math.round(n * 100) / 100; }
function wIn_(a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return true; return false; }
/* ── الكلمات (كلها تنطبّع مرة واحدة بالتحميل) ──────────────────── */
var WA_UNIT = {
  dz:    wnrmAll_(['دزينة','دزينات','دزينتين','دز','دزن','دزينا']),
  price: wnrmAll_(['سعر','بسعر','السعر','سعرها','ب','بـ']),
  cost:  wnrmAll_(['كلفة','الكلفة','بكلفة','تكلفة','كلفتها','كلف']),
  usd:   wnrmAll_(['دولار','دولارات','$','خضرا','خضراء']),
  syp:   wnrmAll_(['سوري','بالسوري','ليرة','ليرات','لس','سورية','ل.س']),
  rate:  wnrmAll_(['صرف','الصرف','بصرف']),
  deliv: wnrmAll_(['مسلّم','مسلّمة','مسلم','مسلمة','سلّمنا منها','منها']),
  gram:  wnrmAll_(['غرام','غ','كغ','كيلو'])
};
/* ملاحظة: «على» و«ع» مشالوهم عن قصد — بعد التطبيع يصيروا «علي» ومنخسر اسم زبون */
var WA_NOISE = wnrmAll_(['من','إلى','الى','عند','مع','بتاريخ','تاريخ','يوم','عن','و',
  'في','فقط','أيضاً','قيمة','مبلغ','المبلغ','بمبلغ','وصل','واصل','بلغ','باقي','الباقي','رصيد',
  'حساب','لحساب','فردات','فردة','قطعة','قطع','جديد','جديدة','الجديد','هي','هو','هذا','هذا الـ']);
/* الكلمات التي تدلّ على النوع — تُستبعد قبل أن نطلع الاسم */
var WA_VERBS = wnrmAll_(['بيعة','بيع','بعت','بعنا','مبيع','مبيعة','بيعت','مبيعات',
  'دفعة','دفعات','قبضت','قبضنا','استلمت','استلمنا','وصلني','سدّد','سدد','سددت','تسديد','دفعني',
  'دفع','دفعت','مصروف','مصاريف','صرَفت','صرفنا','شريت','شرينا','شراء','اشتريت','اشترينا',
  'سوري','بالسوري','رأس','راس','مال','المال','رأسمال','راسمال','رسمال',
  'ذمة','ذمم','دين','ديون','قديم','قديمة','قسط','أقساط','اقساط','القسط',
  'امبلاج','مبلج','الامبلاج','تمبيج','ملاحظة','ملاحظات','لاحظ','مهمة','مهام','تذكير','ذكّرني',
  'ذكرني','إنتاج','انتاج','أنتجنا','انتجنا','صنعنا','تسليم','سلّمت','سلمت','سلّمنا','سلمنا',
  'استلام','استعادة','رجع','رجعت','ورشة','الورشة','لورشة','زبون','الزبون','لزبون','التزام']);
var WA_DIR_OUT = wnrmAll_(['تسليم','سلّمت','سلمت','سلّمنا','سلمنا','طلع','طلّعت','طلعت','رايح','رايحة','بعتنا']);
var WA_DIR_IN  = wnrmAll_(['استلام','استلمت','استلمنا','استعادة','رجع','رجعت','راجع','راجعة','جاب','جابت','وصلت']);
/* كلمات لا تصلح تميّز اسم تلقائياً */
var WA_STOP_NAME = wnrmAll_(['أبو','ابو','بو','أم','ام','الحاج','حاج','شركة','مؤسسة','معمل','ورشة',
  'محل','السيد','استاذ','أستاذ','','خال','ابن','بنت','عبد']);
/* بادئات تنلزق بأول الكلمة */
function wbare_(w) {
  var v = w;
  if (v.length > 3 && v.slice(0, 2) === 'لل') v = v.slice(2);
  else if (v.length > 2 && (v.charAt(0) === 'ل' || v.charAt(0) === 'و' || v.charAt(0) === 'ب' || v.charAt(0) === 'ف')) v = v.slice(1);
  if (v.length > 3 && v.slice(0, 2) === 'ال') v = v.slice(2);
  return v;
}
/* ── تقطيع الرسالة ─────────────────────────────────────────────── */
function waTok_(raw) {
  var s = String(raw === null || raw === undefined ? '' : raw);
  var i, c;
  /* أرقام عربية أول شيء، لتصير الفواصل والتقطيع صح */
  var conv = '';
  for (i = 0; i < s.length; i++) { c = s.charAt(i); conv += (WA_DIG[c] !== undefined ? WA_DIG[c] : c); }
  conv = conv
    .replace(/(\d)[,٬](\d\d\d)(?!\d)/g, '$1$2')
    .replace(/[،؛,;:!؟?*_"'()\[\]«»]/g, ' ')
    .replace(/\n+/g, ' ')
    .replace(/(\d)([؀-ۿ])/g, '$1 $2')
    .replace(/([؀-ۿ])(\d)/g, '$1 $2')
    .replace(/\$/g, ' $ ')
    .replace(/\s+/g, ' ')
    .trim();
  var org = conv ? conv.split(' ') : [];
  return { org: org, nrm: wnrmAll_(org), used: [], n: org.length };
}
function waUse_(t, i) { t.used[i] = 1; }
function waFreeIdx_(t) {
  var o = [], i;
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    if (wIn_(WA_NOISE, t.nrm[i]) || wIn_(WA_VERBS, t.nrm[i])) { waUse_(t, i); continue; }
    if (!/[؀-ۿa-z0-9]/.test(t.nrm[i])) { waUse_(t, i); continue; }
    o.push(i);
  }
  return o;
}
function waRest_(t, consume) {
  var idx = waFreeIdx_(t), o = [], i;
  for (i = 0; i < idx.length; i++) {
    o.push(t.org[idx[i]]);
    if (consume) waUse_(t, idx[i]);
  }
  return o.join(' ').trim();
}
function waHas_(t) {
  var s = ' ' + t.nrm.join(' ') + ' ', i;
  for (i = 1; i < arguments.length; i++) if (s.indexOf(' ' + wnrm_(arguments[i]) + ' ') > -1) return true;
  return false;
}
function waFirst_(t) {
  var f = t.nrm.length ? t.nrm[0] : '', i;
  for (i = 1; i < arguments.length; i++) if (f === wnrm_(arguments[i])) return true;
  return false;
}
/* ── التاريخ ───────────────────────────────────────────────────── */
function waToday_(now) { var d = now ? new Date(now.getTime()) : new Date(); d.setHours(12,0,0,0); return d; }
function waIso_(d) { function p(n){return (n<10?'0':'')+n;} return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); }
function waMkDate_(dd, mm, yy, base) {
  if (!(dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12)) return null;
  var y = yy === null || yy === undefined ? base.getFullYear() : (yy < 100 ? yy + 2000 : yy);
  var d = new Date(y, mm - 1, dd, 12, 0, 0, 0);
  if (d.getDate() !== dd) return null;
  /* بلا سنة وطالع بالمستقبل البعيد = السنة التي راحت */
  if ((yy === null || yy === undefined) && d.getTime() - base.getTime() > 200 * 864e5) d.setFullYear(y - 1);
  return d;
}
/* تدوّر على التاريخ وبتعلّم كلماته مستعملة. تنستدعى **بعد** ترقيم الأرقام
   لتتجنّب إنو تفهم «ب 11.5» على إنها ١١/٥ */
function waDate_(t, now, allNums, freeNums) {
  var base = waToday_(now), i, m, d;
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    m = t.nrm[i].match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?$/);
    if (m) {
      d = waMkDate_(Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : null, base);
      if (d) { waUse_(t, i); return waIso_(d); }
    }
  }
  /* «تاريخ ٢٠.٨» — الكلمة التي قبلها تأكّد إنو تاريخ */
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    m = t.nrm[i].match(/^(\d{1,2})\.(\d{1,2})$/);
    if (!m) continue;
    var pv = i > 0 ? wbare_(t.nrm[i - 1]) : '';
    var isDateWord = (pv === 'تاريخ' || pv === 'يوم' || pv === 'بتاريخ');
    /* بلا كلمة «تاريخ»: منقبلها فقط إذا الرقم بلا واحدة (ليس سعر ولا كلفة) وفي أرقام أخرى
       بالرسالة — هكذا «مصروف ١٢.٥» بيضل مبلغ، و«بعنا ٢٠.٨ … ١٢ دزينة» يصبح تاريخ */
    if (!isDateWord && (allNums.length < 2 || !wIn_(freeNums, i))) continue;
    d = waMkDate_(Number(m[1]), Number(m[2]), null, base);
    if (d) { waUse_(t, i); if (isDateWord && i > 0) waUse_(t, i - 1); return waIso_(d); }
  }
  for (i = 0; i < t.n; i++) {
    if (t.used[i]) continue;
    var w = wbare_(t.nrm[i]);
    if (w === 'مبارح' || w === 'امبارح' || w === 'البارحه' || w === 'امس') {
      if (i > 0 && wbare_(t.nrm[i - 1]) === 'اول') { waUse_(t, i - 1); waUse_(t, i); base.setDate(base.getDate() - 2); return waIso_(base); }
      waUse_(t, i); base.setDate(base.getDate() - 1); return waIso_(base);
    }
    if (w === 'اليوم' || w === 'هلق' || w === 'هلا') { waUse_(t, i); return waIso_(base); }
  }
  return waIso_(base);
}
/* ── الأرقام ───────────────────────────────────────────────────── */
function waTag_(w) {
  var b = wbare_(w), k;
  for (k in WA_UNIT) if (wIn_(WA_UNIT[k], w) || wIn_(WA_UNIT[k], b)) return k;
  return '';
}
function waNums_(t) {
  var out = [], i, before, after, tag;
  for (i = 0; i < t.n; i++) {
    if (!/^\d+(\.\d+)?$/.test(t.nrm[i])) continue;
    before = i > 0 ? waTag_(t.nrm[i - 1]) : '';
    after  = i < t.n - 1 ? waTag_(t.nrm[i + 1]) : '';
    tag = '';
    if (before === 'price' || before === 'cost' || before === 'rate' || before === 'deliv') tag = before;
    else if (after === 'dz' || after === 'usd' || after === 'syp' || after === 'gram') tag = after;
    else if (before === 'dz' || before === 'usd' || before === 'syp') tag = before;
    else if (after === 'price' || after === 'cost') tag = after;
    if (tag) { if (before) waUse_(t, i - 1); if (after && !before) waUse_(t, i + 1); }
    out.push({ v: Number(t.nrm[i]), tag: tag, i: i });
  }
  return out;
}
function waPick_(t, nums, tag) {
  for (var i = 0; i < nums.length; i++)
    if (nums[i].tag === tag && !nums[i].done) { nums[i].done = 1; waUse_(t, nums[i].i); return nums[i].v; }
  return null;
}
function waFree_(t, nums) {
  for (var i = 0; i < nums.length; i++)
    if (!nums[i].done) { nums[i].done = 1; waUse_(t, nums[i].i); return nums[i].v; }
  return null;
}
function waLeft_(nums) { var c = 0, i; for (i = 0; i < nums.length; i++) if (!nums[i].done) c++; return c; }
/* ── مطابقة الأسماء المسجّلة ───────────────────────────────────── */
function waNames_(rows, field) {
  var seen = {}, out = [], i, v;
  rows = rows || [];
  for (i = rows.length - 1; i >= 0; i--) {
    v = rows[i] ? String(rows[i][field] === undefined || rows[i][field] === null ? '' : rows[i][field]).trim() : '';
    if (v && !seen[v]) { seen[v] = 1; out.push(v); }
  }
  return out;
}
/* تدوّر على اسم مسجّل جوّا الكلمات الفاضية. ترجّع الاسم الأصلي كما هو
   مكتوب بالجدول (ليس المطبّع)، وبتعلّم كلماته مستعملة. */
function waUniq_(a) {
  var seen = {}, o = [], i;
  for (i = 0; i < a.length; i++) if (a[i] && !seen[a[i]]) { seen[a[i]] = 1; o.push(a[i]); }
  return o;
}
function waMatch_(t, known) {
  var idx = waFreeIdx_(t);
  if (!idx.length || !known.length) return null;
  var bare = [], i, j, k;
  for (i = 0; i < idx.length; i++) bare.push(wbare_(t.nrm[idx[i]]));
  /* ١) تطابق كامل ومتتالي — بناخد الأطول */
  var best = null, bestLen = 0, bestSpan = null;
  for (k = 0; k < known.length; k++) {
    var kw = wnrm_(known[k]).split(' '), m;
    for (m = 0; m < kw.length; m++) kw[m] = wbare_(kw[m]);
    if (!kw.length || !kw[0]) continue;
    for (i = 0; i + kw.length <= bare.length; i++) {
      var ok = true;
      for (j = 0; j < kw.length; j++) if (bare[i + j] !== kw[j]) { ok = false; break; }
      if (ok && kw.length > bestLen) { best = known[k]; bestLen = kw.length; bestSpan = [i, kw.length]; }
    }
  }
  if (best) {
    for (i = 0; i < bestSpan[1]; i++) waUse_(t, idx[bestSpan[0] + i]);
    return { name: best, known: 1 };
  }
  /* ٢) كلمة مميّزة واحدة — «علي» ترجّع «أبو علي»، فقط «أبو» ما ترجّع شيء */
  var cand = null, candLen = 0, candIdx = -1;
  for (i = 0; i < bare.length; i++) {
    if (bare[i].length < 3 || wIn_(WA_STOP_NAME, bare[i])) continue;
    var hits = [], seenHit = {}, kk;
    for (k = 0; k < known.length; k++) {
      if (seenHit[known[k]]) continue;
      var parts = wnrm_(known[k]).split(' ');
      for (kk = 0; kk < parts.length; kk++)
        if (wbare_(parts[kk]) === bare[i]) { hits.push(known[k]); seenHit[known[k]] = 1; break; }
    }
    /* فقط إذا الكلمة تدلّ على اسم واحد بالضبط — «علي» ترجّع «أبو علي»،
       فقط إذا في زبونين فيهم «علي» منتركها للمستخدم */
    if (hits.length === 1 && wnrm_(hits[0]).length > candLen) { cand = hits[0]; candLen = wnrm_(hits[0]).length; candIdx = i; }
  }
  if (cand) { waUse_(t, idx[candIdx]); return { name: cand, known: 1, part: 1 }; }
  return null;
}
/* ── تحديد نوع الحركة ──────────────────────────────────────────── */
function waKind_(t) {
  if (waHas_(t, 'امبلاج','مبلج','الامبلاج','تمبيج')) return 'pack';
  if (waHas_(t, 'قسط','أقساط','القسط','التزام')) return 'opay';
  if (waHas_(t, 'رأسمال','راسمال','رسمال') || (waHas_(t, 'رأس','راس') && waHas_(t, 'مال','المال'))) return 'cap';
  if (waHas_(t, 'ذمة','ذمم') || (waHas_(t, 'دين','ديون') && waHas_(t, 'قديم','قديمة'))) return 'pri';
  if (waFirst_(t, 'ملاحظة','ملاحظات','لاحظ')) return 'note';
  if (waFirst_(t, 'مهمة','مهام','تذكير','ذكّرني','ذكرني')) return 'task';
  if (waFirst_(t, 'إنتاج','انتاج','أنتجنا','انتجنا','صنعنا')) return 'prod';
  if (waFirst_(t, 'بيعة','بيع','بعت','بعنا','مبيع','مبيعة','بيعت')) return 'sal';
  if (waFirst_(t, 'دفعة','قبضت','قبضنا','استلمت','استلمنا','واصل','وصلني','سدّد','سدد','سددت','تسديد','دفعني'))
    return 'pay';
  if (waFirst_(t, 'مصروف','مصاريف','صرَفت','صرفنا','دفعت','دفع','شريت','شرينا','شراء','اشتريت','اشترينا'))
    return waHas_(t, 'سوري','بالسوري','ليرة','ليرات','لس') ? 'syp' : 'exp';
  if (waFirst_(t, 'سوري','بالسوري')) return 'syp';
  if (waHas_(t, 'بيعة','بعت','مبيع')) return 'sal';
  if (waHas_(t, 'دفعة','قبضت','استلمت','سدّد','سدد')) return 'pay';
  if (waHas_(t, 'مصروف','صرَفت','شريت')) return waHas_(t, 'سوري','ليرة') ? 'syp' : 'exp';
  return '';
}
/* ── المحرّك ───────────────────────────────────────────────────── */
/**
 * @param {string} raw  نص الرسالة
 * @param {object} S    البيانات {sal,pay,pri,pack,cap,obl,...}
 * @param {object} opt  {rate, cats:[], now:Date}
 * @return {object} {ok, key, title, rec, lines, warn, date} أو {ok:0, err}
 */
function waParse_(raw, S, opt) {
  opt = opt || {}; S = S || {};
  var t = waTok_(raw);
  if (!t.n) return { ok: 0, err: 'الرسالة فارغة', help: 1 };
  var kind = waKind_(t);
  if (!kind) return { ok: 0, err: 'لم أفهم نوع الحركة', help: 1 };
  /* ملاحظة/مهمة: النص كله يتحفظ كما هو، بلا تفكيك */
  if (kind === 'note' || kind === 'task') {
    var body = t.org.slice(1).join(' ').trim();
    if (!body) return { ok: 0, err: (kind === 'note' ? 'الملاحظة' : 'المهمة') + ' فارغة' };
    var iso0 = waIso_(waToday_(opt.now));
    var r0 = (kind === 'note')
      ? { title: body.length > 80 ? body.slice(0, 77) + '…' : body, body: body.length > 80 ? body : '', date: iso0 }
      : { title: body.length > 120 ? body.slice(0, 117) + '…' : body, prio: 'عادية', done: '', date: iso0 };
    return { ok: 1, key: kind, title: kind === 'note' ? 'ملاحظة' : 'مهمة', rec: r0,
             lines: [['النص', body]], warn: [], date: iso0 };
  }
  var nums0 = waNums_(t), allNums = [], freeNums = [], q;
  for (q = 0; q < nums0.length; q++) {
    allNums.push(nums0[q].i);
    if (!nums0[q].tag) freeNums.push(nums0[q].i);
  }
  var iso = waDate_(t, opt.now, allNums, freeNums);
  /* إذا التاريخ أكل رقم، منشيله من القائمة */
  var nums = [];
  for (q = 0; q < nums0.length; q++) if (!t.used[nums0[q].i]) nums.push(nums0[q]);
  var warn = [], rec = { date: iso }, title = '', lines = [];
  var custs = waUniq_(waNames_(S.sal, 'customer')
    .concat(waNames_(S.pay, 'customer'), waNames_(S.pri, 'customer')));
  function person(known, label) {
    var m = waMatch_(t, known);
    if (m) return { v: m.name, isNew: 0 };
    var n = waRest_(t, 1);
    if (!n) return null;
    warn.push(label + ' جديد: «' + n + '» — يُضاف لأول مرة');
    return { v: n, isNew: 1 };
  }
  if (kind === 'sal') {
    var dz = waPick_(t, nums, 'dz'), pr = waPick_(t, nums, 'price'),
        ct = waPick_(t, nums, 'cost'), dl = waPick_(t, nums, 'deliv');
    if (dz === null) dz = waFree_(t, nums);
    if (pr === null) pr = waPick_(t, nums, 'usd');
    if (pr === null) pr = waFree_(t, nums);
    if (ct === null) ct = waFree_(t, nums);
    if (dz === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    var c1 = person(custs, 'زبون');
    if (!c1) return { ok: 0, err: 'لم أجد اسم الزبون بالرسالة' };
    rec.customer = c1.v; rec.dozens = dz;
    if (pr !== null) rec.price = pr;
    if (ct !== null) rec.cost = ct;
    if (dl !== null) rec.deliv = dl;
    title = 'بيعة';
    lines.push(['الزبون', rec.customer], ['الدزينات', dz]);
    if (pr !== null) { lines.push(['سعر الدزينة', '$' + pr], ['الإجمالي', '$' + wr2_(dz * pr)]); }
    else warn.push('لا يوجد سعر — ستُسجَّل البيعة دون مبلغ متفق عليه');
    if (ct !== null) lines.push(['كلفة الدزينة', '$' + ct]);
    if (dl !== null) lines.push(['المسلّم', dl + ' دزينة']);
  }
  else if (kind === 'pay') {
    var am = waPick_(t, nums, 'usd');
    if (am === null) am = waFree_(t, nums);
    if (am === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var c2 = person(custs, 'زبون');
    if (!c2) return { ok: 0, err: 'لم أجد اسم الزبون بالرسالة' };
    rec.customer = c2.v; rec.amount = am;
    var mth = waRest_(t); if (mth) rec.method = mth;
    title = 'دفعة من زبون';
    lines.push(['الزبون', rec.customer], ['المبلغ', '$' + am]);
    if (rec.method) lines.push(['طريقة القبض', rec.method]);
    if (c2.isNew) warn.push('لا توجد بيعات مسجّلة لهذا الزبون — سيصبح رصيده سالباً');
  }
  else if (kind === 'exp') {
    var ea = waPick_(t, nums, 'usd');
    if (ea === null) ea = waFree_(t, nums);
    if (ea === null) return { ok: 0, err: 'لم أجد المبلغ' };
    rec.amount = ea;
    var cm = waMatch_(t, opt.cats || []);
    if (cm) rec.cat = cm.name;
    rec.desc = waRest_(t) || rec.cat || 'مصروف';
    if (!rec.cat) {
      if (/خيط|خيوط/.test(wnrm_(rec.desc))) rec.cat = 'خيوط';
      else warn.push('بلا تصنيف — يُحتسب ضمن «غير مصنّف»');
    }
    title = 'مصروف بالدولار';
    lines.push(['البيان', rec.desc]);
    if (rec.cat) lines.push(['التصنيف', rec.cat]);
    lines.push(['المبلغ', '$' + ea]);
    if (rec.cat === 'خيوط')
      warn.push('يُسجَّل في المصاريف فقط — إذا أردت تسجيله في المستودع أيضاً فسجّله من صفحة المستودع');
  }
  else if (kind === 'syp') {
    var sa = waPick_(t, nums, 'syp'), rt = waPick_(t, nums, 'rate'), i3;
    if (sa === null || rt === null) {
      var free = [];
      for (i3 = 0; i3 < nums.length; i3++) if (!nums[i3].done) free.push(nums[i3]);
      free.sort(function (a, b) { return b.v - a.v; });
      /* أكبر رقم = المبلغ بالليرة، واللي بعده = سعر الصرف */
      if (sa === null && free.length) { sa = free[0].v; free[0].done = 1; waUse_(t, free[0].i); free.shift(); }
      if (rt === null && free.length && free[0].v > 1000) { rt = free[0].v; free[0].done = 1; waUse_(t, free[0].i); }
    }
    if (sa === null) return { ok: 0, err: 'لم أجد المبلغ بالليرة' };
    if (rt === null) rt = wnum_(opt.rate) || 13100;
    rec.amount = sa; rec.rate = rt;
    rec.desc = waRest_(t) || 'مصروف بالسوري';
    title = 'مصروف بالسوري';
    lines.push(['البيان', rec.desc], ['المبلغ', sa + ' ل.س'],
               ['سعر الدولار', rt], ['يعني', '$' + wr2_(sa / rt)]);
  }
  else if (kind === 'cap') {
    var ca = waPick_(t, nums, 'usd');
    if (ca === null) ca = waFree_(t, nums);
    if (ca === null) return { ok: 0, err: 'لم أجد المبلغ' };
    rec.amount = ca;
    var pm = waMatch_(t, waNames_(S.cap, 'partner'));
    if (pm) rec.partner = pm.name;
    else { var pn = waRest_(t, 1); if (pn) { rec.partner = pn; warn.push('شريك جديد: «' + pn + '»'); } }
    rec.from = rec.partner || 'رأس المال';
    title = 'دفعة رأس مال';
    if (rec.partner) lines.push(['الشريك', rec.partner]);
    lines.push(['المبلغ', '$' + ca]);
  }
  else if (kind === 'pri') {
    var pa = waPick_(t, nums, 'usd');
    if (pa === null) pa = waFree_(t, nums);
    if (pa === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var c3 = person(custs, 'زبون');
    if (!c3) return { ok: 0, err: 'لم أجد اسم الزبون' };
    rec = { customer: c3.v, amount: pa };
    title = 'ذمة خارجية';
    lines.push(['الزبون', rec.customer], ['المبلغ', '$' + pa]);
  }
  else if (kind === 'pack') {
    var dir = '', d1;
    for (d1 = 0; d1 < t.n; d1++) {
      if (wIn_(WA_DIR_OUT, wbare_(t.nrm[d1]))) { dir = 'تسليم للورشة'; break; }
      if (wIn_(WA_DIR_IN, wbare_(t.nrm[d1]))) { dir = 'استلام من الورشة'; break; }
    }
    if (!dir) return { ok: 0, err: 'لم أفهم إن كان تسليماً أم استلاماً — اكتب «تسليم امبلاج» أو «استلام امبلاج»' };
    var pd = waPick_(t, nums, 'dz');
    if (pd === null) pd = waFree_(t, nums);
    if (pd === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    var pp = waPick_(t, nums, 'price');
    if (pp === null) pp = waPick_(t, nums, 'usd');
    if (pp === null && dir === 'استلام من الورشة') pp = waFree_(t, nums);
    var sm = waMatch_(t, waNames_(S.pack, 'shop'));
    if (sm) rec.shop = sm.name;
    else {
      var sn = waRest_(t, 1);
      if (!sn) return { ok: 0, err: 'لم أجد اسم الورشة' };
      rec.shop = sn; warn.push('ورشة جديدة: «' + sn + '»');
    }
    rec.dir = dir; rec.dozens = pd;
    if (pp !== null) rec.price = pp;
    title = dir;
    lines.push(['الورشة', rec.shop], ['الدزينات', pd]);
    if (pp !== null) lines.push(['سعر امبلاج الدزينة', '$' + pp]);
    else if (dir === 'استلام من الورشة') warn.push('بلا سعر امبلاج — لن يُحتسب مستحقّ للورشة');
  }
  else if (kind === 'opay') {
    var oa = waPick_(t, nums, 'usd');
    if (oa === null) oa = waFree_(t, nums);
    if (oa === null) return { ok: 0, err: 'لم أجد المبلغ' };
    var obls = S.obl || [], names = [], k4;
    for (k4 = 0; k4 < obls.length; k4++) { if (obls[k4].title) names.push(obls[k4].title); }
    for (k4 = 0; k4 < obls.length; k4++) { if (obls[k4].party) names.push(obls[k4].party); }
    var om = waMatch_(t, waUniq_(names));
    if (!om) return { ok: 0, err: 'لم أعرف لأي التزام — اكتب اسم الالتزام أو الجهة' };
    var oid = null, oname = om.name;
    for (k4 = 0; k4 < obls.length; k4++)
      if (obls[k4].title === om.name || obls[k4].party === om.name) { oid = obls[k4].id; oname = obls[k4].title || om.name; break; }
    rec.oblId = oid; rec.amount = oa;
    var om2 = waRest_(t); if (om2) rec.method = om2;
    title = 'دفعة قسط';
    lines.push(['الالتزام', oname], ['المبلغ', '$' + oa]);
  }
  else if (kind === 'prod') {
    var qd = waPick_(t, nums, 'dz');
    if (qd === null) qd = waFree_(t, nums);
    if (qd === null) return { ok: 0, err: 'لم أجد عدد الدزينات' };
    rec.dir = 'إنتاج'; rec.dozens = qd;
    var kinds = ['رجالي','نسواني','ولادي'], lens = ['قصير','طويل'],
        cols = ['أسود','أبيض','كحلي','جينز','فواتح','رمادي','مشكّل'];
    var km = waMatch_(t, kinds); if (km) rec.kind = km.name;
    var lm = waMatch_(t, lens);  if (lm) rec.len = lm.name;
    var com = waMatch_(t, cols); if (com) rec.color = com.name;
    var wg = waPick_(t, nums, 'gram'); if (wg !== null) rec.weight = wg;
    title = 'دفعة إنتاج';
    lines.push(['الدزينات', qd]);
    if (rec.kind) lines.push(['النوع', rec.kind]);
    if (rec.len) lines.push(['الطول', rec.len]);
    if (rec.color) lines.push(['اللون', rec.color]);
  }
  if (waLeft_(nums) > 0) warn.push('هناك أرقام في الرسالة لم أستخدمها — تأكّد من الأرقام في الأسفل');
  return { ok: 1, key: kind, title: title, rec: rec, lines: lines, warn: warn, date: iso };
}
var WA_HELP = [
  'بيعة أبو علي 10 دزينة سعر 12 كلفة 8',
  'دفعة أبو علي 500 كاش',
  'مصروف كهرباء 40',
  'مصروف بالسوري أجور عمال 500000',
  'تسليم امبلاج 20 دزينة أبو سامر',
  'استلام امبلاج 20 دزينة أبو سامر سعر 0.5',
  'رأس مال 1000 من الشريك',
  'ملاحظة يجب شراء خيط أسود'
];
