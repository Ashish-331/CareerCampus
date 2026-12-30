import { Link } from 'react-router-dom';
import { ArrowRight, FileText, PlayCircle, RotateCw } from 'lucide-react';

export function HomeDashboard({ user, attempts, onStartNew }) {
  const openAttempt = attempts.find((a) => a.status === 'started');
  const submittedAttempts = attempts.filter((a) => a.status === 'submitted');

  return (
    <main id="main-content" className="page-container">
      <section className="home-banner">
        <div>
          <h1 className="sheet-title" style={{ color: 'var(--ink-on-dark)' }}>
            Welcome back, {user.name}
          </h1>
          <p className="home-sub">
            {openAttempt
              ? `You have an exploration in progress (Step ${openAttempt.current_stage} of 3, ${openAttempt._count?.responses ?? 0} answers saved).`
              : 'Ready to begin a new 30+ question career and personality exploration.'}
          </p>
        </div>
        <div className="home-banner-actions">
          {openAttempt ? (
            <Link to="/evaluate" className="btn btn-brass">
              <PlayCircle size={16} strokeWidth={2} aria-hidden="true" />
              Continue Exploration
            </Link>
          ) : (
            <button type="button" className="btn btn-brass" onClick={onStartNew}>
              <PlayCircle size={16} strokeWidth={2} aria-hidden="true" />
              Start New Exploration
            </button>
          )}
          {openAttempt && (
            <button type="button" className="btn btn-outline-light" onClick={onStartNew}>
              <RotateCw size={15} strokeWidth={2} aria-hidden="true" />
              Start Fresh
            </button>
          )}
        </div>
      </section>

      <section className="home-grid">
        <div className="sheet-panel">
          <div className="sheet-header">
            <div>
              <h2 className="section-title">Your Career Guides</h2>
              <p className="sheet-desc">
                Open any completed guide to explore matching paths or save a printable PDF.
              </p>
            </div>
            <Link to="/reports" className="text-link">
              View all &rarr;
            </Link>
          </div>

          {submittedAttempts.length === 0 ? (
            <div className="empty-state">
              <p>
                You haven&apos;t completed an exploration yet. Answer the 3-step reflection &amp;
                scenario guide to unlock your personal printable career report.
              </p>
              <Link to="/evaluate" className="btn btn-primary" style={{ marginTop: '14px' }}>
                Begin Exploration
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="review-grid">
              {submittedAttempts.slice(0, 3).map((att, idx) => (
                <div key={att.id} className="review-card">
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {att.ai_report?.archetypeTitle || `Career Guide ${submittedAttempts.length - idx}`}
                    </div>
                    <div className="mono-num meta-muted">
                      Completed {new Date(att.submitted_at || att.started_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Link to={`/reports/${att.id}`} className="btn btn-secondary">
                    <FileText size={15} strokeWidth={2} aria-hidden="true" />
                    Open PDF Guide
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="sheet-panel">
          <h2 className="section-title">Your Profile</h2>
          <dl className="profile-summary-list">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Completed Guides</dt>
              <dd className="mono-num">{submittedAttempts.length}</dd>
            </div>
          </dl>
          <Link to="/profile" className="btn btn-secondary" style={{ width: '100%', marginTop: '20px' }}>
            Edit Profile
          </Link>
        </aside>
      </section>
    </main>
  );
}
