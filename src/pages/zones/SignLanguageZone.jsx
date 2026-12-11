import React, { useState, useEffect } from "react";
import { Hand, CheckCircle2, Sparkles, Loader2 } from "lucide-react";
import { COLORS } from "../../constants/theme";
import { SIGN_WORDS, WORD_TO_LABEL } from "../../constants/signs";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { useCamera } from "../../hooks/useCamera";
import { useSignDetector } from "../../sign/useSignDetector";
import { BackBar } from "../../components/layout/BackBar";
import { ZoneBadge } from "../../components/ui/ZoneBadge";
import { SignHintCard } from "../../components/ui/SignHintCard";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { CameraPane } from "../../components/ui/CameraPane";
import { Luma } from "../../components/companion/Luma";
import { CompanionAvatar } from "../../components/companion/CompanionAvatar";

export function SignLanguageZone() {
  const { profile, memories, settings, recordZoneGrow } = useAppState();
  const { back } = useRouter();
  const [wordIdx, setWordIdx] = useState(0);
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [checkMsg, setCheckMsg] = useState(null);

  const camera = useCamera();
  const { captureAndPredict, cancel } = useSignDetector();
  const word = SIGN_WORDS[wordIdx];

  useEffect(() => {
    return () => {
      cancel();
      camera.stop();
    };
  }, [cancel, camera.stop]);

  const markPracticed = () => {
    setResult("correct");
    setCheckMsg(null);
    recordZoneGrow("sign", word);
    setTimeout(() => {
      setResult(null);
      setWordIdx((i) => (i + 1) % SIGN_WORDS.length);
    }, 1200);
  };

  const handleCheckSign = async () => {
    if (camera.status !== "live" || !camera.videoRef.current) return;
    setChecking(true);
    setCheckMsg(null);
    try {
      const predictions = await captureAndPredict(camera.videoRef.current, 1200);
      const targetLabel = WORD_TO_LABEL[word];
      const matched = predictions.some((p) => p.label === targetLabel);
      if (matched) {
        markPracticed();
      } else {
        const top = predictions[0]?.label || "another sign";
        setCheckMsg(
          `Detected "${top}". Try holding "${word}" steady, or tap "I practiced this!"`
        );
      }
    } catch {
      setCheckMsg(
        'On-device model could not verify in this browser — camera tracking is live; tap "I practiced this!" to log progress.'
      );
    } finally {
      setChecking(false);
    }
  };

  const companionMood = result === "correct" ? "excited" : "teaching";

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(180deg, ${COLORS.greenMint}, ${COLORS.canvas})`,
      }}
    >
      <BackBar title="Sign Language Garden" onBack={back} />
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "0 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
        }}
      >
        <ZoneBadge bg={COLORS.surface}>Hand Shapes</ZoneBadge>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <Luma
              mood={companionMood}
              size={84}
              color={profile.lumaColor}
              form={profile.lumaForm}
              reduceMotion={settings.reduceMotion}
            />
            <CompanionAvatar
              which="girl"
              mood={companionMood}
              size={84}
              reduceMotion={settings.reduceMotion}
            />
          </div>
          <p style={{ fontSize: 24, fontWeight: 800, color: COLORS.blueDeep, margin: 0 }}>
            {word}
          </p>
          <p style={{ fontSize: 13, color: COLORS.mutedSlate, margin: 0, textAlign: "center" }}>
            Show this sign to the camera, then verify or mark it practiced.
          </p>
        </div>

        <SignHintCard word={word} />

        {camera.status === "idle" ? (
          <PrimaryButton
            bg={COLORS.greenPrimary}
            minHeight={settings.touchSize}
            onClick={camera.start}
          >
            <Hand size={18} /> Watch Luma, then show me!
          </PrimaryButton>
        ) : (
          <>
            <CameraPane camera={camera} height={180} />
            <div style={{ display: "flex", gap: 8, width: "100%" }}>
              {camera.status === "live" && (
                <PrimaryButton
                  bg={COLORS.bluePrimary}
                  minHeight={settings.touchSize}
                  disabled={checking}
                  onClick={handleCheckSign}
                >
                  {checking ? (
                    <>
                      <Loader2 size={18} style={{ animation: "spin360 1s linear infinite" }} />
                      Checking…
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} /> Check My Sign
                    </>
                  )}
                </PrimaryButton>
              )}
              <PrimaryButton
                bg={COLORS.greenPrimary}
                minHeight={settings.touchSize}
                onClick={markPracticed}
              >
                I practiced this! ✋
              </PrimaryButton>
            </div>
          </>
        )}

        {checkMsg && (
          <div
            className="sv-fade-in"
            style={{
              width: "100%",
              background: COLORS.warningSoft,
              border: `1px solid ${COLORS.warning}`,
              borderRadius: 14,
              padding: "10px 12px",
            }}
          >
            <p style={{ margin: 0, fontSize: 12, color: COLORS.charcoal, lineHeight: 1.4 }}>
              {checkMsg}
            </p>
          </div>
        )}

        {result === "correct" && (
          <div
            className="sv-fade-in"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: COLORS.greenMint,
              border: `1px solid ${COLORS.greenPrimary}`,
              borderRadius: 16,
              padding: "10px 16px",
            }}
          >
            <CheckCircle2 size={20} color={COLORS.greenPrimary} />
            <span style={{ fontWeight: 700, color: COLORS.blueDeep }}>
              Lovely! A flower blooms 🌸
            </span>
          </div>
        )}

        <p style={{ fontSize: 13, color: COLORS.mutedSlate, margin: 0 }}>
          🌿 {memories.zoneCounts.sign} signs grown
        </p>
      </div>
    </div>
  );
}
