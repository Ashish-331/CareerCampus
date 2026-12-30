import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

export function AssessmentSheet({
  section,
  sectionIndex,
  totalSections,
  answers,
  currentStage,
  canAdvanceFromStage2,
  remainingStage2Count,
  advancing,
  saveState,
  error,
  onSaveAnswer,
  onPrevSection,
  onNextSection,
  onAdvanceStage,
  onOpenReview
}) {
  const [focusMode, setFocusMode] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const headingRef = useRef(null);

  useEffect(() => {
    setFocusIdx(0);
    headingRef.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [section.id]);

  const answeredInSection = section.questions.filter((q) => {
    const ans = answers[q.id];
    return ans?.optionId != null || (ans?.answerText && ans.answerText.trim().length > 0);
  }).length;

  const remainingInSection = section.questions.length - answeredInSection;
  const isAllAnsweredInSection = section.questions.length > 0 && remainingInSection === 0;

  const isStageAdvanceStep =
    (section.stage === 1 && section.isLastInStage && currentStage === 1) ||
    (section.stage === 2 && section.isLastInStage && currentStage === 2);

  const canClickAdvance =
    section.stage === 1 ? isAllAnsweredInSection : canAdvanceFromStage2;

  const isFinalStep = section.stage === 3 && sectionIndex === totalSections - 1;

  const visibleQuestions = focusMode
    ? section.questions.slice(focusIdx, focusIdx + 1)
    : section.questions;

  return (
    <section className="sheet-panel" aria-labelledby="chapter-heading">
      <div className="sheet-header">
        <div>
          <h1 id="chapter-heading" ref={headingRef} tabIndex={-1} className="sheet-title">
            {section.title}
          </h1>
          {section.description && <p className="sheet-desc">{section.description}</p>}
        </div>
        <div className="sheet-controls-right">
          <div className="sheet-stat">
            Step {section.stage} of 3 &middot; {answeredInSection}/{section.questions.length} done
          </div>
          {section.questions.length > 1 && (
            <button
              type="button"
              className="focus-toggle-btn"
              aria-pressed={focusMode}
              onClick={() => {
                setFocusMode((prev) => !prev);
                setFocusIdx(0);
              }}
            >
              {focusMode ? 'Show All Questions' : 'One at a Time'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert-box alert-error" role="alert" style={{ marginTop: '20px' }}>
          {error}
        </div>
      )}

      <div className="questions-stack">
        {visibleQuestions.map((question, idx) => {
          const realIdx = focusMode ? focusIdx : idx;
          const currentAns = answers[question.id] || {};
          const isFillBlank = question.question_type === 'fill_blank';

          return (
            <fieldset key={question.id} className="question-block">
              <legend className="question-legend">
                <span className="question-meta">
                  Question {realIdx + 1} of {section.questions.length}
                  {question.origin === 'llm' ? ' · Tailored for You' : ''}
                </span>
                <span className="question-prompt">{question.question_text}</span>
              </legend>

              {isFillBlank ? (
                <div className="fill-blank-wrap">
                  <label className="sr-only" htmlFor={`blank-${question.id}`}>
                    Your answer for: {question.question_text}
                  </label>
                  <textarea
                    id={`blank-${question.id}`}
                    rows={2}
                    className="field-input fill-blank-input"
                    value={currentAns.answerText || ''}
                    maxLength={240}
                    placeholder="Type a few words in your own voice, or pick an idea below…"
                    onChange={(e) =>
                      onSaveAnswer(question.id, { answerText: e.target.value })
                    }
                  />
                  {Array.isArray(question.hint_chips) && question.hint_chips.length > 0 && (
                    <div className="hint-chips-row" aria-label="Starter ideas">
                      {question.hint_chips.map((chip) => {
                        const isPicked = currentAns.answerText === chip;
                        return (
                          <button
                            key={chip}
                            type="button"
                            aria-pressed={isPicked}
                            className={`hint-chip ${isPicked ? 'is-picked' : ''}`}
                            onClick={() => onSaveAnswer(question.id, { answerText: chip })}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="options-list">
                  {question.options.map((opt) => {
                    const isSelected = currentAns.optionId === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`option-label ${isSelected ? 'is-selected' : ''}`}
                      >
                        <input
                          className="option-input"
                          type="radio"
                          name={`question-${question.id}`}
                          checked={isSelected}
                          onChange={() => onSaveAnswer(question.id, { optionId: opt.id })}
                        />
                        <span className="option-radio" aria-hidden="true" />
                        <span>{opt.option_text}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      {focusMode && section.questions.length > 1 && (
        <div className="focus-pager">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={focusIdx === 0}
            onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
          >
            Previous Question
          </button>
          <span className="mono-num meta-muted">
            {focusIdx + 1} / {section.questions.length}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={focusIdx >= section.questions.length - 1}
            onClick={() => setFocusIdx((i) => Math.min(section.questions.length - 1, i + 1))}
          >
            Next Question
          </button>
        </div>
      )}

      {error && (
        <div className="alert-box alert-error" role="alert" style={{ marginTop: '20px', marginBottom: 0 }}>
          {error}
        </div>
      )}

      <footer className="sheet-footer">
        <div className="save-status" aria-live="polite">
          {saveState === 'saving' && 'Saving your answers…'}
          {saveState === 'saved' && 'All answers saved'}
          {saveState === 'error' && 'Save failed—please try again'}
          {saveState === 'preview' && 'Preview mode (saved in this browser)'}
        </div>

        <div className="footer-actions">
          {isStageAdvanceStep && !canClickAdvance && (
            <span className="meta-muted" style={{ fontSize: 'var(--text-xs)' }}>
              {section.stage === 1
                ? `${remainingInSection} more to unlock Step 2`
                : `${remainingStage2Count} remaining in Step 2 to continue`}
            </span>
          )}

          <button
            type="button"
            className="btn btn-secondary"
            disabled={sectionIndex === 0 || advancing}
            onClick={onPrevSection}
          >
            <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
            Previous
          </button>

          {isStageAdvanceStep ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canClickAdvance || advancing}
              onClick={onAdvanceStage}
            >
              <Sparkles size={16} strokeWidth={2} aria-hidden="true" />
              {advancing
                ? currentStage === 1
                  ? 'Preparing your personalized scenarios…'
                  : 'Tailoring final follow-up questions…'
                : currentStage === 1
                  ? 'Continue to Step 2'
                  : 'Unlock Tailored Follow-Ups'}
            </button>
          ) : isFinalStep ? (
            <button type="button" className="btn btn-primary" onClick={onOpenReview}>
              Review &amp; Finish
              <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onNextSection}>
              Save &amp; Continue
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
