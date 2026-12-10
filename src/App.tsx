import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import About from './components/About';
import EnquiryForm from './components/EnquiryForm';
import Footer from './components/Footer';
import Hero3D from './components/Hero3D';
import Navbar from './components/Navbar';
import PropertyDetails from './components/PropertyDetails';
import PropertyFilters, {
  type PriceRangeKey,
  type SortOptionKey,
} from './components/PropertyFilters';
import PropertyGrid from './components/PropertyGrid';
import PropertyViewer3D from './components/PropertyViewer3D';
import {
  PROPERTIES,
  type Property,
  type VillaArchitecturePreset,
} from './data/properties';

export default function App() {
  // Discovery filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [sortBy, setSortBy] = useState<SortOptionKey>('featured');

  // Selected property modal, 3D viewer preset, and enquiry prefill state
  const [activeProperty, setActiveProperty] = useState<Property | null>(null);
  const [viewerPreset, setViewerPreset] = useState<VillaArchitecturePreset>('solstice');
  const [enquiryPropertyId, setEnquiryPropertyId] = useState<string>(PROPERTIES[0].id);

  const locations = useMemo(
    () => Array.from(new Set(PROPERTIES.map((p) => p.location))),
    [],
  );

  const propertyTypes = useMemo(
    () => Array.from(new Set(PROPERTIES.map((p) => p.type))),
    [],
  );

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = PROPERTIES.filter((property) => {
      if (selectedLocation !== 'all' && property.location !== selectedLocation) {
        return false;
      }
      if (selectedType !== 'all' && property.type !== selectedType) {
        return false;
      }
      if (priceRange === 'under-10m' && property.priceUsd >= 10000000) {
        return false;
      }
      if (
        priceRange === '10m-16m' &&
        (property.priceUsd < 10000000 || property.priceUsd > 16000000)
      ) {
        return false;
      }
      if (priceRange === 'over-16m' && property.priceUsd <= 16000000) {
        return false;
      }
      if (q) {
        const haystack = [
          property.name,
          property.location,
          property.type,
          property.summary,
          property.specs.materials,
          property.specs.architect,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.priceUsd - b.priceUsd);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.priceUsd - a.priceUsd);
    }
    if (sortBy === 'area-desc') {
      return [...filtered].sort((a, b) => b.areaSqFt - a.areaSqFt);
    }
    return filtered;
  }, [searchQuery, selectedLocation, selectedType, priceRange, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedLocation !== 'all' ||
    selectedType !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'featured';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedLocation('all');
    setSelectedType('all');
    setPriceRange('all');
    setSortBy('featured');
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnquireFromModal = (property: Property) => {
    setEnquiryPropertyId(property.id);
    setActiveProperty(null);
    setTimeout(() => scrollToSection('contact'), 80);
  };

  const handleViewIn3D = (property: Property) => {
    setViewerPreset(property.viewerPreset);
    setActiveProperty(null);
    setTimeout(() => scrollToSection('viewer-3d'), 80);
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1C1B19]">
      <Navbar onNavigateSection={scrollToSection} />

      <main>
        {/* 1. Full-Viewport Editorial Hero with Live Three.js Architectural Scene */}
        <Hero3D
          onExploreProperties={() => scrollToSection('properties')}
          onExperience3D={() => scrollToSection('viewer-3d')}
          onSelectFeaturedProperty={setActiveProperty}
        />

        {/* 2. Asymmetric Architectural Portfolio & Discovery Filters */}
        <section
          id="properties"
          aria-labelledby="properties-heading"
          className="border-b border-[#1C1B19]/15 bg-[#F5F2EB] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
                  Curated Portfolio · Demonstration Listings
                </p>
                <h2
                  id="properties-heading"
                  className="mt-3 font-editorial text-3xl font-normal tracking-[-0.015em] text-[#1C1B19] sm:text-5xl text-balance"
                >
                  Residences of{' '}
                  <em className="font-editorial italic text-[#755934]">
                    architectural distinction.
                  </em>
                </h2>
              </div>
              <p className="text-sm leading-[1.75] text-[#5A5750] lg:col-span-5">
                Each property below is a curated architectural demonstration listing featuring
                live search, multi-criteria filtering, and complete spatial dossiers.
              </p>
            </motion.div>

            <PropertyFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedLocation={selectedLocation}
              onLocationChange={setSelectedLocation}
              locations={locations}
              selectedType={selectedType}
              onTypeChange={setSelectedType}
              propertyTypes={propertyTypes}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              totalCount={PROPERTIES.length}
              filteredCount={filteredProperties.length}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />

            <PropertyGrid
              properties={filteredProperties}
              onSelectProperty={setActiveProperty}
              onViewIn3D={handleViewIn3D}
              onClearFilters={handleClearFilters}
            />
          </div>
        </section>

        {/* 3. Dedicated Interactive 3D Architectural Viewer */}
        <PropertyViewer3D
          selectedPreset={viewerPreset}
          onSelectPreset={setViewerPreset}
          onOpenPropertyDetails={setActiveProperty}
        />

        {/* 4. Editorial Philosophy & Architectural Provenance */}
        <About />

        {/* 5. Private Viewing & Demonstration Enquiry */}
        <EnquiryForm preselectedPropertyId={enquiryPropertyId} />
      </main>

      <Footer onNavigateSection={scrollToSection} />

      {/* 6. Property Dossier Modal */}
      <PropertyDetails
        property={activeProperty}
        onClose={() => setActiveProperty(null)}
        onEnquire={handleEnquireFromModal}
        onViewIn3D={handleViewIn3D}
      />
    </div>
  );
}
