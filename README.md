# HostelOS — Smart Hostel Management System

**NIET Greater Noida · B.Tech Innovation & Entrepreneurship PBL Showcase (Group A15)**

Full-stack MERN + Pure-JS AI/ML hostel operations platform featuring a strict Neo-Brutalist design system, real-time TF-IDF + Multinomial Naive Bayes complaint triage, Ridge Regression ETA estimation, predictive maintenance anomaly radar, and role-based consoles for **Students**, **Wardens**, and **Maintenance Staff**.

---

## Project Structure

- `/client` — React 18, TypeScript, Vite, Tailwind CSS, GSAP, Framer Motion, Recharts, Lucide React
- `/server` — Node.js, Express, Mongoose, JWT Auth, Pure-JS ML Engine (`/server/ml/`)

---

## One-Click Setup (For Any Fresh Laptop)

1. Copy the project folder to your friend's laptop (skip `node_modules` to keep the zip/USB small).
2. **Windows**: Double-click **`setup-windows.bat`** — it automatically installs **Node.js LTS**, **MongoDB Community Server**, creates `server/.env`, installs all `npm` packages, trains the ML model, and seeds MongoDB.
3. After setup finishes, double-click **`start-hostelos.bat`** to launch both Backend (`http://localhost:5000`) and Frontend (`http://localhost:5173`) and open the browser automatically.
4. **macOS / Linux**: Run `chmod +x setup-mac-linux.sh && ./setup-mac-linux.sh`.

---

## Local Setup & Run Commands

### 1. Configure Environment (`/server/.env`)
Copy `/server/.env.example` to `/server/.env` and ensure MongoDB is running:

```bash
cp server/.env.example server/.env
```

Default `.env` values:
```env
MONGO_URI=mongodb://127.0.0.1:27017/hostelos
JWT_SECRET=hostelos_niet_group_a15_super_secret_key
PORT=5000
```

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Train the AI/ML Model
Generates 600 labeled hostel complaints and trains the TF-IDF + Naive Bayes + Ridge Regression models into `/server/ml/trained_model.json`:
```bash
cd server
npm run train
```

### 4. Seed Demo Data (Idempotent)
Populates users, 12 rooms, 32 complaints (including Floor 3 Wi-Fi & Block B electrical anomalies), 7-day Indian mess menu, 6 notices, and 10 gate logs:
```bash
cd server
npm run seed
```

### 5. Start Backend & Frontend
Terminal 1 (Express API on `http://localhost:5000`):
```bash
cd server
npm run dev
```

Terminal 2 (Vite React App on `http://localhost:5173`):
```bash
cd client
npm run dev
```

---

## Demo Credentials (or 1-Click Role Switcher)

| Role              | Email                   | Password  | Notes                              |
| ----------------- | ----------------------- | --------- | ---------------------------------- |
| **Student**       | `student@hostelos.in`   | `demo123` | Aryan Sharma · Block B, Room 204   |
| **Warden**        | `warden@hostelos.in`    | `demo123` | Dr. Rajeshwar Verma · Command Desk |
| **Staff**         | `staff@hostelos.in`     | `demo123` | Ramesh Yadav · Electrical          |

> Inside `/dashboard`, use the **1-Click Role Switcher** in the top command bar to switch seamlessly between Student, Warden, and Staff during a live demo without page reloads.
