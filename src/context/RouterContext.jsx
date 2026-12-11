import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAppState } from "./AppStateContext";
import { useAuth } from "./AuthContext";

const RouterContext = createContext(null);

export const PUBLIC_ROUTES = new Set(["landing", "login", "register"]);

export const ONBOARDING_ROUTES = new Set([
  "splash",
  "onboarding-meet",
  "onboarding-name",
  "onboarding-choose",
]);

export const PROTECTED_ROUTES = new Set([
  "home",
  "use-hub",
  "tool-text",
  "tool-sign",
  "tool-morse",
  "tool-pictures",
  "tool-dual",
  "garden-hub",
  "zone-sign",
  "zone-morse",
  "memory-tree",
  "profile",
  "settings",
]);

const ROUTE_ALIASES = {
  "": "landing",
  dashboard: "home",
  translate: "tool-sign",
  phrases: "tool-pictures",
  history: "memory-tree",
  "tools/text": "tool-text",
  "tools/sign": "tool-sign",
  "tools/morse": "tool-morse",
  "tools/pictures": "tool-pictures",
  "tools/dual": "tool-dual",
  "practice/sign": "zone-sign",
  "practice/morse": "zone-morse",
};

function normalizeRoute(raw) {
  if (raw === null || raw === undefined) return null;
  const cleaned = String(raw).replace(/^#\/?/, "").trim();
  if (cleaned in ROUTE_ALIASES) return ROUTE_ALIASES[cleaned];
  return cleaned;
}

function readHashRoute() {
  if (typeof window === "undefined") return null;
  if (!window.location.hash) return null;
  return normalizeRoute(window.location.hash);
}

function resolveGuardedRoute(candidate, isAuthenticated, onboardingComplete) {
  const route = normalizeRoute(candidate);

  if (!isAuthenticated) {
    if (!route || route === "landing") return "landing";
    if (PUBLIC_ROUTES.has(route)) return route;
    // Strict guard: any unauthenticated attempt to access protected routes -> /login
    return "login";
  }

  // Authenticated user
  if (!route || route === "login" || route === "register") {
    return onboardingComplete ? "home" : "splash";
  }
  if (route === "landing") return "landing";
  if (PROTECTED_ROUTES.has(route)) {
    return onboardingComplete ? route : "splash";
  }
  if (ONBOARDING_ROUTES.has(route)) {
    return route;
  }
  return onboardingComplete ? "home" : "splash";
}

export function RouterProvider({ children }) {
  const { onboardingComplete } = useAppState();
  const { isAuthenticated } = useAuth();

  const [nav, setNav] = useState(() => [
    resolveGuardedRoute(readHashRoute(), isAuthenticated, onboardingComplete),
  ]);
  const [showLumaSheet, setShowLumaSheet] = useState(false);

  const screen = nav[nav.length - 1];

  // Sync URL hash to current screen
  useEffect(() => {
    if (typeof window === "undefined") return;
    const targetHash = screen === "landing" ? "#/" : `#/${screen}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, [screen]);

  // Guard hash changes (browser back/forward or manual URL edits)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleHashChange = () => {
      const requested = readHashRoute() || "landing";
      const guarded = resolveGuardedRoute(
        requested,
        isAuthenticated,
        onboardingComplete
      );
      setNav((prev) => {
        if (prev[prev.length - 1] === guarded) return prev;
        return [...prev, guarded];
      });
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [isAuthenticated, onboardingComplete]);

  // Enforce strict redirect when auth or onboarding state changes
  useEffect(() => {
    if (!isAuthenticated && !PUBLIC_ROUTES.has(screen)) {
      setShowLumaSheet(false);
      setNav(["login"]);
      return;
    }
    if (isAuthenticated && (screen === "login" || screen === "register")) {
      setNav([onboardingComplete ? "home" : "splash"]);
      return;
    }
    if (isAuthenticated && !onboardingComplete && PROTECTED_ROUTES.has(screen)) {
      setShowLumaSheet(false);
      setNav(["splash"]);
    }
  }, [isAuthenticated, onboardingComplete, screen]);

  const push = useCallback(
    (target, { bypassOnboardingGuard = false } = {}) => {
      const normalized = normalizeRoute(target);
      if (!isAuthenticated && !PUBLIC_ROUTES.has(normalized)) {
        setNav((prev) => (prev[prev.length - 1] === "login" ? prev : [...prev, "login"]));
        return;
      }
      const resolved = bypassOnboardingGuard
        ? normalized
        : resolveGuardedRoute(normalized, isAuthenticated, onboardingComplete);
      setNav((prev) => (prev[prev.length - 1] === resolved ? prev : [...prev, resolved]));
    },
    [isAuthenticated, onboardingComplete]
  );

  const back = useCallback(() => {
    setNav((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const goRoot = useCallback(
    (target, { bypassOnboardingGuard = false } = {}) => {
      const normalized = normalizeRoute(target);
      if (!isAuthenticated && !PUBLIC_ROUTES.has(normalized)) {
        setNav(["login"]);
        return;
      }
      const resolved = bypassOnboardingGuard
        ? normalized
        : resolveGuardedRoute(normalized, isAuthenticated, onboardingComplete);
      setNav([resolved]);
    },
    [isAuthenticated, onboardingComplete]
  );

  const value = {
    screen,
    nav,
    push,
    back,
    goRoot,
    showLumaSheet,
    setShowLumaSheet,
  };

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used inside RouterProvider");
  return ctx;
}
