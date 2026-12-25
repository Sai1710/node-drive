import mongoose from "mongoose";
import { SESSION_MODEL_NAME } from "../../constants";
import sessionSchema from "../schema/session.schema";
import { TSession, TSessionModel } from "../../types/session";

const sessionModel = mongoose.model<TSession, TSessionModel>(
  SESSION_MODEL_NAME,
  sessionSchema
);

export default sessionModel;
