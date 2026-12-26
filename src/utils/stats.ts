import type { HistogramBin, RegressionResult, ScatterPoint, StatsSummary } from '../types';

export function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * p;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  if (s.length % 2 === 0) {
    return (s[mid - 1] + s[mid]) / 2;
  }
  return s[mid];
}

/**
 * Menghitung ringkasan statistika dengan metode Tukey hinges / split-half
 * agar selaras dengan pembelajaran SMA di Indonesia (Q1 = median paruh bawah,
 * Q3 = median paruh atas, IQR = Q3 - Q1, batas pencilan 1,5 × IQR).
 */
export function computeStats(rawValues: number[]): StatsSummary {
  const sorted = [...rawValues].filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) {
    return {
      sorted: [],
      n: 0,
      min: 0,
      max: 0,
      mean: 0,
      q1: 0,
      q2: 0,
      q3: 0,
      iqr: 0,
      lowerFence: 0,
      upperFence: 0,
      whiskerMin: 0,
      whiskerMax: 0,
      outliers: [],
    };
  }

  const min = sorted[0];
  const max = sorted[n - 1];
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const q2 = medianOf(sorted);

  const mid = Math.floor(n / 2);
  const lowerHalf = sorted.slice(0, mid);
  const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);

  const q1 = lowerHalf.length > 0 ? medianOf(lowerHalf) : min;
  const q3 = upperHalf.length > 0 ? medianOf(upperHalf) : max;
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const outliers = sorted.filter((v) => v < lowerFence || v > upperFence);
  const inliers = sorted.filter((v) => v >= lowerFence && v <= upperFence);
  const whiskerMin = inliers.length > 0 ? inliers[0] : min;
  const whiskerMax = inliers.length > 0 ? inliers[inliers.length - 1] : max;

  return {
    sorted,
    n,
    min,
    max,
    mean,
    q1,
    q2,
    q3,
    iqr,
    lowerFence,
    upperFence,
    whiskerMin,
    whiskerMax,
    outliers,
  };
}

export function buildHistogramBins(
  values: number[],
  binWidth: number,
  domainMin: number,
  domainMax: number
): HistogramBin[] {
  const safeWidth = Math.max(1, binWidth);
  const startFloor = Math.floor(domainMin / safeWidth) * safeWidth;
  const endCeil = Math.ceil(domainMax / safeWidth) * safeWidth;
  const bins: HistogramBin[] = [];

  for (let start = startFloor; start < endCeil; start += safeWidth) {
    const end = start + safeWidth;
    const isLast = end >= endCeil;
    const binValues = values.filter((v) =>
      isLast ? v >= start && v <= end : v >= start && v < end
    );
    bins.push({
      start,
      end,
      count: binValues.length,
      values: binValues,
      label: `${start}–${end}`,
    });
  }

  return bins;
}

export function computeRegression(points: ScatterPoint[]): RegressionResult {
  const n = points.length;
  if (n < 2) {
    return { slope: 0, intercept: 0, r: 0, rSquared: 0 };
  }
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;

  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    cov += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }

  const slope = varX === 0 ? 0 : cov / varX;
  const intercept = meanY - slope * meanX;
  const denom = Math.sqrt(varX * varY);
  const r = denom === 0 ? 0 : cov / denom;
  return {
    slope,
    intercept,
    r,
    rSquared: r * r,
  };
}

export function formatIdNumber(val: number, decimals = 1): string {
  if (!Number.isFinite(val)) return '0';
  const rounded = Number(val.toFixed(decimals));
  return rounded.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function describeCorrelation(r: number): {
  label: string;
  direction: string;
  strength: string;
} {
  const absR = Math.abs(r);
  const direction = r > 0.05 ? 'Positif' : r < -0.05 ? 'Negatif' : 'Tidak ada arah linear';
  let strength = 'Sangat lemah / tidak berkorelasi';
  if (absR >= 0.8) strength = 'Sangat kuat';
  else if (absR >= 0.6) strength = 'Kuat';
  else if (absR >= 0.4) strength = 'Sedang';
  else if (absR >= 0.2) strength = 'Lemah';

  const label =
    absR < 0.2
      ? 'Hampir tidak ada korelasi linear'
      : `Korelasi ${direction.toLowerCase()} ${strength.toLowerCase()}`;

  return { label, direction, strength };
}
