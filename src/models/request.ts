import mongoose from "mongoose";
import type { IRequest, RequestCombinedModel } from "../types/types.ts";

const requestSchema = new mongoose.Schema<IRequest>({
  type: {
    type: String,
    enum: ["השחרה", "אישור כניסה", "קידוד חוגר", "חתימת טופס שוס"],
    trim: true,
    required: true
  },
  owner: {
    type: Number,
    length: 7,
    required: true
  },
  details: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: new Date().setHours(0, 0, 0, 0)
  },
  status: {
    type: String,
    enum: ["פתוח", "סגור"],
    default: "פתוח"
  },
  approved: {
    type: Boolean
  },
  refusalReason: {
    type: String,
    trim: true
  }
});

const Request = mongoose.model<IRequest, RequestCombinedModel>("Request", requestSchema);

export default Request;
