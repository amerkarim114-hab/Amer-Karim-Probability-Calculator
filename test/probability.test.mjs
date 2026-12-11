import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("factorial, including the edges", () => {
  assert.equal(P.factorial(0), 1);
  assert.equal(P.factorial(1), 1);
  assert.equal(P.factorial(5), 120);
  assert.equal(P.factorial(10), 3628800);
  assert.equal(P.factorial(170) > 1e306, true, "170! is the largest that fits a double");
  assert.throws(() => P.factorial(171), /كبير جدًا/);
  assert.throws(() => P.factorial(-1), /السالبة/);
  assert.throws(() => P.factorial(2.5), /صحيحًا/);
});

test("permutations and combinations", () => {
  assert.equal(P.permutations(5, 2), 20);
  assert.equal(P.permutations(10, 3), 720);
  assert.equal(P.combinations(52, 5), 2598960);
  assert.equal(P.combinations(10, 3), 120);
  assert.equal(P.combinations(5, 0), 1);
  assert.equal(P.combinations(5, 5), 1);
  assert.equal(P.combinations(30, 15), 155117520);
});

test("combinations are exact while the numbers fit a double, and consistent beyond that", () => {
  for (let n = 0; n <= 30; n += 1) {
    for (let r = 0; r <= n; r += 1) {
      const c = P.combinations(n, r);
      assert.equal(c, P.combinations(n, n - r), `symmetry at ${n},${r}`);
      if (r + 1 <= n - 1) {
        assert.equal(P.combinations(n, r + 1), P.combinations(n - 1, r) + P.combinations(n - 1, r + 1), `Pascal at ${n},${r}`);
      }
      const perm = P.permutations(n, r), product = c * P.factorial(r);
      if (n <= 20) {
        assert.equal(perm, product, `nPr = nCr r! exactly at ${n},${r}`);
      } else {
        // Above 2^53 the doubles themselves cannot be exact, so compare relatively.
        assert.ok(Math.abs(perm - product) <= 1e-12 * Math.max(perm, product), `nPr = nCr r! at ${n},${r}`);
      }
    }
  }
});

test("binomial probability", () => {
  close(P.binomialProbability(10, 3, 0.5), 0.1171875, 1e-12, "10 choose 3 with p = 0.5");
  close(P.binomialProbability(5, 0, 0.3), Math.pow(0.7, 5), 1e-12, "no successes");
  close(P.binomialProbability(5, 5, 0.3), Math.pow(0.3, 5), 1e-12, "all successes");
  close(P.binomialProbability(4, 2, 0), 0, 1e-12, "p = 0 means never");
  close(P.binomialProbability(4, 0, 0), 1, 1e-12, "p = 0 and k = 0 is certain");
});

test("the binomial table sums to one", () => {
  for (const [n, p] of [[10, 0.3], [20, 0.5], [8, 0.9]]) {
    const table = P.binomialTable(n, p);
    assert.equal(table.length, n + 1);
    close(table.reduce((a, b) => a + b, 0), 1, 1e-12, `sum for n=${n}, p=${p}`);
  }
});

test("at least and at most are complementary", () => {
  for (const k of [0, 1, 5, 10]) {
    close(P.atLeast(10, k, 0.4) + P.atMost(10, k - 1, 0.4), 1, 1e-12, `complement at k=${k}`);
  }
  close(P.atLeast(10, 0, 0.4), 1, 1e-12, "at least none is certain");
  close(P.atLeast(10, 11, 0.4), 0, 1e-12, "at least eleven of ten is impossible");
});

test("expected value and variance of a binomial", () => {
  close(P.expectedBinomial(10, 0.3), 3, 1e-12, "np");
  close(P.varianceBinomial(10, 0.3), 2.1, 1e-12, "np(1-p)");
});

test("independent events multiply", () => {
  close(P.independent([0.5, 0.5]), 0.25, 1e-12, "two coins");
  close(P.independent([0.9, 0.8, 0.5]), 0.36, 1e-12, "three events");
  assert.throws(() => P.independent([]), /احتمال واحد/);
  assert.throws(() => P.independent([0.5, 1.5]), /بين 0 و 1/);
});

test("z scores and the normal curve", () => {
  close(P.zScore(85, 70, 10), 1.5, 1e-12, "z");
  assert.throws(() => P.zScore(85, 70, 0), /أكبر من صفر/);
  close(P.normalCdf(0), 0.5, 1e-9, "the middle");
  close(P.normalCdf(1.96), 0.975, 5e-4, "the 95 percent point");
  close(P.normalCdf(-1.96), 0.025, 5e-4, "the lower tail");
  close(P.normalCdf(1) - P.normalCdf(-1), 0.6827, 1e-3, "one sigma");
  close(P.normalCdf(2) - P.normalCdf(-2), 0.9545, 1e-3, "two sigma");
  close(P.normalCdf(3) - P.normalCdf(-3), 0.9973, 1e-3, "three sigma");
  close(P.normalCdf(0.5) + P.normalCdf(-0.5), 1, 1e-7, "symmetry");
});

test("bad input is refused with a reason", () => {
  assert.throws(() => P.combinations(3, 5), /أصغر من أو يساوي/);
  assert.throws(() => P.permutations(-1, 0), /موجبة/);
  assert.throws(() => P.binomialProbability(10, 11, 0.5), /بين 0 و n/);
  assert.throws(() => P.binomialProbability(10, 3, 1.5), /بين 0 و 1/);
  assert.throws(() => P.normalCdf(NaN), /مش رقم/);
});

test("the normal CDF rises monotonically and stays within 0 and 1", () => {
  let previous = -1;
  for (let z = -4; z <= 4; z += 0.05) {
    const v = P.normalCdf(z);
    assert.ok(v >= 0 && v <= 1, `range at z=${z}`);
    assert.ok(v >= previous, `monotone at z=${z}`);
    previous = v;
  }
});
