import React, { useState, useEffect } from "react";
import { Eye, Camera } from "lucide-react";
import { COLORS } from "../../constants/theme";
import { PRACTICE_LETTERS, REVERSE_MORSE_MAP } from "../../constants/morse";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { useCamera } from "../../hooks/useCamera";
import { BackBar } from "../../components/layout/BackBar";
import { ZoneBadge } from "../../components/ui/ZoneBadge";
import { CameraPane } from "../../components/ui/CameraPane";
import { Luma } from "../../components/companion/Luma";

export function MorseCodeZone() {
  const { profile, memories, settings, recordZoneGrow } = useAppState();
  const { back } = useRouter();
  const [target, setTarget] = useState(PRACTICE_LETTERS[0]);
  const [built, setBuilt] = useState("");
  const [demoStep, setDemoStep] = useState(-1);
  const [result, setResult] = useState(null);
  const camera = useCamera();

  useEffect(() => () => camera.stop(), [camera.stop]);

  const playDemo = () => {
    const pattern = REVERSE_MORSE_MAP[target].split("");
    setDemoStep(0);
    pattern.forEach((_, i) => setTimeout(() => setDemoStep(i + 1), (i + 1) * 500));
    setTimeout(() => setDemoStep(-1), (pattern.length + 1) * 500);
  };

  const submitSymbol = (sym) => {
    const next = built + sym;
    if (REVERSE_MORSE_MAP[target].startsWith(next)) {
      setBuilt(next);
      if (next === REVERSE_MORSE_MAP[target]) {
        setResult("correct");
        recordZoneGrow("morse", `Letter ${target}`);
        setTimeout(() => {
          setResult(null);
          setBuilt("");
          setTarget(
            PRACTICE_LETTERS[Math.floor(Math.random() * PRACTICE_LETTERS.length)]
          );
        }, 1100);
      }
    } else {
      setResult("incorrect");
      setBuilt("");
      setTimeout(() => setResult(null), 700);
    }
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
      <BackBar title="The Code Corner" onBack={back} dark />
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
        }}
      >
        <ZoneBadge bg={COLORS.blueMist}>Light Messages</ZoneBadge>
        <Luma
          mood="teaching"
          size={80}
          color={profile.lumaColor}
          form={profile.lumaForm}
          reduceMotion={settings.reduceMotion}
        />
        <p style={{ fontSize: 16, margin: 0 }}>
          Letter to make: <strong>{target}</strong>
        </p>

        <button
          onClick={playDemo}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.3)",
            background: "transparent",
            color: "#FFFFFF",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          <Eye size={16} /> Watch Luma blink it
        </button>

        <div style={{ display: "flex", gap: 8, minHeight: 30 }}>
          {REVERSE_MORSE_MAP[target].split("").map((sym, i) => (
            <span
              key={i}
              style={{
                fontSize: 24,
                fontWeight: 800,
                opacity: demoStep > i ? 1 : 0.25,
                transition: "opacity 150ms",
              }}
            >
              {sym}
            </span>
          ))}
        </div>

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
            <Camera size={18} /> Try with my eyes
          </button>
        ) : (
          <CameraPane camera={camera} height={150} />
        )}

        <p style={{ fontSize: 13, opacity: 0.8, margin: 0 }}>
          Your pattern:{" "}
          <span style={{ fontSize: 18, letterSpacing: 4 }}>{built || "·"}</span>
        </p>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => submitSymbol(".")}
            style={{
              width: Math.max(80, settings.touchSize + 14),
              height: Math.max(80, settings.touchSize + 14),
              borderRadius: 24,
              border: "none",
              background: COLORS.blueMist,
              color: COLORS.blueDeep,
              fontSize: 18,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            • Dot
          </button>
          <button
            onClick={() => submitSymbol("-")}
            style={{
              width: Math.max(80, settings.touchSize + 14),
              height: Math.max(80, settings.touchSize + 14),
              borderRadius: 24,
              border: "none",
              background: COLORS.greenMint,
              color: COLORS.blueDeep,
              fontSize: 18,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            — Dash
          </button>
        </div>

        {result === "correct" && (
          <p style={{ color: COLORS.greenSage, fontWeight: 700, margin: 0 }}>
            ✨ Firefly lit!
          </p>
        )}
        {result === "incorrect" && (
          <p style={{ color: COLORS.warning, fontWeight: 700, margin: 0 }} className="sv-fade-in">
            Gentle flicker — try again
          </p>
        )}
        <p style={{ fontSize: 13, opacity: 0.8, margin: 0 }}>
          🔥 {memories.zoneCounts.morse} fireflies lit
        </p>
      </div>
    </div>
  );
}
