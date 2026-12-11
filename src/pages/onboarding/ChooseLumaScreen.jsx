import React from "react";
import {
  COLORS,
  LUMA_SWATCHES,
  LUMA_FORMS,
  FORM_ICONS,
  SoftShadow,
} from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { Luma } from "../../components/companion/Luma";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

export function ChooseLumaScreen({ onDone }) {
  const { profile, updateProfile, completeOnboarding, settings } = useAppState();
  const { lumaColor, lumaForm } = profile;

  const handleFinish = () => {
    completeOnboarding();
    onDone();
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: 24, gap: 16 }}>
      <h1
        style={{
          fontSize: 26,
          fontWeight: 800,
          color: COLORS.blueDeep,
          margin: 0,
          textAlign: "center",
        }}
      >
        Make Luma yours!
      </h1>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Luma
          mood="happy"
          size={120}
          color={lumaColor}
          form={lumaForm}
          reduceMotion={settings.reduceMotion}
        />
      </div>
      <p style={{ fontSize: 14, color: COLORS.mutedSlate, margin: 0 }}>Color</p>
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
        {LUMA_SWATCHES.map((s) => (
          <button
            key={s.name}
            onClick={() => updateProfile({ lumaColor: s.hex })}
            aria-label={s.name}
            title={s.name}
            style={{
              minWidth: 44,
              width: 44,
              height: 44,
              borderRadius: "50%",
              border:
                lumaColor === s.hex
                  ? `3px solid ${COLORS.blueDeep}`
                  : `1px solid ${COLORS.warmBorder}`,
              background: s.hex,
              flexShrink: 0,
              transform: lumaColor === s.hex ? "scale(1.08)" : "scale(1)",
              cursor: "pointer",
            }}
          />
        ))}
      </div>
      <p style={{ fontSize: 14, color: COLORS.mutedSlate, margin: 0 }}>Form</p>
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
        {LUMA_FORMS.map((f) => (
          <button
            key={f}
            onClick={() => updateProfile({ lumaForm: f })}
            style={{
              minWidth: 76,
              height: 76,
              borderRadius: 20,
              border:
                lumaForm === f
                  ? `2px solid ${COLORS.greenPrimary}`
                  : `1px solid ${COLORS.warmBorder}`,
              background: lumaForm === f ? COLORS.greenMint : COLORS.surface,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              fontSize: 12,
              fontWeight: 700,
              color: COLORS.charcoal,
              ...SoftShadow(),
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: 22 }}>{FORM_ICONS[f]}</span>
            {f}
          </button>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <PrimaryButton bg={COLORS.greenPrimary} onClick={handleFinish}>
        Start Growing!
      </PrimaryButton>
    </div>
  );
}
