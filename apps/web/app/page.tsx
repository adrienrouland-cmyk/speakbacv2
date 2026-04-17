import Link from "next/link";

export default function Home() {
  return (
    <main className="marketing-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Coach IA pour le Grand Oral</p>
          <h1>
            Entraine ta voix, ton rythme et ton regard avant le bac.
          </h1>
          <p className="hero-text">
            SpeakBac analyse tes prises de parole en audio et en video pour te
            montrer ce que tu fais bien, ce que tu dois corriger et comment
            progresser vite.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/coach">
              Lancer une session
            </Link>
            <a className="button button-secondary" href="#how-it-works">
              Voir le parcours
            </a>
          </div>
          <ul className="hero-points">
            <li>Retour en moins de 3 minutes</li>
            <li>Analyse voix + video</li>
            <li>Concu pour les lyceens de terminale</li>
          </ul>
        </div>

        <div className="hero-panel">
          <div className="hero-card camera-card">
            <div className="camera-frame">
              <div className="camera-avatar" />
              <div className="camera-status">
                <span className="status-dot" />
                Enregistrement pret
              </div>
            </div>
            <div className="signal-grid">
              <div className="signal signal-good">
                <span>Rythme</span>
                <strong>Stable</strong>
              </div>
              <div className="signal signal-warn">
                <span>Regard</span>
                <strong>A recentrer</strong>
              </div>
              <div className="signal signal-good">
                <span>Voix</span>
                <strong>Claire</strong>
              </div>
              <div className="signal signal-bad">
                <span>Fillers</span>
                <strong>7 detectes</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band-card">
          <p className="metric-label">Time to value</p>
          <strong>Diagnostic utile avant 3 minutes</strong>
        </div>
        <div className="band-card">
          <p className="metric-label">Signaux detectes</p>
          <strong>WPM, silences, fillers, regard, stabilite</strong>
        </div>
        <div className="band-card">
          <p className="metric-label">Monetisation</p>
          <strong>Axes d&apos;amelioration avances et entrainement illimite</strong>
        </div>
      </section>

      <section className="section-grid" id="how-it-works">
        <div className="section-heading">
          <p className="eyebrow">Comment ca marche</p>
          <h2>Un parcours ultra simple pour arriver vite a la valeur.</h2>
        </div>
        <div className="steps">
          <article className="step-card">
            <span>01</span>
            <h3>Tu te filmes</h3>
            <p>
              Tu lances ta camera et ton micro depuis le navigateur, sans setup
              complexe.
            </p>
          </article>
          <article className="step-card">
            <span>02</span>
            <h3>On analyse</h3>
            <p>
              SpeakBac detecte les signaux de voix, de rythme et les premiers
              indicateurs visuels utiles.
            </p>
          </article>
          <article className="step-card">
            <span>03</span>
            <h3>Tu progresses</h3>
            <p>
              Tu recuperes des points forts, des points faibles et des axes
              d&apos;amelioration actionnables.
            </p>
          </article>
        </div>
      </section>

      <section className="section-grid">
        <div className="section-heading">
          <p className="eyebrow">Ce qu&apos;on mesure</p>
          <h2>Des signaux simples, concrets et compréhensibles.</h2>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Voix et rythme</h3>
            <p>Debit, pauses, stabilite, energie vocale et gestion des fillers.</p>
          </article>
          <article className="feature-card">
            <h3>Contenu</h3>
            <p>Repetitions, richesse lexicale et clarte globale du discours.</p>
          </article>
          <article className="feature-card">
            <h3>Presence video</h3>
            <p>Regard vers la camera, presence dans le cadre et mouvements excessifs.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
