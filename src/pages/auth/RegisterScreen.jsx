import React, { useState } from "react";
import { Eye, EyeOff, ShieldCheck, ArrowLeft, Globe } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { USER_ROLES, COMMUNICATION_MODES } from "../../services/authStorageService";
import { useAuth } from "../../context/AuthContext";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { Luma } from "../../components/companion/Luma";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterScreen() {
  const { register } = useAuth();
  const { updateProfile, settings } = useAppState();
  const { push, goRoot } = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(USER_ROLES[0]);
  const [preferredMode, setPreferredMode] = useState(COMMUNICATION_MODES[0]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        preferredMode,
      });
      updateProfile({ name: created.name });
      goRoot("splash", { bypassOnboardingGuard: true });
    } catch (err) {
      setError(err?.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ls-auth-split">
      {/* Left: Mission Panel */}
      <div
        style={{
          background: `linear-gradient(155deg, ${COLORS.blueDeep} 0%, ${COLORS.bluePrimary} 55%, ${COLORS.greenPrimary} 100%)`,
          color: "#FFFFFF",
          padding: "28px 24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button
            type="button"
            onClick={() => push("landing")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255,255,255,0.14)",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: 12,
              padding: "7px 12px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={15} /> Home
          </button>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 700,
              background: "rgba(255,255,255,0.15)",
              padding: "5px 10px",
              borderRadius: 999,
            }}
          >
            <Globe size={13} /> Inclusive Civic Access
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Luma
            mood="proud"
            size={84}
            color="#8FB3A5"
            form="Blob"
            reduceMotion={settings.reduceMotion}
          />
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>
            Join MindSpeech
          </h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: COLORS.blueMist }}>
            Create a private on-device profile tailored to your role and preferred AAC communication
            modality.
          </p>
        </div>

        <div
          style={{
            background: "rgba(255, 255, 255, 0.12)",
            border: "1px solid rgba(255, 255, 255, 0.22)",
            borderRadius: 16,
            padding: 14,
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
          }}
        >
          <ShieldCheck size={18} color={COLORS.greenMint} style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45, color: "#FFFFFF" }}>
            Your account, phrases, and camera landmarks never leave this device.
          </p>
        </div>
      </div>

      {/* Right: Registration Form Card */}
      <div
        style={{
          padding: "20px 24px",
          background: COLORS.canvas,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 24,
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 11,
            ...SoftShadow(),
          }}
        >
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: COLORS.blueDeep }}>
            Create account
          </h2>

          {error && (
            <div
              role="alert"
              className="sv-fade-in"
              style={{
                background: COLORS.alertSoft,
                border: `1px solid ${COLORS.alert}`,
                borderRadius: 12,
                padding: "9px 12px",
                fontSize: 13,
                fontWeight: 600,
                color: COLORS.charcoal,
              }}
            >
              {error}
            </div>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina Patel"
              style={{
                height: 44,
                borderRadius: 12,
                border: `1px solid ${COLORS.warmBorder}`,
                padding: "0 12px",
                fontSize: 14,
                background: COLORS.canvas,
                color: COLORS.charcoal,
              }}
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              autoComplete="email"
              style={{
                height: 44,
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
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>Role</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  height: 42,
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
                value={preferredMode}
                onChange={(e) => setPreferredMode(e.target.value)}
                style={{
                  height: 42,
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

          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>Password</span>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 12,
                  border: `1px solid ${COLORS.warmBorder}`,
                  padding: "0 42px 0 12px",
                  fontSize: 14,
                  background: COLORS.canvas,
                  color: COLORS.charcoal,
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((s) => !s)}
                style={{
                  position: "absolute",
                  right: 6,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "none",
                  background: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {showPassword ? (
                  <EyeOff size={16} color={COLORS.mutedSlate} />
                ) : (
                  <Eye size={16} color={COLORS.mutedSlate} />
                )}
              </button>
            </div>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blueDeep }}>
              Confirm Password
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              autoComplete="new-password"
              style={{
                height: 44,
                borderRadius: 12,
                border: `1px solid ${COLORS.warmBorder}`,
                padding: "0 12px",
                fontSize: 14,
                background: COLORS.canvas,
                color: COLORS.charcoal,
              }}
            />
          </label>

          <PrimaryButton bg={COLORS.greenPrimary} minHeight={48} disabled={submitting}>
            {submitting ? "Creating account…" : "Create Account"}
          </PrimaryButton>

          <p style={{ margin: 0, fontSize: 13, color: COLORS.mutedSlate, textAlign: "center" }}>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => push("login")}
              style={{
                border: "none",
                background: "transparent",
                color: COLORS.bluePrimary,
                fontWeight: 800,
                cursor: "pointer",
                padding: 0,
              }}
            >
              Sign in
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
