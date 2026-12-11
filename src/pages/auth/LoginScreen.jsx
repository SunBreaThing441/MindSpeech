import React, { useState } from "react";
import { Eye, EyeOff, ShieldCheck, Sparkles, ArrowLeft, Globe } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { Luma } from "../../components/companion/Luma";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const { login, demoSignIn } = useAuth();
  const { updateProfile, completeOnboarding, onboardingComplete, settings } = useAppState();
  const { push, goRoot } = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim();
    if (!EMAIL_RE.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: cleanEmail, password });
      updateProfile({ name: user.name });
      goRoot(onboardingComplete ? "home" : "splash", { bypassOnboardingGuard: true });
    } catch (err) {
      setError(err?.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAccess = () => {
    const demoUser = demoSignIn();
    updateProfile({ name: demoUser.name });
    completeOnboarding();
    goRoot("home", { bypassOnboardingGuard: true });
  };

  return (
    <div className="ls-auth-split">
      {/* Left: UNESCO Inclusive Communication Mission Panel */}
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
            <Globe size={13} /> UN SDG 4 &amp; 10
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Luma
            mood="happy"
            size={88}
            color="#9EC2D6"
            form="Blob"
            reduceMotion={settings.reduceMotion}
          />
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
            MindSpeech
          </h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: COLORS.blueMist }}>
            A UNESCO-aligned civic inclusive communication &amp; sign language accessibility
            platform built for dignity, focus, and on-device privacy.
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
            Credentials are salted &amp; SHA-256 hashed locally in your browser—zero remote servers
            or cloud tracking.
          </p>
        </div>
      </div>

      {/* Right: Sign In Form Card */}
      <div
        style={{
          padding: "28px 24px",
          background: COLORS.canvas,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          overflowY: "auto",
        }}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 24,
            padding: 22,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            ...SoftShadow(),
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: COLORS.blueDeep }}>
              Welcome back
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: COLORS.mutedSlate }}>
              Sign in to access your AAC workspace and Memory Tree.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="sv-fade-in"
              style={{
                background: COLORS.alertSoft,
                border: `1px solid ${COLORS.alert}`,
                borderRadius: 12,
                padding: "10px 12px",
                fontSize: 13,
                fontWeight: 600,
                color: COLORS.charcoal,
              }}
            >
              {error}
            </div>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.blueDeep }}>
              Email address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.org"
              autoComplete="email"
              style={{
                height: 48,
                borderRadius: 14,
                border: `1px solid ${COLORS.warmBorder}`,
                padding: "0 14px",
                fontSize: 15,
                background: COLORS.canvas,
                color: COLORS.charcoal,
              }}
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.blueDeep }}>
              Password
            </span>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{
                  width: "100%",
                  height: 48,
                  borderRadius: 14,
                  border: `1px solid ${COLORS.warmBorder}`,
                  padding: "0 44px 0 14px",
                  fontSize: 15,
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
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: "none",
                  background: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {showPassword ? (
                  <EyeOff size={18} color={COLORS.mutedSlate} />
                ) : (
                  <Eye size={18} color={COLORS.mutedSlate} />
                )}
              </button>
            </div>
          </label>

          <PrimaryButton
            bg={COLORS.bluePrimary}
            minHeight={50}
            disabled={submitting}
            onClick={undefined}
          >
            {submitting ? "Verifying…" : "Sign In"}
          </PrimaryButton>

          <button
            type="button"
            onClick={handleDemoAccess}
            style={{
              minHeight: 46,
              borderRadius: 16,
              border: `1px solid ${COLORS.greenPrimary}`,
              background: COLORS.greenMint,
              color: COLORS.blueDeep,
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Sparkles size={16} color={COLORS.greenPrimary} /> Demo Civic Access (Instant)
          </button>

          <p style={{ margin: "4px 0 0", fontSize: 13, color: COLORS.mutedSlate, textAlign: "center" }}>
            New to MindSpeech?{" "}
            <button
              type="button"
              onClick={() => push("register")}
              style={{
                border: "none",
                background: "transparent",
                color: COLORS.bluePrimary,
                fontWeight: 800,
                cursor: "pointer",
                padding: 0,
              }}
            >
              Create an account
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
