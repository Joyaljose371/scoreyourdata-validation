import test from "node:test";
import assert from "node:assert/strict";
import {
  mean,
  sampVar,
  sd,
  tPValue,
  fPValue,
  chiPValue,
  zPValue,
  normalCDF,
  tTestIndependent,
  tTestPaired,
  oneWayAnova,
  pearson,
  chiSquareTest,
  rankArray,
  spearman,
  mannWhitneyU,
  wilcoxonSignedRank,
  kruskalWallis,
  linearRegression,
  cronbachAlpha,
  fmt,
  pfmt,
} from "../src/utils/stats.js";
import { scoreScaleDataset } from "../src/utils/scoring.js";
import { SCALE_PRESETS, guessDefaultStartColumnIndex, buildScalesFromPreset } from "../src/utils/scalePresets.js";
import { buildStatisticalGuidance } from "../src/utils/interpretation.js";
import { getSampleDataset } from "../src/utils/sampleData.js";
import { runSpssValidationSuite } from "../src/utils/spssValidation.js";

function assertClose(actual, expected, tolerance = 1e-4, message = "") {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message ? `${message}: ` : ""}expected ${expected} (±${tolerance}), got ${actual}`
  );
}

test("Descriptive statistics and APA 7th p-value formatting", () => {
  const sample = [2, 4, 4, 4, 5, 5, 7, 9];
  assertClose(mean(sample), 5.0, 1e-12, "mean");
  assertClose(sampVar(sample), 32 / 7, 1e-12, "sample variance");
  assertClose(sd(sample), Math.sqrt(32 / 7), 1e-12, "sample sd");

  assert.equal(fmt(3.14159, 3), "3.142");
  assert.equal(fmt(Number.NaN), "—");
  assert.equal(pfmt(0.0004), "< .001");
  assert.equal(pfmt(0.0341), "= .034");
  assert.equal(pfmt(1), "= 1.000");
});

test("Probability distributions match exact textbook two-tailed 5% critical thresholds", () => {
  // t_{0.025, 10} = 2.22813885 -> p = .05
  assertClose(tPValue(2.22813885, 10), 0.05, 1e-5, "t-distribution df=10");
  // t_{0.025, 20} = 2.08596345 -> p = .05
  assertClose(tPValue(2.08596345, 20), 0.05, 1e-5, "t-distribution df=20");
  // F_{0.05, 2, 12} = 3.88529383 -> p = .05
  assertClose(fPValue(3.88529383, 2, 12), 0.05, 1e-5, "F-distribution df1=2 df2=12");
  // chi2_{0.05, 2} = 5.99146455 -> p = .05
  assertClose(chiPValue(5.99146455, 2), 0.05, 1e-5, "chi-square df=2");
  // z_{0.025} = 1.95996398 -> p = .05
  assertClose(normalCDF(0), 0.5, 1e-7, "normalCDF(0)");
  assertClose(zPValue(1.95996398), 0.05, 1e-5, "normal two-tailed z=1.96");
});

test("Psychometric scale scoring maps Likert text, reverse-scores (min+max)-val, handles missing cells, and preserves selected demographics", () => {
  const rows = [
    { ID: "P1", Gender: "Female", SecretNote: "skip", Q1: "Strongly Agree", Q2_rev: "Strongly Disagree", Q3: "Agree" },
    { ID: "P2", Gender: "Male", SecretNote: "skip", Q1: "Disagree", Q2_rev: "Strongly Agree", Q3: "" },
    { ID: "P3", Gender: "Female", SecretNote: "skip", Q1: null, Q2_rev: null, Q3: null },
  ];
  const scales = [
    {
      name: "Wellbeing",
      columns: ["Q1", "Q2_rev", "Q3"],
      reverseCols: ["Q2_rev"],
      valueMap: {
        "Strongly Disagree": 1,
        "Disagree": 2,
        "Neutral": 3,
        "Agree": 4,
        "Strongly Agree": 5,
      },
      min: 1,
      max: 5,
      method: "sum",
    },
    {
      name: "Wellbeing_Mean",
      columns: ["Q1", "Q2_rev", "Q3"],
      reverseCols: ["Q2_rev"],
      valueMap: {
        "Strongly Disagree": 1,
        "Disagree": 2,
        "Neutral": 3,
        "Agree": 4,
        "Strongly Agree": 5,
      },
      min: 1,
      max: 5,
      method: "mean",
    },
  ];

  const scored = scoreScaleDataset(rows, scales, ["ID", "Gender"]);

  // P1: Q1=5, Q2_rev=(1+5)-1=5, Q3=4 => Sum=14, Mean=14/3=4.667
  assert.equal(scored[0].ID, "P1");
  assert.equal(scored[0].Gender, "Female");
  assert.equal("SecretNote" in scored[0], false);
  assert.equal(scored[0].Wellbeing, 14);
  assert.equal(scored[0].Wellbeing_Mean, 4.667);
  assert.equal(scored[0].Wellbeing_flag, undefined);

  // P2: Q1=2, Q2_rev=(1+5)-5=1, Q3=missing => Sum=3, Mean=1.5, flag="1 missing"
  assert.equal(scored[1].Wellbeing, 3);
  assert.equal(scored[1].Wellbeing_Mean, 1.5);
  assert.equal(scored[1].Wellbeing_flag, "1 missing");

  // P3: all missing => null + "no data"
  assert.equal(scored[2].Wellbeing, null);
  assert.equal(scored[2].Wellbeing_flag, "no data");
});

test("Cronbach's alpha matches exact formula and reliability interpretation bands", () => {
  // Exact 5x3 matrix:
  // Col1: [1, 2, 3, 4, 5] -> var = 2.5
  // Col2: [1, 2, 3, 4, 5] -> var = 2.5
  // Col3: [2, 2, 3, 4, 4] -> var = 1.0
  // Sum scores: [4, 6, 9, 12, 14] -> mean = 9, devs = [-5, -3, 0, 3, 5] => SS = 68, var = 17.0
  // alpha = (3 / 2) * (1 - 6.0 / 17.0) = 1.5 * (11 / 17) = 33 / 34 = 0.970588235...
  const items = [
    [1, 1, 2],
    [2, 2, 2],
    [3, 3, 3],
    [4, 4, 4],
    [5, 5, 4],
  ];
  const res = cronbachAlpha(items);
  assert.ok(res);
  assert.equal(res.k, 3);
  assert.equal(res.nComplete, 5);
  assertClose(res.alpha, 33 / 34, 1e-10, "Cronbach alpha");
  assert.equal(res.band, "Excellent");

  // Guards
  assert.equal(cronbachAlpha([[1], [2], [3]]), null, "k < 2 returns null");
  assert.equal(cronbachAlpha([[1, 2]]), null, "n < 2 returns null");
  assert.equal(cronbachAlpha([[2, 2], [2, 2], [2, 2]]), null, "zero total variance returns null");
});

test("Independent-samples t-test matches pooled t, df, p, Cohen's d, Levene's F, and Welch's t", () => {
  // Group A: [10, 12, 14, 16, 18] -> m1=14, var1=10
  // Group B: [6, 8, 10, 12, 14]   -> m2=10, var2=10
  // Pooled var = 10, SE = sqrt(10*(0.2+0.2)) = 2, t = (14-10)/2 = 2, df = 8
  // Cohen's d = (14-10)/sqrt(10) = 4 / sqrt(10) = 1.264911064
  const a = [10, 12, 14, 16, 18];
  const b = [6, 8, 10, 12, 14];
  const res = tTestIndependent(a, b);
  assertClose(res.t, 2.0, 1e-10, "t");
  assert.equal(res.df, 8);
  assertClose(res.d, 4 / Math.sqrt(10), 1e-10, "Cohen's d");
  assertClose(res.p, 0.080516, 1e-5, "p-value");
  assertClose(res.leveneF, 0, 1e-12, "identical variances -> Levene F = 0");
  assertClose(res.welchT, 2.0, 1e-10, "equal variances -> Welch t matches Student t");
  assertClose(res.welchDf, 8, 1e-10, "equal sample sizes & variances -> Welch df matches pooled df");
});

test("Paired-samples t-test matches exact t, df, and mean difference", () => {
  // Diffs: [3, 4, 2, 5, 6] -> mean = 4, sd = sqrt(2.5), se = sqrt(2.5/5) = sqrt(0.5)
  // t = 4 / sqrt(0.5) = 5.656854249, df = 4, p = 0.0048157
  const pre = [23, 24, 22, 25, 26];
  const post = [20, 20, 20, 20, 20];
  const res = tTestPaired(pre, post);
  assert.equal(res.df, 4);
  assertClose(res.meanDiff, 4.0, 1e-12);
  assertClose(res.t, 4 / Math.sqrt(0.5), 1e-10);
  assertClose(res.p, 0.004816, 1e-5);
});

test("One-way ANOVA matches exact F, df, eta-squared, and p", () => {
  // Classic 3 groups: [2, 4, 6] (m=4, ss=8), [5, 7, 9] (m=7, ss=8), [8, 10, 12] (m=10, ss=8)
  // Grand mean = 7; SSB = 3*(9 + 0 + 9) = 54; SSW = 24
  // dfB = 2, dfW = 6; MSB = 27, MSW = 4 => F = 6.75; eta2 = 54/78 = 9/13
  const res = oneWayAnova([
    [2, 4, 6],
    [5, 7, 9],
    [8, 10, 12],
  ]);
  assert.equal(res.dfB, 2);
  assert.equal(res.dfW, 6);
  assertClose(res.f, 6.75, 1e-12);
  assertClose(res.eta2, 54 / 78, 1e-12);
  assertClose(res.p, 0.02914, 1e-4);
});

test("Pearson correlation and simple linear regression match exact OLS equations", () => {
  const x = [1, 2, 3, 4, 5];
  const y = [2, 4, 5, 4, 5];
  // mx=3, my=4; Sxx=10, Sxy=6, Syy=6 => b1=0.6, b0=2.2, r=6/sqrt(60), R2=36/60=0.6
  // SSE = 6 - 3.6 = 2.4, dfE = 3, MSE = 0.8 => F = 3.6/0.8 = 4.5, tB1 = sqrt(4.5)
  const pRes = pearson(x, y);
  assertClose(pRes.r, 6 / Math.sqrt(60), 1e-10);
  assert.equal(pRes.df, 3);
  assert.equal(pRes.n, 5);
  assertClose(pRes.p, 0.12399, 1e-4);

  const lr = linearRegression(x, y);
  assertClose(lr.b1, 0.6, 1e-12);
  assertClose(lr.b0, 2.2, 1e-12);
  assertClose(lr.r2, 0.6, 1e-12);
  assert.equal(lr.dfE, 3);
  assertClose(lr.F, 4.5, 1e-10);
  assertClose(lr.tB1 ** 2, lr.F, 1e-10, "t^2 equals F for simple regression");
  assertClose(lr.pB1, lr.pF, 1e-10);
});

test("Chi-square test of independence matches exact 2x2 contingency values", () => {
  // 2x2 table: [[15, 5], [5, 15]] => N=40, all expected=10
  // chi2 = 4 * (25/10) = 10, df = 1, Cramer's V = sqrt(10/40) = 0.5, p = 0.0015654
  const rows = [
    ...Array.from({ length: 15 }, () => ({ Group: "A", Pass: "Yes" })),
    ...Array.from({ length: 5 }, () => ({ Group: "A", Pass: "No" })),
    ...Array.from({ length: 5 }, () => ({ Group: "B", Pass: "Yes" })),
    ...Array.from({ length: 15 }, () => ({ Group: "B", Pass: "No" })),
  ];
  const res = chiSquareTest(rows, "Group", "Pass");
  assert.equal(res.df, 1);
  assertClose(res.chi2, 10.0, 1e-12);
  assertClose(res.v, 0.5, 1e-12);
  assertClose(res.p, 0.001565, 1e-5);
});

test("Non-parametric rank tests match IBM SPSS standards (tie adjustments & z-scores)", () => {
  // Tie average ranking
  assert.deepEqual(rankArray([10, 20, 20, 30]), [1, 2.5, 2.5, 4]);

  // Mann-Whitney U: distinct samples [1, 2, 3] vs [4, 5, 6] => U=0, meanU=4.5, sigmaU=sqrt(9*7/12)=sqrt(5.25)
  // IBM SPSS asymptotic Z = |U - meanU| / sigmaU (without 0.5 continuity correction)
  const mw = mannWhitneyU([1, 2, 3], [4, 5, 6]);
  assert.equal(mw.U, 0);
  assertClose(mw.z, 4.5 / Math.sqrt(5.25), 1e-10);
  assertClose(mw.p, 0.049535, 1e-5);

  // Midpoint tie guard: U === meanU => z = 0, p = 1
  const mwMid = mannWhitneyU([1, 4], [2, 3]); // ranks: [1,4] and [2,3], R1=5, U1=2=meanU
  assert.equal(mwMid.U, 2);
  assert.equal(mwMid.z, 0);
  assertClose(mwMid.p, 1.0, 1e-6);

  // Wilcoxon signed-rank: ignores zero differences, applies IBM SPSS tie-variance formula
  // Diffs: [3, 4, 2, 5, 0] -> non-zero n=4, all positive -> W=0, meanW=5, sigmaW=sqrt(4*5*9/24)=sqrt(7.5)
  const wx = wilcoxonSignedRank([13, 14, 12, 15, 10], [10, 10, 10, 10, 10]);
  assert.equal(wx.W, 0);
  assertClose(wx.z, 5.0 / Math.sqrt(7.5), 1e-10);

  // Equal paired vectors => n=0 guard returns p=1
  const wxZero = wilcoxonSignedRank([5, 5], [5, 5]);
  assert.equal(wxZero.W, 0);
  assert.equal(wxZero.z, 0);
  assert.equal(wxZero.p, 1);

  // Kruskal-Wallis: [1, 2, 3], [4, 5, 6], [7, 8, 9] => N=9, R=[6, 15, 24]
  // H = (12/90)*(36/3 + 225/3 + 576/3) - 30 = 7.2, df=2
  const kw = kruskalWallis([
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
  ]);
  assert.equal(kw.df, 2);
  assertClose(kw.H, 7.2, 1e-10);
  assertClose(kw.p, 0.027324, 1e-5);

  // Spearman perfect monotonic correlation
  const sp = spearman([10, 20, 30, 40, 50], [1, 4, 9, 16, 25]);
  assertClose(sp.r, 1.0, 1e-12);
  assert.equal(sp.n, 5);
});

test("Built-in sample dataset scores cleanly and passes reliability and group comparison checks", () => {
  const sample = getSampleDataset();
  const demoCols = ["Participant_ID", "Age", "Gender", "Group"];
  const scored = scoreScaleDataset(sample.rows, sample.scales, demoCols);

  assert.equal(scored.length, 10);
  assert.equal(scored.every((r) => typeof r.Wellbeing_Index === "number" && r.Wellbeing_Index >= 6 && r.Wellbeing_Index <= 30), true);

  // Cronbach's alpha on reverse-coded Wellbeing items from sample dataset
  const s = sample.scales[0];
  const itemMatrix = sample.rows.map((row) =>
    s.columns.map((col) => (s.reverseCols.includes(col) ? s.min + s.max - row[col] : row[col]))
  );
  const alphaRes = cronbachAlpha(itemMatrix);
  assert.ok(alphaRes && alphaRes.alpha > 0.9, `expected high internal consistency on sample data, got ${alphaRes?.alpha}`);

  // Independent t-test comparing Treatment vs Control Wellbeing_Index
  const treatment = scored.filter((r) => r.Group === "Treatment").map((r) => r.Wellbeing_Index);
  const control = scored.filter((r) => r.Group === "Control").map((r) => r.Wellbeing_Index);
  const tRes = tTestIndependent(treatment, control);
  assert.equal(tRes.df, 8);
  assert.ok(tRes.t > 0 && tRes.p < 0.01, "expected significant Wellbeing difference in sample dataset");
});

test("Standardized open-access scale presets have valid item maps and score accurately", () => {
  // Verify structural integrity of every shipped preset
  for (const preset of SCALE_PRESETS) {
    assert.ok(preset.itemCount > 0);
    assert.ok(preset.max > preset.min);
    const covered = new Set(preset.subscales.flatMap((s) => s.items));
    assert.equal(covered.size, preset.itemCount, `${preset.id} must cover all ${preset.itemCount} items`);
    preset.subscales.forEach((sub) => {
      sub.reverseItems.forEach((revItem) => {
        assert.ok(sub.items.includes(revItem), `${preset.id}:${sub.name} reverse item ${revItem} must belong to subscale`);
      });
    });
  }

  // Test PSS-10 end-to-end with demographic columns and text Likert responses
  const pss = SCALE_PRESETS.find((p) => p.id === "pss-10");
  const cols = ["Timestamp", "Age", ...Array.from({ length: 10 }, (_, i) => `PSS_${i + 1}`)];
  const startIdx = guessDefaultStartColumnIndex(cols, pss.itemCount);
  assert.equal(startIdx, 2, "skips Timestamp and Age to start at PSS_1");

  const row = { Timestamp: "2026-12-12", Age: 23 };
  // Set items 1,2,3,6,9,10 = "Often" -> "Fairly Often" (3), reversed items 4,5,7,8 = "Never" (0 -> reversed 4)
  for (let i = 1; i <= 10; i++) {
    row[`PSS_${i}`] = [4, 5, 7, 8].includes(i) ? "Never" : "Fairly Often";
  }
  const built = buildScalesFromPreset(pss, cols.slice(startIdx, startIdx + pss.itemCount), [row]);
  assert.equal(built.length, 1);
  assert.deepEqual(built[0].reverseCols, ["PSS_4", "PSS_5", "PSS_7", "PSS_8"]);
  assert.equal(built[0].valueMap["Never"], 0);
  assert.equal(built[0].valueMap["Fairly Often"], 3);

  const scored = scoreScaleDataset([row], built, ["Age"]);
  // 6 forward items * 3 + 4 reversed items * (4 - 0) = 18 + 16 = 34
  assert.equal(scored[0].PSS10_Total, 34);
  assert.equal(scored[0].Age, 23);

  // Verify DASS-21 allocates all 21 items cleanly across Depression, Anxiety, and Stress
  const dass = SCALE_PRESETS.find((p) => p.id === "dass-21");
  const dassCols = Array.from({ length: 21 }, (_, i) => `D${i + 1}`);
  const dassScales = buildScalesFromPreset(dass, dassCols, []);
  assert.equal(dassScales.length, 3);
  assert.equal(dassScales.reduce((sum, s) => sum + s.columns.length, 0), 21);
});

test("Contextual statistical guidance detects variance ratios, sparse chi-square cells, and effect sizes", () => {
  // High variance ratio (>4:1) & small group n warning for independent t-test
  const gA = [1, 2, 3, 4, 5]; // var = 2.5
  const gB = [10, 20, 30, 40, 50]; // var = 250 (ratio = 100:1)
  const tRes = tTestIndependent(gA, gB);
  const tGuidance = buildStatisticalGuidance("indep-t", tRes, { groupA: gA, groupB: gB });
  assert.match(tGuidance.effectBand, /Large effect/);
  assert.ok(tGuidance.cautions.some((c) => c.includes("Variance ratio exceeds 4:1")));
  assert.ok(tGuidance.cautions.some((c) => c.includes("Small group size")));

  // Chi-square expected count < 5 warning
  const sparseChi = buildStatisticalGuidance("chi2", {
    chi2: 3.2,
    df: 1,
    p: 0.07,
    v: 0.4,
    table: [
      [1, 3],
      [4, 2],
    ],
  });
  assert.ok(sparseChi.cautions.some((c) => c.includes("expected count < 5")));

  // Correlation non-causation warning
  const corrGuidance = buildStatisticalGuidance("correlation", { r: 0.42, df: 28, p: 0.02, n: 30 });
  assert.match(corrGuidance.effectBand, /Moderate association/);
  assert.ok(corrGuidance.cautions.some((c) => c.includes("cause-and-effect")));
});

test("SPSS benchmark validation suite passes 100% of cross-software comparisons", () => {
  const report = runSpssValidationSuite();
  assert.ok(report.summary.total >= 15);
  assert.equal(report.summary.failed, 0);
  assert.equal(report.summary.passed, report.summary.total);
  report.checks.forEach((check) => {
    assert.equal(check.passed, true, `${check.id} failed (diff=${check.absDiff})`);
  });
});
