import React from "react";
import { TreeDeciduous } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { BackBar } from "../../components/layout/BackBar";
import { ZoneBadge } from "../../components/ui/ZoneBadge";

export function GardenHub() {
  const { memories } = useAppState();
  const { back, push } = useRouter();

  const zones = [
    {
      key: "sign",
      name: "Sign Language Garden",
      badge: "Hand Shapes",
      bg: COLORS.greenMint,
    },
    {
      key: "morse",
      name: "The Code Corner",
      badge: "Light Messages",
      bg: COLORS.blueMist,
    },
  ];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="The Gathering Glade" onBack={back} />
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 16px" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 14,
            background: COLORS.surface,
            border: `1px solid ${COLORS.warmBorder}`,
            borderRadius: 20,
            padding: 14,
            ...SoftShadow(),
          }}
        >
          <TreeDeciduous size={52} color={COLORS.greenPrimary} />
          <p style={{ fontSize: 14, fontWeight: 700, color: COLORS.blueDeep, margin: "6px 0 0" }}>
            The Memory Tree — {memories.orbs.length} memories grown
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {zones.map((z) => (
            <button
              key={z.key}
              onClick={() => push(`zone-${z.key}`)}
              style={{
                background: z.bg,
                borderRadius: 22,
                minHeight: 156,
                border: `1px solid ${COLORS.warmBorder}`,
                ...SoftShadow(),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: 12,
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: COLORS.charcoal,
                  textAlign: "center",
                }}
              >
                {z.name}
              </span>
              <ZoneBadge bg={COLORS.surface}>{z.badge}</ZoneBadge>
              <span style={{ fontSize: 12, color: COLORS.mutedSlate }}>
                {memories.zoneCounts[z.key] || 0} grown
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
