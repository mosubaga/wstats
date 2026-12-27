import React from 'react';
import { formatNumber } from '../utils/stats';

const FIVE_NUMBER_METRICS = [
  ['Min', 'min'],
  ['Q1', 'q1'],
  ['Median', 'median'],
  ['Q3', 'q3'],
  ['Max', 'max'],
  ['Range', 'range'],
];

export function FiveNumberSummary({ summary }) {
  return (
    <article className="panel">
      <div className="panel-header compact">
        <h3>Five-Number Summary</h3>
      </div>
      <div className="five-number">
        {FIVE_NUMBER_METRICS.map(([label, key]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{formatNumber(summary?.[key])}</strong>
          </div>
        ))}
      </div>
    </article>
  );
}

