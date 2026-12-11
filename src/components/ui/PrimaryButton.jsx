import React from "react";
import { COLORS, SoftShadow } from "../../constants/theme";

export function PrimaryButton({
  children,
  onClick,
  bg = COLORS.bluePrimary,
  textColor,
  full = true,
  minHeight = 60,
  disabled = false,
}) {
  const isDarkBg =
    bg === COLORS.bluePrimary || bg === COLORS.blueDeep || bg === COLORS.greenPrimary;
  const resolvedText = textColor || (isDarkBg ? "#FFFFFF" : COLORS.charcoal);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: bg,
        color: resolvedText,
        fontWeight: 700,
        fontSize: 18,
        borderRadius: 20,
        minHeight,
        width: full ? "100%" : "auto",
        padding: "12px 24px",
        border: `1px solid ${isDarkBg ? "transparent" : COLORS.warmBorder}`,
        ...SoftShadow(),
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "default" : "pointer",
        transition: "transform 120ms ease",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}
      onMouseDown={(e) => {
        if (!disabled) e.currentTarget.style.transform = "scale(0.97)";
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {children}
    </button>
  );
}
