async function analyze() {
  const file = document.getElementById("image").files[0];
  const moisture = document.getElementById("moisture").value;
  const temperature = document.getElementById("temperature").value;
  const outputDiv = document.getElementById("output");

  if (!file) {
    outputDiv.innerText = "❌ Upload image";
    return;
  }

  outputDiv.innerText = "🔄 Analyzing...";

  try {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("moisture", moisture);
    formData.append("temperature", temperature);

    const res = await fetch("/api/analyze", {
      method: "POST",
      body: formData
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || `Server error (${res.status})`);
    }

    const text = data.reply;

    const health = text.split("Health Status:")[1]?.split("Suggested Action:")[0];
    const action = text.split("Suggested Action:")[1]?.split("Similar Case:")[0];
    const caseStudy = text.split("Similar Case:")[1];

    outputDiv.innerHTML = `
      <h3>🌿 Health Status</h3>
      <p>${health?.trim() || "N/A"}</p>

      <h3>🧪 Suggested Action</h3>
      <p>${action?.trim() || "N/A"}</p>

      <h3>🔁 Similar Case</h3>
      <p>${caseStudy?.trim() || "N/A"}</p>
    `;
  } catch (err) {
    console.error(err);
    outputDiv.innerText = "❌ " + (err.message || "Error analyzing");
  }
}
