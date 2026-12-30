import { useRef, useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { api, setStoredToken } from '../api/client.js';

export function AuthView({ onAuthenticated, onEnterPreview }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageBand, setAgeBand] = useState('high_school');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loginTabRef = useRef(null);
  const regTabRef = useRef(null);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  function handleTabKeyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      if (e.key === 'Home' || (e.key === 'ArrowLeft' && mode === 'register') || (e.key === 'ArrowRight' && mode === 'register')) {
        switchMode('login');
        loginTabRef.current?.focus();
      } else {
        switchMode('register');
        regTabRef.current?.focus();
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await api.register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          age_band: ageBand
        });
      }
      const loginRes = await api.login({ email: email.trim().toLowerCase(), password });
      setStoredToken(loginRes.token);
      onAuthenticated(loginRes.user);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main-content" className="auth-layout">
      <section className="auth-intro">
        <div>
          <h1>Discover where your strengths naturally point.</h1>
          <p style={{ marginTop: '14px' }}>
            CareerCompass is a calm, encouraging journey helping students explore every possible
            path—sports, arts, science, skilled crafts, healthcare, teaching, or leadership—without
            the stress of a timed exam.
          </p>
        </div>
        <ul className="auth-points">
          <li>
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            Move freely between sections and revise any answer anytime
          </li>
          <li>
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            Answers save automatically so you can pause and continue later
          </li>
          <li>
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            Receive a personalized, printable PDF career and personality guide
          </li>
        </ul>
      </section>

      <section className="auth-card" aria-label="Account access">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            ref={loginTabRef}
            id="auth-tab-login"
            type="button"
            role="tab"
            tabIndex={mode === 'login' ? 0 : -1}
            aria-selected={mode === 'login'}
            aria-controls="auth-tabpanel"
            className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
            onKeyDown={handleTabKeyDown}
          >
            Sign In
          </button>
          <button
            ref={regTabRef}
            id="auth-tab-register"
            type="button"
            role="tab"
            tabIndex={mode === 'register' ? 0 : -1}
            aria-selected={mode === 'register'}
            aria-controls="auth-tabpanel"
            className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
            onKeyDown={handleTabKeyDown}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div id="auth-error-alert" className="alert-box alert-error" role="alert">
            {error}
          </div>
        )}

        <form
          id="auth-tabpanel"
          role="tabpanel"
          aria-labelledby={mode === 'login' ? 'auth-tab-login' : 'auth-tab-register'}
          onSubmit={handleSubmit}
          noValidate
        >
          {mode === 'register' && (
            <>
              <div className="field-group">
                <label className="field-label" htmlFor="auth-name">
                  Your Name
                </label>
                <input
                  id="auth-name"
                  className="field-input"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'auth-error-alert' : undefined}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="auth-age-band">
                  Current Stage
                </label>
                <select
                  id="auth-age-band"
                  className="field-input"
                  value={ageBand}
                  onChange={(e) => setAgeBand(e.target.value)}
                >
                  <option value="middle_school">Middle School (Ages 11–14)</option>
                  <option value="high_school">High School (Ages 15–18)</option>
                  <option value="college_early_career">College / Early Career (19+)</option>
                </select>
              </div>
            </>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              className="field-input"
              type="email"
              required
              maxLength={255}
              autoCapitalize="none"
              autoComplete="email"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'auth-error-alert' : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              className="field-input"
              type="password"
              required
              minLength={6}
              maxLength={128}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'auth-error-alert' : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
                ? 'Sign In & Continue'
                : 'Create Account & Begin'}
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </form>

        <div className="auth-divider">
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
            Want to try the experience first without creating an account?
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={onEnterPreview}
          >
            Try Interactive Preview
          </button>
        </div>
      </section>
    </main>
  );
}
