export interface ApartmentRoomZone {
  name: string;
  dimensions: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'living' | 'kitchen' | 'bedroom' | 'bath' | 'balcony' | 'foyer';
}

export interface TowerApartment {
  id: string;
  unitCode: string;
  level: number;
  tower: 'North Tower' | 'South Tower';
  type: string;
  areaSqFt: number;
  balconySqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  exposure: string;
  priceUsd: number;
  available: boolean;
  /** Normalized SVG polygon/rect coordinates in the 640x360 floor-plate diagram */
  plateRect: { x: number; y: number; w: number; h: number };
  /** Detailed architectural rooms inside a 480x320 unit plan SVG */
  rooms: ApartmentRoomZone[];
}

export interface TowerFloor {
  level: number;
  label: string;
  collection: string;
  elevationFt: number;
  ceilingFt: string;
  apartments: TowerApartment[];
}

function buildCorner3BedRooms(mirrored = false): ApartmentRoomZone[] {
  const base: ApartmentRoomZone[] = [
    { name: 'Gallery Foyer', dimensions: "12' × 9'", x: 20, y: 20, w: 110, h: 72, kind: 'foyer' },
    { name: 'Powder & Utility', dimensions: "8' × 7'", x: 20, y: 92, w: 110, h: 64, kind: 'bath' },
    { name: 'Show Kitchen', dimensions: "16' × 12'", x: 130, y: 20, w: 155, h: 112, kind: 'kitchen' },
    { name: 'Great Salon & Dining', dimensions: "28' × 18'", x: 130, y: 132, w: 225, h: 128, kind: 'living' },
    { name: 'Primary Suite', dimensions: "19' × 14'", x: 285, y: 20, w: 175, h: 112, kind: 'bedroom' },
    { name: 'Primary Bath & Dressing', dimensions: "14' × 10'", x: 355, y: 132, w: 105, h: 74, kind: 'bath' },
    { name: 'Bedroom 2', dimensions: "14' × 12'", x: 20, y: 156, w: 110, h: 104, kind: 'bedroom' },
    { name: 'Bedroom 3 / Study', dimensions: "13' × 11'", x: 355, y: 206, w: 105, h: 54, kind: 'bedroom' },
    { name: 'Corner Wrap Terrace', dimensions: "36' × 8'", x: 130, y: 260, w: 330, h: 40, kind: 'balcony' },
  ];
  if (!mirrored) return base;
  return base.map((r) => ({ ...r, x: 480 - r.x - r.w }));
}

function buildTwoBedParkRooms(mirrored = false): ApartmentRoomZone[] {
  const base: ApartmentRoomZone[] = [
    { name: 'Arrival Foyer', dimensions: "10' × 8'", x: 24, y: 24, w: 105, h: 76, kind: 'foyer' },
    { name: 'Island Kitchen', dimensions: "14' × 11'", x: 129, y: 24, w: 145, h: 102, kind: 'kitchen' },
    { name: 'Living & Dining Room', dimensions: "23' × 16'", x: 129, y: 126, w: 215, h: 130, kind: 'living' },
    { name: 'Primary Suite', dimensions: "17' × 13'", x: 274, y: 24, w: 182, h: 106, kind: 'bedroom' },
    { name: 'Primary Bath', dimensions: "11' × 9'", x: 344, y: 130, w: 112, h: 66, kind: 'bath' },
    { name: 'Guest Bedroom', dimensions: "13' × 11'", x: 24, y: 100, w: 105, h: 110, kind: 'bedroom' },
    { name: 'Guest Bath', dimensions: "9' × 6'", x: 24, y: 210, w: 105, h: 46, kind: 'bath' },
    { name: 'Loggia Balcony', dimensions: "26' × 7'", x: 129, y: 256, w: 215, h: 40, kind: 'balcony' },
  ];
  if (!mirrored) return base;
  return base.map((r) => ({ ...r, x: 480 - r.x - r.w }));
}

function buildOneBedAtelierRooms(): ApartmentRoomZone[] {
  return [
    { name: 'Foyer & Coat Gallery', dimensions: "10' × 7'", x: 32, y: 28, w: 116, h: 70, kind: 'foyer' },
    { name: 'Marble Galley Kitchen', dimensions: "13' × 10'", x: 148, y: 28, w: 148, h: 98, kind: 'kitchen' },
    { name: 'Double-Height Lounge', dimensions: "21' × 15'", x: 148, y: 126, w: 210, h: 128, kind: 'living' },
    { name: 'Primary Suite', dimensions: "16' × 13'", x: 296, y: 28, w: 152, h: 120, kind: 'bedroom' },
    { name: 'Travertine Bath', dimensions: "11' × 9'", x: 358, y: 148, w: 90, h: 106, kind: 'bath' },
    { name: 'Study Alcove', dimensions: "10' × 10'", x: 32, y: 98, w: 116, h: 156, kind: 'bedroom' },
    { name: 'Private Loggia', dimensions: "22' × 7'", x: 148, y: 254, w: 210, h: 40, kind: 'balcony' },
  ];
}

function buildPenthouseRooms(): ApartmentRoomZone[] {
  return [
    { name: 'Private Lift Lobby', dimensions: "14' × 10'", x: 20, y: 20, w: 120, h: 76, kind: 'foyer' },
    { name: 'Wine & Tasting Room', dimensions: "14' × 11'", x: 20, y: 96, w: 120, h: 76, kind: 'foyer' },
    { name: 'Chef Show Kitchen', dimensions: "20' × 14'", x: 140, y: 20, w: 170, h: 108, kind: 'kitchen' },
    { name: 'Grand Horizon Salon', dimensions: "34' × 20'", x: 140, y: 128, w: 230, h: 128, kind: 'living' },
    { name: 'Primary Sanctuary', dimensions: "21' × 16'", x: 310, y: 20, w: 150, h: 108, kind: 'bedroom' },
    { name: 'Spa Bath & Sauna', dimensions: "15' × 11'", x: 370, y: 128, w: 90, h: 72, kind: 'bath' },
    { name: 'Suite 2 & Suite 3', dimensions: "15' × 12'", x: 20, y: 172, w: 120, h: 84, kind: 'bedroom' },
    { name: 'Suite 4 / Library', dimensions: "13' × 11'", x: 370, y: 200, w: 90, h: 56, kind: 'bedroom' },
    { name: 'Sky Pool & Wrap Terrace', dimensions: "46' × 10'", x: 20, y: 256, w: 440, h: 44, kind: 'balcony' },
  ];
}

const LEVELS: number[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const TOWER_FLOORS: TowerFloor[] = LEVELS.map((level) => {
  const elevationFt = level * 12;
  const isPenthouse = level >= 13;
  const isSkybridge = level === 6;

  const collection = isPenthouse
    ? 'Crown Sky Penthouses'
    : isSkybridge
      ? 'Skybridge Club Residences'
      : level >= 9
        ? 'Upper Horizon Collection'
        : 'Courtyard & Park Residences';

  const basePremium = (level - 3) * 145000;

  if (isPenthouse) {
    return {
      level,
      label: `Level ${level}`,
      collection,
      elevationFt,
      ceilingFt: "13' 6\" Clear Span",
      apartments: [
        {
          id: `${level}A`,
          unitCode: `Unit ${level}A`,
          level,
          tower: 'North Tower',
          type: '4 Bed Sky Penthouse',
          areaSqFt: 4480,
          balconySqFt: 980,
          bedrooms: 4,
          bathrooms: 4.5,
          balconies: 2,
          exposure: '360° Horizon & Sunset West',
          priceUsd: 9850000 + (level - 13) * 1400000,
          available: level === 14 ? true : false,
          plateRect: { x: 28, y: 26, w: 274, h: 308 },
          rooms: buildPenthouseRooms(),
        },
        {
          id: `${level}B`,
          unitCode: `Unit ${level}B`,
          level,
          tower: 'North Tower',
          type: '3 Bed Crown Duplex',
          areaSqFt: 3620,
          balconySqFt: 720,
          bedrooms: 3,
          bathrooms: 3.5,
          balconies: 2,
          exposure: 'East River & Garden Courtyard',
          priceUsd: 7950000 + (level - 13) * 950000,
          available: true,
          plateRect: { x: 338, y: 26, w: 274, h: 308 },
          rooms: buildCorner3BedRooms(true),
        },
      ],
    };
  }

  return {
    level,
    label: `Level ${level}`,
    collection,
    elevationFt,
    ceilingFt: isSkybridge ? "11' 8\" Floor-to-Ceiling" : "10' 8\" Floor-to-Ceiling",
    apartments: [
      {
        id: `${level}A`,
        unitCode: `Unit ${level}A`,
        level,
        tower: 'North Tower',
        type: '3 Bed Corner',
        areaSqFt: 2480,
        balconySqFt: 340,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 2,
        exposure: 'South-West Panoramic',
        priceUsd: 3850000 + basePremium,
        available: level % 4 !== 1,
        plateRect: { x: 28, y: 26, w: 274, h: 150 },
        rooms: buildCorner3BedRooms(false),
      },
      {
        id: `${level}B`,
        unitCode: `Unit ${level}B`,
        level,
        tower: 'North Tower',
        type: '2 Bed Park Residence',
        areaSqFt: 1740,
        balconySqFt: 210,
        bedrooms: 2,
        bathrooms: 2.5,
        balconies: 1,
        exposure: 'North-West Courtyard',
        priceUsd: 2640000 + basePremium,
        available: level !== 7 && level !== 11,
        plateRect: { x: 28, y: 188, w: 274, h: 146 },
        rooms: buildTwoBedParkRooms(false),
      },
      {
        id: `${level}C`,
        unitCode: `Unit ${level}C`,
        level,
        tower: 'South Tower',
        type: '3 Bed Dual-Aspect',
        areaSqFt: 2310,
        balconySqFt: 295,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 2,
        exposure: 'South-East Waterfront',
        priceUsd: 3580000 + basePremium,
        available: level % 3 !== 0,
        plateRect: { x: 338, y: 26, w: 274, h: 150 },
        rooms: buildCorner3BedRooms(true),
      },
      {
        id: `${level}D`,
        unitCode: `Unit ${level}D`,
        level,
        tower: 'South Tower',
        type: '1 Bed Atelier',
        areaSqFt: 1180,
        balconySqFt: 145,
        bedrooms: 1,
        bathrooms: 1.5,
        balconies: 1,
        exposure: 'East Morning Light',
        priceUsd: 1690000 + Math.round(basePremium * 0.65),
        available: level !== 5 && level !== 9,
        plateRect: { x: 338, y: 188, w: 274, h: 146 },
        rooms: buildOneBedAtelierRooms(),
      },
    ],
  };
});

export const ALL_TOWER_APARTMENTS: TowerApartment[] = TOWER_FLOORS.flatMap(
  (f) => f.apartments,
);

export interface RoomTourScene {
  id: 'living' | 'bedroom' | 'terrace';
  code: string;
  label: string;
  subtitle: string;
  image: string;
  dimensions: string;
  materials: string;
  notes: string;
}

export const ROOM_TOUR_SCENES: RoomTourScene[] = [
  {
    id: 'living',
    code: '01',
    label: 'Living + Kitchen',
    subtitle: 'Great Horizon Salon & Fluted Travertine Island',
    image: '/src/assets/images/tour_living_kitchen_360_1796927403460.jpg',
    dimensions: "28' × 18' Salon + 16' × 12' Show Kitchen",
    materials: 'White oak acoustic slats, honed Roman travertine, bronze mullions',
    notes:
      'Dual-aspect corner glazing frames unobstructed sunset sightlines while concealed linear LED coves warm the ceiling plane.',
  },
  {
    id: 'bedroom',
    code: '02',
    label: 'Primary Bedroom',
    subtitle: 'Tranquil Suite with Private Terrace Access',
    image: '/src/assets/images/tour_bedroom_suite_360_1796927406015.jpg',
    dimensions: "19' × 14' Suite + Walk-in Oak Dressing",
    materials: 'Smoked oak wide-plank floors, travertine feature wall, brushed bronze',
    notes:
      'Full-height acoustic doors pivot directly onto a landscaped loggia, separating sleeping quarters from the social wing.',
  },
  {
    id: 'terrace',
    code: '03',
    label: 'Sky Terrace',
    subtitle: 'Cantilevered Pergola Lounge & Reflecting Pool',
    image: '/src/assets/images/tour_terrace_lounge_360_1796927406806.jpg',
    dimensions: "36' × 10' Private Outdoor Sanctuary",
    materials: 'Patinated bronze louvers, split-face basalt, sandblasted travertine pavers',
    notes:
      'Deep recessed loggia framing shelters outdoor seating beneath architectural bronze louvers and warm perimeter downlighting.',
  },
];
