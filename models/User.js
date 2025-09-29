import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: { type: String, enum: ["student", "instructor", "admin"], default: "student" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", UserSchema);

export default User;
