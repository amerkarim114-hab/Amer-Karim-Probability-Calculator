// Amer Karim Probability and Counting Calculator (no DOM)
(function (root) {
  'use strict';

  function int(v, name) {
    var n = Number(v);
    if (!isFinite(n) || Math.floor(n) !== n) throw new Error('القيمة ' + name + ' لازم تكون عددًا صحيحًا');
    return n;
  }

  function factorial(n) {
    n = int(n, 'n');
    if (n < 0) throw new Error('المضروب لا يُعرَّف للأعداد السالبة');
    if (n > 170) throw new Error('الرقم كبير جدًا للمضروب');
    var f = 1;
    for (var i = 2; i <= n; i++) f *= i;
    return f;
  }

  function permutations(n, r) {
    n = int(n, 'n'); r = int(r, 'r');
    if (n < 0 || r < 0) throw new Error('القيم لازم تكون موجبة');
    if (r > n) throw new Error('r لازم يكون أصغر من أو يساوي n');
    var p = 1;
    for (var i = 0; i < r; i++) p *= (n - i);
    return p;
  }

  function combinations(n, r) {
    n = int(n, 'n'); r = int(r, 'r');
    if (n < 0 || r < 0) throw new Error('القيم لازم تكون موجبة');
    if (r > n) throw new Error('r لازم يكون أصغر من أو يساوي n');
    r = Math.min(r, n - r);
    var c = 1;
    for (var i = 1; i <= r; i++) c = c * (n - r + i) / i;
    return Math.round(c);
  }

  function binomialProbability(n, k, p) {
    n = int(n, 'n'); k = int(k, 'k');
    p = Number(p);
    if (!isFinite(p) || p < 0 || p > 1) throw new Error('الاحتمال لازم يكون بين 0 و 1');
    if (k < 0 || k > n) throw new Error('k لازم يكون بين 0 و n');
    return combinations(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }

  function binomialTable(n, p) {
    var out = [];
    for (var k = 0; k <= n; k++) out.push(binomialProbability(n, k, p));
    return out;
  }

  function atLeast(n, k, p) {
    var s = 0;
    for (var i = k; i <= n; i++) s += binomialProbability(n, i, p);
    return s;
  }

  function atMost(n, k, p) { return 1 - atLeast(n, k + 1, p); }

  function expectedBinomial(n, p) { return int(n, 'n') * Number(p); }
  function varianceBinomial(n, p) { var pp = Number(p); return int(n, 'n') * pp * (1 - pp); }

  function independent(list) {
    if (!list || !list.length) throw new Error('محتاج احتمال واحد على الأقل');
    var out = 1;
    for (var i = 0; i < list.length; i++) {
      var q = Number(list[i]);
      if (!isFinite(q) || q < 0 || q > 1) throw new Error('كل احتمال لازم يكون بين 0 و 1');
      out *= q;
    }
    return out;
  }

  function zScore(x, mean, sd) {
    x = Number(x); mean = Number(mean); sd = Number(sd);
    if (!isFinite(x) || !isFinite(mean)) throw new Error('قيم غير رقمية');
    if (!isFinite(sd) || sd <= 0) throw new Error('الانحراف المعياري لازم يكون أكبر من صفر');
    return (x - mean) / sd;
  }

  // Normal CDF using the Abramowitz-Stegun error function approximation (|error| < 1.5e-7)
  function erf(x) {
    var s = x < 0 ? -1 : 1;
    x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  function normalCdf(z) {
    z = Number(z);
    if (!isFinite(z)) throw new Error('z مش رقم');
    return 0.5 * (1 + erf(z / Math.SQRT2));
  }

  var api = {
    factorial: factorial, permutations: permutations, combinations: combinations,
    binomialProbability: binomialProbability, binomialTable: binomialTable,
    atLeast: atLeast, atMost: atMost, expectedBinomial: expectedBinomial, varianceBinomial: varianceBinomial,
    independent: independent, zScore: zScore, normalCdf: normalCdf, erf: erf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ProbCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
