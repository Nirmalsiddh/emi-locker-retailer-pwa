# EMI Locker Retailer Dashboard (Part 3 — Mobile-First PWA)

Installable Progressive Web App (PWA) for shopkeepers, wired 1-to-1 to **Part 2 (`emi-locker-backend`)** and **Part 1 (`emi-locker-android-dpc`)**.

## Features Implemented
- **Installable PWA:** Includes `manifest.webmanifest`, `sw.js` (app-shell caching with live network-only API reads), and an Add-to-Home-Screen install banner.
- **Retailer Home Dashboard:** Key balance counter, 4 live device status cards (`Lock`, `Unlock`, `Inactive`, `Released`), and Key Ledger view.
- **New Customer & 6-Tap QR Wizard:** Customer info, Loan/EMI terms, cross-browser **Camera IMEI Barcode Scanner** (`html5-qrcode` for Android Chrome + iOS Safari), photo/ID capture, HTML5 touch **Signature Pad** (Undo/Clear/Redo), explicit consent modal, and instant **6-Tap Android Provisioning QR** + Signed Agreement PDF download.
- **Device Control Panel:** Live `Desired Status` vs. `Actual Status` sync indicator, 8-digit **Offline Unlock Code (OUC)** copy button, EMI Payment recorder (auto-unlocks on payment / releases on final EMI), RBI-safe Commands Grid, confirmation-guarded Critical Commands (`Lock`, `Unlock`, `Permanent Release`), and command delivery timeline.

## Quick Start
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure Backend URL:**
   ```bash
   cp .env.example .env
   ```
   Ensure Part 2 backend is running on `http://localhost:4000` (with `CORS_ORIGIN=http://localhost:3000`).
3. **Run dev server:**
   ```bash
   npm run dev
   ```
4. **Open in browser:** Visit `http://localhost:3000` (or test on your phone over HTTPS/ngrok to try Camera IMEI scanning & Add-to-Home-Screen).
