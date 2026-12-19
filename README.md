# Apna Khijarpur – अपना खिजरपुर

A responsive village mobile web app (PWA) and full-stack portal for Khijarpur, Jhalawar, Rajasthan.

## Features

- **Village SVG Scene & 3D Orbital Sphere**: Golden-hour sunset sky transitioning to starry night on scroll, glowing mud huts, temple with flag, neem trees, swaying wheat field, and toggleable Light/Dark mode.
- **Official Farmer Portals**: Quick access to PM-KISAN, Crop Insurance (PMFBY), Mandi Prices (Agmarknet), e-NAM, Soil Health Card, and Weather (IMD).
- **Village Photos (`/village-photos`)**: All villagers can view and upload village photographs stored durably in MongoDB (`/api/media/:id`).
- **School Dashboard (`/school-dashboard`)**: Dedicated dashboard for school staff/admin to update school details, teachers, and school notices.
- **Admin Control Panel (`/admin`)**: Full control over all portal options, feature toggles, villager photo moderation, school data, crops, shops, announcements, and farmer accounts.
- **Look & Outline Studio (`LookStudio.jsx`, `lookOutlines.css`)**: Full-site appearance customization with 6 one-click presets, 6 structural layouts (`classic`, `architectural`, `haveli`, `neo-brutal`, `floating-glass`, `bento-frame`), 5 border finishes (`soft`, `double`, `glow`, `bold`, `dashed`), 6 color palettes (`classic`, `luxury`, `royal`, `nature`, `sapphire`, `emerald`), and 3 typography pairings (`heritage`, `editorial`, `modern`). Visitors save preferences locally; administrators set defaults in Portal Controls.
- **Gemini AI Village & Kisan Assistant (`/ai-assistant` + Floating Drawer)**: Backend-powered Google Gemini assistant grounded in verified MongoDB village records, supporting bilingual EN/Hindi replies, crop photograph observations (with safety disclaimers), rate limiting, and admin response drafting.
- **Creative Portal Templates (`creative.css`, `creativeEffects.js`, `CreativeTemplate.jsx`)**: Aurora hero frames, interactive pointer spotlight cards, golden ambient fireflies, scroll progress ribbon, animated stat counters, and heritage timelines.
- **Mobile App (PWA)**: Installable on Android & iOS with bottom tab navigation and offline shell support.

## Setup

1. Install Node.js 20 or newer and MongoDB.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_PASSWORD`, and optional `SCHOOL_PASSWORD`.
4. To enable the Gemini AI assistant in the backend, set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, defaulting to `gemini-3.8-flash`).
5. Run `npm install`.
6. Run `npm run dev`.

The client runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

## Render (Backend) and Vercel (Frontend) deployment

The repository includes `render.yaml` and `client/vercel.json`.

1. Push this repository to GitHub (`git push origin main`).
2. **Backend on Render**:
   - In Render, create a **Blueprint** (or Web Service) from the GitHub repository (`apna-khijarpur`).
   - Set `MONGODB_URI`, `ADMIN_PASSWORD`, `GEMINI_API_KEY` (optional, for AI assistant), and optional `SCHOOL_PASSWORD`.
   - Leave `ALLOW_VERCEL_PREVIEWS=true` (or set `CLIENT_URL` to your exact Vercel URL once created).
   - Verify `/api/health` returns `{ "status": "ok", "database": true }`.
3. **Frontend on Vercel**:
   - In Vercel, import the same GitHub repository.
   - Set **Root Directory** to `client`.
   - Set **Environment Variable** `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
   - Deploy.
4. Update `CLIENT_URL` in Render to your final Vercel URL (comma-separated if multiple domains) and redeploy the API.

Uploaded photographs (village gallery, school, teachers, farmer crop photos) are stored in MongoDB (`Media` collection) and served from `/api/media/:id`, so they persist across Render restarts.

## Safety and data policy

The portal does not contain seeded school contacts, teacher names, shop details,
or pesticide recommendations. Administrators must enter verified information
through the admin dashboard. Crop diagnosis from photographs is not definitive.
