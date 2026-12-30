import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function AboutPage({ settings, user }) {
  const aboutTitle =
    settings?.aboutTitle || 'Every talent deserves a fair, unhurried compass.';
  const aboutBody =
    settings?.aboutBody ||
    'Whether a student dreams of playing cricket or football, healing patients, teaching, cooking, building with their hands, conducting research, or keeping communities running—CareerCompass avoids narrow labels and listens to what genuinely energizes them.';

  return (
    <main id="main-content" className="page-container narrow-measure">
      <article className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h1 className="sheet-title">{aboutTitle}</h1>
            <p className="sheet-desc">{aboutBody}</p>
          </div>
        </div>

        <div className="about-sections">
          <section className="about-block">
            <h2>Zero Career Bias</h2>
            <p>
              Most online career quizzes assume every student wants a desk or office job.
              CareerCompass evaluates six equal dimensions—Logic &amp; Discovery, Creativity &amp;
              Expression, People &amp; Community, Hands-On Craft &amp; Building, Sports &amp; Outdoors,
              and Organizing &amp; Enterprise—giving equal dignity to athletes, doctors, teachers,
              artists, skilled tradespeople, farmers, civic caretakers, and entrepreneurs.
            </p>
          </section>

          <section className="about-block">
            <h2>Three Adaptive Stages</h2>
            <p>
              Stage 1 begins with open fill-in-the-blank reflections and calibration prompts so
              students describe their interests in their own words. Stage 2 draws scenarios aligned
              with those signals from our 100+ question pool, and Stage 3 generates tailored
              follow-up questions across 30+ total checkpoints.
            </p>
          </section>

          <section className="about-block">
            <h2>Encouraging, Printable Guidance</h2>
            <p>
              Once submitted, responses and category scores are synthesized into an encouraging
              personality and career alignment dossier—complete with visual radar charts, realistic
              next steps, and a print-ready PDF layout tailored to the student’s strengths.
            </p>
          </section>
        </div>

        <div className="sheet-footer">
          <Link to={user ? '/evaluate' : '/auth'} className="btn btn-primary">
            {user ? 'Go to Evaluation' : 'Sign In & Start Evaluation'}
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </article>
    </main>
  );
}
