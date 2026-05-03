import express from "express";
import multer from "multer";
import fs from "fs";
import { analyzePlant } from "../services/aiService.js";

const router = express.Router();
const upload = multer({ dest: "server/uploads/" });

router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { moisture, temperature } = req.body;

    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");





    const prompt = `
You are an expert plant health assistant.

Analyze the plant image and sensor data.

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
Moisture: ${moisture}
Temperature: ${temperature}
`;

    







    const reply = await analyzePlant(prompt, base64Image);

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
