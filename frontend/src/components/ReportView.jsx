import { useEffect, useState } from 'react';
import {
  Printer,
  RotateCcw,
  Share2,
  Check,
  Award,
  ArrowLeft,
  Sparkles,
  CheckSquare,
  Square,
  MessageSquareQuote,
  BarChart3,
  Radar,
  Briefcase,
  Compass,
  HeartHandshake
} from 'lucide-react';
import { api } from '../api/client';
import { CategoryRadarChart } from './CategoryRadarChart';
import { ARCHETYPE_BY_KEY, resolveArchetypeByCategory, resolveArchetypeMeta } from '../data/archetypeCatalog';
import { PERSONALITY_CATALOG, resolvePersonalityProfile } from '../data/blendCatalog';

const AGE_BAND_LABELS = {
  middle_school: 'Middle School (Ages 11–13)',
  high_school: 'High School (Ages 14–18)',
  college_young_adult: 'College & Young Adult'
};

export function ReportView({
  report,
  isPreview,
  isShared = false,
  onStartNew,
  onBack,
  onToggleChecklist
}) {
  const [copied, setCopied] = useState(false);
  const [visualMode, setVisualMode] = useState('radar');
  const [matrixTab, setMatrixTab] = useState('habits');
  const [selectedCareerRole, setSelectedCareerRole] = useState(null);
  const [previewThemeOverride, setPreviewThemeOverride] = useState(null);
  const [localChecklist, setLocalChecklist] = useState(() => report?.checklistDone || []);

  const rawCategories = report?.categories || [];
  const prelimCategories = rawCategories.map((cat) => {
    const pct = cat.percentage ?? (cat.maxScore > 0 ? Math.round((cat.score / cat.maxScore) * 100) : 0);
    return { ...cat, percentage: pct };
  });
  const sortedPrelim = [...prelimCategories].sort((a, b) => b.percentage - a.percentage);
  const peakPct = sortedPrelim[0]?.percentage ?? 0;
  const secondCatId = sortedPrelim[1]?.categoryId;

  const enrichedCategories = prelimCategories.map((cat) => {
    const isPeak = sortedPrelim[0] && cat.categoryId === sortedPrelim[0].categoryId;
    const isSecond = secondCatId && cat.categoryId === secondCatId;
    const computedBand =
      isPeak || cat.percentage >= 65 || (peakPct >= 35 && peakPct - cat.percentage <= 8)
        ? 'Signature Strength'
        : isSecond || cat.percentage >= 42 || (peakPct >= 30 && peakPct - cat.percentage <= 18)
          ? 'Active Companion'
          : 'Emerging Spark';
    return {
      ...cat,
      band: cat.band || computedBand
    };
  });

  const sorted = [...enrichedCategories].sort((a, b) => b.percentage - a.percentage);
  const primaryCat = sorted[0] || null;
  const secondaryCat = sorted[1] || primaryCat;

  const [inspectedCategoryId, setInspectedCategoryId] = useState(primaryCat?.categoryId || null);

  useEffect(() => {
    if (primaryCat?.categoryId) {
      setInspectedCategoryId(primaryCat.categoryId);
    }
    setLocalChecklist(report?.checklistDone || []);
    setSelectedCareerRole(null);
  }, [report?.attemptId, primaryCat?.categoryId, report?.checklistDone]);

  if (!report) return null;

  const inspectedCategory =
    enrichedCategories.find((c) => c.categoryId === inspectedCategoryId) || primaryCat;

  const ai = report.aiReport || {};
  const previewSelectedKey = isPreview ? previewThemeOverride : null;
  const activePersona = resolvePersonalityProfile(
    sorted,
    previewSelectedKey || report.psychometricProfile?.personalityKey || ai.personalityKey
  );
  const primaryMeta = resolveArchetypeMeta(
    previewSelectedKey ? activePersona.skeletonKey : ai.skeletonKey || primaryCat?.skeletonKey,
    primaryCat?.slug
  );
  const skeletonKey = previewSelectedKey ? activePersona.skeletonKey : primaryMeta.key;
  const inspectedMeta = resolveArchetypeByCategory(inspectedCategory);

  const psychometric = report.psychometricProfile || (() => {
    const spread =
      primaryCat && sorted[sorted.length - 1]
        ? primaryCat.percentage - sorted[sorted.length - 1].percentage
        : 0;
    return {
      profilePattern:
        spread >= 35 ? 'Focused Specialist' : spread >= 18 ? 'Dual-Core Blend' : 'Versatile Multi-Potentialite',
      balanceIndex: Math.max(0, Math.min(100, 100 - spread)),
      blendLabel:
        primaryCat && secondaryCat && primaryCat.slug !== secondaryCat.slug
          ? `${primaryCat.name} + ${secondaryCat.name}`
          : primaryCat?.name || 'Balanced Explorer'
    };
  })();

  const shareUrl = report.shareToken
    ? `${window.location.origin}/reports/shared/${report.shareToken}`
    : '';
  const checklistDone = localChecklist;
  const nextSteps = ai.primaryAlignment?.nextSteps || ai.studyAndProjectIdeas || [];
  const checkedCount = nextSteps.filter((item) => checklistDone.includes(item)).length;

  async function handleChecklistToggle(item) {
    if (isShared) return;
    const prev = checklistDone;
    const next = prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item];
    setLocalChecklist(next);
    if (onToggleChecklist) {
      onToggleChecklist(next);
    } else if (report.attemptId && report.attemptId !== 'preview') {
      try {
        await api.updateChecklist(report.attemptId, next);
      } catch {
        setLocalChecklist(prev);
      }
    }
  }

  const ageLabel = AGE_BAND_LABELS[report.ageBand] || 'Student Explorer';
  const reportDate = report.submittedAt
    ? new Date(report.submittedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  async function handleCopyShare() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      window.prompt('Copy this shareable report link:', shareUrl);
    }
  }

  return (
    <main id="main-content" className={`report-shell report-skeleton-${skeletonKey}`}>
      {!isShared && (
        <div className="report-toolbar no-print">
          <div className="toolbar-left">
            {onBack && (
              <button type="button" className="btn btn-secondary" onClick={onBack}>
                <ArrowLeft size={16} strokeWidth={2} />
                Back to Reports
              </button>
            )}
          </div>
          <div className="toolbar-right">
            {shareUrl && (
              <button type="button" className="btn btn-secondary" onClick={handleCopyShare}>
                {copied ? <Check size={16} strokeWidth={2} /> : <Share2 size={16} strokeWidth={2} />}
                {copied ? 'Share Link Copied' : 'Share with Parents'}
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={16} strokeWidth={2} />
              Save / Print PDF
            </button>
            {onStartNew && (
              <button type="button" className="btn btn-primary" onClick={onStartNew}>
                <RotateCcw size={16} strokeWidth={2} />
                {isPreview ? 'Restart Sample' : 'New Assessment'}
              </button>
            )}
          </div>
        </div>
      )}

      {isPreview && (
        <div className="status-banner preview-theme-banner no-print" role="status" style={{ marginBottom: 20 }}>
          <div>
            Preview Dossier — Sign in with a student account to save your 34-question assessment permanently, synthesize AI advice, and generate a parent share link.
          </div>
          <div className="preview-archetype-switcher" role="group" aria-label="Sample 21 Personalities">
            <span className="mono-num" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              Preview Personalities (21):
            </span>
            {Object.values(ARCHETYPE_BY_KEY).map((arch) => (
              <button
                key={arch.key}
                type="button"
                className={`hint-chip ${activePersona.key === arch.key ? 'is-selected' : ''}`}
                onClick={() => setPreviewThemeOverride(arch.key)}
              >
                {arch.key.charAt(0).toUpperCase() + arch.key.slice(1)}
              </button>
            ))}
            <label className="preview-personality-select-wrap">
              <span className="mono-num" style={{ fontSize: 'var(--text-xs)' }}>
                Blend:
              </span>
              <select
                aria-label="Preview any of the 21 personality archetypes"
                className="preview-personality-select"
                value={activePersona.key}
                onChange={(e) => setPreviewThemeOverride(e.target.value)}
              >
                <optgroup label="6 Core Specialists">
                  {PERSONALITY_CATALOG.filter((p) => p.kind === 'specialist').map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="15 Primary + Secondary Blends">
                  {PERSONALITY_CATALOG.filter((p) => p.kind === 'blend').map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title} {p.hasDedicatedMascot ? '★' : '(Dual Crest)'}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          </div>
        </div>
      )}

      <article className={`printable-dossier skeleton-${skeletonKey}`}>
        {/* 1. Personality-Specific Dossier Header with Static Mascot Emblem */}
        <header className="dossier-cover">
          <div className="dossier-cover-top-strip">
            <span className="mono-num">
              CAREERCOMPASS &middot; {primaryMeta.skeletonLabel.toUpperCase()} &middot; {reportDate}
            </span>
            <span className="dossier-source-tag mono-num">
              {ai.source === 'llm' ? 'AI ADVISOR PERSONALIZED' : primaryMeta.leadBadge.toUpperCase()}
            </span>
          </div>

          <div className="dossier-cover-body">
            <div className="dossier-mascot-column">
              {activePersona.dualMascots ? (
                <div className="dossier-dual-crest" aria-label={activePersona.mascotCaption}>
                  <div className="dual-crest-ring is-primary">
                    <img
                      src={activePersona.dualMascots[0].src}
                      alt={activePersona.dualMascots[0].alt}
                      className="dossier-mascot-img"
                    />
                  </div>
                  <div className="dual-crest-ring is-secondary">
                    <img
                      src={activePersona.dualMascots[1].src}
                      alt={activePersona.dualMascots[1].alt}
                      className="dossier-mascot-img"
                    />
                  </div>
                </div>
              ) : (
                <div className="dossier-mascot-frame">
                  <img
                    src={activePersona.mascotSrc || primaryMeta.mascotSrc}
                    alt={`${activePersona.title} mascot emblem`}
                    className="dossier-mascot-img"
                  />
                </div>
              )}
              <span className="mascot-caption mono-num">{activePersona.mascotCaption || primaryMeta.mascotCaption}</span>
            </div>

            <div className="dossier-headline-column">
              <h1 className="dossier-archetype">
                {previewSelectedKey
                  ? activePersona.title
                  : activePersona.title || ai.archetypeTitle || primaryCat?.archetypeName || 'The Balanced Explorer'}
              </h1>
              <p className="dossier-tagline">
                {previewSelectedKey
                  ? activePersona.synergySummary
                  : ai.archetypeTagline || activePersona.synergySummary}
              </p>

              <div className="psychometric-metrics-strip">
                <div className="psych-metric-pill">
                  <span className="psych-metric-label">Profile Shape</span>
                  <strong className="psych-metric-value">{psychometric.profilePattern}</strong>
                </div>
                <div className="psych-metric-pill">
                  <span className="psych-metric-label">Signature Blend</span>
                  <strong className="psych-metric-value">{psychometric.blendLabel}</strong>
                </div>
                <div className="psych-metric-pill">
                  <span className="psych-metric-label">Breadth Index</span>
                  <strong className="psych-metric-value mono-num">{psychometric.balanceIndex} / 100</strong>
                </div>
              </div>
            </div>

            <div className="dossier-student-box">
              <div className="dossier-seal-row">
                <span className="dossier-seal" aria-hidden="true">
                  <Award size={15} strokeWidth={2} />
                </span>
                <div>
                  <div className="meta-muted" style={{ fontSize: 'var(--text-xs)' }}>
                    Prepared For
                  </div>
                  <div className="dossier-student-name">{report.studentName || 'Student'}</div>
                  <div className="meta-muted" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                    {ageLabel} &middot; {report.answeredCount || 30} Responses
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* 2. Psychometric Profile & Interactive Dimension Explorer */}
        <section className="dossier-visual-section" aria-label="Interactive Psychometric Profile">
          <div className="section-bar-head">
            <h2 className="section-title">01. Multi-Dimensional Interest & Strength Profile</h2>
            <div className="segmented-toggle no-print" role="group" aria-label="Chart Display Mode">
              <button
                type="button"
                className={`seg-btn ${visualMode === 'radar' ? 'is-active' : ''}`}
                onClick={() => setVisualMode('radar')}
              >
                <Radar size={14} strokeWidth={2} />
                Radar Web
              </button>
              <button
                type="button"
                className={`seg-btn ${visualMode === 'bars' ? 'is-active' : ''}`}
                onClick={() => setVisualMode('bars')}
              >
                <BarChart3 size={14} strokeWidth={2} />
                Spectrum Bands
              </button>
            </div>
          </div>

          <div className="dossier-visual-band">
            <div className="report-list">
              {sorted.map((cat, idx) => {
                const isSelected = inspectedCategory?.categoryId === cat.categoryId;
                return (
                  <button
                    key={cat.categoryId}
                    type="button"
                    className={`score-row score-row-interactive ${idx === 0 ? 'is-top' : ''} ${
                      isSelected ? 'is-selected' : ''
                    }`}
                    onClick={() => {
                      setInspectedCategoryId(cat.categoryId);
                      setSelectedCareerRole(null);
                    }}
                  >
                    <div className="score-top">
                      <span className="score-name">
                        {cat.name}
                        <span className={`band-badge band-${cat.band.toLowerCase().replace(/\s+/g, '-')}`}>
                          {idx === 0 ? 'Primary · ' : ''}
                          {cat.band}
                        </span>
                      </span>
                      <span className="score-value mono-num">
                        {cat.score}/{cat.maxScore} &middot; {cat.percentage}%
                      </span>
                    </div>
                    <div className="score-bar-track" aria-hidden="true">
                      <div className="score-bar-fill" style={{ width: `${cat.percentage}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="dossier-visual-right">
              {visualMode === 'radar' ? (
                <CategoryRadarChart
                  categories={enrichedCategories}
                  activeCategoryId={inspectedCategory?.categoryId}
                  onSelectCategory={(cat) => {
                    setInspectedCategoryId(cat.categoryId);
                    setSelectedCareerRole(null);
                  }}
                />
              ) : (
                <div className="spectrum-legend-panel">
                  <h3 className="spectrum-panel-title">How to Read Your Developmental Bands</h3>
                  <p className="meta-muted" style={{ fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>
                    Every student has all six instincts. Rather than pass/fail grades, your scores map where your natural energy shows up most right now:
                  </p>
                  <ul className="spectrum-tier-list">
                    <li>
                      <span className="band-badge band-signature-strength">Signature Strength</span>
                      <span>Your clearest natural magnet—tasks here feel energizing rather than heavy.</span>
                    </li>
                    <li>
                      <span className="band-badge band-active-companion">Active Companion</span>
                      <span>Reliable supporting habits that pair seamlessly with your top strength.</span>
                    </li>
                    <li>
                      <span className="band-badge band-emerging-spark">Emerging Spark</span>
                      <span>Unexplored territory—quiet reserves you can try at your own pace with zero pressure.</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Dimension Inspector Drawer (also prints cleanly for the active/primary domain!) */}
          {inspectedCategory && (
            <div className="dimension-inspector" aria-live="polite">
              <div className="inspector-header">
                <div className="inspector-identity">
                  <img
                    src={inspectedMeta.mascotSrc}
                    alt={inspectedMeta.mascotAlt}
                    className="inspector-mini-mascot"
                  />
                  <div>
                    <h3 className="inspector-title">
                      Exploring {inspectedCategory.name} ({inspectedCategory.percentage}%)
                    </h3>
                    <p className="meta-muted" style={{ fontSize: 'var(--text-sm)' }}>
                      {inspectedCategory.archetypeName || inspectedMeta.mascotCaption} &middot; {inspectedCategory.band}
                    </p>
                  </div>
                </div>
                <span className="inspector-hint mono-num no-print">
                  Click any category above or on the radar to switch lens
                </span>
              </div>

              <div className="inspector-grid">
                <div className="inspector-col">
                  <h4>Everyday Signs in Action</h4>
                  <ul>
                    {inspectedMeta.dailyBehaviors.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="inspector-col">
                  <h4>Sample Paths in {inspectedCategory.name}</h4>
                  <div className="inspector-roles-list">
                    {inspectedMeta.careerSpotlight.map((career) => (
                      <div key={career.role} className="inspector-career-item">
                        <strong>{career.role}</strong>
                        <span>{career.dayInLife}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. Narrative Synthesis & Interactive Behavioral Matrix */}
        <section className="dossier-narrative">
          <div className="section-bar-head">
            <h2 className="section-title">02. Personality Portrait & Advisor Synthesis</h2>
            <div className="segmented-toggle no-print" role="tablist" aria-label="Portrait Focus Tabs">
              <button
                type="button"
                role="tab"
                aria-selected={matrixTab === 'habits'}
                className={`seg-btn ${matrixTab === 'habits' ? 'is-active' : ''}`}
                onClick={() => setMatrixTab('habits')}
              >
                <Compass size={14} strokeWidth={2} />
                Environment & Growth
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={matrixTab === 'blend'}
                className={`seg-btn ${matrixTab === 'blend' ? 'is-active' : ''}`}
                onClick={() => setMatrixTab('blend')}
              >
                <HeartHandshake size={14} strokeWidth={2} />
                Strengths Blend
              </button>
            </div>
          </div>

          <p className="dossier-prose">{ai.personalitySummary}</p>

          {ai.encouragingMessage && (
            <blockquote className="dossier-encouragement">
              “{ai.encouragingMessage}”
            </blockquote>
          )}

          {/* Personality Alignment Matrix (tabs guide focus interactively; print shows complete view!) */}
          <div className="behavior-matrix-grid">
            <div className={`behavior-card ${matrixTab === 'habits' ? 'is-highlighted' : ''}`}>
              <h3>Where You Flourish</h3>
              <p>{primaryMeta.whereYouFlourish}</p>
            </div>
            <div className={`behavior-card ${matrixTab === 'habits' ? 'is-highlighted' : ''}`}>
              <h3>Out of Alignment Signal</h3>
              <p>{primaryMeta.outOfAlignment}</p>
            </div>
            <div className={`behavior-card ${matrixTab === 'blend' ? 'is-highlighted' : ''}`}>
              <h3>Healthy Stretch Habit</h3>
              <p>{primaryMeta.healthyStretch}</p>
            </div>
          </div>
        </section>

        {/* 4. In Your Own Words */}
        {Array.isArray(ai.reflections) && ai.reflections.length > 0 && (
          <section className="reflections-strip">
            <h2 className="section-title">03. In Your Own Words</h2>
            <div className="reflections-grid">
              {ai.reflections.map((ref, idx) => (
                <div key={idx} className="reflection-quote-card">
                  <div className="meta-muted" style={{ fontSize: 'var(--text-xs)' }}>
                    <MessageSquareQuote
                      size={13}
                      style={{ verticalAlign: 'middle', marginRight: 6 }}
                    />
                    {ref.prompt}
                  </div>
                  <p className="reflection-answer">“{ref.answer}”</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Career Cluster & Pathway Fitment (Interactive Career Role Explorer) */}
        <section className="dossier-alignments-section">
          <div className="section-bar-head">
            <h2 className="section-title">04. Career Cluster & Pathway Exploration</h2>
            <span className="meta-muted no-print" style={{ fontSize: 'var(--text-xs)' }}>
              Click any highlighted path chip to preview a day-in-the-life glimpse
            </span>
          </div>

          <div className="dossier-alignments-grid">
            <div className="alignment-card is-primary">
              <div className="badge badge-matcha">Primary Alignment</div>
              <h3 className="card-title" style={{ marginTop: 10 }}>
                {ai.primaryAlignment?.title || primaryCat?.name}
              </h3>
              <p className="alignment-why">{ai.primaryAlignment?.whyItFits}</p>
              <div className="role-pills">
                {(ai.primaryAlignment?.roles || []).map((r) => {
                  const spotlightMatch = primaryMeta.careerSpotlight.find((c) =>
                    r.toLowerCase().includes(c.role.split('/')[0].trim().toLowerCase())
                  );
                  const active = selectedCareerRole?.role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      className={`role-pill role-pill-btn ${active ? 'is-active' : ''}`}
                      onClick={() =>
                        setSelectedCareerRole(
                          active
                            ? null
                            : spotlightMatch || {
                                role: r,
                                dayInLife: `Applies ${primaryCat?.name || 'your core strength'} daily through real problem-solving, craft, and people impact.`,
                                firstStep: `Look for one local person, video documentary, or club connected to ${r} and jot down 3 questions you'd ask them.`
                              }
                        )
                      }
                    >
                      <Briefcase size={12} strokeWidth={2} />
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="alignment-card">
              <div className="badge badge-brass">Secondary Complement</div>
              <h3 className="card-title" style={{ marginTop: 10 }}>
                {ai.secondaryAlignment?.title || secondaryCat?.name}
              </h3>
              <p className="alignment-why">{ai.secondaryAlignment?.whyItFits}</p>
              <div className="role-pills">
                {(ai.secondaryAlignment?.roles || []).map((r) => {
                  const active = selectedCareerRole?.role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      className={`role-pill role-pill-btn ${active ? 'is-active' : ''}`}
                      onClick={() =>
                        setSelectedCareerRole(
                          active
                            ? null
                            : {
                                role: r,
                                dayInLife: `Bridges your ${primaryCat?.name} lead with ${secondaryCat?.name}, creating a versatile cross-disciplinary edge.`,
                                firstStep: `Combine this direction with your favorite school activity or weekend hobby once this month.`
                              }
                        )
                      }
                    >
                      <Briefcase size={12} strokeWidth={2} />
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedCareerRole && (
            <div className="career-spotlight-drawer no-print" role="region" aria-label="Career Path Glimpse">
              <div className="career-spotlight-header">
                <strong>{selectedCareerRole.role} — Day-in-the-Life Glimpse</strong>
                <button
                  type="button"
                  className="btn-link mono-num"
                  onClick={() => setSelectedCareerRole(null)}
                >
                  Close
                </button>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', marginTop: 6 }}>{selectedCareerRole.dayInLife}</p>
              <p className="meta-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 6 }}>
                <strong>Try This First Step:</strong> {selectedCareerRole.firstStep}
              </p>
            </div>
          )}
        </section>

        {/* 6. Strengths, Growth & Interactive Action Checklist */}
        <section className="dossier-roadmap-grid">
          <div className="roadmap-box">
            <h3>
              <Sparkles size={16} strokeWidth={2} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Core Superpowers
            </h3>
            <ul>
              {(ai.strengths || []).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="roadmap-box">
            <div className="checklist-head">
              <h3>{primaryMeta.focusTitle}</h3>
              {nextSteps.length > 0 && (
                <span className="mono-num checklist-progress-pill">
                  {checkedCount}/{nextSteps.length} done
                </span>
              )}
            </div>
            <ul className="checklist-list">
              {nextSteps.map((item, i) => {
                const done = checklistDone.includes(item);
                return (
                  <li key={i}>
                    <button
                      type="button"
                      className={`checklist-btn ${done ? 'is-checked' : ''}`}
                      onClick={() => handleChecklistToggle(item)}
                      disabled={isShared}
                    >
                      {done ? (
                        <CheckSquare size={15} strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Square size={15} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <span>{item}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="roadmap-box">
            <h3>Growth & Stretching</h3>
            <ul>
              {(ai.growthSuggestions || []).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. Parent, Teacher & Mentor Reflection Guide */}
        <section className="parent-guide-box">
          <div>
            <h3 className="card-title">For Parents, Teachers & Mentors</h3>
            <p className="meta-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
              This report maps current natural interests rather than setting fixed limits. Use these prompts together to spark curiosity:
            </p>
            <ol className="parent-prompts">
              {primaryMeta.mentorPrompts.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
              <li>What small activity, visit, or club can we try together this month without pressure?</li>
            </ol>
          </div>
          <div className="print-note-box">
            <span className="mono-num meta-muted" style={{ fontSize: 'var(--text-xs)' }}>
              STUDENT & MENTOR REFLECTION NOTES
            </span>
            <div className="print-note-lines" />
          </div>
        </section>
      </article>
    </main>
  );
}
