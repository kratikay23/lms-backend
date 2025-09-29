import mongoose from "mongoose";

const ScormPackageSchema = new mongoose.Schema(
  {
    filename: String,
    storagePath: String,
    manifestJson: Object,
  },
  { timestamps: true }
);

const ScormPackage = mongoose.model("ScormPackage", ScormPackageSchema);

export default ScormPackage;
