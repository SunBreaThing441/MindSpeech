import React from "react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { Luma } from "./Luma";

export function FloatingLumaButton({ onClick, lumaColor, lumaForm, reduceMotion }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open Luma companion menu"
      style={{
        position: "absolute",
        right: 14,
        bottom: 90,
        width: 56,
        height: 56,
        borderRadius: "50%",
        border: `1px solid ${COLORS.warmBorder}`,
        background: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(8px)",
        ...SoftShadow(),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 4,
        cursor: "pointer",
        zIndex: 20,
      }}
    >
      <Luma
        mood="neutral"
        size={42}
        color={lumaColor}
        form={lumaForm}
        reduceMotion={reduceMotion}
      />
    </button>
  );
}
