import { useEffect, useState } from 'react';
import { Box, Check, MapPin, MessageSquare, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatArea, formatUsd, type Property } from '../data/properties';

interface PropertyDetailsProps {
  property: Property | null;
  onClose: () => void;
  onEnquire: (property: Property) => void;
  onViewIn3D: (property: Property) => void;
}

type GalleryTab = 'exterior' | 'plan' | 'detail';

export default function PropertyDetails({
  property,
  onClose,
  onEnquire,
  onViewIn3D,
}: PropertyDetailsProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('exterior');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setActiveTab('exterior');
    setImageError(false);
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [property, onClose]);

  return (
    <AnimatePresence>
      {property && (
        <motion.div
          key="property-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-property-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[#1C1B19]/20 bg-[#F5F2EB] text-[#1C1B19] shadow-2xl"
          >
            {/* Top Bar Inside Modal */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#1C1B19]/15 bg-[#F5F2EB]/95 px-5 py-4 sm:px-8">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                  {property.type} <span aria-hidden="true">·</span> Demonstration Dossier
                </p>
                <h2
                  id="modal-property-title"
                  className="font-editorial text-2xl font-normal text-[#1C1B19] sm:text-3xl"
                >
                  {property.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close property details"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#1C1B19]/20 bg-[#F5F2EB] text-[#1C1B19] transition-colors hover:border-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-8">
              {/* Interactive Multi-View Gallery */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Property gallery views">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'exterior'}
                      onClick={() => setActiveTab('exterior')}
                      className={`min-h-[38px] px-4 py-1.5 text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                        activeTab === 'exterior'
                          ? 'bg-[#252522] text-[#F7F5F0]'
                          : 'bg-[#EDE9E0] text-[#252522] hover:bg-[#E2DDD2]'
                      }`}
                    >
                      Exterior Photograph
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'detail'}
                      onClick={() => setActiveTab('detail')}
                      className={`min-h-[38px] px-4 py-1.5 text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                        activeTab === 'detail'
                          ? 'bg-[#252522] text-[#F7F5F0]'
                          : 'bg-[#EDE9E0] text-[#252522] hover:bg-[#E2DDD2]'
                      }`}
                    >
                      Architectural Detail
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'plan'}
                      onClick={() => setActiveTab('plan')}
                      className={`min-h-[38px] px-4 py-1.5 text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer ${
                        activeTab === 'plan'
                          ? 'bg-[#252522] text-[#F7F5F0]'
                          : 'bg-[#EDE9E0] text-[#252522] hover:bg-[#E2DDD2]'
                      }`}
                    >
                      Spatial Plan
                    </button>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs text-[#5F5D57]">
                    <MapPin className="h-3.5 w-3.5 text-[#9E7E54]" aria-hidden="true" />
                    {property.location}
                  </span>
                </div>

                <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#D8D2C5] bg-[#EDE9E0]">
                  {activeTab === 'exterior' && (
                    !imageError ? (
                      <img
                        src={property.image}
                        alt={property.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#EDE9E0] p-8 text-center">
                        <span className="font-editorial text-2xl text-[#252522]">
                          {property.name}
                        </span>
                      </div>
                    )
                  )}

                  {activeTab === 'detail' && (
                    <div className="grid h-full w-full grid-cols-1 md:grid-cols-12">
                      <div className="relative h-full overflow-hidden md:col-span-7">
                        {!imageError ? (
                          <img
                            src={property.image}
                            alt={`${property.name} architectural material detail`}
                            referrerPolicy="no-referrer"
                            onError={() => setImageError(true)}
                            className="h-full w-full scale-125 object-cover object-center"
                          />
                        ) : (
                          <div className="h-full w-full bg-[#E2DDD2]" />
                        )}
                      </div>
                      <div className="flex flex-col justify-between border-t border-[#D8D2C5] bg-[#F7F5F0] p-5 md:col-span-5 md:border-t-0 md:border-l">
                        <div>
                          <p className="text-[11px] font-medium tracking-[0.1em] text-[#7D613D] uppercase">
                            Materiality &amp; Craft
                          </p>
                          <h3 className="mt-2 font-editorial text-xl text-[#252522]">
                            {property.specs.architect}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-[#5F5D57]">
                            Primary envelope composed of {property.specs.materials.toLowerCase()},
                            calibrated for {property.specs.exposure.toLowerCase()}.
                          </p>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E2DDD2] pt-4">
                          <div>
                            <div className="h-7 w-full border border-[#D8D2C5] bg-[#E6DFD2]" />
                            <p className="mt-1.5 text-[11px] text-[#5F5D57]">Travertine</p>
                          </div>
                          <div>
                            <div className="h-7 w-full border border-[#D8D2C5] bg-[#8D6141]" />
                            <p className="mt-1.5 text-[11px] text-[#5F5D57]">Timber</p>
                          </div>
                          <div>
                            <div className="h-7 w-full border border-[#D8D2C5] bg-[#6B563B]" />
                            <p className="mt-1.5 text-[11px] text-[#5F5D57]">Bronze</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'plan' && (
                    <div className="flex h-full w-full flex-col justify-between bg-[#F7F5F0] p-5 sm:p-8">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8D2C5] pb-3">
                        <span className="text-xs font-medium tracking-[0.1em] text-[#7D613D] uppercase">
                          Schematic Architectural Footprint
                        </span>
                        <span className="font-mono text-xs text-[#5F5D57] tabular-nums">
                          Total Living Area: {formatArea(property.areaSqFt)}
                        </span>
                      </div>

                      <div className="my-auto grid grid-cols-1 items-center gap-6 py-4 md:grid-cols-12">
                        <svg
                          viewBox="0 0 480 210"
                          className="h-auto w-full md:col-span-7"
                          role="img"
                          aria-label={`Schematic floor layout diagram for ${property.name}`}
                        >
                          <rect
                            x="10"
                            y="15"
                            width="460"
                            height="180"
                            fill="#EDE9E0"
                            stroke="#9E7E54"
                            strokeWidth="1.2"
                          />
                          <rect
                            x="32"
                            y="34"
                            width="250"
                            height="100"
                            fill="#F7F5F0"
                            stroke="#252522"
                            strokeWidth="1.5"
                          />
                          <text
                            x="48"
                            y="60"
                            fill="#252522"
                            fontSize="11"
                            fontFamily="Inter, sans-serif"
                          >
                            MAIN PAVILION &amp; GALLERY
                          </text>
                          <text
                            x="48"
                            y="78"
                            fill="#5F5D57"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {property.specs.ceilingHeight}
                          </text>
                          <rect
                            x="295"
                            y="34"
                            width="150"
                            height="64"
                            fill="#F7F5F0"
                            stroke="#252522"
                            strokeWidth="1.5"
                          />
                          <text
                            x="308"
                            y="62"
                            fill="#252522"
                            fontSize="10"
                            fontFamily="Inter, sans-serif"
                          >
                            PRIMARY SUITE
                          </text>
                          <rect
                            x="295"
                            y="110"
                            width="150"
                            height="64"
                            fill="#DCE5E7"
                            stroke="#7D613D"
                            strokeWidth="1.2"
                          />
                          <text
                            x="308"
                            y="146"
                            fill="#252522"
                            fontSize="10"
                            fontFamily="Inter, sans-serif"
                          >
                            REFLECTING POOL / TERRACE
                          </text>
                          <rect
                            x="32"
                            y="144"
                            width="250"
                            height="30"
                            fill="#E2DDD2"
                            stroke="#9E7E54"
                            strokeWidth="1"
                            strokeDasharray="4 3"
                          />
                          <text
                            x="48"
                            y="163"
                            fill="#5F5D57"
                            fontSize="9"
                            fontFamily="Inter, sans-serif"
                          >
                            LOGGIA &amp; ARRIVAL COURT
                          </text>
                        </svg>

                        <div className="space-y-4 md:col-span-5">
                          {property.floorZones.map((zone) => (
                            <div
                              key={zone.level}
                              className="border border-[#D8D2C5] bg-[#EDE9E0]/45 p-3.5"
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-xs font-semibold text-[#252522]">
                                  {zone.level}
                                </span>
                                <span className="font-mono text-[11px] text-[#7D613D] tabular-nums">
                                  {formatArea(zone.areaSqFt)}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs text-[#5F5D57]">
                                {zone.zones.join(' · ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Price, Description & Architectural Specifications */}
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Narrative & Highlights */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#D8D2C5] pb-4">
                    <div>
                      <p className="text-xs font-medium tracking-[0.1em] text-[#5F5D57] uppercase">
                        Offering Price
                      </p>
                      <p className="mt-1 font-editorial text-3xl text-[#252522] tabular-nums">
                        {formatUsd(property.priceUsd)}
                      </p>
                    </div>
                    <div className="text-right text-xs text-[#5F5D57] tabular-nums">
                      <span>{formatArea(property.areaSqFt)}</span>
                      <span className="mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span>{property.bedrooms} Bedrooms</span>
                      <span className="mx-2" aria-hidden="true">
                        ·
                      </span>
                      <span>{property.bathrooms} Bathrooms</span>
                    </div>
                  </div>

                  <p className="mt-5 text-base leading-[1.7] text-[#252522]">
                    {property.description}
                  </p>

                  <h3 className="mt-7 text-xs font-medium tracking-[0.12em] text-[#7D613D] uppercase">
                    Architectural Highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {property.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#5F5D57]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9E7E54]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Specification Ledger & Actions */}
                <div className="flex flex-col justify-between border border-[#D8D2C5] bg-[#EDE9E0]/55 p-5 sm:p-6 lg:col-span-5">
                  <div>
                    <h3 className="text-xs font-medium tracking-[0.12em] text-[#7D613D] uppercase">
                      Technical Specifications
                    </h3>

                    <dl className="mt-4 divide-y divide-[#D8D2C5] text-sm">
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Living Area</dt>
                        <dd className="font-medium text-[#252522] tabular-nums">
                          {formatArea(property.specs.livingAreaSqFt)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">{property.specs.lotOrTerraceLabel}</dt>
                        <dd className="font-medium text-[#252522] tabular-nums">
                          {property.specs.lotOrTerraceValue}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Configuration</dt>
                        <dd className="font-medium text-[#252522] tabular-nums">
                          {property.specs.bedrooms} Bed / {property.specs.bathrooms} Bath
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Year Completed</dt>
                        <dd className="font-medium text-[#252522] tabular-nums">
                          {property.specs.yearBuilt}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Architect</dt>
                        <dd className="text-right font-medium text-[#252522]">
                          {property.specs.architect}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Ceiling Volume</dt>
                        <dd className="text-right font-medium text-[#252522]">
                          {property.specs.ceilingHeight}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#5F5D57]">Orientation</dt>
                        <dd className="text-right font-medium text-[#252522]">
                          {property.specs.exposure}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => onEnquire(property)}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#252522] px-5 py-3 text-xs font-medium tracking-[0.08em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E7E54] cursor-pointer"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Enquire About Residence
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewIn3D(property)}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#252522] bg-transparent px-5 py-3 text-xs font-medium tracking-[0.08em] text-[#252522] uppercase transition-colors hover:bg-[#252522] hover:text-[#F7F5F0] cursor-pointer"
                    >
                      <Box className="h-4 w-4" aria-hidden="true" />
                      Inspect Architectural Model in 3D
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
