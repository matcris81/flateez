import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore(state => state.setAuth);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    userType: 'renter' as 'landlord' | 'renter'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', formData);
      setAuth(data.user, data.token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create your account</h2>
        <p className="auth-subtitle">Free for renters and landlords.</p>
        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label>I am a…</label>
          <div className="user-type-selector">
            <button
              type="button"
              className={formData.userType === 'renter' ? 'active' : ''}
              onClick={() => setFormData({ ...formData, userType: 'renter' })}
            >
              Renter
              <span className="type-hint">Looking for a home</span>
            </button>
            <button
              type="button"
              className={formData.userType === 'landlord' ? 'active' : ''}
              onClick={() => setFormData({ ...formData, userType: 'landlord' })}
            >
              Landlord
              <span className="type-hint">Listing a property</span>
            </button>
          </div>
        </div>

        <div className="name-row">
          <div className="field">
            <label htmlFor="reg-first">First name</label>
            <input
              id="reg-first"
              type="text"
              placeholder="Alex"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              autoComplete="given-name"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="reg-last">Last name</label>
            <input
              id="reg-last"
              type="text"
              placeholder="Taylor"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              autoComplete="family-name"
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            autoComplete="email"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            placeholder="At least 8 characters"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
