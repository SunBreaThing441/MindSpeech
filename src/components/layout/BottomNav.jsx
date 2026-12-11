import React from "react";
import { Home, MessageCircle, Map as MapIcon, TreeDeciduous, User } from "lucide-react";
import { COLORS } from "../../constants/theme";

export function BottomNav({ active, onNav, touchSize = 60 }) {
  const items = [
    { key: "home", label: "Home", Icon: Home },
    { key: "use-hub", label: "Talk", Icon: MessageCircle },
    { key: "garden-hub", label: "Garden", Icon: MapIcon },
    { key: "memory-tree", label: "Memories", Icon: TreeDeciduous },
    { key: "profile", label: "Profile", Icon: User },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "space-around",
        padding: "8px 4px",
        background: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(10px)",
        borderTop: `1px solid ${COLORS.warmBorder}`,
        zIndex: 15,
      }}
    >
      {items.map(({ key, label, Icon }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            onClick={() => onNav(key)}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              minWidth: Math.min(touchSize, 72),
              minHeight: touchSize,
              borderRadius: 14,
              border: "none",
              background: isActive ? COLORS.blueMist : "transparent",
              color: isActive ? COLORS.blueDeep : COLORS.mutedSlate,
              cursor: "pointer",
              padding: "4px 6px",
            }}
          >
            <Icon size={20} color={isActive ? COLORS.blueDeep : COLORS.mutedSlate} />
            <span style={{ fontSize: 11, fontWeight: 700 }}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
