import { HydratedDocument, Model } from "mongoose";

export type TUser = {
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TUserModel = Model<TUser, {}>;

export type TUserDocument = HydratedDocument<TUser>;
