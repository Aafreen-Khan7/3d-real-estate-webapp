# AURELIA ESTATES

An editorial luxury real-estate discovery platform featuring real-time interactive Three.js architectural visualizations, curated demonstration residences, search and multi-criteria filtering, detailed property dossiers, and client-side enquiry validation.

## Features

- **Editorial Navigation (`Navbar`)**: Sticky 3-zone top bar with smooth section scrolling (`Discover`, `Properties`, `3D Experience`, `About`, `Contact`) and a responsive mobile drawer.
- **Interactive 3D Hero (`Hero3D` & `VillaScene`)**: Real-time Three.js architectural diorama launched in twilight illumination with continuous auto-orbit, cantilevered travertine plinths, cedar louvers, glass curtain walls, interior joinery, infinity waterfall pool, `UnrealBloomPass` glow on hardware GPUs, exploded floor cutaway, and interactive 3D-to-2D hotspot annotations.
- **Property Discovery & Filtering (`PropertyFilters`, `PropertyGrid`, `PropertyCard`)**: Six demonstration luxury residences with real-time search, filtering by location, property type, and USD price bracket, sorting by price or living area, and a one-click clear filters reset.
- **Property Dossier Modal (`PropertyDetails`)**: Accessible modal with an exterior photograph, architectural material breakdown, schematic floor zone SVG plan, full technical specifications, direct 3D viewer jump, and pre-filled enquiry routing.
- **Dedicated 3D Property Viewer (`PropertyViewer3D`)**: Full-width interactive 3D architectural stage with model massing presets (`Villa Solstice`, `Kuro Pavilion`, `Maison Céleste`), exploded cutaway floor slider (`0%–100%`), clickable 3D hotspots, auto-orbit toggle, camera presets (`Perspective`, `Poolside`, `Terrace`, `Aerial`), solar lighting moods (`Twilight`, `Golden Hour`, `Daylight`), zoom controls, camera reset, and a collapsible bottom control dock.
- **About & Enquiry (`About`, `EnquiryForm`, `Footer`)**: Architectural philosophy section with proportion diagram and a fully validated client-side demonstration enquiry form with accessible error states and confirmation feedback.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **3D Engine**: Three.js (`WebGLRenderer`, `EffectComposer`, `UnrealBloomPass`, `OutputPass`, `OrbitControls`, `RoomEnvironment`, `PMREMGenerator`, procedural PBR `CanvasTexture`s, and `InstancedMesh` architectural details)
- **Styling**: Tailwind CSS v4 with Playfair Display, Inter, and JetBrains Mono typography
- **Motion & Icons**: Motion (`motion/react`) and `lucide-react`

## Project Structure

```
src/
├── assets/images/        # High-resolution architectural property photography
├── components/
│   ├── About.tsx
│   ├── EnquiryForm.tsx
│   ├── Footer.tsx
│   ├── Hero3D.tsx
│   ├── Navbar.tsx
│   ├── PropertyCard.tsx
│   ├── PropertyDetails.tsx
│   ├── PropertyFilters.tsx
│   ├── PropertyGrid.tsx
│   ├── PropertyViewer3D.tsx
│   └── VillaScene.tsx
├── data/
│   └── properties.ts     # Structured demonstration property portfolio
├── three/
│   ├── proceduralVilla.ts # Multi-part procedural 3D villa & landscaping builder
│   └── textures.ts       # Procedural CanvasTexture generators (zero external 404s)
├── App.tsx
├── index.css
└── main.tsx
```

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Type-check codebase
npm run lint

# Build production bundle
npm run build
```

## Notes

- All property listings and the enquiry form are clearly labeled as demonstration items; enquiry submissions validate locally in the browser and do not send data to a backend server.
- Includes WebGL capability detection, `webglcontextlost` handling, software WebGL pacing, and a graceful photographic fallback if WebGL is unavailable.
