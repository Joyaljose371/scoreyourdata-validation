# Score Your Data — Open Statistical Engine & SPSS Validation Suite

Public computational core and automated verification suite for **[Score Your Data](https://scoreyourdata.com)** ([Academic Review & Live Certificate](https://scoreyourdata.com/methodology?review=1)).

This repository contains **only** the mathematical, psychometric, and validation modules—zero authentication, billing, or commercial web infrastructure—so researchers, instructors, and peer reviewers can independently audit and execute every statistical calculation locally.

---

## Run All Validation Tests Locally (Zero Dependencies)

Requires **Node.js 18+** (no `npm install` needed):

```bash
npm test
```

To print the full JSON scorecard comparing live outputs against publicly documented IBM SPSS Statistics algorithms:

```bash
npm run validate:spss
```

---

## Repository Contents

| File | Purpose |
| --- | --- |
| `src/utils/scoring.js` | Likert text-to-number mapping, `(min + max) - value` reverse scoring, Sum/Mean aggregation, missing-data flagging |
| `src/utils/stats.js` | Sample descriptives, listwise Cronbach's $\alpha$, Student & Welch $t$-tests, Levene's $F$, Paired $t$-test, One-way ANOVA ($\eta^2$), Pearson $r$, OLS linear regression, Chi-Square ($\chi^2$ & Cramér's $V$), Spearman $\rho$, and SPSS tie-adjusted Mann-Whitney $U$, Wilcoxon Signed-Rank, and Kruskal-Wallis $H$, plus incomplete Beta/Gamma/`erf` CDF functions |
| `src/utils/spssValidation.js` | 16 cross-validation benchmarks comparing live JavaScript outputs against publicly documented IBM SPSS Statistics algorithms (`SYD-SPSS-VAL-2026.1`) |
| `src/utils/scalePresets.js` | Standardized open-access scale blueprints (item maps and reverse-coded items) |
| `src/utils/interpretation.js` | Contextual effect-size classification and assumption warnings (Levene variance inequality, small samples, sparse $\chi^2$ expected counts) |
| `src/utils/sampleData.js` | Built-in anonymized sample survey dataset for testing |
| `tests/stats.validation.test.mjs` | Automated 14-suite Node verification test suite |

---

## Author & Licensing

**Joyal Jose** — B.Sc. Psychology (Mahatma Gandhi University) • Graduate Student Member, American Psychological Association (APA)  
[ORCID: 0009-0006-2179-178X](https://orcid.org/0009-0006-2179-178X) • [LinkedIn](https://www.linkedin.com/in/joyal-josepsy)

Released under the [MIT License](./LICENSE).
