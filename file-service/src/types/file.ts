import { HydratedDocument, Model, Types } from "mongoose";
import { FILE_TYPE, UPLOAD_STATUS } from "../constants/file";

export type TFileType = (typeof FILE_TYPE)[keyof typeof FILE_TYPE];
export type TUploadStatus = (typeof UPLOAD_STATUS)[keyof typeof UPLOAD_STATUS];
export type TFile = {
  user_id: Types.ObjectId;
  parent_id: Types.ObjectId | null;
  ancestors: Array<Types.ObjectId> | null;
  file_name: string;
  type: TFileType;
  mime_type: string | null;
  size: number;
  s3_key: string | null;
  upload_id: string | null;
  status: TUploadStatus;
  is_trashed: boolean;
  createdAt: Date;
  updatedAt: Date;
};
export type TFileModel = Model<TFile>;
export type TFileDocument = HydratedDocument<TFile>;
