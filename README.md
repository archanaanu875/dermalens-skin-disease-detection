# DermaLens — Skin Disease Detection Website (MERN + Gemini API + Apple HIG + React Bits)

A full-stack preliminary skin assessment platform built from [basic.md](./basic.md) and documented step-by-step in [BUILD_GUIDE.md](./BUILD_GUIDE.md).

## Tech Stack
- **Frontend:** React + Vite + Apple Human Interface Guidelines (`apple-design` skill tokens, two-layer Liquid Glass navigation, automatic system light/dark mode) + React Bits-inspired components + `lucide-react` + `agentation` (dev toolbar)
- **Backend:** Node.js + Express + MongoDB Atlas (Mongoose) + Multer 2.x + Cloudinary + JWT + Nodemailer
- **AI Engine:** `@google/genai` (`gemini-2.5-flash`) with structured JSON schema and automatic **2-key fallback** (`GEMINI_API_KEY_1` → `GEMINI_API_KEY_2`)

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env   # Fill in MONGO_URI, JWT_SECRET, Cloudinary, and Gemini keys
npm install
npm run seed           # Seeds 10 common skin diseases, recommendations, and admin user
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```
*(Optional live Agentation browser sync: run `npm run agentation:server` inside `frontend/`.)*

## Deployment on Render
- **Backend (Render Web Service):** Root directory `backend`, Build `npm install`, Start `npm start`. Set all variables from `backend/.env.example`.
- **Frontend (Render Static Site):** Root directory `frontend`, Build `npm install && npm run build`, Publish `dist`, Rewrite `/* -> /index.html` (also configured in [render.yaml](./render.yaml) and `frontend/public/_redirects`). Set `VITE_API_URL` to your Render backend `/api` URL.
- **Free-Tier Note:** Render free web services sleep after ~15 minutes of inactivity and may take ~50 seconds to wake on the first request.

## Medical Disclaimer
> The system provides AI-based preliminary predictions and recommendations. It is **not** a substitute for diagnosis or treatment by a qualified doctor.
