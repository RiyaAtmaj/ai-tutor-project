import express from "express";
import multer from "multer";
import fs from "fs";
import { analyzePlant } from "../services/aiService.js";

const router = express.Router();
const upload = multer({ dest: "server/uploads/" });
const supportedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please upload an image" });
    }

    if (!supportedImageTypes.has(req.file.mimetype)) {
      return res.status(400).json({
        error: "Please upload a JPG, PNG, or WEBP image. HEIC images are not supported."
      });
    }

    const { moisture, temperature, cropType = "General plant" } = req.body;

    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");





    const prompt = `
You are an expert plant health assistant.

Use the sensor data to assess the plant. A plant image was uploaded, but do not claim visual details unless they are provided in text.

Respond in a clear, helpful, student-friendly way.

STRICT FORMAT:

🌿 Health Status:
(Explain clearly what condition the plant is in and why)

🧪 Suggested Action:
(Give practical steps like watering, sunlight, nutrients)

🔁 Similar Case:
(Give a real-life type example of similar issue and how it was solved)

Also:
- Keep language simple
- Be specific
- Do not be robotic

Sensor Data:
Crop Type: ${cropType}
Moisture: ${moisture}
Temperature: ${temperature}
`;

    







    const reply = await analyzePlant(prompt, base64Image, req.file.mimetype);

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Failed to analyze plant" });
  } finally {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
});

export default router;
