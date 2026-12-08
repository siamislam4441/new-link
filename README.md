# 1DM Web Pro

A responsive, mobile-friendly download dashboard with an optional Chromium extension and a minimal health-check backend.

## Publish the web app with GitHub Pages

1. Create a **public** GitHub repository named `1dm-web-pro`.
2. Upload **all files and folders in this project** to the repository root (not the containing folder).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then Save.
6. Wait for the Pages deployment. Your site URL will appear in Settings → Pages.

The static web app is in the repository root so GitHub Pages can publish it directly.

## Use on mobile

Open the published Pages URL in your phone browser. The responsive dashboard supports direct, publicly accessible HTTP(S) media/file URLs. You can use the browser's Add to Home Screen option where available.

## Desktop browser extension

The `extension/` folder contains a Chromium Manifest V3 starter extension:

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked** and choose the `extension` folder.
4. Start the web app locally at `http://localhost:8080` for the extension's current dashboard handoff, or edit `extension/popup.js` to point to your published GitHub Pages URL.

For a hosted deployment, change the dashboard URL in `extension/popup.js` from `http://localhost:8080/` to your GitHub Pages URL.

## Optional backend

The `backend/` folder contains a minimal Express health endpoint. GitHub Pages cannot run Node.js; deploy this folder separately to a Node-compatible hosting service if you need the API.

## Limitations and safety

- A webpage/PWA cannot inspect other tabs or arbitrary websites. Detection requires browser extension support.
- Mobile Chrome generally does not support desktop Chrome extensions. Mobile use is through the web dashboard and direct URLs; extension support varies by mobile browser.
- Direct downloads depend on the source server, browser permissions, CORS behavior, and file response headers.
- Pause/resume depends on server support and is not implemented in this starter.
- DRM-protected, access-controlled, or login-protected media is not bypassed. Dynamic streams, blob URLs, HLS/DASH, and site-specific players may not be detected.
- This project does not provide an arbitrary URL proxy or bypass website restrictions.
