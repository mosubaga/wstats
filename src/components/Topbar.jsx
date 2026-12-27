import React from 'react';
export function Topbar({ activeMetric, compareMetric, dataset, numericHeaders, onCompareMetricChange, onSelectedMetricChange }) {
  return (
    <header className="topbar">
      <div>
        <h2>Statistical Workspace</h2>
        <p>{dataset.records.length} data points / {numericHeaders.length} numeric datasets / browser-only calculations</p>
      </div>
      <div className="metric-selectors">
        <label>
          Primary
          <select value={activeMetric || ''} onChange={(event) => onSelectedMetricChange(event.target.value)}>
            {numericHeaders.map((header) => <option key={header}>{header}</option>)}
          </select>
        </label>
        <label>
          Compare
          <select value={compareMetric || ''} onChange={(event) => onCompareMetricChange(event.target.value)}>
            {numericHeaders.map((header) => <option key={header}>{header}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}

