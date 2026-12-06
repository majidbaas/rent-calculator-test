
// اجرا: node tests.js
const assert = require('assert');
const {
  calc,
  split,
  indexChange,
  applyPercent,
  compoundInflation
} = require('./script.js');

// بررسی تقسیم مبلغ
const check = (total, n, expLeft = 0) => {
  const { shares, left } = split(total, n);

  assert.strictEqual(shares.length, n);
  assert(shares.every(s => s % 1000 === 0), 'مضرب ۱۰۰۰');
  assert(
    Math.max(...shares) - Math.min(...shares) <= 1000,
    'اختلاف حداکثر ۱۰۰۰'
  );
  assert.strictEqual(left, expLeft);
  assert.strictEqual(
    shares.reduce((a, b) => a + b, 0) + left,
    total,
    'مجموع دقیق'
  );

  console.log('OK تقسیم:', n, 'مالک، مبلغ', total.toLocaleString('en-US'));
};

// بررسی اینکه ورودی نامعتبر خطا ایجاد کند
const mustThrow = (fn, description) => {
  assert.throws(fn, Error, description);
  console.log('OK اعتبارسنجی:', description);
};

// تقسیم مبالغ
const R1 = Math.round(
  calc({
    R0: 1e9,
    D0: 1e5,
    D1: 1.5e5,
    Fp: 50,
    mode: 'sym'
  }).R1
);

check(R1, 2);
check(R1, 3);
check(R1, 5);
check(1000000000, 3);
check(1000003500, 5, 500);
check(999, 3, 999);
check(7000, 10);

// محاسبات اصلی
assert.strictEqual(
  calc({ R0: 1000, D0: 100, D1: 150, Fp: 50 }).R1,
  1250
);

assert.strictEqual(indexChange(100, 150), 50);
assert.strictEqual(applyPercent(1000, 20), 1200);
assert.strictEqual(applyPercent(1000, -100), 0);
assert.strictEqual(
  compoundInflation(1000, [10, 10]),
  1210
);

console.log('OK محاسبات معتبر');

// ورودی‌های نامعتبر calc
mustThrow(() => calc({ R0: NaN, D0: 100, D1: 150 }));
mustThrow(() => calc({ R0: 1000, D0: Infinity, D1: 150 }));
mustThrow(() => calc({ R0: 1000, D0: 100, D1: 150, Fp: 101 }));
mustThrow(() => calc({ R0: 1000, D0: 100, D1: 150, Fp: -1 }));
mustThrow(() => calc({ R0: 1000, D0: 100, D1: 150, mode: 'wrong' }));

// ورودی‌های نامعتبر split
mustThrow(() => split(1000, 2, 0));
mustThrow(() => split(1000, 2, -100));
mustThrow(() => split(Infinity, 2));
mustThrow(() => split(1000, 0));

// ورودی‌های نامعتبر شاخص
mustThrow(() => indexChange(0, 100));
mustThrow(() => indexChange(100, NaN));
mustThrow(() => indexChange(100, Infinity));

// ورودی‌های نامعتبر درصد
mustThrow(() => applyPercent(1000, -101));
mustThrow(() => applyPercent(1000, NaN));
mustThrow(() => applyPercent(Infinity, 10));

// ورودی‌های نامعتبر تورم
mustThrow(() => compoundInflation(1000, '10,20'));
mustThrow(() => compoundInflation(1000, [10, NaN]));

console.log('همه تست‌ها موفق');
