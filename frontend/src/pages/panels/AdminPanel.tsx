import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useApiData } from '../../hooks/useApiData';
import type { Report, User } from '../../types';

interface StatsResponse {
  totalListings: number;
  completedRequests: number;
  activeDrivers: number;
  metrics: {
    totalDonations: number;
    mealsServed: number;
    charitiesServed: number;
    driversActive: number;
    capturedAt: string;
  }[];
}

const AdminPanel = () => {
  const { data: users } = useApiData<User[]>('/admin/users');
  const { data: reports } = useApiData<Report[]>('/admin/reports');
  const { data: stats, refetch: refreshStats } = useApiData<StatsResponse>('/admin/stats');

  const refresh = () => {
    refreshStats();
  };

  const seedReport = async () => {
    await api.post('/reports', { category: 'quality', message: 'Sample report from admin panel' });
    refresh();
  };

  return (
    <div className="panel">
      <header>
        <div>
          <p className="eyebrow">Admin Overview</p>
          <h2>Platform-wide visibility across users, reports, and metrics.</h2>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </header>

      <section className="panel-grid">
        <article>
          <h3>System stats</h3>
          <div className="impact-stats">
            <div>
              <span>{stats?.totalListings ?? 0}</span>
              <p>Total listings</p>
            </div>
            <div>
              <span>{stats?.completedRequests ?? 0}</span>
              <p>Completed requests</p>
            </div>
            <div>
              <span>{stats?.activeDrivers ?? 0}</span>
              <p>Active drivers</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-small" onClick={refresh}>
            Refresh stats
          </button>
        </article>
        <article>
          <h3>Reports & complaints</h3>
          <button type="button" className="btn btn-secondary btn-small" onClick={seedReport}>
            Add sample report
          </button>
          <ul className="list">
            {(reports || []).map((report) => (
              <li key={report.id}>
                <strong>{report.category}</strong>: {report.message}
              </li>
            ))}
            {(!reports || reports.length === 0) && <li>No reports submitted.</li>}
          </ul>
        </article>
      </section>

      <section>
        <h3>User directory</h3>
        <div className="card-grid">
          {(users || []).map((user) => (
            <div key={user.id} className="card">
              <h4>{user.name}</h4>
              <p>{user.email}</p>
              <p>{user.role}</p>
              <p>{user.organization || 'Independent'}</p>
            </div>
          ))}
          {(!users || users.length === 0) && <p>No users found.</p>}
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;

