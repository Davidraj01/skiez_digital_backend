import mongoose from "mongoose";

// Uploaded images live in MongoDB because the host's disk (Render) is
// ephemeral: files written to ./uploads vanish on every restart/deploy.
const StoredImageSchema = new mongoose.Schema(
  {
    folder: { type: String, required: true },
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

StoredImageSchema.index({ folder: 1, filename: 1 }, { unique: true });

export default mongoose.model("StoredImage", StoredImageSchema);
