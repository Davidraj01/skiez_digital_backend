// server.js
import path from "path";
import dns from "dns";
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import applicationsRoute from "./routes/applications.js";
import authRoute from "./routes/auth.js";
import worksRoute from "./routes/works.js";
import postsRoute from "./routes/posts.js";
import socialRoute from "./routes/social.js";
import contactRoute from "./routes/contact.js";
import chatbotRoute from "./routes/chatbot.js";
import StoredImage from "./models/StoredImage.js";

// Windows/some networks: Node's DNS resolver refuses SRV queries against the
// local/router DNS server even though the OS resolver handles them fine.
// Point Node at public resolvers so mongodb+srv:// lookups succeed.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

const app = express();

// Security / logging
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan("dev"));

// JSON
app.use(express.json());

// CORS (allow configured origins; allow all in dev if not set)
const whitelist = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // mobile apps, curl, etc.
    if (!whitelist.length || whitelist.includes(origin)) return cb(null, true);
    return cb(new Error(`Blocked by CORS: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
// handle preflight for all routes
app.options("*", cors(corsOptions));

// Uploaded images
app.use("/uploads", express.static(path.resolve("uploads")));
// Admin-uploaded images are stored in MongoDB (disk on Render is ephemeral)
app.get("/uploads/:folder/:filename", async (req, res, next) => {
  try {
    const img = await StoredImage.findOne({
      folder: req.params.folder,
      filename: req.params.filename,
    });
    if (!img) return res.status(404).end();
    res.set("Content-Type", img.contentType);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.send(img.data);
  } catch (e) {
    next(e);
  }
});

// API routes
app.use("/api", applicationsRoute);
app.use("/api", authRoute);
app.use("/api", worksRoute);
app.use("/api", postsRoute);
app.use("/api", socialRoute);
app.use("/api", contactRoute);
app.use("/api", chatbotRoute);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB connected");
    app.listen(PORT, () =>
      console.log(`✅ Server running on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("Mongo connection error:", err);
    process.exit(1);
  }
}
//Success
start();
