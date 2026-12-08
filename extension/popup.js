const result = document.getElementById("result");
document.getElementById("scan").addEventListener("click", async () => {
  result.textContent = "Scanning…";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const found = new Set();
        const endings = /\.(mp4|webm|ogg|mp3|m4a|wav)(\?|#|$)/i;
        document.querySelectorAll("video, audio").forEach(el => {
          if (el.currentSrc) found.add(el.currentSrc);
          if (el.src) found.add(el.src);
          el.querySelectorAll("source").forEach(s => { if (s.src) found.add(s.src); });
        });
        document.querySelectorAll("a[href]").forEach(a => {
          if (endings.test(a.href)) found.add(a.href);
        });
        return [...found].filter(url => /^https?:/i.test(url));
      }
    });
    const links = response[0].result || [];
    if (!links.length) {
      result.textContent = "কোনো সাধারণ direct media link পাওয়া যায়নি। Protected/DRM stream scan করা হয় না।";
      return;
    }
    const dashboard = "https://siamislam4441.github.io/new-link/";
    const target = dashboard + "?links=" + encodeURIComponent(JSON.stringify(links));
    const p = document.createElement("p");
    p.textContent = `${links.length}টি link পাওয়া গেছে। `;
    const a = document.createElement("a");
    a.href = target; a.textContent = "Open in 1DM Web Pro"; a.target = "_blank";
    p.appendChild(a);
    result.replaceChildren(p);
    links.forEach(url => {
      const div = document.createElement("div");
      const link = document.createElement("a");
      link.href = url; link.textContent = url; link.target = "_blank";
      div.appendChild(link); result.appendChild(div);
    });
  } catch (err) {
    result.textContent = "Scan করা যায়নি: " + err.message;
  }
});