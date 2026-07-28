import mongoose from "mongoose";

const SectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    html: { type: String, required: true },
  },
  { _id: false }
);

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    excerpt: { type: String, required: true, trim: true },
    author: { type: String, trim: true, default: "Skiez Digital" },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    image: { type: String, required: true },
    minutes: { type: Number, default: 5 },
    sections: { type: [SectionSchema], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Post", PostSchema);
