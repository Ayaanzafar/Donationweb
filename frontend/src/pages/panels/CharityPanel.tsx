import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useApiData } from '../../hooks/useApiData';
import type { DonationListing, DonationRequest } from '../../types';

const CharityPanel = () => {
  const { data: available } = useApiData<DonationListing[]>('/donations?status=active');
  const { data: myListings, refetch: refreshListings } = useApiData<DonationListing[]>('/donations?role=donor');
  const { data: outgoing, refetch: refreshRequests } = useApiData<DonationRequest[]>('/requests/outgoing');
  const [form, setForm] = useState({
    title: '',
    description: '',
    quantity: 0,
    unit: 'meals',
    location: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: name === 'quantity' ? Number(value) : value }));
  };

  const createListing = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post('/donations', { 
        ...form, 
        expiresAt: new Date(Date.now() + 86400000).toISOString() // 24 hours from now
      });
      setForm({ title: '', description: '', quantity: 0, unit: 'meals', location: '' });
      refreshListings();
      alert('Redistribution listing created successfully!');
    } catch (error: any) {
      console.error('Error creating listing:', error);
      alert('Failed to create listing: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const requestListing = async (id: string) => {
    try {
      await api.post('/requests', { 
        listingId: id, 
        message: 'Request from charity' 
      });
      refreshRequests();
      alert('Request submitted successfully!');
    } catch (error: any) {
      console.error('Error requesting donation:', error);
      alert('Failed to request donation: ' + (error.response?.data?.message || error.message));
    }
  };

  const confirmReceipt = async (id: string) => {
    await api.post(`/requests/${id}/confirm`);
    refreshRequests();
  };

  const impact = useMemo(() => {
    const totalRequested = outgoing?.length || 0;
    const completed = outgoing?.filter((request) => request.status === 'completed').length || 0;
    const activeListings = myListings?.length || 0;
    return { totalRequested, completed, activeListings };
  }, [outgoing, myListings]);

  return (
    <div className="panel">
      <header>
        <div>
          <p className="eyebrow">Charity Operations</p>
          <h2>Browse, request, confirm, and redistribute donations.</h2>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </header>

      <section className="panel-grid">
        <article>
          <h3>Browse available donations</h3>
          <ul className="list">
            {(available || []).map((listing) => (
              <li key={listing.id}>
                <strong>{listing.title}</strong> — {listing.location}
                <button type="button" className="btn btn-primary btn-small" onClick={() => requestListing(listing.id)}>
                  Request
                </button>
              </li>
            ))}
            {(!available || available.length === 0) && <li>No active listings at the moment.</li>}
          </ul>
        </article>
        <article>
          <h3>Impact summary</h3>
          <div className="impact-stats">
            <div>
              <span>{impact.totalRequested}</span>
              <p>Total requests</p>
            </div>
            <div>
              <span>{impact.completed}</span>
              <p>Confirmed deliveries</p>
            </div>
            <div>
              <span>{impact.activeListings}</span>
              <p>Redistribution listings</p>
            </div>
          </div>
        </article>
      </section>

      <section>
        <h3>Create redistribution listing</h3>
        <form className="stack" onSubmit={createListing}>
          <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required />
          <div className="split">
            <input
              name="quantity"
              type="number"
              placeholder="Quantity"
              value={form.quantity || ''}
              onChange={handleChange}
              required
            />
            <input name="unit" placeholder="Unit" value={form.unit} onChange={handleChange} required />
          </div>
          <input name="location" placeholder="Pickup location" value={form.location} onChange={handleChange} required />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Create listing'}
          </button>
        </form>
      </section>

      <section>
        <h3>My redistribution listings</h3>
        <div className="card-grid">
          {(myListings || []).map((listing) => (
            <div key={listing.id} className="card">
              <h4>{listing.title}</h4>
              <p>{listing.description}</p>
              <p>
                {listing.quantity} {listing.unit} · {listing.status}
              </p>
              <p className="text-small">📍 {listing.location}</p>
            </div>
          ))}
          {(!myListings || myListings.length === 0) && <p>No redistribution listings yet.</p>}
        </div>
      </section>

      <section>
        <h3>Requests & confirmations</h3>
        <ul className="list">
          {(outgoing || []).map((request) => (
            <li key={request.id}>
              Request {request.id.slice(0, 6)} — <strong>{request.status}</strong>
              {request.status !== 'completed' && (
                <button type="button" className="btn btn-secondary btn-small" onClick={() => confirmReceipt(request.id)}>
                  Confirm received
                </button>
              )}
            </li>
          ))}
          {(!outgoing || outgoing.length === 0) && <li>No requests submitted yet.</li>}
        </ul>
      </section>
    </div>
  );
};

export default CharityPanel;

