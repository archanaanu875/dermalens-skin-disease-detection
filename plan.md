# Skin Disease Detection Website — Sequential Build Plan & Prompts (`plan.md`)

This document translates [basic.md](./basic.md) into a sequential, step-by-step series of **ready-to-use implementation prompts** for building the full-stack **MERN + Gemini API + React Bits** Skin Disease Detection Website under **GRAVITAS** reliability gates and the **Apple Design Skill** (`dickwu/apple-design-skill`).

> **Execution Rules:**
> 1. **GRAVITAS (`gravitas` skill):** Ground before mutating, stay in scope, run deterministic validators *after* every mutation, end every verification with `VERDICT: PASS` or `VERDICT: FAIL`, and never claim what was not directly observed.
> 2. **Apple Design Skill (`.agents/skills/apple-design`):** Enforce two-layer Liquid Glass hierarchy (glass ONLY on floating nav/toolbars, never on content cards), system light/dark mode (`prefers-color-scheme`), `>= 4.5:1` text contrast verified by `scripts/contrast.mjs`, `44×44px` touch targets, system typography, and `prefers-reduced-motion` / `prefers-reduced-transparency`.
> 3. **Step-by-Step Guide:** Update [BUILD_GUIDE.md](./BUILD_GUIDE.md) after every step explaining what was created, how it works, and the verified command output.

---

## Architecture & Stack Summary

| Layer | Technology & Purpose |
| :--- | :--- |
| **Frontend** | React + Vite + Tailwind CSS + **Apple Design Skill HIG tokens** + [React Bits](https://reactbits.dev/) + `react-router-dom` + `axios` + `lucide-react` + `agentation` (dev) |
| **Backend** | Node.js + Express.js + Mongoose + JWT (`jsonwebtoken`) + `bcryptjs` + `multer` + `cloudinary` + `nodemailer` |
| **AI Service** | Official Google Gen AI Node SDK (`@google/genai`) using `gemini-2.5-flash` with structured JSON output and **2-key automatic fallback** (`GEMINI_API_KEY_1` → `GEMINI_API_KEY_2`) |
| **Database** | MongoDB Atlas (`users`, `scans`, `diseases`, `recommendations`, `passwordResetRequests`, `feedback`) |
| **Image Storage** | Cloudinary (only secure `imageUrl` and `cloudinaryPublicId` are saved in MongoDB) |
| **Quality & Design Gates** | Gravitas Contract + `node --test` + `oxlint` + `vite build` + Apple `scripts/contrast.mjs` |
| **Deployment** | Render Web Service (Backend) + Render Static Site (Frontend using `VITE_API_URL`) |

---

## Step 1: Workspace Initialization, Backend Skeleton & MongoDB Atlas Connection

**Covers:** Build Order #1 & #2 from `basic.md` (Project structure, Express server, MongoDB Atlas connection, health check).

**Packages to install (in `backend/`):**
```bash
npm init -y
npm install express mongoose dotenv cors helmet morgan
npm install -D nodemon
```

### Prompt 1
> Set up the monorepo folder structure for the Skin Disease Detection Website with two root folders: `backend/` and `frontend/`.
>
> Inside `backend/`:
> 1. Initialize a Node.js Express project (`type: "module"` or CommonJS consistently — use ES modules `"type": "module"`).
> 2. Install `express`, `mongoose`, `dotenv`, `cors`, `helmet`, `morgan`, and `nodemon` (dev).
> 3. Create `backend/src/config/db.js` to connect to MongoDB Atlas using `process.env.MONGO_URI` with clear connection logs and graceful exit on fatal error.
> 4. Create `backend/src/app.js` and `backend/server.js` configuring `cors` (allowing `process.env.CLIENT_URL`), `express.json()`, `helmet`, `morgan`, and a health route `GET /api/health` returning `{ status: "ok", timestamp, database: mongoose.connection.readyState }`.
> 5. Add a global error-handling middleware and 404 handler.
> 6. Create `backend/.env.example` with placeholders for `PORT`, `MONGO_URI`, `CLIENT_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `GEMINI_API_KEY_1`, `GEMINI_API_KEY_2`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `ADMIN_RESET_EMAIL=archanaanu875@gmail.com`.
> 7. Add `"dev": "nodemon server.js"` and `"start": "node server.js"` scripts to `backend/package.json`.

**Verification:** Run `npm run dev` inside `backend/` and visit `http://localhost:5000/api/health` to confirm `{ status: "ok" }` and a successful MongoDB Atlas connection.

---

## Step 2: MongoDB Mongoose Schemas & Disease/Recommendation Seed Script

**Covers:** Part 3 (Database Collections Overview) & Build Order #10 (Seed 8–10 common skin diseases + recommendations).

### Prompt 2
> In `backend/src/models/`, create Mongoose models matching every collection defined in `basic.md`:
> 1. `User.js` (`users`): `name` (required), `email` (required, unique, lowercase), `password` (required, hashed), `whatsapp` (required), `location` (required), `role` (enum `['user', 'admin']`, default `'user'`), `active` (boolean, default `true`), `timestamps: true`. Add a pre-save hook using `bcryptjs` (install `bcryptjs`) only when password is modified, plus a `comparePassword` instance method.
> 2. `Scan.js` (`scans`): `userId` (ObjectId ref `User`, required), `imageUrl` (required), `cloudinaryPublicId` (required), `predictedDisease` (String), `confidence` (Number or String), `aiResponse` (Mixed/Object storing full structured Gemini JSON), `keyUsed` (enum `['key1', 'key2', 'none']`), `status` (enum `['pending', 'completed', 'failed']`, default `'pending'`), `errorMessage` (String), `timestamps: true`.
> 3. `Disease.js` (`diseases`): `name` (required, unique, trimmed), `normalizedName` (lowercase unique index for reliable lookup), `description`, `symptoms` ([String]), `causes` ([String]), `affectedAreas` ([String]), `severity` (enum `['mild', 'moderate', 'severe', 'varies']` or String), `timestamps: true`.
> 4. `Recommendation.js` (`recommendations`): `diseaseName` (required, unique), `normalizedDiseaseName` (lowercase unique index), `precautions` ([String]), `nextSteps` ([String]), `homeCare` ([String]), `consultDoctor` (boolean, default `true`), `timestamps: true`.
> 5. `PasswordResetRequest.js` (`passwordResetRequests`): `name` (required), `email` (required), `status` (enum `['pending', 'resolved']`, default `'pending'`), `resolvedBy` (ObjectId ref `User`), `timestamps: true`.
> 6. `Feedback.js` (`feedback`): `userId` (ObjectId ref `User`, required), `message` (required), `rating` (Number 1–5), `type` (enum `['feedback', 'bug', 'report']`, default `'feedback'`), `status` (enum `['open', 'closed']`, default `'open'`), `timestamps: true`.
>
> Also create `backend/src/seeds/seedData.js` (runnable via `"seed": "node src/seeds/seedData.js"` in `package.json`) that idempotently upserts:
> - 10 common skin diseases (e.g., Acne Vulgaris, Eczema / Atopic Dermatitis, Psoriasis, Ringworm / Tinea Corporis, Contact Dermatitis, Rosacea, Vitiligo, Seborrheic Dermatitis, Urticaria / Hives, Melanocytic Nevus / Suspicious Mole) into `Disease` and matching entries into `Recommendation`.
> - An initial admin user (using env `ADMIN_EMAIL` / `ADMIN_PASSWORD` fallback only for seed script) with `role: 'admin'`.

**Verification:** Run `npm run seed` in `backend/` and confirm the 10 diseases, 10 recommendations, and admin user appear in MongoDB Atlas.

---

## Step 3: Module 1 — User Auth, Profile & Forgot Password Backend

**Covers:** Module 1 (Registration, Login + JWT, Forgot Password email to `archanaanu875@gmail.com`, Profile view/edit & change password).

**Packages to install (in `backend/`):**
```bash
npm install jsonwebtoken bcryptjs nodemailer express-validator
```

### Prompt 3
> Implement Module 1 (User Module) in `backend/`:
> 1. Install `jsonwebtoken`, `bcryptjs`, `nodemailer`, and `express-validator` if not already installed.
> 2. Create `backend/src/middleware/authMiddleware.js`:
>    - `protect`: extracts `Bearer <token>` from `Authorization` header, verifies JWT, loads the `User` (excluding password), rejects if user is missing or `active === false`.
>    - `adminOnly`: checks `req.user.role === 'admin'`, otherwise returns `403`.
> 3. Create `backend/src/utils/mailer.js` using `nodemailer` to send an email notification to `process.env.ADMIN_RESET_EMAIL || 'archanaanu875@gmail.com'` when a user submits a forgot-password request (if SMTP creds aren't configured in local dev, log a clear warning without crashing the API so the `PasswordResetRequest` ticket is still saved).
> 4. Create `backend/src/controllers/authController.js` and `backend/src/routes/authRoutes.js` mounted at `/api/auth`:
>    - `POST /api/auth/register`: validates `name`, `whatsapp`, `email`, `password`, `location`; checks duplicate email; saves user; returns JWT + sanitized user object.
>    - `POST /api/auth/login`: verifies email + password + `active` status; returns JWT + sanitized user object.
>    - `POST /api/auth/forgot-password`: accepts `name` and `email`, creates a `PasswordResetRequest` document (`status: 'pending'`), triggers email to `archanaanu875@gmail.com`, and returns confirmation message.
>    - `GET /api/auth/profile` (protected): returns current user's profile.
>    - `PUT /api/auth/profile` (protected): updates `name`, `whatsapp`, `location`.
>    - `PUT /api/auth/change-password` (protected): verifies `currentPassword`, hashes & saves `newPassword`.

**Verification:** Test `/api/auth/register`, `/api/auth/login`, `/api/auth/forgot-password`, and `/api/auth/profile` using Thunder Client / Postman / `curl`.

---

## Step 4: Module 2 & 3 — Image Validation & Cloudinary Storage Backend

**Covers:** Module 2 (file type & size validation) & Module 3 (Cloudinary upload returning secure URL + public ID).

**Packages to install (in `backend/`):**
```bash
npm install multer cloudinary
```

### Prompt 4
> Implement Module 2 & 3 (Image Pre-processing & Cloudinary Storage) in `backend/`:
> 1. Install `multer` and `cloudinary`.
> 2. Create `backend/src/config/cloudinary.js` configuring `cloudinary.v2` with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
> 3. Create `backend/src/middleware/uploadMiddleware.js` using `multer.memoryStorage()`:
>    - Enforce allowed MIME types strictly: `image/jpeg`, `image/jpg`, `image/png`.
>    - Enforce max file size: `5 * 1024 * 1024` (5 MB).
>    - Return clean `400` JSON errors for invalid file type or file too large.
> 4. Create `backend/src/services/cloudinaryService.js` with helper functions:
>    - `uploadImageBuffer(buffer, folder = 'skin-scans')`: streams the buffer to Cloudinary via `upload_stream` and returns `{ imageUrl: result.secure_url, cloudinaryPublicId: result.public_id }`.
>    - `deleteImage(publicId)`: deletes an image from Cloudinary if cleanup is needed.

**Verification:** Write a quick test or temporary upload check to confirm valid `.jpg`/`.png` files under 5 MB upload to Cloudinary and return a valid `secure_url`, while `.pdf` or >5 MB files are rejected with `400`.

---

## Step 5: Module 4, 5 & 6 — Gemini API AI Detection Service (2-Key Fallback) + Disease & Recommendation Auto-Creation

**Covers:** Module 4 (Gemini API with Key 1 → Key 2 fallback), Module 5 (Disease lookup & auto-create), Module 6 (Recommendation lookup & auto-create), and Scan Creation endpoint.

**Packages to install (in `backend/`):**
```bash
npm install @google/genai
```

### Prompt 5
> Implement Modules 4, 5, and 6 in `backend/` using the official `@google/genai` SDK:
> 1. Install `@google/genai`.
> 2. Create `backend/src/services/geminiService.js`:
>    - Initialize helper `analyzeSkinImage({ imageBuffer, mimeType })`.
>    - Use model `"gemini-2.5-flash"` with multimodal input (`inlineData` base64 image + medical-preliminary analysis prompt) and strict structured output (`responseMimeType: "application/json"` + `responseSchema` using `Type` from `@google/genai`).
>    - Require Gemini to return JSON with:
>      - `isSkinImage` (boolean — whether the photo appears to show skin/lesion)
>      - `predictedDisease` (string)
>      - `confidence` (number 0–100)
>      - `description` (string)
>      - `symptoms` (array of strings)
>      - `causes` (array of strings)
>      - `affectedAreas` (array of strings)
>      - `severity` (string: `"mild" | "moderate" | "severe" | "varies"`)
>      - `precautions` (array of strings)
>      - `homeCare` (array of strings)
>      - `nextSteps` (array of strings)
>      - `consultDoctor` (boolean — strongly `true` when uncertain or severe)
>      - `disclaimerNote` (string)
>    - **2-Key Fallback Logic:**
>      - Attempt the call using `process.env.GEMINI_API_KEY_1` (with a reasonable timeout, e.g., 25 seconds).
>      - If Key 1 fails (quota/429, network error, invalid key, or timeout), log the failure and automatically retry using `process.env.GEMINI_API_KEY_2`.
>      - Track `keyUsed` (`'key1'` or `'key2'`).
>      - If both keys fail, throw a friendly custom error (`503`: `"AI service is currently busy. Please try again in a moment."`).
> 3. Create `backend/src/services/knowledgeService.js`:
>    - `findOrCreateDisease(aiData)`: searches `Disease` case-insensitively (`normalizedName`); if missing, creates a new `Disease` document from the AI response so the knowledge base grows organically.
>    - `findOrCreateRecommendation(aiData)`: searches `Recommendation` case-insensitively (`normalizedDiseaseName`); if missing, creates a new `Recommendation` document from the AI response.
> 4. Create `POST /api/scans` (protected, uses `upload.single('image')`) in `backend/src/controllers/scanController.js`:
>    - Validates file presence.
>    - Uploads image buffer to Cloudinary (`imageUrl`, `cloudinaryPublicId`).
>    - Creates initial `Scan` (`status: 'pending'`), calls `geminiService.analyzeSkinImage(...)`.
>    - If Gemini succeeds: calls `findOrCreateDisease` and `findOrCreateRecommendation`, updates `Scan` (`predictedDisease`, `confidence`, `aiResponse`, `keyUsed`, `status: 'completed'`), and returns `{ scan, disease, recommendation, disclaimer }`.
>    - If Gemini fails: marks `Scan` as `status: 'failed'` with `errorMessage` and returns `503` friendly message.

**Verification:** Send a multipart `POST /api/scans` request with an image and valid JWT; verify Cloudinary URL creation, Gemini structured JSON output, `keyUsed` logged (`key1`), auto-created or matched `Disease`/`Recommendation`, and saved `Scan` in MongoDB Atlas. Test fallback by temporarily setting an invalid `GEMINI_API_KEY_1` and valid `GEMINI_API_KEY_2` to verify `keyUsed: "key2"`.

---

## Step 6: Module 7 — Scan History & User Feedback Backend APIs

**Covers:** Module 7 (Result retrieval, user-scoped Scan History) + User Feedback submission.

### Prompt 6
> Implement the remaining Result/History and Feedback backend endpoints in `backend/`:
> 1. In `backend/src/controllers/scanController.js` and `backend/src/routes/scanRoutes.js` (mounted at `/api/scans`, all `protect`ed):
>    - `GET /api/scans`: returns all scans belonging to `req.user._id`, sorted newest first (`createdAt: -1`).
>    - `GET /api/scans/:id`: verifies the scan belongs to `req.user._id` (or user is `admin`), fetches the matching `Disease` and `Recommendation` records by name (falling back to `scan.aiResponse` if needed), and returns `{ scan, disease, recommendation, disclaimer }`.
>    - `DELETE /api/scans/:id`: allows the owning user to delete one of their own scans (also cleans up the image from Cloudinary).
> 2. Create `backend/src/controllers/feedbackController.js` and `backend/src/routes/feedbackRoutes.js` (mounted at `/api/feedback`):
>    - `POST /api/feedback` (protected): allows logged-in users to submit `{ message, rating, type }` (`feedback` / `bug` / `report`), saved with `userId: req.user._id` and `status: 'open'`.
>    - `GET /api/feedback/my` (protected): returns the current user's submitted feedback tickets.

**Verification:** Fetch `GET /api/scans` and `GET /api/scans/:id` as User A and confirm User B cannot access User A's scan (`403`/`404`). Submit a test feedback item via `POST /api/feedback`.

---

## Step 7: Module 8 — Admin Module Backend APIs

**Covers:** Module 8 (Manage users, diseases, recommendations, feedback/reports, and password reset requests).

### Prompt 7
> Implement Module 8 (Admin Module) in `backend/src/controllers/adminController.js` and `backend/src/routes/adminRoutes.js` (mounted at `/api/admin`, protected by `protect` + `adminOnly` middleware):
> 1. **Dashboard Overview:** `GET /api/admin/stats` returning total users, total scans, failed scans, key1 vs key2 usage counts, open feedback count, and pending password reset requests.
> 2. **Users Management:**
>    - `GET /api/admin/users`: list all users (excluding password hash, newest first).
>    - `PATCH /api/admin/users/:id/toggle-active`: activate/deactivate a user account (prevent admin from deactivating themselves).
>    - `DELETE /api/admin/users/:id`: delete a user (prevent admin from deleting themselves).
> 3. **Diseases Management:**
>    - `GET /api/admin/diseases`, `POST /api/admin/diseases`, `PUT /api/admin/diseases/:id`, `DELETE /api/admin/diseases/:id`.
> 4. **Recommendations Management:**
>    - `GET /api/admin/recommendations`, `POST /api/admin/recommendations`, `PUT /api/admin/recommendations/:id`, `DELETE /api/admin/recommendations/:id`.
> 5. **Feedback & Reports Management:**
>    - `GET /api/admin/feedback`: list all feedback/bug reports populated with user `name` and `email`.
>    - `PATCH /api/admin/feedback/:id`: update status (`open` / `closed`).
> 6. **Password Reset Requests Management:**
>    - `GET /api/admin/password-resets`: list all `PasswordResetRequest` items (pending first).
>    - `PATCH /api/admin/password-resets/:id/resolve`: mark request `resolved` and optionally allow admin to set a temporary password for the matching user if found.

**Verification:** Log in as the seeded admin user, test each `/api/admin/*` route, and verify a standard `'user'` role receives `403 Forbidden`.

---

## Step 8: Frontend Setup, Apple HIG Design Tokens & React Bits (`reactbits.dev`) Foundation

**Covers:** Build Order #9 setup + `apple-design` (`references/web-build.md`, `references/tokens.md`, `references/hig/liquid-glass.md`) + React Bits + API client + Auth Context + Medical Disclaimer.

**Packages to install (in `frontend/` — already scaffolded with Vite + `agentation` dev toolbar):**
```bash
npm install react-router-dom axios lucide-react motion
npm install -D tailwindcss @tailwindcss/vite
```
*(Keep `agentation` in `devDependencies` and preserve `{import.meta.env.DEV && <Agentation endpoint="http://localhost:4747" />}` inside `frontend/src/App.jsx`.)*

### Prompt 8
> Set up the `frontend/` React application combining **Apple Human Interface Guidelines (`.agents/skills/apple-design`)** and subtle **React Bits (`https://reactbits.dev/`)** components:
> 1. In the already-scaffolded `frontend/` Vite React app, install `react-router-dom`, `axios`, `lucide-react`, `motion`, and Tailwind CSS (preserving `agentation` and `{import.meta.env.DEV && <Agentation endpoint="http://localhost:4747" />}` in `App.jsx`).
> 2. Create `frontend/src/styles/apple-tokens.css` grounded in `.agents/skills/apple-design/assets/apple-style.css` and `references/tokens.md`:
>    - Automatic light (`#f2f2f7` grouped background, `#ffffff` elevated cells) and dark (`#000000` grouped, `#1c1c1e` cells) modes via `@media (prefers-color-scheme: dark)` — NO app-level dark mode toggle (`dark-mode.md`).
>    - Contrast-verified semantic tokens (`--label`, `--label-2`, `--accent-fill`, `--accent-text`, `--green`, `--orange`, `--red`) reaching `>= 4.5:1` across all text pairs.
>    - Two-layer layout (`liquid-glass.md`): Liquid Glass (`backdrop-filter: blur(24px) saturate(180%)`) strictly on floating navigation (`.tabbar` below `900px`, `.sidebar` + `.toolbar` at `>= 900px`), NEVER inside content cards or behind body text.
>    - System font stack (`-apple-system, BlinkMacSystemFont, ...`), `44×44px` minimum hit targets, `:focus-visible` ring, `@media (prefers-reduced-motion: reduce)`, and `@media (prefers-reduced-transparency: reduce)`.
> 3. Build React Bits components inside `frontend/src/components/reactbits/` adapted to Apple HIG (no neon gradients, no heavy drop shadows, respects `prefers-reduced-motion`):
>    - `SplitText.jsx` (staggered headline entrance for key titles)
>    - `ShinyText.jsx` (subtle status/AI badge shimmer)
>    - `SpotlightCard.jsx` (interactive card on opaque `--bg-cell` surface with subtle pointer luminance)
>    - `TiltedCard.jsx` (gentle 3D scan photo frame with reduced-motion fallback)
> 4. Create `AppShell.jsx` (macOS-like sidebar + top toolbar on `>= 900px`, iOS-like floating bottom tab bar on `< 900px` with `lucide-react` icons matching text stroke) and `DisclaimerBanner.jsx` displaying the exact disclaimer from `basic.md`.
> 5. Create `frontend/src/api/axiosClient.js` (`VITE_API_URL || 'http://localhost:5000/api'`) and `frontend/src/context/AuthContext.jsx` (`ProtectedRoute`, `AdminRoute`).
> 6. Run `node .agents/skills/apple-design/scripts/contrast.mjs frontend/src/styles/apple-tokens.css --tokens .agents/skills/apple-design/references/tokens.md` and `npm run build` + `npm run lint`, then log everything in `BUILD_GUIDE.md`.

**Verification (Gravitas Gate):**
- `contrast.mjs` passes all text pairs `>= 4.5:1` (`VERDICT: PASS`).
- `npm run lint` (`oxlint`) and `npm run build` (`vite build`) pass with 0 errors/warnings.

---

## Step 9: Frontend Module 1 — Home, Register, Login, Forgot Password & Profile Pages

**Covers:** Module 1 UI & Home screen with "Start Scan" CTA, Apple HIG grouped lists/forms, and Disclaimer.

### Prompt 9
> Build the public and account pages in `frontend/src/pages/` following Apple HIG (`web-build.md`) and React Bits:
> 1. `HomePage.jsx`:
>    - Clean Apple-inspired Hero on semantic canvas with subtle ambient radial light, **`SplitText`** Large Title (`34pt` / `2.125rem`), **`ShinyText`** Gemini AI badge, and a single prominent verb-first CTA button (**"Start Skin Scan"**) plus a secondary tinted button (**"View Scan History"** / **"Sign In"**) — max 2 prominent buttons per view.
>    - 3-step clinical workflow section ("Capture or Upload → AI Analysis → Preliminary Guidance") built with **`SpotlightCard`** on `--bg-cell` opaque surfaces.
>    - Prominent **Medical Disclaimer** footer card.
> 2. `RegisterPage.jsx`: Apple grouped form collecting `name`, `whatsapp`, `email`, `password`, and `location` (`min-height: 44px` fields, dynamic validation, accessible labels, verb-first `"Create Account"` prominent button).
> 3. `LoginPage.jsx`: Form with `email`, `password`, `"Sign In"` prominent button, link to `/forgot-password`, and role-aware redirect.
> 4. `ForgotPasswordPage.jsx`: Form collecting `name` and `email`, submits to `POST /api/auth/forgot-password`, explains clearly that the reset ticket was emailed to `archanaanu875@gmail.com`.
> 5. `ProfilePage.jsx` (protected): Grouped settings list (`list-section-header` + `.list` rows) for editing `name`, `whatsapp`, `location` (`"Save Changes"`) and changing password (`"Update Password"`).
> 6. Update `BUILD_GUIDE.md` with Step 9 explanation and verification evidence.

**Verification:** `npm run lint` and `npm run build` pass (`VERDICT: PASS`); all forms maintain `>= 44px` controls and `>= 4.5:1` contrast.

---

## Step 10: Frontend Module 2, 3 & 4 — Dashboard & Camera / Gallery Scan Upload Page

**Covers:** Module 2 (Camera capture + Gallery upload + validation) and triggering the Backend Cloudinary + Gemini AI pipeline.

### Prompt 10
> Build the User Dashboard (`DashboardPage.jsx`) and Image Scan interface (`ScanPage.jsx`):
> 1. **Apple Segmented Control (`aria-pressed`):** Switch seamlessly between **Upload Photo** and **Use Camera** (`segmented-controls.md` pattern for 2 equal options).
> 2. **Upload Photo:** Drag-and-drop zone + file picker (`accept="image/jpeg,image/png"`), client validation (`<= 5 MB`, JPG/PNG only) with clear error messages (never `alert()`).
> 3. **Use Camera:** `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })`, live `<video>` stream, `"Capture Photo"` button drawing onto `<canvas>` to produce a `.jpg` `File`, and strict cleanup of media tracks on capture/tab switch/unmount.
> 4. **Preview & Submit:** Frame preview inside **`TiltedCard`** with `"Retake Photo"` and `"Analyze Skin Image"` prominent button. Show determinate multi-stage progress (*"Uploading securely → Analyzing with Gemini AI → Building report"*), handle `503` AI busy errors gracefully with `"Try Again"`, and navigate to `/scans/:id` on completion.
> 5. Update `BUILD_GUIDE.md`.

**Verification:** `npm run lint` and `npm run build` pass (`VERDICT: PASS`).

---

## Step 11: Frontend Module 5, 6 & 7 — Scan Result Page, Scan History & User Feedback

**Covers:** Module 5 (Disease Info), Module 6 (Recommendations + Disclaimer), Module 7 (Result page + User History + Feedback).

### Prompt 11
> Build `ResultPage.jsx`, `HistoryPage.jsx`, and `FeedbackPage.jsx` in `frontend/src/pages/`:
> 1. `ResultPage.jsx` (`/scans/:id`, protected):
>    - Fetches `GET /api/scans/:id`.
>    - Displays uploaded image (`TiltedCard`), Predicted Disease (`SplitText` Title 1), Confidence + Severity indicators (color ALWAYS paired with icon + text label per `accessibility.md`), and subtle AI key metadata.
>    - **Disease Information (`SpotlightCard`):** Description, Symptoms, Causes, Affected Areas.
>    - **Care & Next Steps (`SpotlightCard`):** Precautions, Home Care, Next Steps, and high-visibility **"Consult a Qualified Doctor"** callout when `consultDoctor` is true.
>    - Mandatory **Medical Disclaimer Banner**, `"Print Report"` (`window.print()`), and `"Start New Scan"`.
> 2. `HistoryPage.jsx` (`/history`, protected): Apple grouped list / cards of past scans (newest first) with thumbnail, disease name, status badge (icon + text), date, click to open `/scans/:id`, and explicit confirmation before delete.
> 3. `FeedbackPage.jsx` (`/feedback`, protected): Segmented control for type (`Feedback` / `Bug` / `Report`), accessible 1–5 rating buttons (`>= 44×44px`), message field, `"Send Feedback"` button, and list of user's past submissions.
> 4. Update `BUILD_GUIDE.md`.

**Verification:** `npm run lint` and `npm run build` pass (`VERDICT: PASS`).

---

## Step 12: Frontend Module 8 — Admin Panel UI

**Covers:** Module 8 (Admin dashboard for managing users, diseases, recommendations, feedback, and password reset requests).

### Prompt 12
> Build `AdminDashboardPage.jsx` (`/admin`, protected by `AdminRoute`):
> 1. **Overview Metrics:** Fetch `GET /api/admin/stats` and render Apple grouped metric cards (`Total Users`, `Total Scans`, `Gemini Key 1 / Key 2`, `Open Feedback`, `Pending Resets`).
> 2. **Apple Segmented Control Tabs:** Switch between `Users`, `Diseases`, `Recommendations`, `Feedback`, and `Password Resets`:
>    - **Users:** List with Activate/Deactivate Apple Switch (`role="switch"`, `aria-checked`) and Delete with confirmation dialog.
>    - **Diseases & Recommendations:** Search bar + Add/Edit modal sheet (`sheet-grabber`, close button) + Delete action.
>    - **Feedback & Reports:** Status toggle (`Close Ticket` / `Reopen`).
>    - **Password Resets:** Resolve ticket action (with optional temporary password field).
> 3. Update `BUILD_GUIDE.md`.

**Verification:** `npm run lint` and `npm run build` pass (`VERDICT: PASS`).

---

## Step 13: End-to-End Verification, Contrast Audit & Render Deployment Setup

**Covers:** Build Order #11 & #12 + Part 5 (Render Web Service + Render Static Site + Full Gravitas Verification Suite).

### Prompt 13
> Finalize deployment configuration and run full Gravitas verification:
> 1. Audit `backend/` and `frontend/` for zero hardcoded secrets, proper `CLIENT_URL` CORS, and `VITE_API_URL` usage.
> 2. Add `frontend/public/_redirects` (`/* /index.html 200`) for React Router SPA routes on Render Static Site, plus root `render.yaml` and `README.md` (setup, Render settings, cold-start note, and final Medical Disclaimer).
> 3. Run the complete Gravitas verification suite:
>    - Backend `npm test` (`node --test`)
>    - Apple HIG contrast check (`scripts/contrast.mjs`)
>    - Frontend `npm run lint` (`oxlint`) and `npm run build` (`vite build`)
> 4. Finalize `BUILD_GUIDE.md` with the complete verification ledger (`VERDICT: PASS`).

**Verification:** Every validator in the Gravitas contract reports `VERDICT: PASS` with exact observed outputs recorded in `BUILD_GUIDE.md`.
