import { GoogleGenAI } from "@google/genai";

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export async function analyzePlant(prompt, base64Image) {
  const response = await client.interactions.create({
    model: "gemini-3-flash-preview",
    input: [
      { type: "text", text: prompt },
      {
        type: "image",
        mime_type: "image/jpeg",
        data: base64Image
      }
    ]
  });

  return response.outputs[response.outputs.length - 1].text;
}
