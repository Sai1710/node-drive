import mongoose from "mongoose";
import { FILE_MODEL_NAME } from "../../constants";
import fileSchema from "../schema/file.schema";
import { TFile, TFileModel } from "../../types/file";

const fileModel = mongoose.model<TFile, TFileModel>(
  FILE_MODEL_NAME,
  fileSchema
);

export default fileModel;
