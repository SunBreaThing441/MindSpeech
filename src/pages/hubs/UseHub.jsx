import React from "react";
import { Keyboard, Hand, Eye, Image as ImageIcon, Users } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { useRouter } from "../../context/RouterContext";
import { BackBar } from "../../components/layout/BackBar";
import { Luma } from "../../components/companion/Luma";

export function UseHub() {
  const { profile, settings } = useAppState();
  const { back, push } = useRouter();

  const tiles = [
    { key: "text", label: "Type It", Icon: Keyboard, bg: COLORS.blueMist, accent: COLORS.blueDeep },
    { key: "sign", label: "Show Signs", Icon: Hand, bg: COLORS.greenMint, accent: COLORS.greenPrimary },
    { key: "morse", label: "Blink to Speak", Icon: Eye, bg: COLORS.warningSoft, accent: COLORS.blueDeep },
    { key: "pictures", label: "Pick a Picture", Icon: ImageIcon, bg: COLORS.warmSand, accent: COLORS.charcoal },
  ];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <BackBar title="Talk Right Now" onBack={back} />
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "0 16px" }}>
        <Luma
          mood="neutral"
          size={56}
          color={profile.lumaColor}
          form={profile.lumaForm}
          reduceMotion={settings.reduceMotion}
        />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 16px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {tiles.map(({ key, label, Icon, bg, accent }) => (
            <button
              key={key}
              onClick={() => push(`tool-${key}`)}
              style={{
                background: bg,
                borderRadius: 22,
                minHeight: 146,
                border: `1px solid ${COLORS.warmBorder}`,
                ...SoftShadow(),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                cursor: "pointer",
              }}
            >
              <Icon size={34} color={accent} />
              <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.charcoal }}>
                {label}
              </span>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <button
            onClick={() => push("tool-dual")}
            style={{
              width: "100%",
              minHeight: Math.max(56, settings.touchSize),
              borderRadius: 18,
              border: `1px solid ${COLORS.warmBorder}`,
              background: COLORS.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
              ...SoftShadow(),
            }}
          >
            <Users size={18} color={COLORS.bluePrimary} />
            <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.blueDeep }}>
              Dual-User Mode
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
