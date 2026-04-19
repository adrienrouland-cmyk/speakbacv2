"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionResultLike = {
  0: {
    transcript: string;
  };
  isFinal: boolean;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: SpeechRecognitionResultLike[];
};

type CaptureStatus =
  | "idle"
  | "requesting-permission"
  | "ready"
  | "recording"
  | "recorded"
  | "error";

type SignalTone = "good" | "warn" | "bad";

type LiveSignal = {
  label: string;
  value: string;
  tone: SignalTone;
};

type UploadStatus = "idle" | "uploading" | "uploaded" | "error";

type UploadResult = {
  sessionId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  storedAt: string;
};

type ProcessingStage =
  | "idle"
  | "uploading"
  | "transcribing"
  | "building-feedback"
  | "done"
  | "error";

type AnalysisResult = {
  sessionId: string;
  score: number;
  summary: string;
  contextSummary?: string;
  transcript?: string;
  transcriptWords?: Array<{
    text: string;
    isFiller: boolean;
  }>;
  metrics: LiveSignal[];
  strengths: string[];
  improvements: string[];
  premium: string[];
};

type CoachContext = {
  track: string;
  specialtyOne: string;
  specialtyTwo: string;
  questionOne: string;
  questionTwo: string;
  selectedQuestion: string;
  answerAngle: string;
};

const TRACK_OPTIONS = [
  "Voie generale",
  "Voie technologique",
];

const LIVE_FILLER_WORDS = new Set([
  "euh",
  "bah",
  "ben",
  "hein",
  "genre",
  "uh",
  "um",
]);

const LIVE_FILLER_PHRASES = ["du coup", "en fait"];

const LIVE_FILLER_REGEXES = [
  /^e+h+$/u,
  /^e*u+h+$/u,
  /^h+e*u+h*$/u,
];

function normalizeLiveWord(word: string) {
  return word
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/^[^a-z0-9-]+|[^a-z0-9-]+$/gu, "");
}

function isLiveSingleWordFiller(word: string) {
  const normalized = normalizeLiveWord(word);

  return (
    LIVE_FILLER_WORDS.has(normalized) ||
    LIVE_FILLER_REGEXES.some((pattern) => pattern.test(normalized))
  );
}

function countLiveFillers(transcript: string) {
  const normalizedTranscript = transcript
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

  const singleWordCount = normalizedTranscript
    .split(/\s+/)
    .map((word) => normalizeLiveWord(word))
    .filter((word) => isLiveSingleWordFiller(word)).length;

  const phraseCount = LIVE_FILLER_PHRASES.reduce((total, phrase) => {
    const matches = normalizedTranscript.match(new RegExp(`\\b${phrase}\\b`, "g"));
    return total + (matches?.length ?? 0);
  }, 0);

  return singleWordCount + phraseCount;
}

function getSupportedMediaRecorderType() {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }

  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];

  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function subscribeToBrowserCapabilityChange(onStoreChange: () => void) {
  window.addEventListener("focus", onStoreChange);

  return () => {
    window.removeEventListener("focus", onStoreChange);
  };
}

function getSpeechSupportSnapshot() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function getSpeechSupportServerSnapshot() {
  return false;
}

export default function CoachPage() {
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const playbackRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [status, setStatus] = useState<CaptureStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState("");
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [uploadError, setUploadError] = useState("");
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [analysisError, setAnalysisError] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null,
  );
  const speechSupported = useSyncExternalStore(
    subscribeToBrowserCapabilityChange,
    getSpeechSupportSnapshot,
    getSpeechSupportServerSnapshot,
  );
  const [liveTranscript, setLiveTranscript] = useState("");
  const [liveFillerCount, setLiveFillerCount] = useState(0);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>("idle");
  const [processingMessage, setProcessingMessage] = useState("");
  const [processingProgress, setProcessingProgress] = useState(0);
  const [coachContext, setCoachContext] = useState<CoachContext>({
    track: "Voie generale",
    specialtyOne: "",
    specialtyTwo: "",
    questionOne: "",
    questionTwo: "",
    selectedQuestion: "",
    answerAngle: "",
  });

  useEffect(() => {
    return () => {
      stopTimer();
      stopTracks();
      recognitionRef.current?.stop();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!previewRef.current) {
      return;
    }

    previewRef.current.srcObject = streamRef.current;
  }, [status]);

  useEffect(() => {
    if (playbackRef.current && recordedUrl) {
      playbackRef.current.src = recordedUrl;
    }
  }, [recordedUrl]);

  function stopTimer() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function stopRecognition() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
  }

  function setProcessingState(
    stage: ProcessingStage,
    progress: number,
    message: string,
  ) {
    setProcessingStage(stage);
    setProcessingProgress(progress);
    setProcessingMessage(message);
  }

  function startRecognition() {
    const SpeechRecognitionApi =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionApi) {
      return;
    }

    stopRecognition();

    const recognition = new SpeechRecognitionApi();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "fr-FR";

    recognition.onresult = (event) => {
      let transcript = "";

      for (let index = 0; index < event.results.length; index += 1) {
        transcript += `${event.results[index][0].transcript} `;
      }

      const nextTranscript = transcript.trim();
      setLiveTranscript(nextTranscript);
      setLiveFillerCount(countLiveFillers(nextTranscript));
    };

    recognition.onerror = () => {
      stopRecognition();
    };

    recognition.onend = () => {
      if (recorderRef.current?.state === "recording") {
        try {
          recognition.start();
        } catch {
          // Browser restart edge case.
        }
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {}
  }

  async function setupMedia() {
    setErrorMessage("");
    setStatus("requesting-permission");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      stopTracks();
      streamRef.current = stream;

      if (previewRef.current) {
        previewRef.current.srcObject = stream;
      }

      setStatus("ready");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Impossible d'acceder a la camera ou au micro.";

      setErrorMessage(message);
      setStatus("error");
    }
  }

  function updateCoachContext<Key extends keyof CoachContext>(
    key: Key,
    value: CoachContext[Key],
  ) {
    setCoachContext((current) => ({
      ...current,
      [key]: value,
    }));
  }

  const isContextReady =
    coachContext.track.trim().length > 0 &&
    coachContext.specialtyOne.trim().length > 0 &&
    coachContext.specialtyTwo.trim().length > 0 &&
    coachContext.questionOne.trim().length > 0 &&
    coachContext.questionTwo.trim().length > 0 &&
    coachContext.selectedQuestion.trim().length > 0;

  function startRecording() {
    if (!isContextReady) {
      setErrorMessage(
        "Renseigne d'abord ta voie, tes specialites et tes deux questions pour contextualiser la session.",
      );
      return;
    }

    if (!streamRef.current) {
      void setupMedia();
      return;
    }

    const mimeType = getSupportedMediaRecorderType();
    const audioTracks = streamRef.current.getAudioTracks();

    if (audioTracks.length === 0) {
      setErrorMessage("Aucune piste audio n'est disponible.");
      setStatus("error");
      return;
    }

    try {
      chunksRef.current = [];
      const audioOnlyStream = new MediaStream(audioTracks);

      const recorder = mimeType
        ? new MediaRecorder(audioOnlyStream, { mimeType })
        : new MediaRecorder(audioOnlyStream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mimeType || "audio/webm",
        });

        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
        }

        const url = URL.createObjectURL(blob);
        objectUrlRef.current = url;

        setRecordedBlob(blob);
        setRecordedUrl(url);
        setStatus("recorded");
        stopTimer();
        void runPostRecordingPipeline(blob);
      };

      recorder.start(250);
      setRecordedBlob(null);
      setRecordedUrl("");
      setUploadStatus("idle");
      setUploadError("");
      setUploadResult(null);
      setAnalysisError("");
      setAnalysisResult(null);
      setLiveTranscript("");
      setLiveFillerCount(0);
      setProcessingState("idle", 0, "");
      setElapsedSeconds(0);
      setStatus("recording");

      if (speechSupported) {
        startRecognition();
      }

      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((current) => current + 1);
      }, 1000);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "L'enregistrement n'a pas pu demarrer.";

      setErrorMessage(message);
      setStatus("error");
    }
  }

  function stopRecording() {
    stopRecognition();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  function resetSession() {
    stopRecording();
    stopTimer();
    setElapsedSeconds(0);
    setRecordedBlob(null);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setRecordedUrl("");
    setErrorMessage("");
    setUploadStatus("idle");
    setUploadError("");
    setUploadResult(null);
    setAnalysisError("");
    setAnalysisResult(null);
    setLiveTranscript("");
    setLiveFillerCount(0);
    setStatus(streamRef.current ? "ready" : "idle");
  }

  function uploadBlobWithProgress(blob: Blob) {
    return new Promise<UploadResult>((resolve, reject) => {
      const extension = blob.type.includes("mp4") ? "m4a" : "webm";
      const file = new File([blob], `coach-session.${extension}`, {
        type: blob.type || "audio/webm",
      });

      const formData = new FormData();
      formData.append("media", file);

      const request = new XMLHttpRequest();
      request.open("POST", "/api/uploads");
      request.responseType = "json";

      request.upload.onprogress = (event) => {
        if (!event.lengthComputable) {
          return;
        }

        const uploadPercent = Math.round((event.loaded / event.total) * 100);
        const mappedProgress = Math.round(uploadPercent * 0.6);
        setProcessingState(
          "uploading",
          mappedProgress,
          `Envoi de l'audio... ${uploadPercent}%`,
        );
      };

      request.onload = () => {
        const response = request.response as UploadResult | { error?: string } | null;

        if (request.status >= 200 && request.status < 300 && response) {
          resolve(response as UploadResult);
          return;
        }

        reject(
          new Error(
            response && "error" in response && response.error
              ? response.error
              : "L'upload a echoue.",
          ),
        );
      };

      request.onerror = () => {
        reject(new Error("Le navigateur n'a pas pu envoyer l'audio."));
      };

      request.send(formData);
    });
  }

  async function runPostRecordingPipeline(blob: Blob) {
    try {
      setUploadError("");
      setAnalysisError("");
      setUploadStatus("uploading");
      setProcessingState("uploading", 5, "Preparation de l'envoi...");

      const upload = await uploadBlobWithProgress(blob);
      setUploadResult(upload);
      setUploadStatus("uploaded");

      setProcessingState("transcribing", 72, "Transcription audio en cours...");

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: upload.sessionId,
          fileName: upload.fileName,
          mimeType: upload.mimeType,
          context: coachContext,
        }),
      });

      setProcessingState(
        "building-feedback",
        88,
        "Preparation du retour SpeakBac...",
      );

      const result = (await response.json()) as AnalysisResult | { error: string };

      if (!response.ok || "error" in result) {
        throw new Error(
          "error" in result ? result.error : "L'analyse a echoue.",
        );
      }

      setAnalysisResult(result);
      setProcessingState("done", 100, "Analyse terminee.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Le traitement a echoue.";

      setUploadStatus("error");
      setAnalysisError(message);
      setProcessingState("error", 0, message);
    }
  }

  const liveSignals: LiveSignal[] = [
    {
      label: "Camera",
      value:
        status === "recording"
          ? "Capture active"
          : status === "recorded"
            ? "Clip disponible"
            : streamRef.current
              ? "Autorisee"
              : "En attente",
      tone: status === "error" ? "bad" : streamRef.current ? "good" : "warn",
    },
    {
      label: "Micro",
      value: streamRef.current ? "Actif" : "Non teste",
      tone: streamRef.current ? "good" : "warn",
    },
    {
      label: "Timer",
      value: `${elapsedSeconds}s`,
      tone: status === "recording" ? "good" : "warn",
    },
    {
      label: "Fillers live",
      value: speechSupported ? `${liveFillerCount}` : "Non supporte",
      tone:
        liveFillerCount <= 2
          ? "good"
          : liveFillerCount <= 5
            ? "warn"
            : "bad",
    },
    {
      label: "Sortie",
      value: recordedBlob ? `${Math.round(recordedBlob.size / 1024)} KB audio` : "Aucune",
      tone: recordedBlob ? "good" : "warn",
    },
    {
      label: "Upload",
      value:
        uploadStatus === "uploaded"
          ? "Stocke"
          : uploadStatus === "uploading"
            ? "En cours"
            : uploadStatus === "error"
              ? "Erreur"
              : "Pas encore envoye",
      tone:
        uploadStatus === "uploaded"
          ? "good"
          : uploadStatus === "error"
            ? "bad"
            : "warn",
    },
  ];

  const displayedSignals = analysisResult?.metrics ?? liveSignals;

  const statusLabel =
    status === "idle"
      ? "Pret a tester"
      : status === "requesting-permission"
        ? "Demande d'autorisation"
        : status === "ready"
          ? "Camera et micro prets"
          : status === "recording"
            ? "Enregistrement en cours"
            : status === "recorded"
              ? "Session enregistree"
              : "Erreur";

  return (
    <main className="coach-shell">
      <section className="coach-header">
        <div>
          <p className="eyebrow">Mode entrainement</p>
          <h1>Session Grand Oral</h1>
          <p className="coach-subtitle">
            Active la camera et le micro, enregistre un passage, puis l&apos;audio
            est envoye automatiquement pour lancer la transcription.
          </p>
        </div>
        <Link className="button button-secondary" href="/">
          Retour a l&apos;accueil
        </Link>
      </section>

      <section className="panel coach-brief-panel">
        <div className="panel-header">
          <h2>Contexte de passage</h2>
          <span className="mono-text">{isContextReady ? "pret" : "a completer"}</span>
        </div>
        <p className="analysis-summary">
          Ce formulaire sert a contextualiser la simulation. Plus tard, SpeakBac s&apos;en servira
          pour verifier la pertinence du fond, generer des questions de jury coherentes et juger si
          ta reponse colle vraiment a la question annoncee.
        </p>
        <div className="coach-form-grid">
          <label className="coach-field">
            <span className="coach-field-label">Voie</span>
            <select
              value={coachContext.track}
              onChange={(event) => updateCoachContext("track", event.target.value)}
            >
              {TRACK_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="coach-field">
            <span className="coach-field-label">
              {coachContext.track === "Voie technologique"
                ? "Specialite ou serie d'appui 1"
                : "Specialite 1"}
            </span>
            <input
              type="text"
              placeholder="Ex: HGGSP"
              value={coachContext.specialtyOne}
              onChange={(event) => updateCoachContext("specialtyOne", event.target.value)}
            />
          </label>

          <label className="coach-field">
            <span className="coach-field-label">
              {coachContext.track === "Voie technologique"
                ? "Specialite ou serie d'appui 2"
                : "Specialite 2"}
            </span>
            <input
              type="text"
              placeholder="Ex: SES"
              value={coachContext.specialtyTwo}
              onChange={(event) => updateCoachContext("specialtyTwo", event.target.value)}
            />
          </label>

          <label className="coach-field coach-field-wide">
            <span className="coach-field-label">Question 1 preparee</span>
            <textarea
              rows={3}
              placeholder="Ex: En quoi les reseaux sociaux transforment-ils la participation politique ?"
              value={coachContext.questionOne}
              onChange={(event) => updateCoachContext("questionOne", event.target.value)}
            />
          </label>

          <label className="coach-field coach-field-wide">
            <span className="coach-field-label">Question 2 preparee</span>
            <textarea
              rows={3}
              placeholder="Ex: Comment les mathematiques aident-elles a mieux comprendre le hasard ?"
              value={coachContext.questionTwo}
              onChange={(event) => updateCoachContext("questionTwo", event.target.value)}
            />
          </label>

          <label className="coach-field coach-field-wide">
            <span className="coach-field-label">Question choisie pour cette simulation</span>
            <textarea
              rows={2}
              placeholder="Recopie ici la question que tu vas traiter maintenant."
              value={coachContext.selectedQuestion}
              onChange={(event) => updateCoachContext("selectedQuestion", event.target.value)}
            />
          </label>

          <label className="coach-field coach-field-wide">
            <span className="coach-field-label">Angle de reponse ou plan rapide</span>
            <textarea
              rows={3}
              placeholder="Optionnel: ton angle, ton plan en 2 ou 3 parties, ou la these que tu veux defendre."
              value={coachContext.answerAngle}
              onChange={(event) => updateCoachContext("answerAngle", event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="coach-layout">
        <div className="coach-stage">
          <div className="stage-camera">
            <div className="stage-video stage-video-live">
              {streamRef.current ? (
                <video
                  ref={previewRef}
                  autoPlay
                  muted
                  playsInline
                  className="video-feed"
                />
              ) : (
                <div className="stage-placeholder">
                  <Image
                    src="/mascots/hibou.png"
                    alt="Mascotte hibou SpeakBac"
                    width={190}
                    height={190}
                    className="stage-owl"
                    priority
                  />
                  <div className="mascot-bubble mascot-bubble-stage">
                    <span className="mascot-face" aria-hidden="true">
                      :)
                    </span>
                    <p>Autorise la camera et le micro pour lancer un premier essai.</p>
                  </div>
                </div>
              )}

              {processingStage !== "idle" &&
              processingStage !== "done" &&
              processingStage !== "error" ? (
                <div className="analysis-overlay">
                  <div className="analysis-spinner" aria-hidden="true" />
                  <Image
                    src="/mascots/hibou.png"
                    alt="Mascotte hibou SpeakBac"
                    width={120}
                    height={120}
                    className="analysis-owl"
                  />
                  <div className="mascot-bubble analysis-bubble">
                    <span className="mascot-face" aria-hidden="true">
                      :)
                    </span>
                    <p>{processingMessage || "Ton Grand Oral est en train d'etre analyse."}</p>
                  </div>
                  <div className="analysis-progress-card">
                    <span className="mono-text">{processingProgress}%</span>
                    <div className="analysis-progress-track">
                      <div
                        className="analysis-progress-fill"
                        style={{ width: `${processingProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="stage-overlay">
                <span className={`record-pill ${status === "recording" ? "is-live" : ""}`}>
                  {status === "recording" ? "REC" : "PRET"}
                </span>
                <span className="mono-text">
                  {String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:
                  {String(elapsedSeconds % 60).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>

          <div className="coach-actions">
            <button className="button button-secondary" type="button" onClick={() => void setupMedia()}>
              Activer camera et micro
            </button>

            {status !== "recording" ? (
              <button
                className="button button-primary"
                type="button"
                onClick={startRecording}
                disabled={!isContextReady}
              >
                Demarrer l&apos;enregistrement
              </button>
            ) : (
              <button className="button button-primary" type="button" onClick={stopRecording}>
                Arreter l&apos;enregistrement
              </button>
            )}

            <button className="button button-secondary" type="button" onClick={resetSession}>
              Reinitialiser
            </button>

          </div>

          {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
          {uploadError ? <p className="inline-error">{uploadError}</p> : null}
          {analysisError ? <p className="inline-error">{analysisError}</p> : null}

          {recordedUrl ? (
            <div className="panel">
              <div className="panel-header">
                <h2>Lecture locale</h2>
                <span className="mono-text">audio</span>
              </div>
              <audio ref={playbackRef} controls className="playback-audio" />
            </div>
          ) : null}

          {uploadResult ? (
            <div className="panel">
            <div className="panel-header">
              <h2>Upload serveur</h2>
              <span className="mono-text">ok</span>
            </div>
              <div className="upload-summary">
                <p>
                  <strong>Session:</strong> {uploadResult.sessionId}
                </p>
                <p>
                  <strong>Fichier:</strong> {uploadResult.fileName}
                </p>
                <p>
                  <strong>Taille:</strong> {Math.round(uploadResult.fileSize / 1024)} KB
                </p>
                <p>
                  <strong>Chemin:</strong> {uploadResult.storedAt}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <aside className="coach-sidebar">
          <div className="panel">
            <div className="panel-header">
              <h2>Etat de capture</h2>
              <span className="mono-text">{statusLabel}</span>
            </div>
            <div className="live-list">
              {displayedSignals.map((signal) => (
                <div className={`live-item tone-${signal.tone}`} key={signal.label}>
                  <span>{signal.label}</span>
                  <strong>{signal.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>Resume</h2>
            </div>
            <p className="analysis-summary">
              {analysisResult?.summary ??
                "Une fois l'analyse lancee, cette zone affichera un retour synthetique sur ton passage."}
            </p>
            {analysisResult?.contextSummary ? (
              <p className="live-transcript-preview">
                <strong>Contexte:</strong> {analysisResult.contextSummary}
              </p>
            ) : null}
            {processingMessage ? (
              <p className="live-transcript-preview">
                <strong>Etat:</strong> {processingMessage}
              </p>
            ) : null}
            {speechSupported && liveTranscript ? (
              <p className="live-transcript-preview">
                <strong>Transcript live:</strong> {liveTranscript}
              </p>
            ) : null}
            {!speechSupported ? (
              <p className="live-transcript-preview">
                <strong>Live navigateur:</strong> indisponible sur ce navigateur.
              </p>
            ) : null}
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>Ce qui arrive ensuite</h2>
            </div>
            <ul className="feedback-list">
              <li>Remplacer ce mock par une vraie transcription STT</li>
              <li>Extraire des metrics audio et video reelles</li>
              <li>Stocker le resultat d&apos;analyse en base</li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="feedback-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>Points qui rassurent</h2>
          </div>
          <ul className="feedback-list">
            {(analysisResult?.strengths ?? [
              "Voix plutot claire",
              "Structure globale lisible",
              "Bonne tenue au debut de la prise de parole",
            ]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>Axes d&apos;amelioration premium</h2>
            <span className="premium-badge">Premium</span>
          </div>
          <ul className="feedback-list">
            {(analysisResult?.premium ??
              analysisResult?.improvements ?? [
                "Recentrer le regard plus souvent",
                "Ralentir sur les phrases importantes",
                "Remplacer les fillers par de courtes pauses",
              ]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {analysisResult ? (
        <section className="analysis-strip">
          <div className="analysis-score-card">
            <span className="score-label">Score mocke</span>
            <strong>{analysisResult.score.toFixed(1)} / 20</strong>
          </div>
          <div className="analysis-score-card">
            <span className="score-label">Session</span>
            <strong>{analysisResult.sessionId.slice(0, 8)}</strong>
          </div>
        </section>
      ) : null}

      {analysisResult?.transcript ? (
        <section className="panel transcript-panel">
          <div className="panel-header">
            <h2>Transcript Deepgram</h2>
            <span className="mono-text">stt</span>
          </div>
          <div className="transcript-box">
            {analysisResult.transcriptWords?.length
              ? analysisResult.transcriptWords.map((token, index) => (
                  <span
                    key={`${token.text}-${index}`}
                    className={token.isFiller ? "transcript-token transcript-filler" : "transcript-token"}
                  >
                    {token.text}{" "}
                  </span>
                ))
              : (
                <p className="analysis-summary">{analysisResult.transcript}</p>
              )}
          </div>
        </section>
      ) : null}
    </main>
  );
}
