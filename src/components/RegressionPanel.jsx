import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Scatter } from 'react-chartjs-2';
import { chartOptions } from '../chartSetup';
import { linearRegression } from '../utils/regression';
import { formatNumber, formatPValue } from '../utils/stats';

const DIAGNOSTIC_VIEWS = [
  ['fit', 'Fit'],
  ['residuals', 'Residuals vs fitted'],
  ['qq', 'Normal Q-Q'],
];

function referenceLine(label, from, to) {
  return {
    label,
    data: [from, to],
    showLine: true,
    pointRadius: 0,
    borderColor: '#c05f2c',
    borderWidth: 2,
    borderDash: [6, 4],
  };
}

function diagnosticChart(view, model, response, predictors) {
  const points = (data, label) => ({ label, data, backgroundColor: '#5f8f3e', borderColor: '#46702a' });
  const { observations, qq } = model;

  if (view === 'residuals') {
    const fitted = observations.map((obs) => obs.fitted);
    return {
      data: {
        datasets: [
          points(observations.map((obs) => ({ x: obs.fitted, y: obs.residual })), 'Residuals'),
          referenceLine('Zero', { x: Math.min(...fitted), y: 0 }, { x: Math.max(...fitted), y: 0 }),
        ],
      },
      options: chartOptions({ xTitle: `Fitted ${response}`, yTitle: 'Residual' }),
    };
  }

  if (view === 'qq') {
    const lo = Math.min(qq[0].x, qq[0].y);
    const hi = Math.max(qq[qq.length - 1].x, qq[qq.length - 1].y);
    return {
      data: { datasets: [points(qq, 'Studentized residuals'), referenceLine('y = x', { x: lo, y: lo }, { x: hi, y: hi })] },
      options: chartOptions({ xTitle: 'Theoretical normal quantile', yTitle: 'Studentized residual' }),
    };
  }

  if (predictors.length === 1) {
    const [intercept, slope] = model.coefficients.map((c) => c.estimate);
    const xs = observations.map((obs) => obs.x[0]);
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    return {
      data: {
        datasets: [
          points(observations.map((obs) => ({ x: obs.x[0], y: obs.y })), 'Observed'),
          { ...referenceLine('Least-squares line', { x: lo, y: intercept + slope * lo }, { x: hi, y: intercept + slope * hi }), borderDash: [] },
        ],
      },
      options: chartOptions({ xTitle: predictors[0], yTitle: response }),
    };
  }

  const ys = observations.flatMap((obs) => [obs.y, obs.fitted]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  return {
    data: {
      datasets: [
        points(observations.map((obs) => ({ x: obs.fitted, y: obs.y })), 'Observed vs fitted'),
        referenceLine('y = x', { x: lo, y: lo }, { x: hi, y: hi }),
      ],
    },
    options: chartOptions({ xTitle: `Fitted ${response}`, yTitle: `Observed ${response}` }),
  };
}

function equation(response, coefficients) {
  const [intercept, ...slopes] = coefficients;
  const terms = slopes.map((c) => `${c.estimate < 0 ? '−' : '+'} ${formatNumber(Math.abs(c.estimate))}·${c.term}`);
  return `Predicted ${response} = ${formatNumber(intercept.estimate)} ${terms.join(' ')}`;
}

export function RegressionPanel({ dataset, defaultPredictor, defaultResponse, numericHeaders }) {
  const [responseChoice, setResponseChoice] = useState(defaultResponse);
  const [predictorChoice, setPredictorChoice] = useState([defaultPredictor]);
  const [view, setView] = useState('fit');

  const response = numericHeaders.includes(responseChoice) ? responseChoice : numericHeaders[0];
  const candidates = numericHeaders.filter((header) => header !== response);
  const chosen = predictorChoice.filter((header) => candidates.includes(header));
  const predictors = chosen.length ? chosen : candidates.slice(0, 1);

  let model = null;
  let error = '';
  if (!predictors.length) {
    error = 'Regression needs at least two numeric columns.';
  } else {
    try {
      model = linearRegression(dataset.records, response, predictors);
    } catch (err) {
      error = err.message;
    }
  }

  function togglePredictor(header) {
    setPredictorChoice(predictors.includes(header) ? predictors.filter((p) => p !== header) : [...predictors, header]);
  }

  const chart = model && diagnosticChart(view, model, response, predictors);
  const flagged = model ? model.observations.filter((obs) => Math.abs(obs.studentized) > 2) : [];
  const stats = model ? [
    ['R²', formatNumber(model.r2)],
    ['Adjusted R²', formatNumber(model.adjustedR2)],
    ['Residual SE', formatNumber(model.residualSe)],
    [`F (${model.dfModel}, ${model.dfResidual})`, formatNumber(model.fStatistic)],
    ['Model p-value', formatPValue(model.fP)],
    ['Observations', model.n],
  ] : [];

  return (
    <section id="regression" className="panel">
      <div className="panel-header compact">
        <h3>Linear Regression</h3>
        <p>Ordinary least squares with coefficient t-tests and residual diagnostics.</p>
      </div>

      <div className="regression-controls">
        <label>
          Response (Y)
          <select value={response || ''} onChange={(event) => setResponseChoice(event.target.value)}>
            {numericHeaders.map((header) => <option key={header}>{header}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Predictors (X)</legend>
          <div className="chip-row">
            {candidates.map((header) => {
              const checked = predictors.includes(header);
              return (
                <label key={header} className={`chip ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={checked && predictors.length === 1}
                    onChange={() => togglePredictor(header)}
                  />
                  {header}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {error && <div className="error"><AlertCircle size={16} /> {error}</div>}

      {model && (
        <>
          <div className="stat-tiles">
            {stats.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          <div className="regression-layout">
            <div className="regression-results">
              <p className="equation">{equation(response, model.coefficients)}</p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Term</th><th>Estimate</th><th>Std. error</th><th>t</th><th>p-value</th></tr>
                  </thead>
                  <tbody>
                    {model.coefficients.map((c) => (
                      <tr key={c.term}>
                        <td>{c.term}</td>
                        <td>{formatNumber(c.estimate)}</td>
                        <td>{formatNumber(c.se)}</td>
                        <td>{formatNumber(c.t)}</td>
                        <td className={c.p < 0.05 ? 'significant' : ''}>{formatPValue(c.p)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="diagnostic-notes">
                <li>p-values below 0.05 are highlighted; each tests whether that coefficient is zero.</li>
                <li>
                  {flagged.length
                    ? `${flagged.length} observation${flagged.length === 1 ? '' : 's'} with |studentized residual| > 2 (rows ${flagged.slice(0, 10).map((obs) => obs.id).join(', ')}${flagged.length > 10 ? ', …' : ''}).`
                    : 'No observations with |studentized residual| > 2.'}
                </li>
                {model.dropped > 0 && <li>{model.dropped} row{model.dropped === 1 ? '' : 's'} with missing values excluded.</li>}
              </ul>
            </div>

            <div className="regression-chart">
              <div className="segmented">
                {DIAGNOSTIC_VIEWS.map(([value, label]) => (
                  <button key={value} className={view === value ? 'active' : ''} onClick={() => setView(value)}>
                    {value === 'fit' && predictors.length > 1 ? 'Observed vs fitted' : label}
                  </button>
                ))}
              </div>
              <div className="chart-frame">
                <Scatter data={chart.data} options={chart.options} />
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
