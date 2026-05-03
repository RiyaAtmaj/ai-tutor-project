import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import path from "path";
import { fileURLToPath } from "url";
import analyzeRoute from "./routes/analyze.js";

dotenv.config();

const app = express();

// 🔥 ADD THIS PART HERE
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// middleware
app.use(cors());
app.use(express.json());

// 🔥 THIS LINE SERVES YOUR FRONTEND
app.use(express.static(path.join(__dirname, "../client")));

// routes
app.use("/analyze", analyzeRoute);

// start server
app.listen(3000, () => {
  console.log("Server running on port 3000 🚀");
});