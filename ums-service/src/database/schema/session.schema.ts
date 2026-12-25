import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import { TSession, TSessionMethods, TSessionModel } from "../../types/session";
import { ACCESS_TOKEN_EXPIRY } from "../../constants";
import { JWT_PRIVATE_KEY } from "../../config/env.configuration";

const sessionSchema = new mongoose.Schema<
  TSession,
  TSessionModel,
  TSessionMethods
>(
  {
    refresh_token_hash: {
      required: true,
      type: String,
      index: true,
      unique: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    ip_address: {
      type: String,
    },
    user_agent: {
      type: String,
    },

    issued_at: {
      type: Date,
      required: true,
    },
    last_used_at: {
      type: Date,
      default: null,
    },

    expires_at: {
      type: Date,
      required: true,
    },

    revoked_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

sessionSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

sessionSchema.method("generateAccessToken", function (): string {
  return jwt.sign({ typ: "access", sid: this._id }, JWT_PRIVATE_KEY, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
    algorithm: "RS256",
    subject: this.user_id.toString(),
    issuer: "ums-service",
    audience: "drive-api",
  });
});

export default sessionSchema;
