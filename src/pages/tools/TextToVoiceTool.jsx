import React, { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";
import { COLORS } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { speak, stopSpeaking } from "../../services/speechService";
import { BackBar } from "../../components/layout/BackBar";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

export function TextToVoiceTool() {
  const { recordToolSpoke, settings } = useAppState();
  const { back } = useRouter();
  const [text, setText] = useState("");
  const [slow, setSlow] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const handleSpeak = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    speak(trimmed, { rate: slow ? 0.7 : 1 });
    recordToolSpoke("text", trimmed);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Type It" onBack={back} />
      <div style={{ flex: 1, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type what you want to say…"
          aria-label="Message to speak"
          style={{
            flex: 1,
            minHeight: 140,
            borderRadius: 20,
            border: `2px solid ${COLORS.warmBorder}`,
            padding: 16,
            fontSize: 20,
            color: COLORS.charcoal,
            background: COLORS.surface,
            outline: "none",
            resize: "none",
          }}
        />
        <button
          type="button"
          role="switch"
          aria-checked={slow}
          onClick={() => setSlow((s) => !s)}
          style={{
            alignSelf: "flex-start",
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            padding: "4px 0",
          }}
        >
          <div
            style={{
              width: 48,
              height: 28,
              borderRadius: 14,
              background: slow ? COLORS.bluePrimary : COLORS.warmSand,
              border: `1px solid ${COLORS.warmBorder}`,
              position: "relative",
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: COLORS.surface,
                position: "absolute",
                top: 2,
                left: slow ? 22 : 2,
                transition: "left 150ms",
              }}
            />
          </div>
          <span style={{ fontSize: 14, color: COLORS.mutedSlate, fontWeight: 600 }}>
            Slow repeat
          </span>
        </button>
        <PrimaryButton
          bg={COLORS.bluePrimary}
          minHeight={settings.touchSize}
          disabled={!text.trim()}
          onClick={handleSpeak}
        >
          <Volume2 size={20} /> Speak it
        </PrimaryButton>
      </div>
    </div>
  );
}
