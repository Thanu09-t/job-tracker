# 🚀 Job Notification Tracker

A premium, full-stack job tracking and discovery application designed to help job seekers find the perfect roles with precision-matched scoring, daily digests, and status tracking. 

Built using a lightweight, high-performance architecture featuring a **Vanilla JavaScript Single Page Application (SPA)** on the frontend and an **Express.js API** powered by **SQLite** on the backend.

---

## ✨ Features

- **🎯 Intelligent Match Engine**: Custom matching algorithm that calculates compatibility scores (0–100%) based on user preferences (keywords, locations, work modes, required skills, and recency).
- **📬 Daily Digest**: Generates a daily 9AM digest featuring your top 10 best-fit job listings. Includes convenient actions to copy to clipboard or draft emails.
- **📊 Status Tracking**: Track applications through customizable states (`Not Applied`, `Applied`, `Rejected`, `Selected`) with persistent state storage.
- **📜 Chronological History Logs**: Maintain a detailed audit trail of all status updates, viewing past changes at a glance.
- **🔍 Advanced Multi-Filter Search**: Filter jobs by keyword, location, work mode, experience level, application status, or source (LinkedIn, Naukri, Indeed), and sort by match score, salary, or date.
- **📋 Integrated Testing Panel**: Features a built-in verification suite (`/jt/07-test` and `/jt/08-ship`) to run and check manual verification tasks before deployment.

---

## 🛠️ Tech Stack

- **Frontend**: 
  - [Vite](https://vitejs.dev/) for fast builds and hot module replacement
  - Vanilla JavaScript SPA router with component-based rendering
  - Vanilla CSS styled using variables and BEM methodology
- **Backend**:
  - [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/) for the REST API
  - [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) for fast, synchronous SQLite database operations
- **Database**:
  - SQLite with WAL (Write-Ahead Logging) enabled for superior database performance
  - Auto-seeding script with 60 realistic Indian tech jobs populated on startup

---

## 📂 Project Structure

```text
job-tracker/
├── .gitignore                      # Git exclusion rules
├── README.md                       # Documentation
├── LICENSE                         # MIT License
├── .gitattributes                  # End-of-line normalization
├── .github/
│   └── workflows/
│       └── ci.yml                  # Continuous Integration action
└── job-tracker-app/                # Main application folder
    ├── data/                       # Contains SQLite database files
    ├── server/                     # Backend Source Code
    │   ├── db.js                   # Database initialization & seeding script
    │   ├── index.js                # Express app entry point
    │   └── routes/                 # API Routes (Jobs, Settings, Digest, Saved, etc.)
    ├── src/                        # Frontend Source Code
    │   ├── main.js                 # Frontend SPA router and entry point
    │   ├── routes.js               # Route views and page handlers
    │   ├── ui.js                   # UI utilities, card templates, and toasts
    │   └── style.css               # Styling and global CSS variables
    ├── index.html                  # Core HTML template
    ├── package.json                # Project dependencies and scripts
    └── vite.config.js              # Vite bundler configuration & proxy settings
```

---

## 🚀 Quick Start

### 1. Installation
Install the package dependencies inside the app directory:
```bash
cd job-tracker-app
npm install
```

### 2. Start the Backend API
Start the Node.js server with hot-reloading enabled:
```bash
npm run dev:server
```
The backend will run on **http://localhost:3001**.
> [!NOTE]
> On the first startup, the database is automatically created at `data/tracker.db` and seeded with 60 realistic job listings.

### 3. Start the Frontend Client
In a new terminal window, start the Vite development server:
```bash
npm run dev:client
```
The client will start on **http://localhost:5173/**. API requests from the frontend are automatically proxied to the backend via Vite's proxy configurations.

---

## 🧪 Verification & Shipping

Before deploying, navigate to the **Proof** or **Test Checklist** pages in the application dashboard:
1. Ensure all manual testing items are checked.
2. Visit `/jt/07-test` to review individual test cases (preference persistence, scoring correctness, digest generation, saving persistency).
3. Once all tests pass, proceed to `/jt/08-ship` to view the deployment checklist and copy final submission links.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
