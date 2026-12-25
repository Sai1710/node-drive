import { z } from "zod";

const email = z.email("Enter a valid email address");
const password = z
  .string("Password is required")
  .min(8, "Password should be atleast 8 letters")
  .max(72, "Password should not exceed 72 letters")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(
    /[^a-zA-Z0-9]/,
    "Password must contain at least one special character"
  );

const loginPassword = z
  .string("Password is required")
  .min(1, "Password is required")
  .max(72, "Password should not exceed 72 letters");
const refreshToken = z.string("Refresh token is required");

export const signupSchema = z
  .object({
    email,
    password: password,
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

export const loginSchema = z.object({
  email,
  password: loginPassword,
});

export const refreshSessionSchema = z.object({
  refresh_token: refreshToken,
});
