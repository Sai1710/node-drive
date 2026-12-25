import { AUTH_API_URL } from "../config";
import { request } from "./http";

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export const authApi = {
  signup: (email: string, password: string, confirmPassword: string) =>
    request<unknown>(`${AUTH_API_URL}/auth/signup`, {
      method: "POST",
      body: { email, password, confirm_password: confirmPassword },
    }),

  login: (email: string, password: string) =>
    request<AuthTokens>(`${AUTH_API_URL}/auth/login`, { method: "POST", body: { email, password } }),

  logout: () => request<unknown>(`${AUTH_API_URL}/auth/logout`, { method: "POST", auth: true }),
};
