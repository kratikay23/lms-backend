import mongoose from "mongoose";

const ProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    scormPackage: { type: mongoose.Schema.Types.ObjectId, ref: "ScormPackage" },
    cmiData: Object,
    lastStatus: String,
    lastScore: Number,
  },
  { timestamps: true }
);

const Progress = mongoose.model("Progress", ProgressSchema);

export default Progress;
