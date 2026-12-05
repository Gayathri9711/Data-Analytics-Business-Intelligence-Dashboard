import { useEffect, useState } from 'react';
import {
  ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend,
  LineElement, LinearScale, PointElement, Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api, { errMsg, fmt } from '../api';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

export const PALETTE = ['#2F5D9E', '#0F766E', '#B45309', '#7C3AED', '#BE185D', '#4D7C0F', '#0369A1', '#9A3412', '#475467', '#0E7490'];
const AGG_LABEL = { sum: 'Total', avg: 'Average', count: 'Count', min: 'Minimum', max: 'Maximum' };

export default function WidgetCard({ widget, refreshKey, onDelete }) {
  const { type, title, config } = widget;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null); setError('');
    const cfg = type === 'kpi' ? { ...config, xField: undefined } : config;
    api.post('/analytics/query', cfg).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [widget.id, refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const exportCsv = () => {
    const rows = data.labels.map((l, i) => `"${String(l).replace(/"/g, '""')}",${data.values[i]}`);
    const blob = new Blob([`label,value\n${rows.join('\n')}`], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^\w-]+/g, '_')}.csv`;
    a.click();
  };

  const common = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

  const renderBody = () => {
    if (error) return <div className="alert">{error}</div>;
    if (!data) return <p className="muted">Loading…</p>;

    if (type === 'kpi') {
      const prefix = config.format === 'currency' ? '₹' : '';
      return (
        <div className="kpi-value">
          <strong>{prefix}{fmt(data.value)}</strong>
          <span>{AGG_LABEL[config.agg]}{config.yField ? ` of ${config.yField}` : ' of records'}</span>
        </div>
      );
    }
    if (!data.labels.length) return <p className="muted">No data for this selection.</p>;

    if (type === 'bar') {
      return <div className="chart-box"><Bar options={common} data={{ labels: data.labels,
        datasets: [{ label: config.yField || 'Count', data: data.values, backgroundColor: PALETTE[0], borderRadius: 4 }] }} /></div>;
    }
    if (type === 'line') {
      return <div className="chart-box"><Line options={common} data={{ labels: data.labels,
        datasets: [{ label: config.yField || 'Count', data: data.values, borderColor: PALETTE[1], backgroundColor: 'rgba(15,118,110,.12)', fill: true, tension: 0.3 }] }} /></div>;
    }
    if (type === 'pie') {
      return <div className="chart-box"><Doughnut options={{ ...common, plugins: { legend: { display: true, position: 'right' } } }}
        data={{ labels: data.labels, datasets: [{ data: data.values, backgroundColor: PALETTE }] }} /></div>;
    }
    return (
      <div className="table-scroll">
        <table>
          <thead><tr><th>{config.xField}</th><th className="num">{AGG_LABEL[config.agg]}</th></tr></thead>
          <tbody>{data.labels.map((l, i) => <tr key={i}><td>{l}</td><td className="num">{fmt(data.values[i])}</td></tr>)}</tbody>
        </table>
      </div>
    );
  };

  return (
    <div className={`widget span-${config.span || 2} ${type === 'kpi' ? 'is-kpi' : ''}`}>
      <div className="widget-head">
        <h3>{title}</h3>
        <div>
          {data?.labels && <button className="link" onClick={exportCsv}>CSV</button>}
          <button className="link danger" onClick={() => onDelete(widget)}>Remove</button>
        </div>
      </div>
      {renderBody()}
    </div>
  );
}
