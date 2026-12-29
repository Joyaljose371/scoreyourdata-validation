// src/utils/interpretation.js
// Generates methodological assumption warnings and practical effect-size guidance for test results.
import { fmt, pfmt, sampVar } from "./stats.js";

function classifyD(d) {
  const absD = Math.abs(d);
  if (absD < 0.2) return "Negligible effect (|d| < 0.20)";
  if (absD < 0.5) return "Small effect (0.20 <= |d| < 0.50)";
  if (absD < 0.8) return "Medium effect (0.50 <= |d| < 0.80)";
  return "Large effect (|d| >= 0.80)";
}

function classifyR(r) {
  const absR = Math.abs(r);
  if (absR < 0.1) return "Negligible association (|r| < 0.10)";
  if (absR < 0.3) return "Weak / small association (0.10 <= |r| < 0.30)";
  if (absR < 0.5) return "Moderate association (0.30 <= |r| < 0.50)";
  return "Strong association (|r| >= 0.50)";
}

function classifyEta2(eta2) {
  if (eta2 < 0.01) return "Negligible effect (η² < .01)";
  if (eta2 < 0.06) return "Small effect (.01 <= η² < .06)";
  if (eta2 < 0.14) return "Medium effect (.06 <= η² < .14)";
  return "Large effect (η² >= .14)";
}

function classifyR2(r2) {
  const pct = (r2 * 100).toFixed(1);
  if (r2 < 0.02) return `Very small variance explained (${pct}%)`;
  if (r2 < 0.13) return `Small variance explained (${pct}%)`;
  if (r2 < 0.26) return `Moderate variance explained (${pct}%)`;
  return `Substantial variance explained (${pct}%)`;
}

export function buildStatisticalGuidance(testId, rawResult, context = {}) {
  const cautions = [];
  let effectBand = null;
  let interpretationTip = "";

  if (testId === "indep-t") {
    effectBand = classifyD(rawResult.d);
    const { groupA = [], groupB = [] } = context;
    if (rawResult.n1 < 15 || rawResult.n2 < 15) {
      cautions.push(`Small group size (n₁ = ${rawResult.n1}, n₂ = ${rawResult.n2}): verify approximate normality or cross-check with Mann-Whitney U.`);
    }
    if (Number.isFinite(rawResult.leveneP) && rawResult.leveneP < 0.05 && Number.isFinite(rawResult.welchT)) {
      cautions.push(
        `Levene's test indicates unequal variances (F = ${fmt(rawResult.leveneF)}, p ${pfmt(rawResult.leveneP)}). Report Welch's unequal-variances result: t(${fmt(rawResult.welchDf, 1)}) = ${fmt(rawResult.welchT)}, p ${pfmt(rawResult.welchP)}.`
      );
    }
    if (groupA.length > 1 && groupB.length > 1) {
      const v1 = sampVar(groupA);
      const v2 = sampVar(groupB);
      const minV = Math.min(v1, v2);
      const maxV = Math.max(v1, v2);
      if (minV > 0 && maxV / minV > 4) {
        cautions.push("Variance ratio exceeds 4:1 across groups. Student's pooled t assumes equal variances; verify with Welch's t or Mann-Whitney U.");
      }
    }
    if (rawResult.p < 0.05 && Math.abs(rawResult.d) < 0.2) {
      cautions.push("Statistically significant (p < .05) with a negligible Cohen's d—report practical importance carefully.");
    }
    interpretationTip = "Independent-samples t compares two group means; pair the p-value with Cohen's d and group M/SD in your Results section.";
  } else if (testId === "paired-t") {
    if (rawResult.n < 15) {
      cautions.push(`Small paired sample (n = ${rawResult.n}): verify paired differences are roughly symmetric/normal, or compare with Wilcoxon signed-rank.`);
    }
    interpretationTip = "Paired t tests within-subject change between two time points or conditions; report mean difference alongside t, df, and p.";
  } else if (testId === "anova") {
    effectBand = classifyEta2(rawResult.eta2);
    const groups = context.groups || [];
    const minN = groups.length ? Math.min(...groups.map((g) => g.length)) : 0;
    if (minN > 0 && minN < 10) {
      cautions.push(`Smallest group has only n = ${minN} observations; verify normality and variance homogeneity or cross-check with Kruskal-Wallis.`);
    }
    if (rawResult.p < 0.05) {
      cautions.push("Omnibus ANOVA shows at least one group mean differs—run pairwise follow-up comparisons (with multiple-testing correction) to identify which groups differ.");
    }
    interpretationTip = "Report omnibus F(df_between, df_within), exact p-value, and η² (proportion of variance explained by the grouping factor).";
  } else if (testId === "correlation") {
    effectBand = classifyR(rawResult.r);
    if (rawResult.n < 20) {
      cautions.push(`Small sample (n = ${rawResult.n}): correlation estimates can fluctuate widely and are sensitive to outliers.`);
    }
    cautions.push("Correlation measures linear association only and does not establish cause-and-effect in observational surveys.");
    interpretationTip = "Check scatterplots for outliers or non-linear relationships; report r, df = n - 2, and p.";
  } else if (testId === "regression") {
    effectBand = classifyR2(rawResult.r2);
    if ((rawResult.dfE + 2) < 20) {
      cautions.push(`Small sample size (n = ${rawResult.dfE + 2}): verify residual normality, linearity, and influential outliers.`);
    }
    cautions.push("Regression from cross-sectional survey data shows predictive association, not causal proof.");
    interpretationTip = "Report unstandardized slope b, t(df), p, and R² to indicate how much outcome variance the predictor accounts for.";
  } else if (testId === "chi2") {
    effectBand = `Cramér's V = ${rawResult.v.toFixed(3)} (${rawResult.v < 0.1 ? "negligible" : rawResult.v < 0.3 ? "small to medium" : "large"} association)`;
    const table = rawResult.table || [];
    if (table.length) {
      const N = table.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0);
      const rowTot = table.map((row) => row.reduce((a, b) => a + b, 0));
      const colTot = table[0].map((_, j) => table.reduce((s, row) => s + row[j], 0));
      let lowExpected = 0;
      let totalCells = 0;
      rowTot.forEach((rt) => {
        colTot.forEach((ct) => {
          totalCells += 1;
          if ((rt * ct) / N < 5) lowExpected += 1;
        });
      });
      if (lowExpected > 0 && lowExpected / totalCells > 0.2) {
        cautions.push(`${lowExpected} of ${totalCells} cells have expected count < 5 (exceeding 20%). Standard χ² p-values may be inaccurate—consider Fisher's exact test or collapsing sparse categories.`);
      }
    }
    interpretationTip = "Chi-square tests categorical independence; accompany χ² and p with Cramér's V and cell frequencies.";
  } else if (testId === "mannwhitney") {
    if ((context.n1 || 0) < 10 || (context.n2 || 0) < 10) {
      cautions.push(`Small group size (n₁ = ${context.n1}, n₂ = ${context.n2}): this tool uses the asymptotic z-approximation; verify with exact Mann-Whitney tables if reporting small samples.`);
    }
    interpretationTip = "Mann-Whitney U evaluates rank differences between two independent groups without assuming normality.";
  } else if (testId === "wilcoxon") {
    if ((context.n || 0) < 15) {
      cautions.push(`Small non-tied sample (n = ${context.n}): asymptotic z-approximation is less exact below n = 15.`);
    }
    interpretationTip = "Wilcoxon signed-rank compares paired median/rank shifts while excluding exact zero differences.";
  } else if (testId === "kruskal") {
    if (rawResult.p < 0.05) {
      cautions.push("Significant Kruskal-Wallis H indicates rank differences across groups—use pairwise Mann-Whitney follow-ups (adjusted for multiple tests) to locate specific pairs.");
    }
    interpretationTip = "Kruskal-Wallis is the distribution-free rank alternative to one-way ANOVA across 3+ groups.";
  } else if (testId === "spearman") {
    effectBand = classifyR(rawResult.r);
    cautions.push("Spearman ρ measures monotonic rank association and does not imply causation.");
    interpretationTip = "Use Spearman ρ when scales are strictly ordinal or monotonic but non-linear.";
  }

  return { effectBand, cautions, interpretationTip };
}
