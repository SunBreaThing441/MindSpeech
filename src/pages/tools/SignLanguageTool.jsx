import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Camera,
  Mic,
  Volume2,
  Copy,
  Check,
  Delete,
  Trash2,
  Space,
  Square,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { SIGN_WORDS, WORD_TO_LABEL, LABEL_TO_WORD } from "../../constants/signs";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { useCamera } from "../../hooks/useCamera";
import { useSignDetector } from "../../sign/useSignDetector";
import { checkLocalEngineHealth } from "../../services/engineStatusService";
import {
  speak,
  stopSpeaking,
  createSpeechRecognizer,
} from "../../services/speechService";
import { BackBar } from "../../components/layout/BackBar";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { CameraPane } from "../../components/ui/CameraPane";
import { SignHintCard } from "../../components/ui/SignHintCard";
import { Luma } from "../../components/companion/Luma";

const STABILITY_FRAMES = 5;
const SPACE_GAP_FRAMES = 12;
const FRAME_INTERVAL_MS = 500;

function StabilityRing({ count, max = STABILITY_FRAMES, candidate }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, count / max));
  const offset = circumference * (1 - pct);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: 60, height: 60, flexShrink: 0 }}>
        <svg width="60" height="60" viewBox="0 0 60 60">
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={COLORS.warmSand}
            strokeWidth="6"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={count >= max ? COLORS.greenPrimary : COLORS.bluePrimary}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 30 30)"
            style={{ transition: "stroke-dashoffset 180ms ease" }}
          />
        </svg>
        <span
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 800,
            color: COLORS.blueDeep,
          }}
        >
          {count}/{max}
        </span>
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>
          Stability Lock
        </p>
        <p style={{ margin: 0, fontSize: 12, color: COLORS.mutedSlate }}>
          {candidate ? `Tracking "${candidate}"` : "Hold a steady sign"}
        </p>
      </div>
    </div>
  );
}

export function SignLanguageTool() {
  const { profile, settings, updateSetting, recordToolSpoke, recordSession } = useAppState();
  const { back } = useRouter();
  const [mode, setMode] = useState("sign-to-voice");

  // Voice -> Sign state
  const [listening, setListening] = useState(false);
  const [voiceResult, setVoiceResult] = useState(null);
  const recognitionRef = useRef(null);

  // Live AI Translator session state
  const [preflight, setPreflight] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [sessionStartedAt, setSessionStartedAt] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [stabilityCount, setStabilityCount] = useState(0);
  const [gapCount, setGapCount] = useState(0);
  const [candidateSign, setCandidateSign] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [sentence, setSentence] = useState("");
  const speechEnabled = settings.speechEnabled !== false;
  const [copied, setCopied] = useState(false);
  const [detectNotice, setDetectNotice] = useState(null);

  const camera = useCamera();
  const { captureAndPredict, cancel } = useSignDetector();

  const timerRef = useRef(null);
  const inFlightRef = useRef(false);
  const lastCandidateRef = useRef(null);
  const stabilityRef = useRef(0);
  const gapRef = useRef(0);
  const frameCountRef = useRef(0);
  const sentenceRef = useRef("");

  useEffect(() => {
    sentenceRef.current = sentence;
  }, [sentence]);

  useEffect(() => {
    checkLocalEngineHealth().then(setPreflight);
  }, []);

  const stopScanLoop = useCallback(
    (saveSessionRecord = false) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      inFlightRef.current = false;
      cancel();
      setIsScanning(false);

      if (saveSessionRecord && sessionId) {
        recordSession({
          id: sessionId,
          startedAt: sessionStartedAt || new Date().toISOString(),
          endedAt: new Date().toISOString(),
          framesProcessed: frameCountRef.current,
          sentence: sentenceRef.current.trim(),
        });
      }
      setSessionId(null);
      setSessionStartedAt(null);
      setStabilityCount(0);
      setGapCount(0);
      stabilityRef.current = 0;
      gapRef.current = 0;
    },
    [cancel, recordSession, sessionId, sessionStartedAt]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      cancel();
      camera.stop();
      stopSpeaking();
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore abort errors
      }
    };
  }, [cancel, camera.stop]);

  const appendLockedWord = useCallback(
    (word) => {
      setSentence((prev) => {
        const next = prev ? `${prev.trimEnd()} ${word}` : word;
        return next;
      });
      recordToolSpoke("sign", word);
      if (speechEnabled) {
        speak(word);
      }
    },
    [recordToolSpoke, speechEnabled]
  );

  const processOneCycle = useCallback(async () => {
    if (inFlightRef.current || !camera.videoRef.current) return;
    inFlightRef.current = true;
    try {
      const results = await captureAndPredict(camera.videoRef.current, 450);
      frameCountRef.current += 1;
      setFrameCount(frameCountRef.current);

      const top = results?.[0];
      if (top && top.confidence >= 0.25) {
        const mapped = LABEL_TO_WORD[top.label] || top.label;
        gapRef.current = 0;
        setGapCount(0);
        setCandidateSign(mapped);
        setConfidence(top.confidence);

        if (lastCandidateRef.current === mapped) {
          stabilityRef.current += 1;
        } else {
          lastCandidateRef.current = mapped;
          stabilityRef.current = 1;
        }
        setStabilityCount(stabilityRef.current);

        if (stabilityRef.current >= STABILITY_FRAMES) {
          appendLockedWord(mapped);
          stabilityRef.current = 0;
          lastCandidateRef.current = null;
          setStabilityCount(0);
        }
      } else {
        stabilityRef.current = 0;
        lastCandidateRef.current = null;
        setStabilityCount(0);
        setCandidateSign(null);
        gapRef.current += 1;
        setGapCount(gapRef.current);

        if (gapRef.current >= SPACE_GAP_FRAMES) {
          gapRef.current = 0;
          setGapCount(0);
          setSentence((prev) => (prev && !prev.endsWith(" ") ? `${prev} ` : prev));
        }
      }
    } catch (err) {
      stopScanLoop(false);
      setDetectNotice(
        err?.message ||
          "On-device TFLite classifier could not run in this browser (SELECT_TF_OPS limitation). Camera tracking remains live — compose below or switch to Voice → Sign."
      );
    } finally {
      inFlightRef.current = false;
    }
  }, [appendLockedWord, camera.videoRef, captureAndPredict, stopScanLoop]);

  const startLiveSession = async () => {
    setDetectNotice(null);
    if (camera.status !== "live") {
      const ok = await camera.start();
      if (!ok) {
        setDetectNotice(
          "Camera access is blocked or unavailable on this device. Use the quick-tap sign buttons or Voice → Sign instead."
        );
        return;
      }
    }
    const newId = `sess_${Date.now().toString(36)}`;
    frameCountRef.current = 0;
    setFrameCount(0);
    setSessionId(newId);
    setSessionStartedAt(new Date().toISOString());
    setIsScanning(true);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(processOneCycle, FRAME_INTERVAL_MS);
  };

  const switchMode = (m) => {
    stopScanLoop(false);
    setMode(m);
    setVoiceResult(null);
    setDetectNotice(null);
    camera.stop();
  };

  const startListening = () => {
    const recognition = createSpeechRecognizer({
      onResult: (transcripts) => {
        setListening(false);
        let matched = null;
        for (const t of transcripts) {
          matched = SIGN_WORDS.find(
            (w) => w.toLowerCase() === t || t.includes(w.toLowerCase())
          );
          if (matched) break;
        }
        setVoiceResult(matched ? { word: matched } : { notFound: transcripts[0] || "" });
      },
      onError: (err) => {
        setListening(false);
        setVoiceResult({ error: String(err) });
      },
      onEnd: () => setListening(false),
    });

    if (!recognition) {
      setVoiceResult({
        error: "Speech recognition not supported in this browser. Try Chrome.",
      });
      return;
    }

    recognitionRef.current = recognition;
    setListening(true);
    setVoiceResult(null);
    recognition.start();
  };

  const handleCopy = async () => {
    const clean = sentence.trim();
    if (!clean) return;
    try {
      await navigator.clipboard?.writeText(clean);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleBackspace = () => {
    setSentence((prev) => {
      const parts = prev.trimEnd().split(/\s+/);
      parts.pop();
      return parts.join(" ");
    });
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Live AI Translator" onBack={back} />

      <div style={{ padding: "0 16px 8px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {[
          { id: "sign-to-voice", label: "✋ Sign → Voice (Live AI)" },
          { id: "voice-to-sign", label: "🎙 Voice → Sign" },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => switchMode(tab.id)}
              style={{
                flex: 1,
                minWidth: 150,
                padding: "10px",
                borderRadius: 14,
                border: `1px solid ${active ? COLORS.greenPrimary : COLORS.warmBorder}`,
                background: active ? COLORS.greenMint : COLORS.surface,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.charcoal,
                cursor: "pointer",
                ...(active ? SoftShadow() : {}),
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 16px" }}>
        {mode === "sign-to-voice" && (
          <div className="ls-split-panel">
            {/* LEFT: Camera HUD */}
            <div
              style={{
                background: COLORS.surface,
                border: `1px solid ${COLORS.warmBorder}`,
                borderRadius: 20,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                ...SoftShadow(),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: sessionId ? COLORS.greenMint : COLORS.blueMist,
                    color: COLORS.blueDeep,
                  }}
                >
                  {sessionId ? `Session: ${sessionId}` : "Ready (On-Device)"}
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.mutedSlate }}>
                  Frames: {frameCount} · Gap: {gapCount}/{SPACE_GAP_FRAMES}
                </span>
              </div>

              {camera.status === "idle" ? (
                <div
                  style={{
                    background: COLORS.blueMist,
                    borderRadius: 16,
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 10,
                    textAlign: "center",
                  }}
                >
                  <Camera size={28} color={COLORS.blueDeep} />
                  <p style={{ margin: 0, fontSize: 13, color: COLORS.blueDeep, fontWeight: 600 }}>
                    Camera permission stays strictly on-device. Allow camera access to begin live
                    sign tracking.
                  </p>
                  <PrimaryButton
                    bg={COLORS.bluePrimary}
                    minHeight={48}
                    onClick={camera.start}
                  >
                    <Camera size={17} /> Enable Camera
                  </PrimaryButton>
                </div>
              ) : (
                <CameraPane camera={camera} height={210} />
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  background: COLORS.canvas,
                  borderRadius: 14,
                  padding: "8px 12px",
                  border: `1px solid ${COLORS.warmBorder}`,
                }}
              >
                <StabilityRing
                  count={stabilityCount}
                  max={STABILITY_FRAMES}
                  candidate={candidateSign}
                />
                {confidence !== null && (
                  <span style={{ fontSize: 12, fontWeight: 800, color: COLORS.greenPrimary }}>
                    {Math.round(confidence * 100)}%
                  </span>
                )}
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                {!isScanning ? (
                  <PrimaryButton
                    bg={COLORS.greenPrimary}
                    minHeight={Math.max(48, settings.touchSize - 8)}
                    onClick={startLiveSession}
                  >
                    <Play size={16} /> Start Live Session
                  </PrimaryButton>
                ) : (
                  <PrimaryButton
                    bg={COLORS.alert}
                    textColor="#FFFFFF"
                    minHeight={Math.max(48, settings.touchSize - 8)}
                    onClick={() => stopScanLoop(true)}
                  >
                    <Square size={15} /> Stop &amp; Save Session
                  </PrimaryButton>
                )}
              </div>

              {preflight && (
                <p style={{ margin: 0, fontSize: 11, color: COLORS.mutedSlate, display: "flex", alignItems: "center", gap: 5 }}>
                  <ShieldCheck size={13} color={COLORS.greenPrimary} />
                  Pre-flight: {preflight.mode} · Label Map{" "}
                  {preflight.labelMapReachable ? "Verified" : "Offline"}
                </p>
              )}
            </div>

            {/* RIGHT: Live Translation Stream & Controls */}
            <div
              style={{
                background: COLORS.surface,
                border: `1px solid ${COLORS.warmBorder}`,
                borderRadius: 20,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                ...SoftShadow(),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.blueDeep }}>
                  Live Translation Stream
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={speechEnabled}
                  onClick={() => updateSetting("speechEnabled", !speechEnabled)}
                  style={{
                    border: `1px solid ${speechEnabled ? COLORS.greenPrimary : COLORS.warmBorder}`,
                    background: speechEnabled ? COLORS.greenMint : COLORS.canvas,
                    color: COLORS.blueDeep,
                    borderRadius: 999,
                    padding: "4px 10px",
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Auto-Speak: {speechEnabled ? "ON" : "OFF"}
                </button>
              </div>

              <div
                style={{
                  minHeight: 92,
                  borderRadius: 16,
                  border: `1px solid ${COLORS.warmBorder}`,
                  background: COLORS.canvas,
                  padding: 14,
                  fontSize: 18,
                  fontWeight: 700,
                  color: COLORS.charcoal,
                  lineHeight: 1.4,
                }}
              >
                {sentence || (
                  <span style={{ color: COLORS.mutedSlate, fontWeight: 500, fontSize: 14 }}>
                    Locked signs (5/5 frames) or tapped words appear here…
                  </span>
                )}
              </div>

              {detectNotice && (
                <div
                  className="sv-fade-in"
                  style={{
                    background: COLORS.warningSoft,
                    border: `1px solid ${COLORS.warning}`,
                    borderRadius: 12,
                    padding: "9px 12px",
                    fontSize: 12,
                    color: COLORS.charcoal,
                    lineHeight: 1.4,
                  }}
                >
                  {detectNotice}
                </div>
              )}

              {/* Primary TTS + Sentence Controls */}
              <PrimaryButton
                bg={COLORS.bluePrimary}
                minHeight={Math.max(48, settings.touchSize - 6)}
                disabled={!sentence.trim()}
                onClick={() => {
                  const clean = sentence.trim();
                  if (!clean) return;
                  speak(clean);
                  recordToolSpoke("sign", clean);
                }}
              >
                <Volume2 size={18} /> Speak Sentence
              </PrimaryButton>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                <button
                  onClick={() => setSentence((s) => (s && !s.endsWith(" ") ? `${s} ` : s))}
                  style={{
                    minHeight: 40,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: COLORS.canvas,
                    color: COLORS.blueDeep,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <Space size={14} /> Space
                </button>
                <button
                  onClick={handleBackspace}
                  style={{
                    minHeight: 40,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: COLORS.canvas,
                    color: COLORS.blueDeep,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <Delete size={14} /> Back
                </button>
                <button
                  onClick={() => setSentence("")}
                  style={{
                    minHeight: 40,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: COLORS.canvas,
                    color: COLORS.alert,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <Trash2 size={14} /> Clear
                </button>
                <button
                  onClick={handleCopy}
                  style={{
                    minHeight: 40,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: copied ? COLORS.greenMint : COLORS.canvas,
                    color: COLORS.blueDeep,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <SignHintCard word="Water" />

              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: COLORS.mutedSlate, margin: "0 0 6px" }}>
                  Tap a sign word to append &amp; speak:
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {SIGN_WORDS.map((w) => (
                    <button
                      key={w}
                      onClick={() => appendLockedWord(w)}
                      style={{
                        minHeight: 48,
                        borderRadius: 12,
                        border: `1px solid ${COLORS.warmBorder}`,
                        background: COLORS.canvas,
                        fontSize: 13,
                        fontWeight: 700,
                        color: COLORS.charcoal,
                        cursor: "pointer",
                      }}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === "voice-to-sign" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 480, margin: "0 auto" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "8px 0" }}>
              <Luma
                mood={listening ? "excited" : voiceResult?.word ? "happy" : "teaching"}
                size={96}
                color={profile.lumaColor}
                form={profile.lumaForm}
                reduceMotion={settings.reduceMotion}
              />
              <p style={{ fontSize: 14, color: COLORS.mutedSlate, textAlign: "center", margin: 0 }}>
                Say a word — Luma will find its sign.
              </p>
            </div>

            <PrimaryButton
              bg={listening ? COLORS.warning : COLORS.bluePrimary}
              minHeight={settings.touchSize}
              disabled={listening}
              onClick={startListening}
            >
              <Mic size={18} />
              {listening ? "Listening… speak now" : "Tap to speak"}
            </PrimaryButton>

            {voiceResult?.word && (
              <div
                className="sv-fade-in"
                style={{
                  background: COLORS.greenMint,
                  border: `1px solid ${COLORS.greenPrimary}`,
                  borderRadius: 18,
                  padding: "14px 16px",
                  textAlign: "center",
                }}
              >
                <p style={{ margin: 0, fontSize: 11, color: COLORS.mutedSlate }}>You said</p>
                <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: COLORS.charcoal }}>
                  {voiceResult.word}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: COLORS.mutedSlate }}>
                  ASL label: <strong>{WORD_TO_LABEL[voiceResult.word]}</strong>
                </p>
                <div style={{ marginTop: 8 }}>
                  <SignHintCard word={voiceResult.word} />
                </div>
              </div>
            )}

            {voiceResult?.notFound && (
              <div
                className="sv-fade-in"
                style={{
                  background: COLORS.warningSoft,
                  border: `1px solid ${COLORS.warning}`,
                  borderRadius: 18,
                  padding: "12px 16px",
                  textAlign: "center",
                }}
              >
                <p style={{ margin: 0, fontSize: 14, color: COLORS.charcoal }}>
                  Heard &quot;{voiceResult.notFound}&quot; — not in sign library yet.
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: COLORS.mutedSlate }}>
                  Try: Hello, Water, Please, Thank you…
                </p>
              </div>
            )}

            {voiceResult?.error && (
              <div
                style={{
                  background: COLORS.alertSoft,
                  border: `1px solid ${COLORS.alert}`,
                  borderRadius: 14,
                  padding: "10px 14px",
                }}
              >
                <p style={{ margin: 0, fontSize: 13, color: COLORS.charcoal }}>
                  {voiceResult.error}
                </p>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {SIGN_WORDS.map((w) => (
                <button
                  key={w}
                  onClick={() => {
                    setVoiceResult({ word: w });
                    speak(w);
                    recordToolSpoke("sign", w);
                  }}
                  style={{
                    minHeight: settings.touchSize,
                    borderRadius: 16,
                    border: `1px solid ${
                      voiceResult?.word === w ? COLORS.greenPrimary : COLORS.warmBorder
                    }`,
                    background: voiceResult?.word === w ? COLORS.greenMint : COLORS.surface,
                    ...SoftShadow(),
                    fontSize: 14,
                    fontWeight: 700,
                    color: COLORS.charcoal,
                    cursor: "pointer",
                  }}
                >
                  <Sparkles size={13} style={{ marginRight: 4, verticalAlign: "middle" }} />
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
