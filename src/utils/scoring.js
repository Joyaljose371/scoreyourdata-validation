// src/utils/scoring.js
// Pure psychometric subscale scoring helper (reverse coding, Likert word mapping, sum/mean aggregation).

export function scoreScaleDataset(rows, scales, demoColsForOutput = []) {
  return rows.map((row, idx) => {
    const record = { respondent: idx + 1 };
    demoColsForOutput.forEach((c) => {
      record[c] = row[c];
    });
    scales.forEach((s) => {
      if (!s.columns.length) return;
      let total = 0;
      let n = 0;
      let missing = 0;
      s.columns.forEach((c) => {
        const raw = row[c];
        if (raw === null || raw === undefined || String(raw).trim() === "") {
          missing += 1;
          return;
        }
        const key = String(raw).trim();
        const num = s.valueMap[key];
        if (num === undefined || num === "" || Number.isNaN(Number(num))) {
          missing += 1;
          return;
        }
        const val = s.reverseCols.includes(c) ? (s.min + s.max) - Number(num) : Number(num);
        total += val;
        n += 1;
      });
      if (n === 0) {
        record[s.name] = null;
        record[`${s.name}_flag`] = "no data";
        return;
      }
      record[s.name] = Math.round((s.method === "mean" ? total / n : total) * 1000) / 1000;
      if (missing > 0) record[`${s.name}_flag`] = `${missing} missing`;
    });
    return record;
  });
}
