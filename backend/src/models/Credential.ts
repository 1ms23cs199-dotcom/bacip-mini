import mongoose, { type InferSchemaType, type Model } from "mongoose";

const CredentialSchema = new mongoose.Schema(
  {
    credentialId: { type: Number, required: true, unique: true, index: true },
    studentAddress: { type: String, required: true },

    name: { type: String, required: true },
    course: { type: String, required: true },
    university: { type: String, required: true },
    year: { type: String, required: true },
    grade: { type: String, required: true },

    chainId: { type: Number },
    contractAddress: { type: String },
    txHash: { type: String },
  },
  { timestamps: true },
);

// This creates a TypeScript type from your schema definition:
export type Credential = InferSchemaType<typeof CredentialSchema>;

// Tell mongoose that this model uses that type:
export const CredentialModel: Model<Credential> =
  (mongoose.models.Credential as Model<Credential>) ||
  mongoose.model<Credential>("Credential", CredentialSchema);
