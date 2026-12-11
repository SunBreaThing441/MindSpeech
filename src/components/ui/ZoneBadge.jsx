import React from "react";
import { COLORS } from "../../constants/theme";

export function ZoneBadge({ children, bg = COLORS.blueMist }) {
  return (
    <span
      style={{
        background: bg,
        color: COLORS.blueDeep,
        border: `1px solid ${COLORS.warmBorder}`,
        fontSize: 12,
        fontWeight: 700,
        padding: "4px 12px",
        borderRadius: 999,
      }}
    >
      {children}
    </span>
  );
}
