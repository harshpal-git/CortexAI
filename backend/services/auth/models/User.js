import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, lowercase: true, index: true },
  name: { type: String, default: "" },
  avatar: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
