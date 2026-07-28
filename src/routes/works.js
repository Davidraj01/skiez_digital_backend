import { Router } from "express";
import Work from "../models/Work.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { createImageUpload, publicPathFor } from "../middleware/imageUpload.js";

const router = Router();
const upload = createImageUpload("works");

router.get("/works", async (req, res) => {
  const works = await Work.find({ published: true }).sort({ order: 1, createdAt: -1 });
  res.json({ ok: true, works });
});

router.get("/admin/works", requireAdmin, async (req, res) => {
  const works = await Work.find().sort({ order: 1, createdAt: -1 });
  res.json({ ok: true, works });
});

router.post("/admin/works", requireAdmin, upload.single("image"), async (req, res) => {
  const { title, category, description, liveLink, order, published } = req.body;
  const techStack = parseList(req.body.techStack);

  if (!title?.trim() || !category?.trim() || !description?.trim() || !req.file) {
    return res.status(400).json({ ok: false, message: "Title, category, description and image are required." });
  }

  const work = await Work.create({
    title: title.trim(),
    category: category.trim(),
    description: description.trim(),
    techStack,
    liveLink: liveLink?.trim() || "",
    order: Number(order) || 0,
    published: published !== "false",
    image: publicPathFor("works", req.file.filename),
  });

  res.status(201).json({ ok: true, work });
});

router.put("/admin/works/:id", requireAdmin, upload.single("image"), async (req, res) => {
  const { title, category, description, liveLink, order, published } = req.body;
  const update = {
    title: title?.trim(),
    category: category?.trim(),
    description: description?.trim(),
    liveLink: liveLink?.trim(),
    order: order !== undefined ? Number(order) : undefined,
    published: published !== undefined ? published !== "false" : undefined,
  };
  if (req.body.techStack !== undefined) update.techStack = parseList(req.body.techStack);
  if (req.file) update.image = publicPathFor("works", req.file.filename);

  Object.keys(update).forEach((k) => update[k] === undefined && delete update[k]);

  const work = await Work.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!work) return res.status(404).json({ ok: false, message: "Work not found." });

  res.json({ ok: true, work });
});

router.delete("/admin/works/:id", requireAdmin, async (req, res) => {
  const work = await Work.findByIdAndDelete(req.params.id);
  if (!work) return res.status(404).json({ ok: false, message: "Work not found." });
  res.json({ ok: true });
});

function parseList(value) {
  if (Array.isArray(value)) return value.map((v) => v.trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((v) => v.trim()).filter(Boolean);
  return [];
}

export default router;
