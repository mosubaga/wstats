import React from 'react';
import { formatNumber } from '../utils/stats';

const SUMMARY_METRICS = [
  ['Mean', 'mean'],
  ['Median', 'median'],
  ['Std. dev.', 'stdev'],
  ['Variance', 'variance'],
  ['IQR', 'iqr'],
  ['Trimmed mean', 'trimmedMean'],
];

export function SummaryGrid({ summary }) {
  return (
    <section id="summary" className="summary-grid">
      {SUMMARY_METRICS.map(([label, key]) => (
        <article className="metric-card" key={label}>
          <span>{label}</span>
          <strong>{formatNumber(summary?.[key])}</strong>
        </article>
      ))}
    </section>
  );
}

