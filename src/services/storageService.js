const STORAGE_KEY = "MindSpeech_state_v1";
export const SCHEMA_VERSION = 1;

export function createDefaultState() {
  return {
    version: SCHEMA_VERSION,
    onboardingComplete: false,
    profile: {
      name: "",
      lumaColor: "#9EC2D6",
      lumaForm: "Blob",
    },
    memories: {
      recentPhrases: [],
      orbs: [],
      sessions: [],
      zoneCounts: {
        sign: 0,
        morse: 0,
      },
    },
    settings: {
      reduceMotion: false,
      highContrast: false,
      dyslexia: false,
      fontScale: "normal",
      touchSize: 60,
      colorBlind: false,
      grid: "3x3",
      speechEnabled: true,
      autoTranslate: true,
      hapticFeedback: true,
      familyAccess: false,
      therapistAccess: false,
    },
  };
}

function isObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function sanitizeState(raw) {
  const defaults = createDefaultState();
  if (!isObject(raw)) return defaults;

  const profile = isObject(raw.profile) ? raw.profile : {};
  const memories = isObject(raw.memories) ? raw.memories : {};
  const zoneCounts = isObject(memories.zoneCounts) ? memories.zoneCounts : {};
  const settings = isObject(raw.settings) ? raw.settings : {};

  const validTouch = [60, 72, 84].includes(settings.touchSize)
    ? settings.touchSize
    : defaults.settings.touchSize;
  const validFontScale = ["normal", "large", "xl"].includes(settings.fontScale)
    ? settings.fontScale
    : defaults.settings.fontScale;
  const validGrid = ["3x3", "4x4", "5x5"].includes(settings.grid)
    ? settings.grid
    : defaults.settings.grid;

  return {
    version: SCHEMA_VERSION,
    onboardingComplete: Boolean(raw.onboardingComplete),
    profile: {
      name: typeof profile.name === "string" ? profile.name : defaults.profile.name,
      lumaColor:
        typeof profile.lumaColor === "string"
          ? profile.lumaColor
          : defaults.profile.lumaColor,
      lumaForm:
        typeof profile.lumaForm === "string"
          ? profile.lumaForm
          : defaults.profile.lumaForm,
    },
    memories: {
      recentPhrases: Array.isArray(memories.recentPhrases)
        ? memories.recentPhrases.filter((x) => typeof x === "string").slice(0, 5)
        : [],
      orbs: Array.isArray(memories.orbs)
        ? memories.orbs.filter(
            (o) => isObject(o) && typeof o.id === "string" && typeof o.text === "string"
          )
        : [],
      sessions: Array.isArray(memories.sessions)
        ? memories.sessions.filter(
            (s) => isObject(s) && typeof s.id === "string"
          )
        : [],
      zoneCounts: {
        sign: Number.isFinite(zoneCounts.sign) ? Math.max(0, zoneCounts.sign) : 0,
        morse: Number.isFinite(zoneCounts.morse) ? Math.max(0, zoneCounts.morse) : 0,
      },
    },
    settings: {
      reduceMotion: Boolean(settings.reduceMotion),
      highContrast: Boolean(settings.highContrast),
      dyslexia: Boolean(settings.dyslexia),
      fontScale: validFontScale,
      touchSize: validTouch,
      colorBlind: Boolean(settings.colorBlind),
      grid: validGrid,
      speechEnabled:
        typeof settings.speechEnabled === "boolean"
          ? settings.speechEnabled
          : defaults.settings.speechEnabled,
      autoTranslate:
        typeof settings.autoTranslate === "boolean"
          ? settings.autoTranslate
          : defaults.settings.autoTranslate,
      hapticFeedback:
        typeof settings.hapticFeedback === "boolean"
          ? settings.hapticFeedback
          : defaults.settings.hapticFeedback,
      familyAccess: Boolean(settings.familyAccess),
      therapistAccess: Boolean(settings.therapistAccess),
    },
  };
}

export function loadState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return createDefaultState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
    return true;
  } catch {
    return false;
  }
}

export function clearAllData() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage removal errors in restricted environments
  }
  return createDefaultState();
}
