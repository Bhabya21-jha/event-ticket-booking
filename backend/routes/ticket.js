import express from "express";
import crypto from "crypto";
import QRCode from "qrcode";
import Event from "../models/Event.js";
import Ticket from "../models/Ticket.js";
import { protect, organizerOnly } from "../middleware/auth.js";
import { hasEnded, eventStartsAt } from "../utils/eventDate.js";

const router = express.Router();

// Book a ticket
router.post("/book/:eventId", protect, async (req, res) => {
  let seatTaken = false;
  const { eventId } = req.params;

  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can book tickets" });
    }

    // Do not allow booking for events that have ended
    const existing = await Event.findById(eventId);
    if (!existing) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (hasEnded(existing.date)) {
      return res.status(400).json({ message: "This event has ended" });
    }

    // Seat check and count increase in one query
    const event = await Event.findOneAndUpdate(
      { _id: eventId, $expr: { $lt: ["$bookedSeats", "$totalSeats"] } },
      { $inc: { bookedSeats: 1 } },
      { returnDocument: "after" }
    );
    if (!event) {
      return res.status(400).json({ message: "Sold out" });
    }
    seatTaken = true;

    await Ticket.create({ ticketId: crypto.randomUUID(), eventId, userId: req.user.id });
    res.status(201).json({ message: "Ticket booked successfully" });
  } catch (err) {
    // If the ticket was not created, give the seat back
    if (seatTaken) {
      await Event.updateOne({ _id: eventId }, { $inc: { bookedSeats: -1 } }).catch(console.log);
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "You have already booked a ticket for this event" });
    }
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// My tickets, with QR codes
router.get("/my", protect, async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id }).populate("eventId", "name date venue");
    const result = await Promise.all(
      tickets.map(async (t) => ({ ...t.toObject(), qr: await QRCode.toDataURL(t.ticketId) }))
    );
    res.json(result);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Verify a ticket at the gate (organizer only)
router.post("/verify", protect, organizerOnly, async (req, res) => {
  try {
    const { ticketId } = req.body || {};
    if (typeof ticketId !== "string") {
      return res.status(400).json({ message: "Invalid ticket" });
    }

    const ticket = await Ticket.findOne({ ticketId }).populate("eventId", "name organizerId date");
    if (!ticket) {
      return res.status(404).json({ message: "Invalid ticket" });
    }

    // Only the organizer who created the event can scan its tickets
    if (String(ticket.eventId.organizerId) !== req.user.id) {
      return res.status(403).json({ message: "This ticket is for another organizer's event" });
    }

    // Ticket is valid only on the event day
    if (hasEnded(ticket.eventId.date)) {
      return res.status(400).json({ message: "This event has ended" });
    }
    if (Date.now() < eventStartsAt(ticket.eventId.date).getTime()) {
      return res.status(400).json({ message: "Event has not started yet" });
    }

    // Mark as used in one atomic step, so the same ticket can't pass twice
    const updated = await Ticket.findOneAndUpdate(
      { _id: ticket._id, isUsed: false },
      { isUsed: true },
      { returnDocument: "after" }
    );
    if (!updated) {
      return res.status(400).json({ message: "Already used" });
    }

    res.json({ message: `Entry allowed: ${ticket.eventId.name}` });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Cancel my ticket (student only)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can cancel tickets" });
    }

    const ticket = await Ticket.findOne({ _id: req.params.id, userId: req.user.id }).populate("eventId", "date");
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    if (ticket.isUsed) {
      return res.status(400).json({ message: "A used ticket cannot be cancelled" });
    }
    if (ticket.eventId && hasEnded(ticket.eventId.date)) {
      return res.status(400).json({ message: "This event has ended" });
    }

    // Delete only if it is still unused, so a ticket scanned at the same moment cannot be cancelled
    const deleted = await Ticket.findOneAndDelete({ _id: ticket._id, userId: req.user.id, isUsed: false });
    if (!deleted) {
      return res.status(400).json({ message: "A used ticket cannot be cancelled" });
    }

    // Give the seat back
    await Event.updateOne({ _id: deleted.eventId, bookedSeats: { $gt: 0 } }, { $inc: { bookedSeats: -1 } });

    res.json({ message: "Ticket cancelled" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid ticket ID" });
    }
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;