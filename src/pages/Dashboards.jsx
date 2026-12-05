import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function Dashboards() {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/dashboards').then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try { await api.post('/dashboards', { name }); setName(''); setError(''); load(); }
    catch (err) { setError(errMsg(err)); }
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete "${d.name}" and all its widgets?`)) return;
    await api.delete(`/dashboards/${d.id}`); load();
  };

  return (
    <>
      <h1 className="page-title">Dashboards</h1>
      <form className="inline-form" onSubmit={create}>
        <input required placeholder="New dashboard name, e.g. Sales Overview" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">Create dashboard</button>
      </form>
      {error && <div className="alert">{error}</div>}

      <div className="card-grid">
        {list.map((d) => (
          <div className="panel" key={d.id}>
            <h2>{d.name}</h2>
            <p className="muted small">{d.widget_count} widget{d.widget_count === 1 ? '' : 's'} · created {new Date(d.created_at).toLocaleDateString('en-IN')}</p>
            <div className="row-between">
              <Link className="btn" to={`/dashboards/${d.id}`}>Open</Link>
              <button className="link danger" onClick={() => remove(d)}>Delete</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="muted">No dashboards yet. Create one above, then add widgets from your data.</p>}
      </div>
    </>
  );
}
