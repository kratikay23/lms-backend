import mongoose from "mongoose";

const CourseSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    modules: [{ type: mongoose.Schema.Types.ObjectId, ref: "ScormPackage" }],
  },
  { timestamps: true }
);

const Course = mongoose.model("Course", CourseSchema);

export default Course;
