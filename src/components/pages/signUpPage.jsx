import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HandCoins, Sprout } from 'lucide-react';
import PublicLayout from '../site/PublicLayout';
import { Alert } from '../ui';
import { errorMessage } from '../../api/client';
import { homePathFor, useAuth } from '../../auth/authContext';

// Admin accounts are created by the seed script, not from this form
const ROLES = [
  { key: 'Farmer', label: 'I’m a farmer', note: 'Borrow for your farm', icon: Sprout },
  { key: 'Lender', label: 'I’m a lender', note: 'Fund verified farmers', icon: HandCoins },
];

const FIELDS = [
  { key: 'fullName', label: 'Full name', placeholder: 'Full Name', autoComplete: 'name', span: true },
  { key: 'username', label: 'Username', placeholder: 'Username', autoComplete: 'username' },
  { key: 'phone', label: 'Phone', placeholder: 'Phone Number', type: 'tel', autoComplete: 'tel' },
  { key: 'email', label: 'Email', placeholder: 'Email Address', type: 'email', autoComplete: 'email', span: true },
  { key: 'password', label: 'Password', placeholder: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 6 characters' },
  { key: 'confirmPassword', label: 'Confirm password', placeholder: 'Confirm Password', type: 'password', autoComplete: 'new-password' },
];

const SignUpPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { register } = useAuth();
  const [role, setRole] = useState(params.get('role') === 'Lender' ? 'Lender' : 'Farmer');
  const [form, setForm] = useState({ fullName: '', username: '', phone: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) {
      setError('Fill in every field.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('The two passwords don’t match.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      // Signing up also logs the user in and creates their profile
      const user = await register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        password: form.password,
        role,
        email: form.email.trim(),
        phone: form.phone.trim(),
      });
      navigate(homePathFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not create your account. Try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout bare>
      <div className="auth">
        <div className="auth-art">
          <div>
            <h2>{role === 'Farmer' ? 'Fair credit for the next season.' : 'Put your money to work in the field.'}</h2>
            <p>
              {role === 'Farmer'
                ? 'After sign-up, upload your ID and land papers. Once a reviewer verifies them you can apply for a loan.'
                : 'After sign-up, add money to your wallet and fund any approved loan. Repayments come back with 12% yearly interest.'}
            </p>
          </div>
          <ol className="steps" style={{ borderColor: 'var(--turmeric)' }}>
            {(role === 'Farmer'
              ? ['Create your account', 'Get verified', 'Apply and get funded']
              : ['Create your account', 'Add money', 'Fund a farmer']
            ).map((s, i) => (
              <li key={s} className="step">
                <span className="step-n num">{i + 1}</span>
                <h3 style={{ color: '#fff' }}>{s}</h3>
              </li>
            ))}
          </ol>
        </div>

        <div className="auth-form-wrap">
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div>
              <h1>Create your account</h1>
              <p className="muted" style={{ marginTop: 6 }}>Free to join. Takes about a minute.</p>
            </div>

            <div className="role-pick" role="radiogroup" aria-label="Account type">
              {ROLES.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.key}
                    type="button"
                    role="radio"
                    aria-checked={role === r.key}
                    className={`role-option ${role === r.key ? 'is-active' : ''}`}
                    onClick={() => setRole(r.key)}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span className="role-option-label">{r.label}</span>
                    <span className="role-option-note">{r.note}</span>
                  </button>
                );
              })}
            </div>

            <div className="form-grid">
              {FIELDS.map((f) => (
                <label key={f.key} className={`field ${f.span ? 'span-all' : ''}`} htmlFor={`signup-${f.key}`}>
                  <span className="field-label">{f.label}</span>
                  <input
                    id={`signup-${f.key}`}
                    className="input"
                    type={f.type || 'text'}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete}
                    value={form[f.key]}
                    onChange={set(f.key)}
                  />
                  {f.hint && <span className="field-hint">{f.hint}</span>}
                </label>
              ))}
            </div>

            {error && <Alert tone="error">{error}</Alert>}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? 'Creating account…' : `Sign up as a ${role.toLowerCase()}`}
            </button>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
};

export default SignUpPage;
