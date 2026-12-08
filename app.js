const API = "https://new-link-fxj8.onrender.com";
const statusNode = document.getElementById("backendStatus");
const message = document.getElementById("message");
const button = document.getElementById("download");
const progress = document.getElementById("progress");
const input = document.getElementById("url");

async function check() {
  try {
    const r = await fetch(`${API}/api/health`);
    const d = await r.json();
    statusNode.textContent = d.ok ? "অনলাইন" : "সমস্যা";
    statusNode.className = d.ok ? "ok" : "bad";
  } catch {
    statusNode.textContent = "সংযোগ হয়নি";
    statusNode.className = "bad";
  }
}

function filenameFromDisposition(header) {
  if (!header) return "download";
  const utf = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf) { try { return decodeURIComponent(utf[1]); } catch {} }
  const plain = header.match(/filename="?([^";]+)"?/i);
  return plain ? plain[1] : "download";
}

button.addEventListener("click", async () => {
  const url = input.value.trim();
  if (!/^https?:\/\//i.test(url)) {
    message.textContent = "একটি বৈধ http/https direct media URL দাও।";
    message.className = "status bad";
    return;
  }
  button.disabled = true;
  progress.hidden = false; progress.value = 0;
  message.textContent = "ফাইল আনা হচ্ছে…";
  message.className = "status";
  try {
    const response = await fetch(`${API}/api/download`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({url})
    });
    if (!response.ok) {
      let reason = `Download failed (HTTP ${response.status})`;
      try { const data = await response.json(); if (data.error) reason = data.error; } catch {}
      throw new Error(reason);
    }
    const total = Number(response.headers.get("content-length") || 0);
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      chunks.push(value); received += value.length;
      if (total > 0) progress.value = Math.min(100, received / total * 100);
    }
    const blob = new Blob(chunks, {type: response.headers.get("content-type") || "application/octet-stream"});
    const filename = filenameFromDisposition(response.headers.get("content-disposition"));
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    progress.value = 100;
    message.textContent = `ডাউনলোড সম্পন্ন: ${filename}`;
    message.className = "status ok";
  } catch (err) {
    message.textContent = err.message + " — URL-টি সরাসরি media file কি না যাচাই করো।";
    message.className = "status bad";
  } finally {
    button.disabled = false;
  }
});
check();