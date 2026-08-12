import multer from "multer";
import { analyzePlant } from "../server/services/aiService.js";

export const config = {
  api: {
    bodyParser: false
  }
};

const upload = multer();
const supportedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  upload.single("image")(req, res, async (err) => {
    try {
      if (err) throw err;
      if (!req.file) {
        return res.status(400).json({ error: "Please upload an image" });
      }

      if (!supportedImageTypes.has(req.file.mimetype)) {
        return res.status(400).json({
          error: "Please upload a JPG, PNG, or WEBP image. HEIC images are not supported."
        });
      }

      const { moisture, temperature, cropType = "General plant" } = req.body;
      const base64Image = req.file.buffer.toString("base64");

      const prompt = `
      You are an expert plant health assistant.

      Use the sensor data to assess the plant. A plant image was uploaded, but do not claim visual details unless they are provided in text.

      Respond in this strict format:
      Health Status:
      (Explain clearly what condition the plant is in and why)

      Suggested Action:
      (Give practical steps like watering, sunlight, nutrients)

      Similar Case:
      (Give a real-life type example of a similar issue and how it was solved)

      Sensor Data:
      Crop Type: ${cropType}
      Moisture: ${moisture}
      Temperature: ${temperature}
      `;

      const reply = await analyzePlant(prompt, base64Image, req.file.mimetype);

      res.status(200).json({ reply });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: error.message || "Server error" });
    }
  });
}
