// models/Application.js
import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    roleId: { type: String, default: "" },
    roleTitle: { type: String, default: "" },
    category: {
      type: String,
      enum: ["jobs", "internships", "trainee"],
      default: "jobs",
    },
    // kept for audit if you still want to store meta (no disk file)
    resume: {
      originalName: String,
      mimeType: String,
      size: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Application", ApplicationSchema);
