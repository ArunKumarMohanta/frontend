async function startVerification() {
  const verFileInput = document.getElementById("verFileInput");
  const verStatus = document.getElementById("verStatus");
  const creatorDetails = document.getElementById("creatorDetails");
  const aiAnalysis = document.getElementById("aiAnalysis");

  if (verFileInput.files.length === 0) {
    alert("Please upload a file for verification.");
    return;
  }

  const file = verFileInput.files[0];
  const base64Image = await convertToBase64(file);

  verStatus.textContent = "🔄 Extracting pointer...";

  // Simulate pointer extraction
  setTimeout(async () => {
    const simulatedPointer = "LqXhXso";
    verStatus.textContent = `✅ Tracker ID extracted: ${simulatedPointer}`;

    // Show the section early so cold-start / retry / error messages are visible
    aiAnalysis.textContent = "🔍 Analyzing image with AI...";
    creatorDetails.classList.remove("hidden");
    await analyzeWithRetry(base64Image, aiAnalysis, creatorDetails);
  }, 2000);
}

async function analyzeWithRetry(base64Image, aiAnalysis, creatorDetails, attempt = 1) {
  const wakeTimer = setTimeout(() => {
    aiAnalysis.textContent =
      "⏳ Waking Render free-tier backend (~30–60s cold start)... please wait.";
  }, 6000);

  try {
    const response = await fetch("https://server-eocz.onrender.com/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64Image }),
    });
    clearTimeout(wakeTimer);

    const data = await response.json();
    aiAnalysis.innerHTML = `<strong>AI Analysis:</strong><br>${
      data.analysis ? data.analysis.replace(/\n/g, "<br>") : "No analysis available"
    }`;
    creatorDetails.classList.remove("hidden");
  } catch (error) {
    clearTimeout(wakeTimer);
    console.error("AI Analysis Error:", error);

    if (attempt < 2) {
      aiAnalysis.textContent =
        "🔄 Backend cold start / timeout. Retrying AI analysis once...";
      creatorDetails.classList.remove("hidden");
      setTimeout(
        () => analyzeWithRetry(base64Image, aiAnalysis, creatorDetails, attempt + 1),
        3000
      );
    } else {
      aiAnalysis.textContent =
        "❌ AI analysis timed out. Render free-tier may still be booting—wait 30s and try again.";
      creatorDetails.classList.remove("hidden");
    }
  }
}

// Convert uploaded file to Base64
function convertToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result.split(",")[1];
      resolve(base64String);
    };
    reader.onerror = reject;
  });
}

function processPayment() {
  const paymentStatus = document.getElementById("paymentStatus");
  const downloadCreatorSection = document.getElementById("downloadCreatorSection");
  const verFileInput = document.getElementById("verFileInput");

  paymentStatus.textContent = "💳 Processing payment...";
  paymentStatus.classList.remove("hidden");

  setTimeout(() => {
    paymentStatus.textContent = "✅ Payment successful!";
    const file = verFileInput.files[0];
    const downloadCreatorLink = document.getElementById("downloadCreatorLink");
    downloadCreatorLink.href = URL.createObjectURL(file);
    downloadCreatorSection.classList.remove("hidden");
  }, 2000);
}
