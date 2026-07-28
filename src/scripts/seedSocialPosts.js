import dns from "dns";
import mongoose from "mongoose";
import dotenv from "dotenv";
import SocialPost from "../models/SocialPost.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const posts = Array.from({ length: 8 }, (_, i) => ({
  image: `/uploads/social/postImg${i + 1}.png`,
  order: i + 1,
}));

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const post of posts) {
    await SocialPost.findOneAndUpdate({ image: post.image }, post, { upsert: true });
  }

  console.log(`Seeded ${posts.length} social posters.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
