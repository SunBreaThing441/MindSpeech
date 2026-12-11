import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { loadState, saveState, clearAllData } from "../services/storageService";
import { stopSpeaking } from "../services/speechService";

const AppStateContext = createContext(null);

const ZONE_TAG = { sign: "Speaking", morse: "Codes" };
const TOOL_TAG = {
  text: "Speaking",
  sign: "Speaking",
  morse: "Codes",
  pictures: "Symbols",
  dual: "Speaking",
};

export function AppStateProvider({ children }) {
  const [state, setState] = useState(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const updateProfile = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboardingComplete: true,
      profile: {
        ...prev.profile,
        name: prev.profile.name?.trim() || "Friend",
      },
    }));
  }, []);

  const addMemory = useCallback((text, zoneTag = "Speaking") => {
    const clean = typeof text === "string" ? text.trim() : "";
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      memories: {
        ...prev.memories,
        recentPhrases: [
          clean,
          ...prev.memories.recentPhrases.filter((x) => x !== clean),
        ].slice(0, 5),
        orbs: [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            text: clean,
            zone: zoneTag,
            createdAt: new Date().toISOString(),
          },
          ...prev.memories.orbs,
        ],
      },
    }));
  }, []);

  const recordToolSpoke = useCallback(
    (toolKey, text) => {
      addMemory(text, TOOL_TAG[toolKey] || "Speaking");
    },
    [addMemory]
  );

  const recordZoneGrow = useCallback((zoneKey, text) => {
    setState((prev) => {
      const clean = typeof text === "string" ? text.trim() : "";
      const nextRecent = clean
        ? [clean, ...prev.memories.recentPhrases.filter((x) => x !== clean)].slice(0, 5)
        : prev.memories.recentPhrases;
      const nextOrbs = clean
        ? [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              text: clean,
              zone: ZONE_TAG[zoneKey] || "Speaking",
              createdAt: new Date().toISOString(),
            },
            ...prev.memories.orbs,
          ]
        : prev.memories.orbs;

      return {
        ...prev,
        memories: {
          ...prev.memories,
          recentPhrases: nextRecent,
          orbs: nextOrbs,
          zoneCounts: {
            ...prev.memories.zoneCounts,
            [zoneKey]: (prev.memories.zoneCounts[zoneKey] || 0) + 1,
          },
        },
      };
    });
  }, []);

  const recordSession = useCallback((session) => {
    if (!session || typeof session.id !== "string") return;
    setState((prev) => ({
      ...prev,
      memories: {
        ...prev.memories,
        sessions: [session, ...(prev.memories.sessions || [])].slice(0, 25),
      },
    }));
  }, []);

  const updateSetting = useCallback((key, value) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: value },
    }));
  }, []);

  const clearHistory = useCallback(() => {
    stopSpeaking();
    setState((prev) => ({
      ...prev,
      memories: {
        ...prev.memories,
        recentPhrases: [],
        orbs: [],
        sessions: [],
      },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    stopSpeaking();
    const fresh = clearAllData();
    setState(fresh);
  }, []);

  const value = {
    state,
    onboardingComplete: state.onboardingComplete,
    profile: state.profile,
    memories: state.memories,
    settings: state.settings,
    updateProfile,
    completeOnboarding,
    addMemory,
    recordToolSpoke,
    recordZoneGrow,
    recordSession,
    updateSetting,
    clearHistory,
    resetAllData,
  };

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
