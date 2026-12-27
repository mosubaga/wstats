import React from 'react';
import { AlertCircle, BarChart3, FileUp, Grid3X3, Sigma, Table2, TrendingUp } from 'lucide-react';
import { MAX_DATASETS } from '../constants';

export function Sidebar({ columnCount, error, fileRef, importStatus, onColumnCountChange, onFileChange, onImportClick }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Sigma size={28} />
        <div>
          <h1>WStats</h1>
          <span>Frontend statistics lab</span>
        </div>
      </div>

      <div className="control-group">
        <label htmlFor="columnCount">CSV columns to import</label>
        <input
          id="columnCount"
          min="1"
          max={MAX_DATASETS}
          type="number"
          value={columnCount}
          onChange={(event) => onColumnCountChange(Number(event.target.value))}
        />
      </div>

      <button className="primary-button" onClick={onImportClick}>
        <FileUp size={18} /> Import CSV
      </button>
      <input ref={fileRef} className="hidden" type="file" accept=".csv,text/csv" onChange={onFileChange} />

      <div className="status-line">{importStatus}</div>
      {error && <div className="error"><AlertCircle size={16} /> {error}</div>}

      <nav className="nav-stack" aria-label="Analysis sections">
        <a href="#summary"><Sigma size={17} /> Summaries</a>
        <a href="#charts"><BarChart3 size={17} /> Charts</a>
        <a href="#regression"><TrendingUp size={17} /> Regression</a>
        <a href="#table"><Table2 size={17} /> Data grid</a>
        <a href="#matrix"><Grid3X3 size={17} /> Matrix</a>
      </nav>
    </aside>
  );
}

