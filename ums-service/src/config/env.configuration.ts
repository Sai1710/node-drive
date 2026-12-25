import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  MONGODB_URI: z.string(),
  PORT: z.string(),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PUBLIC_KEY: z.string(),
});
const env = envSchema.parse(process.env);
export const PORT = env.PORT;
export const MONGODB_URI = env.MONGODB_URI;
export const JWT_PRIVATE_KEY = env.JWT_PRIVATE_KEY;
export const JWT_PUBLIC_KEY = env.JWT_PUBLIC_KEY;
