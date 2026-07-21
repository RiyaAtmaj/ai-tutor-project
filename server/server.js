import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import path from "path";
import { fileURLToPath } from "url";
import analyzeRoute from "./routes/analyze.js";

dotenv.config({ quiet: true });

const app = express();

// 🔥 ADD THIS PART HERE
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// middleware
app.use(cors());
app.use(express.json());

// 🔥 THIS LINE SERVES YOUR FRONTEND
app.use(express.static(path.join(__dirname, "..")));

// routes
app.use("/analyze", analyzeRoute);
app.use("/api/analyze", analyzeRoute);

// start server
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port} 🚀`);
});
