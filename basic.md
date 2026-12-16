# Skin Disease Detection Website — How It Works & Module-by-Module Plan

## Part 1: How the Website Works (Big Picture)

### The user's journey

1. User opens the website → sees **Home screen**.
2. User **registers** (name, WhatsApp, password, email, location) → logs in.
3. On the dashboard, user either **captures a photo** with camera or **uploads from gallery**.
4. Image goes to the **backend** → uploaded to **Cloudinary** (image storage).
5. Backend sends image to **Gemini API** (Key 1; if it fails, Key 2).
6. Gemini returns: predicted disease + symptoms + precautions + next steps.
7. Backend saves the result in **MongoDB Atlas** as a "Scan" record.
8. Frontend shows the **Result page**: disease name, info, recommendations, and a "consult a doctor" advice.
9. User can view **History** of all past scans.
10. **Admin** (you) logs in separately to manage users, diseases, recommendations, and feedback.

### The three moving parts

| Part                               | Role                                                     | Lives on           |
| ---------------------------------- | -------------------------------------------------------- | ------------------ |
| **Frontend (React)**         | What the user sees and clicks                            | Render Static Site |
| **Backend (Express)**        | Logic, auth, AI calls, DB writes                         | Render Web Service |
| **Database (MongoDB Atlas)** | Stores users, scans, diseases, recommendations, feedback | Atlas cloud        |

**Flow:** Browser → Frontend → Backend → (MongoDB Atlas + Cloudinary + Gemini)

The frontend never talks to the database or Gemini directly — only the backend does. This keeps secrets safe.

---

## Part 2: Module-by-Module Plan (Step by Step)

### Module 1 — User Module

**Purpose:** Handle accounts and profile.

- **Registration:** collect name, WhatsApp number, email, password, location. Store user in MongoDB. Password is hashed (never stored plain).
- **Login:** email + password → backend verifies → returns a login token (JWT) that the frontend keeps.
- **Forgot password:** user submits name + email → backend creates a "password reset request" and emails **archana@gmail.com**. Admin sees it in the admin panel and resets/contacts user.
- **Profile management:** user can view/edit name, WhatsApp, location, and **change password**.
- **Home screen:** landing page with "Start Scan" button and disclaimer.

**Data stored:** `User` collection (name, email, hashed password, WhatsApp, location, role, active flag).

---

### Module 2 — Image Capture / Upload Module

**Purpose:** Get the skin image from the user.

- **Camera capture:** browser requests camera permission, user takes a photo.
- **Gallery upload:** user picks an existing image file.
- **Validation:** check file type (jpg/png) and size (e.g., under 5 MB) before sending.
- **Send:** image goes to backend as multipart form data.

**Why it matters:** This is the entry point for the whole diagnosis flow.

---

### Module 3 — Image Pre-processing / Storage Module

**Purpose:** Prepare and safely store the image.

- Backend receives the image → uploads to **Cloudinary** → gets back a secure image URL.
- Only the **URL** (not the image itself) is stored in MongoDB with the scan record.
- Optional: basic checks (is it a real image? is it clear enough?).
- This keeps the database small and images fast to load.

**Data stored:** Cloudinary URL + public ID saved on the `Scan` record.

---

### Module 4 — AI Detection Module

**Purpose:** Identify the probable disease.

- Backend sends the image URL to **Gemini API** with a prompt asking for a structured answer: disease name, confidence, symptoms, causes, precautions, next steps, consult-doctor flag.
- **Fallback logic:** try **Gemini Key 1** → if it fails (quota/error/timeout) → automatically try **Gemini Key 2** → if both fail → show a friendly "AI service busy, try again" message.
- Backend records **which key was used** for debugging.
- The AI's structured response is saved to the `Scan` record.

**Data stored:** predicted disease, confidence, full AI response, key used, status (pending/completed/failed).

---

### Module 5 — Disease Information Module

**Purpose:** Show meaningful info about the predicted disease.

- Backend looks up the disease in the `Disease` collection by name.
- If the disease is **not in the database**, backend **auto-creates** a new disease entry from the AI's response (so the DB grows organically).
- Frontend displays: description, symptoms, causes, affected areas, severity.

**Data stored:** `Disease` collection (name, description, symptoms, causes, areas, severity).

---

### Module 6 — Diagnosis Recommendation Module

**Purpose:** Tell the user what to do next.

- Backend looks up the matching `Recommendation` entry (by disease name).
- If missing, auto-create from AI response.
- Frontend displays: precautions, home care, next steps, and a **clear "consult a professional doctor"** message.
- This module always ends with the **medical disclaimer**.

**Data stored:** `Recommendation` collection (disease name, precautions, next steps, home care, consult-doctor flag).

---

### Module 7 — Result / Report Module

**Purpose:** Show and preserve results.

- **Result page:** predicted disease, confidence, disease info (Module 5), recommendations (Module 6), the uploaded image, and the disclaimer.
- **History page:** list of all the user's previous scans (newest first), each clickable to reopen the full report.
- Only the logged-in user sees their own history.

**Data stored:** `Scan` collection (linked to `userId`).

---

### Module 8 — Admin Module

**Purpose:** Give you control over the system.

Admin logs in (same login, but `role: admin`), then can:

- **Manage users:** view all users, activate/deactivate, delete.
- **Manage disease information:** add/edit/delete diseases.
- **Manage recommendation data:** add/edit/delete recommendations.
- **Manage feedback & reports:** view user feedback, bug reports, close them.
- **Password reset requests:** see who asked for a reset and mark as resolved.

**Data stored:** `Feedback` and `PasswordResetRequest` collections, plus admin edits to `Disease` / `Recommendation` / `User`.

---

## Part 3: Database Collections Overview (MongoDB Atlas)

| Collection                      | Holds                   | Key fields                                                                  |
| ------------------------------- | ----------------------- | --------------------------------------------------------------------------- |
| **users**                 | Accounts                | name, email, password (hashed), whatsapp, location, role                    |
| **scans**                 | Each analysis           | userId, imageUrl, predictedDisease, confidence, aiResponse, keyUsed, status |
| **diseases**              | Disease knowledge       | name, description, symptoms, causes, severity                               |
| **recommendations**       | Advice per disease      | diseaseName, precautions, nextSteps, homeCare, consultDoctor                |
| **passwordResetRequests** | Forgot-password tickets | name, email, status                                                         |
| **feedback**              | User feedback/reports   | userId, message, rating, type, status                                       |

---

## Part 4: Build Order (what to build first)

1. **MongoDB Atlas** — create cluster, get connection string, whitelist IPs.
2. **Backend skeleton** — Express server, connect to Atlas, health route.
3. **User Module** — register, login, JWT, forgot-password, profile.
4. **Image upload** — Cloudinary + upload endpoint.
5. **AI Detection** — Gemini service with 2-key fallback.
6. **Disease + Recommendation** — lookup and auto-create.
7. **Result + History** — save scans, list past scans.
8. **Admin** — user/disease/recommendation/feedback management.
9. **Frontend pages** — Home → Register → Login → Upload → Result → History → Admin.
10. **Seed data** — preload 8–10 common diseases + recommendations.
11. **Deploy** — backend Web Service + frontend Static Site on Render, set env vars.
12. **Test live** — register, upload, verify records appear in Atlas.

---

## Part 5: How Deployment Works (simple version)

- **Code on GitHub** → Render watches the repo.
- **Push a change** → Render rebuilds and redeploys both services automatically.
- **Backend on Render** reads its environment variables (Mongo URI, Cloudinary keys, Gemini keys) — these are set in the Render dashboard, never in code.
- **Frontend on Render** reads `VITE_API_URL` to know where the backend lives.
- **MongoDB Atlas** runs independently in the cloud; the backend connects to it over the internet using the URI.
- **Images** live on Cloudinary; **only URLs** live in MongoDB.
- **Free tier note:** the backend sleeps after ~15 minutes of inactivity and takes ~50 seconds to wake on the next request — normal, not a bug.

---

## Part 6: Final Disclaimer (show on Result page + README)

> The system provides AI-based preliminary predictions and recommendations. It is **not** a substitute for diagnosis or treatment by a qualified doctor.
