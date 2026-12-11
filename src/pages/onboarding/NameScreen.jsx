import React from "react";
import { Star, Heart, Sun, Moon, Flower2 } from "lucide-react";
import { COLORS, SoftShadow } from "../../constants/theme";
import { useAppState } from "../../context/AppStateContext";
import { Luma } from "../../components/companion/Luma";
import { PrimaryButton } from "../../components/ui/PrimaryButton";

const SYMBOLS = [
  { Icon: Star, label: "Star" },
  { Icon: Heart, label: "Heart" },
  { Icon: Sun, label: "Sun" },
  { Icon: Moon, label: "Moon" },
  { Icon: Flower2, label: "Flower" },
];

export function NameScreen({ onNext }) {
  const { profile, updateProfile, settings } = useAppState();
  const name = profile.name;

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: 24, gap: 16 }}>
      <Luma mood="happy" size={70} color={profile.lumaColor} form={profile.lumaForm} reduceMotion={settings.reduceMotion} />
      <div
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.warmBorder}`,
          borderRadius: 18,
          padding: "10px 16px",
          alignSelf: "flex-start",
          ...SoftShadow(),
        }}
      >
        <p style={{ margin: 0, fontSize: 16, color: COLORS.charcoal }}>
          What should I call you?
        </p>
      </div>
      <input
        value={name}
        onChange={(e) => updateProfile({ name: e.target.value })}
        placeholder="Your name"
        aria-label="Your name"
        style={{
          height: 56,
          borderRadius: 16,
          border: `2px solid ${COLORS.warmBorder}`,
          padding: "0 18px",
          fontSize: 18,
          color: COLORS.charcoal,
          background: COLORS.surface,
          outline: "none",
        }}
      />
      <p style={{ fontSize: 14, color: COLORS.mutedSlate, margin: "4px 0 0" }}>
        You can also use a symbol!
      </p>
      <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
        {SYMBOLS.map(({ Icon, label }) => (
          <button
            key={label}
            onClick={() => updateProfile({ name: label })}
            aria-label={label}
            style={{
              minWidth: 60,
              height: 60,
              borderRadius: 18,
              border: `1px solid ${name === label ? COLORS.bluePrimary : COLORS.warmBorder}`,
              background: name === label ? COLORS.blueMist : COLORS.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              ...SoftShadow(),
            }}
          >
            <Icon size={26} color={COLORS.blueDeep} />
          </button>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <PrimaryButton
        bg={COLORS.bluePrimary}
        onClick={() => {
          if (!name.trim()) updateProfile({ name: "Friend" });
          onNext();
        }}
      >
        Next
      </PrimaryButton>
    </div>
  );
}
