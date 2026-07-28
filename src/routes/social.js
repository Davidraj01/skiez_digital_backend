import { Router } from "express";
import SocialPost from "../models/SocialPost.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { createImageUpload, publicPathFor } from "../middleware/imageUpload.js";

const router = Router();
const upload = createImageUpload("social");

router.get("/social-posts", async (req, res) => {
  const posts = await SocialPost.find({ published: true }).sort({ order: 1, createdAt: -1 });
  res.json({ ok: true, posts });
});

router.get("/admin/social-posts", requireAdmin, async (req, res) => {
  const posts = await SocialPost.find().sort({ order: 1, createdAt: -1 });
  res.json({ ok: true, posts });
});

router.post("/admin/social-posts", requireAdmin, upload.single("image"), async (req, res) => {
  const { caption, platform, order, published } = req.body;

  if (!req.file) {
    return res.status(400).json({ ok: false, message: "Poster image is required." });
  }

  const post = await SocialPost.create({
    caption: caption?.trim() || "",
    platform: platform?.trim() || "",
    order: Number(order) || 0,
    published: published !== "false",
    image: publicPathFor("social", req.file.filename),
  });

  res.status(201).json({ ok: true, post });
});

router.put("/admin/social-posts/:id", requireAdmin, upload.single("image"), async (req, res) => {
  const { caption, platform, order, published } = req.body;
  const update = {
    caption: caption !== undefined ? caption.trim() : undefined,
    platform: platform !== undefined ? platform.trim() : undefined,
    order: order !== undefined ? Number(order) : undefined,
    published: published !== undefined ? published !== "false" : undefined,
  };
  if (req.file) update.image = publicPathFor("social", req.file.filename);

  Object.keys(update).forEach((k) => update[k] === undefined && delete update[k]);

  const post = await SocialPost.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!post) return res.status(404).json({ ok: false, message: "Post not found." });

  res.json({ ok: true, post });
});

router.delete("/admin/social-posts/:id", requireAdmin, async (req, res) => {
  const post = await SocialPost.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ ok: false, message: "Post not found." });
  res.json({ ok: true });
});

export default router;
