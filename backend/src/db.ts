import mongoose from "mongoose";

export async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI in .env");

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || "bacip_mini",
  });

  console.log("✅ MongoDB connected:", mongoose.connection.name);
}
