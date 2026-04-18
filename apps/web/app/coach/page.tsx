"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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

type AnalysisStatus = "idle" | "analyzing" | "ready" | "error";

type AnalysisResult = {
  sessionId: string;
  score: number;
  summary: string;
  transcript?: string;
  metrics: LiveSignal[];
  strengths: string[];
  improvements: string[];
  premium: string[];
};

function getSupportedMimeType() {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }

  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];

  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export default function CoachPage() {
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const playbackRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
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
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>("idle");
  const [analysisError, setAnalysisError] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null,
  );

  useEffect(() => {
    return () => {
      stopTimer();
      stopTracks();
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

  function startRecording() {
    if (!streamRef.current) {
      void setupMedia();
      return;
    }

    const mimeType = getSupportedMimeType();

    try {
      chunksRef.current = [];

      const recorder = mimeType
        ? new MediaRecorder(streamRef.current, { mimeType })
        : new MediaRecorder(streamRef.current);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mimeType || "video/webm",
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
      };

      recorder.start(250);
      setRecordedBlob(null);
      setRecordedUrl("");
      setUploadStatus("idle");
      setUploadError("");
      setUploadResult(null);
      setAnalysisStatus("idle");
      setAnalysisError("");
      setAnalysisResult(null);
      setElapsedSeconds(0);
      setStatus("recording");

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
    setAnalysisStatus("idle");
    setAnalysisError("");
    setAnalysisResult(null);
    setStatus(streamRef.current ? "ready" : "idle");
  }

  async function uploadRecording() {
    if (!recordedBlob) {
      return;
    }

    setUploadStatus("uploading");
    setUploadError("");

    try {
      const extension = recordedBlob.type.includes("webm") ? "webm" : "bin";
      const file = new File([recordedBlob], `coach-session.${extension}`, {
        type: recordedBlob.type || "video/webm",
      });

      const formData = new FormData();
      formData.append("media", file);

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as UploadResult | { error: string };

      if (!response.ok || "error" in result) {
        throw new Error(
          "error" in result ? result.error : "L'upload a echoue.",
        );
      }

      setUploadResult(result);
      setUploadStatus("uploaded");
    } catch (error) {
      setUploadStatus("error");
      setUploadError(
        error instanceof Error ? error.message : "L'upload a echoue.",
      );
    }
  }

  async function analyzeRecording() {
    if (!uploadResult?.sessionId) {
      return;
    }

    setAnalysisStatus("analyzing");
    setAnalysisError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: uploadResult.sessionId,
          fileName: uploadResult.fileName,
          mimeType: uploadResult.mimeType,
        }),
      });

      const result = (await response.json()) as AnalysisResult | { error: string };

      if (!response.ok || "error" in result) {
        throw new Error(
          "error" in result ? result.error : "L'analyse a echoue.",
        );
      }

      setAnalysisResult(result);
      setAnalysisStatus("ready");
    } catch (error) {
      setAnalysisStatus("error");
      setAnalysisError(
        error instanceof Error ? error.message : "L'analyse a echoue.",
      );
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
      label: "Sortie",
      value: recordedBlob ? `${Math.round(recordedBlob.size / 1024)} KB` : "Aucune",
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
            Enregistre un passage, regarde le rendu, puis envoie-le au serveur
            pour preparer l&apos;analyse.
          </p>
        </div>
        <Link className="button button-secondary" href="/">
          Retour a l&apos;accueil
        </Link>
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
              Tester camera et micro
            </button>

            {status !== "recording" ? (
              <button className="button button-primary" type="button" onClick={startRecording}>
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

            <button
              className="button button-secondary"
              type="button"
              onClick={() => void uploadRecording()}
              disabled={!recordedBlob || uploadStatus === "uploading"}
            >
              {uploadStatus === "uploading"
                ? "Upload en cours..."
                : "Envoyer au serveur local"}
            </button>

            <button
              className="button button-secondary"
              type="button"
              onClick={() => void analyzeRecording()}
              disabled={!uploadResult || analysisStatus === "analyzing"}
            >
              {analysisStatus === "analyzing"
                ? "Analyse en cours..."
                : "Lancer l'analyse mockee"}
            </button>
          </div>

          {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
          {uploadError ? <p className="inline-error">{uploadError}</p> : null}
          {analysisError ? <p className="inline-error">{analysisError}</p> : null}

          {recordedUrl ? (
            <div className="panel">
              <div className="panel-header">
                <h2>Lecture locale</h2>
                <span className="mono-text">video/webm</span>
              </div>
              <video ref={playbackRef} controls playsInline className="playback-video" />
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
          <p className="analysis-summary">{analysisResult.transcript}</p>
        </section>
      ) : null}
    </main>
  );
}
