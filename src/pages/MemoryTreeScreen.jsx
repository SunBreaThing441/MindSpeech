import React, { useState, useEffect } from "react";
import {
  TreeDeciduous,
  Search,
  Volume2,
  Copy,
  Check,
  Trash2,
  Clock,
  Film,
} from "lucide-react";
import { COLORS, SoftShadow } from "../constants/theme";
import { useAppState } from "../context/AppStateContext";
import { useRouter } from "../context/RouterContext";
import { speak, stopSpeaking } from "../services/speechService";

function formatTimestamp(iso) {
  if (!iso) return "Just now";
  try {
    return new Date(iso).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function computeDurationSeconds(startedAt, endedAt) {
  if (!startedAt || !endedAt) return 0;
  const ms = new Date(endedAt).getTime() - new Date(startedAt).getTime();
  return Number.isFinite(ms) && ms > 0 ? Math.round((ms / 1000) * 10) / 10 : 0;
}

export function MemoryTreeScreen() {
  const { memories, settings, clearHistory } = useAppState();
  const { goRoot } = useRouter();

  const [tab, setTab] = useState("log"); // "log" | "sessions"
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  const filters = ["All", "Speaking", "Symbols", "Codes"];
  const query = search.trim().toLowerCase();

  const filteredOrbs = memories.orbs.filter((o) => {
    const matchesZone = filter === "All" || o.zone === filter;
    const matchesQuery = !query || o.text.toLowerCase().includes(query);
    return matchesZone && matchesQuery;
  });

  const sessions = memories.sessions || [];

  const handleCopy = async (id, text) => {
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(180deg, ${COLORS.blueDeep} 0%, ${COLORS.bluePrimary} 34%, ${COLORS.canvas} 100%)`,
      }}
    >
      {/* Header */}
      <div style={{ padding: "16px 16px 8px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF", margin: 0 }}>
            History &amp; Memory Tree
          </h1>
          <p style={{ fontSize: 12, color: COLORS.blueMist, margin: "2px 0 0" }}>
            {memories.orbs.length} translations · {sessions.length} recorded sessions
          </p>
        </div>

        {(memories.orbs.length > 0 || sessions.length > 0) && !confirmClear && (
          <button
            onClick={() => setConfirmClear(true)}
            style={{
              padding: "6px 10px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.28)",
              background: "rgba(200, 90, 83, 0.25)",
              color: "#FFFFFF",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Trash2 size={13} /> Clear All
          </button>
        )}
      </div>

      {/* Confirmed Clear Banner */}
      {confirmClear && (
        <div
          className="sv-fade-in"
          style={{
            margin: "0 16px 8px",
            padding: 12,
            borderRadius: 16,
            background: COLORS.alertSoft,
            border: `1px solid ${COLORS.alert}`,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: COLORS.charcoal }}>
            Clear all translation log items and recorded sessions from this device?
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => {
                clearHistory();
                setConfirmClear(false);
              }}
              style={{
                flex: 1,
                padding: "7px 10px",
                borderRadius: 10,
                border: "none",
                background: COLORS.alert,
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Confirm Clear
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              style={{
                flex: 1,
                padding: "7px 10px",
                borderRadius: 10,
                border: `1px solid ${COLORS.warmBorder}`,
                background: COLORS.surface,
                color: COLORS.charcoal,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Segmented Tab Switcher */}
      <div style={{ padding: "0 16px 8px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            padding: 4,
            borderRadius: 16,
            background: "rgba(255, 255, 255, 0.14)",
          }}
        >
          {[
            { id: "log", label: `Translation Log (${memories.orbs.length})` },
            { id: "sessions", label: `Recording Sessions (${sessions.length})` },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: "8px 10px",
                  borderRadius: 12,
                  border: "none",
                  background: active ? COLORS.surface : "transparent",
                  color: active ? COLORS.blueDeep : "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1 Controls: Search + Zone Filter */}
      {tab === "log" && (
        <div style={{ padding: "0 16px 8px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ position: "relative" }}>
            <Search
              size={16}
              color={COLORS.mutedSlate}
              style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search spoken or signed phrases…"
              aria-label="Search translation log"
              style={{
                width: "100%",
                height: 40,
                borderRadius: 12,
                border: `1px solid ${COLORS.warmBorder}`,
                padding: "0 12px 0 36px",
                fontSize: 13,
                background: COLORS.surface,
                color: COLORS.charcoal,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto" }}>
            {filters.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 12,
                    border: "none",
                    flexShrink: 0,
                    background: active ? COLORS.greenMint : "rgba(255,255,255,0.18)",
                    color: active ? COLORS.blueDeep : "#FFFFFF",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 16px 12px" }}>
        {tab === "log" ? (
          filteredOrbs.length === 0 ? (
            <div style={{ textAlign: "center", marginTop: 36, color: "#FFFFFF" }}>
              <TreeDeciduous size={48} color={COLORS.greenMint} />
              <p style={{ fontSize: 14, marginTop: 8 }}>
                {memories.orbs.length === 0
                  ? "Let's plant your first memory!"
                  : "No matching phrases found."}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredOrbs.map((o) => (
                <div
                  key={o.id}
                  style={{
                    background: COLORS.surface,
                    border: `1px solid ${COLORS.warmBorder}`,
                    borderRadius: 16,
                    padding: "10px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    ...SoftShadow(),
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        fontWeight: 700,
                        color: COLORS.charcoal,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {o.text}
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: 11, color: COLORS.mutedSlate }}>
                      {o.zone || "Speaking"} · {formatTimestamp(o.createdAt)}
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button
                      aria-label={`Speak ${o.text}`}
                      onClick={() => speak(o.text)}
                      style={{
                        minWidth: 38,
                        minHeight: Math.max(38, settings.touchSize - 20),
                        borderRadius: 10,
                        border: "none",
                        background: COLORS.blueMist,
                        color: COLORS.blueDeep,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      aria-label={`Copy ${o.text}`}
                      onClick={() => handleCopy(o.id, o.text)}
                      style={{
                        minWidth: 38,
                        minHeight: Math.max(38, settings.touchSize - 20),
                        borderRadius: 10,
                        border: `1px solid ${COLORS.warmBorder}`,
                        background: copiedId === o.id ? COLORS.greenMint : COLORS.canvas,
                        color: COLORS.blueDeep,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      {copiedId === o.id ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : sessions.length === 0 ? (
          <div style={{ textAlign: "center", marginTop: 36, color: "#FFFFFF" }}>
            <Film size={44} color={COLORS.blueMist} />
            <p style={{ fontSize: 14, marginTop: 8 }}>
              No translator sessions recorded yet. Start a Live Session in Show Signs!
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sessions.map((s) => {
              const duration = computeDurationSeconds(s.startedAt, s.endedAt);
              return (
                <div
                  key={s.id}
                  style={{
                    background: COLORS.surface,
                    border: `1px solid ${COLORS.warmBorder}`,
                    borderRadius: 18,
                    padding: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    ...SoftShadow(),
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: COLORS.blueMist,
                        color: COLORS.blueDeep,
                      }}
                    >
                      {s.id}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: COLORS.mutedSlate,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Clock size={12} /> {formatTimestamp(s.startedAt)}
                    </span>
                  </div>

                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.charcoal }}>
                    {s.sentence || "No locked signs captured in this session"}
                  </p>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <div style={{ display: "flex", gap: 10, fontSize: 12, color: COLORS.mutedSlate, fontWeight: 600 }}>
                      <span>Frames: {s.framesProcessed ?? 0}</span>
                      <span>Duration: {duration}s</span>
                    </div>

                    {s.sentence && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={() => speak(s.sentence)}
                          aria-label="Speak session text"
                          style={{
                            padding: "5px 10px",
                            borderRadius: 10,
                            border: "none",
                            background: COLORS.blueMist,
                            color: COLORS.blueDeep,
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Volume2 size={13} /> Speak
                        </button>
                        <button
                          onClick={() => handleCopy(s.id, s.sentence)}
                          aria-label="Copy session text"
                          style={{
                            padding: "5px 10px",
                            borderRadius: 10,
                            border: `1px solid ${COLORS.warmBorder}`,
                            background: copiedId === s.id ? COLORS.greenMint : COLORS.canvas,
                            color: COLORS.blueDeep,
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          {copiedId === s.id ? <Check size={13} /> : <Copy size={13} />}
                          {copiedId === s.id ? "Copied" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ padding: 12 }}>
        <button
          onClick={() => goRoot("home")}
          style={{
            width: "100%",
            minHeight: 48,
            borderRadius: 16,
            border: `1px solid ${COLORS.warmBorder}`,
            background: COLORS.surface,
            color: COLORS.blueDeep,
            fontWeight: 700,
            cursor: "pointer",
            ...SoftShadow(),
          }}
        >
          Back to dashboard
        </button>
      </div>
    </div>
  );
}
