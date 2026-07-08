# 📍 Geo Attendance App

A React app that marks employee attendance using **location** and **face verification**.

## What it does

1. Employee logs in with their name.
2. Office location is set live (using current GPS or manual lat/lng) — nothing is hardcoded, so it works anywhere.
3. App tracks live distance from office. When employee comes within **200 meters**, a **Face Scan** page opens automatically.
4. Employee has **60 seconds** to scan face from 3 angles: Front, Left, Right.
5. After face scan, employee starts working:
   - Work timer runs
   - Employee can log which website/tool they're using (saved with time)
   - Employee can take a break / resume
   - Employee can checkout
6. All sessions (time, breaks, face captures, website usage, logs) are saved in **History**.

## Project Structure

```
geo-attendance-app/
├── package.json
├── vite.config.js
├── index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── config.js
│   ├── utils/
│   │   ├── geo.js
│   │   ├── format.js
│   │   └── storage.js
│   └── components/
│       ├── Shell.jsx
│       ├── Radar.jsx
│       ├── LoginScreen.jsx
│       ├── OfficeSetupScreen.jsx
│       ├── TrackScreen.jsx
│       ├── FaceScan.jsx
│       ├── WorkingScreen.jsx
│       ├── SummaryScreen.jsx
│       └── HistoryScreen.jsx
```

## How to Run

```bash
npm install
npm run dev
```

Open the link shown in terminal (usually `http://localhost:5173`).

> Location and camera need HTTPS or `localhost` to work — so test on `localhost`.

## Tech Used

- React + Vite
- face-api.js (for face detection)
- Browser Geolocation API (for distance tracking)
- Browser Camera API (for face scan)
- localStorage (to save data, no backend needed)

## Note

Browsers don't allow websites to see which other tabs/sites you have open (privacy reason). So "website usage" is logged manually by the employee inside the app, not auto-detected.

## Reset Data

Open browser console and run:

```js
localStorage.clear()
```
