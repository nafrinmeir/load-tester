const form = document.getElementById("load-form");
const statusDiv = document.getElementById("status");
const resultsDiv = document.getElementById("results");
const resTestId = document.getElementById("res-test-id");
const resUrl = document.getElementById("res-url");
const resTotal = document.getElementById("res-total");
const resTableBody = document.getElementById("res-table-body");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  resultsDiv.style.display = "none";
  statusDiv.textContent = "Starting test...";

  const formData = new FormData(form);
  const payload = {
    target_url: formData.get("target_url"),
    total_requests: Number(formData.get("total_requests")),
    delay_ms: Number(formData.get("delay_ms")),
  };

  try {
    const resp = await fetch("/api/start-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      let errText = resp.statusText;
      try {
        const err = await resp.json();
        if (err.error) errText = err.error;
      } catch (_) {}
      statusDiv.textContent = "Error: " + errText;
      return;
    }

    const data = await resp.json();
    const testId = data.test_id;
    statusDiv.textContent =
      "Test started. Test ID: " + testId + ". Collecting results...";

    setTimeout(() => fetchResults(testId), 3000);
  } catch (err) {
    console.error(err);
    statusDiv.textContent = "Unexpected error while starting test.";
  }
});

async function fetchResults(testId) {
  try {
    const resp = await fetch(`/api/results/${testId}`);
    if (resp.status === 404) {
      statusDiv.textContent =
        "Results not ready yet, trying again in 2s...";
      setTimeout(() => fetchResults(testId), 2000);
      return;
    }

    if (!resp.ok) {
      statusDiv.textContent =
        "Error fetching results: " + resp.statusText;
      return;
    }

    const data = await resp.json();
    renderResults(data);
  } catch (err) {
    console.error(err);
    statusDiv.textContent = "Error fetching results.";
  }
}

function renderResults(data) {
  statusDiv.textContent = "Test finished.";
  resultsDiv.style.display = "block";

  resTestId.textContent = data.test_id;
  resUrl.textContent = data.target_url;
  resTotal.textContent = data.total_requests;

  resTableBody.innerHTML = "";

  const results = data.results || {};
  Object.entries(results).forEach(([code, count]) => {
    const tr = document.createElement("tr");
    const tdCode = document.createElement("td");
    const tdCount = document.createElement("td");
    tdCode.textContent = code;
    tdCount.textContent = count;
    tr.appendChild(tdCode);
    tr.appendChild(tdCount);
    resTableBody.appendChild(tr);
  });
}
