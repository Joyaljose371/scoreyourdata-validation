# Score Your Data — Open Statistical Engine & Validation Suite

[![DOI](https://zenodo.org/badge/github/1516450299.svg)](https://doi.org/10.5281/zenodo.25750431)

Public computational core and automated verification suite for **[Score Your Data](https://scoreyourdata.com)** ([Academic Review & Live Certificate](https://scoreyourdata.com/methodology?review=1)).

- **Version `1.0.0` DOI:** [https://doi.org/10.5281/zenodo.25750432](https://doi.org/10.5281/zenodo.25750432)
- **Concept (Latest Version) DOI:** [https://doi.org/10.5281/zenodo.25750431](https://doi.org/10.5281/zenodo.25750431)

This repository contains **only** the mathematical, psychometric, and validation modules—zero authentication, billing, or commercial web infrastructure—so researchers, instructors, and peer reviewers can independently audit and execute every statistical calculation locally.

---

## Run All Validation Tests Locally (Zero Dependencies)

Requires **Node.js 18+** (no `npm install` needed):

```bash
npm test
```

To print the full JSON scorecard comparing live outputs against closed-form analytical equations and published reference formulas:

```bash
npm run validate:benchmarks
```

---

## Repository Contents

| File | Purpose |
| --- | --- |
| `src/utils/scoring.js` | Likert text-to-number mapping, `(min + max) - value` reverse scoring, Sum/Mean aggregation, missing-data flagging |
| `src/utils/stats.js` | Sample descriptives, listwise Cronbach's $\alpha$, Student & Welch $t$-tests, Levene's $F$, Paired $t$-test, One-way ANOVA ($\eta^2$), Pearson $r$, OLS linear regression, Chi-Square ($\chi^2$ & Cramér's $V$), Spearman $\rho$, and tie-adjusted Mann-Whitney $U$, Wilcoxon Signed-Rank, and Kruskal-Wallis $H$, plus incomplete Beta/Gamma/`erf` CDF functions |
| `src/utils/spssValidation.js` | 16 benchmark comparisons verifying live JavaScript outputs against closed-form equations and published statistical reference values (`SYD-STAT-VAL-2026.1`) |
| `src/utils/scalePresets.js` | Standardized open-access scale blueprints (item maps and reverse-coded items) |
| `src/utils/interpretation.js` | Contextual effect-size classification and assumption warnings (Levene variance inequality, small samples, sparse $\chi^2$ expected counts) |
| `src/utils/sampleData.js` | Built-in anonymized sample survey dataset for testing |
| `tests/stats.validation.test.mjs` | Automated 14-suite Node verification test suite |

---

## Author, Citation & Licensing

**APA 7th Edition:**

```text
Jose, J. (2026). Score Your Data: Browser-based psychometric scoring and APA 7th edition statistical analysis suite (Version 1.0.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25750432
```

**Joyal Jose** — B.Sc. Psychology (Mahatma Gandhi University) • Graduate Student Member, American Psychological Association (APA)  
[ORCID: 0009-0006-2179-178X](https://orcid.org/0009-0006-2179-178X) • [LinkedIn](https://www.linkedin.com/in/joyal-josepsy)

Released under the [MIT License](./LICENSE).
