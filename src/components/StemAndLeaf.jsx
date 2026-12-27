import React from 'react';
import { formatNumber, stemAndLeaf } from '../utils/stats';

export function StemAndLeaf({ metric, values }) {
  const { rows, leafUnit } = stemAndLeaf(values);
  if (!rows.length) return <p className="empty-note">No numeric values to display.</p>;

  const width = Math.max(...rows.map((row) => row.stem.length));
  const example = rows.find((row) => row.leaves.length);
  const sign = example.stem.startsWith('-') ? -1 : 1;
  const exampleValue = sign * (Math.abs(Number(example.stem)) * 10 + Number(example.leaves[0])) * leafUnit;

  return (
    <div className="stem-leaf">
      <pre aria-label={`Stem-and-leaf display of ${metric}`}>
        {rows.map((row) => `${row.stem.padStart(width)} | ${row.leaves}`).join('\n')}
      </pre>
      <p className="chart-caption">
        Leaf unit = {formatNumber(leafUnit)}. Key: {example.stem} | {example.leaves[0]} represents {formatNumber(exampleValue)}.
      </p>
    </div>
  );
}
