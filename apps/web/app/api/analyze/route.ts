import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { sessionId?: string };

    if (!body.sessionId) {
      return NextResponse.json(
        { error: "sessionId manquant." },
        { status: 400 },
      );
    }

    const seed = body.sessionId.length;
    const wpm = 126 + (seed % 14);
    const eyeContact = 68 + (seed % 11);
    const fillers = 3 + (seed % 5);
    const pauses = 2 + (seed % 3);

    return NextResponse.json({
      sessionId: body.sessionId,
      score: 14.2,
      summary:
        "Passage globalement clair. Le rythme est correct, mais le regard et quelques tics de langage peuvent encore etre ameliores.",
      metrics: [
        { label: "Debit", value: `${wpm} WPM`, tone: "good" },
        { label: "Regard", value: `${eyeContact}%`, tone: "warn" },
        { label: "Fillers", value: `${fillers}`, tone: fillers >= 6 ? "bad" : "warn" },
        { label: "Pauses longues", value: `${pauses}`, tone: "good" },
      ],
      strengths: [
        "Le demarrage est plutot propre et compréhensible.",
        "La voix parait assez nette sur l'ensemble du passage.",
        "La structure generale est facile a suivre.",
      ],
      improvements: [
        "Regarder plus souvent vers la camera sur les phrases importantes.",
        "Laisser une courte pause plutot que remplir avec des fillers.",
        "Ralentir legerement en fin de phrase pour gagner en assurance.",
      ],
      premium: [
        "Plan d'entrainement sur 5 jours avant le Grand Oral.",
        "Points de langage a retravailler en priorite.",
        "Questions du jury les plus pertinentes pour ce passage.",
      ],
    });
  } catch {
    return NextResponse.json(
      { error: "Le serveur n'a pas pu generer l'analyse." },
      { status: 500 },
    );
  }
}
