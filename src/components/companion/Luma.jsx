import React from "react";
import { COLORS } from "../../constants/theme";

export function Luma({
  mood = "neutral",
  size = 120,
  color = COLORS.luma,
  reduceMotion = false,
  accessory = null,
  form = "Blob",
}) {
  const anim = (name, dur, easing = "ease-in-out", iter = "infinite") =>
    reduceMotion ? {} : { animation: `${name} ${dur} ${easing} ${iter}` };

  const eyeColor = COLORS.blueDeep;
  const eyeOffsets = { Blob: 0, Bunny: 12, Bird: -16, Star: 14, Cloud: 8 };
  const ey = eyeOffsets[form] || 0;

  let eyes = null;
  let blush = null;
  let bubble = null;
  let particles = null;
  let bodyStyle = { ...anim("floatY", "3s") };
  let glowOpacity = 0.5;
  let crown = null;

  if (mood === "happy") {
    eyes = (
      <>
        <path d={`M68 ${92 + ey} q10 -12 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d={`M112 ${92 + ey} q10 -12 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
      </>
    );
    blush = (
      <>
        <circle cx="62" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.7" />
        <circle cx="138" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.7" />
      </>
    );
    bodyStyle = { ...anim("hop", "1.1s", "ease-in-out", 3) };
    glowOpacity = 0.65;
  } else if (mood === "excited") {
    eyes = (
      <>
        <circle cx="78" cy={92 + ey} r="9" fill="#FFFFFF" stroke={eyeColor} strokeWidth="3" />
        <circle cx="122" cy={92 + ey} r="9" fill="#FFFFFF" stroke={eyeColor} strokeWidth="3" />
      </>
    );
    blush = (
      <>
        <circle cx="62" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.85" />
        <circle cx="138" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.85" />
      </>
    );
    bodyStyle = { ...anim("bigBounce", "1s", "ease-out", 1) };
    glowOpacity = 0.8;
    particles = Array.from({ length: 10 }).map((_, i) => {
      const angle = (i / 10) * Math.PI * 2;
      const r = 70;
      const x = 100 + Math.cos(angle) * r;
      const y = 100 + Math.sin(angle) * r;
      const sparkColors = [COLORS.bluePrimary, COLORS.greenPrimary, COLORS.warning, COLORS.greenSage];
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="4"
          fill={sparkColors[i % sparkColors.length]}
          style={
            reduceMotion
              ? { opacity: 0.7 }
              : { animation: `sparklePop 1.1s ease-out ${i * 0.06}s infinite` }
          }
        />
      );
    });
  } else if (mood === "sad") {
    eyes = (
      <>
        <path d={`M68 ${96 + ey} q10 10 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d={`M112 ${96 + ey} q10 10 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
      </>
    );
    bodyStyle = { transform: "translateY(6px)", ...anim("shiver", "2.6s") };
    glowOpacity = 0.3;
    bubble = (
      <g style={{ animation: reduceMotion ? "none" : "floatY 3s ease-in-out infinite" }}>
        <ellipse cx="150" cy="40" rx="20" ry="14" fill="#FFFFFF" stroke={COLORS.warmBorder} strokeWidth="2" />
        <text x="150" y="46" textAnchor="middle" fontSize="16" fill={eyeColor} fontFamily="inherit">
          ...
        </text>
      </g>
    );
  } else if (mood === "sleepy") {
    eyes = (
      <>
        <rect x="64" y={90 + ey} width="24" height="4" rx="2" fill={eyeColor} />
        <rect x="108" y={90 + ey} width="24" height="4" rx="2" fill={eyeColor} />
      </>
    );
    bodyStyle = { ...anim("breathe", "8s") };
    glowOpacity = 0.3;
    bubble = (
      <text
        x="150"
        y="36"
        textAnchor="middle"
        fontSize="18"
        fill={COLORS.bluePrimary}
        fontFamily="inherit"
        style={{ animation: reduceMotion ? "none" : "floatY 2.4s ease-in-out infinite" }}
      >
        Zzz
      </text>
    );
  } else if (mood === "proud") {
    eyes = (
      <>
        <path d={`M68 ${92 + ey} q10 -10 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d={`M112 ${92 + ey} q10 -10 20 0`} stroke={eyeColor} strokeWidth="5" strokeLinecap="round" fill="none" />
      </>
    );
    blush = (
      <>
        <circle cx="62" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.7" />
        <circle cx="138" cy={108 + ey} r="7" fill="#F2B6C6" opacity="0.7" />
      </>
    );
    bodyStyle = { transform: "translateY(-4px)", ...anim("floatY", "3s") };
    glowOpacity = 0.75;
    crown = (
      <path
        d="M85 48 q15 -14 30 0 q-15 6 -30 0 z"
        fill={COLORS.greenSage}
        stroke={COLORS.greenPrimary}
        strokeWidth="1.5"
      />
    );
  } else if (mood === "teaching") {
    eyes = (
      <>
        <ellipse cx="78" cy={92 + ey} rx="7" ry="9" fill={eyeColor} />
        <ellipse cx="122" cy={92 + ey} rx="7" ry="9" fill={eyeColor} />
      </>
    );
    bodyStyle = { ...anim("wiggle", "2.4s") };
    glowOpacity = 0.6;
  } else {
    eyes = (
      <>
        <ellipse cx="78" cy={92 + ey} rx="6" ry="8" fill={eyeColor} />
        <ellipse cx="122" cy={92 + ey} rx="6" ry="8" fill={eyeColor} />
      </>
    );
  }

  let bodyParts = null;
  if (form === "Bunny") {
    bodyParts = (
      <>
        <ellipse cx="72" cy="42" rx="14" ry="34" fill={color} opacity="0.9" />
        <ellipse cx="128" cy="42" rx="14" ry="34" fill={color} opacity="0.9" />
        <ellipse cx="72" cy="42" rx="8" ry="22" fill="#F2B6C6" opacity="0.4" />
        <ellipse cx="128" cy="42" rx="8" ry="22" fill="#F2B6C6" opacity="0.4" />
        <ellipse cx="100" cy="128" rx="70" ry="60" fill={color} opacity="0.95" />
      </>
    );
  } else if (form === "Bird") {
    bodyParts = (
      <>
        <ellipse cx="36" cy="120" rx="30" ry="13" fill={color} opacity="0.8" transform="rotate(-22 36 120)" />
        <ellipse cx="164" cy="120" rx="30" ry="13" fill={color} opacity="0.8" transform="rotate(22 164 120)" />
        <ellipse cx="100" cy="132" rx="62" ry="54" fill={color} opacity="0.95" />
        <ellipse cx="100" cy="76" rx="32" ry="28" fill={color} opacity="0.9" />
        <polygon points="100,87 118,97 100,103" fill={COLORS.warning} opacity="0.9" />
      </>
    );
  } else if (form === "Star") {
    bodyParts = (
      <path
        d="M100,50 L116,95 L163,95 L127,122 L141,168 L100,143 L59,168 L73,122 L37,95 L84,95 Z"
        fill={color}
        opacity="0.95"
      />
    );
  } else if (form === "Cloud") {
    bodyParts = (
      <>
        <circle cx="100" cy="138" r="50" fill={color} opacity="0.95" />
        <circle cx="57" cy="120" r="32" fill={color} opacity="0.93" />
        <circle cx="100" cy="98" r="35" fill={color} opacity="0.93" />
        <circle cx="143" cy="114" r="30" fill={color} opacity="0.93" />
      </>
    );
  } else {
    bodyParts = (
      <>
        <ellipse cx="100" cy="125" rx="78" ry="68" fill={color} opacity="0.95" />
        <ellipse cx="78" cy="78" rx="20" ry="16" fill={color} opacity="0.9" />
        <ellipse cx="124" cy="76" rx="16" ry="13" fill={color} opacity="0.9" />
      </>
    );
  }

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div
        style={{
          position: "absolute",
          inset: -size * 0.18,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.blueMist} 0%, transparent 70%)`,
          opacity: glowOpacity,
          ...anim("breathe", "4s"),
        }}
      />
      <div style={{ position: "relative", width: "100%", height: "100%", ...bodyStyle }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          {bodyParts}
          {crown}
          {eyes}
          {blush}
          {bubble}
          {accessory}
        </svg>
        {particles && (
          <svg
            viewBox="0 0 200 200"
            width="100%"
            height="100%"
            style={{ position: "absolute", inset: 0 }}
          >
            {particles}
          </svg>
        )}
      </div>
    </div>
  );
}
