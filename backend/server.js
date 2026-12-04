import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/event.js";
import ticketRoutes from "./routes/ticket.js";

const app = express();

// Render is behind a proxy, so trust it to get the real client IP
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors());
app.use(express.json());

// Max 10 login/signup attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again after 15 minutes." },
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/event", eventRoutes);
app.use("/api/ticket", ticketRoutes);

app.get("/", (req, res) => res.send("API IS WORKING"));

const PORT = process.env.PORT || 8000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  })
  .catch((err) => console.log("MongoDB error:", err.message));