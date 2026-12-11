import React from "react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { Luma } from "./Luma";
import { PrimaryButton } from "../ui/PrimaryButton";

export function LumaMenuSheet({ onClose, lumaColor, lumaForm, reduceMotion }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(31, 41, 51, 0.35)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 30,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sv-fade-in"
        style={{
          width: "100%",
          background: COLORS.canvas,
          borderTop: `1px solid ${COLORS.warmBorder}`,
          borderRadius: "28px 28px 0 0",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          ...SoftShadow(),
        }}
      >
        <Luma
          mood="happy"
          size={90}
          color={lumaColor}
          form={lumaForm}
          reduceMotion={reduceMotion}
        />
        <p style={{ fontSize: 16, fontWeight: 700, color: COLORS.charcoal, textAlign: "center", margin: 0 }}>
          I&apos;m always here if you need me.
        </p>
        <p style={{ fontSize: 12, color: COLORS.mutedSlate, textAlign: "center", margin: 0 }}>
          100% on-device · MindSpeech Inclusive Communication
        </p>
        <PrimaryButton onClick={onClose} full={false} bg={COLORS.blueMist}>
          Okay!
        </PrimaryButton>
      </div>
    </div>
  );
}
