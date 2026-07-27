import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    filename: { type: String, required: true, trim: true },
    originalName: { type: String, trim: true },
    pages: { type: Number, default: 0 },
    totalChunks: { type: Number, default: 0 },
    namespace: { type: String, trim: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    summary: { type: String, default: "" },
    filePath: { type: String, trim: true },
    usedOcr: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Document = mongoose.model("Document", documentSchema);

export default Document;
