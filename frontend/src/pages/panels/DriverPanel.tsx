import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useApiData } from '../../hooks/useApiData';
import type { Delivery } from '../../types';

const statusOptions = [
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'on_the_way', label: 'On the Way' },
  { value: 'delivered', label: 'Delivered' },
];

const DriverPanel = () => {
  const { data: deliveries, refetch } = useApiData<Delivery[]>('/deliveries');

  const updateStatus = async (id: string, status: string) => {
    await api.post(`/deliveries/${id}/status`, { status });
    refetch();
  };

  return (
    <div className="panel">
      <header>
        <div>
          <p className="eyebrow">Driver Dispatch Board</p>
          <h2>View assignments and update delivery milestones.</h2>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </header>

      <section className="card-grid">
        {(deliveries || []).map((delivery) => (
          <article key={delivery.id} className="card">
            <h4>Delivery {delivery.id.slice(0, 6)}</h4>
            <p>
              {delivery.pickupLocation} → {delivery.dropoffLocation}
            </p>
            <p>Status: {delivery.status}</p>
            <div className="pill-group">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => updateStatus(delivery.id, option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <ol>
              {delivery.history.map((event) => (
                <li key={event.timestamp}>
                  {event.label} · {new Date(event.timestamp).toLocaleString()}
                </li>
              ))}
            </ol>
          </article>
        ))}
        {(!deliveries || deliveries.length === 0) && <p>No assignments yet.</p>}
      </section>
    </div>
  );
};

export default DriverPanel;

