import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { useApiData } from '../../hooks/useApiData';
import type { DonationListing, DonationRequest } from '../../types';

const emptyListing = {
  title: '',
  description: '',
  quantity: 0,
  unit: 'meals',
  location: '',
};

const DonorPanel = () => {
  const { data: listings, refetch: refreshListings } = useApiData<DonationListing[]>('/donations?role=donor');
  const { data: incoming, refetch: refreshRequests } = useApiData<DonationRequest[]>('/requests/incoming');
  const { data: history } = useApiData<DonationRequest[]>('/history/donations');
  const [form, setForm] = useState(emptyListing);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: name === 'quantity' ? Number(value) : value }));
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        // Update existing listing
        await api.put(`/donations/${editingId}`, form);
        setEditingId(null);
      } else {
        // Create new listing
        await api.post('/donations', { ...form, expiresAt: new Date(Date.now() + 86400000).toISOString() });
      }
      setForm(emptyListing);
      refreshListings();
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (listing: DonationListing) => {
    setForm({
      title: listing.title,
      description: listing.description,
      quantity: listing.quantity,
      unit: listing.unit,
      location: listing.location,
    });
    setEditingId(listing.id);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setForm(emptyListing);
    setEditingId(null);
  };

  const toggleListing = async (id: string) => {
    await api.post(`/donations/${id}/toggle`);
    refreshListings();
  };

  const deleteListing = async (id: string) => {
    await api.delete(`/donations/${id}`);
    refreshListings();
  };

  const handleApproval = async (id: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      await api.post(`/requests/${id}/approve`, { dropoffLocation: 'Recipient location' });
    } else {
      await api.post(`/requests/${id}/reject`);
    }
    refreshRequests();
  };

  return (
    <div className="panel">
      <header>
        <div>
          <p className="eyebrow">Donor Control Center</p>
          <h2>Manage donation listings and respond to requests.</h2>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to dashboard
        </Link>
      </header>

      <section className="panel-grid">
        <article>
          <h3>{editingId ? 'Edit listing' : 'Create listing'}</h3>
          <form className="stack" onSubmit={handleCreate}>
            <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
              required
            />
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
            <div className="pill-group">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : editingId ? 'Update listing' : 'Publish listing'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </article>

        <article>
          <h3>Incoming requests</h3>
          <ul className="list">
            {(incoming || []).map((request) => (
              <li key={request.id}>
                <p>
                  {request.message} — <strong>{request.status}</strong>
                </p>
                <div className="pill-group">
                  <button type="button" className="btn btn-primary btn-small" onClick={() => handleApproval(request.id, 'approve')}>
                    Approve
                  </button>
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => handleApproval(request.id, 'reject')}>
                    Reject
                  </button>
                </div>
              </li>
            ))}
            {(!incoming || incoming.length === 0) && <li>No incoming requests yet.</li>}
          </ul>
        </article>
      </section>

      <section>
        <h3>Listings</h3>
        <div className="card-grid">
          {(listings || []).map((listing) => (
            <div key={listing.id} className="card">
              <h4>{listing.title}</h4>
              <p>{listing.description}</p>
              <p>
                {listing.quantity} {listing.unit} · {listing.status}
              </p>
              <div className="pill-group">
                <button type="button" className="btn btn-primary btn-small" onClick={() => startEdit(listing)}>
                  Edit
                </button>
                <button type="button" className="btn btn-secondary btn-small" onClick={() => toggleListing(listing.id)}>
                  {listing.status === 'paused' ? 'Resume' : 'Pause'}
                </button>
                <button type="button" className="btn btn-secondary btn-small" onClick={() => deleteListing(listing.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          {(!listings || listings.length === 0) && <p>No listings yet.</p>}
        </div>
      </section>

      <section>
        <h3>Completed donations</h3>
        <ul className="timeline">
          {(history || []).map((entry) => (
            <li key={entry.id}>
              <p>
                Request {entry.id.slice(0, 6)} — <strong>{entry.status}</strong>
              </p>
            </li>
          ))}
          {(!history || history.length === 0) && <li>No completed donations yet.</li>}
        </ul>
      </section>
    </div>
  );
};

export default DonorPanel;

