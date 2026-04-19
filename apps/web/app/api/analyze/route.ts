import { readFile } from "node:fs/promises";
import { join, normalize } from "node:path";

import { NextResponse } from "next/server";

type AnalyzeRequestBody = {
  sessionId?: string;
  fileName?: string;
  mimeType?: string;
  context?: {
    track?: string;
    specialtyOne?: string;
    specialtyTwo?: string;
    questionOne?: string;
    questionTwo?: string;
    selectedQuestion?: string;
    answerAngle?: string;
  };
};

type DeepgramWord = {
  word?: string;
  start?: number;
  end?: number;
  punctuated_word?: string;
};

type DeepgramAlternative = {
  transcript?: string;
  words?: DeepgramWord[];
};

type DeepgramResponse = {
  metadata?: {
    duration?: number;
  };
  results?: {
    channels?: Array<{
      alternatives?: DeepgramAlternative[];
    }>;
  };
};

type TranscriptToken = {
  text: string;
  isFiller: boolean;
};

const FILLER_WORDS = new Set([
  "uh",
  "um",
  "mhmm",
  "mm-mm",
  "uh-uh",
  "uh-huh",
  "nuh-uh",
  "euh",
  "bah",
  "ben",
  "hein",
  "genre",
]);

const FILLER_PHRASES = [
  ["du", "coup"],
  ["en", "fait"],
];

const DEEPGRAM_FILLER_KEYWORDS = [
  "euh:2.5",
  "bah:1.5",
  "ben:1.5",
  "hein:1.5",
  "genre:1.5",
];

const FILLER_REGEXES = [
  /^e+h+$/u,
  /^e*u+h+$/u,
  /^h+e*u+h*$/u,
];

function isDeepgramSuccessResponse(value: unknown): value is DeepgramResponse {
  return typeof value === "object" && value !== null && "results" in value;
}

function normalizeWord(word: string) {
  return word
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/^[^a-z0-9-]+|[^a-z0-9-]+$/gu, "");
}

function getFillerFlags(words: DeepgramWord[]) {
  const normalizedWords = words.map((word) =>
    normalizeWord(word.word || word.punctuated_word || ""),
  );
  const flags = normalizedWords.map((word) => FILLER_WORDS.has(word));

  for (const phrase of FILLER_PHRASES) {
    for (let index = 0; index <= normalizedWords.length - phrase.length; index += 1) {
      const matches = phrase.every(
        (phraseWord, phraseIndex) => normalizedWords[index + phraseIndex] === phraseWord,
      );

      if (matches) {
        for (let phraseIndex = 0; phraseIndex < phrase.length; phraseIndex += 1) {
          flags[index + phraseIndex] = true;
        }
      }
    }
  }

  return flags;
}

function isSingleWordFiller(word: string) {
  const normalized = normalizeWord(word);

  return (
    FILLER_WORDS.has(normalized) ||
    FILLER_REGEXES.some((pattern) => pattern.test(normalized))
  );
}

function buildTranscriptTokens(transcript: string): TranscriptToken[] {
  const rawTokens = transcript.match(/\S+\s*/g) ?? [];
  const normalizedTokens = rawTokens.map((token) => normalizeWord(token));
  const tokens: TranscriptToken[] = rawTokens.map((token) => ({
    text: token,
    isFiller: isSingleWordFiller(token),
  }));

  for (const phrase of FILLER_PHRASES) {
    for (let index = 0; index <= normalizedTokens.length - phrase.length; index += 1) {
      const matches = phrase.every(
        (phraseWord, phraseIndex) =>
          normalizedTokens[index + phraseIndex] === phraseWord,
      );

      if (matches) {
        for (let phraseIndex = 0; phraseIndex < phrase.length; phraseIndex += 1) {
          tokens[index + phraseIndex].isFiller = true;
        }
      }
    }
  }

  return tokens;
}

function getTone(value: number, thresholds: { goodMax?: number; warnMax?: number; goodMin?: number; warnMin?: number }) {
  if (thresholds.goodMax !== undefined) {
    if (value <= thresholds.goodMax) {
      return "good";
    }
    if (thresholds.warnMax !== undefined && value <= thresholds.warnMax) {
      return "warn";
    }
    return "bad";
  }

  if (thresholds.goodMin !== undefined) {
    if (value >= thresholds.goodMin) {
      return "good";
    }
    if (thresholds.warnMin !== undefined && value >= thresholds.warnMin) {
      return "warn";
    }
    return "bad";
  }

  return "warn";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeRequestBody;
    const apiKey = process.env.DEEPGRAM_API_KEY;

    if (!body.sessionId || !body.fileName) {
      return NextResponse.json(
        { error: "sessionId ou fileName manquant." },
        { status: 400 },
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "DEEPGRAM_API_KEY manquante dans .env.local." },
        { status: 500 },
      );
    }

    const uploadsDir = join(process.cwd(), "uploads", "coach-sessions");
    const safeFileName = normalize(body.fileName).replace(/^(\.\.(\/|\\|$))+/, "");
    const filePath = join(uploadsDir, safeFileName);
    const mediaBuffer = await readFile(filePath);
    const deepgramUrl = new URL("https://api.deepgram.com/v1/listen");

    deepgramUrl.searchParams.set("model", "nova-2");
    deepgramUrl.searchParams.set("language", "fr");
    deepgramUrl.searchParams.set("smart_format", "true");
    deepgramUrl.searchParams.set("punctuate", "true");
    deepgramUrl.searchParams.set("paragraphs", "true");
    deepgramUrl.searchParams.set("utterances", "true");
    deepgramUrl.searchParams.set("filler_words", "true");
    for (const keyword of DEEPGRAM_FILLER_KEYWORDS) {
      deepgramUrl.searchParams.append("keywords", keyword);
    }

    const deepgramResponse = await fetch(deepgramUrl, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": body.mimeType || "video/webm",
      },
      body: mediaBuffer,
    });

    const deepgramJson = (await deepgramResponse.json()) as DeepgramResponse | { err_msg?: string };

    if (!deepgramResponse.ok) {
      return NextResponse.json(
        {
          error:
            "err_msg" in deepgramJson && deepgramJson.err_msg
              ? deepgramJson.err_msg
              : "Deepgram a refuse la transcription.",
        },
        { status: 502 },
      );
    }

    if (!isDeepgramSuccessResponse(deepgramJson)) {
      return NextResponse.json(
        { error: "Reponse Deepgram inattendue." },
        { status: 502 },
      );
    }

    const alternative = deepgramJson.results?.channels?.[0]?.alternatives?.[0];

    const transcript = alternative?.transcript?.trim() || "";
    const words = alternative?.words ?? [];
    const fillerFlags = getFillerFlags(words);
    const transcriptTokens = buildTranscriptTokens(transcript);
    const duration = deepgramJson.metadata?.duration ?? 0;
    const wordCount = words.length;
    const wpm = duration > 0 ? Math.round((wordCount / duration) * 60) : 0;
    const fillerCount = Math.max(
      fillerFlags.filter(Boolean).length,
      transcriptTokens.filter((token) => token.isFiller).length,
    );

    let longPauseCount = 0;

    for (let index = 1; index < words.length; index += 1) {
      const previous = words[index - 1];
      const current = words[index];

      if (
        previous.end !== undefined &&
        current.start !== undefined &&
        current.start - previous.end >= 1
      ) {
        longPauseCount += 1;
      }
    }

    const summaryParts = [
      transcript
        ? "La transcription a bien ete recuperee."
        : "La transcription est vide ou trop courte.",
      fillerCount > 0
        ? `${fillerCount} filler${fillerCount > 1 ? "s" : ""} detecte${fillerCount > 1 ? "s" : ""}.`
        : "Aucun filler detecte sur ce passage.",
      wpm > 0 ? `Debit estime a ${wpm} mots par minute.` : "Debit non calcule.",
    ];

    const contextSummaryParts = [
      body.context?.track,
      body.context?.specialtyOne,
      body.context?.specialtyTwo,
    ].filter(Boolean);

    const contextSummary = body.context?.selectedQuestion
      ? `${contextSummaryParts.join(" | ")}${contextSummaryParts.length ? " | " : ""}Question traitee: ${body.context.selectedQuestion}`
      : contextSummaryParts.join(" | ");

    return NextResponse.json({
      sessionId: body.sessionId,
      contextSummary,
      transcript,
      transcriptWords:
        transcriptTokens.length > 0
          ? transcriptTokens
          : words.map((word, index) => {
              const rawWord = word.word || "";
              const displayText = word.punctuated_word || rawWord;

              return {
                text: `${displayText} `,
                isFiller: fillerFlags[index] ?? false,
              };
            }),
      score:
        20 -
        Math.min(6, fillerCount * 0.6) -
        Math.min(3, Math.max(0, Math.abs(wpm - 130) / 18)),
      summary: summaryParts.join(" "),
      metrics: [
        {
          label: "Debit",
          value: wpm > 0 ? `${wpm} WPM` : "N/A",
          tone: getTone(wpm, { goodMin: 115, warnMin: 95 }),
        },
        {
          label: "Fillers",
          value: `${fillerCount}`,
          tone: getTone(fillerCount, { goodMax: 2, warnMax: 5 }),
        },
        {
          label: "Pauses longues",
          value: `${longPauseCount}`,
          tone: getTone(longPauseCount, { goodMax: 2, warnMax: 4 }),
        },
        {
          label: "Mots transcrits",
          value: `${wordCount}`,
          tone: wordCount > 0 ? "good" : "warn",
        },
      ],
      strengths: [
        wpm >= 115 && wpm <= 150
          ? "Le debit est dans une zone plutot confortable."
          : "Le passage est bien recupere et pourra etre retravaille.",
        fillerCount <= 2
          ? "Peu de fillers detectes sur l'ensemble du passage."
          : "La base audio est exploitable pour progresser.",
        transcript
          ? "Le script est maintenant disponible pour l'analyse du contenu."
          : "La capture a bien ete envoyee jusqu'a l'etape de transcription.",
      ],
      improvements: [
        fillerCount > 0
          ? "Remplacer les fillers par de courtes pauses."
          : "Conserver cette gestion propre des fillers.",
        wpm > 150
          ? "Ralentir legerement pour laisser respirer les idees."
          : "Stabiliser encore le rythme sur les phrases importantes.",
        longPauseCount > 2
          ? "Eviter les longues coupures entre deux idees."
          : "Travailler ensuite le regard camera avec la couche video.",
      ],
      premium: [
        "Plan d'entrainement sur 5 jours avant le Grand Oral.",
        "Analyse detaillee du contenu par rapport au sujet donne.",
        "Questions personnalisees de jury a partir du transcript.",
      ],
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Le serveur n'a pas pu generer l'analyse.",
      },
      { status: 500 },
    );
  }
}
