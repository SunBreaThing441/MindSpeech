import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  loadUsers,
  saveUsers,
  loadSession,
  saveSession,
  generateSaltHex,
  generateSessionToken,
  hashPassword,
  constantTimeEqual,
} from "../services/authStorageService";

const AuthContext = createContext(null);

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    preferredMode: user.preferredMode,
    isDemo: Boolean(user.isDemo),
    createdAt: user.createdAt,
  };
}

function resolveInitialAuth() {
  const session = loadSession();
  if (!session) return { user: null, token: null };
  if (session.isDemo && session.demoUser) {
    return { user: sanitizeUser(session.demoUser), token: session.token };
  }
  const users = loadUsers();
  const matched = users.find((u) => u.id === session.userId);
  if (!matched) {
    saveSession(null);
    return { user: null, token: null };
  }
  return { user: sanitizeUser(matched), token: session.token };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => resolveInitialAuth());

  useEffect(() => {
    const onStorage = () => setAuth(resolveInitialAuth());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const register = useCallback(
    async ({ name, email, password, role, preferredMode }) => {
      const cleanName = String(name || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!cleanName || !cleanEmail || !password) {
        throw new Error("Please complete all required fields.");
      }

      const users = loadUsers();
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error("An account with this email already exists on this device.");
      }

      const salt = generateSaltHex(16);
      const passwordHash = await hashPassword(password, salt);
      const newUser = {
        id: `usr_${generateSaltHex(8)}`,
        name: cleanName,
        email: cleanEmail,
        role: role || "Community Member",
        preferredMode: preferredMode || "Sign Language",
        salt,
        passwordHash,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, newUser]);
      const token = generateSessionToken();
      saveSession({ token, userId: newUser.id, isDemo: false, issuedAt: new Date().toISOString() });
      const safe = sanitizeUser(newUser);
      setAuth({ user: safe, token });
      return safe;
    },
    []
  );

  const login = useCallback(async ({ email, password }) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error("Email and password are required.");
    }

    const users = loadUsers();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      throw new Error("No account found for that email on this device.");
    }

    const candidateHash = await hashPassword(password, found.salt);
    if (!constantTimeEqual(candidateHash, found.passwordHash)) {
      throw new Error("Incorrect password. Please try again.");
    }

    const token = generateSessionToken();
    saveSession({ token, userId: found.id, isDemo: false, issuedAt: new Date().toISOString() });
    const safe = sanitizeUser(found);
    setAuth({ user: safe, token });
    return safe;
  }, []);

  const demoSignIn = useCallback(() => {
    const demoUser = {
      id: "demo_civic_member",
      name: "Civic Demo User",
      email: "demo@MindSpeech.local",
      role: "Civic Interpreter",
      preferredMode: "Sign Language",
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    const token = generateSessionToken();
    saveSession({
      token,
      userId: demoUser.id,
      isDemo: true,
      demoUser,
      issuedAt: new Date().toISOString(),
    });
    setAuth({ user: demoUser, token });
    return demoUser;
  }, []);

  const updateAccountProfile = useCallback(
    ({ name, role, preferredMode }) => {
      setAuth((prev) => {
        if (!prev.user) return prev;
        const updatedUser = {
          ...prev.user,
          name: typeof name === "string" && name.trim() ? name.trim() : prev.user.name,
          role: role || prev.user.role,
          preferredMode: preferredMode || prev.user.preferredMode,
        };

        if (updatedUser.isDemo) {
          const session = loadSession();
          if (session) {
            saveSession({ ...session, demoUser: updatedUser });
          }
        } else {
          const users = loadUsers();
          const nextUsers = users.map((u) =>
            u.id === updatedUser.id
              ? {
                  ...u,
                  name: updatedUser.name,
                  role: updatedUser.role,
                  preferredMode: updatedUser.preferredMode,
                }
              : u
          );
          saveUsers(nextUsers);
        }

        return { ...prev, user: updatedUser };
      });
    },
    []
  );

  const logout = useCallback(() => {
    saveSession(null);
    setAuth({ user: null, token: null });
  }, []);

  const value = {
    user: auth.user,
    token: auth.token,
    isAuthenticated: Boolean(auth.user && auth.token),
    register,
    login,
    demoSignIn,
    updateAccountProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
