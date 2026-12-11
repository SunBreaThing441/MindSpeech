import React from "react";
import { SIGN_REFERENCE } from "../../constants/signs";
import { COLORS, SoftShadow } from "../../constants/theme";

export function SignHintCard({ word }) {
  const hint = SIGN_REFERENCE[word];
  if (!hint) return null;
  return (
    <div
      style={{
        background: COLORS.surface,
        border: `1px solid ${COLORS.warmBorder}`,
        borderRadius: 16,
        padding: "10px 14px",
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        ...SoftShadow(),
      }}
    >
      <span style={{ fontSize: 20, lineHeight: 1 }}>🤟</span>
      <p style={{ margin: 0, fontSize: 13, color: COLORS.charcoal, lineHeight: 1.45 }}>
        {hint}
      </p>
    </div>
  );
}
