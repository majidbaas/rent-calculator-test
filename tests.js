// اجرا: node tests.js
const assert = require('assert');
const {calc, split} = require('./script.js');
const check = (total, n, expLeft = 0) => {
  const {shares, left} = split(total, n);
  assert.strictEqual(shares.length, n);
  assert(shares.every(s => s % 1000 === 0), 'مضرب ۱۰۰۰');
  assert(Math.max(...shares) - Math.min(...shares) <= 1000, 'اختلاف حداکثر ۱۰۰۰');
  assert.strictEqual(left, expLeft);
  assert.strictEqual(shares.reduce((a, b) => a + b, 0) + left, total, 'مجموع دقیق');
  console.log('OK', n, 'مالک', total.toLocaleString('en-US'), '→', [...new Set(shares)].map(x => x.toLocaleString('en-US')).join(' / '), 'باقی‌مانده', left);
};
const R1 = Math.round(calc({R0: 1e9, D0: 1e5, D1: 1.5e5, Fp: 50, mode: 'sym'}).R1);
check(R1, 2); check(R1, 3); check(R1, 5);       // نمونه پیش‌فرض
check(1000000000, 3);                            // 333,334,000 / 333,333,000 ×2
check(1000003500, 5, 500);                       // باقی‌مانده کمتر از ۱۰۰۰
check(999, 3, 999); check(7000, 10);             // حالت‌های حدی
console.log('همه تست‌ها موفق');
