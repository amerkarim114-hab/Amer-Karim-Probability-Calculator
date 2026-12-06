const P = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// factorials, permutations, combinations
a.strictEqual(P.factorial(0), 1);
a.strictEqual(P.factorial(5), 120);
a.strictEqual(P.factorial(10), 3628800);
a.strictEqual(P.permutations(5, 2), 20);
a.strictEqual(P.permutations(10, 3), 720);
a.strictEqual(P.combinations(5, 2), 10);
a.strictEqual(P.combinations(10, 3), 120);
a.strictEqual(P.combinations(52, 5), 2598960);
// symmetry and Pascal's rule
a.strictEqual(P.combinations(9, 4), P.combinations(9, 5));
a.strictEqual(P.combinations(9, 4), P.combinations(8, 3) + P.combinations(8, 4));

// binomial probabilities
close(P.binomialProbability(3, 2, 0.5), 3 / 8);
close(P.binomialProbability(5, 0, 0.2), Math.pow(0.8, 5));
close(P.binomialProbability(5, 5, 0.2), Math.pow(0.2, 5));
close(P.atLeast(5, 1, 0.2), 1 - Math.pow(0.8, 5));
close(P.atMost(5, 0, 0.2), Math.pow(0.8, 5));
// the table sums to one and matches the mean and variance
const table = P.binomialTable(10, 0.3);
close(table.reduce((s, v) => s + v, 0), 1, 1e-12);
close(table.reduce((s, v, k) => s + k * v, 0), P.expectedBinomial(10, 0.3), 1e-12);
const mean = P.expectedBinomial(10, 0.3);
close(table.reduce((s, v, k) => s + (k - mean) * (k - mean) * v, 0), P.varianceBinomial(10, 0.3), 1e-12);

// independent events
close(P.independent([0.5, 0.5]), 0.25);
close(P.independent([1, 0.3, 1]), 0.3);

// z scores and the normal curve
close(P.zScore(75, 70, 5), 1);
close(P.normalCdf(0), 0.5, 1e-7);
close(P.normalCdf(1), 0.8413447, 1e-6);
close(P.normalCdf(-1), 0.1586553, 1e-6);
close(P.normalCdf(1.96), 0.975, 1e-4);
close(P.normalCdf(2) - P.normalCdf(-2), 0.9545, 1e-4);

// validation
a.throws(() => P.factorial(-1));
a.throws(() => P.factorial(2.5));
a.throws(() => P.permutations(3, 4));
a.throws(() => P.combinations(3, -1));
a.throws(() => P.binomialProbability(5, 6, 0.5));
a.throws(() => P.binomialProbability(5, 2, 1.5));
a.throws(() => P.independent([]));
a.throws(() => P.zScore(1, 0, 0));

// random: symmetry, sums, and the normal curve limits
let seed = 4;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const n = 1 + Math.floor(rnd() * 25), r = Math.floor(rnd() * (n + 1));
  a.strictEqual(P.combinations(n, r), P.combinations(n, n - r));
  const perm = P.permutations(n, r), prod = P.combinations(n, r) * P.factorial(r);
  a.ok(Math.abs(perm - prod) <= Math.abs(perm) * 1e-12, perm + ' vs ' + prod);
  const p = rnd();
  const t = P.binomialTable(n, p);
  close(t.reduce((s, v) => s + v, 0), 1, 1e-10);
  a.ok(t.every(v => v >= -1e-15 && v <= 1 + 1e-12));
  close(P.atLeast(n, 0, p), 1, 1e-12);
  close(P.atMost(n, n, p), 1, 1e-12);
  const z = (rnd() - 0.5) * 8;
  close(P.normalCdf(z) + P.normalCdf(-z), 1, 1e-7);
  a.ok(P.normalCdf(z) > 0 && P.normalCdf(z) < 1);
}
console.log('probability tests passed (500 random cases)');
