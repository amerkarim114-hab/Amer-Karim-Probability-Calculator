<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Probability and Counting Calculator

Probability and counting for secondary-school maths: permutations and combinations, the binomial distribution, independent events, and the standard score on the normal curve.

## What it does

- **Counting:** `nPr`, `nCr` and `n!` for the same n and r, so the difference between caring about order and not caring is visible side by side.
- **Binomial distribution:** `P(X = k)`, `P(X ≥ k)`, `P(X ≤ k)`, the mean `np`, the variance `np(1−p)`, the standard deviation, the most likely number of successes, and the whole probability table with the chosen k highlighted.
- **Independent events:** the probability of all of them, of none of them, and of at least one, from a comma-separated list.
- **Standard score:** `z = (x − μ)/σ` and the area under the normal curve below and above x.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the maths: factorials, permutations, combinations, binomial, normal curve |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks factorials, `10P3 = 720`, `10C3 = 120`, `52C5 = 2598960`, the symmetry `nCr = nC(n−r)` and Pascal's rule, binomial probabilities against hand values, that the distribution sums to one, that its mean and variance match `np` and `np(1−p)`, the cumulative probabilities, independent events, z-scores, the normal curve at 0, ±1 and 1.96, and the validation errors. Then 500 random cases check symmetry, that `nPr = nCr × r!`, that every binomial table sums to one with no negative terms, that `P(X ≥ 0) = 1`, and that the normal curve is symmetric and stays inside (0, 1).

The normal probabilities use the Abramowitz-Stegun error-function approximation, accurate to about 1.5×10⁻⁷, which is well inside what a school answer needs.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Probability-Calculator/

## Author

Amer Karim. Unofficial student tool.
