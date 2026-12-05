import { useEffect, useState } from 'react';
import api, { download, errMsg } from '../api';

export default function Datasets() {
  const [list, setList] = useState([]);
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [urlName, setUrlName] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/datasets').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const run = async (fn, okMsg) => {
    setBusy(true); setError(''); setMsg('');
    try { await fn(); setMsg(okMsg); load(); }
    catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };

  const upload = (e) => {
    e.preventDefault();
    const body = new FormData();
    body.append('file', file);
    body.append('name', name);
    run(async () => { await api.post('/datasets/upload', body); setFile(null); setName(''); e.target.reset(); }, 'File imported.');
  };

  const importUrl = (e) => {
    e.preventDefault();
    run(async () => { await api.post('/datasets/import-url', { url, name: urlName }); setUrl(''); setUrlName(''); }, 'Data imported from URL.');
  };

  const showPreview = async (d) => {
    try { const r = await api.get(`/datasets/${d.id}/preview`); setPreview({ name: d.name, ...r.data }); }
    catch (e) { setError(errMsg(e)); }
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete "${d.name}"? Widgets and KPIs using it will be removed too.`)) return;
    await api.delete(`/datasets/${d.id}`); load();
  };

  return (
    <>
      <h1 className="page-title">Data sources</h1>
      {error && <div className="alert">{error}</div>}
      {msg && <div className="notice">{msg}</div>}

      <div className="grid-2">
        <form className="panel" onSubmit={upload}>
          <h2>Upload a file</h2>
          <p className="muted small">CSV, Excel (.xlsx) or JSON, up to 20 MB.</p>
          <label>Dataset name (optional)<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>File<input type="file" required accept=".csv,.xlsx,.xls,.json" onChange={(e) => setFile(e.target.files[0])} /></label>
          <button className="btn" disabled={busy || !file}>{busy ? 'Importing…' : 'Import file'}</button>
        </form>

        <form className="panel" onSubmit={importUrl}>
          <h2>Import from a web API</h2>
          <p className="muted small">A public URL that returns JSON (array of records) or CSV.</p>
          <label>Dataset name (optional)<input value={urlName} onChange={(e) => setUrlName(e.target.value)} /></label>
          <label>URL<input type="url" required placeholder="https://example.com/data.json" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
          <button className="btn" disabled={busy}>{busy ? 'Importing…' : 'Import from URL'}</button>
        </form>
      </div>

      <div className="panel flush">
        <table>
          <thead><tr><th>Name</th><th>Source</th><th>Rows</th><th>Columns</th><th></th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id}>
                <td>{d.name}<small>{new Date(d.created_at).toLocaleDateString('en-IN')}</small></td>
                <td>{d.source}</td>
                <td>{d.row_count.toLocaleString('en-IN')}</td>
                <td>{d.columns.length}</td>
                <td className="actions">
                  <button className="link" onClick={() => showPreview(d)}>Preview</button>
                  <button className="link" onClick={() => download(`/datasets/${d.id}/export?format=csv`, `${d.name}.csv`)}>CSV</button>
                  <button className="link" onClick={() => download(`/datasets/${d.id}/export?format=xlsx`, `${d.name}.xlsx`)}>Excel</button>
                  <button className="link danger" onClick={() => remove(d)}>Delete</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="5" className="muted">No data yet. Upload a file or import from a URL.</td></tr>}
          </tbody>
        </table>
      </div>

      {preview && (
        <div className="modal-bg" onClick={() => setPreview(null)}>
          <div className="modal wide" onClick={(e) => e.stopPropagation()}>
            <h2>{preview.name} <span className="muted small">(first 25 rows)</span></h2>
            <div className="table-scroll">
              <table>
                <thead><tr>{preview.columns.map((c) => <th key={c.name}>{c.name}<small>{c.type}</small></th>)}</tr></thead>
                <tbody>{preview.rows.map((r, i) => <tr key={i}>{preview.columns.map((c) => <td key={c.name}>{String(r[c.name] ?? '')}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <div className="row-end"><button className="btn" onClick={() => setPreview(null)}>Close</button></div>
          </div>
        </div>
      )}
    </>
  );
}
