import React from 'react';
import { correlation, formatNumber } from '../utils/stats';

export function CorrelationMatrix({ dataset, numericHeaders }) {
  return (
    <section id="matrix" className="panel">
      <div className="panel-header compact">
        <h3>Correlation Matrix</h3>
        <p>Quick scan of linear relationships across numeric datasets.</p>
      </div>
      <div className="matrix-grid" style={{ '--cols': numericHeaders.length + 1 }}>
        <span />
        {numericHeaders.map((header) => <strong key={header}>{header}</strong>)}
        {numericHeaders.map((rowHeader) => (
          <div className="matrix-row" key={rowHeader} style={{ display: 'contents' }}>
            <strong>{rowHeader}</strong>
            {numericHeaders.map((colHeader) => (
              <span key={colHeader}>{formatNumber(correlation(dataset.records, rowHeader, colHeader))}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

