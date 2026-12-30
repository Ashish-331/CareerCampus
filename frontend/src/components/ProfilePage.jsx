import { useState } from 'react';
import { api } from '../api/client.js';

export function ProfilePage({ user, attempts, onUserUpdated }) {
  const [name, setName] = useState(user.name || '');
  const [ageBand, setAgeBand] = useState(user.age_band || 'high_school');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const completedCount = attempts.filter((a) => a.status === 'submitted').length;

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (!name.trim()) {
      setError('Display name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateMe({ name: name.trim(), age_band: ageBand });
      onUserUpdated(res.data);
      setStatusMsg('Profile saved.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main id="main-content" className="page-container narrow-measure">
      <section className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h1 className="sheet-title">Your Profile</h1>
            <p className="sheet-desc">
              Your name and school stage tailor your reflection prompts and printable career guide.
            </p>
          </div>
          <div className="sheet-stat">{completedCount} Completed</div>
        </div>

        {error && (
          <div id="profile-error" className="alert-box alert-error" role="alert" style={{ marginTop: '20px' }}>
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="alert-box alert-success" role="status" style={{ marginTop: '20px' }}>
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="constrained-form" style={{ marginTop: '24px' }} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              className="field-input"
              type="text"
              required
              maxLength={100}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'profile-error' : undefined}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="profile-age-band">
              School / Career Stage
            </label>
            <select
              id="profile-age-band"
              className="field-input"
              value={ageBand}
              onChange={(e) => setAgeBand(e.target.value)}
            >
              <option value="middle_school">Middle School (Ages 11–14)</option>
              <option value="high_school">High School (Ages 15–18)</option>
              <option value="college_early_career">College / Early Career (19+)</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="profile-email">
              Email Address
            </label>
            <input
              id="profile-email"
              className="field-input"
              type="email"
              value={user.email}
              disabled
              aria-describedby="profile-email-note"
            />
            <span id="profile-email-note" className="meta-muted" style={{ fontSize: 'var(--text-xs)' }}>
              Email is used for signing in and cannot be changed here.
            </span>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </section>
    </main>
  );
}
