// src/utils/scalePresets.js
// Standardized, open-access psychometric scale blueprints for psychology research.

export const SCALE_PRESETS = [
  {
    id: "pss-10",
    name: "PSS-10 — Perceived Stress Scale",
    shortName: "PSS-10",
    itemCount: 10,
    min: 0,
    max: 4,
    method: "sum",
    citation: "Cohen, S., Kamarck, T., & Mermelstein, R. (1983). Journal of Health and Social Behavior, 24(4), 385–396.",
    anchors: "0 = Never, 1 = Almost Never, 2 = Sometimes, 3 = Fairly Often, 4 = Very Often",
    textKeyMap: {
      never: 0,
      "almost never": 1,
      sometimes: 2,
      "fairly often": 3,
      "very often": 4,
    },
    subscales: [
      {
        name: "PSS10_Total",
        items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        reverseItems: [4, 5, 7, 8],
      },
    ],
    interpretationNote:
      "Total range 0–40 (sum of all 10 items after reversing Items 4, 5, 7, 8). Commonly grouped in research as 0–13 (low), 14–26 (moderate), and 27–40 (high perceived stress). Not a diagnostic instrument.",
  },
  {
    id: "rses-0-3",
    name: "RSES — Rosenberg Self-Esteem Scale (0–3)",
    shortName: "RSES (0–3)",
    itemCount: 10,
    min: 0,
    max: 3,
    method: "sum",
    citation: "Rosenberg, M. (1965). Society and the adolescent self-image. Princeton University Press.",
    anchors: "0 = Strongly Disagree, 1 = Disagree, 2 = Agree, 3 = Strongly Agree",
    textKeyMap: {
      "strongly disagree": 0,
      disagree: 1,
      agree: 2,
      "strongly agree": 3,
    },
    subscales: [
      {
        name: "RSES_SelfEsteem",
        items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        reverseItems: [2, 5, 6, 8, 9],
      },
    ],
    interpretationNote:
      "Total range 0–30 using 0–3 scoring after reverse-scoring Items 2, 5, 6, 8, and 9. Higher scores reflect higher global self-esteem.",
  },
  {
    id: "rses-1-4",
    name: "RSES — Rosenberg Self-Esteem Scale (1–4)",
    shortName: "RSES (1–4)",
    itemCount: 10,
    min: 1,
    max: 4,
    method: "sum",
    citation: "Rosenberg, M. (1965). Society and the adolescent self-image. Princeton University Press.",
    anchors: "1 = Strongly Disagree, 2 = Disagree, 3 = Agree, 4 = Strongly Agree",
    textKeyMap: {
      "strongly disagree": 1,
      disagree: 2,
      agree: 3,
      "strongly agree": 4,
    },
    subscales: [
      {
        name: "RSES_SelfEsteem",
        items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        reverseItems: [2, 5, 6, 8, 9],
      },
    ],
    interpretationNote:
      "Total range 10–40 using 1–4 scoring after reverse-scoring Items 2, 5, 6, 8, and 9. Higher scores reflect higher global self-esteem.",
  },
  {
    id: "phq-9",
    name: "PHQ-9 — Patient Health Questionnaire",
    shortName: "PHQ-9",
    itemCount: 9,
    min: 0,
    max: 3,
    method: "sum",
    citation: "Kroenke, K., Spitzer, R. L., & Williams, J. B. (2001). Journal of General Internal Medicine, 16(9), 606–613.",
    anchors: "0 = Not at all, 1 = Several days, 2 = More than half the days, 3 = Nearly every day",
    textKeyMap: {
      "not at all": 0,
      "several days": 1,
      "more than half the days": 2,
      "nearly every day": 3,
    },
    subscales: [
      {
        name: "PHQ9_Total",
        items: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        reverseItems: [],
      },
    ],
    interpretationNote:
      "Total range 0–27 (no reverse-scored items). Research severity bands: 0–4 minimal, 5–9 mild, 10–14 moderate, 15–19 moderately severe, 20–27 severe. For research screening only—never a standalone clinical diagnosis.",
  },
  {
    id: "gad-7",
    name: "GAD-7 — Generalized Anxiety Disorder Scale",
    shortName: "GAD-7",
    itemCount: 7,
    min: 0,
    max: 3,
    method: "sum",
    citation: "Spitzer, R. L., Kroenke, K., Williams, J. B., & Löwe, B. (2006). Archives of Internal Medicine, 166(10), 1092–1097.",
    anchors: "0 = Not at all, 1 = Several days, 2 = More than half the days, 3 = Nearly every day",
    textKeyMap: {
      "not at all": 0,
      "several days": 1,
      "more than half the days": 2,
      "nearly every day": 3,
    },
    subscales: [
      {
        name: "GAD7_Total",
        items: [1, 2, 3, 4, 5, 6, 7],
        reverseItems: [],
      },
    ],
    interpretationNote:
      "Total range 0–21 (no reverse-scored items). Research severity bands: 0–4 minimal, 5–9 mild, 10–14 moderate, 15–21 severe. For research screening only—not a clinical diagnosis.",
  },
  {
    id: "who-5",
    name: "WHO-5 — Well-Being Index",
    shortName: "WHO-5",
    itemCount: 5,
    min: 0,
    max: 5,
    method: "sum",
    citation: "World Health Organization. (1998). Wellbeing Measures in Primary Health Care/The DepCare Project.",
    anchors: "0 = At no time, 1 = Some of the time, 2 = Less than half of the time, 3 = More than half of the time, 4 = Most of the time, 5 = All of the time",
    textKeyMap: {
      "at no time": 0,
      "some of the time": 1,
      "less than half of the time": 2,
      "more than half of the time": 3,
      "most of the time": 4,
      "all of the time": 5,
    },
    subscales: [
      {
        name: "WHO5_RawSum",
        items: [1, 2, 3, 4, 5],
        reverseItems: [],
      },
    ],
    interpretationNote:
      "Raw sum ranges 0–25 (no reverse items). Standard WHO reporting multiplies the raw sum by 4 to express wellbeing on a 0–100 percentage scale.",
  },
  {
    id: "dass-21",
    name: "DASS-21 — Depression, Anxiety & Stress Scales",
    shortName: "DASS-21",
    itemCount: 21,
    min: 0,
    max: 3,
    method: "sum",
    citation: "Lovibond, S. H., & Lovibond, P. F. (1995). Manual for the Depression Anxiety Stress Scales (2nd ed.). Psychology Foundation.",
    anchors: "0 = Did not apply to me at all, 1 = Applied to me to some degree, 2 = Applied to me to a considerable degree, 3 = Applied to me very much",
    textKeyMap: {
      "did not apply to me at all": 0,
      "applied to me to some degree": 1,
      "applied to me to a considerable degree": 2,
      "applied to me very much": 3,
      "never": 0,
      "sometimes": 1,
      "often": 2,
      "almost always": 3,
    },
    subscales: [
      {
        name: "DASS21_Depression",
        items: [3, 5, 10, 13, 16, 17, 21],
        reverseItems: [],
      },
      {
        name: "DASS21_Anxiety",
        items: [2, 4, 7, 9, 15, 19, 20],
        reverseItems: [],
      },
      {
        name: "DASS21_Stress",
        items: [1, 6, 8, 11, 12, 14, 18],
        reverseItems: [],
      },
    ],
    interpretationNote:
      "Computes raw 7-item subscale sums (0–21 each, no reverse items). To compare against standard DASS-42 severity cutoffs, multiply each subscale sum by 2 in your interpretation/report. Not a clinical diagnostic tool.",
  },
];

const DEMOGRAPHIC_COL_RE = /^(timestamp|participant|subject|respondent|id|age|gender|sex|group|condition|cohort|class|grade|email|name|date)/i;

export function guessDefaultStartColumnIndex(columns, itemCount) {
  if (!Array.isArray(columns) || columns.length < itemCount) return 0;
  const maxStart = columns.length - itemCount;
  const firstNonDemo = columns.findIndex((col, idx) => idx <= maxStart && !DEMOGRAPHIC_COL_RE.test(String(col).trim()));
  return firstNonDemo >= 0 ? firstNonDemo : 0;
}

export function buildScalesFromPreset(preset, orderedItemColumns, rows = []) {
  if (!preset) throw new Error("Scale preset is required.");
  if (!Array.isArray(orderedItemColumns) || orderedItemColumns.length !== preset.itemCount) {
    throw new Error(`${preset.shortName} requires ${preset.itemCount} item columns.`);
  }

  return preset.subscales.map((sub) => {
    const columns = sub.items.map((itemNum) => orderedItemColumns[itemNum - 1]);
    const reverseCols = sub.reverseItems.map((itemNum) => orderedItemColumns[itemNum - 1]);

    const uniq = new Set();
    rows.forEach((row) => {
      columns.forEach((col) => {
        const val = row[col];
        if (val !== null && val !== undefined && String(val).trim() !== "") {
          uniq.add(String(val).trim());
        }
      });
    });

    const valueMap = {};
    uniq.forEach((rawKey) => {
      const normalized = rawKey.toLowerCase();
      if (normalized in preset.textKeyMap) {
        valueMap[rawKey] = preset.textKeyMap[normalized];
        return;
      }
      const leadingNumMatch = rawKey.match(/^(-?\d+(?:\.\d+)?)\s*[-:=]/);
      if (leadingNumMatch) {
        valueMap[rawKey] = Number(leadingNumMatch[1]);
        return;
      }
      const n = Number(rawKey);
      valueMap[rawKey] = Number.isNaN(n) ? "" : n;
    });

    return {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `preset-${sub.name}-${Date.now()}`,
      name: sub.name,
      columns,
      valueMap,
      reverseCols,
      method: preset.method,
      min: preset.min,
      max: preset.max,
      presetId: preset.id,
    };
  });
}
