import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { AppStateProvider, useAppState } from "./context/AppStateContext";
import {
  RouterProvider,
  useRouter,
  ONBOARDING_ROUTES,
  PUBLIC_ROUTES,
} from "./context/RouterContext";
import { AppShell } from "./components/layout/AppShell";
import { BottomNav } from "./components/layout/BottomNav";
import { FloatingLumaButton } from "./components/companion/FloatingLumaButton";
import { LumaMenuSheet } from "./components/companion/LumaMenuSheet";

import { LandingScreen } from "./pages/LandingScreen";
import { LoginScreen } from "./pages/auth/LoginScreen";
import { RegisterScreen } from "./pages/auth/RegisterScreen";
import { SplashScreen } from "./pages/onboarding/SplashScreen";
import { MeetLumaScreen } from "./pages/onboarding/MeetLumaScreen";
import { NameScreen } from "./pages/onboarding/NameScreen";
import { ChooseLumaScreen } from "./pages/onboarding/ChooseLumaScreen";
import { HomeScreen } from "./pages/hubs/HomeScreen";
import { UseHub } from "./pages/hubs/UseHub";
import { GardenHub } from "./pages/hubs/GardenHub";
import { TextToVoiceTool } from "./pages/tools/TextToVoiceTool";
import { SignLanguageTool } from "./pages/tools/SignLanguageTool";
import { EyeBlinkMorseTool } from "./pages/tools/EyeBlinkMorseTool";
import { PicturesToVoiceTool } from "./pages/tools/PicturesToVoiceTool";
import { DualUserMode } from "./pages/tools/DualUserMode";
import { SignLanguageZone } from "./pages/zones/SignLanguageZone";
import { MorseCodeZone } from "./pages/zones/MorseCodeZone";
import { MemoryTreeScreen } from "./pages/MemoryTreeScreen";
import { ProfileScreen } from "./pages/ProfileScreen";
import { SettingsScreen } from "./pages/SettingsScreen";

const TAB_ROUTES = new Set(["home", "use-hub", "garden-hub", "memory-tree", "profile"]);

function AppContent() {
  const { profile, settings } = useAppState();
  const { screen, push, goRoot, showLumaSheet, setShowLumaSheet } = useRouter();

  const showTabs = TAB_ROUTES.has(screen);
  const isWide =
    PUBLIC_ROUTES.has(screen) ||
    screen === "tool-sign" ||
    screen === "tool-pictures" ||
    screen === "memory-tree";
  const showFab = !ONBOARDING_ROUTES.has(screen) && !PUBLIC_ROUTES.has(screen);

  let body = null;
  if (screen === "landing") {
    body = <LandingScreen />;
  } else if (screen === "login") {
    body = <LoginScreen />;
  } else if (screen === "register") {
    body = <RegisterScreen />;
  } else if (screen === "splash") {
    body = <SplashScreen onDone={() => push("onboarding-meet")} />;
  } else if (screen === "onboarding-meet") {
    body = <MeetLumaScreen onNext={() => push("onboarding-name")} />;
  } else if (screen === "onboarding-name") {
    body = <NameScreen onNext={() => push("onboarding-choose")} />;
  } else if (screen === "onboarding-choose") {
    body = (
      <ChooseLumaScreen
        onDone={() => goRoot("home", { bypassOnboardingGuard: true })}
      />
    );
  } else if (screen === "home") {
    body = <HomeScreen />;
  } else if (screen === "use-hub") {
    body = <UseHub />;
  } else if (screen === "tool-text") {
    body = <TextToVoiceTool />;
  } else if (screen === "tool-sign") {
    body = <SignLanguageTool />;
  } else if (screen === "tool-morse") {
    body = <EyeBlinkMorseTool />;
  } else if (screen === "tool-pictures") {
    body = <PicturesToVoiceTool />;
  } else if (screen === "tool-dual") {
    body = <DualUserMode />;
  } else if (screen === "garden-hub") {
    body = <GardenHub />;
  } else if (screen === "zone-sign") {
    body = <SignLanguageZone />;
  } else if (screen === "zone-morse") {
    body = <MorseCodeZone />;
  } else if (screen === "memory-tree") {
    body = <MemoryTreeScreen />;
  } else if (screen === "profile") {
    body = <ProfileScreen />;
  } else if (screen === "settings") {
    body = <SettingsScreen />;
  }

  return (
    <AppShell
      settings={settings}
      showTabs={showTabs}
      wide={isWide}
      dashboard={screen === "home"}
      bottomNav={
        showTabs ? (
          <BottomNav
            active={screen}
            onNav={(key) => goRoot(key)}
            touchSize={settings.touchSize}
          />
        ) : null
      }
      fab={
        showFab && !showLumaSheet ? (
          <FloatingLumaButton
            lumaColor={profile.lumaColor}
            lumaForm={profile.lumaForm}
            reduceMotion={settings.reduceMotion}
            onClick={() => setShowLumaSheet(true)}
          />
        ) : null
      }
      sheet={
        showLumaSheet ? (
          <LumaMenuSheet
            onClose={() => setShowLumaSheet(false)}
            lumaColor={profile.lumaColor}
            lumaForm={profile.lumaForm}
            reduceMotion={settings.reduceMotion}
          />
        ) : null
      }
    >
      {body}
    </AppShell>
  );
}

export default function SilentVoiceApp() {
  return (
    <AuthProvider>
      <AppStateProvider>
        <RouterProvider>
          <AppContent />
        </RouterProvider>
      </AppStateProvider>
    </AuthProvider>
  );
}
