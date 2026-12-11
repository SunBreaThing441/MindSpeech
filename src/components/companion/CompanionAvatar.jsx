import React from "react";
import { AVATARS } from "../../constants/theme";

export function CompanionAvatar({
  which = "boy",
  mood = "neutral",
  size = 110,
  reduceMotion = false,
}) {
  const moodStyle = reduceMotion
    ? {}
    : {
        happy: { animation: "companionHappy 1s ease-in-out infinite" },
        excited: {
          animation: "companionExcited 0.9s ease-in-out infinite",
          filter: "drop-shadow(0 0 12px rgba(94, 140, 123, 0.5))",
        },
        sad: {
          animation: "companionSad 1.6s ease-in-out infinite",
          filter: "grayscale(0.2) opacity(0.85)",
        },
        teaching: { animation: "companionTeaching 1.3s ease-in-out infinite" },
        neutral: { animation: "companionIdle 2s ease-in-out infinite" },
      }[mood] || {};

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={AVATARS[which] || AVATARS.boy}
        alt={which === "boy" ? "Boy companion" : "Girl companion"}
        style={{ width: "100%", height: "100%", objectFit: "contain", ...moodStyle }}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );
}
