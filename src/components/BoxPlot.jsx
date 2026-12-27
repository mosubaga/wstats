import React from 'react';
import { boxPlotStats, formatNumber, niceTicks } from '../utils/stats';

const WIDTH = 800;
const HEIGHT = 300;
const MARGIN = 40;
const AXIS_Y = 250;
const CENTER_Y = 130;
const BOX_HALF = 50;

export function BoxPlot({ metric, values }) {
  const stats = boxPlotStats(values);
  if (!stats) return <p className="empty-note">No numeric values to plot.</p>;

  const ticks = niceTicks(stats.min, stats.max);
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const x = (value) => MARGIN + ((value - lo) / (hi - lo)) * (WIDTH - 2 * MARGIN);

  return (
    <div className="box-plot">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`Box-and-whisker plot of ${metric}`}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line className="bp-grid" x1={x(tick)} x2={x(tick)} y1={30} y2={AXIS_Y} />
            <text className="bp-tick" x={x(tick)} y={AXIS_Y + 24} textAnchor="middle">{formatNumber(tick)}</text>
          </g>
        ))}
        <line className="bp-axis" x1={MARGIN} x2={WIDTH - MARGIN} y1={AXIS_Y} y2={AXIS_Y} />
        <text className="bp-title" x={WIDTH / 2} y={HEIGHT - 4} textAnchor="middle">{metric}</text>

        <line className="bp-whisker" x1={x(stats.whiskerLow)} x2={x(stats.q1)} y1={CENTER_Y} y2={CENTER_Y} />
        <line className="bp-whisker" x1={x(stats.q3)} x2={x(stats.whiskerHigh)} y1={CENTER_Y} y2={CENTER_Y} />
        {[stats.whiskerLow, stats.whiskerHigh].map((value, index) => (
          <line key={index} className="bp-whisker" x1={x(value)} x2={x(value)} y1={CENTER_Y - 24} y2={CENTER_Y + 24}>
            <title>{`Whisker: ${formatNumber(value)}`}</title>
          </line>
        ))}
        <rect className="bp-box" x={x(stats.q1)} y={CENTER_Y - BOX_HALF} width={Math.max(1, x(stats.q3) - x(stats.q1))} height={BOX_HALF * 2}>
          <title>{`Q1 ${formatNumber(stats.q1)} · Q3 ${formatNumber(stats.q3)} · IQR ${formatNumber(stats.iqr)}`}</title>
        </rect>
        <line className="bp-median" x1={x(stats.median)} x2={x(stats.median)} y1={CENTER_Y - BOX_HALF} y2={CENTER_Y + BOX_HALF}>
          <title>{`Median: ${formatNumber(stats.median)}`}</title>
        </line>
        <path className="bp-mean" d={`M ${x(stats.mean)} ${CENTER_Y - 9} l 9 9 l -9 9 l -9 -9 Z`}>
          <title>{`Mean: ${formatNumber(stats.mean)}`}</title>
        </path>
        {stats.outliers.map((value, index) => (
          <circle key={index} className="bp-outlier" cx={x(value)} cy={CENTER_Y} r={7}>
            <title>{`Outlier: ${formatNumber(value)}`}</title>
          </circle>
        ))}
      </svg>
      <p className="chart-caption">
        Box = Q1–Q3, line = median, diamond = mean. Whiskers reach the most extreme values within 1.5 × IQR
        ({formatNumber(stats.lowerFence)} to {formatNumber(stats.upperFence)}).{' '}
        {stats.outliers.length
          ? `${stats.outliers.length} outlier${stats.outliers.length === 1 ? '' : 's'}: ${stats.outliers.slice(0, 8).map(formatNumber).join(', ')}${stats.outliers.length > 8 ? ', …' : ''}.`
          : 'No outliers.'}
      </p>
    </div>
  );
}
