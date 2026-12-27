import fs from "fs";
import dns from "dns";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const env = fs.readFileSync(".env.local", "utf8");
const m = env.match(/^MONGODB_URI=(.*)$/m);
const uri = m ? m[1].trim().replace(/^["']|["']$/g, "") : "";

async function run() {
  await mongoose.connect(uri);
  const admins = await User.find({ role: "admin" }).select("name email status").lean();
  console.log("EXISTING_ADMINS:", JSON.stringify(admins));

  if (admins.length === 0) {
    const hash = await bcrypt.hash("AdminVirexa2027!", 10);
    await User.create({
      name: "Shafa Disya Aulia (Super Admin)",
      email: "admin@virexa.app",
      password: hash,
      role: "admin",
      status: "active",
    });
    console.log("CREATED_ADMIN: admin@virexa.app / AdminVirexa2027!");
  }
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
