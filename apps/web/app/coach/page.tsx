import Link from "next/link";

const liveSignals = [
  { label: "Debit", value: "132 WPM", tone: "good" },
  { label: "Silences", value: "2 longs", tone: "warn" },
  { label: "Regard camera", value: "74%", tone: "warn" },
  { label: "Fillers", value: "6 detectes", tone: "bad" },
];

const strengths = [
  "Voix nette et plutot rassurante",
  "Structure percue comme claire",
  "Bonne stabilite sur le debut de prise de parole",
];

const improvements = [
  "Recentrer le regard plus souvent vers la camera",
  "Ralentir legerement sur les phrases importantes",
  "Remplacer les fillers par de vraies micro-pauses",
];

export default function CoachPage() {
  return (
    <main className="coach-shell">
      <section className="coach-header">
        <div>
          <p className="eyebrow">Mode entrainement</p>
          <h1>Session Grand Oral</h1>
          <p className="coach-subtitle">
            Cette page simule notre future experience d&apos;entrainement live.
            Pour l&apos;instant, les metrics sont mockees pour poser l&apos;UX.
          </p>
        </div>
        <Link className="button button-secondary" href="/">
          Retour a l&apos;accueil
        </Link>
      </section>

      <section className="coach-layout">
        <div className="coach-stage">
          <div className="stage-camera">
            <div className="stage-video">
              <div className="stage-face" />
              <div className="stage-overlay">
                <span className="record-pill">REC</span>
                <span className="mono-text">00:42</span>
              </div>
            </div>
          </div>

          <div className="coach-actions">
            <button className="button button-primary" type="button">
              Demarrer l&apos;analyse
            </button>
            <button className="button button-secondary" type="button">
              Tester camera et micro
            </button>
          </div>
        </div>

        <aside className="coach-sidebar">
          <div className="panel">
            <div className="panel-header">
              <h2>Metrics live</h2>
              <span className="mono-text">simulation</span>
            </div>
            <div className="live-list">
              {liveSignals.map((signal) => (
                <div className={`live-item tone-${signal.tone}`} key={signal.label}>
                  <span>{signal.label}</span>
                  <strong>{signal.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>Score final</h2>
              <span className="blur-badge">Floute sans compte</span>
            </div>
            <div className="score-box">
              <span className="score-label">Note estimee</span>
              <strong className="score-value">14,8 / 20</strong>
            </div>
          </div>
        </aside>
      </section>

      <section className="feedback-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>Points forts</h2>
          </div>
          <ul className="feedback-list">
            {strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Axes d&apos;amelioration</h2>
            <span className="premium-badge">Premium</span>
          </div>
          <ul className="feedback-list">
            {improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
