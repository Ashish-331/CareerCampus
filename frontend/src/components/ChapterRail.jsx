import { CheckCircle2, Circle, Clock } from 'lucide-react';

export function ChapterRail({
  sections,
  activeSectionId,
  answers,
  currentStage,
  isReviewMode,
  guidanceNote,
  totalAnswered,
  totalQuestions,
  onSelectSection,
  onOpenReview
}) {
  const pct = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  const listMarkup = (
    <ul className="chapter-list">
      {sections.map((section) => {
        const answeredCount = section.questions.filter((q) => {
          const ans = answers[q.id];
          return ans?.optionId != null || (ans?.answerText && ans.answerText.trim().length > 0);
        }).length;
        const totalCount = section.questions.length;
        const isComplete = totalCount > 0 && answeredCount === totalCount;
        const isUpcoming = section.stage > currentStage;
        const isActive = !isReviewMode && section.id === activeSectionId;

        return (
          <li key={section.id}>
            <button
              type="button"
              disabled={isUpcoming}
              className={`chapter-btn ${isActive ? 'is-active' : ''} ${
                isComplete ? 'is-done' : ''
              }`}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectSection(section.id)}
            >
              <span className="chapter-title-wrap">
                {isUpcoming ? (
                  <Clock size={15} strokeWidth={1.8} aria-hidden="true" />
                ) : isComplete ? (
                  <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Circle size={16} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{section.label}</span>
              </span>
              <span className="chapter-count">
                {isUpcoming ? 'Up next' : `${answeredCount}/${totalCount}`}
              </span>
            </button>
          </li>
        );
      })}
      <li>
        <button
          type="button"
          disabled={currentStage < 3}
          className={`chapter-btn ${isReviewMode ? 'is-active' : ''}`}
          aria-current={isReviewMode ? 'step' : undefined}
          onClick={onOpenReview}
        >
          <span>Review &amp; Finish</span>
          <span className="chapter-count">{currentStage < 3 ? 'Step 3' : 'Final'}</span>
        </button>
      </li>
    </ul>
  );

  return (
    <aside className="chapter-rail" aria-label="Evaluation steps">
      <div className="journey-progress-box">
        <div className="journey-progress-row">
          <span className="rail-heading" style={{ marginBottom: 0 }}>
            Your Journey
          </span>
          <span className="mono-num">
            {totalAnswered} of {totalQuestions} ({pct}%)
          </span>
        </div>
        <div className="score-bar-track" aria-hidden="true">
          <div className="score-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Desktop full rail */}
      <div className="desktop-rail-nav">{listMarkup}</div>

      {/* Mobile collapsible rail so active questions sit above the fold */}
      <details className="mobile-rail-details">
        <summary className="mobile-rail-summary">
          <span>
            Steps ({totalAnswered}/{totalQuestions} answered)
          </span>
          <span className="mono-num">Tap to switch</span>
        </summary>
        <div style={{ marginTop: 10 }}>{listMarkup}</div>
      </details>

      <div className="guidance-box">
        {guidanceNote ||
          'There is no timer and no wrong answer. Every dream—sports, arts, science, crafts, helping others, or business—counts equally.'}
      </div>
    </aside>
  );
}
