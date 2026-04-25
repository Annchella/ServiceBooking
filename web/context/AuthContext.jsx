import { createContext, useContext, useMemo, useState } from "react";
import { sessionStore } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStore.readToken());
  const [user, setUser] = useState(() => sessionStore.readUser());

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      setSession(nextToken, nextUser) {
        sessionStore.saveSession(nextToken, nextUser);
        setToken(nextToken);
        setUser(nextUser);
      },
      logout() {
        sessionStore.clearSession();
        setToken(null);
        setUser(null);
      }
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
