'use strict';

/* ---------- توابع محاسباتی مستقل ---------- */

/* ---------- توابع محاسباتی مستقل ---------- */

function calc({ R0, D0, D1, Fp = 50, mode = 'sym' } = {}) {
  if (
    !Number.isFinite(R0) || R0 < 0 ||
    !Number.isFinite(D0) || D0 <= 0 ||
    !Number.isFinite(D1) || D1 < 0 ||
    !Number.isFinite(Fp) || Fp < 0 || Fp > 100 ||
    !['sym', 'floor'].includes(mode)
  ) {
    throw new Error('مقادیر ورودی معتبر نیستند');
  }

  const ratio = D1 / D0;

  if (!Number.isFinite(ratio)) {
    throw new Error('نسبت شاخص‌ها معتبر نیست');
  }

  let R1 = R0 * (Fp / 100 + (1 - Fp / 100) * ratio);

  if (!Number.isFinite(R1)) {
    throw new Error('نتیجه محاسبه خارج از محدوده معتبر است');
  }

  if (mode === 'floor' && ratio < 1) {
    R1 = R0;
  }

  return {
    R1,
    delta: R1 - R0,
    pct: R0 ? (R1 - R0) / R0 * 100 : 0,
    fx: (ratio - 1) * 100
  };
}

function split(total, n, unit = 1000) {
  if (
    !Number.isFinite(total) || total < 0 ||
    !Number.isInteger(n) || n < 1 ||
    !Number.isFinite(unit) || unit <= 0
  ) {
    throw new Error('مقادیر تقسیم معتبر نیستند');
  }

  const units = Math.floor(total / unit);
  const left = total - units * unit;
  const q = Math.floor(units / n);
  const x = units % n;

  return {
    shares: Array.from(
      { length: n },
      (_, i) => (q + (i < x ? 1 : 0)) * unit
    ),
    left
  };
}

function indexChange(oldValue, newValue) {
  if (
    !Number.isFinite(oldValue) || oldValue <= 0 ||
    !Number.isFinite(newValue) || newValue < 0
  ) {
    throw new Error('مقدار شاخص باید معتبر باشد');
  }

  return (newValue / oldValue - 1) * 100;
}

function applyPercent(amount, percent) {
  if (
    !Number.isFinite(amount) || amount < 0 ||
    !Number.isFinite(percent) || percent < -100
  ) {
    throw new Error('مبلغ یا درصد تغییر معتبر نیست');
  }

  const result = amount * (1 + percent / 100);

  if (!Number.isFinite(result)) {
    throw new Error('نتیجه محاسبه خارج از محدوده معتبر است');
  }

  return result;
}

function compoundInflation(amount, rates) {
  if (!Array.isArray(rates) || !rates.every(Number.isFinite)) {
    throw new Error('نرخ‌های سالانه معتبر نیستند');
  }

  return rates.reduce(
    (value, rate) => applyPercent(value, rate),
    amount
  );
}

function calculateAmounts(
  deposit,
  rent,
  depositPercent,
  rentPercent,
  depositOn = true,
  rentOn = true
) {
  if (
    !Number.isFinite(deposit) || deposit < 0 ||
    !Number.isFinite(rent) || rent < 0
  ) {
    throw new Error('مبلغ پایه معتبر نیست');
  }

  return {
    deposit: depositOn
      ? applyPercent(deposit, depositPercent)
      : deposit,

    rent: rentOn
      ? applyPercent(rent, rentPercent)
      : rent
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { calc, split, indexChange, applyPercent, compoundInflation };
}

/* ---------- رابط کاربری ---------- */
function init() {
  const $ = id => document.getElementById(id);
  const normalizeDigits = value => String(value)
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const number = id => {
    const raw = normalizeDigits($(id)?.value || '').replace(/,/g, '').replace(/[^\d.-]/g, '');
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  };
  const checked = id => Boolean($(id)?.checked);
  const money = value => `${Math.round(value).toLocaleString('en-US')} تومان`;
  const percentText = value => `${value > 0 ? '+' : ''}${Number(value).toFixed(2)}٪`;
  const amountInputs = ['baseDeposit','baseRent','dollarOld','dollarNew','propertyOld','propertyNew','selectedDepositText'];

  function formatAmountInput(input) {
    const cursor = input.selectionStart ?? input.value.length;
    const before = normalizeDigits(input.value.slice(0, cursor));
    const digitsBefore = before.replace(/\D/g, '').length;
    const digits = normalizeDigits(input.value).replace(/\D/g, '');
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    input.value = formatted;
    let position = 0, count = 0;
    while (position < formatted.length && count < digitsBefore) {
      if (/\d/.test(formatted[position])) count++;
      position++;
    }
    input.setSelectionRange(position, position);
  }

  let results = {};
  let activeTab = 'dollar';
  let lastOwnerText = '';
  const names = { dollar:'دلار', inflation:'تورم', property:'قیمت ملک', fixed:'درصد ثابت', combined:'روش ترکیبی' };

  const STORAGE_KEY = 'advancedCalc.v1';
  const validTabs = ['dollar','inflation','property','fixed','combined','compare','exchange','owners'];
  let savedInflationRates = {};
  let savedFixedRentRates = {};
  let savedFixedDepositRates = {};
  let savedOwners = { names: [], percentages: [] };

  function readSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function restoreState() {
    const saved = readSavedState();
    if (!saved || typeof saved !== 'object') return;

    if (saved.controls && typeof saved.controls === 'object') {
      Object.entries(saved.controls).forEach(([id, value]) => {
        const input = $(id);
        if (!input || typeof value !== 'object' || value === null) return;

        if (input.type === 'checkbox') input.checked = Boolean(value.checked);
        else if ('value' in value) input.value = value.value;
      });
    }

    if (saved.ownerMode === 'equal' || saved.ownerMode === 'custom') {
      const radio = document.querySelector(`input[name="ownerMode"][value="${saved.ownerMode}"]`);
      if (radio) radio.checked = true;
    }

    if (saved.activeTab && validTabs.includes(saved.activeTab)) {
      activeTab = saved.activeTab;
    }

    savedInflationRates = saved.inflationRates || {};
    savedFixedRentRates = saved.fixedRentRates || {};
    savedFixedDepositRates = saved.fixedDepositRates || {};

    if (saved.owners && typeof saved.owners === 'object') {
      savedOwners = {
        names: Array.isArray(saved.owners.names) ? saved.owners.names : [],
        percentages: Array.isArray(saved.owners.percentages) ? saved.owners.percentages : []
      };
    }
  }

  function saveState() {
    try {
      const controls = {};

      document.querySelectorAll('input[id], select[id], textarea[id]').forEach(input => {
        if (
          input.classList.contains('inflation-rate') ||
          input.classList.contains('fixed-rent-rate') ||
          input.classList.contains('fixed-deposit-rate') ||
          input.classList.contains('owner-name') ||
          input.classList.contains('owner-percent')
        ) return;

        controls[input.id] = input.type === 'checkbox'
          ? { checked: input.checked }
          : { value: input.value };
      });

      const ownerNames = [...document.querySelectorAll('.owner-name')].map(x => x.value);
      const ownerPercentages = [...document.querySelectorAll('.owner-percent')].map(x => x.value);

      if (ownerNames.length || ownerPercentages.length) {
        savedOwners = { names: ownerNames, percentages: ownerPercentages };
      }

      const state = {
        controls,
        activeTab,
        ownerMode: getOwnerMode(),
        inflationRates: preserveRows($('inflationYears'), '.inflation-rate', 'year'),
        fixedRentRates: preserveRows($('fixedYears'), '.fixed-rent-rate', 'year'),
        fixedDepositRates: preserveRows($('fixedYears'), '.fixed-deposit-rate', 'year'),
        owners: savedOwners
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('ذخیره اطلاعات ماشینحساب انجام نشد:', error);
    }
  }

  function showResult(id, result) {
    const el = $(id);
    if (!el) return;
    el.innerHTML = `<div class="cards">
      <div><small>رهن پیشنهادی</small><b>${money(result.deposit)}</b></div>
      <div><small>اجاره ماهانه پیشنهادی</small><b>${money(result.rent)}</b></div>
      <div><small>تغییر رهن</small><b>${percentText(result.depositPercent)}</b></div>
      <div><small>تغییر اجاره</small><b>${percentText(result.rentPercent)}</b></div>
    </div>`;
  }
  function getBase() { return { deposit:number('baseDeposit'), rent:number('baseRent') }; }

  function calculateDollar(base) {
    const percent = checked('dollarDirect') ? number('dollarPercent') : indexChange(number('dollarOld'), number('dollarNew'));
    const depositOn = checked('dollarDepositOn'), rentOn = checked('dollarRentOn');
    return { ...calculateAmounts(base.deposit,base.rent,percent,percent,depositOn,rentOn),
      depositPercent:depositOn?percent:0, rentPercent:rentOn?percent:0, indexPercent:percent };
  }
  function calculateInflation(base) {
    const rates = [...document.querySelectorAll('.inflation-rate')].map(input => Number(input.value));
    const depositOn = checked('inflationDepositOn'), rentOn = checked('inflationRentOn');
    const deposit = depositOn ? compoundInflation(base.deposit,rates) : base.deposit;
    const rent = rentOn ? compoundInflation(base.rent,rates) : base.rent;
    return { deposit,rent, depositPercent:base.deposit?(deposit/base.deposit-1)*100:0, rentPercent:base.rent?(rent/base.rent-1)*100:0 };
  }
  function calculateProperty(base) {
    const percent = checked('propertyDirect') ? number('propertyPercent') : indexChange(number('propertyOld'),number('propertyNew'));
    const depositOn = checked('propertyDepositOn'), rentOn = checked('propertyRentOn');
    return { ...calculateAmounts(base.deposit,base.rent,percent,percent,depositOn,rentOn),
      depositPercent:depositOn?percent:0, rentPercent:rentOn?percent:0, indexPercent:percent };
  }
  function calculateFixed(base) {
    const rentRates = [...document.querySelectorAll('.fixed-rent-rate')].map(x => Number(x.value));
    const depositRates = [...document.querySelectorAll('.fixed-deposit-rate')].map(x => Number(x.value));
    const rent = compoundInflation(base.rent,rentRates), deposit = compoundInflation(base.deposit,depositRates);
    return { deposit,rent, depositPercent:base.deposit?(deposit/base.deposit-1)*100:0, rentPercent:base.rent?(rent/base.rent-1)*100:0 };
  }
  function calculateCombined(base) {
    const weight = number('combinedFixedWeight');
    if (weight < 0 || weight > 100) throw new Error('سهم عامل ثابت باید بین صفر تا ۱۰۰ باشد');
    const index = number('combinedIndex');
    const rentPercent = (number('combinedRentFixed')*weight + index*(100-weight))/100;
    const depositPercent = (number('combinedDepositFixed')*weight + index*(100-weight))/100;
    return { deposit:applyPercent(base.deposit,depositPercent), rent:applyPercent(base.rent,rentPercent), depositPercent,rentPercent };
  }
  const calculators = { dollar:calculateDollar, inflation:calculateInflation, property:calculateProperty, fixed:calculateFixed, combined:calculateCombined };

  /* ---------- انتقال به ماشین‌حساب ثابت و متغیر ---------- */

const variableCalculatorUrl = new URL('../', window.location.href).href;


function getTransferMethod() {
  if (names[activeTab]) return activeTab;

  if (activeTab === 'exchange') {
    return $('exchangeMethod').value;
  }

  if (activeTab === 'owners') {
    return $('ownerMethod').value;
  }

  return null;
}

function openTransferDialog() {
  const key = getTransferMethod();

  if (!key) {
    alert('برای انتقال مبلغ، ابتدا یکی از روش‌های محاسبه را انتخاب کنید.');
    return;
  }

  const result = results[key];

  if (!result || !Number.isFinite(result.rent) || result.rent <= 0) {
    alert('ابتدا یک مبلغ اجاره معتبر محاسبه کن.');
    return;
  }

  $('transferMethodName').textContent = names[key];
  $('transferRent').textContent = money(result.rent);

  $('transferDialog').showModal();
}

  function openVariableCalculator(transfer) {
  const key = getTransferMethod();
  const url = new URL(variableCalculatorUrl);

  if (transfer) {
    const result = results[key];

    url.searchParams.set('rent', String(Math.round(result.rent)));
    url.searchParams.set('source', names[key]);
  }

 
  window.open(url.toString(), '_blank');
}


  function calculateAll() {
    const base = getBase();
    if (base.deposit < 0 || base.rent < 0) throw new Error('مبالغ پایه نمی‌توانند منفی باشند');
    for (const [key, fn] of Object.entries(calculators)) {
      results[key] = fn(base);
      showResult(`result-${key}`,results[key]);
    }
    renderComparison();
    renderSummary();
    updateExchange();
    renderOwners();
  }
  function renderComparison() {
    $('comparisonResults').innerHTML = `<div class="table-wrap"><table><thead><tr><th>روش</th><th>رهن پیشنهادی</th><th>اجاره ماهانه</th></tr></thead><tbody>
      ${Object.entries(results).map(([key,r])=>`<tr><td>${names[key]}</td><td>${money(r.deposit)}</td><td>${money(r.rent)}</td></tr>`).join('')}
    </tbody></table></div>`;
  }
  function renderSummary() {
    const result = results[activeTab];
    if (!result || !names[activeTab]) return;
    $('mainSummary').innerHTML = `<p><b>روش انتخابی: ${names[activeTab]}</b></p><div class="cards">
      <div><small>رهن نهایی</small><b>${money(result.deposit)}</b></div>
      <div><small>اجاره ماهانه نهایی</small><b>${money(result.rent)}</b></div>
    </div>`;
  }

  function preserveRows(container, selector, keyAttr) {
    const values = {};
    container.querySelectorAll(selector).forEach(input => values[input.dataset[keyAttr]] = input.value);
    return values;
  }
  function buildInflationRows() {
    const start = Math.floor(number('baseYear')), end = Math.floor(number('inflationEnd')), el = $('inflationYears');
    const old = { ...savedInflationRates, ...preserveRows(el,'.inflation-rate','year') };
    if (!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>100) {
      el.innerHTML='<p class="alert">سال شروع و پایان را بررسی کن. فاصله نباید بیشتر از ۱۰۰ سال باشد.</p>'; safeCalculate(); return;
    }
    if (end===start) { el.innerHTML='<p class="note">سال شروع و پایان یکسان است؛ تغییری اعمال نمی‌شود.</p>'; safeCalculate(); return; }
    el.innerHTML=`<div class="grid year-grid">${Array.from({length:end-start},(_,i)=>{
      const year=start+i+1; return `<label>نرخ تورم از ${year-1} به ${year} (درصد)
        <input class="inflation-rate" data-year="${year}" type="number" step="0.1" value="${old[year]??0}"></label>`;
    }).join('')}</div>`;
    el.querySelectorAll('input').forEach(x=>x.addEventListener('input',safeCalculate));
    safeCalculate();
  }
  function buildFixedRows() {
    const start=Math.floor(number('baseYear')), end=Math.floor(number('fixedEnd')), el=$('fixedYears');
    const oldRent={ ...savedFixedRentRates }, oldDeposit={ ...savedFixedDepositRates };
    el.querySelectorAll('.fixed-rent-rate').forEach(x=>oldRent[x.dataset.year]=x.value);
    el.querySelectorAll('.fixed-deposit-rate').forEach(x=>oldDeposit[x.dataset.year]=x.value);
    if (!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>100) {
      el.innerHTML='<p class="alert">سال شروع و مقصد را بررسی کن. فاصله نباید بیشتر از ۱۰۰ سال باشد.</p>'; safeCalculate(); return;
    }
    if (end===start) { el.innerHTML='<p class="note">سال شروع و مقصد یکسان است؛ تغییری اعمال نمی‌شود.</p>'; safeCalculate(); return; }
    el.innerHTML=`<div class="grid year-grid">${Array.from({length:end-start},(_,i)=>{
      const from=start+i,to=from+1; return `<div class="year-card"><h3>از سال ${from} به ${to}</h3>
        <div class="grid two"><label>درصد تغییر اجاره<input class="fixed-rent-rate" data-year="${to}" type="number" step="0.1" value="${oldRent[to]??0}"></label>
        <label>درصد تغییر رهن<input class="fixed-deposit-rate" data-year="${to}" type="number" step="0.1" value="${oldDeposit[to]??0}"></label></div></div>`;
    }).join('')}</div>`;
    el.querySelectorAll('input').forEach(x=>x.addEventListener('input',safeCalculate));
    safeCalculate();
  }

  function updateExchange() {
    if (!results.dollar) return;
    const key=$('exchangeMethod').value, result=results[key], rate=number('exchangeRate');
    if (!result || rate<=0) {
      $('exchangeSource').innerHTML='<p class="alert">نرخ تبدیل باید بیشتر از صفر باشد.</p>';
      $('exchangeResults').innerHTML=''; return;
    }
    const full=result.deposit+(result.rent*100/rate);
    const slider=$('selectedDeposit'), step=number('exchangeStep')*1000000;
    slider.max=Math.max(0,Math.floor(full)); slider.step=step;
    let selected=number('selectedDeposit');
    if (!selected || selected>full) selected=Math.min(full,number('selectedDepositText'));
    selected=Math.max(0,Math.min(full,selected));
    slider.value=selected;
    $('selectedDepositText').value=Math.round(selected).toLocaleString('en-US');
    $('exchangeSource').innerHTML=`<div class="source-summary-inner"><b>مبنای انتخاب‌شده: ${names[key]}</b><span>رهن: ${money(result.deposit)}</span><span>اجاره: ${money(result.rent)}</span></div>`;
    const rent=(full-selected)*rate/100;
    $('exchangeResults').innerHTML=`<div class="cards">
      <div><small>رهن کامل معادل</small><b>${money(full)}</b></div>
      <div><small>رهن انتخابی</small><b>${money(selected)}</b></div>
      <div><small>اجاره ماهانه معادل</small><b>${money(rent)}</b></div>
    </div>`;
  }

  function getOwnerMode() { return document.querySelector('input[name="ownerMode"]:checked')?.value || 'equal'; }
  function defaultPercentages(count) {
    const each=Math.floor((100/count)*100)/100;
    const values=Array(count).fill(each);
    values[count-1]=Number((100-values.slice(0,-1).reduce((a,b)=>a+b,0)).toFixed(2));
    return values;
  }
  function buildOwnerRows(reset=false) {
    const count=Math.floor(number('ownerCount')), el=$('ownerRows');
    if(count<1||count>200) { el.innerHTML='<p class="alert error">تعداد مالکان باید بین ۱ تا ۲۰۰ باشد.</p>'; $('ownerResults').innerHTML=''; return; }
    const oldNames=[...savedOwners.names], oldPcts=[...savedOwners.percentages];
    el.querySelectorAll('.owner-name').forEach(x=>oldNames[Number(x.dataset.index)]=x.value);
    el.querySelectorAll('.owner-percent').forEach(x=>oldPcts[Number(x.dataset.index)]=x.value);
    const pcts=defaultPercentages(count);
    if(getOwnerMode()==='equal') { el.innerHTML='<p class="note">در این حالت سهم همه مالکان یکسان است.</p>'; renderOwners(); return; }
    el.innerHTML=`<div class="owner-editor"><div class="owner-editor-head"><b>نام و درصد سهم مالکان</b><span>مجموع درصدها باید ۱۰۰٪ باشد.</span></div>
      <div class="owner-grid">${Array.from({length:count},(_,i)=>`<div class="owner-row">
        <label>نام مالک ${i+1}<input class="owner-name" data-index="${i}" type="text" maxlength="60" value="${reset?'':(oldNames[i]??`مالک ${i+1}`)}"></label>
        <label>درصد سهم<input class="owner-percent" data-index="${i}" type="number" min="0" max="100" step="0.01" value="${reset?pcts[i]:(oldPcts[i]??pcts[i])}"></label>
      </div>`).join('')}</div></div>`;
    el.querySelectorAll('input').forEach(x=>x.addEventListener('input',renderOwners));
    renderOwners();
  }
  function allocateByPercent(total, percentages, unit=1000) {
    const totalUnits=Math.floor(total/unit), left=total-totalUnits*unit;
    const raw=percentages.map(p=>totalUnits*p/100);
    const base=raw.map(Math.floor);
    let remaining=totalUnits-base.reduce((a,b)=>a+b,0);
    const order=raw.map((v,i)=>({i,frac:v-Math.floor(v)})).sort((a,b)=>b.frac-a.frac);
    for(let i=0;i<remaining;i++) base[order[i%order.length].i]++;
    return {shares:base.map(v=>v*unit),left};
  }
  function renderOwners() {
    const el=$('ownerResults'); if(!el) return;
    const key=$('ownerMethod').value, result=results[key], count=Math.floor(number('ownerCount'));
    if(!result||count<1||count>200) { el.innerHTML='<p class="alert error">تعداد مالکان باید بین ۱ تا ۲۰۰ باشد.</p>'; return; }
    const mode=getOwnerMode();
    let percentages, ownerNames;
    if(mode==='custom') {
      const inputs=[...document.querySelectorAll('.owner-percent')];
      if(inputs.length!==count) { buildOwnerRows(); return; }
      percentages=inputs.map(x=>Number(x.value));
      const total=percentages.reduce((a,b)=>a+b,0);
      if(percentages.some(x=>!Number.isFinite(x)||x<0||x>100)||Math.abs(total-100)>0.001) {
        el.innerHTML=`<p class="alert error">مجموع درصد سهم‌ها در حال حاضر ${total.toFixed(2)}٪ است. برای نمایش تقسیم، مجموع باید دقیقاً ۱۰۰٪ باشد.</p>`;
        lastOwnerText=''; return;
      }
      ownerNames=[...document.querySelectorAll('.owner-name')].map((x,i)=>x.value.trim()||`مالک ${i+1}`);
    } else {
      percentages=Array(count).fill(100/count);
      ownerNames=Array.from({length:count},(_,i)=>`مالک ${i+1}`);
    }
    const deposit=mode==='equal'?split(result.deposit,count):allocateByPercent(result.deposit,percentages);
    const rent=mode==='equal'?split(result.rent,count):allocateByPercent(result.rent,percentages);
    const rows=(data,title)=>`<h3>${title}</h3><div class="table-wrap"><table class="owner-table"><thead><tr><th>مالک</th><th>درصد سهم</th><th>مبلغ</th></tr></thead><tbody>
      ${data.shares.map((v,i)=>`<tr><td>${escapeHtml(ownerNames[i])}</td><td>${percentages[i].toFixed(2)}٪</td><td>${money(v)}</td></tr>`).join('')}</tbody></table></div>
      <p class="note">باقی‌مانده کمتر از ۱۰۰۰ تومان: ${money(data.left)}</p>`;
    el.innerHTML=`<div class="owner-total"><b>روش محاسبه: ${names[key]}</b><span>${mode==='equal'?'تقسیم مساوی':'تقسیم درصدی'}</span></div>
      ${rows(deposit,'تقسیم رهن')}${rows(rent,'تقسیم اجاره ماهانه')}`;
    lastOwnerText=`تقسیم بین مالکان | روش: ${names[key]} | حالت: ${mode==='equal'?'مساوی':'درصدی'}\n\nرهن:\n${deposit.shares.map((v,i)=>`${ownerNames[i]} (${percentages[i].toFixed(2)}٪): ${money(v)}`).join('\n')}\nباقی‌مانده: ${money(deposit.left)}\n\nاجاره ماهانه:\n${rent.shares.map((v,i)=>`${ownerNames[i]} (${percentages[i].toFixed(2)}٪): ${money(v)}`).join('\n')}\nباقی‌مانده: ${money(rent.left)}`;
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function activateTab(tab) {
    activeTab=tab;
    document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
    document.querySelectorAll('.method-panel').forEach(p=>p.hidden=p.id!==`panel-${tab}`);
    $('summarySection').hidden=['compare','exchange','owners'].includes(tab);
    renderSummary();
    if(tab==='owners') { buildOwnerRows(); renderOwners(); }
    if(tab==='exchange') updateExchange();
    saveState();
  }
  function safeCalculate() {
    try {
      document.querySelectorAll('.alert.error').forEach(el=>{ if(!el.closest('#ownerResults')) el.remove(); });
      calculateAll();
    } catch(error) {
      const panel=$(`panel-${activeTab}`);
      if(panel) {
        let alert=panel.querySelector('.alert.error');
        if(!alert) { alert=document.createElement('p'); alert.className='alert error'; panel.appendChild(alert); }
        alert.textContent=error.message;
      }
    }
  }

  document.querySelectorAll('.tab').forEach(button=>button.addEventListener('click',()=>activateTab(button.dataset.tab)));
  $('dollarDirect').addEventListener('change',()=>{ $('dollarPercent').disabled=!checked('dollarDirect'); safeCalculate(); });
  $('propertyDirect').addEventListener('change',()=>{ $('propertyPercent').disabled=!checked('propertyDirect'); safeCalculate(); });
  $('buildInflation').addEventListener('click',buildInflationRows);
  $('buildFixed').addEventListener('click',buildFixedRows);
  $('baseYear').addEventListener('change',()=>{buildInflationRows();buildFixedRows();});
  $('inflationEnd').addEventListener('change',buildInflationRows);
  $('fixedEnd').addEventListener('change',buildFixedRows);



  $('openVariableCalculator').addEventListener('click', openTransferDialog);

  $('transferYes').addEventListener('click', () => {
    $('transferDialog').close();
    openVariableCalculator(true);
  });

  $('transferNo').addEventListener('click', () => {
    $('transferDialog').close();
    openVariableCalculator(false);
  });



  amountInputs.forEach(id=>{
    const input=$(id); if(!input) return;
    formatAmountInput(input);
    input.addEventListener('input',()=>{formatAmountInput(input); if(id==='selectedDepositText') syncSliderFromText(); else safeCalculate();});
  });
  document.querySelectorAll('input').forEach(input=>{
    if(!amountInputs.includes(input.id)&&!input.classList.contains('inflation-rate')&&!input.classList.contains('fixed-rent-rate')&&!input.classList.contains('fixed-deposit-rate')&&!input.classList.contains('owner-name')&&!input.classList.contains('owner-percent')) {
      input.addEventListener('input',safeCalculate); input.addEventListener('change',safeCalculate);
    }
  });
  $('ownerCount').addEventListener('change',()=>buildOwnerRows(true));
  $('ownerMethod').addEventListener('change',renderOwners);
  document.querySelectorAll('input[name="ownerMode"]').forEach(x=>x.addEventListener('change',()=>buildOwnerRows(true)));
  ['exchangeMethod','exchangeRate','exchangeStep'].forEach(id=>$(id).addEventListener('input',updateExchange));
  $('selectedDeposit').addEventListener('input',()=>{
    $('selectedDepositText').value=Math.round(number('selectedDeposit')).toLocaleString('en-US'); updateExchange();
  });
  function syncSliderFromText() {
    const value=number('selectedDepositText');
    $('selectedDeposit').value=Math.min(value,Number($('selectedDeposit').max)||value);
    updateExchange();
  }
  $('copyResults').addEventListener('click',async()=>{
    const lines=Object.entries(results).map(([key,r])=>`${names[key]}: رهن ${money(r.deposit)}، اجاره ${money(r.rent)}`);
    try { await navigator.clipboard.writeText(lines.join('\n')); $('copyResults').textContent='کپی شد'; }
    catch { $('copyResults').textContent='کپی انجام نشد'; }
  });
  $('copyOwnerResults').addEventListener('click',async()=>{
    if(!lastOwnerText) { $('copyOwnerResults').textContent='ابتدا درصدها را اصلاح کن'; return; }
    try { await navigator.clipboard.writeText(lastOwnerText); $('copyOwnerResults').textContent='کپی شد'; }
    catch { $('copyOwnerResults').textContent='کپی انجام نشد'; }
  });
  $('printSummary').addEventListener('click',()=>window.print());
  $('printResults').addEventListener('click',()=>window.print());

  restoreState();
  buildInflationRows(); buildFixedRows();
  safeCalculate();
  activateTab(activeTab);
  document.addEventListener('input', saveState);
  document.addEventListener('change', saveState);
  window.addEventListener('pagehide', saveState);
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
}
if(typeof document!=='undefined') document.addEventListener('DOMContentLoaded',init);



