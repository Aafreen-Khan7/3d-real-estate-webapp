import { ChevronDown, Search, X } from 'lucide-react';

export type PriceRangeKey = 'all' | 'under-10m' | '10m-16m' | 'over-16m';
export type SortOptionKey = 'featured' | 'price-asc' | 'price-desc' | 'area-desc';

interface PropertyFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedLocation: string;
  onLocationChange: (val: string) => void;
  locations: string[];
  selectedType: string;
  onTypeChange: (val: string) => void;
  propertyTypes: string[];
  priceRange: PriceRangeKey;
  onPriceRangeChange: (val: PriceRangeKey) => void;
  sortBy: SortOptionKey;
  onSortChange: (val: SortOptionKey) => void;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export default function PropertyFilters({
  searchQuery,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  locations,
  selectedType,
  onTypeChange,
  propertyTypes,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onClearFilters,
}: PropertyFiltersProps) {
  return (
    <div className="border-y border-[#1C1B19]/15 py-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        {/* Search Query */}
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="property-search"
            className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
          >
            Search Residences
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-[#947449]"
              aria-hidden="true"
            />
            <input
              id="property-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Residence name, city, or material..."
              className="h-11 w-full border-0 border-b border-[#1C1B19]/25 bg-transparent pr-2 pl-7 text-sm text-[#1C1B19] placeholder:text-[#8A867D] transition-colors focus:border-[#1C1B19] focus:outline-none"
            />
          </div>
        </div>

        {/* Location Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-location"
            className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
          >
            Location
          </label>
          <div className="relative mt-1.5">
            <select
              id="filter-location"
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] transition-colors focus:border-[#1C1B19] focus:outline-none cursor-pointer"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Property Type Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-type"
            className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
          >
            Typology
          </label>
          <div className="relative mt-1.5">
            <select
              id="filter-type"
              value={selectedType}
              onChange={(e) => onTypeChange(e.target.value)}
              className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] transition-colors focus:border-[#1C1B19] focus:outline-none cursor-pointer"
            >
              <option value="all">All Types</option>
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-price"
            className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
          >
            Offering Range
          </label>
          <div className="relative mt-1.5">
            <select
              id="filter-price"
              value={priceRange}
              onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeKey)}
              className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] transition-colors focus:border-[#1C1B19] focus:outline-none cursor-pointer"
            >
              <option value="all">Any Price</option>
              <option value="under-10m">Under $10M</option>
              <option value="10m-16m">$10M – $16M</option>
              <option value="over-16m">$16M+</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Sort By */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-sort"
            className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
          >
            Order
          </label>
          <div className="relative mt-1.5">
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOptionKey)}
              className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] transition-colors focus:border-[#1C1B19] focus:outline-none cursor-pointer"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="area-desc">Area: Largest First</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Results Count & Clear Filters */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A5750]">
        <p className="tabular-nums">
          <span className="font-medium text-[#1C1B19]">{filteredCount}</span> of{' '}
          <span className="font-medium text-[#1C1B19]">{totalCount}</span> architectural
          demonstration residences
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-medium tracking-[0.08em] text-[#1C1B19] uppercase underline decoration-[#947449] underline-offset-4 transition-colors hover:text-[#947449] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
