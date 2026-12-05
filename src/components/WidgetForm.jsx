import { useState } from 'react';

const TYPES = [['kpi', 'KPI number'], ['bar', 'Bar chart'], ['line', 'Line chart'], ['pie', 'Doughnut chart'], ['table', 'Table']];
const AGGS = [['sum', 'Sum'], ['avg', 'Average'], ['count', 'Count'], ['min', 'Minimum'], ['max', 'Maximum']];

export default function WidgetForm({ datasets, onSave, onCancel, error }) {
  const [f, setF] = useState({
    type: 'bar', title: '', datasetId: datasets[0]?.id || '', xField: '', yField: '',
    agg: 'sum', bucket: 'none', limit: 12, span: 2, format: 'number',
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const ds = datasets.find((d) => d.id === Number(f.datasetId));
  const cols = ds?.columns || [];
  const numeric = cols.filter((c) => c.type === 'number');
  const xCol = cols.find((c) => c.name === f.xField);
  const isKpi = f.type === 'kpi';

  const submit = (e) => {
    e.preventDefault();
    onSave({
      type: f.type,
      title: f.title,
      config: {
        datasetId: Number(f.datasetId),
        xField: isKpi ? undefined : f.xField,
        yField: f.agg === 'count' ? undefined : f.yField,
        agg: f.agg,
        bucket: xCol?.type === 'date' ? f.bucket : 'none',
        limit: Number(f.limit),
        span: isKpi ? 1 : Number(f.span),
        format: f.format,
      },
    });
  };

  return (
    <div className="modal-bg" onClick={onCancel}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Add widget</h2>
        {error && <div className="alert">{error}</div>}
        {datasets.length === 0 && <div className="alert">Import a dataset first (Data sources page).</div>}
        <div className="form-grid">
          <label>Widget type
            <select value={f.type} onChange={set('type')}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label>Title<input required value={f.title} onChange={set('title')} placeholder="e.g. Revenue by region" /></label>
          <label>Dataset
            <select value={f.datasetId} onChange={(e) => setF({ ...f, datasetId: e.target.value, xField: '', yField: '' })}>
              {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label>Calculation
            <select value={f.agg} onChange={set('agg')}>{AGGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          {!isKpi && (
            <label>Group by (X axis)
              <select required value={f.xField} onChange={set('xField')}>
                <option value="">Choose a column</option>
                {cols.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.type})</option>)}
              </select>
            </label>
          )}
          {f.agg !== 'count' && (
            <label>Value column
              <select required value={f.yField} onChange={set('yField')}>
                <option value="">Choose a number column</option>
                {numeric.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </label>
          )}
          {!isKpi && xCol?.type === 'date' && (
            <label>Group dates by
              <select value={f.bucket} onChange={set('bucket')}>
                <option value="month">Month</option><option value="year">Year</option><option value="none">Exact date</option>
              </select>
            </label>
          )}
          {!isKpi && <label>Max items<input type="number" min="1" max="200" value={f.limit} onChange={set('limit')} /></label>}
          {!isKpi && (
            <label>Width
              <select value={f.span} onChange={set('span')}>
                <option value="2">Half</option><option value="4">Full</option>
              </select>
            </label>
          )}
          {isKpi && (
            <label>Format
              <select value={f.format} onChange={set('format')}><option value="number">Number</option><option value="currency">Currency (₹)</option></select>
            </label>
          )}
        </div>
        <div className="row-end">
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn" disabled={datasets.length === 0}>Add widget</button>
        </div>
      </form>
    </div>
  );
}
