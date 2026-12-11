import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Sparkles,
  Hand,
  Globe,
  ArrowRight,
  LogIn,
  UserPlus,
  Volume2,
  Cpu,
  GraduationCap,
} from "lucide-react";
import { COLORS, SoftShadow } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { useAppState } from "../context/AppStateContext";
import { useRouter } from "../context/RouterContext";
import { checkLocalEngineHealth } from "../services/engineStatusService";
import { Luma } from "../components/companion/Luma";
import { PrimaryButton } from "../components/ui/PrimaryButton";

export function LandingScreen() {
  const { isAuthenticated, demoSignIn } = useAuth();
  const { completeOnboarding, updateProfile, settings } = useAppState();
  const { push, goRoot } = useRouter();
  const [engine, setEngine] = useState(null);

  useEffect(() => {
    let active = true;
    checkLocalEngineHealth().then((status) => {
      if (active) setEngine(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDemo = () => {
    const demoUser = demoSignIn();
    updateProfile({ name: demoUser.name });
    completeOnboarding();
    goRoot("home", { bypassOnboardingGuard: true });
  };

  const isEngineReady = engine?.status === "ready";

  return (
    <div
      style={{
        height: "100%",
        overflowY: "auto",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: 18,
        background: `linear-gradient(155deg, ${COLORS.canvas} 0%, ${COLORS.blueMist} 55%, ${COLORS.greenMint} 100%)`,
      }}
    >
      {/* Top civic header + Live AI Engine Status Pill */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Luma
            mood="happy"
            size={46}
            color="#9EC2D6"
            form="Blob"
            reduceMotion={settings.reduceMotion}
          />
          <div>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.blueDeep }}>
              MindSpeech
            </p>
            <p style={{ margin: 0, fontSize: 12, color: COLORS.mutedSlate }}>
              Civic Inclusive Communication Platform
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            aria-live="polite"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "7px 12px",
              borderRadius: 999,
              background: COLORS.surface,
              border: `1px solid ${COLORS.warmBorder}`,
              fontSize: 12,
              fontWeight: 700,
              color: COLORS.blueDeep,
              ...SoftShadow(),
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: !engine
                  ? COLORS.processing
                  : isEngineReady
                    ? COLORS.live
                    : COLORS.warning,
              }}
            />
            <Cpu size={14} color={COLORS.bluePrimary} />
            {!engine
              ? "Checking On-Device Engine…"
              : isEngineReady
                ? "AI & Speech Engine Ready (On-Device)"
                : "On-Device Core Ready (Limited Browser APIs)"}
          </div>

          {isAuthenticated && (
            <PrimaryButton
              full={false}
              minHeight={42}
              bg={COLORS.bluePrimary}
              onClick={() => goRoot("home")}
            >
              Dashboard <ArrowRight size={16} />
            </PrimaryButton>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <div
        style={{
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(10px)",
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 24,
          padding: "22px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          ...SoftShadow(),
        }}
      >
        <span
          style={{
            alignSelf: "flex-start",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: 999,
            background: COLORS.blueMist,
            color: COLORS.blueDeep,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <Globe size={14} /> UNESCO UN SDG 4 (Quality Education) &amp; SDG 10 (Reduced Inequalities)
        </span>

        <h1
          style={{
            margin: 0,
            fontSize: 28,
            lineHeight: 1.18,
            fontWeight: 800,
            color: COLORS.blueDeep,
          }}
        >
          A universal, zero-barrier AI sign-to-speech communication bridge.
        </h1>

        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: COLORS.mutedSlate }}>
          MindSpeech empowers nonverbal, deaf, and speech-impaired citizens with real-time
          on-device MediaPipe landmarks, TFLite sign recognition, instant voice synthesis, symbol
          boards, and dual-user civic dialogue—without ever sending camera or personal data to a
          server.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
          <PrimaryButton
            full={false}
            bg={COLORS.bluePrimary}
            minHeight={48}
            onClick={() => push(isAuthenticated ? "home" : "login")}
          >
            <LogIn size={17} />{" "}
            {isAuthenticated ? "Open Protected Workspace" : "Launch Protected Workspace"}
          </PrimaryButton>

          {!isAuthenticated && (
            <>
              <PrimaryButton
                full={false}
                bg={COLORS.surface}
                textColor={COLORS.blueDeep}
                minHeight={48}
                onClick={() => push("register")}
              >
                <UserPlus size={17} /> Create Civic Account
              </PrimaryButton>
              <button
                onClick={handleDemo}
                style={{
                  minHeight: 48,
                  padding: "0 16px",
                  borderRadius: 18,
                  border: `1px solid ${COLORS.greenPrimary}`,
                  background: COLORS.greenMint,
                  color: COLORS.blueDeep,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Sparkles size={16} color={COLORS.greenPrimary} /> Demo Civic Access
              </button>
            </>
          )}
        </div>
      </div>

      {/* UNESCO Impact Bento Grid */}
      <div className="ls-landing-bento">
        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 16,
            ...SoftShadow(),
          }}
        >
          <Hand size={22} color={COLORS.bluePrimary} />
          <h2 style={{ margin: "8px 0 4px", fontSize: 16, fontWeight: 800, color: COLORS.blueDeep }}>
            Real-Time ASL Keypoint Recognition
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.mutedSlate, lineHeight: 1.45 }}>
            On-device MediaPipe Face, Pose, and Hand Landmarker pipeline (543 keypoints) paired
            with browser TFLite inference.
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 16,
            ...SoftShadow(),
          }}
        >
          <GraduationCap size={22} color={COLORS.greenPrimary} />
          <h2 style={{ margin: "8px 0 4px", fontSize: 16, fontWeight: 800, color: COLORS.blueDeep }}>
            Inclusive Classroom &amp; Public Service Access
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.mutedSlate, lineHeight: 1.45 }}>
            Dual-User face-to-face mode, Picture Boards (3x3–5x5), and Sign &amp; Morse practice
            gardens built for WCAG AAA comfort.
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 16,
            ...SoftShadow(),
          }}
        >
          <Volume2 size={22} color={COLORS.bluePrimary} />
          <h2 style={{ margin: "8px 0 4px", fontSize: 16, fontWeight: 800, color: COLORS.blueDeep }}>
            Instant Speech Synthesis
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.mutedSlate, lineHeight: 1.45 }}>
            Native Web Speech API synthesis with slow-repeat cadence, Voice → Sign matching, and
            one-tap Memory Tree replay.
          </p>
        </div>

        <div
          style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 16,
            ...SoftShadow(),
          }}
        >
          <ShieldCheck size={22} color={COLORS.greenPrimary} />
          <h2 style={{ margin: "8px 0 4px", fontSize: 16, fontWeight: 800, color: COLORS.blueDeep }}>
            Privacy-First Local Processing
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: COLORS.mutedSlate, lineHeight: 1.45 }}>
            Zero remote backend: camera streams, SHA-256 salted credentials, and personal memories
            stay 100% on your device.
          </p>
        </div>
      </div>
    </div>
  );
}
