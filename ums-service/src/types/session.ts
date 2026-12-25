import { HydratedDocument, Model, Types } from "mongoose";

export type TSession = {
  user_id: Types.ObjectId;
  refresh_token_hash: string;
  ip_address?: string;
  user_agent?: string;
  issued_at: Date;
  last_used_at: Date | null;
  expires_at: Date;
  revoked_at: Date | null;
};

export type TSessionMethods = {
  generateAccessToken: () => string;
};
export type TSessionModel = Model<TSession, {}, TSessionMethods>;

export type TSessionDocument = HydratedDocument<TSession, TSessionMethods>;
