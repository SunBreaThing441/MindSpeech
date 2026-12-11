import React, { useState, useEffect } from "react";
import { Camera } from "lucide-react";
import { COLORS } from "../../constants/theme";
import { MORSE_MAP } from "../../constants/morse";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { useCamera } from "../../hooks/useCamera";
import { speak, stopSpeaking } from "../../services/speechService";
import { BackBar } from "../../components/layout/BackBar";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { CameraPane } from "../../components/ui/CameraPane";

export function EyeBlinkMorseTool() {
  const { recordToolSpoke, settings } = useAppState();
  const { back } = useRouter();
  const [pattern, setPattern] = useState("");
  const [decoded, setDecoded] = useState("");
  const camera = useCamera();

  useEffect(() => {
    return () => {
      camera.stop();
      stopSpeaking();
    };
  }, [camera.stop]);

  const addSymbol = (sym) => setPattern((p) => p + sym);
  const commitLetter = () => {
    if (!pattern) return;
    const letter = MORSE_MAP[pattern] || "?";
    setDecoded((d) => d + letter);
    setPattern("");
  };

  const handleSpeak = () => {
    if (!decoded) return;
    speak(decoded);
    recordToolSpoke("morse", decoded);
    setDecoded("");
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: COLORS.blueDeep,
        color: "#FFFFFF",
      }}
    >
      <BackBar title="Blink to Speak" onBack={back} dark />
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          alignItems: "center",
        }}
      >
        {camera.status === "idle" ? (
          <button
            onClick={camera.start}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              borderRadius: 16,
              border: "none",
              background: COLORS.blueMist,
              color: COLORS.blueDeep,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Camera size={18} /> Use My Eyes
          </button>
        ) : (
          <CameraPane camera={camera} height={170} />
        )}

        <p style={{ fontSize: 12, opacity: 0.78, textAlign: "center", margin: 0 }}>
          Dot/Dash buttons are the live input. Blink detection is planned for a future update.
        </p>

        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, minHeight: 40 }}>
          {pattern || "·"}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => addSymbol(".")}
            style={{
              width: Math.max(90, settings.touchSize + 18),
              height: Math.max(90, settings.touchSize + 18),
              borderRadius: 26,
              border: "none",
              background: COLORS.blueMist,
              color: COLORS.blueDeep,
              fontSize: 20,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            • Dot
          </button>
          <button
            onClick={() => addSymbol("-")}
            style={{
              width: Math.max(90, settings.touchSize + 18),
              height: Math.max(90, settings.touchSize + 18),
              borderRadius: 26,
              border: "none",
              background: COLORS.greenMint,
              color: COLORS.blueDeep,
              fontSize: 20,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            — Dash
          </button>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={commitLetter}
            style={{
              padding: "10px 18px",
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.3)",
              background: "transparent",
              color: "#FFFFFF",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Decode letter
          </button>
          {decoded && (
            <button
              onClick={() => setDecoded("")}
              style={{
                padding: "10px 14px",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.22)",
                background: "rgba(255,255,255,0.08)",
                color: "#FFFFFF",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Clear
            </button>
          )}
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.1)",
            borderRadius: 18,
            padding: "12px 20px",
            minWidth: 220,
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, fontSize: 13, opacity: 0.78 }}>Decoded</p>
          <p style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{decoded || "—"}</p>
        </div>

        <div style={{ flex: 1 }} />
        <PrimaryButton
          bg={COLORS.greenPrimary}
          minHeight={settings.touchSize}
          disabled={!decoded}
          onClick={handleSpeak}
        >
          Speak It
        </PrimaryButton>
      </div>
    </div>
  );
}
