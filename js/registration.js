function processRegistrationPayment() {
  const fileInput = document.getElementById("fileInput");
  const uploaderNameInput = document.getElementById("uploaderName");
  const regStatus = document.getElementById("regStatus");

  if (fileInput.files.length === 0) {
    alert("Please upload a media file first.");
    return;
  }

  if (!uploaderNameInput.value.trim()) {
    alert("Please enter your name.");
    return;
  }

  const file = fileInput.files[0];
  const uploaderName = uploaderNameInput.value.trim();
  
  regStatus.textContent = "💳 Processing payment...";

  // Simulate payment and registration
  setTimeout(() => {
    regStatus.textContent = "✅ Payment successful! Starting registration...";
    startRegistrationProcess(file, uploaderName);
  }, 2000);
}

async function startRegistrationProcess(file, uploaderName, attempt = 1) {
  const regStatus = document.getElementById("regStatus");
  const downloadSection = document.getElementById("downloadSection");
  const downloadLink = document.getElementById("downloadLink");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("uploaderName", uploaderName);

  const wakeTimer = setTimeout(() => {
    regStatus.textContent =
      "⏳ Render free-tier server is waking up (cold start, ~30–60s)... please keep this tab open.";
  }, 6000);

  try {
    const response = await fetch("https://server-eocz.onrender.com/upload", {
      method: "POST",
      body: formData,
    });
    clearTimeout(wakeTimer);

    const data = await response.json();
    if (response.ok && data.success) {
      regStatus.innerHTML = "✅ Registration complete!";
      downloadLink.href = data.downloadLink;
      downloadLink.textContent = "Download Image";
      downloadSection.classList.remove("hidden");
    } else {
      regStatus.textContent = "❌ Registration failed! Please retry once the server wakes.";
    }
  } catch (error) {
    clearTimeout(wakeTimer);
    console.error("Error during registration:", error);

    if (attempt < 2) {
      regStatus.textContent =
        "🔄 Server may have been asleep. Retrying upload once...";
      setTimeout(() => startRegistrationProcess(file, uploaderName, attempt + 1), 3000);
    } else {
      regStatus.textContent =
        "❌ Request timed out or failed. Wait ~30s and click Pay again to retry.";
    }
  }
}
