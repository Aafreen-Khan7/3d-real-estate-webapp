import { useState } from 'react';
import {
  ArrowDownRight,
  Box,
  Crosshair,
  Layers,
  MapPin,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import VillaScene, { type LightingMood } from './VillaScene';
import { PROPERTIES, formatArea, formatUsd, type Property } from '../data/properties';

interface Hero3DProps {
  onExploreProperties: () => void;
  onExperience3D: () => void;
  onSelectFeaturedProperty: (property: Property) => void;
}

export default function Hero3D({
  onExploreProperties,
  onExperience3D,
  onSelectFeaturedProperty,
}: Hero3DProps) {
  const [heroResetSeq, setHeroResetSeq] = useState(0);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [lightingMood, setLightingMood] = useState<LightingMood>('twilight');
  const [autoRotate, setAutoRotate] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);

  const flagship = PROPERTIES[0]; // Villa Solstice

  return (
    <section
      id="discover"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[#1C1B19]/15 bg-[#F5F2EB]"
    >
      {/* Full-Viewport Cinematic Stage */}
      <div className="relative min-h-[700px] w-full lg:h-[calc(100vh-72px)] lg:min-h-[680px] lg:max-h-[920px]">
        {/* Interactive Three.js Villa Diorama Canvas */}
        <div className="relative h-[410px] w-full sm:h-[490px] lg:absolute lg:inset-0 lg:h-full">
          <VillaScene
            architecturePreset="solstice"
            lightingMood={lightingMood}
            cameraPreset="heroEditorial"
            explodeAmount={explodeAmount}
            autoRotate={autoRotate}
            onAutoRotateChange={setAutoRotate}
            showHotspots={showHotspots}
            resetSeq={heroResetSeq}
            fallbackImage={flagship.image}
            fallbackAlt={flagship.imageAlt}
            ariaLabel="Interactive 3D architectural model of Villa Solstice contemporary luxury residence"
          />

          {/* Focused Left Editorial Legibility Scrim on Desktop (Zero backdrop-filter over WebGL) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[46%] lg:bg-gradient-to-r lg:from-[#F5F2EB] lg:via-[#F5F2EB]/92 lg:to-transparent"
          />
        </div>

        {/* Asymmetric Editorial Foreground Composition */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 py-9 sm:px-10 lg:px-14 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto max-w-[515px] lg:my-auto"
          >
            {/* Small Location Indicator */}
            <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#947449]" aria-hidden="true" />
              <span>Montecito, California</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[10px] tracking-[0.08em] text-[#5A5750]">
                34°26′N 119°38′W
              </span>
            </div>

            {/* Oversized Editorial Headline */}
            <h1
              id="hero-heading"
              className="mt-5 font-editorial text-[clamp(2.75rem,5vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#1C1B19] text-balance"
            >
              Find a place{' '}
              <em className="font-editorial italic text-[#755934]">beyond ordinary.</em>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-[1.75] text-[#5A5750] sm:text-base">
              Exceptional architecture. Thoughtful living. Extraordinary spaces.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreProperties}
                className="inline-flex min-h-[48px] items-center gap-3 bg-[#1C1B19] px-7 py-3 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors duration-200 hover:bg-[#947449] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
              >
                Explore Properties
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExperience3D}
                className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#1C1B19]/40 bg-[#F5F2EB]/95 px-6 py-3 text-[11px] font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors duration-200 hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                Experience in 3D
              </button>
            </div>

            {/* Quiet Property Specifications Ledger */}
            <div className="mt-9 border-t border-[#1C1B19]/15 pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                    Featured Residence
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectFeaturedProperty(flagship)}
                    className="mt-0.5 font-editorial text-xl text-[#1C1B19] underline decoration-[#947449]/60 underline-offset-4 transition-colors hover:text-[#947449] cursor-pointer"
                  >
                    {flagship.name}
                  </button>
                </div>

                <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular-nums">
                  <div>
                    <dt className="text-[10px] tracking-[0.1em] text-[#5A5750] uppercase">
                      Offering
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19]">
                      {formatUsd(flagship.priceUsd)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] tracking-[0.1em] text-[#5A5750] uppercase">
                      Interior
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19]">
                      {formatArea(flagship.areaSqFt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] tracking-[0.1em] text-[#5A5750] uppercase">
                      Suite
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19]">
                      {flagship.bedrooms} Bed / {flagship.bathrooms} Bath
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </motion.div>

          {/* Bottom Interactive 3D Showcase Controls Bar (Solid Ivory Surface, Zero Backdrop Blur) */}
          <div className="pointer-events-none mt-6 flex flex-wrap items-center justify-between gap-2.5 lg:mt-0 lg:justify-end">
            <div className="hidden border border-[#1C1B19]/15 bg-[#F5F2EB]/95 px-3 py-2 text-[11px] font-medium tracking-[0.06em] text-[#5A5750] sm:block">
              Drag to orbit <span aria-hidden="true">·</span> Scroll to zoom
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setExplodeAmount((v) => (v > 0.5 ? 0 : 1))}
                aria-pressed={explodeAmount > 0.5}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#947449] ${
                  explodeAmount > 0.5
                    ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#EBE6DC]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {explodeAmount > 0.5 ? 'Assemble Floors' : 'Explode View'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightingMood((m) => (m === 'twilight' ? 'golden' : 'twilight'))
                }
                aria-pressed={lightingMood === 'twilight'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#947449] ${
                  lightingMood === 'twilight'
                    ? 'border-[#947449] bg-[#947449] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#EBE6DC]'
                }`}
              >
                {lightingMood === 'twilight' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Golden Hour
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    Twilight
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowHotspots((v) => !v)}
                aria-pressed={showHotspots}
                aria-label="Toggle 3D architectural annotations"
                className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#947449] ${
                  showHotspots
                    ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#EBE6DC]'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                Hotspots
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-pressed={autoRotate}
                aria-label={autoRotate ? 'Pause auto-orbit' : 'Resume auto-orbit'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#947449] ${
                  autoRotate
                    ? 'border-[#947449] bg-[#947449] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:border-[#1C1B19] hover:bg-[#EBE6DC]'
                }`}
              >
                {autoRotate ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Orbit
              </button>

              <button
                type="button"
                onClick={() => {
                  setHeroResetSeq((n) => n + 1);
                }}
                aria-label="Reset hero 3D camera angle"
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#1C1B19]/25 bg-[#F5F2EB]/95 px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] text-[#1C1B19] uppercase transition-colors hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#947449]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
