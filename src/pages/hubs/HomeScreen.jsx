import React, { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Sun,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  User,
  Hand,
  Image as ImageIcon,
  TreeDeciduous,
  Contrast,
  Type,
  Volume2,
} from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { SIGN_WORDS } from "../../constants/signs";
import { GRID_DIMENSIONS } from "../../constants/pictures";
import { useAuth } from "../../context/AuthContext";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { checkLocalEngineHealth } from "../../services/engineStatusService";
import { speak } from "../../services/speechService";
import { Luma } from "../../components/companion/Luma";

export function HomeScreen() {
  const { user } = useAuth();
  const { profile, memories, settings, updateSetting } = useAppState();
  const { push, setShowLumaSheet } = useRouter();
  const displayName = user?.name || profile.name || "Friend";

  const [engine, setEngine] = useState(null);
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const bubbles = [
    "I wonder what we'll grow today?",
    "Ready to talk?",
    `I missed you, ${displayName}!`,
  ];

  useEffect(() => {
    const t = setInterval(
      () => setBubbleIdx((i) => (i + 1) % bubbles.length),
      4200
    );
    return () => clearInterval(t);
  }, [bubbles.length]);

  useEffect(() => {
    let active = true;
    checkLocalEngineHealth().then((status) => {
      if (active) setEngine(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeGrid = GRID_DIMENSIONS[settings.grid] || GRID_DIMENSIONS["3x3"];
  const quickPhraseCount = SIGN_WORDS.length + activeGrid.count;
  const totalSessions = memories.zoneCounts.sign + memories.zoneCounts.morse;

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "16px 16px 14px",
        gap: 14,
        overflowY: "auto",
      }}
    >
      {/* Top Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 14,
            padding: "6px 12px",
            ...SoftShadow(),
          }}
        >
          <Sun size={15} color={COLORS.bluePrimary} />
          <span style={{ fontSize: 13, fontWeight: 800, color: COLORS.blueDeep }}>
            MindSpeech
          </span>
          <span style={{ fontSize: 12, color: COLORS.mutedSlate }}>· {displayName}</span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            aria-label="Profile"
            onClick={() => push("profile")}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              border: `1px solid ${COLORS.warmBorder}`,
              background: COLORS.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              ...SoftShadow(),
            }}
          >
            <User size={18} color={COLORS.blueDeep} />
          </button>
          <button
            aria-label="Settings"
            onClick={() => push("settings")}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              border: `1px solid ${COLORS.warmBorder}`,
              background: COLORS.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              ...SoftShadow(),
            }}
          >
            <SettingsIcon size={18} color={COLORS.blueDeep} />
          </button>
        </div>
      </div>

      {/* Companion Hero Card */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.surface} 0%, ${COLORS.blueMist} 100%)`,
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 22,
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          ...SoftShadow(),
        }}
      >
        <button
          onClick={() => setShowLumaSheet(true)}
          style={{
            border: "none",
            background: COLORS.surface,
            borderRadius: "50%",
            width: 82,
            height: 82,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
            ...SoftShadow(),
          }}
          aria-label="Open Luma"
        >
          <Luma
            mood="happy"
            size={68}
            color={profile.lumaColor}
            form={profile.lumaForm}
            reduceMotion={settings.reduceMotion}
          />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: COLORS.greenPrimary,
                background: COLORS.greenMint,
                padding: "2px 8px",
                borderRadius: 999,
              }}
            >
              Command Dashboard
            </span>
            {user?.role && (
              <span style={{ fontSize: 11, color: COLORS.mutedSlate, fontWeight: 600 }}>
                {user.role}
              </span>
            )}
          </div>
          <div key={bubbleIdx} className="sv-fade-in" style={{ marginTop: 6 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: COLORS.blueDeep }}>
              {bubbles[bubbleIdx]}
            </p>
          </div>
        </div>
      </div>

      {/* System Telemetry Bento Cards */}
      <div className="ls-telemetry-grid">
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 18,
            padding: "10px 12px",
            ...SoftShadow(),
          }}
        >
          <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.blueDeep }}>
            {memories.orbs.length}
          </p>
          <p style={{ margin: 0, fontSize: 11, color: COLORS.mutedSlate, fontWeight: 600 }}>
            Total Translations
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 18,
            padding: "10px 12px",
            ...SoftShadow(),
          }}
        >
          <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.greenPrimary }}>
            {totalSessions}
          </p>
          <p style={{ margin: 0, fontSize: 11, color: COLORS.mutedSlate, fontWeight: 600 }}>
            Practice Sessions
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 18,
            padding: "10px 12px",
            ...SoftShadow(),
          }}
        >
          <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.bluePrimary }}>
            {quickPhraseCount}
          </p>
          <p style={{ margin: 0, fontSize: 11, color: COLORS.mutedSlate, fontWeight: 600 }}>
            Quick Phrases
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 18,
            padding: "10px 12px",
            ...SoftShadow(),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background:
                  engine?.status === "ready" ? COLORS.live : COLORS.warning,
              }}
            />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: COLORS.blueDeep }}>
              {engine?.status === "ready" ? "Ready" : "Active"}
            </p>
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: COLORS.mutedSlate, fontWeight: 600 }}>
            On-Device Engine
          </p>
        </div>
      </div>

      {/* Primary Hubs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <button
          onClick={() => push("use-hub")}
          style={{
            background: COLORS.bluePrimary,
            borderRadius: 20,
            minHeight: Math.max(76, settings.touchSize),
            border: "none",
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 4,
            ...SoftShadow(),
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <MessageCircle size={20} color="#FFFFFF" />
          <span style={{ fontSize: 16, fontWeight: 800, color: "#FFFFFF" }}>
            Talk Right Now
          </span>
          <span style={{ fontSize: 11, color: COLORS.blueMist }}>All 5 AAC tools</span>
        </button>

        <button
          onClick={() => push("garden-hub")}
          style={{
            background: COLORS.greenMint,
            borderRadius: 20,
            minHeight: Math.max(76, settings.touchSize),
            border: `1px solid ${COLORS.greenSage}`,
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 4,
            ...SoftShadow(),
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <Sparkles size={20} color={COLORS.greenPrimary} />
          <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.blueDeep }}>
            Grow Your Garden
          </span>
          <span style={{ fontSize: 11, color: COLORS.mutedSlate }}>Sign &amp; Morse zones</span>
        </button>
      </div>

      {/* Quick Launchpad */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 800, color: COLORS.mutedSlate, margin: "0 0 6px" }}>
          Quick Launchpad
        </p>
        <div className="ls-launchpad-grid">
          <button
            onClick={() => push("tool-sign")}
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.warmBorder}`,
              borderRadius: 16,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              textAlign: "left",
              ...SoftShadow(),
            }}
          >
            <Hand size={18} color={COLORS.bluePrimary} />
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
              Live Sign Translation
            </span>
          </button>

          <button
            onClick={() => push("tool-pictures")}
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.warmBorder}`,
              borderRadius: 16,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              textAlign: "left",
              ...SoftShadow(),
            }}
          >
            <ImageIcon size={18} color={COLORS.greenPrimary} />
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
              Quick-Phrases Studio
            </span>
          </button>

          <button
            onClick={() => push("memory-tree")}
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.warmBorder}`,
              borderRadius: 16,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              textAlign: "left",
              ...SoftShadow(),
            }}
          >
            <TreeDeciduous size={18} color={COLORS.greenPrimary} />
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
              Review Memories
            </span>
          </button>

          <button
            onClick={() => push("tool-text")}
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.warmBorder}`,
              borderRadius: 16,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              textAlign: "left",
              ...SoftShadow(),
            }}
          >
            <Volume2 size={18} color={COLORS.bluePrimary} />
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
              Text → Voice
            </span>
          </button>
        </div>
      </div>

      {/* Quick Accessibility Controls */}
      <div
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 18,
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          ...SoftShadow(),
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, color: COLORS.blueDeep }}>
            <Type size={14} /> Font Scale
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { id: "normal", label: "Normal" },
              { id: "large", label: "Large" },
              { id: "xl", label: "XL" },
            ].map((f) => {
              const active = (settings.fontScale || "normal") === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => updateSetting("fontScale", f.id)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 10,
                    border: `1px solid ${active ? COLORS.bluePrimary : COLORS.warmBorder}`,
                    background: active ? COLORS.blueMist : COLORS.canvas,
                    color: COLORS.blueDeep,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => updateSetting("highContrast", !settings.highContrast)}
            aria-pressed={settings.highContrast}
            style={{
              padding: "5px 10px",
              borderRadius: 10,
              border: `1px solid ${settings.highContrast ? COLORS.blueDeep : COLORS.warmBorder}`,
              background: settings.highContrast ? COLORS.blueDeep : COLORS.canvas,
              color: settings.highContrast ? "#FFFFFF" : COLORS.blueDeep,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <Contrast size={13} /> High Contrast
          </button>
        </div>
      </div>

      {/* Recent Translations & Phrases Feed */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            margin: "0 0 6px",
          }}
        >
          <p style={{ fontSize: 12, fontWeight: 800, color: COLORS.mutedSlate, margin: 0 }}>
            Recent Translations &amp; Phrases
          </p>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 11,
              color: COLORS.greenPrimary,
              fontWeight: 700,
            }}
          >
            <ShieldCheck size={12} /> Saved on device
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
          {memories.recentPhrases.length === 0 && (
            <div style={{ fontSize: 13, color: COLORS.mutedSlate, padding: "6px 2px" }}>
              Nothing yet — tap a Quick Launchpad tool to speak or sign!
            </div>
          )}
          {memories.recentPhrases.map((p, i) => (
            <button
              key={`${p}-${i}`}
              onClick={() => speak(p)}
              style={{
                minWidth: 108,
                minHeight: Math.max(58, settings.touchSize - 4),
                borderRadius: 16,
                border: `1px solid ${COLORS.warmBorder}`,
                background: COLORS.surface,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "6px 10px",
                ...SoftShadow(),
                flexShrink: 0,
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: COLORS.charcoal,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: 96,
                }}
              >
                {p}
              </span>
              <span style={{ fontSize: 10, color: COLORS.bluePrimary }}>
                Tap to replay
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
