import mongoose from "mongoose";
import type { IRequest } from "../types/models.ts";

const requestSchema = new mongoose.Schema<IRequest>({
  type: {
    type: String,
    enum: ["redact info", "entrence", "encode hoger", "sign on secret"],
    trim: true,
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  details: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: new Date()
  },
  status: {
    type: String,
    enum: ["open", "closed"],
    required: true
  },
  approved: {
    type: Boolean
  },
  refusalReason: {
    type: String,
    trim: true
  }
});

const Request = mongoose.model("Request", requestSchema)

export default Request