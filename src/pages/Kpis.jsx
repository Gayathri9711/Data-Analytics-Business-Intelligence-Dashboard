import { useEffect, useState } from 'react';
import api, { errMsg, fmt } from '../api';

const AGGS = [['sum', 'Sum'], ['avg', 'Average'], ['count', 'Count'], ['min', 'Minimum'], ['max', 'Maximum']];

function status(pct) {
  if (pct >= 100) return ['Target met', 'good'];
  if (pct >= 75) return ['On track', 'warn'];
  return ['Behind target', 'bad'];
}

export default function Kpis() {
  const [kpis, setKpis] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [f, setF] = useState({ name: '', datasetId: '', field: '', agg: 'sum', target: '', unit: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const load = () => api.get('/kpis').then((r) => setKpis(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => {
    load();
    api.get('/datasets').then((r) => { setDatasets(r.data); if (r.data[0]) setF((x) => ({ ...x, datasetId: r.data[0].id })); });
  }, []);

  const numeric = (datasets.find((d) => d.id === Number(f.datasetId))?.columns || []).filter((c) => c.type === 'number');

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/kpis', { ...f, datasetId: Number(f.datasetId), field: f.agg === 'count' ? null : f.field });
      setF({ ...f, name: '', target: '', unit: '' }); setError(''); load();
    } catch (err) { setError(errMsg(err)); }
  };

  const remove = async (k) => { if (window.confirm(`Delete KPI "${k.name}"?`)) { await api.delete(`/kpis/${k.id}`); load(); } };

  return (
    <>
      <h1 className="page-title">KPI monitor</h1>
      {datasets.length === 0 && <div className="alert">Import a dataset on the Data sources page before adding KPIs.</div>}

      <form className="panel" onSubmit={add}>
        <h2>Add a KPI with a target</h2>
        {error && <div className="alert">{error}</div>}
        <div className="form-grid three">
          <label>KPI name<input required value={f.name} onChange={set('name')} placeholder="e.g. Annual revenue" /></label>
          <label>Dataset
            <select value={f.datasetId} onChange={(e) => setF({ ...f, datasetId: e.target.value, field: '' })}>
              {datasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label>Calculation
            <select value={f.agg} onChange={set('agg')}>{AGGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          {f.agg !== 'count' && (
            <label>Column
              <select required value={f.field} onChange={set('field')}>
                <option value="">Choose a number column</option>
                {numeric.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
            </label>
          )}
          <label>Target<input required type="number" min="0" step="any" value={f.target} onChange={set('target')} /></label>
          <label>Unit (optional)<input value={f.unit} onChange={set('unit')} placeholder="₹, %, units" /></label>
        </div>
        <div className="row-end"><button className="btn" disabled={!datasets.length}>Add KPI</button></div>
      </form>

      <div className="card-grid">
        {kpis.map((k) => {
          const pct = (k.value / k.target) * 100;
          const [label, tone] = status(pct);
          return (
            <div className="panel" key={k.id}>
              <div className="row-between"><h2>{k.name}</h2><span className={`pill ${tone}`}>{label}</span></div>
              <div className="kpi-big">{k.unit === '₹' ? '₹' : ''}{fmt(k.value)}{k.unit && k.unit !== '₹' ? ` ${k.unit}` : ''}</div>
              <p className="muted small">Target {k.unit === '₹' ? '₹' : ''}{fmt(k.target)} · {pct.toFixed(0)}% · {k.dataset_name}</p>
              <div className="bar"><div className={`bar-fill ${tone}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
              <button className="link danger" onClick={() => remove(k)}>Delete</button>
            </div>
          );
        })}
        {kpis.length === 0 && <p className="muted">No KPIs yet. Add one above to track progress against a target.</p>}
      </div>
    </>
  );
}
