import mongoose from "mongoose";

const UrlSchema=new mongoose.Schema({
 code: { type: String, required: true, unique: true },
 url: { type: String, required: true },
 clicks: { type: Number, default: 0 },
  lastClickedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
})

 export const UrlLink=mongoose.model("UrlLink",UrlSchema);