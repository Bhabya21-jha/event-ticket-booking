import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  imageUrl: { type: String, trim: true, default: "" },
  totalSeats: { type: Number, required: true, min: 1 },
  bookedSeats: { type: Number, default: 0 },
  organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

export default mongoose.model("Event", eventSchema);