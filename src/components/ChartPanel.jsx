import React from 'react';
import { Bar, Doughnut, Line, Scatter } from 'react-chartjs-2';
import { chartOptions } from '../chartSetup';
import { CHART_PALETTE, DOUGHNUT_PALETTE } from '../constants';
import { dotPlot, formatNumber, kernelDensity } from '../utils/stats';
import { BoxPlot } from './BoxPlot';
import { StemAndLeaf } from './StemAndLeaf';

const CHART_TYPES = [
  ['line', 'Line', 'Trend of each numeric column across rows.'],
  ['bar', 'Bar', 'Row-by-row values of each numeric column.'],
  ['histogram', 'Histogram', 'Frequency of the primary variable in equal-width bins.'],
  ['density', 'Density', 'Smoothed histogram (Gaussian kernel density estimate) with a rug of observations.'],
  ['box', 'Box plot', 'Five-number summary with Tukey fences to flag outliers.'],
  ['dot', 'Dot plot', 'One dot per observation, stacked by value.'],
  ['stem', 'Stem-and-leaf', 'Tukey stem-and-leaf display that keeps the original digits.'],
  ['scatter', 'Scatter', 'Primary variable plotted against the compare variable.'],
  ['pie', 'Pie', 'Share of the primary variable across the first 12 rows.'],
];

export function ChartPanel({ activeMetric, chartType, dataset, hist, labels, numericHeaders, secondaryMetric, values, onChartTypeChange }) {
  const seriesData = {
    labels,
    datasets: numericHeaders.slice(0, 5).map((header, index) => ({
      label: header,
      data: dataset.records.map((row) => row[header]),
      borderColor: CHART_PALETTE[index],
      backgroundColor: chartType === 'bar' ? CHART_PALETTE[index] : `${CHART_PALETTE[index]}33`,
      tension: 0.32,
    })),
  };

  function renderChart() {
    if (chartType === 'bar') return <Bar data={seriesData} options={chartOptions()} />;

    if (chartType === 'histogram') {
      const data = {
        labels: hist.labels,
        datasets: [{ label: activeMetric, data: hist.counts, backgroundColor: '#5f8f3e', borderColor: '#46702a', borderWidth: 1 }],
      };
      return <Bar data={data} options={chartOptions({ xTitle: activeMetric, yTitle: 'Count' })} />;
    }

    if (chartType === 'density') {
      const { points, bandwidth } = kernelDensity(values);
      const data = {
        datasets: [
          {
            label: `${activeMetric} density (bandwidth ${formatNumber(bandwidth)})`,
            data: points,
            borderColor: '#46702a',
            backgroundColor: '#5f8f3e33',
            fill: true,
            pointRadius: 0,
            tension: 0.2,
          },
          {
            label: 'Observations',
            data: values.map((value) => ({ x: value, y: 0 })),
            showLine: false,
            pointStyle: 'line',
            rotation: 90,
            pointRadius: 7,
            borderColor: '#c05f2c',
            borderWidth: 1.5,
          },
        ],
      };
      return <Line data={data} options={chartOptions({ xTitle: activeMetric, yTitle: 'Density', xLinear: true })} />;
    }

    if (chartType === 'box') return <BoxPlot metric={activeMetric} values={values} />;

    if (chartType === 'dot') {
      const { points, maxStack, binWidth } = dotPlot(values);
      const data = {
        datasets: [{
          label: binWidth ? `${activeMetric} (grouped in bins of width ${formatNumber(binWidth)})` : activeMetric,
          data: points,
          backgroundColor: '#5f8f3e',
          borderColor: '#46702a',
          pointRadius: Math.max(2.5, Math.min(7, 150 / Math.max(maxStack, 1))),
        }],
      };
      const options = chartOptions({ xTitle: activeMetric, hideY: true });
      options.scales.y.max = maxStack + 1;
      return <Scatter data={data} options={options} />;
    }

    if (chartType === 'stem') return <StemAndLeaf metric={activeMetric} values={values} />;

    if (chartType === 'scatter') {
      const data = {
        datasets: [{
          label: `${activeMetric} vs ${secondaryMetric}`,
          data: dataset.records
            .filter((row) => typeof row[activeMetric] === 'number' && typeof row[secondaryMetric] === 'number')
            .map((row) => ({ x: row[secondaryMetric], y: row[activeMetric] })),
          backgroundColor: '#5f8f3e',
        }],
      };
      return <Scatter data={data} options={chartOptions({ xTitle: secondaryMetric, yTitle: activeMetric })} />;
    }

    if (chartType === 'pie') {
      const data = {
        labels: labels.slice(0, 12),
        datasets: [{ data: values.slice(0, 12), backgroundColor: DOUGHNUT_PALETTE }],
      };
      return <Doughnut data={data} options={chartOptions({ scales: false })} />;
    }

    return <Line data={seriesData} options={chartOptions()} />;
  }

  const description = (CHART_TYPES.find(([value]) => value === chartType) || CHART_TYPES[0])[2];

  return (
    <article id="charts" className="panel chart-panel">
      <div className="panel-header stacked">
        <div>
          <h3>Interactive Visualization</h3>
          <p>{description}</p>
        </div>
        <div className="segmented wrap">
          {CHART_TYPES.map(([value, label]) => (
            <button key={value} className={chartType === value ? 'active' : ''} onClick={() => onChartTypeChange(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-frame">{renderChart()}</div>
    </article>
  );
}
