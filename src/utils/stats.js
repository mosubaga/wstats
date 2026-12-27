export function quantile(values, q) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] === undefined ? sorted[base] : sorted[base] + rest * (sorted[base + 1] - sorted[base]);
}

export function summarize(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((acc, value) => acc + value, 0);
  const mean = sum / values.length;
  const variance = values.length > 1
    ? values.reduce((acc, value) => acc + (value - mean) ** 2, 0) / (values.length - 1)
    : 0;
  const q1 = quantile(values, 0.25);
  const median = quantile(values, 0.5);
  const q3 = quantile(values, 0.75);
  const trim = Math.floor(values.length * 0.1);
  const trimmed = sorted.slice(trim, values.length - trim || values.length);
  const trimmedMean = trimmed.reduce((acc, value) => acc + value, 0) / trimmed.length;
  return {
    n: values.length,
    mean,
    median,
    trimmedMean,
    variance,
    stdev: Math.sqrt(variance),
    min: sorted[0],
    q1,
    q3,
    max: sorted[sorted.length - 1],
    range: sorted[sorted.length - 1] - sorted[0],
    iqr: q3 - q1,
  };
}

export function histogram(values) {
  if (!values.length) return { labels: [], counts: [] };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const bucketCount = Math.min(12, Math.max(4, Math.ceil(Math.sqrt(values.length))));
  const width = (max - min || 1) / bucketCount;
  const counts = Array.from({ length: bucketCount }, () => 0);
  values.forEach((value) => {
    const index = Math.min(bucketCount - 1, Math.floor((value - min) / width));
    counts[index] += 1;
  });
  const labels = counts.map((_, index) => `${(min + width * index).toFixed(1)}-${(min + width * (index + 1)).toFixed(1)}`);
  return { labels, counts };
}

export function formatNumber(value) {
  return Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: 3 }) : '-';
}

export function correlation(records, xKey, yKey) {
  const pairs = records
    .map((row) => [row[xKey], row[yKey]])
    .filter(([x, y]) => typeof x === 'number' && typeof y === 'number');
  if (pairs.length < 2) return 0;
  const xMean = pairs.reduce((acc, [x]) => acc + x, 0) / pairs.length;
  const yMean = pairs.reduce((acc, [, y]) => acc + y, 0) / pairs.length;
  const numerator = pairs.reduce((acc, [x, y]) => acc + (x - xMean) * (y - yMean), 0);
  const xDenominator = Math.sqrt(pairs.reduce((acc, [x]) => acc + (x - xMean) ** 2, 0));
  const yDenominator = Math.sqrt(pairs.reduce((acc, [, y]) => acc + (y - yMean) ** 2, 0));
  return numerator / (xDenominator * yDenominator || 1);
}

export function formatPValue(p) {
  if (!Number.isFinite(p)) return '-';
  return p < 0.001 ? '< 0.001' : p.toFixed(3);
}

export function niceTicks(min, max, count = 6) {
  let lo = min;
  let hi = max;
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const rough = (hi - lo) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / magnitude;
  const step = (normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10) * magnitude;
  const ticks = [];
  for (let tick = Math.floor(lo / step) * step; tick <= Math.ceil(hi / step) * step + step / 2; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
  }
  return ticks;
}

export function boxPlotStats(values) {
  const summary = summarize(values);
  if (!summary) return null;
  const lowerFence = summary.q1 - 1.5 * summary.iqr;
  const upperFence = summary.q3 + 1.5 * summary.iqr;
  const inside = values.filter((value) => value >= lowerFence && value <= upperFence);
  return {
    ...summary,
    lowerFence,
    upperFence,
    whiskerLow: Math.min(...inside),
    whiskerHigh: Math.max(...inside),
    outliers: values.filter((value) => value < lowerFence || value > upperFence).sort((a, b) => a - b),
  };
}

// Gaussian kernel density estimate with Silverman's rule-of-thumb bandwidth.
export function kernelDensity(values, steps = 120) {
  const summary = summarize(values);
  if (!summary || summary.n < 2) return { points: [], bandwidth: 0 };
  const spread = Math.min(summary.stdev, summary.iqr / 1.34) || summary.stdev || 1;
  const bandwidth = 0.9 * spread * summary.n ** -0.2;
  const start = summary.min - 3 * bandwidth;
  const end = summary.max + 3 * bandwidth;
  const norm = summary.n * bandwidth * Math.sqrt(2 * Math.PI);
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const x = start + ((end - start) * i) / steps;
    const density = values.reduce((acc, value) => acc + Math.exp(-0.5 * ((x - value) / bandwidth) ** 2), 0) / norm;
    return { x, y: density };
  });
  return { points, bandwidth };
}

// Stacked dots per value; continuous data with many distinct values is grouped into bins.
export function dotPlot(values, maxBins = 40) {
  if (!values.length) return { points: [], maxStack: 0, binWidth: 0 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binned = new Set(values).size > maxBins;
  const binWidth = binned ? (max - min) / maxBins : 0;
  const keyed = binned
    ? values.map((value) => min + (Math.min(maxBins - 1, Math.floor((value - min) / binWidth)) + 0.5) * binWidth)
    : values;
  const stacks = new Map();
  const points = [...keyed].sort((a, b) => a - b).map((x) => {
    const y = (stacks.get(x) || 0) + 1;
    stacks.set(x, y);
    return { x, y };
  });
  return { points, maxStack: Math.max(...stacks.values()), binWidth };
}

function buildStems(values, leafUnit) {
  const groups = new Map();
  values.forEach((value) => {
    const scaled = Math.round(value / leafUnit);
    const negative = scaled < 0;
    const magnitude = Math.abs(scaled);
    const stem = Math.floor(magnitude / 10);
    // Negative stems sort as -0.5, -1.5, ... so "-0" lands between "-1" and "0".
    const order = negative ? -stem - 0.5 : stem;
    if (!groups.has(order)) groups.set(order, []);
    groups.get(order).push(magnitude % 10);
  });

  const orders = [...groups.keys()];
  const lo = Math.min(...orders);
  const hi = Math.max(...orders);
  const sequence = [];
  for (let order = lo; order <= Math.min(hi, -0.5); order += 1) sequence.push(order);
  for (let order = Math.max(lo, 0); order <= hi; order += 1) sequence.push(order);

  return sequence.map((order) => {
    const leaves = groups.get(order) || [];
    leaves.sort((a, b) => (order < 0 ? b - a : a - b));
    return { stem: order < 0 ? `-${-order - 0.5}` : String(order), leaves: leaves.join('') };
  });
}

export function stemAndLeaf(values, maxStems = 20) {
  if (!values.length) return { rows: [], leafUnit: 1 };
  const range = Math.max(...values) - Math.min(...values) || Math.abs(values[0]) || 1;
  let leafUnit = 10 ** (Math.floor(Math.log10(range)) - 2);
  let rows = buildStems(values, leafUnit);
  // Coarsen while there are too many stems, or every leaf is 0 (the unit is finer than the data).
  while (rows.length > maxStems || (rows.length > 1 && rows.every((row) => /^0*$/.test(row.leaves)))) {
    leafUnit *= 10;
    rows = buildStems(values, leafUnit);
  }
  return { rows, leafUnit };
}
