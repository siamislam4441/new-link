// Change this only if your Render backend URL changes.
const API_BASE = "https://new-link-fxj8.onrender.com";
const statusEl = document.getElementById("backendStatus");
const messageEl = document.getElementById("message");
const listEl = document.getElementById("downloadList");
const urlInput = document.getElementById("mediaUrl");
const entries = [];

document.getElementById("backendUrl").textContent = API_BASE;

async function checkBackend() {
  statusEl.textContent = "Backend পরীক্ষা করা হচ্ছে…";
  statusEl.className = "status";
  try {
    const response = await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    statusEl.textContent = data.ok ? "অনলাইন — Backend ঠিকভাবে কাজ করছে।" : "Backend response পেয়েছি, কিন্তু status ঠিক নয়।";
    statusEl.className = `status ${data.ok ? "ok" : "bad"}`;
  } catch (err) {
    statusEl.textContent = "Backend-এর সঙ্গে সংযোগ হয়নি: " + err.message;
    statusEl.className = "status bad";
  }
}

function validDirectUrl(value) {
  try {
    const u = new URL(value);
    return ["http:", "https:"].includes(u.protocol);
  } catch { return false; }
}

function addEntry(value) {
  if (!validDirectUrl(value)) {
    messageEl.textContent = "সঠিক http/https URL দাও।";
    messageEl.className = "status bad";
    return false;
  }
  entries.unshift(value);
  renderList();
  messageEl.textContent = "লিংক তালিকায় যোগ হয়েছে।";
  messageEl.className = "status ok";
  return true;
}

function renderList() {
  listEl.innerHTML = "";
  if (!entries.length) {
    listEl.innerHTML = '<li class="muted">এখনো কোনো লিংক যোগ করা হয়নি।</li>';
    return;
  }
  entries.forEach((url) => {
    const li = document.createElement("li");
    li.className = "item";
    const a = document.createElement("a");
    a.href = url; a.textContent = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    li.appendChild(a); listEl.appendChild(li);
  });
}

function startDownload(value) {
  if (!validDirectUrl(value)) {
    messageEl.textContent = "সঠিক http/https URL দাও।";
    messageEl.className = "status bad";
    return;
  }
  const a = document.createElement("a");
  a.href = value;
  a.rel = "noopener";
  a.download = "";
  document.body.appendChild(a);
  a.click();
  a.remove();
  messageEl.textContent = "ডাউনলোড রিকোয়েস্ট পাঠানো হয়েছে। সাইটের নিয়মে ব্রাউজার নতুন ট্যাব খুলতে পারে।";
  messageEl.className = "status";
}

document.getElementById("checkBackend").addEventListener("click", checkBackend);
document.getElementById("addBtn").addEventListener("click", () => {
  if (addEntry(urlInput.value.trim())) urlInput.value = "";
});
document.getElementById("downloadBtn").addEventListener("click", () => startDownload(urlInput.value.trim()));

const params = new URLSearchParams(location.search);
const incoming = params.get("url");
if (incoming) { urlInput.value = incoming; addEntry(incoming); }
const incomingList = params.get("links");
if (incomingList) {
  try {
    JSON.parse(incomingList).forEach(addEntry);
  } catch { /* Ignore malformed extension data. */ }
}
checkBackend();
