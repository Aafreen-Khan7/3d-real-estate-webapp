# AURELIA RESIDENCES — Interactive 3D Luxury Real Estate Platform

A pre-construction luxury residential discovery platform featuring an interactive Three.js dual-tower 3D site model, clickable/hoverable floor selection, floor-plate apartment inspection, dimensioned unit floor plans, a 360° panoramic room tour, and an SMTP-backed viewing booking system with visitor email confirmations.

## Features

- **Interactive Twin-Tower 3D Hero (`Hero3D` & `TowerHeroScene`)**: Full-screen Three.js scene showcasing North Tower (14 levels) and South Tower (12 levels) connected by a Level 6 glass skybridge over a landscaped reflecting pool plaza, with **Day / Sunset / Night** lighting, auto-orbit, camera reset, and raycast hover/click floor highlighting.
- **Side Floor Picker & Floor-Plate Inspector (`FloorExplorer`)**: Select any residential floor (Levels 3–14) from the side panel or directly on the 3D building to inspect all apartments on that level, with live hover/tap cards showing unit type, interior & balcony area, bedrooms, bathrooms, exposure, and availability.
- **Detailed Apartment Blueprints (`ApartmentPlanModal`)**: Room-by-room dimensioned SVG architectural floor plans (`Great Salon`, `Show Kitchen`, `Primary Suite`, `Corner Terrace`, etc.), key metrics, **Take 360° Room Tour** link, and **Book a Viewing** routing.
- **360° Interior Room Tour (`RoomTour360`)**: Interactive Three.js spherical panorama viewer covering three spaces (`01 · Living + Kitchen`, `02 · Primary Bedroom`, `03 · Sky Terrace`) with drag-to-look, auto-pan, FOV zoom, and WebGL fallback.
- **Real SMTP Booking & Confirmation (`server.ts` & `EnquiryForm`)**: Express endpoint (`POST /api/book-viewing`) using Nodemailer over SMTP (`SMTP_USER` / `SMTP_PASS`) to email both the leasing office and send an automatic confirmation email to the visitor.
- **Estate Portfolio & Cutaway Studio**: Companion architectural estates with multi-criteria search/filtering and an interactive exploded-floor villa 3D studio.

## Tech Stack & Environment Note

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Three.js (`EffectComposer`, `UnrealBloomPass`, `OutputPass`, `OrbitControls`, `RoomEnvironment`), Motion (`motion/react`), Lucide React.
- **Backend**: Node.js + Express (`server.ts`) + Nodemailer SMTP (`POST /api/book-viewing`). *(Adapted for Node.js/Vite runtime; SMTP credentials are read strictly from server environment variables.)*

## Asset Attribution

- **3D Architecture & Textures**: 100% custom procedural Three.js geometry (`src/three/proceduralTower.ts`, `src/three/proceduralVilla.ts`) and procedural HTML5 `CanvasTexture` PBR maps (`src/three/textures.ts`).
- **Photography & 360° Room Panoramas**: Custom-generated architectural renders stored locally in `src/assets/images/` (`tour_living_kitchen_360_*.jpg`, `tour_bedroom_suite_360_*.jpg`, `tour_terrace_lounge_360_*.jpg`, and estate exterior renders).

## Environment Variables & Local Setup

Copy `.env.example` to `.env` (or configure in **Settings → Secrets**) and never commit secrets:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_TO=concierge@yourdomain.com
```

```bash
# Install dependencies
npm install

# Run full-stack Express + Vite server on port 3000
npm run dev

# Type-check codebase
npm run lint

# Build production bundle
npm run build
```

## Deploying to Vercel

This project includes `vercel.json` and Vercel Serverless Functions under `api/` (`api/book-viewing.ts` and `api/health.ts`) so both the Vite frontend and SMTP email booking endpoint deploy together on Vercel.

1. Save or push this repository to GitHub (via AI Studio's GitHub button or locally).
2. In **Vercel → Add New Project**, import the GitHub repository (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Under **Project Settings → Environment Variables**, add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_TO`.
4. Click **Deploy**.

