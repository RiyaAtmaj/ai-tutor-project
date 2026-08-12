const state = {
  hp: 88,
  mood: "healthy",
  cropType: "General plant",
  diagnosis: "No diagnosis yet",
  healthText: "Scan a plant to generate a health report.",
  treatmentSteps: [
    "Upload a clear plant photo",
    "Add moisture and temperature readings",
    "Run Diagnose Plant"
  ],
  severity: 18,
  lastScanTime: null
};

const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll("[data-page]");
const imageInput = document.getElementById("image");
const dropZone = document.getElementById("dropZone");
const uploadTitle = document.getElementById("uploadTitle");
const uploadMeta = document.getElementById("uploadMeta");
const analyzeBtn = document.getElementById("analyzeBtn");
const scanStatus = document.getElementById("scanStatus");
const weatherButton = document.getElementById("weatherButton");

function showPage(pageId) {
  pages.forEach((page) => page.classList.toggle("active", page.id === pageId));

  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function parseSection(text, start, end) {
  const section = text.split(start)[1];

  if (!section) return "";
  if (!end) return section.trim();

  return section.split(end)[0]?.trim() || "";
}

function buildDiagnosisName(healthText, cropType) {
  const lowerHealth = healthText.toLowerCase();

  if (lowerHealth.includes("blight")) return `${cropType} Blight Watch`;
  if (lowerHealth.includes("overwater")) return `${cropType} Overwatering Stress`;
  if (lowerHealth.includes("underwater") || lowerHealth.includes("dry")) return `${cropType} Low Moisture Stress`;
  if (lowerHealth.includes("heat")) return `${cropType} Heat Stress`;
  if (lowerHealth.includes("healthy")) return `${cropType} Healthy Growth`;

  return `${cropType} Care Alert`;
}

function estimateHealth(healthText, moisture, temperature) {
  let hp = 82;
  const lowerHealth = healthText.toLowerCase();
  const moistureNumber = Number.parseFloat(moisture);
  const temperatureNumber = Number.parseFloat(temperature);

  if (lowerHealth.includes("healthy")) hp += 10;
  if (lowerHealth.includes("low") || lowerHealth.includes("dry")) hp -= 16;
  if (lowerHealth.includes("high") || lowerHealth.includes("overwater")) hp -= 18;
  if (lowerHealth.includes("stress") || lowerHealth.includes("sick")) hp -= 18;
  if (lowerHealth.includes("blight") || lowerHealth.includes("pest")) hp -= 28;

  if (Number.isFinite(moistureNumber) && (moistureNumber < 30 || moistureNumber > 75)) hp -= 16;
  if (Number.isFinite(temperatureNumber) && (temperatureNumber < 15 || temperatureNumber > 35)) hp -= 12;

  return clamp(hp, 8, 100);
}

function getMoodFromHp(hp) {
  if (hp < 45) return "sick";
  if (hp < 72) return "warning";
  return "healthy";
}

function buildTreatmentSteps(actionText) {
  const cleaned = actionText
    .replace(/\s+/g, " ")
    .split(/\.|;|,/)
    .map((step) => step.trim())
    .filter((step) => step.length > 8)
    .slice(0, 5);

  if (cleaned.length) return cleaned;

  return [
    "Check soil moisture before watering again",
    "Move the plant into bright indirect sunlight",
    "Remove damaged leaves with clean tools",
    "Recheck plant condition tomorrow"
  ];
}

function updatePlantUI() {
  const hpFill = document.getElementById("hpFill");
  const hpValue = document.getElementById("hpValue");
  const plantAvatar = document.getElementById("plantAvatar");
  const plantMoodBadge = document.getElementById("plantMoodBadge");
  const plantNickname = document.getElementById("plantNickname");
  const lastScanSummary = document.getElementById("lastScanSummary");
  const cropTypeHome = document.getElementById("cropTypeHome");
  const scanTime = document.getElementById("scanTime");
  const healthBadge = document.getElementById("healthBadge");

  hpFill.style.width = `${state.hp}%`;
  hpValue.textContent = `${state.hp}%`;
  plantAvatar.className = `plant-avatar ${state.mood}`;
  plantMoodBadge.className = `status-pill ${state.mood === "sick" ? "sick" : "healthy"}`;
  plantMoodBadge.textContent = state.mood === "sick" ? "Needs treatment" : state.mood === "warning" ? "Watch closely" : "Healthy buddy";
  plantNickname.textContent = `${state.cropType} Pal`;
  lastScanSummary.textContent = state.healthText;
  cropTypeHome.textContent = state.cropType;
  scanTime.textContent = state.lastScanTime ? `Last scan: ${state.lastScanTime}` : "No scan yet";
  healthBadge.textContent = state.mood === "healthy" ? "Open care plan" : "Open clinic now";
}

function updateClinicUI() {
  const diagnosisName = document.getElementById("diagnosisName");
  const diagnosisText = document.getElementById("diagnosisText");
  const severityValue = document.getElementById("severityValue");
  const severityFill = document.getElementById("severityFill");
  const treatmentList = document.getElementById("treatmentList");

  diagnosisName.textContent = state.diagnosis;
  diagnosisText.textContent = state.healthText;
  severityFill.style.width = `${state.severity}%`;
  severityValue.textContent = state.severity > 68 ? "High" : state.severity > 38 ? "Medium" : "Low";

  treatmentList.innerHTML = "";
  state.treatmentSteps.forEach((step, index) => {
    const item = document.createElement("li");
    const checkbox = document.createElement("input");
    const label = document.createElement("span");

    checkbox.type = "checkbox";
    checkbox.id = `step-${index}`;
    label.textContent = step;

    item.append(checkbox, label);
    treatmentList.appendChild(item);
  });
}

function syncUI() {
  updatePlantUI();
  updateClinicUI();
}

function showFallbackWeather() {
  const weatherTemp = document.getElementById("weatherTemp");
  const weatherNote = document.getElementById("weatherNote");
  const humidityValue = document.getElementById("humidityValue");
  const humidityNote = document.getElementById("humidityNote");

  weatherTemp.textContent = "28 C";
  weatherNote.textContent = "Demo local condition. Refresh for live local weather.";
  humidityValue.textContent = "64%";
  humidityNote.textContent = "Comfortable for most crops.";
}

async function loadWeather() {
  const weatherTemp = document.getElementById("weatherTemp");
  const weatherNote = document.getElementById("weatherNote");
  const humidityValue = document.getElementById("humidityValue");
  const humidityNote = document.getElementById("humidityNote");

  if (!navigator.geolocation) {
    showFallbackWeather();
    return;
  }

  weatherButton.disabled = true;
  weatherButton.textContent = "Refreshing...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m`;
        const response = await fetch(url);
        const data = await response.json();
        const temp = Math.round(data.current.temperature_2m);
        const humidity = Math.round(data.current.relative_humidity_2m);

        weatherTemp.textContent = `${temp} C`;
        weatherNote.textContent = temp > 35 ? "Heat may lower plant HP." : "Weather is plant-friendly.";
        humidityValue.textContent = `${humidity}%`;
        humidityNote.textContent = humidity < 35 ? "Dry air can stress leaves." : "Humidity is helping the plant.";
      } catch {
        showFallbackWeather();
      } finally {
        weatherButton.disabled = false;
        weatherButton.textContent = "Refresh weather";
      }
    },
    () => {
      showFallbackWeather();
      weatherButton.disabled = false;
      weatherButton.textContent = "Refresh weather";
    },
    { enableHighAccuracy: false, timeout: 4500 }
  );
}

async function analyze() {
  const file = imageInput.files[0];
  const moisture = document.getElementById("moisture").value;
  const temperature = document.getElementById("temperature").value;
  const cropType = document.getElementById("cropType").value;

  if (!file) {
    scanStatus.textContent = "Please upload a plant image.";
    scanStatus.className = "error";
    return;
  }

  if (!moisture || !temperature) {
    scanStatus.textContent = "Add moisture and temperature before diagnosing.";
    scanStatus.className = "error";
    return;
  }

  scanStatus.textContent = "Diagnosing plant...";
  scanStatus.className = "";
  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Diagnosing...";

  try {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("moisture", moisture);
    formData.append("temperature", temperature);
    formData.append("cropType", cropType);

    const response = await fetch("/api/analyze", {
      method: "POST",
      body: formData
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Server error (${response.status})`);
    }

    const reply = data.reply || "";
    const health = parseSection(reply, "Health Status:", "Suggested Action:") || reply;
    const action = parseSection(reply, "Suggested Action:", "Similar Case:");

    state.cropType = cropType;
    state.healthText = health;
    state.hp = estimateHealth(health, moisture, temperature);
    state.mood = getMoodFromHp(state.hp);
    state.severity = 100 - state.hp;
    state.diagnosis = buildDiagnosisName(health, cropType);
    state.treatmentSteps = buildTreatmentSteps(action);
    state.lastScanTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    syncUI();
    scanStatus.textContent = "Diagnosis complete. Returning to greenhouse...";
    setTimeout(() => showPage("homePage"), 600);
  } catch (error) {
    scanStatus.textContent = "Connection error. Start the server, then try again.";
    scanStatus.className = "error";
    console.error(error);
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Diagnose Plant";
  }
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  uploadTitle.textContent = file ? file.name : "Drag & drop or upload image";
  uploadMeta.textContent = file ? "Ready for diagnosis" : "JPG, PNG, or WEBP plant photo";
});

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("dragover");

  const file = event.dataTransfer.files[0];
  if (!file) return;

  const transfer = new DataTransfer();
  transfer.items.add(file);
  imageInput.files = transfer.files;
  imageInput.dispatchEvent(new Event("change"));
});

analyzeBtn.addEventListener("click", analyze);
weatherButton.addEventListener("click", loadWeather);

document.getElementById("healButton").addEventListener("click", () => {
  state.hp = 100;
  state.mood = "healthy";
  state.severity = 0;
  state.healthText = `${state.cropType} has completed treatment and is back to a healthy, smiling state.`;
  state.diagnosis = `${state.cropType} Recovered`;
  syncUI();
  showPage("homePage");
});

syncUI();
showFallbackWeather();
