import { useEffect, useRef, useState } from 'react';
import { Check, Edit3, Lock, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { api, setStoredToken } from '../api/client.js';

const EMPTY_Q_FORM = {
  id: null,
  category_id: '',
  question_text: '',
  question_type: 'mcq',
  stage: 2,
  is_dynamic: false,
  hint_chips: '',
  opts: [
    { id: null, option_text: '', value: 4, target_category_id: '' },
    { id: null, option_text: '', value: 3, target_category_id: '' },
    { id: null, option_text: '', value: 2, target_category_id: '' },
    { id: null, option_text: '', value: 1, target_category_id: '' }
  ]
};

const EMPTY_CAT_FORM = {
  id: null,
  name: '',
  description: '',
  archetype_name: '',
  skeleton_key: 'investigator'
};

export function AdminPage({ user, onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('questions');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Filters & Question Form
  const [stageFilter, setStageFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [qForm, setQForm] = useState(EMPTY_Q_FORM);

  // Category Form
  const [catForm, setCatForm] = useState(EMPTY_CAT_FORM);

  // Settings & LLM Test
  const [landingForm, setLandingForm] = useState({});
  const [llmForm, setLlmForm] = useState({});
  const [llmTestResult, setLlmTestResult] = useState('');

  const tabRefs = useRef([]);
  const isAdmin = user?.role === 'admin';

  async function loadOverview() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getAdminOverview();
      setOverview(res.data);
      setLandingForm(res.data.settings?.landing_content || {});
      setLlmForm(res.data.settings?.llm_config || {});
      setQForm((prev) => ({
        ...prev,
        category_id: prev.category_id || String(res.data.categories?.[0]?.id || '')
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      loadOverview();
    }
  }, [isAdmin]);

  function handleTabKeyDown(e, idx) {
    const order = ['questions', 'categories', 'settings'];
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (idx + 1) % order.length;
      setTab(order[next]);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (idx - 1 + order.length) % order.length;
      setTab(order[prev]);
      tabRefs.current[prev]?.focus();
    }
  }

  async function handleAdminSignIn(e) {
    e.preventDefault();
    setLoginError('');
    if (!email.trim() || !password) {
      setLoginError('Please enter administrator email and password.');
      return;
    }
    setLoggingIn(true);
    try {
      const res = await api.adminLogin({ email: email.trim().toLowerCase(), password });
      setStoredToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setLoginError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoggingIn(false);
    }
  }

  function startEditingQuestion(q) {
    const paddedOpts = [0, 1, 2, 3].map((idx) => {
      const existing = q.options?.[idx];
      return existing
        ? {
            id: existing.id,
            option_text: existing.option_text,
            value: existing.value,
            target_category_id: existing.target_category_id ? String(existing.target_category_id) : ''
          }
        : { id: null, option_text: '', value: 4 - idx, target_category_id: '' };
    });
    setQForm({
      id: q.id,
      category_id: String(q.category_id),
      question_text: q.question_text,
      question_type: q.question_type,
      stage: q.stage,
      is_dynamic: q.is_dynamic,
      hint_chips: (q.hint_chips || []).join(', '),
      opts: paddedOpts
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSaveQuestion(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!qForm.question_text.trim() || qForm.question_text.trim().length < 5) {
      setErrorMsg('Question prompt must be at least 5 characters.');
      return;
    }

    const cleanOptions = qForm.opts
      .map((o) => ({
        ...(o.id ? { id: o.id } : {}),
        option_text: o.option_text.trim(),
        value: Number(o.value) || 1,
        target_category_id: o.target_category_id ? Number(o.target_category_id) : null
      }))
      .filter((o) => o.option_text.length > 0);

    if (qForm.question_type === 'mcq' && cleanOptions.length < 2) {
      setErrorMsg('Multiple-choice questions need at least 2 non-empty options.');
      return;
    }

    const payload = {
      category_id: Number(qForm.category_id),
      question_text: qForm.question_text.trim(),
      question_type: qForm.question_type,
      stage: Number(qForm.stage),
      is_dynamic: Boolean(qForm.is_dynamic),
      hint_chips:
        qForm.question_type === 'fill_blank'
          ? qForm.hint_chips
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      options: qForm.question_type === 'mcq' ? cleanOptions : []
    };

    try {
      if (qForm.id) {
        await api.updateQuestion(qForm.id, payload);
        setStatusMsg('Question updated without losing student history.');
      } else {
        await api.createQuestion(payload);
        setStatusMsg('Question added to pool.');
      }
      setQForm({
        ...EMPTY_Q_FORM,
        category_id: String(overview?.categories?.[0]?.id || qForm.category_id)
      });
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleToggleQuestion(q) {
    setErrorMsg('');
    try {
      await api.updateQuestion(q.id, { is_active: !q.is_active });
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleApproveQuestion(q) {
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.approveQuestion(q.id);
      setStatusMsg('LLM-generated question approved and promoted to the Stage-2 pool.');
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleDeleteQuestion(q) {
    if (!window.confirm(`Delete question: "${q.question_text.slice(0, 80)}"?`)) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.deleteQuestion(q.id);
      if (qForm.id === q.id) setQForm(EMPTY_Q_FORM);
      setStatusMsg('Question deleted.');
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    if (!catForm.name.trim()) {
      setErrorMsg('Category name is required.');
      return;
    }
    try {
      if (catForm.id) {
        await api.updateCategory(catForm.id, {
          name: catForm.name.trim(),
          description: catForm.description,
          archetype_name: catForm.archetype_name,
          skeleton_key: catForm.skeleton_key
        });
        setStatusMsg('Category updated.');
      } else {
        await api.createCategory({
          name: catForm.name.trim(),
          description: catForm.description,
          archetype_name: catForm.archetype_name,
          skeleton_key: catForm.skeleton_key
        });
        setStatusMsg('Category created.');
      }
      setCatForm(EMPTY_CAT_FORM);
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleDeleteCategory(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.deleteCategory(cat.id);
      if (catForm.id === cat.id) setCatForm(EMPTY_CAT_FORM);
      setStatusMsg('Category deleted.');
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      await api.updateAdminSettings({
        landing_content: {
          ...landingForm,
          stage1Count: Number(landingForm.stage1Count) || 12,
          stage2Count: Number(landingForm.stage2Count) || 18,
          stage3Count: Number(landingForm.stage3Count) || 4,
          dynamicEnabled: Boolean(landingForm.dynamicEnabled)
        },
        llm_config: llmForm
      });
      setStatusMsg('Experience copy & LLM settings saved.');
      await loadOverview();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleTestLlm() {
    setLlmTestResult('Testing OpenAI-compatible connection…');
    try {
      const res = await api.testLlm(llmForm.model);
      setLlmTestResult(res.data?.message || 'Test finished.');
    } catch (err) {
      setLlmTestResult(`Connection test failed: ${err.message}`);
    }
  }

  if (!isAdmin) {
    return (
      <main id="main-content" className="page-container narrow-measure">
        <section className="sheet-panel" style={{ maxWidth: '480px', margin: '0 auto' }}>
          <div className="sheet-header">
            <div>
              <h1 className="sheet-title">Administrator Sign In</h1>
              <p className="sheet-desc">
                Authorized access for managing question pools, categories, and LLM prompts.
              </p>
            </div>
            <Lock size={20} strokeWidth={2} aria-hidden="true" />
          </div>

          {loginError && (
            <div id="admin-login-error" className="alert-box alert-error" role="alert" style={{ marginTop: '20px' }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} style={{ marginTop: '24px' }} noValidate>
            <div className="field-group">
              <label className="field-label" htmlFor="admin-email">
                Admin Email
              </label>
              <input
                id="admin-email"
                className="field-input"
                type="email"
                required
                aria-invalid={Boolean(loginError)}
                aria-describedby={loginError ? 'admin-login-error' : undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@careercompass.local"
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="admin-pass">
                Password
              </label>
              <input
                id="admin-pass"
                className="field-input"
                type="password"
                required
                aria-invalid={Boolean(loginError)}
                aria-describedby={loginError ? 'admin-login-error' : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loggingIn}>
              {loggingIn ? 'Verifying…' : 'Sign In to Studio'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  const questions = overview?.questions || [];
  const filteredQuestions = questions.filter((q) => {
    if (stageFilter !== 'all' && String(q.stage) !== stageFilter) return false;
    if (originFilter === 'pending_llm' && !(q.origin === 'llm' && !q.is_active)) return false;
    if (originFilter !== 'all' && originFilter !== 'pending_llm' && q.origin !== originFilter) return false;
    if (catFilter !== 'all' && String(q.category_id) !== catFilter) return false;
    if (searchText.trim() && !q.question_text.toLowerCase().includes(searchText.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <main id="main-content" className="page-container">
      <section className="home-banner">
        <div>
          <h1 className="sheet-title" style={{ color: 'var(--ink-on-dark)' }}>
            CareerCompass Studio
          </h1>
          <p className="home-sub">
            {overview?.stats
              ? `${overview.stats.totalQuestions} questions (${overview.stats.pendingLlmQuestions} pending LLM review) · ${overview.stats.totalCategories} categories · ${overview.stats.totalAttempts} explorations`
              : 'Loading studio metrics…'}
          </p>
        </div>
        <div className="admin-tab-bar" role="tablist" aria-label="Studio workspace sections">
          {[
            ['questions', 'Question Pool'],
            ['categories', 'Categories'],
            ['settings', 'Experience & LLM']
          ].map(([key, label], idx) => (
            <button
              key={key}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`admin-tab-${key}`}
              type="button"
              role="tab"
              tabIndex={tab === key ? 0 : -1}
              aria-selected={tab === key}
              aria-controls={`admin-panel-${key}`}
              className={`btn ${tab === key ? 'btn-brass' : 'btn-outline-light'}`}
              onClick={() => setTab(key)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {errorMsg && (
        <div className="alert-box alert-error" role="alert" style={{ marginTop: '20px' }}>
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="alert-box alert-success" role="status" style={{ marginTop: '20px' }}>
          {statusMsg}
        </div>
      )}

      {loading && !overview ? (
        <div className="skeleton" style={{ height: '320px', marginTop: '24px' }} />
      ) : tab === 'questions' ? (
        <div id="admin-panel-questions" role="tabpanel" aria-labelledby="admin-tab-questions" className="admin-grid">
          <section className="sheet-panel">
            <div className="section-heading-row">
              <h2 className="section-title">{qForm.id ? `Edit Question #${qForm.id}` : 'Add Question to Pool'}</h2>
              {qForm.id && (
                <button
                  type="button"
                  className="text-link"
                  onClick={() =>
                    setQForm({ ...EMPTY_Q_FORM, category_id: String(overview?.categories?.[0]?.id || '') })
                  }
                >
                  Cancel edit
                </button>
              )}
            </div>
            <form onSubmit={handleSaveQuestion} style={{ marginTop: '18px' }} noValidate>
              <div className="field-group">
                <label className="field-label" htmlFor="q-cat">
                  Primary Category
                </label>
                <select
                  id="q-cat"
                  className="field-input"
                  value={qForm.category_id}
                  onChange={(e) => setQForm({ ...qForm, category_id: e.target.value })}
                >
                  {overview?.categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-two-col">
                <div className="field-group">
                  <label className="field-label" htmlFor="q-stage">
                    Stage
                  </label>
                  <select
                    id="q-stage"
                    className="field-input"
                    value={qForm.stage}
                    onChange={(e) => setQForm({ ...qForm, stage: Number(e.target.value) })}
                  >
                    <option value={1}>Stage 1 (Alignment)</option>
                    <option value={2}>Stage 2 (Core Pool)</option>
                    <option value={3}>Stage 3 (Adaptive Pool)</option>
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="q-type">
                    Question Type
                  </label>
                  <select
                    id="q-type"
                    className="field-input"
                    value={qForm.question_type}
                    onChange={(e) => setQForm({ ...qForm, question_type: e.target.value })}
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="fill_blank">Fill in the Blank</option>
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="q-text">
                  Question Prompt
                </label>
                <textarea
                  id="q-text"
                  className="field-input"
                  rows={3}
                  required
                  value={qForm.question_text}
                  onChange={(e) => setQForm({ ...qForm, question_text: e.target.value })}
                />
              </div>

              {qForm.question_type === 'fill_blank' ? (
                <div className="field-group">
                  <label className="field-label" htmlFor="q-hints">
                    Hint Chips (comma-separated)
                  </label>
                  <input
                    id="q-hints"
                    className="field-input"
                    type="text"
                    value={qForm.hint_chips}
                    onChange={(e) => setQForm({ ...qForm, hint_chips: e.target.value })}
                  />
                </div>
              ) : (
                qForm.opts.map((opt, idx) => (
                  <div key={idx} className="admin-opt-editor">
                    <div className="field-group" style={{ marginBottom: 8 }}>
                      <label className="field-label" htmlFor={`q-o-${idx}`}>
                        Option {idx + 1}
                      </label>
                      <input
                        id={`q-o-${idx}`}
                        className="field-input"
                        value={opt.option_text}
                        onChange={(e) => {
                          const next = [...qForm.opts];
                          next[idx] = { ...next[idx], option_text: e.target.value };
                          setQForm({ ...qForm, opts: next });
                        }}
                      />
                    </div>
                    <div className="admin-two-col">
                      <div className="field-group" style={{ marginBottom: 8 }}>
                        <label className="field-label" htmlFor={`q-v-${idx}`}>
                          Score Weight (1–4)
                        </label>
                        <input
                          id={`q-v-${idx}`}
                          type="number"
                          min={1}
                          max={4}
                          className="field-input"
                          value={opt.value}
                          onChange={(e) => {
                            const next = [...qForm.opts];
                            next[idx] = { ...next[idx], value: Number(e.target.value) };
                            setQForm({ ...qForm, opts: next });
                          }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: 8 }}>
                        <label className="field-label" htmlFor={`q-tc-${idx}`}>
                          Credits Category (Optional)
                        </label>
                        <select
                          id={`q-tc-${idx}`}
                          className="field-input"
                          value={opt.target_category_id}
                          onChange={(e) => {
                            const next = [...qForm.opts];
                            next[idx] = { ...next[idx], target_category_id: e.target.value };
                            setQForm({ ...qForm, opts: next });
                          }}
                        >
                          <option value="">Same as question</option>
                          {overview?.categories?.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {qForm.id ? <Save size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
                {qForm.id ? 'Update Question' : 'Save Question to Pool'}
              </button>
            </form>
          </section>

          <section className="sheet-panel">
            <div className="sheet-header">
              <div>
                <h2 className="section-title">Question Bank ({filteredQuestions.length})</h2>
                <p className="sheet-desc">
                  Review LLM-generated items before promoting them to the live Stage-2 pool.
                </p>
              </div>
            </div>

            <div className="admin-filters-row">
              <input
                type="search"
                aria-label="Search questions"
                className="field-input"
                placeholder="Search question text…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <select
                aria-label="Filter by category"
                className="field-input"
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {overview?.categories?.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by stage"
                className="field-input"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
              >
                <option value="all">All Stages</option>
                <option value="1">Stage 1</option>
                <option value="2">Stage 2</option>
                <option value="3">Stage 3</option>
              </select>
              <select
                aria-label="Filter by origin"
                className="field-input"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
              >
                <option value="all">All Origins</option>
                <option value="pending_llm">Pending LLM Review</option>
                <option value="seed">Seeded</option>
                <option value="admin">Admin Added</option>
                <option value="llm">All LLM Generated</option>
              </select>
            </div>

            <div className="admin-question-list">
              {filteredQuestions.map((q) => (
                <div key={q.id} className="admin-q-row">
                  <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                    <div className="mono-num meta-muted">
                      Stage {q.stage} &middot; {q.question_type} &middot; {q.categories?.name} &middot;{' '}
                      {q.origin.toUpperCase()}
                      {!q.is_active ? ' · PAUSED / PENDING' : ''}
                    </div>
                    <div style={{ fontWeight: 500, marginTop: '4px' }}>{q.question_text}</div>
                  </div>
                  <div className="footer-actions">
                    {q.origin === 'llm' && !q.is_active && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleApproveQuestion(q)}
                      >
                        <Check size={14} strokeWidth={2} />
                        Approve to Pool
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => startEditingQuestion(q)}
                      aria-label={`Edit question: ${q.question_text.slice(0, 40)}`}
                    >
                      <Edit3 size={14} strokeWidth={2} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleQuestion(q)}
                    >
                      {q.is_active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      aria-label={`Delete question: ${q.question_text.slice(0, 40)}`}
                      onClick={() => handleDeleteQuestion(q)}
                    >
                      <Trash2 size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : tab === 'categories' ? (
        <div id="admin-panel-categories" role="tabpanel" aria-labelledby="admin-tab-categories" className="admin-grid">
          <section className="sheet-panel">
            <div className="section-heading-row">
              <h2 className="section-title">
                {catForm.id ? `Edit Category` : 'Create Evaluation Category'}
              </h2>
              {catForm.id && (
                <button type="button" className="text-link" onClick={() => setCatForm(EMPTY_CAT_FORM)}>
                  Cancel edit
                </button>
              )}
            </div>
            <form onSubmit={handleSaveCategory} style={{ marginTop: '18px' }} noValidate>
              <div className="field-group">
                <label className="field-label" htmlFor="cat-name">
                  Category Name
                </label>
                <input
                  id="cat-name"
                  className="field-input"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="cat-arch">
                  Personality Archetype Title
                </label>
                <input
                  id="cat-arch"
                  className="field-input"
                  value={catForm.archetype_name}
                  onChange={(e) => setCatForm({ ...catForm, archetype_name: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="cat-skel">
                  Printable Report Skeleton
                </label>
                <select
                  id="cat-skel"
                  className="field-input"
                  value={catForm.skeleton_key}
                  onChange={(e) => setCatForm({ ...catForm, skeleton_key: e.target.value })}
                >
                  <option value="investigator">Investigator (Owl · Discovery Dossier)</option>
                  <option value="maker">Maker (Fox · Creative Atelier Folio)</option>
                  <option value="guide">Guide (Otter · Community Lantern Journal)</option>
                  <option value="builder">Builder (Beaver · Craft Blueprint)</option>
                  <option value="performer">Performer (Hare · Field Dispatch)</option>
                  <option value="organizer">Organizer (Badger · Enterprise Charter)</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="cat-desc">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  className="field-input"
                  rows={3}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {catForm.id ? <Save size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
                {catForm.id ? 'Update Category' : 'Add Category'}
              </button>
            </form>
          </section>

          <section className="sheet-panel">
            <h2 className="section-title">Active Categories</h2>
            <div className="review-grid">
              {overview?.categories?.map((cat) => (
                <div key={cat.id} className="review-card">
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ fontWeight: 600 }}>
                      {cat.name} ({cat.archetype_name || 'Standard'})
                    </div>
                    <div className="meta-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                      {cat.description}
                    </div>
                    <div className="mono-num meta-muted" style={{ marginTop: 6 }}>
                      Skeleton: {cat.skeleton_key || 'investigator'} &middot; {cat._count?.questions ?? 0}{' '}
                      questions
                    </div>
                  </div>
                  <div className="footer-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setCatForm({
                          id: cat.id,
                          name: cat.name,
                          description: cat.description || '',
                          archetype_name: cat.archetype_name || '',
                          skeleton_key: cat.skeleton_key || 'investigator'
                        })
                      }
                    >
                      <Edit3 size={14} strokeWidth={2} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      aria-label={`Delete category ${cat.name}`}
                      onClick={() => handleDeleteCategory(cat)}
                    >
                      <Trash2 size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section
          id="admin-panel-settings"
          role="tabpanel"
          aria-labelledby="admin-tab-settings"
          className="sheet-panel"
          style={{ marginTop: '24px' }}
        >
          <h2 className="section-title">Customize Experience &amp; LLM Prompts</h2>
          <form onSubmit={handleSaveSettings} style={{ marginTop: '20px' }} noValidate>
            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="set-title">
                  Landing Headline
                </label>
                <input
                  id="set-title"
                  className="field-input"
                  value={landingForm.heroTitle || ''}
                  onChange={(e) => setLandingForm({ ...landingForm, heroTitle: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="set-model">
                  LLM Model Override (OpenAI-Compatible)
                </label>
                <input
                  id="set-model"
                  className="field-input"
                  value={llmForm.model || ''}
                  onChange={(e) => setLlmForm({ ...llmForm, model: e.target.value })}
                  placeholder="gpt-4o-mini"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-sub">
                Landing Subtitle
              </label>
              <textarea
                id="set-sub"
                className="field-input"
                rows={2}
                value={landingForm.heroSubtitle || ''}
                onChange={(e) => setLandingForm({ ...landingForm, heroSubtitle: e.target.value })}
              />
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="set-about-title">
                  About Us Headline
                </label>
                <input
                  id="set-about-title"
                  className="field-input"
                  value={landingForm.aboutTitle || ''}
                  onChange={(e) => setLandingForm({ ...landingForm, aboutTitle: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="set-about-body">
                  About Us Lead Summary
                </label>
                <input
                  id="set-about-body"
                  className="field-input"
                  value={landingForm.aboutBody || ''}
                  onChange={(e) => setLandingForm({ ...landingForm, aboutBody: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-guidance">
                Evaluation Guidance Note
              </label>
              <textarea
                id="set-guidance"
                className="field-input"
                rows={2}
                value={landingForm.guidanceNote || ''}
                onChange={(e) => setLandingForm({ ...landingForm, guidanceNote: e.target.value })}
              />
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="set-s2">
                  Stage 2 Question Count
                </label>
                <input
                  id="set-s2"
                  type="number"
                  min={6}
                  max={48}
                  className="field-input"
                  value={landingForm.stage2Count ?? 18}
                  onChange={(e) => setLandingForm({ ...landingForm, stage2Count: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="set-s3">
                  Stage 3 Dynamic Follow-Up Count
                </label>
                <input
                  id="set-s3"
                  type="number"
                  min={2}
                  max={12}
                  className="field-input"
                  value={landingForm.stage3Count ?? 4}
                  onChange={(e) => setLlmForm && setLandingForm({ ...landingForm, stage3Count: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-sys">
                Report Generation System Prompt
              </label>
              <textarea
                id="set-sys"
                className="field-input"
                rows={4}
                value={llmForm.systemPrompt || ''}
                onChange={(e) => setLlmForm({ ...llmForm, systemPrompt: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-adap">
                Dynamic Question Generation Prompt
              </label>
              <textarea
                id="set-adap"
                className="field-input"
                rows={3}
                value={llmForm.adaptiveQuestionPrompt || ''}
                onChange={(e) =>
                  setLlmForm({ ...llmForm, adaptiveQuestionPrompt: e.target.value })
                }
              />
            </div>

            <div className="footer-actions">
              <button type="submit" className="btn btn-primary">
                <Save size={16} strokeWidth={2} aria-hidden="true" />
                Save All Customizations
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleTestLlm}>
                <Sparkles size={16} strokeWidth={2} aria-hidden="true" />
                Test LLM Connection
              </button>
              {llmTestResult && (
                <span className="mono-num meta-muted" role="status">
                  {llmTestResult}
                </span>
              )}
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
