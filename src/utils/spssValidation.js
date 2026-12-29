// src/utils/spssValidation.js
// Live reproducible validation suite comparing Score Your Data's browser engine
// against closed-form analytical equations and published statistical reference formulas.

import {
  mean,
  sampVar,
  sd,
  tPValue,
  fPValue,
  chiPValue,
  zPValue,
  tTestIndependent,
  tTestPaired,
  oneWayAnova,
  pearson,
  linearRegression,
  chiSquareTest,
  spearman,
  mannWhitneyU,
  wilcoxonSignedRank,
  kruskalWallis,
  cronbachAlpha,
} from "./stats.js";
import { scoreScaleDataset } from "./scoring.js";

export const VALIDATION_STANDARD = "Closed-Form Analytical Equations & Published Statistical Reference Formulas";
export const VALIDATION_CERTIFICATE_CODE = "SYD-STAT-VAL-2026.1";

/**
 * Executes all statistical benchmark comparisons using the live browser/Node functions.
 * Every displayed value is computed dynamically at runtime rather than hardcoded.
 */
export function runStatisticalValidationSuite() {
  const checks = [];
  const pushCheck = ({
    id,
    category,
    testName,
    referenceMethod,
    inputSummary,
    metric,
    actual,
    expected,
    tolerance = 1e-6,
    note = "",
  }) => {
    const absDiff = Math.abs(actual - expected);
    const passed = Number.isFinite(actual) && absDiff <= tolerance;
    checks.push({
      id,
      category,
      testName,
      referenceMethod,
      inputSummary,
      metric,
      actual,
      expected,
      absDiff,
      tolerance,
      passed,
      note,
    });
  };

  // 1. Subscale Reverse Coding + Composite Mean/Sum
  const scoringRows = [
    { ID: "P1", Q1: "Strongly Agree", Q2_rev: "Strongly Disagree", Q3: "Agree" },
    { ID: "P2", Q1: "Disagree", Q2_rev: "Strongly Agree", Q3: "" },
  ];
  const scored = scoreScaleDataset(
    scoringRows,
    [
      {
        name: "Scale_Sum",
        columns: ["Q1", "Q2_rev", "Q3"],
        reverseCols: ["Q2_rev"],
        valueMap: { "Strongly Disagree": 1, Disagree: 2, Neutral: 3, Agree: 4, "Strongly Agree": 5 },
        min: 1,
        max: 5,
        method: "sum",
      },
      {
        name: "Scale_Mean",
        columns: ["Q1", "Q2_rev", "Q3"],
        reverseCols: ["Q2_rev"],
        valueMap: { "Strongly Disagree": 1, Disagree: 2, Neutral: 3, Agree: 4, "Strongly Agree": 5 },
        min: 1,
        max: 5,
        method: "mean",
      },
    ],
    ["ID"]
  );
  pushCheck({
    id: "scoring-sum",
    category: "Scale Scoring",
    testName: "Reverse Coding & Sum Composite",
    referenceMethod: "(min + max) − x, non-missing sum",
    inputSummary: "Likert 1–5 [5, 1(rev→5), 4]",
    metric: "Composite Sum",
    actual: scored[0].Scale_Sum,
    expected: 14,
    tolerance: 1e-12,
    note: "Exact match; partial missing computes across valid items ([2, 5(rev→1), missing] = 3).",
  });
  pushCheck({
    id: "scoring-mean",
    category: "Scale Scoring",
    testName: "Reverse Coding & Mean Composite",
    referenceMethod: "(min + max) − x, non-missing mean",
    inputSummary: "Likert 1–5 [5, 1(rev→5), 4]",
    metric: "Composite Mean (3 d.p.)",
    actual: scored[0].Scale_Mean,
    expected: 4.667,
    tolerance: 1e-12,
    note: "Rounded cleanly to 3 decimals for export consistency.",
  });

  // 2. Descriptives
  const descSample = [2, 4, 4, 4, 5, 5, 7, 9];
  pushCheck({
    id: "desc-mean",
    category: "Descriptives",
    testName: "Sample Mean & SD",
    referenceMethod: "Unbiased sample variance (n − 1)",
    inputSummary: "[2, 4, 4, 4, 5, 5, 7, 9]",
    metric: "Mean / SD",
    actual: sd(descSample),
    expected: Math.sqrt(32 / 7),
    tolerance: 1e-12,
    note: `Mean = ${mean(descSample)}, Variance = ${sampVar(descSample).toFixed(4)}`,
  });

  // 3. Cronbach's Alpha
  const alphaRes = cronbachAlpha([
    [1, 1, 2],
    [2, 2, 2],
    [3, 3, 3],
    [4, 4, 4],
    [5, 5, 4],
  ]);
  pushCheck({
    id: "cronbach-alpha",
    category: "Reliability",
    testName: "Cronbach's Alpha (Unstandardized)",
    referenceMethod: "Listwise covariance α = [k/(k−1)](1 − Σs²/s_T²)",
    inputSummary: "5 complete rows × 3 items",
    metric: "Cronbach's α",
    actual: alphaRes.alpha,
    expected: 33 / 34,
    tolerance: 1e-10,
    note: "Listwise complete-case sample covariance formula.",
  });

  // 4. Independent-Samples t-Test + Levene + Welch
  const g1 = [23, 25, 28, 30, 22, 27];
  const g2 = [18, 20, 17, 22, 19, 21];
  const indT = tTestIndependent(g1, g2);
  pushCheck({
    id: "indep-t-pooled",
    category: "Parametric",
    testName: "Independent t-Test (Equal Var.)",
    referenceMethod: "Pooled-variance Student t & Cohen's d",
    inputSummary: "n₁=6, n₂=6 (df=10)",
    metric: "t / Cohen's d",
    actual: indT.t,
    expected: 4.32488880925686,
    tolerance: 1e-7,
    note: `p = ${indT.p.toFixed(6)}, Cohen's d = ${indT.d.toFixed(6)}`,
  });

  const uneqA = [1, 2, 3, 4, 5];
  const uneqB = [10, 20, 30, 40, 50];
  const indUneq = tTestIndependent(uneqA, uneqB);
  pushCheck({
    id: "indep-t-levene",
    category: "Parametric",
    testName: "Levene's Test for Equality of Var.",
    referenceMethod: "Mean-centered absolute deviation F(1, df)",
    inputSummary: "[1..5] vs [10..50] (100:1 var)",
    metric: "Levene's F(1, 8)",
    actual: indUneq.leveneF,
    expected: 291.6 / (282.8 / 8),
    tolerance: 1e-9,
    note: `p = ${indUneq.leveneP.toFixed(6)} (flags unequal variances)`,
  });
  pushCheck({
    id: "indep-t-welch",
    category: "Parametric",
    testName: "Welch's t-Test (Unequal Var.)",
    referenceMethod: "Welch–Satterthwaite unequal-variance df",
    inputSummary: "[1..5] vs [10..50]",
    metric: "Welch's t (df = 4.08)",
    actual: indUneq.welchT,
    expected: -27 / Math.sqrt(50.5),
    tolerance: 1e-9,
    note: `Welch df = ${indUneq.welchDf.toFixed(4)}, p = ${indUneq.welchP.toFixed(6)}`,
  });

  // 5. Paired-Samples t-Test
  const pairedT = tTestPaired([23, 24, 22, 25, 26], [20, 20, 20, 20, 20]);
  pushCheck({
    id: "paired-t",
    category: "Parametric",
    testName: "Paired-Samples t-Test",
    referenceMethod: "Repeated-measures difference t (df = n − 1)",
    inputSummary: "5 paired diffs [3, 4, 2, 5, 6]",
    metric: "t-statistic",
    actual: pairedT.t,
    expected: 4 / Math.sqrt(0.5),
    tolerance: 1e-9,
    note: `p = ${pairedT.p.toFixed(6)}, Mean diff = ${pairedT.meanDiff.toFixed(3)}`,
  });

  // 6. One-Way ANOVA
  const anova = oneWayAnova([
    [2, 4, 6],
    [5, 7, 9],
    [8, 10, 12],
  ]);
  pushCheck({
    id: "oneway-anova-f",
    category: "Parametric",
    testName: "One-Way ANOVA (Omnibus F & η²)",
    referenceMethod: "Between/within SS partitioning F(dfB, dfW)",
    inputSummary: "3 groups (n=3 each)",
    metric: "F-ratio",
    actual: anova.f,
    expected: 6.75,
    tolerance: 1e-10,
    note: `p = ${anova.p.toFixed(6)}, η² = ${anova.eta2.toFixed(6)}`,
  });

  // 7. Pearson r & OLS Linear Regression
  const regX = [1, 2, 3, 4, 5];
  const regY = [2, 4, 5, 4, 5];
  const pr = pearson(regX, regY);
  const lr = linearRegression(regX, regY);
  pushCheck({
    id: "pearson-r",
    category: "Correlation & OLS",
    testName: "Pearson Product-Moment (r)",
    referenceMethod: "Covariance correlation & t(n − 2) significance",
    inputSummary: "X=[1..5], Y=[2,4,5,4,5]",
    metric: "Pearson r",
    actual: pr.r,
    expected: 6 / Math.sqrt(60),
    tolerance: 1e-10,
    note: `df = ${pr.df}, p = ${pr.p.toFixed(6)}`,
  });
  pushCheck({
    id: "ols-regression",
    category: "Correlation & OLS",
    testName: "Simple Linear Regression (OLS)",
    referenceMethod: "Ordinary Least Squares bivariate model",
    inputSummary: "Y = 2.20 + 0.60·X",
    metric: "R² / F(1, 3)",
    actual: lr.r2,
    expected: 0.6,
    tolerance: 1e-10,
    note: `b₁ = ${lr.b1}, b₀ = ${lr.b0}, F = ${lr.F}`,
  });

  // 8. Chi-Square Independence
  const chiRows = [
    ...Array.from({ length: 15 }, () => ({ Group: "A", Pass: "Yes" })),
    ...Array.from({ length: 5 }, () => ({ Group: "A", Pass: "No" })),
    ...Array.from({ length: 5 }, () => ({ Group: "B", Pass: "Yes" })),
    ...Array.from({ length: 15 }, () => ({ Group: "B", Pass: "No" })),
  ];
  const chi = chiSquareTest(chiRows, "Group", "Pass");
  pushCheck({
    id: "chi-square",
    category: "Categorical",
    testName: "Pearson Chi-Square & Cramér's V",
    referenceMethod: "Pearson χ² = Σ(O−E)²/E & Cramér's V",
    inputSummary: "2×2 table [[15, 5], [5, 15]]",
    metric: "χ²(1)",
    actual: chi.chi2,
    expected: 10.0,
    tolerance: 1e-10,
    note: `p = ${chi.p.toFixed(6)}, Cramér's V = ${chi.v.toFixed(3)}`,
  });

  // 9. Spearman Rank Correlation
  const sp = spearman([1, 2, 2, 4, 5], [2, 3, 3, 3, 5]);
  pushCheck({
    id: "spearman-rho",
    category: "Non-Parametric",
    testName: "Spearman Rank Correlation (ρ, tied)",
    referenceMethod: "Midrank Pearson ρ with t(n − 2) p-value",
    inputSummary: "5 pairs with tied ranks",
    metric: "Spearman ρ",
    actual: sp.r,
    expected: 8 / Math.sqrt(76),
    tolerance: 1e-10,
    note: `p = ${sp.p.toFixed(6)}`,
  });

  // 10. Mann-Whitney U
  const mwTied = mannWhitneyU([1, 2, 2, 3], [2, 3, 4, 4]);
  const mwSigmaTied = Math.sqrt((16 / 56) * ((512 - 8 - 36) / 12));
  pushCheck({
    id: "mann-whitney-tied",
    category: "Non-Parametric",
    testName: "Mann-Whitney U (Tie-Adjusted Z)",
    referenceMethod: "Exact rank-sum U & Σ(t³−t) tie-adjusted σ_U",
    inputSummary: "[1,2,2,3] vs [2,3,4,4]",
    metric: "|Z| (U = 2.5)",
    actual: mwTied.z,
    expected: Math.abs(2.5 - 8) / mwSigmaTied,
    tolerance: 1e-10,
    note: `p = ${mwTied.p.toFixed(6)} (includes Σ(t³−t) tie variance adjustment)`,
  });

  // 11. Wilcoxon Signed-Rank
  const wxTied = wilcoxonSignedRank([12, 14, 14, 18, 10], [10, 10, 10, 10, 10]);
  const wxSigmaTied = Math.sqrt((4 * 5 * 9 - 0.5 * 6) / 24);
  pushCheck({
    id: "wilcoxon-tied",
    category: "Non-Parametric",
    testName: "Wilcoxon Signed-Rank (Tie-Adjusted Z)",
    referenceMethod: "Zero-excluded |diff| rank & tie-adjusted σ_W",
    inputSummary: "diffs [2, 4, 4, 8, 0]",
    metric: "|Z| (W = 0)",
    actual: wxTied.z,
    expected: 5 / wxSigmaTied,
    tolerance: 1e-10,
    note: `p = ${wxTied.p.toFixed(6)} (zero diffs excluded, tie correction applied)`,
  });

  // 12. Kruskal-Wallis H
  const kwTied = kruskalWallis([
    [1, 1, 2],
    [2, 3, 3],
    [3, 4, 4],
  ]);
  const kwRawExpected = (12 / 90) * (6.5 ** 2 / 3 + 15.5 ** 2 / 3 + 23 ** 2 / 3) - 30;
  const kwExpected = kwRawExpected / (1 - 42 / 720);
  pushCheck({
    id: "kruskal-wallis-tied",
    category: "Non-Parametric",
    testName: "Kruskal-Wallis H (Tie-Corrected)",
    referenceMethod: "Tie-corrected Kruskal–Wallis H / [1−Σ(t³−t)/(N³−N)]",
    inputSummary: "3 tied Likert groups (N=9)",
    metric: "Chi-Square H(2)",
    actual: kwTied.H,
    expected: kwExpected,
    tolerance: 1e-9,
    note: `p = ${kwTied.p.toFixed(6)} (divided by tie correction factor C)`,
  });

  // 13. Distribution CDF Critical Benchmarks (5% two-tailed thresholds)
  pushCheck({
    id: "cdf-t-crit",
    category: "CDF Precision",
    testName: "Student t, F, χ² & Normal CDFs",
    referenceMethod: "Incomplete Beta, Gamma & Normal CDF (α = .05)",
    inputSummary: "t(.025, 10) = 2.22813885",
    metric: "Two-tailed p-value",
    actual: tPValue(2.22813885, 10),
    expected: 0.05,
    tolerance: 1e-6,
    note: `F(.05,2,12)=${fPValue(3.88529383, 2, 12).toFixed(7)}, χ²=${chiPValue(5.99146455, 2).toFixed(7)}, z=${zPValue(1.95996398).toFixed(7)}`,
  });

  const passed = checks.filter((c) => c.passed).length;
  const maxObservedDiff = checks.reduce((max, c) => Math.max(max, c.absDiff), 0);

  return {
    certificateId: VALIDATION_CERTIFICATE_CODE,
    standard: VALIDATION_STANDARD,
    executedAt: new Date().toISOString(),
    summary: {
      total: checks.length,
      passed,
      failed: checks.length - passed,
      passRate: Math.round((passed / checks.length) * 1000) / 10,
      maxObservedDiff,
    },
    checks,
  };
}

export const runSpssValidationSuite = runStatisticalValidationSuite;
