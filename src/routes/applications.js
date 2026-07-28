// routes/applications.js
import { Router } from "express";
import Application from "../models/Application.js";
import { upload } from "../middleware/upload.js";
import { sendApplicationEmail } from "../utils/mailer.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/admin/applications", requireAdmin, async (req, res) => {
  const applications = await Application.find().sort({ createdAt: -1 });
  res.json({ ok: true, applications });
});

router.options("/apply", (_, res) => res.sendStatus(204)); // handle preflight

router.post("/apply", upload.single("resume"), async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      roleId = "",
      roleTitle = "",
      category = "jobs",
    } = req.body;

    if (!name?.trim() || !phone?.trim() || !email?.trim()) {
      return res
        .status(400)
        .json({ ok: false, message: "Missing required fields." });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ ok: false, message: "Resume file is required." });
    }

    // 1) Save to DB if you still want to keep a record (optional)
    const appDoc = await Application.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      roleId,
      roleTitle,
      category,
      resume: {
        // we no longer store on disk—just keep metadata
        filename: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        url: "", // not used with memory storage
      },
    });

    // 2) Email HR + CEO with attachment
    const to = [process.env.HR_EMAIL, process.env.CEO_EMAIL]
      .filter(Boolean)
      .join(",");

    const subject = `New ${category} application: ${name} – ${
      roleTitle || "N/A"
    }`;
    const html = `
      <h2>New Candidate Application</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Category:</strong> ${category}</p>
      <p><strong>Role:</strong> ${roleTitle || "N/A"} (ID: ${roleId || "-"})</p>
      <p>Resume attached.</p>
      <hr/>
      <p>Application ID: ${appDoc._id}</p>
    `;

    await sendApplicationEmail({
      to,
      subject,
      html,
      attachments: [
        {
          filename: req.file.originalname,
          content: req.file.buffer,
          contentType: req.file.mimetype,
        },
      ],
    });

    return res
      .status(201)
      .json({ ok: true, message: "Application received and emailed." });
  } catch (err) {
    console.error("Apply error:", err);
    return res
      .status(500)
      .json({ ok: false, message: "Server error. Try again later." });
  }
});

export default router;
