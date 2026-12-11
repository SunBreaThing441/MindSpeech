# Frontend Workflow — Silent Voice

This document describes the verified runtime, data, and build workflow of the existing React + Vite frontend in `The-Silent-Voice`.

## 1. Application Boot & Screen Flow

1. `index.html` loads TensorFlow.js globals (`@tensorflow/tfjs-core`, `@tensorflow/tfjs-backend-cpu`, `@tensorflow/tfjs-tflite`) via `<script>` tags and mounts `#root`.
2. `src/main.jsx` renders `SilentVoiceApp` from `src/App.jsx` along with `src/index.css`.
3. `SilentVoiceApp` manages navigation (`nav` stack) and all in-memory user state (`name`, `lumaColor`, `lumaForm`, `recentPhrases`, `orbs`, `zoneCounts`, `settings`) with no backend API calls.

```mermaid
flowchart TD
    Boot["index.html -> src/main.jsx -> SilentVoiceApp"] --> Splash["splash"]
    Splash --> Meet["onboarding-meet"]
    Meet --> Name["onboarding-name"]
    Name --> Choose["onboarding-choose (Luma form & color)"]
    Choose --> Home["home"]

    Home --> UseHub["use-hub (Communication Tools)"]
    Home --> GardenHub["garden-hub (Practice Zones)"]
    Home --> Memory["memory-tree (Spoken & practiced orbs)"]
    Home --> Settings["settings (Accessibility & touch size)"]

    UseHub --> ToolText["tool-text (Type -> SpeechSynthesis)"]
    UseHub --> ToolSign["tool-sign (Voice -> Sign via SpeechRecognition, Camera preview)"]
    UseHub --> ToolMorse["tool-morse (Manual Morse / Blink corner)"]
    UseHub --> ToolPic["tool-pictures (Symbol board -> SpeechSynthesis)"]
    UseHub --> ToolDual["tool-dual (Face-to-face split view)"]

    GardenHub --> ZoneSign["zone-sign (Self-paced sign practice + camera)"]
    GardenHub --> ZoneMorse["zone-morse (Morse practice)"]

    ToolText --> Memory
    ToolSign --> Memory
    ToolMorse --> Memory
    ToolPic --> Memory
    ZoneSign --> Memory
    ZoneMorse --> Memory
```

## 2. Browser API & On-Device CV Pipeline

- **Text-to-Speech (`speak` in `src/App.jsx`):** Uses browser `window.speechSynthesis` (`SpeechSynthesisUtterance`).
- **Voice → Sign (`SignLanguageTool` in `src/App.jsx`):** Uses `window.SpeechRecognition || window.webkitSpeechRecognition` and matches spoken transcripts against `SIGN_WORDS`.
- **Camera (`useCamera` in `src/App.jsx`):** Uses `navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })`.
- **On-Device Sign Detection Modules (`src/sign/` — currently unwired from `App.jsx` per `README.md`):**

```mermaid
flowchart LR
    Hook["useSignDetector.js<br/>captureAndPredict(videoEl, durationMs=1200)"] -->|"1 untimed warm-up + frame loop"| Landmarks["landmarks.js<br/>detectFrame()"]
    Landmarks -->|"MediaPipe WASM + 3 .task models"| Tensor["543 x 3 Float32Array<br/>(468 face + 21 left + 33 pose + 21 right)"]
    Tensor --> Model["signModel.js<br/>predictSign(frames, topK=3)"]
    Model -->|"Loads /model.tflite & /sign_to_prediction_index_map.json"| Output["Averaged class probabilities (250 classes)"]
```

## 3. Build & Dev Workflow (`package.json`)

- **Install dependencies:** `npm install` (or `npm ci`)
- **Development server:** `npm run dev` (`vite`, serves on `http://localhost:5173/`)
- **Production build:** `npm run build` (`vite build`, outputs to `dist/`)
- **Preview production build:** `npm run preview` (`vite preview`)
