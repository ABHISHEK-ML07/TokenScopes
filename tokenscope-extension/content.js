console.log("🔥 TokenScope content script loaded");

// 🔍 Detect input box (ChatGPT / Gemini / Claude)
function getEditor() {
  return (
    document.querySelector("#prompt-textarea") ||
    document.querySelector('main div[contenteditable="true"]') ||
    document.querySelector('div[contenteditable="true"]') ||
    document.querySelector("textarea")
  );
}

// 📥 Get text
function getEditorText(el) {
  if (!el) return "";
  return el.value || el.innerText || el.textContent || "";
}

// 📤 Set text (IMPORTANT for ChatGPT)
function setEditorText(el, text) {
  if (!el) return;

  el.focus();

  if ("value" in el) {
    el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }

  // ChatGPT uses contenteditable → must simulate typing
  el.innerHTML = "";
  document.execCommand("insertText", false, text);
}

// 🛡️ SAFE popup (NO innerHTML injection)
function createPopup(text, saved) {
  const old = document.getElementById("tokenscope-popup");
  if (old) old.remove();

  const box = document.createElement("div");
  box.id = "tokenscope-popup";

  // 🎨 styles
  box.style.position = "fixed";
  box.style.right = "20px";
  box.style.bottom = "20px";
  box.style.width = "320px";
  box.style.zIndex = "999999";
  box.style.background = "#111827";
  box.style.color = "#fff";
  box.style.border = "1px solid #334155";
  box.style.borderRadius = "12px";
  box.style.boxShadow = "0 10px 30px rgba(0,0,0,0.45)";
  box.style.padding = "12px";
  box.style.fontFamily = "Segoe UI,Arial,sans-serif";

  // 🔹 Title
  const title = document.createElement("div");
  title.textContent = "⚡ Optimized Prompt";
  title.style.fontWeight = "700";
  title.style.marginBottom = "8px";

  // 🔹 TEXT (SAFE — no HTML injection)
  const textDiv = document.createElement("div");
  textDiv.textContent = text;   // ✅ SAFE
  textDiv.style.fontSize = "13px";
  textDiv.style.lineHeight = "1.5";
  textDiv.style.maxHeight = "120px";
  textDiv.style.overflow = "auto";

  // 🔹 Saved tokens
  const savedDiv = document.createElement("div");
  savedDiv.textContent = `Saved: ${saved} tokens`;
  savedDiv.style.marginTop = "8px";
  savedDiv.style.fontSize = "12px";
  savedDiv.style.color = "#94a3b8";

  // 🔹 Button
  const btn = document.createElement("button");
  btn.textContent = "Apply";
  btn.style.marginTop = "10px";
  btn.style.width = "100%";
  btn.style.padding = "8px";
  btn.style.border = "0";
  btn.style.borderRadius = "8px";
  btn.style.background = "#10b981";
  btn.style.color = "white";
  btn.style.cursor = "pointer";

  btn.onclick = () => {
    const editor = getEditor();
    if (editor) {
      setEditorText(editor, text);
    }
    box.remove();
  };

  // 🔧 append
  box.appendChild(title);
  box.appendChild(textDiv);
  box.appendChild(savedDiv);
  box.appendChild(btn);

  document.body.appendChild(box);
}

// 🔁 AUTO LOOP
let lastText = "";
let lastOptimized = "";

setInterval(async () => {
  const editor = getEditor();
  if (!editor) return;

  const prompt = getEditorText(editor).trim();

  if (!prompt || prompt.length < 12) return;
  if (prompt === lastText) return;

  lastText = prompt;

  try {
    const res = await fetch("http://127.0.0.1:8000/optimize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt,
        model: "gpt-4o-mini"
      })
    });

    const data = await res.json();

    if (!data.optimized_prompt) return;
    if (data.optimized_prompt === lastOptimized) return;

    lastOptimized = data.optimized_prompt;

    if (data.optimized_prompt.length < prompt.length) {
      createPopup(data.optimized_prompt, data.tokens_saved);
    }

  } catch (err) {
    console.error("❌ TokenScope error:", err);
  }

}, 2000);