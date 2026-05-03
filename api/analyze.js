import multer from "multer";
import { analyzePlant } from "../server/services/aiService.js";

export const config = {
  api: {
    bodyParser: false
  }
};

const upload = multer();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  upload.single("image")(req, res, async (err) => {
    try {
      if (err) throw err;

      const { moisture, temperature } = req.body;

      const prompt = `
      Analyze this plant.

      Moisture: ${moisture}
      Temperature: ${temperature}

      Give response in format:
      Health Status:
      Suggested Action:
      Similar Case:
      `;

      const result = await analyzePlant(prompt);

      res.status(200).json({
        health: result.health,
        action: result.action,
        caseStudy: result.caseStudy,
        twinId: Date.now().toString()
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Server error" });
    }
  });
}