
# AURELIA RESIDENCES
### Interactive 3D Luxury Real Estate Discovery Platform

An immersive pre-construction luxury residential discovery platform that brings architecture, technology, and property exploration together through real-time 3D visualization.

AURELIA RESIDENCES reimagines the traditional property discovery experience with an interactive dual-tower architectural model, floor-by-floor apartment exploration, detailed digital blueprints, panoramic 360° interior walkthroughs, and an integrated viewing appointment system.

Built using **React, TypeScript, Three.js, and Node.js**, the platform combines immersive frontend experiences with server-side email functionality to deliver a comprehensive digital property exploration experience.

---

## Overview

AURELIA RESIDENCES is designed around the concept of making architectural spaces explorable before construction is complete.

Visitors can interact with a detailed 3D representation of a luxury residential development, select individual floors, inspect available apartments, explore dimensioned floor plans, and experience interior spaces through panoramic virtual tours.

The platform also provides an integrated viewing appointment system that connects visitors with the leasing office through automated email notifications and booking confirmations.

### Key Highlights

- Interactive 3D visualization of interconnected luxury residential towers.
- Clickable and hover-responsive floor selection.
- Floor-wise apartment discovery and inspection.
- Detailed architectural apartment blueprints with room dimensions.
- Immersive 360° panoramic interior walkthroughs.
- Multiple lighting environments and camera perspectives.
- SMTP-powered viewing appointment requests.
- Automated email notifications and visitor confirmations.
- Responsive, editorial-style luxury real-estate interface.

---

## Core Features

### 1. Interactive Twin-Tower 3D Experience

**Components:** `Hero3D`, `TowerHeroScene`

The landing experience features a real-time Three.js architectural visualization of a luxury residential development.

**Architectural Composition**
- North Tower featuring 14 residential levels.
- South Tower featuring 12 residential levels.
- Glass skybridge connecting both towers at Level 6.
- Landscaped reflecting pool and central plaza.
- Detailed building geometry and architectural elements.

**Interactive Capabilities**
- Real-time 3D rendering.
- Automatic camera orbit.
- Interactive floor highlighting through raycasting.
- Hover and click-based floor selection.
- Camera reset functionality.
- Three environmental lighting modes:
  - Day
  - Sunset
  - Night

The scene provides an interactive architectural overview that allows visitors to engage directly with the building rather than relying solely on static architectural imagery.

### 2. Floor Explorer & Apartment Discovery

**Component:** `FloorExplorer`

The Floor Explorer provides a floor-by-floor exploration interface connected to the interactive 3D tower model.

Visitors can select residential levels through the side navigation panel or directly interact with individual floors in the 3D scene.

**Features**
- Residential floor selection from Levels 3–14.
- Synchronized 3D floor highlighting.
- Apartment discovery for the selected floor.
- Interactive hover and tap-based apartment cards.
- Live apartment information display.

**Apartment Information**
- Unit type.
- Interior area.
- Balcony area.
- Bedroom configuration.
- Bathroom configuration.
- Building exposure.
- Apartment availability.

This feature connects architectural visualization with structured property information, creating a more intuitive property discovery workflow.

### 3. Detailed Apartment Blueprints

**Component:** `ApartmentPlanModal`

Each apartment includes a dedicated architectural dossier with a dimensioned SVG floor plan.

**Features**
- Room-by-room architectural layouts.
- Individual room dimensions.
- Living and dining area specifications.
- Kitchen and primary suite layouts.
- Corner terrace visualization.
- Key apartment metrics.
- Integrated navigation to the 360° room tour.
- Direct viewing appointment access.

The blueprints provide visitors with a clearer understanding of apartment layouts and spatial organization before scheduling a viewing.

### 4. Immersive 360° Interior Walkthrough

**Component:** `RoomTour360`

The platform includes a panoramic interior exploration experience powered by Three.js.

Visitors can explore three residential spaces:

| Space | Experience |
|---|---|
| 01 | Living + Kitchen |
| 02 | Primary Bedroom |
| 03 | Sky Terrace |

**Interactive Controls**
- Drag-to-look panoramic navigation.
- Automatic camera panning.
- Field-of-view zoom controls.
- Multiple interior scene selection.
- WebGL capability detection.
- Graceful fallback when WebGL is unavailable.

The panoramic viewer allows visitors to experience different interior environments through an interactive spherical viewing interface.

### 5. Integrated Viewing Appointment System

**Components:** `EnquiryForm`, `server.ts`

AURELIA RESIDENCES includes a server-side appointment booking workflow that allows visitors to request property viewings.

Unlike a purely client-side demonstration form, this implementation uses an Express API and Nodemailer to process booking requests through SMTP.

**Booking Workflow**
1. Visitor selects a property or apartment.
2. Visitor enters their contact information and viewing request.
3. Frontend validates the submitted information.
4. Booking details are sent to the Express API.
5. Nodemailer processes the email through the configured SMTP server.
6. The leasing office receives a booking notification.
7. The visitor receives an automated confirmation email.

**Backend Features**
- Express-based booking endpoint.
- `POST /api/book-viewing` request handling.
- SMTP email integration through Nodemailer.
- Environment-based credential management.
- Separate leasing office and visitor email notifications.
- Server-side request validation and error handling.

SMTP credentials are maintained through server environment variables and are never intended to be exposed in frontend code.

### 6. Estate Portfolio & 3D Cutaway Studio

The platform also features a complementary architectural property portfolio and interactive 3D exploration studio.

**Property Discovery**
- Curated architectural residences.
- Multi-criteria search and filtering.
- Property information and specifications.
- Property detail exploration.

**3D Cutaway Studio**
- Interactive villa visualization.
- Exploded architectural floor presentation.
- Adjustable floor separation.
- Multiple camera perspectives.
- Architectural material and lighting exploration.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | React 19 |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| 3D Graphics | Three.js |
| Rendering Engine | WebGLRenderer |
| Post-processing | EffectComposer, UnrealBloomPass, OutputPass |
| Camera Controls | OrbitControls |
| Environment Mapping | RoomEnvironment, PMREMGenerator |
| Animation | Motion (`motion/react`) |
| Icons | Lucide React |
| Backend Runtime | Node.js |
| Backend Framework | Express |
| Email Integration | Nodemailer |
| Email Protocol | SMTP |
| Architectural Plans | SVG |
| Procedural Textures | HTML5 Canvas API |

---

## Project Architecture

The application follows a modular component-based architecture, separating interface components, 3D rendering logic, property data, and backend functionality.

```text
AURELIA-RESIDENCES/
│
├── api/
│   ├── book-viewing.ts
│   └── health.ts
│
├── src/
│   ├── assets/
│   │   └── images/
│   │       ├── tour_living_kitchen_360_*.jpg
│   │       ├── tour_bedroom_suite_360_*.jpg
│   │       ├── tour_terrace_lounge_360_*.jpg
│   │       └── estate exterior renders
│   │
│   ├── components/
│   │   ├── About.tsx
│   │   ├── EnquiryForm.tsx
│   │   ├── Footer.tsx
│   │   ├── Hero3D.tsx
│   │   ├── Navbar.tsx
│   │   ├── FloorExplorer.tsx
│   │   ├── ApartmentPlanModal.tsx
│   │   ├── RoomTour360.tsx
│   │   ├── PropertyCard.tsx
│   │   ├── PropertyDetails.tsx
│   │   ├── PropertyFilters.tsx
│   │   ├── PropertyGrid.tsx
│   │   ├── PropertyViewer3D.tsx
│   │   └── TowerHeroScene.tsx
│   │
│   ├── data/
│   │   └── properties.ts
│   │
│   ├── three/
│   │   ├── proceduralTower.ts
│   │   ├── proceduralVilla.ts
│   │   └── textures.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── server.ts
├── vercel.json
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

*Note: The structure above represents the principal application modules. Additional configuration and supporting files may be present.*

---

## 3D Rendering & Architectural Implementation

The architectural visualization system is built using Three.js, with procedural geometry and materials rather than relying entirely on externally downloaded 3D assets.

**Procedural Architecture**
- Custom tower geometry.
- Procedural villa construction.
- Architectural detailing and structural elements.
- Procedurally generated PBR-style textures.
- HTML5 Canvas-based texture generation.
- Reusable geometry and material configurations.

**Rendering Pipeline**
- WebGLRenderer for real-time rendering.
- OrbitControls for camera navigation.
- EffectComposer for post-processing.
- UnrealBloomPass for selected lighting effects.
- OutputPass for final rendering output.
- PMREMGenerator for environment map preparation.
- InstancedMesh for repeated architectural elements.

This approach provides greater control over architectural composition, rendering and interactive scene behavior.

---

## Getting Started

Follow the steps below to set up the project locally.

### Prerequisites

Ensure the following are installed:

- Node.js (LTS recommended).
- npm.
- Git.
- A modern browser with WebGL support.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/aurelia-residences.git
```

### 2. Navigate to the Project Directory

```bash
cd aurelia-residences
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_TO=concierge@yourdomain.com
```

**Important:**
- Replace the example values with your actual SMTP configuration.
- For Gmail, use a Google App Password where supported, not your regular account password.
- Never commit `.env` files or expose SMTP credentials in frontend code.
- Keep `.env.example` limited to placeholder values.

### 5. Start the Development Server

```bash
npm run dev
```

The development server runs on port 3000 according to the project configuration.

### 6. Type-Check the Codebase

```bash
npm run lint
```

### 7. Build for Production

```bash
npm run build
```

---

## Environment Configuration

The booking system uses the following server-side environment variables:

| Variable | Description |
|---|---|
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP connection port |
| `SMTP_USER` | SMTP authentication username |
| `SMTP_PASS` | SMTP authentication password or app password |
| `SMTP_TO` | Destination email address for leasing office notifications |

These variables should be configured in the server environment and must not be exposed through client-side application configuration.

---

## API Reference

### Book a Property Viewing

**Endpoint:** `POST /api/book-viewing`

**Purpose:** Submits a property viewing request and triggers email notifications.

**Request Content-Type:** `application/json`

Example request:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "phone": "+1 555 123 4567",
  "property": "North Tower - Level 8",
  "message": "I would like to schedule a viewing."
}
```

**Expected Workflow**
- Validate the submitted booking information.
- Process the request through the SMTP service.
- Notify the leasing office.
- Send an automated confirmation to the visitor.
- Return an appropriate success or error response.

### Health Check

**Endpoint:** `GET /api/health`

**Purpose:** Provides a basic endpoint for checking API availability.

---

## Performance, Compatibility & Reliability

The application incorporates rendering and compatibility considerations to provide a smoother experience across supported devices.

**Performance**
- InstancedMesh for repeated architectural details.
- Procedural texture generation.
- Reusable 3D geometries and materials.
- GPU-aware post-processing.
- Optimized rendering and scene management.

**Compatibility**
- WebGL capability detection.
- WebGL context-loss handling.
- Photographic fallback for unsupported rendering environments.
- Responsive layouts across desktop, tablet and mobile.
- Touch-compatible interactions where supported.

**Reliability**
- Server-side SMTP credential management.
- Client-side and server-side booking validation.
- API error handling.
- Graceful fallback for unavailable WebGL features.

---

## Asset Attribution

### 3D Architecture & Materials

The architectural models and supporting textures are generated programmatically.

- `src/three/proceduralTower.ts` – Procedural twin-tower architectural geometry.
- `src/three/proceduralVilla.ts` – Procedural villa and estate construction.
- `src/three/textures.ts` – Procedural CanvasTexture generation.

### Photography & Panoramic Assets

Architectural photography and 360° panoramic interior assets are maintained locally within:

```text
src/assets/images/
```

Including:
- Living and kitchen panoramas.
- Primary bedroom panoramas.
- Sky terrace panoramas.
- Architectural exterior renders.

---

## Future Scope

Potential enhancements to extend the platform include:

- Database-backed apartment inventory.
- Real-time apartment availability synchronization.
- User accounts and saved residences.
- Interactive location maps.
- Advanced apartment comparison.
- VR-compatible architectural walkthroughs.
- Live appointment availability and calendar integration.
- Administrative dashboard for managing bookings.
- Advanced interior customization and material selection.

---

## Project Objective

AURELIA RESIDENCES was developed as a Software Engineer Intern technical assignment to demonstrate practical implementation of modern web development concepts, including:

- Component-based frontend architecture.
- TypeScript application development.
- Real-time 3D graphics and architectural visualization.
- Interactive user interface design.
- Procedural geometry and material generation.
- REST API development.
- SMTP-based email integration.
- Form validation and application reliability.

The project explores how interactive 3D technology and full-stack web development can transform the way people discover and experience residential properties.

---

<div align="center">

### AURELIA RESIDENCES

**Beyond Architecture. Into Experience.**

*An immersive perspective on modern luxury living.*

</div>
