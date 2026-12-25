import { createContext } from "react";

/** Signup worked but the follow-up sign-in did not: send the user to log in. */
export class AccountCreatedError extends Error {
  constructor() {
    super("Account created, but we could not sign you in automatically.");
    this.name = "AccountCreatedError";
  }
}

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
