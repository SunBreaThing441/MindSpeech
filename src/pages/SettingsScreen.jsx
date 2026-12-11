import React, { useState, useEffect, useCallback } from "react";
import { Contrast, ShieldCheck, Trash2, Cpu, RefreshCw, CheckCircle2 } from "lucide-react";
import { COLORS, SoftShadow } from "../constants/theme";
import { useAppState } from "../context/AppStateContext";
import { useRouter } from "../context/RouterContext";
import { checkLocalEngineHealth } from "../services/engineStatusService";
import { BackBar } from "../components/layout/BackBar";
import { Toggle } from "../components/ui/Toggle";

export function SettingsScreen() {
  const { settings, memories, updateSetting, resetAllData } = useAppState();
  const { back } = useRouter();
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [toast, setToast] = useState("");
  const [diag, setDiag] = useState(null);
  const [diagLatencyMs, setDiagLatencyMs] = useState(null);
  const [checkingDiag, setCheckingDiag] = useState(false);

  const runDiagnostics = useCallback(async () => {
    setCheckingDiag(true);
    const t0 = performance.now();
    const res = await checkLocalEngineHealth();
    setDiagLatencyMs(Math.max(1, Math.round(performance.now() - t0)));
    setDiag(res);
    setCheckingDiag(false);
  }, []);

  useEffect(() => {
    runDiagnostics();
  }, [runDiagnostics]);

  const handleUpdate = (key, value, label) => {
    updateSetting(key, value);
    if (key === "hapticFeedback" && value && typeof navigator !== "undefined") {
      navigator.vibrate?.(15);
    }
    setToast(`${label} saved on device`);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", position: "relative" }}>
      <BackBar title="Settings" onBack={back} />

      {toast && (
        <div
          role="status"
          className="sv-fade-in"
          style={{
            margin: "0 16px 8px",
            padding: "8px 12px",
            borderRadius: 12,
            background: COLORS.greenMint,
            border: `1px solid ${COLORS.greenPrimary}`,
            color: COLORS.blueDeep,
            fontSize: 12,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <CheckCircle2 size={15} color={COLORS.greenPrimary} /> {toast}
        </div>
      )}

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0 16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {/* Accessibility */}
        <div
          style={{
            background: COLORS.surface,
            borderRadius: 20,
            padding: 14,
            ...SoftShadow(),
            border: `2px solid ${COLORS.greenPrimary}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Contrast size={18} color={COLORS.blueDeep} />
            <p style={{ margin: 0, fontWeight: 800, color: COLORS.blueDeep }}>
              Accessibility
            </p>
          </div>

          <Toggle
            label="Reduce motion"
            on={settings.reduceMotion}
            onClick={() => handleUpdate("reduceMotion", !settings.reduceMotion, "Reduce motion")}
          />
          <Toggle
            label="High contrast"
            on={settings.highContrast}
            onClick={() => handleUpdate("highContrast", !settings.highContrast, "High contrast")}
          />
          <Toggle
            label="Dyslexia-friendly spacing"
            on={settings.dyslexia}
            onClick={() => handleUpdate("dyslexia", !settings.dyslexia, "Dyslexia spacing")}
          />

          <div style={{ padding: "10px 0" }}>
            <p style={{ fontSize: 15, color: COLORS.charcoal, margin: "0 0 8px" }}>
              Font scaling
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { id: "normal", label: "Normal" },
                { id: "large", label: "Large" },
                { id: "xl", label: "XL" },
              ].map((fs) => (
                <button
                  key={fs.id}
                  onClick={() => handleUpdate("fontScale", fs.id, "Font scale")}
                  style={{
                    flex: 1,
                    padding: "9px 0",
                    borderRadius: 12,
                    border: `1px solid ${
                      (settings.fontScale || "normal") === fs.id
                        ? COLORS.bluePrimary
                        : COLORS.warmBorder
                    }`,
                    background:
                      (settings.fontScale || "normal") === fs.id
                        ? COLORS.blueMist
                        : COLORS.warmSand,
                    fontWeight: 700,
                    color: COLORS.charcoal,
                    cursor: "pointer",
                  }}
                >
                  {fs.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: "10px 0" }}>
            <p style={{ fontSize: 15, color: COLORS.charcoal, margin: "0 0 8px" }}>
              Touch target size
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              {[60, 72, 84].map((sz) => (
                <button
                  key={sz}
                  onClick={() => handleUpdate("touchSize", sz, "Touch target size")}
                  style={{
                    flex: 1,
                    padding: "9px 0",
                    borderRadius: 12,
                    border: `1px solid ${
                      settings.touchSize === sz ? COLORS.greenPrimary : COLORS.warmBorder
                    }`,
                    background:
                      settings.touchSize === sz ? COLORS.greenMint : COLORS.warmSand,
                    fontWeight: 700,
                    color: COLORS.charcoal,
                    cursor: "pointer",
                  }}
                >
                  {sz}px
                </button>
              ))}
            </div>
          </div>

          <Toggle
            label="Color-blind patterns"
            on={settings.colorBlind}
            onClick={() => handleUpdate("colorBlind", !settings.colorBlind, "Color-blind patterns")}
          />
        </div>

        {/* Communication & Translator Preferences */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 14,
            ...SoftShadow(),
          }}
        >
          <p style={{ margin: "0 0 4px", fontWeight: 800, color: COLORS.blueDeep }}>
            Communication &amp; Translator
          </p>
          <Toggle
            label="Speech output enabled (Auto-Speak)"
            on={settings.speechEnabled !== false}
            onClick={() =>
              handleUpdate("speechEnabled", settings.speechEnabled === false, "Speech output")
            }
          />
          <Toggle
            label="Auto-translate live frames"
            on={settings.autoTranslate !== false}
            onClick={() =>
              handleUpdate("autoTranslate", settings.autoTranslate === false, "Auto-translate")
            }
          />
          <Toggle
            label="Haptic feedback"
            on={settings.hapticFeedback !== false}
            onClick={() =>
              handleUpdate("hapticFeedback", settings.hapticFeedback === false, "Haptic feedback")
            }
          />

          <p style={{ fontSize: 13, color: COLORS.mutedSlate, margin: "10px 0 8px" }}>
            Picture Board grid layout
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {["3x3", "4x4", "5x5"].map((g) => (
              <button
                key={g}
                onClick={() => handleUpdate("grid", g, "Grid layout")}
                style={{
                  flex: 1,
                  padding: "9px 0",
                  borderRadius: 12,
                  border: `1px solid ${
                    settings.grid === g ? COLORS.bluePrimary : COLORS.warmBorder
                  }`,
                  background: settings.grid === g ? COLORS.blueMist : COLORS.warmSand,
                  fontWeight: 700,
                  color: COLORS.charcoal,
                  cursor: "pointer",
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* On-Device Engine Diagnostics */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            ...SoftShadow(),
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Cpu size={18} color={COLORS.bluePrimary} />
              <p style={{ margin: 0, fontWeight: 800, color: COLORS.blueDeep }}>
                On-Device Engine Diagnostics
              </p>
            </div>
            <button
              onClick={runDiagnostics}
              disabled={checkingDiag}
              aria-label="Refresh diagnostics"
              style={{
                padding: "5px 10px",
                borderRadius: 10,
                border: `1px solid ${COLORS.warmBorder}`,
                background: COLORS.canvas,
                color: COLORS.blueDeep,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <RefreshCw size={12} /> Refresh
            </button>
          </div>

          {diag && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 12 }}>
              <div style={{ background: COLORS.blueMist, borderRadius: 10, padding: "8px 10px" }}>
                <strong>Mode:</strong> {diag.mode}
              </div>
              <div style={{ background: COLORS.greenMint, borderRadius: 10, padding: "8px 10px" }}>
                <strong>Probe Latency:</strong> {diagLatencyMs} ms
              </div>
              <div style={{ background: COLORS.canvas, borderRadius: 10, padding: "8px 10px" }}>
                <strong>Speech API:</strong> {diag.hasSpeechSynthesis ? "Ready" : "Unavailable"}
              </div>
              <div style={{ background: COLORS.canvas, borderRadius: 10, padding: "8px 10px" }}>
                <strong>Label Map:</strong> {diag.labelMapReachable ? "Verified" : "Offline"}
              </div>
            </div>
          )}
        </div>

        {/* Privacy & Data Reset */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 14,
            ...SoftShadow(),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <ShieldCheck size={18} color={COLORS.greenPrimary} />
            <p style={{ margin: 0, fontWeight: 800, color: COLORS.blueDeep }}>
              Privacy &amp; On-Device Storage
            </p>
          </div>
          <p style={{ fontSize: 13, color: COLORS.mutedSlate, margin: "0 0 10px" }}>
            Your garden stays 100% on this device — zero cloud uploads or remote servers.
          </p>

          <Toggle
            label="Family access (local summary)"
            on={settings.familyAccess}
            onClick={() => handleUpdate("familyAccess", !settings.familyAccess, "Family access")}
          />
          <Toggle
            label="Therapist access (local summary)"
            on={settings.therapistAccess}
            onClick={() =>
              handleUpdate("therapistAccess", !settings.therapistAccess, "Therapist access")
            }
          />

          {(settings.familyAccess || settings.therapistAccess) && (
            <div
              className="sv-fade-in"
              style={{
                marginTop: 8,
                padding: 10,
                borderRadius: 12,
                background: COLORS.blueMist,
                fontSize: 12,
                color: COLORS.blueDeep,
              }}
            >
              Local Progress: {memories.orbs.length} memories ·{" "}
              {memories.zoneCounts.sign} sign sessions · {memories.zoneCounts.morse} code
              sessions
            </div>
          )}

          {!confirmWipe ? (
            <button
              onClick={() => setConfirmWipe(true)}
              style={{
                marginTop: 12,
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "none",
                color: COLORS.alert,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                padding: 0,
              }}
            >
              <Trash2 size={14} /> Pack up my garden (delete data)
            </button>
          ) : (
            <div
              className="sv-fade-in"
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 14,
                background: COLORS.alertSoft,
                border: `1px solid ${COLORS.alert}`,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
                Delete all saved phrases, settings, and Luma profile from this device?
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => {
                    setConfirmWipe(false);
                    resetAllData();
                  }}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: 10,
                    border: "none",
                    background: COLORS.alert,
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Yes, delete all
                </button>
                <button
                  onClick={() => setConfirmWipe(false)}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: 10,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: COLORS.surface,
                    color: COLORS.charcoal,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
