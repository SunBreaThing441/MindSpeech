import React, { useState, useEffect } from "react";
import { COLORS } from "../../constants/theme";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

export function SplashScreen({ onDone }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 1500);
    return () => clearTimeout(t1);
  }, []);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: 24,
        background: `linear-gradient(180deg, ${COLORS.canvas} 0%, ${COLORS.blueMist} 100%)`,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: COLORS.blueDeep,
          background: COLORS.surface,
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 999,
          padding: "5px 12px",
        }}
      >
        UNESCO SDG 4 &amp; SDG 10 · On-Device AAC
      </span>
      <h1
        style={{
          fontSize: 38,
          fontWeight: 800,
          color: COLORS.blueDeep,
          margin: 0,
          fontFamily: "inherit",
          animation: "breathe 2.4s ease-in-out infinite",
        }}
      >
        MindSpeech
      </h1>
      <p style={{ fontSize: 17, color: COLORS.mutedSlate, margin: 0, textAlign: "center" }}>
        Every voice is a seed. Private, calm, and always yours.
      </p>
      {stage >= 1 && (
        <div
          className="sv-fade-in"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            marginTop: 18,
          }}
        >
          <p style={{ fontSize: 15, color: COLORS.mutedSlate, margin: 0 }}>
            Let&apos;s grow your garden together.
          </p>
          <PrimaryButton onClick={onDone} full={false} bg={COLORS.bluePrimary}>
            Tap to begin
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
