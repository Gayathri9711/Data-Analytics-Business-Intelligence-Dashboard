import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { download, errMsg } from '../api';
import WidgetCard from '../components/WidgetCard';
import WidgetForm from '../components/WidgetForm';

export default function DashboardView() {
  const { id } = useParams();
  const [dash, setDash] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState('');
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    api.get(`/dashboards/${id}`).then((r) => setDash(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  useEffect(() => { load(); api.get('/datasets').then((r) => setDatasets(r.data)); }, [load]);

  const addWidget = async (body) => {
    try { await api.post(`/dashboards/${id}/widgets`, body); setAdding(false); setFormError(''); load(); }
    catch (e) { setFormError(errMsg(e)); }
  };

  const removeWidget = async (w) => {
    if (!window.confirm(`Remove "${w.title}"?`)) return;
    await api.delete(`/dashboards/widgets/${w.id}`); load();
  };

  const exportPdf = () => download(`/reports/dashboard/${id}/pdf`, `${dash.name}.pdf`).catch(() => setError('Could not create the PDF report.'));

  if (error) return <div className="alert">{error}</div>;
  if (!dash) return <p className="muted">Loading dashboard…</p>;

  return (
    <>
      <p className="small"><Link to="/">← All dashboards</Link></p>
      <div className="row-between">
        <h1 className="page-title">{dash.name}</h1>
        <div className="btn-row">
          <button className="btn ghost" onClick={() => setRefreshKey((k) => k + 1)}>Refresh data</button>
          <button className="btn ghost" onClick={exportPdf}>Export PDF report</button>
          <button className="btn" onClick={() => { setFormError(''); setAdding(true); }}>Add widget</button>
        </div>
      </div>

      <div className="widgets">
        {dash.widgets.map((w) => <WidgetCard key={w.id} widget={w} refreshKey={refreshKey} onDelete={removeWidget} />)}
      </div>
      {dash.widgets.length === 0 && <p className="muted">This dashboard is empty. Add a KPI or chart to get started.</p>}

      {adding && <WidgetForm datasets={datasets} error={formError} onSave={addWidget} onCancel={() => setAdding(false)} />}
    </>
  );
}
