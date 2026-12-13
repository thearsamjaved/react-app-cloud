import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { signIn, signUp } from './api.js';
import { Link } from './Link.jsx';
import { navigate } from './router.js';

const benefits = ['Plan your study tasks', 'Set priorities', 'Pick up on any device'];

export function AuthPage({ creating, notice, onNotice, onSignedIn }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    onNotice('');
    let created = false;
    try {
      if (creating) {
        await signUp(values);
        created = true;
      }
      await signIn(values.email, values.password);
      onSignedIn();
    } catch (failure) {
      if (created) {
        onNotice('Your account was created. Log in to continue.');
        navigate('/login', { replace: true });
      } else {
        setError(failure.message);
        setBusy(false);
      }
    }
  }

  return (
    <main className="shell auth-page">
      <div className="auth-card">
        <div className="auth-intro">
          <span className="eyebrow">Cloudpath account</span>
          <h2>Keep your learning on track.</h2>
          <ul role="list">
            {benefits.map((benefit) => (
              <li key={benefit}><Check size={16} strokeWidth={2.6} aria-hidden="true" />{benefit}</li>
            ))}
          </ul>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div>
            <h1>{creating ? 'Create your account' : 'Welcome back'}</h1>
            <p className="auth-subtitle">{creating ? 'Sign up to start saving tasks.' : 'Log in to see your tasks.'}</p>
          </div>

          {notice && <p className="form-notice" role="status">{notice}</p>}

          {creating && (
            <>
              <label>Full name<input name="fullName" autoComplete="name" maxLength={50} required autoFocus /></label>
              <label>Username<input name="username" autoComplete="username" maxLength={50} required /></label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" maxLength={50} required autoFocus={!creating} />
          </label>
          <div className="password-field">
            <label htmlFor="password">Password</label>
            <button
              className="text-button"
              type="button"
              aria-controls="password"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={creating ? 'new-password' : 'current-password'}
              aria-describedby={creating ? 'password-hint' : undefined}
              minLength={8}
              maxLength={256}
              required
            />
            {creating && <p className="field-hint" id="password-hint">At least 8 characters</p>}
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button" disabled={busy}>
            {creating ? (busy ? 'Creating account…' : 'Sign up') : (busy ? 'Logging in…' : 'Log in')}
          </button>
          <p className="auth-switch">
            {creating ? 'Already have an account? ' : 'New to Cloudpath? '}
            <Link className="text-link" to={creating ? '/login' : '/signup'}>{creating ? 'Log in' : 'Sign up'}</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
