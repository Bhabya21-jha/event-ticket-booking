import express from "express";
import Event from "../models/Event.js";
import Ticket from "../models/Ticket.js";
import { protect, organizerOnly } from "../middleware/auth.js";
import { upcomingCutoff } from "../utils/eventDate.js";

const router = express.Router();

// List upcoming events (anyone)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find({ date: { $gte: upcomingCutoff() } }).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// Get one event
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: "Invalid event ID" });
  }
});

// Create an event (organizer only)
router.post("/", protect, organizerOnly, async (req, res) => {
  try {
    const { name, date, venue, totalSeats, description, imageUrl } = req.body || {};

    if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
      return res.status(400).json({ message: "Image must be a valid http(s) link" });
    }

    const event = await Event.create({
      name,
      date,
      venue,
      totalSeats,
      description,
      imageUrl,
      organizerId: req.user.id,
    });

    res.status(201).json(event);
  } catch (err) {
    console.log(err.message);
    res.status(400).json({ message: "Fill all fields correctly" });
  }
});

// Escape a value for CSV (also blocks spreadsheet formula injection)
const csvCell = (value) => {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

// Attendee list for one event (organizer who created it)
router.get("/:id/attendees", protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.organizerId) !== req.user.id) {
      return res.status(403).json({ message: "This is not your event" });
    }

    const tickets = await Ticket.find({ eventId: event._id })
      .populate("userId", "name email")
      .sort({ createdAt: 1 });

    res.json({
      event: { name: event.name, date: event.date, totalSeats: event.totalSeats, bookedSeats: event.bookedSeats },
      attendees: tickets.map((t) => ({
        name: t.userId?.name,
        email: t.userId?.email,
        bookedAt: t.createdAt,
        checkedIn: t.isUsed,
      })),
    });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid event ID" });
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// CSV download
router.get("/:id/attendees.csv", protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.organizerId) !== req.user.id) {
      return res.status(403).json({ message: "This is not your event" });
    }

    const tickets = await Ticket.find({ eventId: event._id })
      .populate("userId", "name email")
      .sort({ createdAt: 1 });

    const rows = [["Name", "Email", "Booked at", "Checked in"].map(csvCell).join(",")];
    for (const t of tickets) {
      rows.push(
        [t.userId?.name, t.userId?.email, t.createdAt.toISOString(), t.isUsed ? "Yes" : "No"]
          .map(csvCell)
          .join(",")
      );
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="attendees.csv"');
    res.send(rows.join("\n"));
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;