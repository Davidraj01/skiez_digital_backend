
import express from "express";
import ChatbotLead from "../models/ChatbotLead.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = express.Router();
// Get all chatbot leads (Admin only)
router.get("/chatbot/leads", requireAdmin, async (req, res) => {
  try {
    const leads = await ChatbotLead.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      leads,
    });
  } catch (error) {
    console.error("Fetch chatbot leads error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chatbot leads.",
    });
  }
});

// Update chatbot lead status (Admin only)
router.patch("/chatbot/leads/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["New", "Contacted", "Converted"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead status.",
      });
    }

    const lead = await ChatbotLead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead status updated successfully.",
      lead,
    });
  } catch (error) {
    console.error("Update chatbot lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update lead status.",
    });
  }
});

// Delete chatbot lead (Admin only)
router.delete("/chatbot/leads/:id", requireAdmin, async (req, res) => {
  try {
    const lead = await ChatbotLead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("Delete chatbot lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete chatbot lead.",
    });
  }
});

// Save chatbot customer enquiry
router.post("/chatbot/leads", async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required details.",
      });
    }

    const lead = await ChatbotLead.create({
      name,
      email,
      phone,
      message,
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      leadId: lead._id,
    });
  } catch (error) {
    console.error("Chatbot lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry. Please try again.",
    });
  }
});

export default router;
