import React, { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { PICTURE_CATALOG, GRID_DIMENSIONS } from "../../constants/pictures";
import {
  QUICK_PHRASE_CATEGORIES,
  QUICK_PHRASES,
} from "../../constants/quickPhrases";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { speak, stopSpeaking } from "../../services/speechService";
import { BackBar } from "../../components/layout/BackBar";

const TONE_BG = {
  blue: COLORS.blueMist,
  green: COLORS.greenMint,
  warm: COLORS.warmSand,
  amber: COLORS.warningSoft,
  coral: COLORS.alertSoft,
  sand: COLORS.surface,
};

const CATEGORY_COLORS = {
  greetings: COLORS.blueMist,
  courtesy: COLORS.greenMint,
  responses: COLORS.warmSand,
  assistance: COLORS.warningSoft,
  accessibility: COLORS.blueMist,
};

export function PicturesToVoiceTool() {
  const { settings, recordToolSpoke } = useAppState();
  const { back } = useRouter();
  const [category, setCategory] = useState("all");
  const [picked, setPicked] = useState(null);
  const [logHistory, setLogHistory] = useState(true);

  useEffect(() => () => stopSpeaking(), []);

  const gridConfig = GRID_DIMENSIONS[settings.grid] || GRID_DIMENSIONS["3x3"];
  const visiblePics = PICTURE_CATALOG.slice(0, gridConfig.count);

  const filteredPhrases =
    category === "all"
      ? QUICK_PHRASES
      : category === "symbols"
        ? []
        : QUICK_PHRASES.filter((p) => p.category === category);

  const handleSpeakItem = (id, text) => {
    setPicked(id);
    speak(text);
    if (logHistory) {
      recordToolSpoke("pictures", text);
    }
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Quick-Phrases Studio" onBack={back} />

      {/* Category Chips + History Logging Toggle */}
      <div
        style={{
          padding: "0 16px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
          {QUICK_PHRASE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: `1px solid ${active ? COLORS.bluePrimary : COLORS.warmBorder}`,
                  background: active ? COLORS.bluePrimary : COLORS.surface,
                  color: active ? "#FFFFFF" : COLORS.blueDeep,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: COLORS.mutedSlate, fontWeight: 600 }}>
            {category === "symbols"
              ? `Picture Board (${settings.grid})`
              : "Tap any card to speak aloud"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={logHistory}
            onClick={() => setLogHistory((v) => !v)}
            style={{
              border: `1px solid ${logHistory ? COLORS.greenPrimary : COLORS.warmBorder}`,
              background: logHistory ? COLORS.greenMint : COLORS.surface,
              color: COLORS.blueDeep,
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Save to History: {logHistory ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "4px 16px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Categorized Quick-Phrase Cards */}
        {filteredPhrases.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
              gap: 10,
            }}
          >
            {filteredPhrases.map((phrase) => {
              const isPicked = picked === phrase.id;
              return (
                <button
                  key={phrase.id}
                  onClick={() => handleSpeakItem(phrase.id, phrase.text)}
                  style={{
                    minHeight: Math.max(76, settings.touchSize),
                    borderRadius: 18,
                    border: isPicked
                      ? `2px solid ${COLORS.blueDeep}`
                      : `1px solid ${COLORS.warmBorder}`,
                    background: isPicked
                      ? COLORS.blueMist
                      : CATEGORY_COLORS[phrase.category] || COLORS.surface,
                    ...SoftShadow(),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 6,
                    padding: "12px 14px",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: COLORS.blueDeep,
                        opacity: 0.8,
                      }}
                    >
                      {phrase.category}
                    </span>
                    <Volume2 size={15} color={COLORS.bluePrimary} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.charcoal }}>
                    {phrase.text}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Symbol Picture Board (shown in "all" or "symbols" view) */}
        {(category === "all" || category === "symbols") && (
          <div>
            {category === "all" && (
              <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 800, color: COLORS.mutedSlate }}>
                Symbol Picture Board ({settings.grid})
              </p>
            )}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${gridConfig.cols}, 1fr)`,
                gap: gridConfig.cols >= 5 ? 8 : 10,
              }}
            >
              {visiblePics.map(({ label, Icon, tone, pattern }) => {
                const isPicked = picked === `sym-${label}`;
                const patternClass = settings.colorBlind ? `cb-pattern-${pattern}` : "";
                return (
                  <button
                    key={label}
                    className={patternClass}
                    onClick={() => handleSpeakItem(`sym-${label}`, label)}
                    style={{
                      minHeight: Math.max(gridConfig.cols >= 5 ? 70 : 84, settings.touchSize),
                      borderRadius: 18,
                      border: isPicked
                        ? `2px solid ${COLORS.blueDeep}`
                        : `1px solid ${COLORS.warmBorder}`,
                      backgroundColor: isPicked
                        ? COLORS.blueMist
                        : TONE_BG[tone] || COLORS.surface,
                      ...SoftShadow(),
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      cursor: "pointer",
                      padding: 6,
                    }}
                  >
                    <Icon size={gridConfig.cols >= 5 ? 22 : 26} color={COLORS.blueDeep} />
                    <span
                      style={{
                        fontSize: gridConfig.cols >= 5 ? 11 : 13,
                        fontWeight: 700,
                        color: COLORS.charcoal,
                      }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
