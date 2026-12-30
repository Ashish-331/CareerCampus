import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, GitCompare, PlayCircle, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { CategoryRadarChart } from './CategoryRadarChart.jsx';

export function ReportsListPage({ attempts, onStartNew, onAttemptsChanged }) {
  const [compareIds, setCompareIds] = useState([]);
  const [compareData, setCompareData] = useState(null);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [error, setError] = useState('');

  const submitted = attempts.filter((a) => a.status === 'submitted');

  async function handleDelete(att) {
    const label = att.ai_report?.archetypeTitle || 'this exploration';
    if (!window.confirm(`Remove "${label}"? This cannot be undone.`)) return;
    setError('');
    try {
      await api.deleteAttempt(att.id);
      setCompareIds((prev) => prev.filter((id) => id !== att.id));
      setCompareData(null);
      await onAttemptsChanged();
    } catch (err) {
      setError(err.message || 'Could not remove exploration.');
    }
  }

  function toggleCompare(id) {
    setCompareData(null);
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  async function runComparison() {
    if (compareIds.length !== 2) return;
    setLoadingCompare(true);
    setError('');
    try {
      const [r1, r2] = await Promise.all([
        api.getReport(compareIds[0]),
        api.getReport(compareIds[1])
      ]);
      setCompareData([r1.data, r2.data]);
    } catch (err) {
      setError(err.message || 'Could not load comparison reports.');
    } finally {
      setLoadingCompare(false);
    }
  }

  return (
    <main id="main-content" className="page-container narrow-measure">
      <section className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h1 className="sheet-title">Your Career Guides</h1>
            <p className="sheet-desc">
              Open any completed guide to print a PDF, compare how your strengths evolved over time,
              or continue an open exploration.
            </p>
          </div>
          <div className="footer-actions">
            {submitted.length >= 2 && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={compareIds.length !== 2 || loadingCompare}
                onClick={runComparison}
              >
                <GitCompare size={16} strokeWidth={2} aria-hidden="true" />
                {loadingCompare
                  ? 'Comparing…'
                  : compareIds.length === 2
                    ? 'Compare Selected (2)'
                    : `Select 2 to Compare (${compareIds.length}/2)`}
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onStartNew}>
              <PlayCircle size={16} strokeWidth={2} aria-hidden="true" />
              New Exploration
            </button>
          </div>
        </div>

        {error && (
          <div className="alert-box alert-error" role="alert" style={{ marginTop: '18px' }}>
            {error}
          </div>
        )}

        {compareData && (
          <section className="compare-panel" aria-label="Guide comparison">
            <div className="section-heading-row">
              <h2 className="section-title">Comparing Growth Across Explorations</h2>
              <button
                type="button"
                className="text-link"
                onClick={() => setCompareData(null)}
              >
                Close comparison
              </button>
            </div>
            <div className="compare-grid">
              <div>
                <CategoryRadarChart
                  categories={compareData[1].categories}
                  compareCategories={compareData[0].categories}
                  primaryLabel={new Date(compareData[1].submittedAt).toLocaleDateString()}
                  compareLabel={new Date(compareData[0].submittedAt).toLocaleDateString()}
                />
              </div>
              <div className="report-list">
                {compareData[1].categories.map((cat) => {
                  const prev = compareData[0].categories.find((c) => c.categoryId === cat.categoryId);
                  const pctNow = cat.maxScore > 0 ? Math.round((cat.score / cat.maxScore) * 100) : 0;
                  const pctPrev = prev && prev.maxScore > 0 ? Math.round((prev.score / prev.maxScore) * 100) : 0;
                  const diff = pctNow - pctPrev;
                  return (
                    <div key={cat.categoryId} className="score-row">
                      <div className="score-top">
                        <span className="score-name">{cat.name}</span>
                        <span className="mono-num">
                          {pctPrev}% &rarr; <strong>{pctNow}%</strong> ({diff >= 0 ? `+${diff}%` : `${diff}%`})
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {attempts.length === 0 ? (
          <div className="empty-state">
            <p>No explorations yet. Start your first exploration to unlock your printable career guide.</p>
          </div>
        ) : (
          <div className="review-grid">
            {attempts.map((att, idx) => {
              const isSubmitted = att.status === 'submitted';
              const isCompared = compareIds.includes(att.id);
              const fallbackLabel = isSubmitted
                ? `Career Guide ${attempts.length - idx}`
                : `In-Progress Exploration (Step ${att.current_stage} of 3)`;

              return (
                <div key={att.id} className="review-card">
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {isSubmitted ? att.ai_report?.archetypeTitle || fallbackLabel : fallbackLabel}
                    </div>
                    <div className="mono-num meta-muted">
                      {isSubmitted
                        ? `Completed ${new Date(att.submitted_at || att.started_at).toLocaleDateString()}`
                        : `Started ${new Date(att.started_at).toLocaleDateString()} · ${att._count?.responses ?? 0} answers saved`}
                    </div>
                  </div>
                  <div className="footer-actions">
                    {isSubmitted && submitted.length >= 2 && (
                      <button
                        type="button"
                        className={`hint-chip ${isCompared ? 'is-picked' : ''}`}
                        aria-pressed={isCompared}
                        onClick={() => toggleCompare(att.id)}
                      >
                        {isCompared ? 'Selected' : 'Compare'}
                      </button>
                    )}
                    {isSubmitted ? (
                      <Link to={`/reports/${att.id}`} className="btn btn-secondary">
                        <FileText size={15} strokeWidth={2} aria-hidden="true" />
                        View &amp; Print PDF
                      </Link>
                    ) : (
                      <Link to="/evaluate" className="btn btn-primary">
                        Continue
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      aria-label={`Delete ${isSubmitted ? att.ai_report?.archetypeTitle || fallbackLabel : fallbackLabel}`}
                      onClick={() => handleDelete(att)}
                    >
                      <Trash2 size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
