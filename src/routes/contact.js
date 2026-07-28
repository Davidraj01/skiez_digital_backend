// routes/contact.js
import { Router } from "express";
import ContactMessage from "../models/ContactMessage.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { sendContactEmail } from "../utils/mailer.js";

const router = Router();

router.get("/admin/contact", requireAdmin, async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ ok: true, messages });
});

router.post("/contact", async (req, res) => {
  try {
    const { name, email, subject = "", message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res
        .status(400)
        .json({ ok: false, message: "Name, email and message are required." });
    }

    const doc = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    const to = [process.env.HR_EMAIL, process.env.CEO_EMAIL]
      .filter(Boolean)
      .join(",");

    if (to) {
      const html = `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${doc.name}</p>
        <p><strong>Email:</strong> ${doc.email}</p>
        <p><strong>Subject:</strong> ${doc.subject || "N/A"}</p>
        <p><strong>Message:</strong></p>
        <p>${doc.message.replace(/\n/g, "<br/>")}</p>
        <hr/>
        <p>Message ID: ${doc._id}</p>
      `;

      sendContactEmail({
        to,
        subject: `New contact message: ${doc.subject || doc.name}`,
        html,
      }).catch((err) => console.error("Contact email error:", err));
    }

    return res.status(201).json({ ok: true, message: "Message received." });
  } catch (err) {
    console.error("Contact submit error:", err);
    return res
      .status(500)
      .json({ ok: false, message: "Server error. Try again later." });
  }
});

export default router;
