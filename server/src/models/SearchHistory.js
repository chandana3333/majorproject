import mongoose from "mongoose";

const searchHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    query: { type: String, required: true, trim: true },
    category: { type: String, default: "general" },
    resultsCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("SearchHistory", searchHistorySchema);
