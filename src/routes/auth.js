import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username?.trim() || !password) {
    return res.status(400).json({ ok: false, message: "Username and password are required." });
  }

  const admin = await Admin.findOne({ username: username.trim().toLowerCase() });
  if (!admin) {
    return res.status(401).json({ ok: false, message: "Invalid credentials." });
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    return res.status(401).json({ ok: false, message: "Invalid credentials." });
  }

  const token = jwt.sign(
    { sub: admin._id.toString(), username: admin.username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return res.json({ ok: true, token, username: admin.username });
});

router.get("/admin/me", requireAdmin, (req, res) => {
  res.json({ ok: true, username: req.admin.username });
});

export default router;
