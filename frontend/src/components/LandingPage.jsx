import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Layers, Sparkles, Hammer, Trophy, Briefcase } from 'lucide-react';

export function LandingPage({ settings, onStartPreview }) {
  const heroTitle =
    settings?.heroTitle || 'Discover where your strengths naturally point.';
  const heroSubtitle =
    settings?.heroSubtitle ||
    'CareerCompass helps students explore every possible path—from sports, arts, and science to skilled trades, teaching, healthcare, and leadership—through a calm three-stage evaluation and a printable personality dossier.';

  return (
    <main id="main-content" className="page-container">
      <section className="landing-hero">
        <div className="landing-copy">
          <h1 className="landing-title">{heroTitle}</h1>
          <p className="landing-subtitle">{heroSubtitle}</p>
          <div className="landing-actions">
            <Link to="/auth" className="btn btn-primary">
              Begin Your Evaluation
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
            <button type="button" className="btn btn-secondary" onClick={onStartPreview}>
              Try Interactive Preview
            </button>
          </div>
        </div>

        <aside className="landing-dossier-card" aria-label="Evaluation structure overview">
          <div className="dossier-card-header">
            <Compass size={20} strokeWidth={2} aria-hidden="true" />
            <span>Three-Stage Evaluation Structure</span>
          </div>
          <ol className="stage-overview-list">
            <li>
              <strong>Stage 1 — Reflection &amp; Calibration (12 prompts)</strong>
              <span>Sentence-completion prompts plus baseline choices capture your genuine interests in your own words.</span>
            </li>
            <li>
              <strong>Stage 2 — Broad Life &amp; Career Pool (18 scenarios)</strong>
              <span>Drawn from a 100+ question bank spanning athletics, crafts, arts, academics, caring, and enterprise.</span>
            </li>
            <li>
              <strong>Stage 3 — Tailored Follow-Ups &amp; PDF Report (30+ total)</strong>
              <span>Adaptive deep-dive questions and AI guidance compiled into a printable personality dossier.</span>
            </li>
          </ol>
        </aside>
      </section>

      <section className="pillars-band" aria-label="Six evaluation dimensions">
        <div className="section-heading-row">
          <h2 className="section-title">Six Dimensions of Human Potential</h2>
          <Link to="/about" className="text-link">
            Read our methodology &rarr;
          </Link>
        </div>

        <div className="pillars-grid">
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Layers size={18} strokeWidth={1.8} />
            </div>
            <h3>Logic &amp; Discovery</h3>
            <p>Science, medicine, academics, puzzles, history, and figuring out how the world works.</p>
          </article>
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Sparkles size={18} strokeWidth={1.8} />
            </div>
            <h3>Creativity &amp; Expression</h3>
            <p>Visual art, music, cooking, filmmaking, writing, drama, and original human craft.</p>
          </article>
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Compass size={18} strokeWidth={1.8} />
            </div>
            <h3>People &amp; Community</h3>
            <p>Teaching, nursing, counseling, hospitality, public service, and lifting up teammates.</p>
          </article>
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Hammer size={18} strokeWidth={1.8} />
            </div>
            <h3>Hands-On Craft &amp; Building</h3>
            <p>Carpentry, mechanics, farming, baking, restoration, and keeping real spaces thriving.</p>
          </article>
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Trophy size={18} strokeWidth={1.8} />
            </div>
            <h3>Sports, Energy &amp; Outdoors</h3>
            <p>Cricket, football, athletics, coaching, forestry, rescue response, and active fieldwork.</p>
          </article>
          <article className="pillar-item">
            <div className="pillar-icon" aria-hidden="true">
              <Briefcase size={18} strokeWidth={1.8} />
            </div>
            <h3>Organizing &amp; Enterprise</h3>
            <p>Leading events, running local businesses, law, logistics, and turning ideas into action.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
