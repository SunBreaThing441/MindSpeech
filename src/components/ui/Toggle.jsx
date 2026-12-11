import React from "react";
import { COLORS } from "../../constants/theme";

export function Toggle({ on, onClick, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        background: "transparent",
        border: "none",
        padding: "10px 0",
        cursor: "pointer",
      }}
    >
      <span style={{ fontSize: 15, color: COLORS.charcoal, textAlign: "left" }}>{label}</span>
      <div
        style={{
          width: 48,
          height: 28,
          borderRadius: 14,
          background: on ? COLORS.greenPrimary : COLORS.warmSand,
          border: `1px solid ${on ? COLORS.greenPrimary : COLORS.warmBorder}`,
          position: "relative",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: COLORS.surface,
            position: "absolute",
            top: 2,
            left: on ? 22 : 2,
            transition: "left 150ms",
          }}
        />
      </div>
    </button>
  );
}
