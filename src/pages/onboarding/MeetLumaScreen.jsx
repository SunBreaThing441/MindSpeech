import React, { useState } from "react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { Luma } from "../../components/companion/Luma";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

export function MeetLumaScreen({ onNext }) {
  const { settings } = useAppState();
  const [excited, setExcited] = useState(false);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        padding: 24,
        background: `linear-gradient(180deg, ${COLORS.canvas} 0%, ${COLORS.blueMist} 100%)`,
      }}
    >
      <h1 style={{ fontSize: 30, fontWeight: 800, color: COLORS.blueDeep, margin: 0 }}>
        Hello, friend!
      </h1>
      <Luma
        mood={excited ? "excited" : "happy"}
        size={130}
        reduceMotion={settings.reduceMotion}
      />
      <div
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 22,
          padding: "14px 18px",
          maxWidth: 300,
          textAlign: "center",
          ...SoftShadow(),
        }}
      >
        <p style={{ margin: 0, fontSize: 17, color: COLORS.charcoal }}>
          I can&apos;t speak yet — but I have a garden. Will you help me grow it?
        </p>
      </div>
      <div style={{ width: "100%", maxWidth: 320 }}>
        <PrimaryButton
          bg={COLORS.bluePrimary}
          onClick={() => {
            setExcited(true);
            setTimeout(onNext, settings.reduceMotion ? 100 : 550);
          }}
        >
          I&apos;d love to!
        </PrimaryButton>
      </div>
    </div>
  );
}
