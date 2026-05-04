import { useEffect, useState } from 'react';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { getTextColor, getSecondaryTextColor } from '../utils/colors';
import { BarChart3, PieChart, Activity } from 'lucide-react';

const Card = ({ title, value, sub }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
    <p className="text-3xl font-bold mt-1">{value}</p>
    {sub && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
  </div>
);

export default function Analytics() {
  const { isDarkMode } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/analytics/summary');
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="p-6 text-gray-500">Loading analytics…</div>;
  }
  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }
  const totalNotes = (data.countsByCategory || []).reduce((a, c) => a + c.count, 0);
  const reminders = data.reminders || { total: 0, completed: 0 };
  const active = data.archived?.active || 0;
  const archived = data.archived?.archived || 0;
  const avgChecklist = Math.round((data.checklist?.avgProgress || 0) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className={`text-3xl font-bold ${getTextColor(isDarkMode)}`}>Analytics</h1>
        <p className={`${getSecondaryTextColor(isDarkMode)}`}>A quick view of your notes and productivity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card title="Total Notes" value={totalNotes} />
        <Card title="Active" value={active} />
        <Card title="Archived" value={archived} />
        <Card title="Avg Checklist Progress" value={`${avgChecklist}%`} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-3">
            <PieChart className="h-5 w-5" />
            <h2 className="font-semibold">Notes by Category</h2>
          </div>
          <ul className="space-y-2">
            {(data.countsByCategory || []).map(row => (
              <li key={row._id} className="flex justify-between text-sm">
                <span className="capitalize">{row._id || 'uncategorized'}</span>
                <span>{row.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-5 w-5" />
            <h2 className="font-semibold">7-Day Creation Activity</h2>
          </div>
          <div className="grid grid-cols-7 gap-2 text-xs items-end" style={{ height: 120 }}>
            {Array.from({ length: 7 }).map((_, i) => {
              const row = (data.recentActivity || [])[i];
              const count = row?.count || 0;
              const h = Math.min(100, count * 20);
              return (
                <div key={i} className="flex flex-col items-center justify-end gap-2">
                  <div className="w-full bg-blue-500/70 dark:bg-blue-400/70 rounded" style={{ height: h }} />
                  <span className="truncate max-w-full" title={row?._id}>{row?._id?.slice(5) || ''}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-5 w-5" />
          <h2 className="font-semibold">Reminders</h2>
        </div>
        <p className="text-sm">Total: {reminders.total} • Completed: {reminders.completed}</p>
      </div>
    </div>
  );
}
