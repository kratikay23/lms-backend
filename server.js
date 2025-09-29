import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import scormRoutes from "./routes/scorm.js";

// Later you can import authRoutes, courseRoutes, etc.
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// __dirname replacement in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static SCORM content
app.use("/", express.static(path.join(__dirname, "../public")));

// Routes
app.use("/", scormRoutes);
// Default route
app.get("/", (req, res) => {
  res.send("LMS Backend Running 🚀");
});

// MongoDB connection + start server
mongoose.connect(process.env.DB)
  .then(() => {
    console.log("✅ MongoDB connected");
    const PORT = 3000;
    app.listen(PORT, () => {+
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err.message);
  });

