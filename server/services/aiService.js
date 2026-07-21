import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

function getErrorMessage(err) {
  try {
    const parsed = JSON.parse(err.message);
    return parsed.error?.message || err.message;
  } catch {
    return err.message;
  }
}

export async function analyzePlant(prompt, base64Image, mimeType = "image/jpeg") {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-flash-latest",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Image
              }
            }
          ]
        }
      ]
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response");
    }

    return response.text;
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}
