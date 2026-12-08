const express = require("express");
const cors = require("cors");
const dns = require("node:dns").promises;
const http = require("node:http");
const https = require("node:https");
const ipaddr = require("ipaddr.js");

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_BYTES = 200 * 1024 * 1024;
const ALLOWED_ORIGINS = [
  "https://siamislam4441.github.io",
  "http://localhost:8080",
  "http://127.0.0.1:8080"
];

app.use(cors({origin: ALLOWED_ORIGINS, methods:["GET","POST"], allowedHeaders:["Content-Type"]}));
app.use(express.json({limit:"10kb"}));

app.get("/", (_req,res) => res.type("text").send("1DM Web Pro Backend is running!"));
app.get("/api/health", (_req,res) => res.json({ok:true,name:"1DM Web Pro API",status:"online"}));

function isPublicAddress(address) {
  try { return ipaddr.parse(address).range() === "unicast"; }
  catch { return false; }
}

async function resolvePublic(hostname) {
  if (hostname === "localhost" || hostname.endsWith(".localhost")) throw new Error("Local network URLs are not allowed.");
  const records = await dns.lookup(hostname, {all:true, verbatim:true});
  if (!records.length || records.some(r => !isPublicAddress(r.address))) {
    throw new Error("This host is not a permitted public internet address.");
  }
  return records[0];
}

function requestOnce(url, address) {
  return new Promise((resolve,reject) => {
    const secure = url.protocol === "https:";
    const transport = secure ? https : http;
    const options = {
      protocol:url.protocol, hostname:url.hostname, port:url.port || (secure ? 443 : 80),
      path:url.pathname + url.search, method:"GET",
      headers:{"User-Agent":"1DM-Web-Pro/1.1","Accept":"video/*,audio/*,application/octet-stream;q=0.9"},
      timeout:20000,
      lookup:(_host,_opts,cb) => cb(null,address.address,address.family),
      servername: secure ? url.hostname : undefined
    };
    const req = transport.request(options, resolve);
    req.on("timeout", () => req.destroy(new Error("The source server timed out.")));
    req.on("error", reject);
    req.end();
  });
}

function safeFilename(url) {
  let name = decodeURIComponent(url.pathname.split("/").pop() || "media-download");
  name = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").slice(0,120);
  return name || "media-download";
}

app.post("/api/download", async (req,res) => {
  let current;
  try {
    current = new URL(req.body && req.body.url);
    if (!["http:","https:"].includes(current.protocol) || current.username || current.password) {
      return res.status(400).json({error:"শুধু public http/https URL ব্যবহার করা যাবে।"});
    }
    for (let redirects = 0; redirects <= 3; redirects++) {
      const address = await resolvePublic(current.hostname);
      const upstream = await requestOnce(current,address);
      const code = upstream.statusCode || 0;

      if ([301,302,303,307,308].includes(code)) {
        upstream.resume();
        const location = upstream.headers.location;
        if (!location || redirects === 3) return res.status(400).json({error:"Too many or invalid redirects."});
        current = new URL(location,current);
        if (!["http:","https:"].includes(current.protocol)) return res.status(400).json({error:"Unsupported redirect protocol."});
        continue;
      }

      if (code < 200 || code >= 300) {
        upstream.resume();
        return res.status(400).json({error:`Source server returned HTTP ${code}.`});
      }

      const type = String(upstream.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
      const path = current.pathname.toLowerCase();
      const looksLikeMedia = /\.(mp4|m4v|webm|mov|mp3|m4a|aac|wav|ogg|oga|opus|3gp)$/i.test(path);
      const allowedType = type.startsWith("video/") || type.startsWith("audio/") || type === "application/octet-stream";
      if (!allowedType || (type === "application/octet-stream" && !looksLikeMedia)) {
        upstream.resume();
        return res.status(415).json({error:"এটি সরাসরি সমর্থিত ভিডিও/অডিও ফাইল নয়। ওয়েবপেজ URL বা protected stream সমর্থিত নয়।"});
      }

      const length = Number(upstream.headers["content-length"] || 0);
      if (length > MAX_BYTES) {
        upstream.destroy();
        return res.status(413).json({error:"ফাইলটি ২০০ MB সীমার চেয়ে বড়।"});
      }
      const filename = safeFilename(current);
      res.setHeader("Content-Type", type || "application/octet-stream");
      res.setHeader("Content-Disposition", `attachment; filename="${filename.replace(/"/g,"")}"`);
      res.setHeader("Cache-Control","no-store");
      if (length) res.setHeader("Content-Length",String(length));

      let received = 0;
      upstream.on("data", chunk => {
        received += chunk.length;
        if (received > MAX_BYTES) {
          upstream.destroy(new Error("File exceeds the 200 MB limit."));
          if (!res.headersSent) res.status(413);
          res.end();
        }
      });
      upstream.on("error", () => { if (!res.destroyed) res.destroy(); });
      upstream.pipe(res);
      return;
    }
  } catch (err) {
    if (!res.headersSent) res.status(400).json({error:err.message || "Download could not be started."});
    else res.destroy();
  }
});

app.listen(PORT,"0.0.0.0",() => console.log(`Backend listening on ${PORT}`));