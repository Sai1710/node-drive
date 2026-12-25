import { HydratedDocument, Model } from "mongoose";

export type TUser = {
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TUserMethods = {
  comparePassword: (inputPassword: string) => Promise<boolean>;
};

export type TUserModel = Model<TUser, {}, TUserMethods>;

export type TUserDocument = HydratedDocument<TUser, TUserMethods>;
