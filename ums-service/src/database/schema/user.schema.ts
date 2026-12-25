import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { TUser, TUserMethods, TUserModel } from "../../types/user";
import { SALT_ROUNDS } from "../../constants";

const userSchema = new mongoose.Schema<TUser, TUserModel, TUserMethods>(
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

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.method(
  "comparePassword",
  async function (inputPassword: string): Promise<boolean> {
    return await bcrypt.compare(inputPassword, this.password);
  }
);

export default userSchema;
