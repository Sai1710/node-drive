import { z } from "zod";
import {
  INVALID_EMAIL,
  PASSWORD_LOWERCASE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MISMATCH,
  PASSWORD_NUMBER,
  PASSWORD_REQUIRED,
  PASSWORD_SPECIAL_CHARACTER,
  PASSWORD_UPPERCASE,
  REFRESH_TOKEN_REQUIRED,
} from "../../constants/response";

const email = z.email(INVALID_EMAIL);
const password = z
  .string(PASSWORD_REQUIRED)
  .min(8, PASSWORD_MIN_LENGTH)
  .max(72, PASSWORD_MAX_LENGTH)
  .regex(/[a-z]/, PASSWORD_LOWERCASE)
  .regex(/[A-Z]/, PASSWORD_UPPERCASE)
  .regex(/[0-9]/, PASSWORD_NUMBER)
  .regex(/[^a-zA-Z0-9]/, PASSWORD_SPECIAL_CHARACTER);

const loginPassword = z
  .string(PASSWORD_REQUIRED)
  .min(1, PASSWORD_REQUIRED)
  .max(72, PASSWORD_MAX_LENGTH);
const refreshToken = z.string(REFRESH_TOKEN_REQUIRED);

export const signupSchema = z
  .object({
    email,
    password: password,
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: PASSWORD_MISMATCH,
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email,
  password: loginPassword,
});

export const refreshSessionSchema = z.object({
  refresh_token: refreshToken,
});
