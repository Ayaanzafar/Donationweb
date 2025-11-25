import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useApiData } from '../../hooks/useApiData';
import type { DonationListing, DonationRequest } from '../../types';

const RecipientPanel = () => {
  const [query, setQuery] = useState('');
  const { data: listings, refetch: refreshListings } = useApiData<DonationListing[]>('/donations?status=active');
  const { data: requests, refetch: refreshRequests } = useApiData<DonationRequest[]>('/requests/outgoing');

  const filteredListings = useMemo(() => {
    if (!listings) return [];
    return listings.filter(
      (listing) =>
        listing.title.toLowerCase().includes(query.toLowerCase()) ||
        listing.description.toLowerCase().includes(query.toLowerCase()),
    );
  }, [listings, query]);

  const requestListing = async (id: string) => {
    await api.post(`/donations/${id}/request`, { message: 'Recipient request' });
    refreshRequests();
  };

  const confirm = async (id: string) => {
    await api.post(`/requests/${id}/confirm`);
    refreshRequests();
    refreshListings();
  };

  return (
    <div className="panel">
      <header>
        <div>
          <p className="eyebrow">Recipient Experience</p>
          <h2>Browse, search, request, and track deliveries.</h2>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </header>

      <section>
        <div className="split">
          <input
            placeholder="Search or filter donations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span>{filteredListings.length} results</span>
        </div>
        <div className="card-grid">
          {filteredListings.map((listing) => (
            <div key={listing.id} className="card">
              <h4>{listing.title}</h4>
              <p>{listing.description}</p>
              <p>
                {listing.quantity} {listing.unit} · {listing.location}
              </p>
              <button type="button" className="btn btn-primary btn-small" onClick={() => requestListing(listing.id)}>
                Request
              </button>
            </div>
          ))}
          {filteredListings.length === 0 && <p>No listings match your search.</p>}
        </div>
      </section>

      <section>
        <h3>Requests & delivery tracking</h3>
        <ul className="timeline">
          {(requests || []).map((request) => (
            <li key={request.id}>
              <p>
                Request {request.id.slice(0, 6)} — <strong>{request.status}</strong>
              </p>
              <ol>
                {request.timeline.map((event) => (
                  <li key={event.timestamp}>
                    {event.label} · {new Date(event.timestamp).toLocaleString()}
                  </li>
                ))}
              </ol>
              {request.status === 'approved' && (
                <button type="button" className="btn btn-primary btn-small" onClick={() => confirm(request.id)}>
                  Confirm received
                </button>
              )}
            </li>
          ))}
          {(!requests || requests.length === 0) && <li>No requests submitted yet.</li>}
        </ul>
      </section>
    </div>
  );
};

export default RecipientPanel;

