'use strict';
/* ===== هسته محاسبه ===== */
function calc({R0, D0, D1, Fp, mode}) {
  const F = Fp / 100, V = 1 - F, ratio = D1 / D0;
  const eff = mode === 'floor' ? Math.max(1, ratio) : ratio;
  const fixed = R0 * F, variable = R0 * V * eff, R1 = fixed + variable;
  return {F, V, ratio, fixed, variable, R1, delta: R1 - R0, pct: (R1 / R0 - 1) * 100, fx: (ratio - 1) * 100};
}
if (typeof document === 'undefined') { module.exports = {calc}; } else { init(); }

function init() {
  /* ===== ابزارها ===== */
  const FA = '۰۱۲۳۴۵۶۷۸۹', $ = id => document.getElementById(id);
  const toFa = s => String(s).replace(/\d/g, d => FA[d]);
  const toEn = s => String(s).replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632)
    .replace(/[٬,،\s]/g, '').replace(/٫/g, '.');
  const num = s => { const t = toEn(s); return t === '' ? NaN : Number(t); };
  const fmt = n => toFa(Math.round(n).toLocaleString('en-US'));
  const fmtP = n => toFa(String(+Math.abs(n).toFixed(2))) + '٪';
  const T = n => fmt(n) + ' تومان';
  const dirP = n => Math.abs(n) < 0.005 ? 'بدون تغییر' : fmtP(n) + (n > 0 ? ' افزایش' : ' کاهش');
  const dirT = n => Math.round(Math.abs(n)) === 0 ? 'بدون تغییر' : T(Math.abs(n)) + (n > 0 ? ' افزایش' : ' کاهش');
  const cls = n => Math.abs(n) < 0.005 ? '' : n > 0 ? 'pos' : 'neg';
  const short = n => n >= 1e9 ? toFa(+(n / 1e9).toFixed(2)) + ' میلیارد' : n >= 1e6 ? toFa(+(n / 1e6).toFixed(1)) + ' میلیون' : fmt(n);
  const DEF = {r0: '1,000,000,000', d0: '100,000', d1: '150,000', fp: '50', vp: '50', mode: 'sym'};
  const KEY = 'rentCalc.v1';
  let state = {...DEF};
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  // دریافت اجاره منتقل‌شده از ماشین‌حساب دیگر
  let receivedTransfer = false;
  const transferParams = new URLSearchParams(window.location.search);
  const incomingRent = transferParams.get('rent');

  if (incomingRent !== null) {
    const value = Number(incomingRent);

    if (Number.isFinite(value) && value > 0) {
      state.r0 = Math.round(value).toLocaleString('en-US');
      receivedTransfer = true;
      // جلوگیری از اعمال مجدد انتقال هنگام بارگذاری دوباره صفحه
      transferParams.delete('rent');
      transferParams.delete('source');

      const remaining = transferParams.toString();
      const cleanUrl = window.location.pathname +
        (remaining ? '?' + remaining : '') +
        window.location.hash;

      window.history.replaceState({}, '', cleanUrl);
    }
  }



  $('today').textContent = 'تاریخ محاسبه: ' + new Intl.DateTimeFormat('fa-IR', {dateStyle: 'long'}).format(new Date());

  const money = el => {
    const raw = toEn(el.value).replace(/[^\d.]/g, ''), [i, ...f] = raw.split('.');
    el.value = (i ? Number(i).toLocaleString('en-US') : '') + (f.length ? '.' + f.join('') : '');
  };
  const setAll = () => {
    ['r0', 'd0', 'd1', 'fp', 'vp'].forEach(k => $(k).value = state[k]);
    document.querySelector(`input[name=mode][value=${state.mode}]`).checked = true;
  };

  /* ===== نمایش ===== */
  function render() {
    const R0 = num($('r0').value), D0 = num($('d0').value), D1 = num($('d1').value);
    const Fp = num($('fp').value), Vp = num($('vp').value), mode = state.mode;
    state = {r0: $('r0').value, d0: $('d0').value, d1: $('d1').value, fp: $('fp').value, vp: $('vp').value, mode};
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}

    document.querySelectorAll('#chips button').forEach(b => {
      const f = b.dataset.f, preset = ['50', '60', '70', '80'].includes(String(Fp));
      b.classList.toggle('on', f === 'custom' ? !preset : f === String(Fp));
    });

    const err = [];
    if (isNaN(R0)) err.push('اجاره ماهانه پایه را وارد کنید.'); else if (R0 <= 0) err.push('اجاره پایه باید بزرگ‌تر از صفر باشد.');
    if (isNaN(D0)) err.push('نرخ ارز مبنا را وارد کنید.'); else if (D0 <= 0) err.push('نرخ ارز مبنا باید بزرگ‌تر از صفر باشد.');
    if (isNaN(D1)) err.push('نرخ ارز جدید را وارد کنید.'); else if (D1 <= 0) err.push('نرخ ارز جدید باید بزرگ‌تر از صفر باشد.');
    if (isNaN(Fp) || isNaN(Vp)) err.push('درصد بخش ثابت یا متغیر را وارد کنید.');
    else if (Fp < 0 || Fp > 100 || Vp < 0 || Vp > 100) err.push('درصدها باید بین ۰ تا ۱۰۰ باشند.');
    const al = $('alert'); al.hidden = !err.length; al.innerHTML = err.join('<br>');

    if (err.length) {
      ['o-r1', 'o-delta', 'o-r0', 'o-fixed', 'o-var', 'o-d', 'o-p', 'o-fx'].forEach(i => $(i).textContent = '—');
      $('rows').innerHTML = ''; $('chart').innerHTML = ''; $('plain').textContent = ''; return;
    }
    const r = calc({R0, D0, D1, Fp, mode});
    $('o-r1').textContent = T(r.R1);
    $('o-delta').textContent = dirP(r.pct);
    document.querySelector('.hero').classList.toggle('up', r.delta > 0.5);
    $('o-r0').textContent = T(R0); $('o-fixed').textContent = T(r.fixed); $('o-var').textContent = T(r.variable);
    $('o-d').textContent = dirT(r.delta); $('o-p').textContent = dirP(r.pct); $('o-fx').textContent = dirP(r.fx);
    [['o-d', r.delta], ['o-p', r.delta], ['o-fx', r.fx]].forEach(([i, v]) => { $(i).className = cls(v); });

    const fa = toFa(+Fp.toFixed(2)), va = toFa(+Vp.toFixed(2));
    $('plain').textContent = `ابتدا ${fa}٪ از اجاره پایه (${T(r.fixed)}) را به‌عنوان بخش ثابت در نظر می‌گیریم. سپس ${va}٪ دیگر اجاره پایه را متناسب با نسبت نرخ ارز جدید به نرخ ارز مبنا` +
      (mode === 'floor' ? ' (و در صورت کاهش نرخ ارز، بدون پایین‌تر رفتن از مبلغ پایه)' : '') +
      ` تغییر می‌دهیم (${T(r.variable)}). مجموع این دو بخش، اجاره ماهانه جدید خواهد بود: ${T(r.R1)}.`;

    /* جدول سناریوها */
    const sc = [[0, 'نرخ ارز بدون تغییر'], [10, 'افزایش ۱۰ درصدی'], [20, 'افزایش ۲۰ درصدی'], [30, 'افزایش ۳۰ درصدی'],
      [50, 'افزایش ۵۰ درصدی'], [80, 'افزایش ۸۰ درصدی'], [100, 'افزایش ۱۰۰ درصدی'], [-10, 'کاهش ۱۰ درصدی'], [-20, 'کاهش ۲۰ درصدی']];
    $('rows').innerHTML = sc.map(([c, name]) => {
      const d = D0 * (1 + c / 100), s = calc({R0, D0, D1: d, Fp, mode});
      return `<tr><td>${name}</td><td>${fmt(d)}</td><td><b>${fmt(s.R1)}</b></td><td class="${cls(s.delta)}">${dirP(s.pct)}</td></tr>`;
    }).join('');

    drawChart(R0, D0, D1, Fp, mode, r);
  }

  function drawChart(R0, D0, D1, Fp, mode, cur) {
    const W = 640, H = 280, L = 70, Rr = 20, Tp = 16, B = 40, xs = [];
    for (let c = -30; c <= 100; c += 5) xs.push(c);
    const ys = xs.map(c => calc({R0, D0, D1: D0 * (1 + c / 100), Fp, mode}).R1);
    const lo = Math.min(...ys, R0) * 0.97, hi = Math.max(...ys, R0) * 1.03;
    const X = c => L + (c + 30) / 130 * (W - L - Rr), Y = v => Tp + (1 - (v - lo) / (hi - lo)) * (H - Tp - B);
    const path = xs.map((c, i) => (i ? 'L' : 'M') + X(c).toFixed(1) + ' ' + Y(ys[i]).toFixed(1)).join('');
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, y = Y(v);
      g += `<line x1="${L}" x2="${W - Rr}" y1="${y}" y2="${y}" stroke="#e3e8ef"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${short(v)}</text>`; }
    [-30, 0, 50, 100].forEach(c => g += `<text x="${X(c)}" y="${H - 14}" text-anchor="middle">${c > 0 ? '+' : ''}${c}%</text>`);
    const fx = Math.max(-30, Math.min(100, cur.fx));
    g += `<line x1="${X(0)}" x2="${X(0)}" y1="${Tp}" y2="${H - B}" stroke="#e3e8ef" stroke-dasharray="3 3"/>` +
      `<line x1="${L}" x2="${W - Rr}" y1="${Y(R0)}" y2="${Y(R0)}" stroke="#98a2b3" stroke-width="2" stroke-dasharray="6 4"/>` +
      `<path d="${path}" fill="none" stroke="#0f8a5f" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="${X(fx)}" cy="${Y(cur.R1)}" r="6" fill="#12284c" stroke="#fff" stroke-width="2"/>`;
    $('chart').innerHTML = g;
  }

  /* ===== رویدادها ===== */
  document.querySelectorAll('.money').forEach(el => el.addEventListener('input', () => { money(el); render(); }));
  const pct = (a, b) => () => { const v = num($(a).value);
    $(a).value = toEn($(a).value).replace(/[^\d.]/g, '');
    $(b).value = isNaN(v) ? '' : String(+(100 - v).toFixed(2)); render(); };
  $('fp').addEventListener('input', pct('fp', 'vp'));
  $('vp').addEventListener('input', pct('vp', 'fp'));
  $('chips').addEventListener('click', e => { const f = e.target.dataset.f; if (!f) return;
    if (f === 'custom') { $('fp').focus(); $('fp').select(); return; }
    $('fp').value = f; $('vp').value = String(100 - f); render(); });
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => { state.mode = r.value; render(); }));
  $('reset').onclick = () => { state = {...DEF}; setAll(); render(); };
  $('print').onclick = () => window.print();
  $('copy').onclick = async () => {
    if ($('alert').hidden === false) return;
    const t = ['محاسبه تعدیل اجاره', $('today').textContent,
      'روش: ' + (state.mode === 'floor' ? 'عدم کاهش اجاره پایه' : 'محاسبه متقارن'),
      `سهم ثابت: ${toFa($('fp').value)}٪ — سهم متغیر: ${toFa($('vp').value)}٪`,
      `نرخ ارز مبنا: ${$('d0').value && toFa($('d0').value)} — نرخ ارز جدید: ${toFa($('d1').value)} تومان`,
      'اجاره پایه: ' + $('o-r0').textContent, 'بخش ثابت: ' + $('o-fixed').textContent, 'بخش متغیر: ' + $('o-var').textContent,
      'اجاره جدید: ' + $('o-r1').textContent, 'تغییر: ' + $('o-d').textContent + ' (' + $('o-p').textContent + ')',
      'تغییر نرخ ارز: ' + $('o-fx').textContent].join('\n');
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
    $('copy').textContent = 'کپی شد ✓'; setTimeout(() => $('copy').textContent = 'کپی نتیجه', 1500);
  };

  setAll();
render();

if (receivedTransfer) {
  const notice = $('transferNotice');
  if (notice) {
    notice.hidden = false;
    setTimeout(() => {
      notice.hidden = true;
    }, 3000);
  }
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}
}
