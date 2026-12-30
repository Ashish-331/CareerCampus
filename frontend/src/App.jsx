import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api/client.js';
import { PREVIEW_QUESTIONS } from './data/previewAssessment.js';
import { resolvePersonalityProfile } from './data/blendCatalog.js';
import { Navbar } from './components/Navbar.jsx';
import { LandingPage } from './components/LandingPage.jsx';
import { AboutPage } from './components/AboutPage.jsx';
import { AuthView } from './components/AuthView.jsx';
import { HomeDashboard } from './components/HomeDashboard.jsx';
import { ProfilePage } from './components/ProfilePage.jsx';
import { ReportsListPage } from './components/ReportsListPage.jsx';
import { ChapterRail } from './components/ChapterRail.jsx';
import { AssessmentSheet } from './components/AssessmentSheet.jsx';
import { ReportView } from './components/ReportView.jsx';
import { AdminPage } from './components/AdminPage.jsx';

const PREVIEW_STORAGE_KEY = 'cc_preview_session_v1';

function readPreviewSession() {
  try {
    const raw = sessionStorage.getItem(PREVIEW_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePreviewSession(data) {
  try {
    if (!data) {
      sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
    } else {
      sessionStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage quota errors
  }
}

function isAnswered(ans) {
  return ans?.optionId != null || (ans?.answerText && ans.answerText.trim().length > 0);
}

function buildSections(questions, currentStage) {
  const stage1Blanks = questions.filter((q) => q.stage === 1 && q.question_type === 'fill_blank');
  const stage1Mcqs = questions.filter((q) => q.stage === 1 && q.question_type === 'mcq');
  const stage2 = questions.filter((q) => q.stage === 2);
  const stage3 = questions.filter((q) => q.stage === 3);

  const sections = [];

  if (stage1Blanks.length > 0) {
    sections.push({
      id: 'stage-1a',
      stage: 1,
      label: '1A · In Your Words',
      title: 'Step 1A: In Your Own Words',
      description: `Complete these ${stage1Blanks.length} short reflections about what excites you. Pick a starter idea or write freely.`,
      questions: stage1Blanks,
      isLastInStage: stage1Mcqs.length === 0
    });
  }

  if (stage1Mcqs.length > 0) {
    sections.push({
      id: 'stage-1b',
      stage: 1,
      label: '1B · Quick Choices',
      title: 'Step 1B: Everyday Choices',
      description: `Answer ${stage1Mcqs.length} quick preference choices to balance your reflection profile.`,
      questions: stage1Mcqs,
      isLastInStage: true
    });
  }

  // Group Stage 2 into neutral thematic chapters of ~6 mixed scenarios (no category title leaks!)
  if (stage2.length > 0) {
    const chunkTitles = [
      ['2A · Everyday Instincts', 'Step 2A: Everyday Instincts'],
      ['2B · Teamwork & Action', 'Step 2B: Teamwork & Action'],
      ['2C · Looking Ahead', 'Step 2C: Looking Ahead']
    ];
    const chunkSize = Math.max(1, Math.ceil(stage2.length / 3));
    for (let i = 0; i < stage2.length; i += chunkSize) {
      const idx = Math.floor(i / chunkSize);
      const [label, title] = chunkTitles[idx] || [`2${String.fromCharCode(65 + idx)} · Scenarios`, `Step 2${String.fromCharCode(65 + idx)}: Scenarios`];
      const slice = stage2.slice(i, i + chunkSize);
      sections.push({
        id: `stage-2-part-${idx + 1}`,
        stage: 2,
        label,
        title,
        description: 'Pick whichever response feels most genuinely like you.',
        questions: slice,
        isLastInStage: i + chunkSize >= stage2.length
      });
    }
  } else if (currentStage < 2) {
    sections.push({
      id: 'stage-2-upcoming',
      stage: 2,
      label: 'Step 2 · Scenarios',
      title: 'Step 2: Real-Life Scenarios',
      description: 'Unlocked right after Step 1.',
      questions: [],
      isLastInStage: true
    });
  }

  if (stage3.length > 0) {
    sections.push({
      id: 'stage-3',
      stage: 3,
      label: '3 · Tailored for You',
      title: 'Step 3: Tailored Follow-Ups',
      description:
        'A few final questions tailored from your earlier reflections to sharpen your personal guide.',
      questions: stage3,
      isLastInStage: true
    });
  } else if (currentStage < 3) {
    sections.push({
      id: 'stage-3-upcoming',
      stage: 3,
      label: '3 · Tailored for You',
      title: 'Step 3: Tailored Follow-Ups',
      description: 'Unlocked right after Step 2.',
      questions: [],
      isLastInStage: true
    });
  }

  return sections;
}

function buildLocalPreviewReport({ studentName, questions, answers }) {
  const catMap = new Map();
  for (const q of questions) {
    const cid = q.category_id;
    if (!catMap.has(cid)) {
      catMap.set(cid, {
        categoryId: cid,
        name: q.categories?.name || `Category ${cid}`,
        slug: q.categories?.slug || 'logic-discovery',
        archetypeName: q.categories?.archetype_name || 'The Curious Explorer',
        skeletonKey: q.categories?.skeleton_key || 'dossier',
        score: 0,
        maxScore: 0
      });
    }
  }

  for (const q of questions) {
    if (q.question_type !== 'mcq') continue;
    for (const cat of catMap.values()) {
      const best = q.options
        .filter((o) => (o.target_category_id || q.category_id) === cat.categoryId)
        .reduce((m, o) => Math.max(m, o.value), 0);
      cat.maxScore += best;
    }
    const picked = q.options.find((o) => o.id === answers[q.id]?.optionId);
    if (picked) {
      const credited = catMap.get(picked.target_category_id || q.category_id);
      if (credited) credited.score += picked.value;
    }
  }

  const rawCategories = Array.from(catMap.values());
  const prelimCategories = rawCategories.map((c) => {
    const percentage = c.maxScore > 0 ? Math.round((c.score / c.maxScore) * 100) : 0;
    return { ...c, percentage };
  });

  const sortedPrelim = [...prelimCategories].sort((a, b) => b.percentage - a.percentage);
  const peakPct = sortedPrelim[0]?.percentage ?? 0;
  const secondCatId = sortedPrelim[1]?.categoryId;
  const categories = prelimCategories.map((c) => {
    const isPeak = sortedPrelim[0] && c.categoryId === sortedPrelim[0].categoryId;
    const isSecond = secondCatId && c.categoryId === secondCatId;
    const band =
      isPeak || c.percentage >= 65 || (peakPct >= 35 && peakPct - c.percentage <= 8)
        ? 'Signature Strength'
        : isSecond || c.percentage >= 42 || (peakPct >= 30 && peakPct - c.percentage <= 18)
          ? 'Active Companion'
          : 'Emerging Spark';
    return { ...c, band };
  });

  const sorted = [...categories].sort((a, b) => b.percentage - a.percentage);

  const primary = sorted[0];
  const secondary = sorted[1] || primary;
  const topSpread = primary && sorted[sorted.length - 1] ? primary.percentage - sorted[sorted.length - 1].percentage : 0;
  const balanceIndex = Math.max(0, Math.min(100, 100 - topSpread));
  const profilePattern =
    topSpread >= 35 ? 'Focused Specialist' : topSpread >= 18 ? 'Dual-Core Blend' : 'Versatile Multi-Potentialite';
  const pct = (c) => c?.percentage ?? 0;
  const matchedPersona = resolvePersonalityProfile(sorted);

  const reflections = questions
    .filter((q) => q.question_type === 'fill_blank' && answers[q.id]?.answerText?.trim())
    .map((q) => ({ prompt: q.question_text, answer: answers[q.id].answerText.trim() }))
    .slice(0, 3);

  const trackCatalog = {
    'logic-discovery': ['Doctor / Medical Researcher', 'Scientist / Biologist', 'Teacher / Professor', 'Investigator'],
    'creative-expression': ['Visual Artist / Illustrator', 'Musician / Composer', 'Chef / Baker', 'Filmmaker / Writer'],
    'people-community': ['Teacher / Educator', 'Nurse / Counselor', 'Social Worker', 'Coach / Mentor'],
    'craft-building': ['Architect / Builder', 'Carpenter / Mechanic', 'Farmer / Agronomist', 'Chef / Civic Steward'],
    'sports-outdoors': ['Cricketer / Footballer / Athlete', 'Sports Coach / Referee', 'Physiotherapist', 'Wildlife Ranger'],
    'organizing-enterprise': ['Entrepreneur / Shop Owner', 'Event / Sports Manager', 'Lawyer / Civic Organizer', 'Coordinator']
  };

  return {
    attemptId: 'preview',
    studentName: studentName || 'Preview Explorer',
    status: 'submitted',
    submittedAt: new Date().toISOString(),
    categories,
    psychometricProfile: {
      primaryCategory: primary?.slug || 'logic-discovery',
      secondaryCategory: secondary?.slug || 'people-community',
      primaryPct: pct(primary),
      secondaryPct: pct(secondary),
      profilePattern,
      balanceIndex,
      personalityKey: matchedPersona.key,
      personalityKind: matchedPersona.kind,
      archetypeTitle: matchedPersona.title,
      synergySummary: matchedPersona.synergySummary,
      blendLabel:
        primary && secondary && primary.slug !== secondary.slug
          ? `${primary.name} + ${secondary.name}`
          : primary?.name || 'Balanced Profile'
    },
    aiReport: {
      source: 'fallback',
      skeletonKey: primary?.skeletonKey || 'investigator',
      personalityKey: matchedPersona.key,
      reflections,
      archetypeTitle: matchedPersona.title || primary?.archetypeName || 'The Balanced Explorer',
      archetypeTagline: `${primary?.name} (${pct(primary)}%) + ${secondary?.name} (${pct(secondary)}%) · ${matchedPersona.synergySummary}`,
      personalitySummary: `In this sample preview, your choices highlight a clear strength in ${primary?.name} (${pct(primary)}%), supported by ${secondary?.name} (${pct(secondary)}%). Sign in to run the full 34-question exploration backed by PostgreSQL and your configured AI advisor.`,
      encouragingMessage:
        'Your combination of curiosity and follow-through gives you strong momentum—keep pairing your top strength with everyday projects and activities you enjoy.',
      primaryAlignment: {
        title: primary?.name,
        roles: trackCatalog[primary?.slug] || trackCatalog['logic-discovery'],
        whyItFits: `Scored ${primary?.score} / ${primary?.maxScore} (${pct(primary)}%) across scenario choices.`
      },
      secondaryAlignment: {
        title: secondary?.name,
        roles: trackCatalog[secondary?.slug] || trackCatalog['people-community'],
        whyItFits: `Strong complementary score (${pct(secondary)}%) that broadens your versatility.`
      },
      strengths: [
        `Clear ${primary?.name} instinct (${pct(primary)}%)`,
        `Supportive ${secondary?.name} perspective (${pct(secondary)}%)`,
        reflections[0] ? `Personal reflection: "${reflections[0].answer}"` : 'Thoughtful Step-1 reflections'
      ],
      studyAndProjectIdeas: [
        'Start a hands-on project, club activity, or training routine combining your top two strengths',
        'Shadow or talk with someone practicing in one of your primary alignment fields',
        'Keep a notebook of moments that gave you genuine energy this semester'
      ],
      growthSuggestions: [
        'Try collaborative activities that stretch your secondary strengths',
        'Ask an encouraging teacher, coach, or parent for feedback on your ideas'
      ]
    }
  };
}

function ReportRouteWrapper({ user, isPreview, previewReport, onStartNew }) {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(attemptId === 'preview' ? previewReport : null);
  const [loading, setLoading] = useState(attemptId !== 'preview');
  const [error, setError] = useState('');

  useEffect(() => {
    if (attemptId === 'preview') {
      setReport(previewReport || readPreviewSession()?.previewReport || null);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .getReport(attemptId)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.message || 'Unable to load report.'))
      .finally(() => setLoading(false));
  }, [attemptId, previewReport]);

  if (loading) {
    return (
      <main id="main-content" className="page-container narrow-measure">
        <div className="skeleton" style={{ height: '420px' }} />
      </main>
    );
  }

  if (error || !report) {
    return (
      <main id="main-content" className="page-container narrow-measure">
        <div className="sheet-panel">
          <h1 className="sheet-title">Guide Unavailable</h1>
          <p className="sheet-desc">{error || 'Complete an exploration first to view your personal guide.'}</p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: '18px' }}
            onClick={() => navigate(user ? '/home' : '/')}
          >
            Return Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <ReportView
      report={report}
      isPreview={isPreview || attemptId === 'preview'}
      onStartNew={onStartNew}
      onBack={() => navigate(attemptId === 'preview' || !user ? '/' : '/reports')}
    />
  );
}

function SharedReportRoute() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .getSharedReport(token)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.message || 'Shared report link is invalid or expired.'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <main id="main-content" className="page-container narrow-measure">
        <div className="skeleton" style={{ height: '420px' }} />
      </main>
    );
  }

  if (error || !report) {
    return (
      <main id="main-content" className="page-container narrow-measure">
        <div className="sheet-panel">
          <h1 className="sheet-title">Shared Guide Not Found</h1>
          <p className="sheet-desc">{error}</p>
          <button type="button" className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => navigate('/')}>
            Visit CareerCompass
          </button>
        </div>
      </main>
    );
  }

  return <ReportView report={report} isPreview={false} isShared onBack={() => navigate('/')} onStartNew={() => navigate('/')} />;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(Boolean(getStoredToken()));
  const [publicSettings, setPublicSettings] = useState({});
  const [attempts, setAttempts] = useState([]);

  // Restore preview session if active
  const savedPreview = readPreviewSession();
  const [isPreview, setIsPreview] = useState(Boolean(savedPreview?.isPreview));
  const [attemptId, setAttemptId] = useState(savedPreview?.isPreview ? 'preview' : null);
  const [currentStage, setCurrentStage] = useState(savedPreview?.currentStage || 1);
  const [questions, setQuestions] = useState(savedPreview?.questions || []);
  const [answers, setAnswers] = useState(savedPreview?.answers || {});
  const [activeSectionId, setActiveSectionId] = useState(savedPreview?.activeSectionId || 'stage-1a');
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [saveState, setSaveState] = useState(savedPreview?.isPreview ? 'preview' : 'saved');
  const [advancing, setAdvancing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [loadingEval, setLoadingEval] = useState(false);
  const [evalLoadFailed, setEvalLoadFailed] = useState(false);
  const [previewReport, setPreviewReport] = useState(savedPreview?.previewReport || null);

  const textTimers = useRef(new Map());
  const pendingTextRef = useRef(new Map());

  useEffect(() => {
    api
      .getPublicSettings()
      .then((res) => setPublicSettings(res.data || {}))
      .catch(() => {});
  }, []);

  // Persist preview state to sessionStorage
  useEffect(() => {
    if (isPreview) {
      writePreviewSession({
        isPreview: true,
        currentStage,
        questions,
        answers,
        activeSectionId,
        previewReport
      });
    }
  }, [isPreview, currentStage, questions, answers, activeSectionId, previewReport]);

  const refreshAttempts = useCallback(async () => {
    try {
      const res = await api.listAttempts();
      setAttempts(res.data || []);
      return res.data || [];
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    api
      .getMe()
      .then(async (res) => {
        setUser(res.data);
        if (res.data.role !== 'admin') {
          setIsPreview(false);
          writePreviewSession(null);
          await refreshAttempts();
        }
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [refreshAttempts]);

  const pickInitialSection = useCallback((loadedQuestions, stage, restoredAnswers) => {
    const secs = buildSections(loadedQuestions, stage);
    const activeSecs = secs.filter((s) => s.stage === stage && s.questions.length > 0);
    const firstIncomplete = activeSecs.find((s) =>
      s.questions.some((q) => !isAnswered(restoredAnswers[q.id]))
    );
    return firstIncomplete?.id || activeSecs[0]?.id || secs[0]?.id || 'stage-1a';
  }, []);

  const loadOrStartLiveEvaluation = useCallback(
    async ({ forceNew = false } = {}) => {
      setLoadingEval(true);
      setEvalLoadFailed(false);
      setSheetError('');
      setIsPreview(false);
      writePreviewSession(null);
      setIsReviewMode(false);

      try {
        const list = await refreshAttempts();
        const open = !forceNew ? list.find((a) => a.status === 'started') : null;

        if (open) {
          const detail = await api.getAttempt(open.id);
          const d = detail.data;
          const restored = {};
          for (const r of d.responses || []) {
            restored[r.question_id] = {
              optionId: r.option_id ?? undefined,
              answerText: r.answer_text ?? undefined
            };
          }
          setAttemptId(d.attemptId);
          setCurrentStage(d.currentStage || 1);
          setQuestions(d.questions || []);
          setAnswers(restored);
          setActiveSectionId(pickInitialSection(d.questions || [], d.currentStage || 1, restored));
          setSaveState('saved');
        } else {
          const started = await api.startAttempt();
          const d = started.data;
          setAttemptId(d.attemptId);
          setCurrentStage(1);
          setQuestions(d.questions || []);
          setAnswers({});
          setActiveSectionId(pickInitialSection(d.questions || [], 1, {}));
          setSaveState('saved');
          await refreshAttempts();
        }
      } catch (err) {
        setEvalLoadFailed(true);
        setSheetError(err.message || 'Unable to load evaluation.');
      } finally {
        setLoadingEval(false);
      }
    },
    [refreshAttempts, pickInitialSection]
  );

  // Only load/start an attempt when the student is actually on /evaluate
  useEffect(() => {
    if (
      location.pathname === '/evaluate' &&
      user &&
      user.role !== 'admin' &&
      !isPreview &&
      !attemptId &&
      !loadingEval &&
      !evalLoadFailed
    ) {
      loadOrStartLiveEvaluation({ forceNew: false });
    }
  }, [location.pathname, user, isPreview, attemptId, loadingEval, evalLoadFailed, loadOrStartLiveEvaluation]);

  const flushPendingSaves = useCallback(async () => {
    for (const timer of textTimers.current.values()) {
      clearTimeout(timer);
    }
    textTimers.current.clear();

    if (isPreview || !attemptId || attemptId === 'preview') {
      pendingTextRef.current.clear();
      return;
    }

    const batch = Array.from(pendingTextRef.current.entries()).map(([questionId, val]) => ({
      questionId,
      ...val
    }));
    pendingTextRef.current.clear();

    if (batch.length > 0) {
      setSaveState('saving');
      await api.saveResponses(attemptId, batch);
      setSaveState('saved');
    }
  }, [isPreview, attemptId]);

  useEffect(() => {
    return () => {
      for (const timer of textTimers.current.values()) {
        clearTimeout(timer);
      }
    };
  }, []);

  function startSamplePreview() {
    const s1 = PREVIEW_QUESTIONS.filter((q) => q.stage === 1);
    setIsPreview(true);
    setAttemptId('preview');
    setCurrentStage(1);
    setQuestions(s1);
    setAnswers({});
    setActiveSectionId('stage-1a');
    setIsReviewMode(false);
    setPreviewReport(null);
    setSaveState('preview');
    navigate('/evaluate');
  }

  async function handleStartNewEvaluation() {
    if (!user) {
      startSamplePreview();
      return;
    }
    await loadOrStartLiveEvaluation({ forceNew: true });
    navigate('/evaluate');
  }

  async function handleSaveAnswer(questionId, valueObj) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], ...valueObj }
    }));
    setSheetError('');

    if (isPreview || !attemptId || attemptId === 'preview') return;

    if (valueObj.answerText != null) {
      pendingTextRef.current.set(questionId, valueObj);
      const existing = textTimers.current.get(questionId);
      if (existing) clearTimeout(existing);
      setSaveState('saving');
      const timer = setTimeout(async () => {
        textTimers.current.delete(questionId);
        pendingTextRef.current.delete(questionId);
        try {
          await api.saveResponses(attemptId, [{ questionId, ...valueObj }]);
          setSaveState('saved');
        } catch (err) {
          setSheetError(err.message || 'Could not save response.');
          setSaveState('error');
        }
      }, 450);
      textTimers.current.set(questionId, timer);
    } else {
      setSaveState('saving');
      try {
        await api.saveResponses(attemptId, [{ questionId, ...valueObj }]);
        setSaveState('saved');
      } catch (err) {
        setSheetError(err.message || 'Could not save response.');
        setSaveState('error');
      }
    }
  }

  async function handleAdvanceStage() {
    setSheetError('');
    setAdvancing(true);
    try {
      if (isPreview) {
        if (currentStage === 1) {
          const s2 = PREVIEW_QUESTIONS.filter((q) => q.stage === 2);
          setQuestions((prev) => [...prev, ...s2]);
          setCurrentStage(2);
          setActiveSectionId('stage-2-part-1');
        } else if (currentStage === 2) {
          const s3 = PREVIEW_QUESTIONS.filter((q) => q.stage === 3);
          setQuestions((prev) => [...prev, ...s3]);
          setCurrentStage(3);
          setActiveSectionId('stage-3');
        }
        return;
      }

      await flushPendingSaves();

      const res = await api.advanceAttempt(attemptId);
      const added = res.data.addedQuestions || [];
      const nextStage = res.data.stage;

      setQuestions((prev) => {
        const existingIds = new Set(prev.map((q) => q.id));
        const fresh = added.filter((q) => !existingIds.has(q.id));
        return [...prev, ...fresh];
      });
      setCurrentStage(nextStage);

      if (nextStage === 2) {
        setActiveSectionId('stage-2-part-1');
      } else if (nextStage === 3) {
        setActiveSectionId('stage-3');
      }
      await refreshAttempts();
    } catch (err) {
      setSheetError(err.message || 'Unable to advance to next step.');
    } finally {
      setAdvancing(false);
    }
  }

  async function handleSubmitEvaluation() {
    setSheetError('');
    const totalAnswered = questions.filter((q) => isAnswered(answers[q.id])).length;

    if (totalAnswered < questions.length) {
      setSheetError(
        `Please complete all ${questions.length} questions before generating your guide (${
          questions.length - totalAnswered
        } remaining).`
      );
      return;
    }

    setSubmitting(true);
    try {
      if (isPreview) {
        const rep = buildLocalPreviewReport({
          studentName: user?.name || 'Preview Explorer',
          questions,
          answers
        });
        setPreviewReport(rep);
        navigate('/reports/preview');
        return;
      }

      await flushPendingSaves();
      const res = await api.submitAttempt(attemptId);
      const completedId = res.data.attemptId;
      await refreshAttempts();
      setAttemptId(null);
      setQuestions([]);
      setAnswers({});
      navigate(`/reports/${completedId}`);
    } catch (err) {
      setSheetError(err.message || 'Unable to generate your guide. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSignOut() {
    setStoredToken(null);
    setUser(null);
    setAttempts([]);
    setIsPreview(false);
    writePreviewSession(null);
    setAttemptId(null);
    setQuestions([]);
    setAnswers({});
    setPreviewReport(null);
    navigate('/');
  }

  const sections = useMemo(
    () => buildSections(questions, currentStage),
    [questions, currentStage]
  );

  const activeSectionIndex = sections.findIndex((s) => s.id === activeSectionId);
  const activeSection = sections[activeSectionIndex] || sections[0];

  const totalAnswered = useMemo(
    () => questions.filter((q) => isAnswered(answers[q.id])).length,
    [questions, answers]
  );

  const stage2Questions = useMemo(() => questions.filter((q) => q.stage === 2), [questions]);
  const remainingStage2Count = useMemo(
    () => stage2Questions.filter((q) => !isAnswered(answers[q.id])).length,
    [stage2Questions, answers]
  );
  const canAdvanceFromStage2 = stage2Questions.length > 0 && remainingStage2Count === 0;

  if (authChecking) {
    return (
      <div>
        <Navbar user={null} onSignOut={handleSignOut} />
        <main id="main-content" className="page-container">
          <div className="skeleton" style={{ height: '380px' }} />
        </main>
      </div>
    );
  }

  const isStudent = user && user.role !== 'admin';
  const isAdmin = user && user.role === 'admin';

  return (
    <div>
      <Navbar user={user} onSignOut={handleSignOut} />

      {isPreview && (
        <div className="preview-banner no-print" role="status">
          <span>
            <strong>Interactive Preview Mode:</strong> Exploring the 3-step evaluation locally in your
            browser.
          </span>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            isStudent ? (
              <Navigate to="/home" replace />
            ) : isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <LandingPage settings={publicSettings} onStartPreview={startSamplePreview} />
            )
          }
        />

        <Route path="/about" element={<AboutPage settings={publicSettings} user={user} />} />

        <Route
          path="/auth"
          element={
            user ? (
              <Navigate to={isAdmin ? '/admin' : '/home'} replace />
            ) : (
              <AuthView
                onAuthenticated={async (u) => {
                  setUser(u);
                  setIsPreview(false);
                  writePreviewSession(null);
                  setAttemptId(null);
                  setQuestions([]);
                  setAnswers({});
                  if (u.role === 'admin') {
                    navigate('/admin');
                  } else {
                    await refreshAttempts();
                    navigate('/home');
                  }
                }}
                onEnterPreview={startSamplePreview}
              />
            )
          }
        />

        <Route
          path="/home"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : user ? (
              <HomeDashboard
                user={user}
                attempts={attempts}
                onStartNew={handleStartNewEvaluation}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route
          path="/profile"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : user ? (
              <ProfilePage
                user={user}
                attempts={attempts}
                onUserUpdated={(updated) => setUser(updated)}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route
          path="/reports"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : user ? (
              <ReportsListPage
                attempts={attempts}
                onStartNew={handleStartNewEvaluation}
                onAttemptsChanged={refreshAttempts}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route path="/reports/shared/:token" element={<SharedReportRoute />} />

        <Route
          path="/reports/:attemptId"
          element={
            user || isPreview || savedPreview?.previewReport ? (
              <ReportRouteWrapper
                user={user}
                isPreview={isPreview}
                previewReport={previewReport}
                onStartNew={handleStartNewEvaluation}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route
          path="/evaluate"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : !user && !isPreview ? (
              <Navigate to="/auth" replace />
            ) : loadingEval ? (
              <main id="main-content" className="workspace-grid">
                <div className="skeleton" style={{ height: '320px' }} />
                <div className="skeleton" style={{ height: '520px' }} />
              </main>
            ) : evalLoadFailed && questions.length === 0 ? (
              <main id="main-content" className="page-container narrow-measure">
                <div className="sheet-panel">
                  <h1 className="sheet-title">Could not load evaluation</h1>
                  <p className="sheet-desc">{sheetError}</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: 18 }}
                    onClick={() => loadOrStartLiveEvaluation({ forceNew: false })}
                  >
                    Try Again
                  </button>
                </div>
              </main>
            ) : (
              <main id="main-content" className="workspace-grid">
                <ChapterRail
                  sections={sections}
                  activeSectionId={activeSection?.id}
                  answers={answers}
                  currentStage={currentStage}
                  isReviewMode={isReviewMode}
                  guidanceNote={publicSettings?.guidanceNote}
                  totalAnswered={totalAnswered}
                  totalQuestions={questions.length}
                  onSelectSection={async (id) => {
                    await flushPendingSaves().catch(() => {});
                    setIsReviewMode(false);
                    setActiveSectionId(id);
                    setSheetError('');
                  }}
                  onOpenReview={async () => {
                    await flushPendingSaves().catch(() => {});
                    setIsReviewMode(true);
                    setSheetError('');
                  }}
                />

                {isReviewMode ? (
                  <section className="sheet-panel" aria-labelledby="review-heading">
                    <div className="sheet-header">
                      <div>
                        <h1 id="review-heading" className="sheet-title">
                          Review &amp; Create Your Personal Guide
                        </h1>
                        <p className="sheet-desc">
                          Once you finish, your written reflections and choices are combined into
                          your printable personality and career alignment guide.
                        </p>
                      </div>
                      <div className="sheet-stat">
                        {totalAnswered} / {questions.length} answered
                      </div>
                    </div>

                    {sheetError && (
                      <div className="alert-box alert-error" role="alert" style={{ marginTop: '20px' }}>
                        {sheetError}
                      </div>
                    )}

                    <div className="review-grid">
                      {sections
                        .filter((s) => s.questions.length > 0)
                        .map((sec) => {
                          const doneCount = sec.questions.filter((q) => isAnswered(answers[q.id])).length;
                          const done = doneCount === sec.questions.length;
                          return (
                            <div key={sec.id} className="review-card">
                              <div>
                                <div style={{ fontWeight: 600 }}>{sec.title}</div>
                                <div className="mono-num meta-muted" style={{ marginTop: 4 }}>
                                  {doneCount} of {sec.questions.length} answered
                                </div>
                              </div>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => {
                                  setIsReviewMode(false);
                                  setActiveSectionId(sec.id);
                                }}
                              >
                                {done ? 'Review' : 'Finish Section'}
                              </button>
                            </div>
                          );
                        })}
                    </div>

                    <footer className="sheet-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setIsReviewMode(false);
                          setActiveSectionId(sections[sections.length - 1]?.id);
                        }}
                      >
                        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                        Back to Questions
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={submitting || totalAnswered < questions.length}
                        onClick={handleSubmitEvaluation}
                      >
                        {submitting
                          ? 'Creating Your Personal Guide…'
                          : 'Finish & Open Printable Guide'}
                        <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </footer>
                  </section>
                ) : (
                  activeSection && (
                    <AssessmentSheet
                      section={activeSection}
                      sectionIndex={activeSectionIndex}
                      totalSections={sections.length}
                      answers={answers}
                      currentStage={currentStage}
                      canAdvanceFromStage2={canAdvanceFromStage2}
                      remainingStage2Count={remainingStage2Count}
                      advancing={advancing}
                      saveState={saveState}
                      error={sheetError}
                      onSaveAnswer={handleSaveAnswer}
                      onPrevSection={async () => {
                        await flushPendingSaves().catch(() => {});
                        if (activeSectionIndex > 0) {
                          setActiveSectionId(sections[activeSectionIndex - 1].id);
                        }
                      }}
                      onNextSection={async () => {
                        await flushPendingSaves().catch(() => {});
                        if (activeSectionIndex < sections.length - 1) {
                          const next = sections[activeSectionIndex + 1];
                          if (next.stage <= currentStage) {
                            setActiveSectionId(next.id);
                          }
                        }
                      }}
                      onAdvanceStage={handleAdvanceStage}
                      onOpenReview={async () => {
                        await flushPendingSaves().catch(() => {});
                        setIsReviewMode(true);
                      }}
                    />
                  )
                )}
              </main>
            )
          }
        />

        {/* Hidden Admin Studio route — unlinked from student navigation */}
        <Route
          path="/admin"
          element={
            <AdminPage
              user={user}
              onAuthenticated={(adminUser) => {
                setUser(adminUser);
                setAttempts([]);
                setAttemptId(null);
                setQuestions([]);
                setAnswers({});
                setIsPreview(false);
                writePreviewSession(null);
              }}
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
