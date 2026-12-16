# Step-by-Step Build Guide (`BUILD_GUIDE.md`)

This guide explains **what is happening at every step** as we build the **DermaLens** Skin Disease Detection Website from [basic.md](./basic.md), following:
- **GRAVITAS** (`gravitas` skill): scoped reconnaissance, decision records, and deterministic command-backed verification (`VERDICT: PASS` / `FAIL`) at every milestone.
- **Apple Design Skill** (`.agents/skills/apple-design`): Apple Human Interface Guidelines (HIG) adapted for the web — two-layer hierarchy (opaque semantic content layer + Liquid Glass floating navigation layer), system light/dark mode, `>= 4.5:1` contrast checked by `contrast.mjs`, `44x44px` minimum touch targets, system typography scale, and reduced-motion/transparency fallbacks.
- **React Bits** (`reactbits.dev`): purposeful, subtle interactive React components (`SplitText`, `ShinyText`, `SpotlightCard`, `TiltedCard`) adapted cleanly onto Apple semantic content surfaces without neon gradients or glass-behind-text defects.

---

## Gravitas Policy Record (Task Start)

```json
{
  "planning": "deep",
  "context_depth": "dependency",
  "verification_depth": "suite",
  "delegation": "none",
  "reason_codes": ["architecture", "security-auth", "multi-service-pipeline", "apple-hig-ui"]
}
```

---

## Architecture Overview (How All Parts Connect)

```text
Browser (React + Vite + Apple HIG + React Bits)
   │  HTTPS + JWT Bearer Token + Multipart Image
   ▼
Express Backend API (Node.js + Mongoose + Multer)
   ├──▶ Cloudinary         (Stores skin photo → returns secure imageUrl + publicId)
   ├──▶ Gemini API         (@google/genai gemini-2.5-flash, Key 1 → fallback Key 2)
   └──▶ MongoDB Atlas      (users, scans, diseases, recommendations, passwordResetRequests, feedback)
```

> **Security Rule:** The React frontend **never** connects directly to MongoDB Atlas, Cloudinary secrets, or Gemini API keys. All secrets stay strictly in `backend/.env`.

---

## Step Log

### Steps 1–4: Backend Foundation, MongoDB Atlas Schemas, Auth, Upload & Seed Data
**What was built:**
- [backend/package.json](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/package.json) & [backend/.env.example](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/.env.example): Configured ES-module Express server (`express`, `mongoose`, `cors`, `helmet`, `morgan`, `multer` v2.x, `cloudinary`, `bcryptjs`, `jsonwebtoken`, `nodemailer`, `@google/genai`).
- [db.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/config/db.js) & [cloudinary.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/config/cloudinary.js): MongoDB Atlas connection helper and Cloudinary v2 secure configuration.
- **6 MongoDB Collections (`backend/src/models/`):**
  - [User.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/User.js): `name`, `email`, hashed `password` (`bcryptjs`), `whatsapp`, `location`, `role` (`user`/`admin`), `active` flag.
  - [Scan.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/Scan.js): `userId`, `imageUrl`, `cloudinaryPublicId`, `predictedDisease`, `confidence`, `aiResponse`, `keyUsed` (`key1`/`key2`/`none`), `status`.
  - [Disease.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/Disease.js) & [Recommendation.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/Recommendation.js): Normalized lowercase keys (`normalizedName`, `normalizedDiseaseName`) for reliable case-insensitive lookup and organic auto-growth.
  - [PasswordResetRequest.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/PasswordResetRequest.js) & [Feedback.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/models/Feedback.js).
- [seedData.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/seeds/seedData.js): Idempotently seeds 10 common skin diseases + matching recommendations + initial admin account.
- **Auth & Upload Middlewares:** [authMiddleware.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/middleware/authMiddleware.js) (`protect`, `adminOnly`), [uploadMiddleware.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/middleware/uploadMiddleware.js) (strict JPG/PNG + 5 MB limit via Multer 2.x memory storage), and [mailer.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/utils/mailer.js) (emails `archanaanu875@gmail.com` on forgot-password requests).

**Gravitas Decision Record — Multer 2.x upgrade:**
- `npm install` flagged `multer@1.4.5-lts.2` deprecation/vulnerabilities. Upgraded immediately to `multer@^2.0.0` before writing route tests.

---

### Steps 5–7: Gemini AI 2-Key Fallback, Scan Pipeline, History, Feedback & Admin RBAC
**How the Scan Pipeline works:**
1. User uploads a photo (`POST /api/scans`, protected by JWT).
2. [uploadMiddleware.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/middleware/uploadMiddleware.js) validates MIME (`image/jpeg` or `image/png`) and size (`<= 5 MB`).
3. [cloudinaryService.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/services/cloudinaryService.js) streams the image buffer to Cloudinary and returns `{ imageUrl, cloudinaryPublicId }`. Only the URL/public ID go into MongoDB.
4. [geminiService.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/services/geminiService.js) calls `@google/genai` (`gemini-2.5-flash`) with a strict JSON `responseSchema` using `GEMINI_API_KEY_1`. If Key 1 fails (quota/429/timeout/error), it automatically retries with `GEMINI_API_KEY_2` and records `keyUsed`. If both fail, it marks the scan `failed` and returns `503` ("AI service is currently busy. Please try again in a moment.").
5. [knowledgeService.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/services/knowledgeService.js) looks up `Disease` and `Recommendation` by normalized name; if missing, it auto-creates them from Gemini's structured JSON.
6. [scanController.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/controllers/scanController.js), [feedbackController.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/controllers/feedbackController.js), and [adminController.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/backend/src/controllers/adminController.js) expose user history, feedback submission, and full admin management endpoints.

**Verification Evidence (`cd backend && npm test`):**
- Command: `node --test tests/*.test.js`
- Output: `tests 9`, `pass 9`, `fail 0` (covered health route, 401 auth gate, 403 admin RBAC, Multer JPG/PNG + 5 MB validation, full scan pipeline orchestration, Gemini `key1` success, `key1 -> key2` fallback, `503` dual-key failure, and `400` missing image).
- `VERDICT: PASS`

---

### Steps 8–12: Apple HIG Design System, React Bits Components & All Frontend Pages
**Design Decisions (grounded in `.agents/skills/apple-design`):**
- **Two-Layer Liquid Glass (`liquid-glass.md`):** Applied `.glass` (`backdrop-filter: blur(24px) saturate(180%)`) strictly to floating navigation controls (`.toolbar`, `.sidebar` at `>= 900px`, and `.tabbar` at `< 900px`) in [AppShell.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/AppShell.jsx). Content cards and grouped lists use opaque semantic surfaces (`--bg-cell` on `--bg-grouped`) — never blur behind body text.
- **System Light/Dark & Contrast (`tokens.md`, `dark-mode.md`):** [apple-tokens.css](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/styles/apple-tokens.css) follows `@media (prefers-color-scheme: dark)` automatically with no manual switch, `44×44px` minimum hit targets, `lucide-react` stroke-matched icons (`web-build.md › Limits`), and `prefers-reduced-motion` / `prefers-reduced-transparency` fallbacks.
- **React Bits (`frontend/src/components/reactbits/`):** Implemented [SplitText.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/reactbits/SplitText.jsx), [ShinyText.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/reactbits/ShinyText.jsx), [SpotlightCard.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/reactbits/SpotlightCard.jsx), and [TiltedCard.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/reactbits/TiltedCard.jsx) with automatic `useReducedMotion()` support.
- **Pages Built:**
  - Public & Auth: [HomePage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/HomePage.jsx), [RegisterPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/RegisterPage.jsx), [LoginPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/LoginPage.jsx), [ForgotPasswordPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/ForgotPasswordPage.jsx), [ProfilePage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/ProfilePage.jsx)
  - Core Scan & Results: [DashboardPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/DashboardPage.jsx), [ScanPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/ScanPage.jsx) (Camera + Gallery via Apple Segmented Control), [ResultPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/ResultPage.jsx), [HistoryPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/HistoryPage.jsx), [FeedbackPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/FeedbackPage.jsx)
  - Admin Console: [AdminDashboardPage.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/pages/AdminDashboardPage.jsx) (Users, Diseases, Recommendations, Feedback, Password Resets)

**Gravitas Decision Record — Fixing 5 `oxlint` warnings:**
- Initial `oxlint` run reported 5 warnings (`set-state-in-effect` in `HistoryPage.jsx`, `ResultPage.jsx`, `AuthContext.jsx`, `AdminDashboardPage.jsx`, and `only-export-components` in `AuthContext.jsx`).
- Split `useAuth` into [useAuth.js](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/context/useAuth.js) and route guards into [RouteGuards.jsx](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/src/components/RouteGuards.jsx), and refactored `useEffect` data-fetching hooks to avoid synchronous `setState` inside effects.

---

### Step 13: Deployment Config & Final Gravitas Verification Ledger
- Added [render.yaml](file:///c:/Users/ratan/OneDrive/Desktop/Archana/render.yaml), [frontend/public/_redirects](file:///c:/Users/ratan/OneDrive/Desktop/Archana/frontend/public/_redirects), and [README.md](file:///c:/Users/ratan/OneDrive/Desktop/Archana/README.md).

| Check | Command | Observed Result | Verdict |
| :--- | :--- | :--- | :--- |
| Backend Tests | `cd backend && npm test` | `tests 9`, `pass 9`, `fail 0` | `VERDICT: PASS` |
| Apple Contrast Audit | `node .agents/skills/apple-design/scripts/contrast.mjs frontend/src/styles/apple-tokens.css` | All 7 light pairs (`4.59:1`–`18.82:1`) & 7 dark pairs (`4.59:1`–`21.00:1`) passed (`Todas as verificações passaram.`) | `VERDICT: PASS` |
| Frontend Lint | `cd frontend && npm run lint` | `Found 0 warnings and 0 errors.` (24 files) | `VERDICT: PASS` |
| Frontend Prod Build | `cd frontend && npm run build` | `2772 modules transformed`, built in `996ms` | `VERDICT: PASS` |

> **Live-Cloud Status Update (Render Deployed & Verified):**
> - **MongoDB Atlas (`Cluster0`):** Connected (`ac-2vjzjuw-shard-00-00.ibpbvht.mongodb.net`), Network Access set to `0.0.0.0/0` for Render, and `npm run seed` succeeded (`Seeded admin user: archanaanu875@gmail.com`, `Seeded 10 diseases and recommendations.`) into `skin_disease_db`.
> - **Cloudinary (`q08qtoi5`):** Configured in `backend/.env` and Render, verified live via `cloudinary.api.ping()` (`status: 'ok'`).
> - **Gemini AI (`gemini-3.5-flash-lite`):** Configured with `GEMINI_API_KEY_1` and verified live (`SUCCESS: gemini-3.5-flash-lite`).
> - **Render Live URLs:**
>   - Frontend Static Site: `https://dermalens-frontend.onrender.com` (`/* -> /index.html` rewrite active, `VITE_API_URL=https://dermalens-backend-uo2b.onrender.com/api`)
>   - Backend Web Service: `https://dermalens-backend-uo2b.onrender.com` (`CLIENT_URL=https://dermalens-frontend.onrender.com`, `/api/health` → `200 OK`, `"database":"connected"`)
