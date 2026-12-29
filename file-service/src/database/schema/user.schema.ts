import mongoose from "mongoose";
import { TUser, TUserModel } from "../../types/user";

const userSchema = new mongoose.Schema<TUser, TUserModel>(
  {
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Partial<TUser>) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

export default userSchema;
