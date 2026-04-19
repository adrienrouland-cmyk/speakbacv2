import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="marketing-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Coach IA pour le Grand Oral</p>
          <h1>
            Prepare ton Grand Oral avec un coach IA clair et rassurant.
          </h1>
          <p className="hero-text">
            SpeakBac t&apos;aide a travailler ta prise de parole avec des retours
            simples sur ta voix, ton rythme et ta presence video.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/coach">
              Essayer une session
            </Link>
            <Link className="button button-secondary" href="/grand-oral">
              Comprendre l&apos;epreuve
            </Link>
          </div>
          <ul className="hero-points">
            <li>Des retours clairs en moins de 3 minutes</li>
            <li>Voix, rythme, regard et presence video</li>
            <li>Une experience pensee pour le Grand Oral</li>
          </ul>
        </div>

        <div className="hero-panel">
          <div className="hero-card mascot-card">
            <div className="mascot-stage">
              <div className="camera-device">
                <span className="camera-lens" />
              </div>
              <div className="mascot-shot">
                <div className="camera-rings" aria-hidden="true" />
                <Image
                  src="/mascots/hibou.png"
                  alt="Mascotte hibou SpeakBac en train de se preparer au Grand Oral"
                  width={240}
                  height={240}
                  className="hero-owl"
                  priority
                />
              </div>
              <div className="camera-status">
                <span className="status-dot" />
                Session d&apos;entrainement
              </div>
              <div className="mascot-bubble mascot-bubble-hero">
                <span className="mascot-face" aria-hidden="true">
                  :)
                </span>
                <p>On commence par un premier passage.</p>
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
                <span>Tics de langage</span>
                <strong>A surveiller</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-grid">
        <div className="section-heading">
          <p className="eyebrow">Grand Oral</p>
          <h2>Un guide clair pour comprendre l&apos;epreuve sans te disperser.</h2>
        </div>
        <div className="panel guide-preview">
          <p>
            Calendrier 2026, attentes du jury, structure de l&apos;oral, erreurs a
            eviter et angles utiles par specialite: tout est centralise dans
            une page pensee pour un lyceen.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/grand-oral">
              Ouvrir le guide
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band-card">
          <p className="metric-label">Rapide</p>
          <strong>Une premiere analyse utile sans parcours compliqué</strong>
        </div>
        <div className="band-card">
          <p className="metric-label">Compréhensible</p>
          <strong>Des feedbacks visuels simples, pas du jargon de coach</strong>
        </div>
        <div className="band-card">
          <p className="metric-label">Rassurant</p>
          <strong>Un ton bienveillant pour progresser sans se sentir nul</strong>
        </div>
      </section>

      <section className="section-grid" id="how-it-works">
        <div className="section-heading">
          <p className="eyebrow">Comment ca marche</p>
          <h2>Un parcours simple pour s&apos;entrainer sans friction.</h2>
        </div>
        <div className="steps">
          <article className="step-card">
            <span>01</span>
            <h3>Tu lances ta session</h3>
            <p>
              Camera et micro s&apos;ouvrent directement dans le navigateur, sans
              installation penible.
            </p>
          </article>
          <article className="step-card">
            <span>02</span>
            <h3>Tu t&apos;entraines pour de vrai</h3>
            <p>
              Tu parles comme au bac et SpeakBac repere les signaux qui
              comptent vraiment pour progresser.
            </p>
          </article>
          <article className="step-card">
            <span>03</span>
            <h3>Tu sais quoi corriger</h3>
            <p>
              Tu recuperes des retours concrets, faciles a comprendre et
              actionnables pour la prochaine prise.
            </p>
          </article>
        </div>
      </section>

      <section className="section-grid">
        <div className="section-heading">
          <p className="eyebrow">Ce qu&apos;on mesure</p>
          <h2>Des signaux simples et faciles a comprendre.</h2>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Voix et rythme</h3>
            <p>Debit, pauses, stabilite et tics de langage quand tu acceleres ou stresses.</p>
          </article>
          <article className="feature-card">
            <h3>Contenu</h3>
            <p>Repetitions, clarte du discours et impression generale de fluidite.</p>
          </article>
          <article className="feature-card">
            <h3>Presence video</h3>
            <p>Regard, presence dans le cadre et petits signaux visuels qui rassurent le jury.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
