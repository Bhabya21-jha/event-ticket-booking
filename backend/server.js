import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/event.js";
import ticketRoutes from "./routes/ticket.js";   // imports ke saath


const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/event", eventRoutes);
app.use("/api/ticket", ticketRoutes);            // event wali line ke neeche

app.get("/", (req, res) => res.send("API IS WORKING"));

const PORT = process.env.PORT || 8000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  })
  .catch((err) => console.log("MongoDB error:", err.message));