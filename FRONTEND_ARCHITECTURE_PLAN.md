# Silent Voice — Frontend Architecture & Rebuild Plan

> **Scope & Privacy Guarantee:** `The-Silent-Voice` is a 100% client-side, on-device React + Vite AAC application with **no remote backend, no API server, and no external telemetry**. All user data, camera streams, speech synthesis/recognition, and ML inference remain strictly on the user's device. This rebuild upgrades transient React state to versioned `localStorage` persistence and modularizes the 1,485-line `src/App.jsx` monolith without altering core ML assets or inference math.

---

## 1. Immutable Assets & Constraints (Do Not Modify)

During Phase 2 implementation, the following files and blocks **must remain untouched**:

| Asset / File | Reason |
|---|---|
| `public/model.tflite` | TFLite sign model binary |
| `public/sign_to_prediction_index_map.json` | 250-class ASL label-to-index map |
| `index.html` (`<script>` tags for `@tensorflow/tfjs-core`, `@tensorflow/tfjs-backend-cpu`, `@tensorflow/tfjs-tflite`) | Required global script loading because `tfjs-tflite`'s bundler ESM build is broken |
| `src/sign/landmarks.js` | MediaPipe Face (468) + Left Hand (21) + Pose (33) + Right Hand (21) = 543-point landmark extraction & handedness swap |
| `src/sign/signModel.js` | TFLite model loader, `(1, 543, 3)` tensor formatting, `softmaxIfNeeded`, and frame-probability averaging |

*(Note: `src/sign/useSignDetector.js` is preserved intact as the ML capture hook, or wrapped at the UI layer if needed without modifying its core capture/prediction math.)*

---

## 2. Current Codebase Audit

### 2.1 Tech Stack (`package.json`)
- **Runtime dependencies:** `react` (`latest`), `react-dom` (`latest`), `lucide-react` (`latest`), `@mediapipe/tasks-vision` (`latest`).
- **Build tooling:** `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss` (`src/index.css` currently contains only `@import "tailwindcss";`).
- **Routing:** Currently handled via a custom `nav` string array inside `SilentVoiceApp` (`src/App.jsx`), with no URL synchronization or route guards.

### 2.2 Complete Screen, Tool, Zone & State Inventory (`src/App.jsx`)

| Category | Current Route Key | Current Component | Core Capabilities & Gaps Observed |
|---|---|---|---|
| **Onboarding** | `splash`, `onboarding-meet`, `onboarding-name`, `onboarding-choose` | `SplashScreen`, `MeetLumaScreen`, `NameScreen`, `ChooseLumaScreen` | Timed 1.8s splash reveal, Luma intro, text/symbol name entry, Luma color (`LUMA_SWATCHES`, 8 options) & form (`LUMA_FORMS`: Blob, Bunny, Bird, Star, Cloud) picker. Not persisted across reloads. |
| **Core Hubs** | `home`, `use-hub`, `garden-hub` | `HomeScreen`, `UseHub`, `GardenHub` | `HomeScreen` displays rotating Luma speech bubbles, primary CTAs, and `recentPhrases` (max 5). `UseHub` links to 4 tools + Dual-User Mode. `GardenHub` links to 2 practice zones + total memory count. |
| **Tool: Text → Voice** | `tool-text` | `TextToVoiceTool` | Free-text `<textarea>`, "Slow repeat" toggle (`rate: 0.7` vs `1`), Web Speech `speak()`, logs phrase to `recentPhrases` & `orbs` (`zone: "Speaking"`). |
| **Tool: Sign Language** | `tool-sign` | `SignLanguageTool` | Dual tab: `sign-to-voice` (uses `useCamera()` + `SignHintCard`, currently **unwired** from `useSignDetector`) and `voice-to-sign` (Web `SpeechRecognition`, matches `SIGN_WORDS`, fallback grid to tap & speak `SIGN_WORDS`). |
| **Tool: Blink / Morse** | `tool-morse` | `EyeBlinkMorseTool` | Dark plum theme (`#2C1F3D`), optional `useCamera()` preview, manual `• Dot` / `— Dash` buttons, `MORSE_MAP` letter decoder, Web Speech output (`zone: "Codes"`). |
| **Tool: Picture Board** | `tool-pictures` | `PicturesToVoiceTool` | 3x3-styled grid of 6 symbol cards (`Water`, `Happy`, `Love`, `Help`, `More`, `Rest`), speaks on tap (`zone: "Symbols"`). Does not yet read `settings.grid` (`3x3`, `4x4`, `5x5`) or `settings.colorBlind`. |
| **Tool: Dual-User** | `tool-dual` | `DualUserMode` | Side-by-side Person A (`COLORS.sky`) and Person B (`COLORS.mint`) textareas + `speak()` buttons separated by `<Luma>`. Does not receive user's `lumaColor`/`lumaForm` or log to memories. |
| **Zone: Sign Practice** | `zone-sign` | `SignLanguageZone` | Cycles through `SIGN_WORDS` with `SignHintCard`, `CompanionAvatar` (`girl`), `useCamera()`, and self-reported `"I practiced this!"` button (`zoneCounts.sign`, `zone: "Speaking"`). Currently **unwired** from `useSignDetector`. |
| **Zone: Morse Practice** | `zone-morse` | `MorseCodeZone` | Targets `["E", "S", "O", "A"]`, timed visual blink demo (`playDemo`), optional `useCamera()`, manual `• Dot`/`— Dash` validation (`zoneCounts.morse`, `zone: "Codes"`). |
| **Memory Tree** | `memory-tree` | `MemoryTreeScreen` | Displays `orbs` (`{ id, text, zone }`) with filter pills (`All`, `Speaking`, `Symbols`, `Codes`) and tap-to-replay via `speak()`. |
| **Settings & Luma Sheet** | `settings`, overlay | `SettingsScreen`, `LumaMenuSheet` | Controls `reduceMotion`, `highContrast`, `dyslexia`, `touchSize` (`60`/`72`/`84`), `colorBlind`, `grid` (`3x3`/`4x4`/`5x5`), `familyAccess`, `therapistAccess`. **"Pack up my garden (delete data)" button has no `onClick` handler.** |

### 2.3 Key Architectural Gaps Identified
1. **Zero Persistence:** Refreshing the browser erases onboarding (`name`, `lumaColor`, `lumaForm`), `recentPhrases`, `orbs`, `zoneCounts`, and `settings`.
2. **1,485-Line Monolith:** Design tokens, CSS keyframes (`GLOBAL_CSS`), Web Speech helper, companion SVG/avatars, hooks (`useCamera`), 15 screens, and router all live inside `src/App.jsx`.
3. **Unwired CV Pipeline:** `src/sign/useSignDetector.js` (`captureAndPredict`, `cancel`) is never imported anywhere in `src/App.jsx`.
4. **Partially Wired Accessibility & Privacy Controls:**
   - `settings.dyslexia` and `settings.reduceMotion` work on the root wrapper, and `settings.touchSize` only affects `BottomNav` (not tool action buttons).
   - `settings.highContrast` only changes base text color (`#262626`) without adjusting surface contrast/borders.
   - `settings.colorBlind` and `settings.grid` are stored in state but not consumed by `PicturesToVoiceTool` or `MemoryTreeScreen`.
   - The "Pack up my garden (delete data)" button in `SettingsScreen` is a non-functional stub.
5. **Layout & Navigation Gaps:**
   - Fixed `height: 760` phone-frame container can clip content or allow the `position: absolute` `BottomNav` (and `FloatingLumaButton`) to overlap bottom content on `HomeScreen` / `MemoryTreeScreen` without dedicated bottom padding.
   - No route guards (no persistence-aware skip past onboarding for returning users, no fallback for invalid route keys, no automatic camera teardown guard if navigated away mid-capture).

---

## 3. Proposed Modular Folder Structure

```text
src/
├── main.jsx                         # React root mount (unchanged entry)
├── App.jsx                          # Composes Providers + AppRouter + Shell layout
├── index.css                        # Tailwind + global keyframes + accessibility CSS vars
├── constants/
│   ├── theme.js                     # COLORS, LUMA_SWATCHES, LUMA_FORMS, FORM_ICONS, SoftShadow
│   ├── signs.js                     # SIGN_WORDS, WORD_TO_LABEL, SIGN_REFERENCE
│   ├── morse.js                     # MORSE_MAP, PRACTICE_LETTERS, REVERSE_MORSE_MAP
│   └── pictures.js                  # Symbol catalog (expanded for 3x3 / 4x4 / 5x5 grid settings)
├── services/
│   ├── storageService.js            # Versioned localStorage persistence, validation & full wipe
│   └── speechService.js             # Web Speech Synthesis (speak, cancelSpeech) & Recognition wrapper
├── context/
│   ├── AppStateContext.jsx          # Profile, memories (orbs, recentPhrases, zoneCounts), settings, actions
│   └── RouterContext.jsx            # Protected navigation stack, URL hash sync, route guards
├── hooks/
│   └── useCamera.js                 # Extracted & hardened getUserMedia hook (stream cleanup on route exit)
├── sign/                            # [PRESERVED] Core on-device CV & TFLite pipeline
│   ├── landmarks.js                 # UNTOUCHED
│   ├── signModel.js                 # UNTOUCHED
│   └── useSignDetector.js           # UNTOUCHED (consumed by SignLanguageTool & SignLanguageZone)
├── components/
│   ├── companion/
│   │   ├── Luma.jsx                 # SVG/CSS Luma companion (all 5 forms & moods)
│   │   ├── CompanionAvatar.jsx      # Boy/girl PNG companions
│   │   ├── FloatingLumaButton.jsx   # Quick-access FAB
│   │   └── LumaMenuSheet.jsx        # Bottom-sheet modal
│   ├── layout/
│   │   ├── AppShell.jsx             # Responsive frame + accessibility class bindings + safe bottom padding
│   │   ├── BackBar.jsx              # Shared header back bar
│   │   └── BottomNav.jsx            # Tab bar respecting touchSize & active route
│   └── ui/
│       ├── PrimaryButton.jsx        # Tactile CTA button respecting touchSize
│       ├── Toggle.jsx               # Accessible switch (role="switch", aria-checked)
│       ├── ZoneBadge.jsx            # Pill badge
│       ├── CameraPane.jsx           # Video preview + status overlays + optional scan progress
│       └── SignHintCard.jsx         # ASL reference card
└── pages/
    ├── onboarding/
    │   ├── SplashScreen.jsx
    │   ├── MeetLumaScreen.jsx
    │   ├── NameScreen.jsx
    │   └── ChooseLumaScreen.jsx
    ├── hubs/
    │   ├── HomeScreen.jsx
    │   ├── UseHub.jsx
    │   └── GardenHub.jsx
    ├── tools/
    │   ├── TextToVoiceTool.jsx
    │   ├── SignLanguageTool.jsx     # Integrates useSignDetector + Voice->Sign + manual fallback
    │   ├── EyeBlinkMorseTool.jsx
    │   ├── PicturesToVoiceTool.jsx  # Consumes settings.grid & settings.colorBlind
    │   └── DualUserMode.jsx         # Receives lumaColor/lumaForm + optional memory logging
    ├── zones/
    │   ├── SignLanguageZone.jsx     # Integrates useSignDetector + self-paced practice fallback
    │   └── MorseCodeZone.jsx
    ├── MemoryTreeScreen.jsx
    └── SettingsScreen.jsx           # Wires "Pack up my garden" confirmation + wipe
```

---

## 4. Local Persistence Design (`src/services/storageService.js`)

All data stays strictly inside `window.localStorage` under a single versioned namespace so schema updates never break existing users and a single action can cleanly erase all personal data.

### 4.1 Storage Keys & Schema (`SCHEMA_VERSION = 1`)
- Key: `silent_voice_state_v1`
- Persisted payload shape:
  ```js
  {
    version: 1,
    onboardingComplete: false,
    profile: {
      name: "",
      lumaColor: "#C5CAE9",
      lumaForm: "Blob",
    },
    memories: {
      recentPhrases: [], // capped at 5 unique most-recent strings
      orbs: [],          // [{ id, text, zone, createdAt }]
      zoneCounts: { sign: 0, morse: 0 },
    },
    settings: {
      reduceMotion: false,
      highContrast: false,
      dyslexia: false,
      touchSize: 60,
      colorBlind: false,
      grid: "3x3",
      familyAccess: false,
      therapistAccess: false,
    },
  }
  ```

### 4.2 `storageService.js` API & Resilience
- `loadState()`: Reads `localStorage.getItem("silent_voice_state_v1")`, safely `JSON.parse`s inside `try/catch`, validates field types/defaults (merging missing keys with `DEFAULT_STATE` so partial or corrupted payloads never crash the app), and returns a clean state object.
- `saveState(state)`: Writes serialized JSON inside `try/catch` (handles `QuotaExceededError` or Safari private-mode restrictions gracefully without throwing uncaught errors).
- `clearAllData()`: Removes `silent_voice_state_v1` (and any legacy keys), cancels active `speechSynthesis`, and resets in-memory `AppStateContext` back to `DEFAULT_STATE` (`onboardingComplete: false`), triggering the route guard to return cleanly to `splash`.
- **Privacy Access Locks (`familyAccess` / `therapistAccess`):** Stored locally as explicit device-level opt-in flags (no network transmission) so caregivers/therapists can view a read-only summary or reset controls locally when enabled.

---

## 5. State Management (`src/context/`)

### 5.1 `AppStateContext.jsx`
Centralizes all state currently inside `SilentVoiceApp`:
- **State slices:** `onboardingComplete`, `profile`, `memories` (`recentPhrases`, `orbs`, `zoneCounts`), `settings`.
- **Actions:**
  - `completeOnboarding()` -> sets `onboardingComplete: true` and navigates to `home`.
  - `updateProfile(patch)` -> updates `name`, `lumaColor`, `lumaForm`.
  - `addMemory(text, zoneTag)` -> updates `recentPhrases` (top 5 deduplicated) and prepends `{ id, text, zone: zoneTag, createdAt }` to `orbs`.
  - `recordZonePractice(zoneKey, text)` -> increments `zoneCounts[zoneKey]` and optionally calls `addMemory`.
  - `updateSetting(key, value)` -> updates `settings[key]`.
  - `resetAllData()` -> calls `storageService.clearAllData()` and resets state + navigation.
- **Auto-sync effect:** Persists state changes via `storageService.saveState()` on update.

### 5.2 `RouterContext.jsx` & Route Protection Strategy
Instead of adding external router dependencies (keeping `package.json` lean), `RouterContext` manages a validated route stack synchronized with `window.location.hash` (e.g., `#/home`, `#/tool-sign`) plus route guards:

| Guard Rule | Behavior |
|---|---|
| **Initial Entry Guard** | On app boot, if `onboardingComplete === true`, initial route resolves to `home` (skipping `splash` and `onboarding-*`) unless user explicitly resets data. If `onboardingComplete === false`, direct hash navigation to protected routes (`home`, `use-hub`, `tool-*`, `garden-hub`, `zone-*`, `memory-tree`, `settings`) redirects to `splash`. |
| **Onboarding Sequence Guard** | `onboarding-name` and `onboarding-choose` allow normal forward/back traversal; completing `ChooseLumaScreen` sets `onboardingComplete = true` and replaces stack with `["home"]` (`goRoot("home")`) so back button doesn't re-enter onboarding. |
| **Unknown Route Fallback** | Any unrecognized hash or route key resolves to `home` (if onboarded) or `splash` (if not onboarded). |
| **Route-Exit Resource Cleanup** | Navigating away from camera/speech routes (`tool-sign`, `tool-morse`, `zone-sign`, `zone-morse`, `tool-text`) guarantees active `MediaStream` tracks (`useCamera.stop()`), `useSignDetector.cancel()`, and `speechSynthesis.cancel()` are terminated via unmount `useEffect` cleanup. |

---

## 6. Wiring `src/sign/useSignDetector.js` Safely

`src/sign/useSignDetector.js` exposes `{ captureAndPredict, cancel }` where `captureAndPredict(videoEl, durationMs = 1200)` runs a MediaPipe warm-up frame, captures ≥5 landmark frames (`detectFrame`), and calls `predictSign(frames, 3)` in `signModel.js`.

### 6.1 Known Constraint Handling (TFLite `WASM Aborted()`)
Per `README.md` (Deep Dive #4), the shipped `public/model.tflite` uses `SELECT_TF_OPS` ("Flex" ops) not supported by in-browser `tfjs-tflite` WASM, which can cause `predictSign()` to throw or abort at inference time. Therefore, the UI integration must be **non-blocking and fail-safe**:

1. **In `SignLanguageTool.jsx` (`tool-sign`, `sign-to-voice` tab):**
   - When `camera.status === "live"`, enable a `"Detect Sign (Beta)"` button alongside the existing camera preview.
   - On click: call `const predictions = await captureAndPredict(camera.videoRef.current, 1200)` inside a `try/catch` with `detecting` loading state (`"Warming up & watching sign…"`).
   - **On success:** Map `predictions[0].label` against `WORD_TO_LABEL` (or display top-3 predictions with confidence percentages), offer one-tap `"Speak It"` (`speak()` + `addMemory(label, "Speaking")`), and update Luma's mood to `"happy"`.
   - **On runtime/WASM/capture error:** Catch cleanly, display a friendly non-technical fallback banner (*"On-device classifier couldn't run on this model/browser — camera tracking is live; use Voice → Sign or tap a word below"*), and keep the rest of the screen fully interactive.
   - **On mode switch / Back / unmount:** Call `cancel()` and `camera.stop()`.

2. **In `SignLanguageZone.jsx` (`zone-sign`):**
   - Keep `"I practiced this! ✋"` always available as the primary guaranteed self-paced completion path.
   - Add an optional `"Check My Sign"` action when `camera.status === "live"` that calls `captureAndPredict(camera.videoRef.current, 1200)`:
     - If top-3 predictions match `WORD_TO_LABEL[word]`, automatically trigger `markPracticed()`.
     - If predictions don't match, show gentle encouragement (*"Try holding the sign steady for 1 second, or tap 'I practiced this!'"*).
     - If TFLite inference throws/aborts, catch and fall back gracefully to the self-paced button without disrupting the garden flow.

---

## 7. Detailed Component Breakdown

### 7.1 Shared Services & Hooks
- **`src/services/speechService.js`:** Extracts `speak(text, { rate })` and adds `stopSpeaking()` plus `createSpeechRecognizer({ onResult, onError, onEnd })` for `SignLanguageTool`.
- **`src/hooks/useCamera.js`:** Extracted from `App.jsx`; adds `isMounted` ref safety so async `getUserMedia` resolution after unmount immediately stops tracks instead of leaking the webcam indicator.

### 7.2 Layout & Reusable UI (`src/components/`)
- **`AppShell.jsx`:** Applies `.sv-app`, `.sv-reduce-motion` (`settings.reduceMotion`), `.sv-high-contrast` (`settings.highContrast`), `.sv-dyslexia` (`settings.dyslexia` — increased letter/word spacing + Verdana font), and reserves bottom padding (`paddingBottom: showTabs ? touchSize + 20 : 0`) so `BottomNav` and `FloatingLumaButton` never cover scrollable tool/hub content.
- **`PrimaryButton.jsx` / `BottomNav.jsx` / `Toggle.jsx`:** Honor `settings.touchSize` (`60`, `72`, `84`px) across interactive targets and expose proper `aria-label` / `aria-pressed` / `role="switch"` attributes.
- **`PicturesToVoiceTool.jsx`:** Expands the symbol catalog to support `settings.grid` (`3x3` = 9, `4x4` = 16, `5x5` = 25 symbols) and renders subtle geometric pattern overlays/distinct border styles when `settings.colorBlind` is enabled.
- **`DualUserMode.jsx`:** Passes `lumaColor` and `lumaForm` from `AppStateContext` to the center `<Luma>` and provides an optional toggle to save spoken phrases or keep Dual-User conversation ephemeral.
- **`SettingsScreen.jsx`:** Wires `"Pack up my garden (delete data)"` to an inline confirmation dialog that executes `resetAllData()` (`storageService.clearAllData()`).

---

## 8. Phase 2 Execution Checklist (Pending User Confirmation)

Once approved, Phase 2 will execute in order:
1. Create `src/constants/`, `src/services/storageService.js`, `src/services/speechService.js`, and `src/hooks/useCamera.js`.
2. Create `src/context/AppStateContext.jsx` and `src/context/RouterContext.jsx` with route guards and `localStorage` sync.
3. Extract `src/components/` (`companion/`, `layout/`, `ui/`) and `src/index.css` accessibility styles.
4. Extract and upgrade all `src/pages/` (Onboarding, Hubs, Tools including `useSignDetector` wiring, Practice Zones, Memory Tree, Settings with data wipe).
5. Refactor `src/App.jsx` to compose the modular architecture cleanly.
6. Run `npm run build` and verify all routes, `localStorage` persistence, data wipe, and untouched ML assets (`public/model.tflite`, `public/sign_to_prediction_index_map.json`, `index.html`, `src/sign/landmarks.js`, `src/sign/signModel.js`).
