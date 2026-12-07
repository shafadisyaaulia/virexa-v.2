import mongoose from "mongoose";
import fs from "fs";
import path from "path";

function getMongoURI(): string {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  // Fallback membaca langsung dari .env.local jika dijalankan standalone script
  try {
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      const match = content.match(/^MONGODB_URI=(.+)$/m);
      if (match && match[1]) {
        const uri = match[1].trim();
        process.env.MONGODB_URI = uri;
        return uri;
      }
    }
  } catch {}

  return process.env.MONGODB_URI || "";
}

// Cache koneksi di global object supaya tidak membuat koneksi baru
// setiap kali hot-reload / serverless function dipanggil.
let cached = (global as any).mongooseConn;

if (!cached) {
  cached = (global as any).mongooseConn = { conn: null, promise: null };
}

export async function connectDB() {
  const uri = getMongoURI();
  if (!uri) {
    throw new Error("MONGODB_URI belum diset di .env.local atau environment variable.");
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
