import React from "react";
import { ArrowLeft } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";

export function BackBar({ title, onBack, accent = COLORS.blueDeep, dark = false }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "16px 16px 10px",
      }}
    >
      <button
        onClick={onBack}
        aria-label="Go back"
        style={{
          width: 44,
          height: 44,
          borderRadius: 16,
          border: dark ? "1px solid rgba(255,255,255,0.22)" : `1px solid ${COLORS.warmBorder}`,
          background: dark ? "rgba(255,255,255,0.12)" : COLORS.surface,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          ...(dark ? {} : SoftShadow()),
        }}
      >
        <ArrowLeft size={20} color={dark ? "#FFFFFF" : COLORS.blueDeep} />
      </button>
      <h1
        style={{
          fontSize: 21,
          fontWeight: 800,
          color: dark ? "#FFFFFF" : accent,
          margin: 0,
        }}
      >
        {title}
      </h1>
    </div>
  );
}
