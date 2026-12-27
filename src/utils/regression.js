import { fUpperTail, normalQuantile, studentTTwoTailed } from './distributions';

// Gauss-Jordan inversion with partial pivoting. Returns null when the matrix is singular.
function invert(matrix) {
  const size = matrix.length;
  const work = matrix.map((row, i) => [...row, ...Array.from({ length: size }, (_, j) => (i === j ? 1 : 0))]);
  const scale = Math.max(...matrix.map((row, i) => Math.abs(row[i])), 1e-300);

  for (let col = 0; col < size; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < size; row += 1) {
      if (Math.abs(work[row][col]) > Math.abs(work[pivot][col])) pivot = row;
    }
    if (Math.abs(work[pivot][col]) < scale * 1e-12) return null;
    [work[col], work[pivot]] = [work[pivot], work[col]];

    const divisor = work[col][col];
    for (let j = 0; j < 2 * size; j += 1) work[col][j] /= divisor;
    for (let row = 0; row < size; row += 1) {
      if (row === col) continue;
      const factor = work[row][col];
      if (factor === 0) continue;
      for (let j = 0; j < 2 * size; j += 1) work[row][j] -= factor * work[col][j];
    }
  }
  return work.map((row) => row.slice(size));
}

export function linearRegression(records, response, predictors) {
  const rows = records.filter((row) => typeof row[response] === 'number' && predictors.every((p) => typeof row[p] === 'number'));
  const n = rows.length;
  const k = predictors.length + 1;
  if (n <= k) throw new Error(`Fitting ${k} coefficients needs more than ${k} complete rows (found ${n}).`);

  const X = rows.map((row) => [1, ...predictors.map((p) => row[p])]);
  const y = rows.map((row) => row[response]);
  const yMean = y.reduce((acc, value) => acc + value, 0) / n;
  const sst = y.reduce((acc, value) => acc + (value - yMean) ** 2, 0);
  if (sst === 0) throw new Error(`${response} is constant, so there is no variation to explain.`);

  const xtx = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => X.reduce((acc, xi) => acc + xi[i] * xi[j], 0)));
  const xty = Array.from({ length: k }, (_, i) => X.reduce((acc, xi, r) => acc + xi[i] * y[r], 0));
  const inverse = invert(xtx);
  if (!inverse) throw new Error('Predictors are perfectly collinear (or constant). Remove a redundant predictor.');

  const beta = inverse.map((row) => row.reduce((acc, value, j) => acc + value * xty[j], 0));
  const fitted = X.map((xi) => xi.reduce((acc, value, j) => acc + value * beta[j], 0));
  const residuals = y.map((value, i) => value - fitted[i]);
  const sse = residuals.reduce((acc, value) => acc + value ** 2, 0);
  const dfModel = k - 1;
  const dfResidual = n - k;
  const mse = sse / dfResidual;
  const residualSe = Math.sqrt(mse);
  const r2 = 1 - sse / sst;
  const adjustedR2 = 1 - ((1 - r2) * (n - 1)) / dfResidual;
  const fStatistic = mse > 0 ? ((sst - sse) / dfModel) / mse : Infinity;

  const coefficients = ['Intercept', ...predictors].map((term, j) => {
    const se = Math.sqrt(Math.max(0, mse * inverse[j][j]));
    const t = se > 0 ? beta[j] / se : (beta[j] === 0 ? NaN : Infinity * Math.sign(beta[j]));
    return { term, estimate: beta[j], se, t, p: studentTTwoTailed(t, dfResidual) };
  });

  const observations = rows.map((row, i) => {
    const leverage = X[i].reduce((acc, xij, a) => acc + xij * X[i].reduce((inner, xib, b) => inner + inverse[a][b] * xib, 0), 0);
    const denominator = residualSe * Math.sqrt(Math.max(0, 1 - leverage));
    return {
      id: row.id,
      x: predictors.map((p) => row[p]),
      y: y[i],
      fitted: fitted[i],
      residual: residuals[i],
      leverage,
      studentized: denominator > 0 ? residuals[i] / denominator : 0,
    };
  });

  // Blom plotting positions for the normal Q-Q plot.
  const qq = observations
    .map((obs) => obs.studentized)
    .sort((a, b) => a - b)
    .map((value, i) => ({ x: normalQuantile((i + 1 - 0.375) / (n + 0.25)), y: value }));

  return {
    n,
    dropped: records.length - n,
    coefficients,
    r2,
    adjustedR2,
    residualSe,
    fStatistic,
    fP: fUpperTail(fStatistic, dfModel, dfResidual),
    dfModel,
    dfResidual,
    observations,
    qq,
  };
}
