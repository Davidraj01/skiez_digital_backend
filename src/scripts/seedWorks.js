import dns from "dns";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Work from "../models/Work.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const works = [
  {
    title: "Marine Biodiversity",
    category: "NGO / Social Welfare",
    description:
      "Real-time ecosystem monitoring platform with integrated RSS feeds and data visualization.",
    techStack: ["React", "Node.js", "Tailwind"],
    liveLink: "https://marinebiodiversityconservation.com",
    image: "/uploads/works/marine-biodiversity.png",
    order: 1,
  },
  {
    title: "TASPEF",
    category: "Service Platform",
    description:
      "Official platform for TASPEF, driving social impact through community initiatives and digital outreach.",
    techStack: ["React", "Tailwind", "Framer Motion"],
    liveLink: "https://taspef.org/",
    image: "/uploads/works/taspef.png",
    order: 2,
  },
  {
    title: "Divine Laundry",
    category: "Service Platform",
    description:
      "Modern on-demand laundry booking system with real-time order tracking and slot scheduling.",
    techStack: ["MERN Stack", "Redux", "Stripe"],
    liveLink: "https://www.divinelaundry.co.in/",
    image: "/uploads/works/divine-laundry.png",
    order: 3,
  },
  {
    title: "We Buy Trees",
    category: "Service Platform",
    description:
      "Modern on-demand laundry booking system with real-time order tracking and slot scheduling.",
    techStack: ["MERN Stack", "Redux", "Stripe"],
    liveLink: "https://webuytree.vercel.app/",
    image: "/uploads/works/we-buy-trees.jpeg",
    order: 4,
  },
  {
    title: "MBCT Mobile App",
    category: "NGO / Social Welfare",
    description:
      "Modern on-demand laundry booking system with real-time order tracking and slot scheduling.",
    techStack: ["MERN Stack", "Redux", "Stripe"],
    liveLink:
      "https://play.google.com/store/apps/details?id=com.skiez.marine_trust&pcampaignid=web_share",
    image: "/uploads/works/mbct-app.png",
    order: 5,
  },
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const work of works) {
    await Work.findOneAndUpdate({ title: work.title }, work, { upsert: true });
  }

  console.log(`Seeded ${works.length} works.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
