import { useEffect, useState } from 'react';
import { ArrowUpRight, BedDouble, Bath, Calendar, Compass, Layers, Maximize2, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { TOWER_FLOORS, type TowerApartment } from '../data/towerData';
import { formatArea, formatUsd } from '../data/properties';

interface FloorExplorerProps {
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onOpenApartmentPlan: (apartment: TowerApartment) => void;
  onBookApartment: (apartment: TowerApartment) => void;
}

export default function FloorExplorer({
  selectedLevel,
  onSelectLevel,
  onOpenApartmentPlan,
  onBookApartment,
}: FloorExplorerProps) {
  const floor =
    TOWER_FLOORS.find((f) => f.level === selectedLevel) ||
    TOWER_FLOORS.find((f) => f.level === 10) ||
    TOWER_FLOORS[0];

  const [hoveredAptId, setHoveredAptId] = useState<string | null>(null);
  const [selectedAptId, setSelectedAptId] = useState<string>(floor.apartments[0].id);

  useEffect(() => {
    setSelectedAptId(floor.apartments[0].id);
    setHoveredAptId(null);
  }, [floor]);

  const activeApt =
    floor.apartments.find((a) => a.id === hoveredAptId) ||
    floor.apartments.find((a) => a.id === selectedAptId) ||
    floor.apartments[0];

  return (
    <section
      id="floor-explorer"
      aria-labelledby="floor-explorer-heading"
      className="border-b border-[#1C1B19]/15 bg-[#F5F2EB] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Section Heading + Quick Level Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-col justify-between gap-6 border-b border-[#1C1B19]/15 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
              Interactive Floor Plate · Levels 3–14
            </p>
            <h2
              id="floor-explorer-heading"
              className="mt-3 font-editorial text-3xl font-normal tracking-[-0.015em] text-[#1C1B19] sm:text-5xl"
            >
              {floor.label}{' '}
              <em className="font-editorial italic text-[#755934]">
                · {floor.collection}
              </em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Switch building floor">
            {TOWER_FLOORS.map((f) => {
              const active = f.level === floor.level;
              return (
                <button
                  key={f.level}
                  type="button"
                  onClick={() => onSelectLevel(f.level)}
                  aria-pressed={active}
                  className={`min-h-[36px] min-w-[42px] border px-2.5 font-mono text-xs transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                      : 'border-[#1C1B19]/20 bg-[#EBE6DC]/70 text-[#1C1B19] hover:border-[#947449]'
                  }`}
                >
                  L{f.level}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Top-Down Architectural Floor Plate + Live Hovered/Selected Apartment Card */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Interactive Floor-Plate Diagram (7 columns) */}
          <div className="border border-[#1C1B19]/15 bg-[#EBE6DC]/55 p-5 sm:p-8 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A5750]">
              <span className="inline-flex items-center gap-2 font-medium tracking-[0.08em] text-[#1C1B19] uppercase">
                <Layers className="h-4 w-4 text-[#947449]" aria-hidden="true" />
                Hover or tap any residence plate
              </span>
              <span className="font-mono text-[11px]">
                Elevation {floor.elevationFt} ft · {floor.ceilingFt}
              </span>
            </div>

            <svg
              viewBox="0 0 640 360"
              className="h-auto w-full border border-[#1C1B19]/15 bg-[#F5F2EB]"
              role="img"
              aria-label={`Interactive apartment floor plate for ${floor.label}`}
            >
              {/* Subtle Architectural Grid */}
              <defs>
                <pattern id="plate-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="#1C1B19"
                    strokeOpacity="0.06"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect width="640" height="360" fill="url(#plate-grid)" />

              {/* Tower Wing Titles */}
              <text
                x="165"
                y="16"
                textAnchor="middle"
                fill="#755934"
                fontSize="9"
                letterSpacing="2"
                fontFamily="Inter, sans-serif"
              >
                NORTH TOWER WING
              </text>
              {floor.level < 13 && (
                <text
                  x="475"
                  y="16"
                  textAnchor="middle"
                  fill="#755934"
                  fontSize="9"
                  letterSpacing="2"
                  fontFamily="Inter, sans-serif"
                >
                  SOUTH TOWER WING
                </text>
              )}

              {/* Skybridge Connector on Level 6 */}
              {floor.level === 6 && (
                <g>
                  <rect
                    x="302"
                    y="120"
                    width="36"
                    height="120"
                    fill="#D8CEBE"
                    stroke="#947449"
                    strokeWidth="1.2"
                  />
                  <text
                    x="320"
                    y="184"
                    textAnchor="middle"
                    fill="#1C1B19"
                    fontSize="8"
                    transform="rotate(-90 320 184)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    SKYBRIDGE
                  </text>
                </g>
              )}

              {/* Apartment Interactive Polygons */}
              {floor.apartments.map((apt) => {
                const isActive = apt.id === activeApt.id;
                const fillColor = isActive
                  ? '#1C1B19'
                  : apt.available
                    ? '#EBE6DC'
                    : '#DEDAD0';
                const textColor = isActive ? '#F5F2EB' : '#1C1B19';
                const subTextColor = isActive ? '#D8C5A6' : '#5A5750';
                const strokeColor = isActive ? '#947449' : '#1C1B19';

                return (
                  <g
                    key={apt.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${apt.unitCode}, ${apt.type}, ${
                      apt.available ? 'Available' : 'Reserved'
                    }`}
                    onClick={() => setSelectedAptId(apt.id)}
                    onMouseEnter={() => setHoveredAptId(apt.id)}
                    onMouseLeave={() => setHoveredAptId(null)}
                    onFocus={() => setSelectedAptId(apt.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAptId(apt.id);
                      }
                    }}
                    style={{ cursor: 'pointer', outline: 'none' }}
                  >
                    <rect
                      x={apt.plateRect.x}
                      y={apt.plateRect.y}
                      width={apt.plateRect.w}
                      height={apt.plateRect.h}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={isActive ? 2.2 : 1}
                    />
                    {/* Interior glazing & terrace schematic border */}
                    <rect
                      x={apt.plateRect.x + 8}
                      y={apt.plateRect.y + 8}
                      width={apt.plateRect.w - 16}
                      height={apt.plateRect.h - 16}
                      fill="none"
                      stroke={isActive ? '#947449' : '#1C1B19'}
                      strokeOpacity={isActive ? 0.65 : 0.16}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={apt.plateRect.x + 20}
                      y={apt.plateRect.y + 36}
                      fill={textColor}
                      fontSize="16"
                      fontFamily="Playfair Display, Georgia, serif"
                    >
                      {apt.unitCode}
                    </text>
                    <text
                      x={apt.plateRect.x + 20}
                      y={apt.plateRect.y + 58}
                      fill={subTextColor}
                      fontSize="11"
                      fontFamily="Inter, sans-serif"
                    >
                      {apt.type}
                    </text>
                    <text
                      x={apt.plateRect.x + 20}
                      y={apt.plateRect.y + 80}
                      fill={subTextColor}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {formatArea(apt.areaSqFt)} · {apt.bedrooms}BD / {apt.bathrooms}BA
                    </text>

                    {/* Availability Status Indicator */}
                    <rect
                      x={apt.plateRect.x + 20}
                      y={apt.plateRect.y + apt.plateRect.h - 42}
                      width="84"
                      height="22"
                      fill={
                        apt.available
                          ? isActive
                            ? '#947449'
                            : '#1C1B19'
                          : '#8A867D'
                      }
                    />
                    <text
                      x={apt.plateRect.x + 62}
                      y={apt.plateRect.y + apt.plateRect.h - 27}
                      textAnchor="middle"
                      fill="#F5F2EB"
                      fontSize="9"
                      letterSpacing="1"
                      fontFamily="Inter, sans-serif"
                    >
                      {apt.available ? 'AVAILABLE' : 'RESERVED'}
                    </text>
                  </g>
                );
              })}

              {/* Central Lift & Stair Cores */}
              <rect
                x="252"
                y="148"
                width="36"
                height="64"
                fill="#D5CEC0"
                stroke="#1C1B19"
                strokeWidth="0.9"
              />
              <text
                x="270"
                y="184"
                textAnchor="middle"
                fill="#1C1B19"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                CORE
              </text>
              {floor.level < 13 && (
                <>
                  <rect
                    x="352"
                    y="148"
                    width="36"
                    height="64"
                    fill="#D5CEC0"
                    stroke="#1C1B19"
                    strokeWidth="0.9"
                  />
                  <text
                    x="370"
                    y="184"
                    textAnchor="middle"
                    fill="#1C1B19"
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    CORE
                  </text>
                </>
              )}
            </svg>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A5750]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 border border-[#1C1B19] bg-[#EBE6DC]" />
                  Available Unit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 border border-[#1C1B19] bg-[#DEDAD0]" />
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 border border-[#947449] bg-[#1C1B19]" />
                  Selected
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenApartmentPlan(activeApt)}
                className="font-medium text-[#1C1B19] underline decoration-[#947449] underline-offset-4 hover:text-[#947449] cursor-pointer"
              >
                Inspect {activeApt.unitCode} Blueprint
              </button>
            </div>
          </div>

          {/* Live Hovered / Selected Apartment Card (5 columns) */}
          <div className="flex flex-col justify-between border border-[#1C1B19]/20 bg-[#EBE6DC]/40 p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#1C1B19]/15 pb-4">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                    {activeApt.tower} <span aria-hidden="true">·</span> {floor.label}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl text-[#1C1B19] sm:text-3xl">
                    {activeApt.unitCode} — {activeApt.type}
                  </h3>
                </div>
                <span
                  className={`shrink-0 px-3 py-1 text-[10px] font-medium tracking-[0.12em] uppercase ${
                    activeApt.available
                      ? 'bg-[#1C1B19] text-[#F5F2EB]'
                      : 'bg-[#8A867D] text-[#F5F2EB]'
                  }`}
                >
                  {activeApt.available ? 'Available' : 'Reserved'}
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase">
                    Pre-Construction Offering
                  </p>
                  <p className="mt-1 font-editorial text-3xl text-[#1C1B19] tabular-nums">
                    {formatUsd(activeApt.priceUsd)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase">
                    Total Residence
                  </p>
                  <p className="mt-1 font-mono text-sm font-medium text-[#1C1B19] tabular-nums">
                    {formatArea(activeApt.areaSqFt + activeApt.balconySqFt)}
                  </p>
                </div>
              </div>

              {/* Key Apartment Attributes */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#1C1B19]/15 py-5 text-sm">
                <div className="flex items-start gap-2.5">
                  <Maximize2 className="mt-0.5 h-4 w-4 text-[#947449]" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                      Interior Area
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19] tabular-nums">
                      {formatArea(activeApt.areaSqFt)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sun className="mt-0.5 h-4 w-4 text-[#947449]" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                      Balconies
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19] tabular-nums">
                      {activeApt.balconies} ({formatArea(activeApt.balconySqFt)})
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <BedDouble className="mt-0.5 h-4 w-4 text-[#947449]" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                      Bedrooms
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19] tabular-nums">
                      {activeApt.bedrooms} Suites
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Bath className="mt-0.5 h-4 w-4 text-[#947449]" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                      Bathrooms
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#1C1B19] tabular-nums">
                      {activeApt.bathrooms} Baths
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#5A5750]">
                <Compass className="h-4 w-4 text-[#947449]" aria-hidden="true" />
                <span>Exposure: {activeApt.exposure}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onOpenApartmentPlan(activeApt)}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 bg-[#1C1B19] px-5 py-3 text-[11px] font-medium tracking-[0.12em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] cursor-pointer whitespace-nowrap"
              >
                Open Detailed Floor Plan
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onBookApartment(activeApt)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#1C1B19] px-5 py-3 text-[11px] font-medium tracking-[0.12em] text-[#1C1B19] uppercase transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer whitespace-nowrap"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Book Viewing
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
