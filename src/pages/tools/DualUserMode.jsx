import React, { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";
import { COLORS } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { speak, stopSpeaking } from "../../services/speechService";
import { BackBar } from "../../components/layout/BackBar";
import { Luma } from "../../components/companion/Luma";

export function DualUserMode() {
  const { profile, settings, recordToolSpoke } = useAppState();
  const { back } = useRouter();
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");

  useEffect(() => () => stopSpeaking(), []);

  const speakPanel = (text) => {
    const clean = text.trim();
    if (!clean) return;
    speak(clean);
    recordToolSpoke("dual", clean);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Dual-User Mode" onBack={back} />
      <div style={{ flex: 1, display: "flex", gap: 8, padding: "8px 16px 16px", minHeight: 0 }}>
        {/* Person A */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 13,
              fontWeight: 700,
              color: COLORS.blueDeep,
              textAlign: "center",
            }}
          >
            Person A
          </p>
          <textarea
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            placeholder="Type here…"
            aria-label="Person A message"
            style={{
              flex: 1,
              borderRadius: 16,
              border: `2px solid ${COLORS.bluePrimary}`,
              padding: 12,
              fontSize: 16,
              color: COLORS.charcoal,
              background: COLORS.blueMist,
              outline: "none",
              resize: "none",
            }}
          />
          <button
            onClick={() => speakPanel(textA)}
            disabled={!textA.trim()}
            style={{
              minHeight: Math.max(48, settings.touchSize - 8),
              borderRadius: 14,
              border: "none",
              background: COLORS.bluePrimary,
              fontWeight: 700,
              fontSize: 15,
              color: "#FFFFFF",
              cursor: textA.trim() ? "pointer" : "default",
              opacity: textA.trim() ? 1 : 0.5,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Volume2 size={16} /> Speak
          </button>
        </div>

        {/* Center Luma */}
        <div style={{ width: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Luma
            mood="teaching"
            size={40}
            color={profile.lumaColor}
            form={profile.lumaForm}
            reduceMotion={settings.reduceMotion}
          />
        </div>

        {/* Person B */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 13,
              fontWeight: 700,
              color: COLORS.greenPrimary,
              textAlign: "center",
            }}
          >
            Person B
          </p>
          <textarea
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            placeholder="Type here…"
            aria-label="Person B message"
            style={{
              flex: 1,
              borderRadius: 16,
              border: `2px solid ${COLORS.greenPrimary}`,
              padding: 12,
              fontSize: 16,
              color: COLORS.charcoal,
              background: COLORS.greenMint,
              outline: "none",
              resize: "none",
            }}
          />
          <button
            onClick={() => speakPanel(textB)}
            disabled={!textB.trim()}
            style={{
              minHeight: Math.max(48, settings.touchSize - 8),
              borderRadius: 14,
              border: "none",
              background: COLORS.greenPrimary,
              fontWeight: 700,
              fontSize: 15,
              color: "#FFFFFF",
              cursor: textB.trim() ? "pointer" : "default",
              opacity: textB.trim() ? 1 : 0.5,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Volume2 size={16} /> Speak
          </button>
        </div>
      </div>
    </div>
  );
}
