# Backend Workflow — Silent Voice

> **Current Repository Status:** There is **no backend, API server, `.env` configuration, or database** in `The-Silent-Voice`. Per `README.md`, Silent Voice runs 100% client-side in the browser so camera feeds and speech data never leave the user's device.

## 1. Current State (No Backend)

- All user profile data (`name`, `lumaColor`, `lumaForm`), accessibility preferences (`settings`), phrase history (`recentPhrases`, `orbs`), and practice counts (`zoneCounts`) are held in React component state inside `src/App.jsx`.
- Static model and label assets (`public/model.tflite`, `public/sign_to_prediction_index_map.json`, `public/avatars/*`) are served directly by Vite as static files.

## 2. Proposed Reference Backend Workflow (Not Implemented)

If a backend is added in the future (for example, to persist Memory Tree orbs, sync settings across devices, or support live Dual-User Mode across two devices as listed in `README.md`'s roadmap), the end-to-end workflow would follow this structure:

```mermaid
flowchart TD
    Env[".env<br/>(PORT, DATABASE_URL, CORS_ORIGIN)"] --> Migrate["Database Migration & Seed<br/>(Create tables + sample phrases/settings)"]
    Migrate --> Server["Backend API / WebSocket Server"]

    Client["Frontend (React + Vite)"] <-->|"REST: GET/POST /api/profile, /api/memories, /api/settings"| Server
    Client <-->|"WebSocket: Dual-User live room sync"| Server
    Server <--> DB[("Database<br/>(profiles, memory_orbs, settings, dual_sessions)")]
```

### Suggested Backend Components (To Be Built If Needed)
1. **Configuration (`.env`):** Server port, database connection string, and allowed frontend origin (`http://localhost:5173`).
2. **Schema & Sample Seed Migration:** Tables for `profiles` (name, Luma form/color), `settings` (accessibility flags & touch size), and `memory_orbs` (phrase text, zone tag, timestamp).
3. **API / Sync Layer:** REST endpoints for reading/saving user state and optional WebSocket channels for cross-device Dual-User Mode.
