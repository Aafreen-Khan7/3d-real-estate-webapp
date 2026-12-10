import { useState } from 'react';
import { ArrowUpRight, Box, Building2 } from 'lucide-react';
import { motion } from 'motion/react';
import { formatArea, formatUsd, type Property } from '../data/properties';

export type PropertyCardVariant = 'feature' | 'landscape' | 'portrait';

interface PropertyCardProps {
  property: Property;
  indexNumber: number;
  variant?: PropertyCardVariant;
  onSelectProperty: (property: Property) => void;
  onViewIn3D?: (property: Property) => void;
}

export default function PropertyCard({
  property,
  indexNumber,
  variant = 'landscape',
  onSelectProperty,
  onViewIn3D,
}: PropertyCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const formattedIndex = String(indexNumber + 1).padStart(2, '0');

  if (variant === 'feature') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="group grid grid-cols-1 items-center gap-8 border-b border-[#1C1B19]/15 pb-12 lg:grid-cols-12 lg:gap-12 lg:pb-16"
      >
        {/* Dominant Wide Architectural Photograph */}
        <button
          type="button"
          onClick={() => onSelectProperty(property)}
          aria-label={`Inspect ${property.name} in ${property.location}`}
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#EBE6DC] text-left lg:col-span-7 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
        >
          {!imageFailed ? (
            <img
              src={property.image}
              alt={property.imageAlt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#EBE6DC] p-6 text-center text-[#5A5750]">
              <Building2 className="h-8 w-8 text-[#947449]" aria-hidden="true" />
              <span className="mt-2 font-editorial text-xl text-[#1C1B19]">
                {property.name}
              </span>
            </div>
          )}
        </button>

        {/* Spacious Editorial Monograph */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-[#1C1B19]/15 pb-3">
              <span className="text-[11px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                {property.location} <span aria-hidden="true">·</span> {property.type}
              </span>
              <span className="font-mono text-xs text-[#5A5750] tabular-nums">
                {formattedIndex}
              </span>
            </div>

            <h3 className="mt-5 font-editorial text-3xl leading-[1.12] font-normal text-[#1C1B19] sm:text-4xl">
              <button
                type="button"
                onClick={() => onSelectProperty(property)}
                className="text-left transition-colors hover:text-[#755934] cursor-pointer"
              >
                {property.name}
              </button>
            </h3>

            <p className="mt-4 text-[15px] leading-[1.75] text-[#5A5750]">
              {property.description}
            </p>
          </div>

          <div className="mt-8 border-t border-[#1C1B19]/15 pt-5">
            <div className="grid grid-cols-3 gap-4 text-xs tabular-nums">
              <div>
                <p className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                  Offering
                </p>
                <p className="mt-1 font-editorial text-lg text-[#1C1B19]">
                  {formatUsd(property.priceUsd)}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                  Interior
                </p>
                <p className="mt-1 font-medium text-[#1C1B19]">
                  {formatArea(property.areaSqFt)}
                </p>
              </div>
              <div>
                <p className="text-[10px] tracking-[0.12em] text-[#5A5750] uppercase">
                  Suites
                </p>
                <p className="mt-1 font-medium text-[#1C1B19]">
                  {property.bedrooms} Bed / {property.bathrooms} Bath
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onSelectProperty(property)}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#1C1B19] px-5 py-2.5 text-[11px] font-medium tracking-[0.12em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] cursor-pointer"
              >
                View Residence
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {onViewIn3D && (
                <button
                  type="button"
                  onClick={() => onViewIn3D(property)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-[#1C1B19] uppercase underline decoration-[#947449] underline-offset-4 transition-colors hover:text-[#947449] cursor-pointer"
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  Inspect in 3D
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  const aspectClass = variant === 'portrait' ? 'aspect-[4/5]' : 'aspect-[16/10]';

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col"
    >
      {/* Frameless Architectural Photography Plate */}
      <button
        type="button"
        onClick={() => onSelectProperty(property)}
        aria-label={`Inspect ${property.name} in ${property.location}`}
        className={`relative ${aspectClass} w-full overflow-hidden bg-[#EBE6DC] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]`}
      >
        {!imageFailed ? (
          <img
            src={property.image}
            alt={property.imageAlt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#EBE6DC] p-6 text-center text-[#5A5750]">
            <Building2 className="h-8 w-8 text-[#947449]" aria-hidden="true" />
            <span className="mt-2 font-editorial text-lg text-[#1C1B19]">
              {property.name}
            </span>
          </div>
        )}
      </button>

      {/* Open Editorial Caption & Hairline Ledger */}
      <div className="flex flex-1 flex-col justify-between pt-5">
        <div>
          <div className="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.12em] text-[#755934] uppercase">
            <span>
              {property.location} <span aria-hidden="true">·</span> {property.type}
            </span>
            <span className="font-mono text-[#5A5750] tabular-nums">{formattedIndex}</span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between gap-4">
            <h3 className="font-editorial text-2xl leading-snug font-normal text-[#1C1B19]">
              <button
                type="button"
                onClick={() => onSelectProperty(property)}
                className="text-left transition-colors hover:text-[#755934] cursor-pointer"
              >
                {property.name}
              </button>
            </h3>
            <span className="shrink-0 font-editorial text-lg text-[#1C1B19] tabular-nums">
              {formatUsd(property.priceUsd)}
            </span>
          </div>

          <p className="mt-2.5 line-clamp-2 text-sm leading-[1.65] text-[#5A5750]">
            {property.summary}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1B19]/15 pt-3.5 text-xs text-[#5A5750]">
          <span className="tabular-nums">
            {formatArea(property.areaSqFt)} <span aria-hidden="true">·</span>{' '}
            {property.bedrooms} Bed <span aria-hidden="true">·</span> {property.bathrooms} Bath
          </span>

          <button
            type="button"
            onClick={() => onSelectProperty(property)}
            className="inline-flex min-h-[36px] items-center gap-1 text-[11px] font-medium tracking-[0.1em] text-[#1C1B19] uppercase underline decoration-[#947449]/80 underline-offset-4 transition-colors hover:text-[#947449] whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
