import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

let groq;

const retryableErrorPatterns = [
  /quota/i,
  /rate limit/i,
  /rate_limit/i,
  /too many requests/i,
  /429/
];

function extractSensorValue(prompt, label) {
  const match = prompt.match(new RegExp(`${label}:\\s*([^\\n]+)`, "i"));
  return match?.[1]?.trim() || "not provided";
}

function isRetryableQuotaError(error) {
  const message = [
    error?.message,
    error?.error?.message,
    error?.status,
    error?.code
  ]
    .filter(Boolean)
    .join(" ");

  return retryableErrorPatterns.some((pattern) => pattern.test(message));
}

function buildSensorBasedAnalysis(prompt, reason) {
  const moisture = extractSensorValue(prompt, "Moisture");
  const temperature = extractSensorValue(prompt, "Temperature");
  const moistureNumber = Number.parseFloat(moisture);
  const temperatureNumber = Number.parseFloat(temperature);

  const moistureNote = Number.isFinite(moistureNumber)
    ? moistureNumber < 30
      ? "The soil moisture is low, so the plant may be underwatered."
      : moistureNumber > 75
        ? "The soil moisture is high, so the plant may be overwatered."
        : "The soil moisture is in a reasonable middle range."
    : "The moisture value is missing or unclear.";

  const temperatureNote = Number.isFinite(temperatureNumber)
    ? temperatureNumber < 15
      ? "The temperature is cool, which can slow growth."
      : temperatureNumber > 35
        ? "The temperature is high, which can stress the plant."
        : "The temperature looks comfortable for many common plants."
    : "The temperature value is missing or unclear.";

  return `Health Status:
${reason} ${moistureNote} ${temperatureNote}

Suggested Action:
Check the leaves and top layer of soil. If the soil feels dry, water slowly until it is evenly moist. If it feels wet, wait before watering again and make sure the pot drains well. Keep the plant in bright indirect sunlight and check it again later.

Similar Case:
A plant with moisture ${moisture} and temperature ${temperature} often improves after the watering schedule is corrected and the plant is moved away from harsh heat, cold, or direct afternoon sun.`;
}

function getGroqClient() {
  if (!groq) {
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });
  }

  return groq;
}

export async function analyzePlant(prompt) {
  if (!process.env.GROQ_API_KEY) {
    return buildSensorBasedAnalysis(
      prompt,
      "AI analysis is not configured because GROQ_API_KEY is missing, so this is a basic sensor-based result."
    );
  }

  try {
    const completion = await getGroqClient().chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are an expert botanist. Always answer in this exact format:\n\nHealth Status:\n...\n\nSuggested Action:\n...\n\nSimilar Case:\n..."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.4
    });

    const text = completion.choices[0]?.message?.content?.trim();

    if (!text) {
      return buildSensorBasedAnalysis(
        prompt,
        "The AI returned an empty response, so this is a basic sensor-based result."
      );
    }

    return text;
  } catch (error) {
    if (isRetryableQuotaError(error)) {
      return buildSensorBasedAnalysis(
        prompt,
        "The AI provider is temporarily rate-limited, so this is a basic sensor-based result."
      );
    }

    throw error;
  }
}
