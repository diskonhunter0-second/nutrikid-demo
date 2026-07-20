/*
 * MADM engine — ported 1:1 from SPK_Menu_Gizi 2.xlsx (sheets: Data, SAW, WP).
 * SAW  : cost -> r = min(col)/x   | benefit -> r = x/max(col)   | Vi = sum(r * w)
 * WP   : signed weights (cost = -w, benefit = +w) | Si = prod(x ^ w) | Vi = Si / sum(S)
 */

const MADM = (() => {
  const CRITERIA = [
    { code: "C1", name: "Gula Tambahan", unit: "g", type: "cost", weight: 0.22 },
    { code: "C2", name: "Serat", unit: "g", type: "benefit", weight: 0.20 },
    { code: "C3", name: "Lemak Jenuh", unit: "g", type: "cost", weight: 0.15 },
    { code: "C4", name: "Protein", unit: "g", type: "benefit", weight: 0.13 },
    { code: "C5", name: "Harga per porsi", unit: "Rp", type: "cost", weight: 0.08 },
    { code: "C6", name: "Kalori", unit: "kkal", type: "benefit", weight: 0.12 },
    { code: "C7", name: "Nutrisi Tidur (Mg-Triptofan)", unit: "mg", type: "benefit", weight: 0.10 },
  ];

  const DEFAULT_ALTERNATIVES = [
    { name: "Menu Sehat Premium", values: [10, 25, 5, 30, 35000, 450, 45] },
    { name: "Menu Ekonomis Standar", values: [25, 10, 15, 15, 15000, 400, 60] },
    { name: "Menu Nabati/Ikan", values: [15, 20, 8, 25, 20000, 380, 70] },
  ];

  function computeSAW(alternatives, criteria = CRITERIA) {
    const cols = criteria.map((_, j) => alternatives.map((a) => a.values[j]));
    const mins = cols.map((col) => Math.min(...col));
    const maxs = cols.map((col) => Math.max(...col));
    return alternatives.map((a) => {
      let v = 0;
      const r = [];
      criteria.forEach((c, j) => {
        const x = a.values[j];
        const rij = c.type === "cost" ? mins[j] / x : x / maxs[j];
        r.push(rij);
        v += rij * c.weight;
      });
      return { name: a.name, r, v };
    });
  }

  function computeWP(alternatives, criteria = CRITERIA) {
    const s = alternatives.map((a) => {
      let p = 1;
      criteria.forEach((c, j) => {
        const x = a.values[j];
        const w = c.type === "cost" ? -c.weight : c.weight;
        p *= Math.pow(x, w);
      });
      return p;
    });
    const sum = s.reduce((acc, v) => acc + v, 0);
    return alternatives.map((a, i) => ({ name: a.name, s: s[i], v: s[i] / sum }));
  }

  // rank descending: highest value = rank 1
  function withRank(rows) {
    const sorted = [...rows].sort((a, b) => b.v - a.v);
    return rows.map((row) => ({ ...row, rank: sorted.findIndex((r) => r === row) + 1 }));
  }

  function evaluate(alternatives = DEFAULT_ALTERNATIVES, criteria = CRITERIA) {
    const saw = withRank(computeSAW(alternatives, criteria));
    const wp = withRank(computeWP(alternatives, criteria));
    const combined = alternatives.map((a, i) => ({
      name: a.name,
      saw: saw[i].v,
      sawRank: saw[i].rank,
      wp: wp[i].v,
      wpRank: wp[i].rank,
      agree: saw[i].rank === wp[i].rank,
    }));
    const bestName = combined.find((c) => c.sawRank === 1)?.name;
    return { criteria, alternatives, saw, wp, combined, bestName };
  }

  // 0-1 normalized values per alternative per criterion, for radar chart display
  function normalizedProfile(alternatives, criteria = CRITERIA) {
    const cols = criteria.map((_, j) => alternatives.map((a) => a.values[j]));
    const mins = cols.map((col) => Math.min(...col));
    const maxs = cols.map((col) => Math.max(...col));
    return alternatives.map((a) => ({
      name: a.name,
      profile: criteria.map((c, j) => {
        const x = a.values[j];
        const lo = mins[j], hi = maxs[j];
        if (hi === lo) return 1;
        const norm = (x - lo) / (hi - lo);
        return c.type === "cost" ? 1 - norm : norm;
      }),
    }));
  }

  return { CRITERIA, DEFAULT_ALTERNATIVES, computeSAW, computeWP, evaluate, normalizedProfile };
})();
