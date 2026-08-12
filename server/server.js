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
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";

const server = app.listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Try PORT=3001 npm start.`);
    process.exit(1);
  }

  if (error.code === "EACCES" || error.code === "EPERM") {
    console.error(`Cannot open ${host}:${port}. Try HOST=127.0.0.1 PORT=3001 npm start.`);
    process.exit(1);
  }

  console.error("Server failed to start:", error);
  process.exit(1);
});
