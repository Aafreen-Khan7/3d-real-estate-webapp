import { useEffect } from 'react';
import { Calendar, Compass, Eye, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { TowerApartment } from '../data/towerData';
import { formatArea, formatUsd } from '../data/properties';

interface ApartmentPlanModalProps {
  apartment: TowerApartment | null;
  onClose: () => void;
  onBookViewing: (apartment: TowerApartment) => void;
  onTakeRoomTour: () => void;
}

const ROOM_COLORS: Record<string, { fill: string; stroke: string }> = {
  living: { fill: '#F5F2EB', stroke: '#1C1B19' },
  kitchen: { fill: '#EBE6DC', stroke: '#1C1B19' },
  bedroom: { fill: '#F0ECE3', stroke: '#1C1B19' },
  bath: { fill: '#E2DDD2', stroke: '#5A5750' },
  foyer: { fill: '#E8E3D8', stroke: '#5A5750' },
  balcony: { fill: '#DCE4E5', stroke: '#947449' },
};

export default function ApartmentPlanModal({
  apartment,
  onClose,
  onBookViewing,
  onTakeRoomTour,
}: ApartmentPlanModalProps) {
  useEffect(() => {
    if (!apartment) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [apartment, onClose]);

  return (
    <AnimatePresence>
      {apartment && (
        <motion.div
          key="apt-plan-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/75 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apt-plan-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[#1C1B19]/20 bg-[#F5F2EB] text-[#1C1B19] shadow-2xl"
          >
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#1C1B19]/15 bg-[#F5F2EB]/95 px-5 py-4 sm:px-8">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                  Level {apartment.level} <span aria-hidden="true">·</span> {apartment.tower}{' '}
                  <span aria-hidden="true">·</span> Architectural Blueprint
                </p>
                <h2
                  id="apt-plan-title"
                  className="font-editorial text-2xl font-normal text-[#1C1B19] sm:text-3xl"
                >
                  {apartment.unitCode} — {apartment.type}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close floor plan modal"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#1C1B19]/20 bg-[#F5F2EB] text-[#1C1B19] transition-colors hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12">
              {/* Detailed Architectural Blueprint SVG */}
              <div className="border border-[#1C1B19]/15 bg-[#EBE6DC]/45 p-4 sm:p-6 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between text-[11px] font-medium tracking-[0.1em] text-[#5A5750] uppercase">
                  <span>Dimensioned Room Plan</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[#755934]">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    {apartment.exposure}
                  </span>
                </div>

                <svg
                  viewBox="0 0 480 320"
                  className="h-auto w-full border border-[#1C1B19]/20 bg-[#F5F2EB]"
                  role="img"
                  aria-label={`Detailed architectural floor plan for ${apartment.unitCode}`}
                >
                  {/* Structural outer perimeter */}
                  <rect
                    x="14"
                    y="14"
                    width="452"
                    height="292"
                    fill="#F5F2EB"
                    stroke="#1C1B19"
                    strokeWidth="2.4"
                  />

                  {apartment.rooms.map((room) => {
                    const palette = ROOM_COLORS[room.kind] || ROOM_COLORS.living;
                    return (
                      <g key={room.name}>
                        <rect
                          x={room.x}
                          y={room.y}
                          width={room.w}
                          height={room.h}
                          fill={palette.fill}
                          stroke={palette.stroke}
                          strokeWidth={room.kind === 'balcony' ? 1.2 : 1.4}
                          strokeDasharray={room.kind === 'balcony' ? '5 3' : undefined}
                        />
                        <text
                          x={room.x + room.w / 2}
                          y={room.y + room.h / 2 - 4}
                          textAnchor="middle"
                          fill="#1C1B19"
                          fontSize={room.w < 115 ? '8.5' : '10'}
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          {room.name}
                        </text>
                        <text
                          x={room.x + room.w / 2}
                          y={room.y + room.h / 2 + 10}
                          textAnchor="middle"
                          fill="#755934"
                          fontSize="8.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {room.dimensions}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#5A5750]">
                  <span>Scale 1:100 · Dashed line denotes exterior loggia/terrace glazing</span>
                  <span>Pre-construction dimensions approximate</span>
                </div>
              </div>

              {/* Key Numbers & Actions */}
              <div className="flex flex-col justify-between border border-[#1C1B19]/15 bg-[#EBE6DC]/40 p-5 sm:p-6 lg:col-span-5">
                <div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-[#1C1B19]/15 pb-4">
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.12em] text-[#5A5750] uppercase">
                        Offering Price
                      </p>
                      <p className="mt-1 font-editorial text-3xl text-[#1C1B19] tabular-nums">
                        {formatUsd(apartment.priceUsd)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase ${
                        apartment.available
                          ? 'bg-[#1C1B19] text-[#F5F2EB]'
                          : 'bg-[#8A867D] text-[#F5F2EB]'
                      }`}
                    >
                      {apartment.available ? 'Available' : 'Reserved'}
                    </span>
                  </div>

                  <dl className="mt-4 divide-y divide-[#1C1B19]/12 text-sm">
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Residence Type</dt>
                      <dd className="font-medium text-[#1C1B19]">{apartment.type}</dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Floor &amp; Wing</dt>
                      <dd className="font-medium text-[#1C1B19]">
                        Level {apartment.level} · {apartment.tower}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Interior Area</dt>
                      <dd className="font-medium text-[#1C1B19] tabular-nums">
                        {formatArea(apartment.areaSqFt)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Private Balconies</dt>
                      <dd className="font-medium text-[#1C1B19] tabular-nums">
                        {apartment.balconies} ({formatArea(apartment.balconySqFt)})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Total Living Space</dt>
                      <dd className="font-medium text-[#1C1B19] tabular-nums">
                        {formatArea(apartment.areaSqFt + apartment.balconySqFt)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5750]">Layout</dt>
                      <dd className="font-medium text-[#1C1B19] tabular-nums">
                        {apartment.bedrooms} Bed / {apartment.bathrooms} Bath
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => onBookViewing(apartment)}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#1C1B19] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Book a Viewing
                  </button>
                  <button
                    type="button"
                    onClick={onTakeRoomTour}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#1C1B19] bg-transparent px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Take 360° Room Tour
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
