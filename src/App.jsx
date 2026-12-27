import React, { useMemo, useRef, useState } from 'react';
import { ChartPanel } from './components/ChartPanel';
import { CorrelationMatrix } from './components/CorrelationMatrix';
import { DataTable } from './components/DataTable';
import { FiveNumberSummary } from './components/FiveNumberSummary';
import { RegressionPanel } from './components/RegressionPanel';
import { Sidebar } from './components/Sidebar';
import { SummaryGrid } from './components/SummaryGrid';
import { Topbar } from './components/Topbar';
import { SAMPLE_ROWS } from './constants';
import { makeDataset, parseCsv } from './utils/data';
import { histogram, summarize } from './utils/stats';

export function App() {
  const [columnCount, setColumnCount] = useState(4);
  const [dataset, setDataset] = useState(() => makeDataset(SAMPLE_ROWS, 4));
  const [selectedMetric, setSelectedMetric] = useState('Revenue');
  const [compareMetric, setCompareMetric] = useState('Expenses');
  const [chartType, setChartType] = useState('line');
  const [importStatus, setImportStatus] = useState('Sample data loaded.');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const numericHeaders = useMemo(
    () => dataset.headers.filter((header) => dataset.records.some((row) => typeof row[header] === 'number')),
    [dataset],
  );
  const labelHeader = dataset.headers.find((header) => !numericHeaders.includes(header)) || dataset.headers[0];
  const activeMetric = numericHeaders.includes(selectedMetric) ? selectedMetric : numericHeaders[0];
  const secondaryMetric = numericHeaders.includes(compareMetric) ? compareMetric : numericHeaders[1] || numericHeaders[0];
  const values = dataset.records.map((row) => row[activeMetric]).filter((value) => typeof value === 'number');
  const summary = summarize(values);
  const hist = histogram(values);
  const labels = dataset.records.map((row, index) => String(row[labelHeader] || index + 1));

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Only CSV files can be imported.');
      event.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      const next = makeDataset(parseCsv(text), Number(columnCount));
      setDataset(next);
      setSelectedMetric(next.headers.find((header) => next.records.some((row) => typeof row[header] === 'number')) || next.headers[0]);
      setCompareMetric(next.headers[1] || next.headers[0]);
      setImportStatus(`${file.name} imported with ${next.records.length} rows and ${next.headers.length} columns.`);
    } catch (err) {
      setError(err.message);
    } finally {
      event.target.value = '';
    }
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <Sidebar
          columnCount={columnCount}
          error={error}
          fileRef={fileRef}
          importStatus={importStatus}
          onColumnCountChange={setColumnCount}
          onFileChange={handleFile}
          onImportClick={() => fileRef.current?.click()}
        />

        <section className="content">
          <Topbar
            activeMetric={activeMetric}
            compareMetric={secondaryMetric}
            dataset={dataset}
            numericHeaders={numericHeaders}
            onCompareMetricChange={setCompareMetric}
            onSelectedMetricChange={setSelectedMetric}
          />

          <SummaryGrid summary={summary} />

          <section className="analysis-layout">
            <ChartPanel
              activeMetric={activeMetric}
              chartType={chartType}
              dataset={dataset}
              hist={hist}
              labels={labels}
              numericHeaders={numericHeaders}
              secondaryMetric={secondaryMetric}
              values={values}
              onChartTypeChange={setChartType}
            />
            <FiveNumberSummary summary={summary} />
          </section>

          <RegressionPanel
            dataset={dataset}
            defaultPredictor={secondaryMetric}
            defaultResponse={activeMetric}
            numericHeaders={numericHeaders}
          />

          <DataTable dataset={dataset} />
          <CorrelationMatrix dataset={dataset} numericHeaders={numericHeaders} />
        </section>
      </section>
    </main>
  );
}

