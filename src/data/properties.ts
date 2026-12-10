export type PropertyType =
  | 'Villa'
  | 'Mountain Estate'
  | 'Waterfront Villa'
  | 'Penthouse'
  | 'Coastal Residence'
  | 'Architectural Retreat';

export type VillaArchitecturePreset = 'solstice' | 'kuro' | 'celeste';

export interface PropertySpec {
  livingAreaSqFt: number;
  lotOrTerraceLabel: string;
  lotOrTerraceValue: string;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  architect: string;
  materials: string;
  ceilingHeight: string;
  exposure: string;
}

export interface PropertyFloorZone {
  level: string;
  zones: string[];
  areaSqFt: number;
}

export interface Property {
  id: string;
  name: string;
  location: string;
  region: string;
  priceUsd: number;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  type: PropertyType;
  image: string;
  imageAlt: string;
  summary: string;
  description: string;
  highlights: string[];
  specs: PropertySpec;
  floorZones: PropertyFloorZone[];
  viewerPreset: VillaArchitecturePreset;
  isDemonstrationListing: boolean;
}

export const PROPERTIES: Property[] = [
  {
    id: 'villa-solstice',
    name: 'Villa Solstice',
    location: 'Montecito, California',
    region: 'California',
    priceUsd: 12800000,
    areaSqFt: 7450,
    bedrooms: 5,
    bathrooms: 6,
    type: 'Villa',
    image: '/src/assets/images/villa_solstice_montecito_1796922241629.jpg',
    imageAlt:
      'Villa Solstice cantilevered limestone and cedar residence overlooking olive trees and infinity pool in Montecito',
    summary:
      'Cantilevered Roman travertine and western red cedar pavilion poised above coastal olive groves.',
    description:
      'Positioned along a sunlit Montecito ridge, Villa Solstice pairs a floating cedar upper suite with monolithic Roman travertine piers and bronze-anodized glazing. Pocket glass walls dissolve the threshold between the gallery living room, shaded loggia, and a 68-foot basalt-lined infinity reflecting pool.',
    highlights: [
      'Cantilevered primary suite with 270-degree Channel Islands horizon',
      '68-foot zero-edge basalt infinity pool with submerged travertine sun shelf',
      'Private wine vault, acoustic listening room, and detached guest pavilion',
      'Drought-tolerant coastal oak and century olive landscape design',
    ],
    specs: {
      livingAreaSqFt: 7450,
      lotOrTerraceLabel: 'Estate Acreage',
      lotOrTerraceValue: '2.4 Acres',
      bedrooms: 5,
      bathrooms: 6,
      yearBuilt: 2025,
      architect: 'Studio Halden & Associates',
      materials: 'Roman Travertine, Western Red Cedar, Patinated Bronze',
      ceilingHeight: '13.5 ft Main Pavilion',
      exposure: 'South-West Coastal Orientation',
    },
    floorZones: [
      {
        level: 'Ground Pavilion',
        zones: ['Double-Height Gallery', 'Chef Kitchen & Scullery', 'Infinity Terrace', 'Guest Suite'],
        areaSqFt: 4850,
      },
      {
        level: 'Upper Cantilever',
        zones: ['Primary Sanctuary', 'Private Study', 'Cedar Sun Deck', 'Three En-Suite Bedrooms'],
        areaSqFt: 2600,
      },
    ],
    viewerPreset: 'solstice',
    isDemonstrationListing: true,
  },
  {
    id: 'kuro-pavilion',
    name: 'Kuro Pavilion',
    location: 'Aspen, Colorado',
    region: 'Colorado',
    priceUsd: 18500000,
    areaSqFt: 9200,
    bedrooms: 6,
    bathrooms: 7,
    type: 'Mountain Estate',
    image: '/src/assets/images/kuro_pavilion_aspen_1796922240187.jpg',
    imageAlt:
      'Kuro Pavilion charred timber and stone alpine estate glowing warmly at twilight in Aspen',
    summary:
      'Shou Sugi Ban cedar and honed limestone alpine sanctuary framed by triple-glazed mountain apertures.',
    description:
      'Conceived as a quiet geological shelter in Red Mountain, Kuro Pavilion anchors charred cypress volumes into a hand-quarried Colorado stone plinth. Expansive structural glass frames uninterrupted views of the Continental Divide while radiating geothermal warmth across wide-plank European white oak floors.',
    highlights: [
      'Ski-in trail access with heated slate equipment gallery and boot room',
      'Sunken outdoor hearth courtyard with snow-melt travertine terrace',
      'Geothermal radiant floor climate system and whole-home humidification',
      'Private wellness wing with cedar sauna, cold plunge, and spa terrace',
    ],
    specs: {
      livingAreaSqFt: 9200,
      lotOrTerraceLabel: 'Alpine Parcel',
      lotOrTerraceValue: '3.1 Acres',
      bedrooms: 6,
      bathrooms: 7,
      yearBuilt: 2024,
      architect: 'Kestrel Alpine Atelier',
      materials: 'Shou Sugi Ban Timber, Honed Limestone, Standing-Seam Zinc',
      ceilingHeight: '18 ft Ridge Great Room',
      exposure: 'South-East Mountain Aspect',
    },
    floorZones: [
      {
        level: 'Main Ridge Level',
        zones: ['Great Room & Hearth', 'Dining Pavilion', 'Sunken Fire Terrace', 'Primary Wing'],
        areaSqFt: 5400,
      },
      {
        level: 'Lower Alpine Level',
        zones: ['Wellness & Sauna Suite', 'Ski Lounge', 'Four Guest Suites', 'Screening Room'],
        areaSqFt: 3800,
      },
    ],
    viewerPreset: 'kuro',
    isDemonstrationListing: true,
  },
  {
    id: 'maison-celeste',
    name: 'Maison Céleste',
    location: 'Lake Como, Italy',
    region: 'Lombardy, Italy',
    priceUsd: 15400000,
    areaSqFt: 6800,
    bedrooms: 5,
    bathrooms: 5.5,
    type: 'Waterfront Villa',
    image: '/src/assets/images/maison_celeste_como_1796922242096.jpg',
    imageAlt:
      'Maison Celeste contemporary lakeside travertine villa with cypress gardens overlooking Lake Como',
    summary:
      'Terraced Pietra di Vicenza limestone residence with private timber boat pier on Lake Como.',
    description:
      'Stepping gracefully down the western shore of Lake Como, Maison Céleste translates classical Lombard proportions into crisp horizontal travertine planes. Terraced gardens of Mediterranean cypress and rosemary lead directly to a private mahogany boat slip and lakeside swimming pool.',
    highlights: [
      'Private deep-water mooring pier and covered stone boathouse',
      'Three tiered limestone dining and sunset viewing terraces',
      'Bespoke brushed brass kitchen with monolithic Cipollino marble island',
      'Subterranean funicular lift connecting upper arrival court to shoreline',
    ],
    specs: {
      livingAreaSqFt: 6800,
      lotOrTerraceLabel: 'Shoreline Frontage',
      lotOrTerraceValue: '210 Linear Feet',
      bedrooms: 5,
      bathrooms: 5.5,
      yearBuilt: 2025,
      architect: 'Atelier Bellagio Architettura',
      materials: 'Pietra di Vicenza Limestone, Brushed Brass, Walnut',
      ceilingHeight: '12 ft Throughout',
      exposure: 'East-South-East Lake Panorama',
    },
    floorZones: [
      {
        level: 'Belvedere Arrival & Upper Salon',
        zones: ['Panoramic Living Salon', 'Terrace Loggia', 'Principal Suite', 'Library'],
        areaSqFt: 3400,
      },
      {
        level: 'Garden & Shoreline Level',
        zones: ['Poolside Pavilion', 'Four Guest Suites', 'Wine Cantina', 'Private Boat Pier'],
        areaSqFt: 3400,
      },
    ],
    viewerPreset: 'celeste',
    isDemonstrationListing: true,
  },
  {
    id: 'meridian-penthouse',
    name: 'The Meridian Penthouse',
    location: 'Tribeca, New York',
    region: 'New York',
    priceUsd: 21200000,
    areaSqFt: 5900,
    bedrooms: 4,
    bathrooms: 4.5,
    type: 'Penthouse',
    image: '/src/assets/images/meridian_penthouse_tribeca_1796922242193.jpg',
    imageAlt:
      'The Meridian Penthouse rooftop terrace with bronze pergola, olive trees, and twilight Manhattan skyline',
    summary:
      'Full-floor Tribeca sky residence crowned by a landscaped 2,800 sq ft travertine roof terrace.',
    description:
      'Occupying the crown of a landmarked Tribeca cast-iron conversion, The Meridian Penthouse unites museum-grade interior walls with an architectural bronze-and-glass rooftop pavilion. Sculptural olive trees and a cantilevered pergola frame sweeping downtown Manhattan twilight views.',
    highlights: [
      'Private keyed elevator landing and 2,800 sq ft landscaped roof sanctuary',
      'Bespoke bronze pergola with automated louvered shade and outdoor hearth',
      'Gallery lighting system calibrated for fine art conservation',
      '24-hour attended concierge, private garage bay, and climate-controlled storage',
    ],
    specs: {
      livingAreaSqFt: 5900,
      lotOrTerraceLabel: 'Private Roof Terrace',
      lotOrTerraceValue: '2,800 sq ft',
      bedrooms: 4,
      bathrooms: 4.5,
      yearBuilt: 2025,
      architect: 'Voss & Mercer Architects',
      materials: 'Patinated Bronze, Honed Travertine, Smoked White Oak',
      ceilingHeight: '14 ft Gallery Ceilings',
      exposure: '360-Degree Skyline Exposure',
    },
    floorZones: [
      {
        level: 'Residence Floor',
        zones: ['Corner Great Room', 'Bespoke Culinary Studio', 'Primary Suite', 'Three Bedrooms'],
        areaSqFt: 4300,
      },
      {
        level: 'Rooftop Glass Pavilion',
        zones: ['Glass Solarium Lounge', 'Bronze Pergola Dining', 'Olive Courtyard Terrace'],
        areaSqFt: 1600,
      },
    ],
    viewerPreset: 'solstice',
    isDemonstrationListing: true,
  },
  {
    id: 'casa-arena',
    name: 'Casa Arena',
    location: 'Cabo San Lucas, Mexico',
    region: 'Baja California Sur',
    priceUsd: 9600000,
    areaSqFt: 6150,
    bedrooms: 4,
    bathrooms: 5,
    type: 'Coastal Residence',
    image: '/src/assets/images/casa_arena_cabo_1796922242420.jpg',
    imageAlt:
      'Casa Arena rammed earth coastal residence overlooking the Pacific Ocean in Cabo San Lucas',
    summary:
      'Monolithic rammed-earth and teak coastal sanctuary carved into sunlit Baja granite cliffs.',
    description:
      'Sculpted from local desert earth and hand-finished limestone, Casa Arena steps down toward the Sea of Cortez in a sequence of shaded courtyards. Deep timber-soffit roof overhangs temper the Baja sun while opening every suite to salt-air breezes and endless ocean horizons.',
    highlights: [
      'Sunken wind-sheltered fire courtyard overlooking private cove waters',
      'Oceanfront 55-foot lap pool integrated into natural granite boulders',
      'Custom teak louver screens for passive solar cooling and privacy',
      'Outdoor dining palapa with wood-fired hearth and sommelier bar',
    ],
    specs: {
      livingAreaSqFt: 6150,
      lotOrTerraceLabel: 'Coastal Cliff Lot',
      lotOrTerraceValue: '1.35 Acres',
      bedrooms: 4,
      bathrooms: 5,
      yearBuilt: 2024,
      architect: 'Taller Mirador Estudio',
      materials: 'Rammed Desert Earth, Teak Hardwood, Local Limestone',
      ceilingHeight: '12.5 ft Timber Soffits',
      exposure: 'Due South Ocean Horizon',
    },
    floorZones: [
      {
        level: 'Upper Arrival & Living',
        zones: ['Open-Air Living Terrace', 'Teak Dining Salon', 'Primary Ocean Suite'],
        areaSqFt: 3500,
      },
      {
        level: 'Courtyard & Pool Deck',
        zones: ['Sunken Courtyard Lounge', 'Three Oceanfront Suites', 'Lap Pool Pavilion'],
        areaSqFt: 2650,
      },
    ],
    viewerPreset: 'celeste',
    isDemonstrationListing: true,
  },
  {
    id: 'atelier-meadow',
    name: 'Atelier Meadow House',
    location: 'Hudson Valley, New York',
    region: 'New York',
    priceUsd: 6450000,
    areaSqFt: 4850,
    bedrooms: 4,
    bathrooms: 4,
    type: 'Architectural Retreat',
    image: '/src/assets/images/atelier_meadow_hudson_1796922243010.jpg',
    imageAlt:
      'Atelier Meadow House board-formed concrete and white oak pavilion overlooking a reflecting pond in Hudson Valley',
    summary:
      'Board-formed concrete and white oak sanctuary cantilevered quietly over a natural meadow pond.',
    description:
      'Set across forty-two acres of conservation meadow in Dutchess County, Atelier Meadow House balances quiet Japanese-inspired timber joinery with monolithic concrete shear walls. A cantilevered corner living pavilion floats directly above a spring-fed reflecting pond.',
    highlights: [
      '42 acres of protected wildflower meadow and hardwood forest trails',
      'Frameless corner glass pavilion suspended over spring-fed reflecting pond',
      'Separate north-lit artist studio and cedar soaking tub deck',
      'Triple-pane acoustic glazing and solar-assisted radiant heating',
    ],
    specs: {
      livingAreaSqFt: 4850,
      lotOrTerraceLabel: 'Conservation Land',
      lotOrTerraceValue: '42.0 Acres',
      bedrooms: 4,
      bathrooms: 4,
      yearBuilt: 2025,
      architect: 'Northwood Architectural Practice',
      materials: 'Board-Formed Concrete, Quarter-Sawn White Oak, Low-Iron Glass',
      ceilingHeight: '11.5 ft Cantilevered Roof',
      exposure: 'West Meadow Sunset Aspect',
    },
    floorZones: [
      {
        level: 'Main Bridge Pavilion',
        zones: ['Pondside Living Hall', 'Oak Kitchen & Pantry', 'Primary Suite', 'Reading Veranda'],
        areaSqFt: 3450,
      },
      {
        level: 'North Wing & Studio',
        zones: ['Three Guest Bedrooms', 'North-Lit Artist Studio', 'Cedar Bath Deck'],
        areaSqFt: 1400,
      },
    ],
    viewerPreset: 'kuro',
    isDemonstrationListing: true,
  },
];

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatArea(sqFt: number): string {
  return `${new Intl.NumberFormat('en-US').format(sqFt)} sq ft`;
}
