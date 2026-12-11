export const COLORS = {
  // Soft Blues (Trust, Focus & Clarity)
  bluePrimary: "#4A7C9B",
  blueDeep: "#2C4A5E",
  blueMist: "#E8F1F5",

  // Muted Greens (Inclusion, Calm & Confirmation)
  greenPrimary: "#5E8C7B",
  greenSage: "#8FB3A5",
  greenMint: "#EDF4F1",

  // Warm Neutrals (Humanity & Comfort)
  canvas: "#F9F7F4",
  surface: "#FFFFFF",
  warmSand: "#EFECE6",
  charcoal: "#1F2933",
  mutedSlate: "#52606D",
  warmBorder: "#E2DDD5",

  // Semantic Status
  live: "#5E8C7B",
  processing: "#4A7C9B",
  warning: "#D99B43",
  warningSoft: "#FBF3E4",
  alert: "#C85A53",
  alertSoft: "#FCECEB",

  // Legacy-friendly aliases for Luma & dark plum focus scenes
  cream: "#F9F7F4",
  sky: "#E8F1F5",
  mint: "#EDF4F1",
  sun: "#FBF3E4",
  coral: "#FCECEB",
  success: "#EDF4F1",
  cta: "#4A7C9B",
  text: "#1F2933",
  secondary: "#52606D",
  luma: "#C5CAE9",
  plum: "#1E2D3B",
};

export const LUMA_SWATCHES = [
  { name: "Mist Blue", hex: "#9EC2D6" },
  { name: "Soft Sage", hex: "#8FB3A5" },
  { name: "Slate Sky", hex: "#6F9CB8" },
  { name: "Calm Teal", hex: "#5E8C7B" },
  { name: "Lavender Dream", hex: "#B9C0E0" },
  { name: "Warm Sand", hex: "#DFD3BF" },
  { name: "Amber Glow", hex: "#E5B975" },
  { name: "Terracotta Soft", hex: "#D98A84" },
];

export const LUMA_FORMS = ["Blob", "Bunny", "Bird", "Star", "Cloud"];

export const FORM_ICONS = {
  Blob: "✦",
  Bunny: "🐰",
  Bird: "🐦",
  Star: "⭐",
  Cloud: "☁️",
};

export const AVATARS = {
  boy: "/avatars/boy.png",
  girl: "/avatars/girl.png",
};

export function SoftShadow(extra = {}) {
  return {
    boxShadow: "0 4px 16px rgba(31, 41, 51, 0.06)",
    ...extra,
  };
}
