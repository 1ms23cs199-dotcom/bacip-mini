import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectMongo } from "./db.js";
import { CredentialModel } from "./models/Credential.js";
import { canonicalCredentialString, metadataHashBytes32 } from "./hash.js";

async function main() {
  await connectMongo();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.get("/", (_req, res) => {
    res.send("BACIP backend is running. Try /health");
  });
  app.post("/api/credentials", async (req, res) => {
    try {
      // Expect frontend to send credentialId AFTER on-chain issue succeeds
      const {
        credentialId,
        studentAddress,
        name,
        course,
        university,
        year,
        grade,
        chainId,
        contractAddress,
        txHash,
      } = req.body;

      if (
        credentialId === undefined ||
        !studentAddress ||
        !name ||
        !course ||
        !university ||
        !year ||
        !grade
      ) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const canonical = canonicalCredentialString({
        credentialId: Number(credentialId),
        studentAddress: String(studentAddress),
        name: String(name),
        course: String(course),
        university: String(university),
        year: String(year),
        grade: String(grade),
      });

      const computedHash = metadataHashBytes32(canonical);

      const doc = await CredentialModel.create({
        credentialId: Number(credentialId),
        studentAddress: String(studentAddress).trim().toLowerCase(),
        name: String(name).trim(),
        course: String(course).trim(),
        university: String(university).trim(),
        year: String(year).trim(),
        grade: String(grade).trim(),
        chainId,
        contractAddress,
        txHash,
      });

      // Return canonical + computedHash so frontend can compare with on-chain hash
      return res.status(201).json({
        ok: true,
        credential: doc,
        canonical,
        computedHash,
      });
    } catch (err: any) {
      // Duplicate credentialId (unique index) is common:
      if (err?.code === 11000) {
        return res.status(409).json({ error: "credentialId already exists" });
      }
      console.error(err);
      return res.status(500).json({ error: "Server error" });
    }
  });

  app.get("/api/credentials/:credentialId", async (req, res) => {
    const credentialId = Number(req.params.credentialId);
    if (!Number.isFinite(credentialId)) {
      return res.status(400).json({ error: "Invalid credentialId" });
    }

    const doc = await CredentialModel.findOne({ credentialId }).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });

    const canonical = canonicalCredentialString({
      credentialId: doc.credentialId,
      studentAddress: doc.studentAddress,
      name: doc.name,
      course: doc.course,
      university: doc.university,
      year: doc.year,
      grade: doc.grade,
    });

    const computedHash = metadataHashBytes32(canonical);

    return res.json({ credential: doc, canonical, computedHash });
  });

  const port = Number(process.env.PORT || 4000);
  app.listen(port, () =>
    console.log(`✅ API running on http://localhost:${port}`),
  );
}

main().catch((err) => {
  console.error("❌ Startup error:", err);
  process.exit(1);
});
