# Habit Tracker

A beginner-friendly habit tracker built with React, Tailwind CSS, Chart.js and Vite. Data is saved in your browser's localStorage.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Project structure

```
src/
  App.jsx                 state (habits, logs, dark mode) and the page layout
  hooks/useLocalStorage.js  useState that persists to localStorage
  utils/dates.js          date helpers
  components/
    HabitForm.jsx         add / edit form with icon picker
    HabitList.jsx         today's habits with toggles
    Analytics.jsx         weekly + monthly charts
```

## Data shape

```js
habits = [{ id, name, icon, createdAt }]
logs   = { "2026-12-12": [habitId, ...] }
```

Use **Export data** to download a JSON backup of habits and logs. **Import data**
restores a backup and replaces the currently saved habits and logs.

## Install on a phone

The app is configured as a PWA with `vite-plugin-pwa`. The production build
generates the web manifest and Workbox service worker, which precaches the app
shell and assets. After opening the deployed site once while online, it can load
offline. Habit data remains in that device's local storage and does not sync.

## Deploy with GitHub and Vercel

Create an empty GitHub repository, then run these commands from the project
folder (replace the URL with your repository URL):

```bash
git init
git add .
git commit -m "Prepare Habit Tracker PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

In Vercel, choose **Add New → Project**, import the GitHub repository and
deploy. Vercel detects Vite automatically; use `npm run build` as the build
command and `dist` as the output directory if prompted. Vercel supplies HTTPS.

Open the deployed HTTPS URL in Android Chrome, choose **Add to Home screen** or
**Install app**, then launch it once online before testing offline. On iPhone,
open the URL in Safari and use **Share → Add to Home Screen**.

## Ideas for contributors

- Daily reminders using the Notifications API
- Category grouping (add a `category` field to each habit)
