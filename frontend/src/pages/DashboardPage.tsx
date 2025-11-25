import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApiData } from '../hooks/useApiData';
import type { DonationListing, Notification } from '../types';

const roleRoutes: Record<string, string> = {
  donor: '/donor',
  charity: '/charity',
  recipient: '/recipient',
  driver: '/driver',
  admin: '/admin',
};

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { data: listings } = useApiData<DonationListing[]>('/donations');
  const { data: notifications } = useApiData<Notification[]>('/notifications');

  if (!user) return null;

  const primaryRoute = roleRoutes[user.role] || '/';

  return (
    <div className="dashboard">
      <header>
        <div>
          <p className="eyebrow">Welcome back</p>
          <h2>{user.name}</h2>
          <p>{user.organization || 'Independent'} · {user.role.toUpperCase()}</p>
        </div>
        <div className="dashboard-actions">
          <Link to={primaryRoute} className="btn btn-primary">
            Go to {user.role} panel
          </Link>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-grid">
        <article>
          <h3>Active Listings</h3>
          <p className="stat">{(listings || []).filter((listing) => listing.status === 'active').length}</p>
          <p>Listings currently visible to recipients.</p>
        </article>
        <article>
          <h3>Notifications</h3>
          <ul>
            {(notifications || []).slice(0, 4).map((notification) => (
              <li key={notification.id}>{notification.message}</li>
            ))}
            {(!notifications || notifications.length === 0) && <li>No notifications yet.</li>}
          </ul>
        </article>
        <article>
          <h3>Need a tour?</h3>
          <p>Each panel walks through the exact use cases you listed.</p>
          <ul className="pill-list">
            <li>Authentication</li>
            <li>Listings</li>
            <li>Requests</li>
            <li>Deliveries</li>
            <li>Admin</li>
          </ul>
        </article>
      </section>
    </div>
  );
};

export default DashboardPage;

