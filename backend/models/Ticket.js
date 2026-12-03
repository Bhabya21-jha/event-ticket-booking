import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isUsed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Ek student, ek event, ek hi ticket
ticketSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Ticket", ticketSchema);