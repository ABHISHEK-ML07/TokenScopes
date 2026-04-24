function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderHeatmap(promptText, tokenImportance) {
  const parts = promptText.match(/\b\w+\b|[^\w\s]/g) || [];
  return parts.map((segment) => {
    if (/^[^\w\s]$/.test(segment)) return segment + " ";

    const meta =
      tokenImportance[segment] ||
      tokenImportance[segment.charAt(0).toUpperCase() + segment.slice(1)] ||
      { level: "LOW", score: 0 };

    const cls = meta.level === "HIGH" ? "high" : meta.level === "MEDIUM" ? "medium" : "low";
    return `<span class="${cls}" title="score: ${meta.score} | ${meta.level}">${escapeHtml(segment)}</span>`;
  }).join(" ");
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("analyzeBtn");
  const result = document.getElementById("result");

  btn.addEventListener("click", async () => {
    const prompt = document.getElementById("prompt").value.trim();
    const model = document.getElementById("model").value;
    const compare = document.getElementById("compare").checked;

    if (!prompt) {
      result.innerHTML = `<div class="card">Enter a prompt first.</div>`;
      return;
    }

    result.innerHTML = `
      <div class="card">
        <div><b>Analyzing...</b></div>
        <div class="muted" style="margin-top:8px;">⏳ Calling LLM and scoring tokens</div>
        <progress style="width:100%;margin-top:10px"></progress>
      </div>
    `;

    try {
      const res = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, compare: false })
      });

      const data = await res.json();

      let html = `
        <div class="card">
          <div><b>Prompt tokens (API):</b> ${data.prompt_tokens_api}</div>
          <div><b>Response tokens:</b> ${data.response_tokens_api}</div>
          <div><b>Total tokens:</b> ${data.total_tokens_api}</div>
          <div><b>Original cost:</b> $${data.cost_original_usd}</div>
        </div>

        <div class="card">
          <div><b>Heatmap</b></div>
          <div style="line-height:2.0;margin-top:6px;">
            ${renderHeatmap(prompt, data.token_importance || {})}
          </div>
        </div>

        <div class="card">
          <div><b>Optimized Prompt</b></div>
          <div style="margin-top:6px;">${escapeHtml(data.optimized_prompt || "")}</div>
          <div class="muted" style="margin-top:6px;">Tokens saved (estimate): ${data.tokens_saved_est}</div>
        </div>
      `;

      if (data.optimization && data.optimization.survival_preview) {
        html += `<div class="card"><div><b>What survives compression</b></div><div style="margin-top:8px;line-height:2;">`;
        data.optimization.survival_preview.forEach(item => {
          const cls = item.keep ? "high" : "low";
          html += `<span class="${cls}">${escapeHtml(item.token)}</span> `;
        });
        html += `</div></div>`;
      }

      if (data.optimized_prompt) {
        html += `
          <div class="card">
            <div><b>Copy optimized prompt</b></div>
            <button class="copy" id="copyBtn">Copy</button>
          </div>
        `;
      }

      result.innerHTML = html;

      const copyBtn = document.getElementById("copyBtn");
      if (copyBtn && data.optimized_prompt) {
        copyBtn.onclick = async () => {
          await navigator.clipboard.writeText(data.optimized_prompt);
          copyBtn.textContent = "Copied!";
          setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
        };
      }
    } catch (err) {
      console.error(err);
      result.innerHTML = `<div class="card">Backend not reachable. Start FastAPI first.</div>`;
    }
  });
});