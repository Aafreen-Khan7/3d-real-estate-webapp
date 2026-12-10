import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { motion } from 'motion/react';
import VillaScene, { type CameraPresetKey, type LightingMood } from './VillaScene';
import {
  PROPERTIES,
  formatArea,
  formatUsd,
  type Property,
  type VillaArchitecturePreset,
} from '../data/properties';

interface PropertyViewer3DProps {
  selectedPreset: VillaArchitecturePreset;
  onSelectPreset: (preset: VillaArchitecturePreset) => void;
  onOpenPropertyDetails: (property: Property) => void;
}

const RESIDENCE_PRESETS: Array<{
  id: VillaArchitecturePreset;
  label: string;
  propertyId: string;
}> = [
  { id: 'solstice', label: 'Villa Solstice', propertyId: 'villa-solstice' },
  { id: 'kuro', label: 'Kuro Pavilion', propertyId: 'kuro-pavilion' },
  { id: 'celeste', label: 'Maison Céleste', propertyId: 'maison-celeste' },
];

const CAMERA_VIEWS: Array<{ id: CameraPresetKey; label: string }> = [
  { id: 'hero', label: 'Perspective' },
  { id: 'pool', label: 'Poolside' },
  { id: 'terrace', label: 'Terrace' },
  { id: 'aerial', label: 'Aerial' },
];

const LIGHTING_OPTIONS: Array<{ id: LightingMood; label: string }> = [
  { id: 'golden', label: 'Golden Hour' },
  { id: 'daylight', label: 'Daylight' },
  { id: 'twilight', label: 'Twilight' },
];

export default function PropertyViewer3D({
  selectedPreset,
  onSelectPreset,
  onOpenPropertyDetails,
}: PropertyViewer3DProps) {
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('hero');
  const [lightingMood, setLightingMood] = useState<LightingMood>('twilight');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [zoomTrigger, setZoomTrigger] = useState<{ delta: number; seq: number } | null>(
    null,
  );
  const [resetSeq, setResetSeq] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const activePresetMeta =
    RESIDENCE_PRESETS.find((r) => r.id === selectedPreset) || RESIDENCE_PRESETS[0];
  const activeProperty =
    PROPERTIES.find((p) => p.id === activePresetMeta.propertyId) || PROPERTIES[0];

  const handleReset = () => {
    setCameraPreset('hero');
    setResetSeq((n) => n + 1);
  };

  const handleZoom = (delta: number) => {
    setZoomTrigger((prev) => ({ delta, seq: (prev?.seq || 0) + 1 }));
  };

  return (
    <section
      id="viewer-3d"
      aria-labelledby="viewer-3d-heading"
      className="border-b border-[#1C1B19]/15 bg-[#EBE6DC]/65 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
              Spatial Architecture Studio
            </p>
            <h2
              id="viewer-3d-heading"
              className="mt-3 font-editorial text-3xl font-normal tracking-[-0.015em] text-[#1C1B19] sm:text-5xl text-balance"
            >
              Experience architecture in{' '}
              <em className="font-editorial italic text-[#755934]">three dimensions.</em>
            </h2>
          </div>
          <p className="text-sm leading-[1.75] text-[#5A5750] lg:col-span-5">
            Peel back structural floor slabs to inspect interior joinery, click architectural
            annotations, and shift solar exposure from golden hour to illuminated twilight.
          </p>
        </motion.div>

        {/* Full-Width 3D Viewport Container */}
        <div className="relative h-[600px] w-full overflow-hidden border border-[#1C1B19]/15 bg-[#EBE6DC] sm:h-[670px] lg:h-[740px]">
          <VillaScene
            architecturePreset={selectedPreset}
            lightingMood={lightingMood}
            cameraPreset={cameraPreset}
            explodeAmount={explodeAmount}
            autoRotate={autoRotate}
            onAutoRotateChange={setAutoRotate}
            showHotspots={showHotspots}
            zoomTrigger={zoomTrigger}
            resetSeq={resetSeq}
            fallbackImage={activeProperty.image}
            fallbackAlt={activeProperty.imageAlt}
            ariaLabel={`Interactive 3D architectural viewer for ${activeProperty.name}`}
          />

          {/* Compact Top-Left Property Specification Plate (Zero Backdrop Blur) */}
          <div className="absolute top-4 left-4 z-10 w-[260px] border border-[#1C1B19]/15 bg-[#F5F2EB]/95 p-4 sm:top-6 sm:left-6 sm:w-[300px] sm:p-5">
            <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
              {activeProperty.type} <span aria-hidden="true">·</span> {activeProperty.location}
            </p>
            <h3 className="mt-1.5 font-editorial text-xl font-normal text-[#1C1B19] sm:text-2xl">
              {activeProperty.name}
            </h3>
            <div className="mt-2.5 flex items-baseline gap-2.5 border-t border-[#1C1B19]/15 pt-2.5 text-xs text-[#5A5750] tabular-nums">
              <span className="font-medium text-[#1C1B19]">
                {formatUsd(activeProperty.priceUsd)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatArea(activeProperty.areaSqFt)}</span>
            </div>
            <p className="mt-2 hidden text-xs leading-relaxed text-[#5A5750] sm:block">
              {activeProperty.specs.materials}
            </p>
            <button
              type="button"
              onClick={() => onOpenPropertyDetails(activeProperty)}
              className="mt-3 inline-flex min-h-[34px] items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] text-[#1C1B19] uppercase underline decoration-[#947449] underline-offset-4 transition-colors hover:text-[#947449] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#947449]"
            >
              Open Full Dossier
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Collapsible Bottom Control Dock (Solid Ivory RGBA Surface, Zero Backdrop Blur) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3 sm:bottom-5">
            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              aria-expanded={!dockCollapsed}
              className="pointer-events-auto mb-2 inline-flex min-h-[34px] items-center gap-1.5 border border-[#1C1B19]/20 bg-[#F5F2EB]/95 px-3.5 py-1 text-[10px] font-medium tracking-[0.12em] text-[#1C1B19] uppercase transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Show Controls
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Hide Controls
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto w-full max-w-[1040px] border border-[#1C1B19]/20 bg-[#F5F2EB]/95 p-3 sm:px-4 sm:py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Architectural Model Switcher */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase">
                      Model
                    </span>
                    {RESIDENCE_PRESETS.map((res) => {
                      const active = selectedPreset === res.id;
                      return (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => onSelectPreset(res.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1C1B19] text-[#F5F2EB]'
                              : 'bg-[#EBE6DC] text-[#1C1B19] hover:bg-[#DFD8CA]'
                          }`}
                        >
                          {res.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Camera View Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase">
                      Camera
                    </span>
                    {CAMERA_VIEWS.map((view) => {
                      const active = cameraPreset === view.id;
                      return (
                        <button
                          key={view.id}
                          type="button"
                          onClick={() => setCameraPreset(view.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#947449] text-[#F5F2EB]'
                              : 'bg-[#EBE6DC] text-[#1C1B19] hover:bg-[#DFD8CA]'
                          }`}
                        >
                          {view.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Solar Lighting Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Sun className="mr-0.5 h-3.5 w-3.5 text-[#755934]" aria-hidden="true" />
                    {LIGHTING_OPTIONS.map((opt) => {
                      const active = lightingMood === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLightingMood(opt.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1C1B19] text-[#F5F2EB]'
                              : 'bg-[#EBE6DC] text-[#1C1B19] hover:bg-[#DFD8CA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Second Control Row: Exploded Floor Slider + Hotspots + Orbit + Zoom + Reset */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1B19]/12 pt-2.5">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="explode-slider"
                      className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#755934]" aria-hidden="true" />
                      Cutaway
                    </label>
                    <input
                      id="explode-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(explodeAmount * 100)}
                      onChange={(e) => setExplodeAmount(Number(e.target.value) / 100)}
                      className="h-1.5 w-28 cursor-pointer accent-[#947449] sm:w-36"
                    />
                    <span className="w-8 font-mono text-[11px] text-[#1C1B19] tabular-nums">
                      {Math.round(explodeAmount * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setExplodeAmount((v) => (v > 0.5 ? 0 : 1))}
                      className="min-h-[30px] bg-[#EBE6DC] px-2.5 text-[10px] font-medium tracking-[0.1em] text-[#1C1B19] uppercase transition-colors hover:bg-[#DFD8CA] cursor-pointer"
                    >
                      {explodeAmount > 0.5 ? 'Assemble' : 'Explode'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowHotspots((v) => !v)}
                      aria-pressed={showHotspots}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showHotspots
                          ? 'bg-[#1C1B19] text-[#F5F2EB]'
                          : 'bg-[#EBE6DC] text-[#1C1B19] hover:bg-[#DFD8CA]'
                      }`}
                    >
                      <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                      Hotspots
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      aria-pressed={autoRotate}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        autoRotate
                          ? 'bg-[#947449] text-[#F5F2EB]'
                          : 'bg-[#EBE6DC] text-[#1C1B19] hover:bg-[#DFD8CA]'
                      }`}
                    >
                      {autoRotate ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Auto-Orbit
                    </button>

                    <div className="ml-1 flex items-center gap-1 border-l border-[#1C1B19]/15 pl-2">
                      <button
                        type="button"
                        onClick={() => handleZoom(-3.2)}
                        aria-label="Zoom in camera"
                        title="Zoom in"
                        className="inline-flex h-8 w-8 items-center justify-center bg-[#EBE6DC] text-[#1C1B19] transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleZoom(3.2)}
                        aria-label="Zoom out camera"
                        title="Zoom out"
                        className="inline-flex h-8 w-8 items-center justify-center bg-[#EBE6DC] text-[#1C1B19] transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        aria-label="Reset camera position"
                        title="Reset camera"
                        className="inline-flex h-8 items-center gap-1.5 bg-[#EBE6DC] px-2.5 text-xs font-medium text-[#1C1B19] transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset Camera
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
