import { TAccessTokenPayload } from "./auth";

declare global {
  namespace Express {
    export interface Request {
      auth?: TAccessTokenPayload;
    }
  }
}

export {};
