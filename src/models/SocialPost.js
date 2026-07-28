import mongoose from "mongoose";

const SocialPostSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    caption: { type: String, trim: true, default: "" },
    platform: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("SocialPost", SocialPostSchema);
