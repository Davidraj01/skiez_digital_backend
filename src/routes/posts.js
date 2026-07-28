import { Router } from "express";
import slugify from "slugify";
import Post from "../models/Post.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { createImageUpload, publicPathFor } from "../middleware/imageUpload.js";

const router = Router();
const upload = createImageUpload("posts");

router.get("/posts", async (req, res) => {
  const posts = await Post.find({ status: "published" }).sort({ publishedAt: -1, createdAt: -1 });
  res.json({ ok: true, posts });
});

router.get("/posts/:slug", async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: "published" });
  if (!post) return res.status(404).json({ ok: false, message: "Post not found." });
  res.json({ ok: true, post });
});

router.get("/admin/posts", requireAdmin, async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.json({ ok: true, posts });
});

router.get("/admin/posts/:id", requireAdmin, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ ok: false, message: "Post not found." });
  res.json({ ok: true, post });
});

router.post("/admin/posts", requireAdmin, upload.single("image"), async (req, res) => {
  const { title, excerpt, author, category, status } = req.body;
  const tags = parseList(req.body.tags);
  const sections = parseSections(req.body.sections);

  if (!title?.trim() || !excerpt?.trim() || !category?.trim() || !req.file) {
    return res.status(400).json({ ok: false, message: "Title, excerpt, category and cover image are required." });
  }

  const slug = await uniqueSlug(title);
  const isPublished = status === "published";

  const post = await Post.create({
    title: title.trim(),
    slug,
    excerpt: excerpt.trim(),
    author: author?.trim() || "Skiez Digital",
    category: category.trim(),
    tags,
    sections,
    minutes: estimateMinutes(sections),
    status: isPublished ? "published" : "draft",
    publishedAt: isPublished ? new Date() : undefined,
    image: publicPathFor("posts", req.file.filename),
  });

  res.status(201).json({ ok: true, post });
});

router.put("/admin/posts/:id", requireAdmin, upload.single("image"), async (req, res) => {
  const existing = await Post.findById(req.params.id);
  if (!existing) return res.status(404).json({ ok: false, message: "Post not found." });

  const { title, excerpt, author, category, status } = req.body;

  if (title?.trim() && title.trim() !== existing.title) {
    existing.slug = await uniqueSlug(title, existing._id);
  }
  if (title?.trim()) existing.title = title.trim();
  if (excerpt?.trim()) existing.excerpt = excerpt.trim();
  if (author?.trim()) existing.author = author.trim();
  if (category?.trim()) existing.category = category.trim();
  if (req.body.tags !== undefined) existing.tags = parseList(req.body.tags);
  if (req.body.sections !== undefined) {
    existing.sections = parseSections(req.body.sections);
    existing.minutes = estimateMinutes(existing.sections);
  }
  if (req.file) existing.image = publicPathFor("posts", req.file.filename);

  if (status && status !== existing.status) {
    existing.status = status;
    if (status === "published" && !existing.publishedAt) existing.publishedAt = new Date();
  }

  await existing.save();
  res.json({ ok: true, post: existing });
});

router.delete("/admin/posts/:id", requireAdmin, async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ ok: false, message: "Post not found." });
  res.json({ ok: true });
});

function parseList(value) {
  if (Array.isArray(value)) return value.map((v) => v.trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean);
  return [];
}

function parseSections(value) {
  if (!value) return [];
  const raw = typeof value === "string" ? JSON.parse(value) : value;
  return raw
    .filter((s) => s.label?.trim() && s.html?.trim())
    .map((s) => ({
      id: s.id || slugify(s.label, { lower: true, strict: true }),
      label: s.label.trim(),
      html: s.html,
    }));
}

function estimateMinutes(sections) {
  const words = sections.reduce((sum, s) => sum + s.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length, 0);
  return Math.max(1, Math.round(words / 200));
}

async function uniqueSlug(title, ignoreId) {
  const base = slugify(title, { lower: true, strict: true });
  let slug = base;
  let n = 1;
  while (await Post.findOne({ slug, _id: { $ne: ignoreId } })) {
    slug = `${base}-${++n}`;
  }
  return slug;
}

export default router;
