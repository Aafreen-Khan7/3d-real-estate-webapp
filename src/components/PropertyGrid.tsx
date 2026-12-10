import PropertyCard from './PropertyCard';
import type { Property } from '../data/properties';

interface PropertyGridProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  onViewIn3D: (property: Property) => void;
  onClearFilters: () => void;
}

export default function PropertyGrid({
  properties,
  onSelectProperty,
  onViewIn3D,
  onClearFilters,
}: PropertyGridProps) {
  if (properties.length === 0) {
    return (
      <div className="mt-12 border border-[#1C1B19]/15 bg-[#EBE6DC]/55 px-6 py-16 text-center">
        <p className="font-editorial text-2xl text-[#1C1B19]">
          No residences match your current selection.
        </p>
        <p className="mx-auto mt-2.5 max-w-md text-sm text-[#5A5750]">
          Adjust your location, typology, or offering range to explore the full curated
          portfolio.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#1C1B19] px-7 py-2.5 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] cursor-pointer"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  const leadProperty = properties[0];
  const pairOne = properties.slice(1, 3);
  const pairTwo = properties.slice(3, 5);
  const remainder = properties.slice(5);

  return (
    <div className="mt-12 space-y-16 lg:space-y-20">
      {/* 1. Lead Editorial Spread */}
      {leadProperty && (
        <PropertyCard
          property={leadProperty}
          indexNumber={0}
          variant="feature"
          onSelectProperty={onSelectProperty}
          onViewIn3D={onViewIn3D}
        />
      )}

      {/* 2. Asymmetric 7 : 5 Landscape + Portrait Pairing */}
      {pairOne.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-10 border-b border-[#1C1B19]/15 pb-14 lg:grid-cols-12 lg:gap-12 lg:pb-16">
          {pairOne[0] && (
            <div className="lg:col-span-7">
              <PropertyCard
                property={pairOne[0]}
                indexNumber={1}
                variant="landscape"
                onSelectProperty={onSelectProperty}
              />
            </div>
          )}
          {pairOne[1] && (
            <div className="lg:col-span-5 lg:mt-14">
              <PropertyCard
                property={pairOne[1]}
                indexNumber={2}
                variant="portrait"
                onSelectProperty={onSelectProperty}
              />
            </div>
          )}
        </div>
      )}

      {/* 3. Reversed 5 : 7 Portrait + Landscape Pairing */}
      {pairTwo.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-10 border-b border-[#1C1B19]/15 pb-14 lg:grid-cols-12 lg:gap-12 lg:pb-16">
          {pairTwo[0] && (
            <div className="lg:col-span-5">
              <PropertyCard
                property={pairTwo[0]}
                indexNumber={3}
                variant="portrait"
                onSelectProperty={onSelectProperty}
              />
            </div>
          )}
          {pairTwo[1] && (
            <div className="lg:col-span-7 lg:mt-10">
              <PropertyCard
                property={pairTwo[1]}
                indexNumber={4}
                variant="landscape"
                onSelectProperty={onSelectProperty}
              />
            </div>
          )}
        </div>
      )}

      {/* 4. Closing Editorial Feature Spread */}
      {remainder.map((prop, idx) => (
        <PropertyCard
          key={prop.id}
          property={prop}
          indexNumber={5 + idx}
          variant="feature"
          onSelectProperty={onSelectProperty}
          onViewIn3D={onViewIn3D}
        />
      ))}
    </div>
  );
}
