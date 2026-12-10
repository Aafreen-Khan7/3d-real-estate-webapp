import { useState } from 'react';
import {
  ArrowDownRight,
  Calendar,
  Layers,
  MapPin,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunset,
} from 'lucide-react';
import { motion } from 'motion/react';
import TowerHeroScene from './TowerHeroScene';
import type { LightingMood } from './VillaScene';
import { TOWER_FLOORS, type TowerFloor } from '../data/towerData';
import { PROPERTIES } from '../data/properties';

interface Hero3DProps {
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onViewFloorPlan: (level: number) => void;
  onBookViewing: () => void;
}

const DESCENDING_FLOORS: TowerFloor[] = [...TOWER_FLOORS].reverse();

const LIGHTING_OPTIONS: Array<{
  id: LightingMood;
  label: string;
  Icon: typeof Sun;
}> = [
  { id: 'daylight', label: 'Day', Icon: Sun },
  { id: 'golden', label: 'Sunset', Icon: Sunset },
  { id: 'twilight', label: 'Night', Icon: Moon },
];

export default function Hero3D({
  selectedLevel,
  onSelectLevel,
  onViewFloorPlan,
  onBookViewing,
}: Hero3DProps) {
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);
  const [lightingMood, setLightingMood] = useState<LightingMood>('twilight');
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSeq, setResetSeq] = useState(0);
  const [focusFloorSeq, setFocusFloorSeq] = useState(0);

  const activeFloor =
    TOWER_FLOORS.find((f) => f.level === selectedLevel) ||
    TOWER_FLOORS.find((f) => f.level === 10) ||
    TOWER_FLOORS[0];

  const hoveredFloor =
    hoveredLevel !== null
      ? TOWER_FLOORS.find((f) => f.level === hoveredLevel) || null
      : null;

  const displayFloor = hoveredFloor || activeFloor;
  const availableCount = displayFloor.apartments.filter((a) => a.available).length;

  const handleFloorPick = (level: number) => {
    onSelectLevel(level);
    setFocusFloorSeq((n) => n + 1);
  };

  return (
    <section
      id="discover"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[#1C1B19]/15 bg-[#F5F2EB]"
    >
      <div className="relative min-h-[720px] w-full lg:h-[calc(100vh-72px)] lg:min-h-[690px] lg:max-h-[940px]">
        {/* Interactive Dual-Tower 3D Canvas */}
        <div className="relative h-[430px] w-full sm:h-[500px] lg:absolute lg:inset-0 lg:h-full">
          <TowerHeroScene
            selectedLevel={selectedLevel}
            hoveredLevel={hoveredLevel}
            onSelectLevel={handleFloorPick}
            onHoverLevel={setHoveredLevel}
            lightingMood={lightingMood}
            autoRotate={autoRotate}
            onAutoRotateChange={setAutoRotate}
            resetSeq={resetSeq}
            focusFloorSeq={focusFloorSeq}
            fallbackImage={PROPERTIES[3].image}
            fallbackAlt="Architectural twilight visualization of Aurelia Residences twin towers"
          />

          {/* Focused Left Editorial Legibility Scrim on Desktop (Zero backdrop-filter over WebGL) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:w-[44%] lg:bg-gradient-to-r lg:from-[#F5F2EB] lg:via-[#F5F2EB]/92 lg:to-transparent"
          />
        </div>

        {/* Foreground Editorial Content + Side Floor Picker + Bottom Controls */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-10">
          <div className="flex flex-col justify-between gap-6 lg:my-auto lg:flex-row lg:items-center">
            {/* Left Editorial Title Block */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto max-w-[500px]"
            >
              <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
                <MapPin className="h-3.5 w-3.5 text-[#947449]" aria-hidden="true" />
                <span>Aurelia Residences · Twin Towers</span>
              </div>

              <h1
                id="hero-heading"
                className="mt-4 font-editorial text-[clamp(2.65rem,4.8vw,4.5rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#1C1B19] text-balance"
              >
                Elevated twin-tower living shaped by{' '}
                <em className="font-editorial italic text-[#755934]">light and horizon.</em>
              </h1>

              <p className="mt-4 max-w-md text-[15px] leading-[1.7] text-[#5A5750] sm:text-base">
                Pre-construction residences across 14 architectural levels. Hover or select any
                floor on the towers to inspect apartment availability, unit plans, and 360°
                interiors.
              </p>

              {/* Primary Hero Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onBookViewing}
                  className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#1C1B19] px-6 py-3 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Book a Viewing
                </button>

                <button
                  type="button"
                  onClick={() => onViewFloorPlan(activeFloor.level)}
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#1C1B19]/35 bg-[#F5F2EB]/95 px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
                >
                  View {activeFloor.label} Plan
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {/* Right Interactive Side Floor Picker Panel */}
            <aside
              aria-label="Tower floor selector"
              className="pointer-events-auto w-full border border-[#1C1B19]/20 bg-[#F5F2EB]/95 p-4 lg:w-[252px]"
            >
              <div className="flex items-center justify-between border-b border-[#1C1B19]/15 pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Select Floor
                </span>
                <span className="font-mono text-[10px] text-[#5A5750]">L3 – L14</span>
              </div>

              {/* Scrollable Desktop / Compact Grid Mobile Floor Picker */}
              <div className="mt-2.5 grid max-h-[210px] grid-cols-4 gap-1 overflow-y-auto pr-0.5 sm:grid-cols-6 lg:max-h-[270px] lg:grid-cols-2">
                {DESCENDING_FLOORS.map((floor) => {
                  const isSelected = floor.level === selectedLevel;
                  const isHovered = floor.level === hoveredLevel && !isSelected;
                  const avail = floor.apartments.filter((a) => a.available).length;
                  return (
                    <button
                      key={floor.level}
                      type="button"
                      onClick={() => handleFloorPick(floor.level)}
                      onMouseEnter={() => setHoveredLevel(floor.level)}
                      onMouseLeave={() => setHoveredLevel(null)}
                      aria-pressed={isSelected}
                      className={`flex items-center justify-between border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                          : isHovered
                            ? 'border-[#947449] bg-[#EBE6DC] text-[#1C1B19]'
                            : 'border-[#1C1B19]/15 bg-[#F5F2EB] text-[#1C1B19] hover:border-[#947449]'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-medium">
                        {floor.label}
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          isSelected ? 'text-[#D8C5A6]' : 'text-[#755934]'
                        }`}
                      >
                        {avail}u
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active / Hovered Floor Summary + View Floor Plan CTA */}
              <div className="mt-3 border-t border-[#1C1B19]/15 pt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-editorial text-xl text-[#1C1B19]">
                    {displayFloor.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#755934]">
                    {availableCount}/{displayFloor.apartments.length} Available
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#5A5750]">{displayFloor.collection}</p>
                <button
                  type="button"
                  onClick={() => onViewFloorPlan(activeFloor.level)}
                  className="mt-3 flex min-h-[38px] w-full items-center justify-center gap-1.5 bg-[#947449] px-3 py-2 text-[11px] font-medium tracking-[0.12em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#1C1B19] cursor-pointer"
                >
                  View Floor Plan
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>

          {/* Bottom 3D Scene Toolbar (Day/Sunset/Night + Orbit + Reset) */}
          <div className="pointer-events-none mt-5 flex flex-wrap items-center justify-between gap-2.5 lg:mt-0">
            <div className="hidden border border-[#1C1B19]/15 bg-[#F5F2EB]/95 px-3 py-2 text-[11px] font-medium tracking-[0.06em] text-[#5A5750] sm:block">
              Drag to orbit <span aria-hidden="true">·</span> Click any tower floor to light up
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Lighting mood"
                className="flex border border-[#1C1B19]/25 bg-[#F5F2EB]/95"
              >
                {LIGHTING_OPTIONS.map(({ id, label, Icon }) => {
                  const active = lightingMood === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLightingMood(id)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1C1B19] text-[#F5F2EB]'
                          : 'text-[#1C1B19] hover:bg-[#EBE6DC]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-pressed={autoRotate}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  autoRotate
                    ? 'border-[#947449] bg-[#947449] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:bg-[#EBE6DC]'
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
                onClick={() => setResetSeq((n) => n + 1)}
                aria-label="Reset 3D tower camera"
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#1C1B19]/25 bg-[#F5F2EB]/95 px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] text-[#1C1B19] uppercase transition-colors hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer whitespace-nowrap shrink-0"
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
