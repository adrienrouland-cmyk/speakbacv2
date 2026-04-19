import Link from "next/link";

const pageSections = [
  {
    id: "frise",
    label: "Calendrier",
  },
  {
    id: "choix-des-questions",
    label: "Choix du sujet",
  },
  {
    id: "format",
    label: "Deroule",
  },
  {
    id: "attendus",
    label: "Attendus du jury",
  },
  {
    id: "specialites",
    label: "Par specialite",
  },
  {
    id: "speakbac",
    label: "Pour SpeakBac",
  },
];

const expectations = [
  {
    title: "Ce que le jury evalue vraiment",
    points: [
      "Ta capacite a expliquer clairement une idee complexe.",
      "La solidite de tes connaissances sur la question choisie.",
      "La construction de ton raisonnement et de ton argumentation.",
      "Ta capacite a dialoguer avec le jury sans perdre le fil.",
      "La maitrise de ta prise de parole: rythme, voix, regard, posture.",
    ],
  },
  {
    title: "Ce que le jury n&apos;attend pas",
    points: [
      "Un texte recite mot a mot.",
      "Une demonstration parfaite de professeur ou de chercheur.",
      "Un sujet spectaculaire mais mal compris.",
      "Des effets de style si le contenu est vide.",
    ],
  },
];

const calendarSteps = [
  {
    date: "Lundi 15 juin 2026",
    title: "Philosophie",
    detail: "Epreuve ecrite de philosophie en debut de sequence finale.",
  },
  {
    date: "16 au 18 juin 2026",
    title: "Specialites ecrites",
    detail: "Les epreuves de specialite ont lieu avant le Grand Oral.",
  },
  {
    date: "22 juin au 1er juillet 2026",
    title: "Grand Oral",
    detail: "La date exacte depend de ton academie et de l&apos;organisation locale.",
  },
  {
    date: "A partir du 7 juillet 2026",
    title: "Resultats",
    detail: "Publication des resultats du bac general et technologique.",
  },
];

const questionRules = [
  {
    title: "Tu ne choisis pas un sujet totalement libre",
    body:
      "Tu construis deux questions pendant l'annee, avec l'aide de tes professeurs. Elles doivent etre adossees a tes enseignements de specialite: soit une question par specialite, soit une question transversale qui croise les deux.",
  },
  {
    title: "Le jury ne choisit pas un sujet surprise hors programme",
    body:
      "Le jour J, tu remets au jury l'intitule de tes deux questions sur une feuille signee par tes professeurs. Le jury choisit l'une de ces deux questions. Il ne t'impose donc pas un nouveau theme sorti de nulle part.",
  },
  {
    title: "Le jury connait l'intitule, pas ta reponse detaillee",
    body:
      "Les examinateurs savent sur quelles deux questions tu passes, mais ils ne connaissent pas a l'avance ton angle, ton plan, tes exemples ni la maniere dont tu vas defendre ta reponse. C'est la que ta clarte et ta pertinence font la difference.",
  },
  {
    title: "Plusieurs eleves peuvent avoir la meme question",
    body:
      "Ce n'est pas un probleme si d'autres candidats ont un sujet proche du tien. Ce qui est evalue, ce n'est pas l'originalite absolue de l'intitule, c'est la qualite de ta reponse, ta maitrise des notions et ta capacite a argumenter.",
  },
];

const oralFlow = [
  {
    step: "Avant l&apos;epreuve",
    text: "Tu prevois deux questions adossees a tes specialites. Le jury en choisit une.",
  },
  {
    step: "20 minutes de preparation",
    text: "Tu organises vite ton plan, ton idee directrice et les transitions essentielles.",
  },
  {
    step: "Prise de parole",
    text: "Tu presentes ta reponse, puis tu echanges avec le jury.",
  },
  {
    step: "Objectif reel",
    text: "Montrer que tu comprends ton sujet, que tu sais argumenter et que tu sais tenir un dialogue.",
  },
];

const subjectGuides = [
  {
    title: "Maths",
    body:
      "Choisis une question qui te permet d&apos;expliquer un vrai mecanisme: modele, probabilites, optimisation, algorithmique. Le risque classique est de rester trop abstrait. Ton but est de relier les maths a une situation concrete et de rendre visible ta logique.",
  },
  {
    title: "Physique-chimie",
    body:
      "Le jury attend que tu relies theorie, experience et interpretation. Une bonne question fonctionne bien quand tu peux expliquer un phenomene reel, une mesure, une loi physique ou un enjeu scientifique sans te noyer dans les formules.",
  },
  {
    title: "SVT",
    body:
      "Il faut montrer que tu sais articuler mecanismes biologiques, echelles d&apos;observation et enjeux concrets. Les meilleurs sujets sont souvent ceux ou tu peux faire un lien clair entre science, sante, environnement ou evolution.",
  },
  {
    title: "SES",
    body:
      "Le plus important est de construire un raisonnement rigoureux. Le jury attend des notions justes, des mecanismes economiques ou sociologiques bien relies entre eux, et des exemples pertinents. Evite le sujet trop vaste ou trop journalistique.",
  },
  {
    title: "HGGSP",
    body:
      "Le niveau attendu est fort sur la problematisation. Ta question doit faire apparaitre un debat, une tension, un enjeu. Il faut montrer que tu sais organiser des connaissances historiques, geopolitiques ou politiques dans une vraie demonstration.",
  },
  {
    title: "HLP",
    body:
      "Le jury attend une pensee construite, pas seulement un avis personnel. Tu dois montrer que tu sais t&apos;appuyer sur des notions, des textes, des references culturelles ou philosophiques pour faire avancer une reponse claire.",
  },
  {
    title: "LLCER",
    body:
      "Une bonne prestation montre la maitrise des references culturelles, des enjeux de civilisation et une expression precise. Le sujet doit rester tenable a l&apos;oral: mieux vaut un angle net qu&apos;un panorama trop large.",
  },
  {
    title: "NSI / SI",
    body:
      "Le jury attend que tu expliques un systeme, une architecture ou un probleme technique de facon intelligible. Le vrai enjeu est de rendre un sujet technique compréhensible sans perdre la rigueur.",
  },
  {
    title: "Voie technologique",
    body:
      "L&apos;attendu principal est la capacite a expliquer une etude, un projet ou un cas concret avec precision. Tu dois montrer que tu comprends ce que tu as fait, pourquoi tu l&apos;as fait, et ce que cela prouve.",
  },
];

const highValueAdvice = [
  "Ton sujet doit etre assez precis pour etre defendu en quelques minutes. Si ta question est trop large, ton oral devient flou.",
  "Le jury prefere une idee claire et bien tenue a une montagne d&apos;informations mal reliees.",
  "Travaille les 30 premieres secondes: elles installent ta credibilite.",
  "Prevois 2 ou 3 exemples memorisables plutot que 10 exemples faibles.",
  "En entretien, ne cherche pas la reponse parfaite: cherche la reponse construite.",
  "Si tu bloques, reformule la question et repars d&apos;une idee simple.",
];

const speakBacInputs = [
  "Ta voie et tes specialites pour cadrer le niveau attendu et le type de notions legitimes.",
  "Tes deux questions preparees pendant l'annee, pas seulement le sujet finalement passe.",
  "La question choisie par le jury le jour de la simulation ou de l'examen.",
  "Le plan de ta reponse et l'angle personnel que tu assumes vraiment.",
  "Le type de questions de relance que tu redoutes: precision de cours, objection, exemple, ouverture.",
];

const speakBacAnalysisRules = [
  "Verifier que ta reponse colle bien a la question choisie et ne part pas sur un expose trop large.",
  "Mesurer si tu expliques reellement des notions de specialite, au lieu de rester dans du commentaire general.",
  "Generer des questions de jury coherentes avec la question annoncee et la specialite mobilisee.",
  "Evaluer la pertinence de tes reponses de relance selon le niveau attendu au Grand Oral.",
];

export default function GrandOralPage() {
  return (
    <main className="guide-shell">
      <section className="guide-hero">
        <div className="guide-copy">
          <p className="eyebrow">Guide Grand Oral 2026</p>
          <h1>Le guide utile pour comprendre l&apos;epreuve et mieux la preparer.</h1>
          <p className="hero-text">
            Cette page rassemble l&apos;essentiel utile pour un lyceen: calendrier,
            logique de l&apos;epreuve, attentes du jury, erreurs frequentes et
            reperes par specialite.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/coach">
              S&apos;entrainer maintenant
            </Link>
            <Link className="button button-secondary" href="/">
              Retour a l&apos;accueil
            </Link>
          </div>
        </div>
        <div className="guide-highlight">
          <div className="guide-highlight-card">
            <p className="metric-label">A retenir</p>
            <strong>Le Grand Oral se joue autant sur la clarte que sur la connaissance.</strong>
            <p>
              Le bon objectif n&apos;est pas de reciter un cours. C&apos;est de montrer
              que tu comprends une question, que tu sais l&apos;argumenter et que tu
              sais tenir un echange.
            </p>
          </div>
        </div>
      </section>

      <nav aria-label="Sous-menu du guide Grand Oral" className="guide-subnav">
        {pageSections.map((section) => (
          <a className="guide-subnav-link" href={`#${section.id}`} key={section.id}>
            {section.label}
          </a>
        ))}
      </nav>

      <section className="guide-section" id="frise">
        <div className="section-heading">
          <p className="eyebrow">Calendrier 2026</p>
          <h2>Quand se situe le Grand Oral dans ta sequence bac.</h2>
        </div>
        <div className="timeline-arrow" aria-label="Frise du calendrier 2026">
          {calendarSteps.map((item, index) => (
            <article className="timeline-arrow-card" key={item.date}>
              <div className="timeline-arrow-head">
                <span className="timeline-arrow-dot" aria-hidden="true" />
                {index < calendarSteps.length - 1 ? (
                  <span className="timeline-arrow-line" aria-hidden="true" />
                ) : null}
              </div>
              <div className="timeline-card">
                <span className="metric-label">{item.date}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section" id="choix-des-questions">
        <div className="section-heading">
          <p className="eyebrow">Choix des questions</p>
          <h2>Le Grand Oral n&apos;est ni un sujet totalement libre, ni un sujet impose au dernier moment.</h2>
        </div>
        <div className="feature-grid">
          {questionRules.map((item) => (
            <article className="feature-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <div className="panel guide-logic-panel">
          <p className="guide-logic-title">En clair</p>
          <p className="analysis-summary">
            Tu arrives avec deux questions que tu as construites et travaillees en amont. Le jury
            voit ces deux intitules, en choisit une, puis evalue ta capacite a repondre vraiment a
            cette question pendant 10 minutes et a tenir ensuite 10 minutes d&apos;echange solide.
          </p>
        </div>
      </section>

      <section className="guide-section" id="format">
        <div className="section-heading">
          <p className="eyebrow">Format</p>
          <h2>Ce qu&apos;il faut avoir en tete le jour J.</h2>
        </div>
        <div className="steps">
          {oralFlow.map((item) => (
            <article className="step-card" key={item.step}>
              <span>{item.step}</span>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section" id="attendus">
        <div className="section-heading">
          <p className="eyebrow">Attendus</p>
          <h2>Comment pense le jury quand il t&apos;ecoute.</h2>
        </div>
        <div className="feature-grid">
          {expectations.map((block) => (
            <article className="feature-card" key={block.title}>
              <h3>{block.title}</h3>
              <ul className="feedback-list guide-list">
                {block.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section" id="specialites">
        <div className="section-heading">
          <p className="eyebrow">Par specialite</p>
          <h2>Le bon angle de preparation selon ta matiere.</h2>
        </div>
        <div className="subject-grid">
          {subjectGuides.map((item) => (
            <article className="subject-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="guide-section" id="speakbac">
        <div className="section-heading">
          <p className="eyebrow">Pour SpeakBac</p>
          <h2>Ce que l&apos;appli devra te demander pour analyser le fond intelligemment.</h2>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Les infos a demander avant l&apos;analyse</h3>
            <ul className="feedback-list guide-list">
              {speakBacInputs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article className="feature-card">
            <h3>Ce que l&apos;analyse devra vraiment verifier</h3>
            <ul className="feedback-list guide-list">
              {speakBacAnalysisRules.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="guide-section">
        <div className="section-heading">
          <p className="eyebrow">Valeur ajoutee</p>
          <h2>Les leviers qui font vraiment monter une prestation.</h2>
        </div>
        <div className="panel">
          <ul className="feedback-list guide-list">
            {highValueAdvice.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
