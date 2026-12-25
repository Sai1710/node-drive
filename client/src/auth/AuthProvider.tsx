import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi } from "../api/auth";
import { AccountCreatedError, AuthContext, type AuthContextValue, type AuthUser } from "./AuthContext";
import { decodeToken, getSession, setSession, subscribe, type Session } from "./session";

const userFrom = (session: Session | null): AuthUser | null => {
  const payload = session && decodeToken(session.accessToken);
  return payload && session ? { id: payload.sub, email: session.email } : null;
};

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setLocal] = useState(getSession);

  useEffect(() => subscribe(setLocal), []);

  const login = useCallback(async (email: string, password: string) => {
    const tokens = await authApi.login(email, password);
    setSession({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token, email });
  }, []);

  const signup = useCallback(
    async (email: string, password: string, confirmPassword: string) => {
      await authApi.signup(email, password, confirmPassword);
      try {
        await login(email, password);
      } catch {
        throw new AccountCreatedError();
      }
    },
    [login],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Sign out locally even if the server call fails.
    } finally {
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user: userFrom(session), login, signup, logout }),
    [session, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
