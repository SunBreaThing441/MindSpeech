import React, { useState } from "react";
import { User, LogOut, ShieldCheck, Edit3, Check, Settings as SettingsIcon } from "lucide-react";
import { COLORS, SoftShadow } from "../constants/theme";
import { USER_ROLES, COMMUNICATION_MODES } from "../services/authStorageService";
import { useAuth } from "../context/AuthContext";
import { useAppState } from "../context/AppStateContext";
import { useRouter } from "../context/RouterContext";
import { BackBar } from "../components/layout/BackBar";
import { Luma } from "../components/companion/Luma";

export function ProfileScreen() {
  const { user, updateAccountProfile, logout } = useAuth();
  const { profile, memories, settings, updateProfile } = useAppState();
  const { back, push } = useRouter();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || profile.name || "");
  const [roleInput, setRoleInput] = useState(user?.role || USER_ROLES[0]);
  const [modeInput, setModeInput] = useState(
    user?.preferredMode || COMMUNICATION_MODES[0]
  );
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const cleanName = nameInput.trim() || "Friend";
    updateAccountProfile({
      name: cleanName,
      role: roleInput,
      preferredMode: modeInput,
    });
    updateProfile({ name: cleanName });
    setEditing(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Profile" onBack={back} />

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
        {/* Account identity card */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 22,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            ...SoftShadow(),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                background: COLORS.blueMist,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Luma
                mood="happy"
                size={54}
                color={profile.lumaColor}
                form={profile.lumaForm}
                reduceMotion={settings.reduceMotion}
              />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 20,
                    fontWeight: 800,
                    color: COLORS.blueDeep,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user?.name || profile.name || "Friend"}
                </h2>
                {user?.isDemo && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: COLORS.greenMint,
                      color: COLORS.greenPrimary,
                    }}
                  >
                    Demo Civic Access
                  </span>
                )}
              </div>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: COLORS.mutedSlate }}>
                {user?.email || "On-device profile"}
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: COLORS.blueMist,
                    color: COLORS.blueDeep,
                  }}
                >
                  {user?.role || "Community Member"}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: COLORS.greenMint,
                    color: COLORS.greenPrimary,
                  }}
                >
                  {user?.preferredMode || "Sign Language"}
                </span>
              </div>
            </div>
          </div>

          {savedBanner && (
            <div
              className="sv-fade-in"
              style={{
                background: COLORS.greenMint,
                border: `1px solid ${COLORS.greenPrimary}`,
                borderRadius: 12,
                padding: "8px 12px",
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.blueDeep,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Check size={16} color={COLORS.greenPrimary} /> Profile updated locally.
            </div>
          )}

          {!editing ? (
            <button
              onClick={() => {
                setNameInput(user?.name || profile.name || "");
                setRoleInput(user?.role || USER_ROLES[0]);
                setModeInput(user?.preferredMode || COMMUNICATION_MODES[0]);
                setEditing(true);
              }}
              style={{
                alignSelf: "flex-start",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 12,
                border: `1px solid ${COLORS.warmBorder}`,
                background: COLORS.canvas,
                color: COLORS.blueDeep,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Edit3 size={14} /> Edit Profile
            </button>
          ) : (
            <form
              onSubmit={handleSave}
              className="sv-fade-in"
              style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}
            >
              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>
                  Display Name
                </span>
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  style={{
                    height: 42,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    padding: "0 12px",
                    fontSize: 14,
                    background: COLORS.canvas,
                    color: COLORS.charcoal,
                  }}
                />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>
                    Role
                  </span>
                  <select
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    style={{
                      height: 40,
                      borderRadius: 12,
                      border: `1px solid ${COLORS.warmBorder}`,
                      padding: "0 8px",
                      fontSize: 13,
                      background: COLORS.canvas,
                      color: COLORS.charcoal,
                    }}
                  >
                    {USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>
                    Preferred Mode
                  </span>
                  <select
                    value={modeInput}
                    onChange={(e) => setModeInput(e.target.value)}
                    style={{
                      height: 40,
                      borderRadius: 12,
                      border: `1px solid ${COLORS.warmBorder}`,
                      padding: "0 8px",
                      fontSize: 13,
                      background: COLORS.canvas,
                      color: COLORS.charcoal,
                    }}
                  >
                    {COMMUNICATION_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 12,
                    border: "none",
                    background: COLORS.greenPrimary,
                    color: "#FFFFFF",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.warmBorder}`,
                    background: COLORS.canvas,
                    color: COLORS.charcoal,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Local Activity Summary (On-Device) */}
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            ...SoftShadow(),
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.blueDeep }}>
              On-Device Activity Summary
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
                color: COLORS.greenPrimary,
                background: COLORS.greenMint,
                padding: "4px 8px",
                borderRadius: 999,
              }}
            >
              <ShieldCheck size={12} /> Local Engine Active
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div
              style={{
                background: COLORS.blueMist,
                borderRadius: 14,
                padding: 12,
              }}
            >
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: COLORS.blueDeep }}>
                {memories.orbs.length}
              </p>
              <p style={{ margin: 0, fontSize: 12, color: COLORS.mutedSlate }}>
                Memory Orbs Saved
              </p>
            </div>
            <div
              style={{
                background: COLORS.greenMint,
                borderRadius: 14,
                padding: 12,
              }}
            >
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: COLORS.greenPrimary }}>
                {memories.zoneCounts.sign + memories.zoneCounts.morse}
              </p>
              <p style={{ margin: 0, fontSize: 12, color: COLORS.mutedSlate }}>
                Practice Sessions
              </p>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: 12, color: COLORS.mutedSlate, lineHeight: 1.4 }}>
            Zero remote backend: activity counters and recent phrases ({memories.recentPhrases.length}/5)
            are read directly from encrypted/local browser storage.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={() => push("settings")}
            style={{
              minHeight: Math.max(50, settings.touchSize - 6),
              borderRadius: 16,
              border: `1px solid ${COLORS.warmBorder}`,
              background: COLORS.surface,
              color: COLORS.blueDeep,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              ...SoftShadow(),
            }}
          >
            <SettingsIcon size={18} /> Accessibility &amp; Privacy Settings
          </button>

          <button
            onClick={logout}
            style={{
              minHeight: Math.max(52, settings.touchSize - 4),
              borderRadius: 16,
              border: `1px solid ${COLORS.alert}`,
              background: COLORS.alertSoft,
              color: COLORS.alert,
              fontWeight: 800,
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <LogOut size={18} /> Secure Logout
          </button>
        </div>
      </div>
    </div>
  );
}
