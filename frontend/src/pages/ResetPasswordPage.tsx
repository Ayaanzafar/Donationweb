import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

const ResetPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit}>
        <h2>Reset password</h2>
        <p>Enter your email and we&apos;ll simulate sending reset instructions.</p>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit" className="btn btn-primary">
          Send reset link
        </button>
        {submitted && <p className="success">Check your inbox (simulated) for reset steps.</p>}
        <div className="auth-links">
          <Link to="/login">Back to login</Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordPage;

