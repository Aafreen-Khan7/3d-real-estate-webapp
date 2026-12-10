import * as THREE from 'three';
import {
  createBasaltTexture,
  createCedarSlatsMaps,
  createContactShadowTexture,
  createTerrainTexture,
  createTravertineMaps,
  createWaterBumpTexture,
} from './textures';

export interface FloorHighlightHandles {
  meshes: THREE.Mesh[];
  material: THREE.MeshStandardMaterial;
  yCenter: number;
}

export interface ProceduralTowerResult {
  root: THREE.Group;
  raycastMeshes: THREE.Mesh[];
  floorHandles: Map<number, FloorHighlightHandles>;
  waterBump: THREE.CanvasTexture;
  interiorGlowMeshes: THREE.Mesh[];
  updateHighlights: (
    selectedLevel: number,
    hoveredLevel: number | null,
    isTwilight: boolean,
  ) => void;
  dispose: () => void;
}

const FLOOR_HEIGHT = 1.05;
const PODIUM_TOP_Y = 2.05;

function createTree(
  variant: 'olive' | 'cypress',
  trunkMat: THREE.Material,
  foliagePrimary: THREE.Material,
  foliageSecondary: THREE.Material,
  shadowMat: THREE.Material,
  seed: number,
): THREE.Group {
  const tree = new THREE.Group();
  if (variant === 'cypress') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.13, 1.3, 7),
      trunkMat,
    );
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    tree.add(trunk);

    [
      { y: 1.7, r: 0.52, h: 1.8 },
      { y: 2.6, r: 0.42, h: 1.6 },
      { y: 3.4, r: 0.28, h: 1.3 },
    ].forEach((t, idx) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(t.r, t.h, 8),
        idx % 2 === 0 ? foliagePrimary : foliageSecondary,
      );
      cone.position.y = t.y;
      cone.rotation.y = seed + idx;
      cone.castShadow = true;
      tree.add(cone);
    });
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.17, 1.4, 7),
      trunkMat,
    );
    trunk.position.y = 0.7;
    trunk.castShadow = true;
    tree.add(trunk);

    [
      { x: 0, y: 1.85, z: 0, s: [1.15, 0.65, 1.1] },
      { x: -0.5, y: 1.65, z: 0.3, s: [0.8, 0.5, 0.8] },
      { x: 0.55, y: 1.7, z: -0.25, s: [0.85, 0.52, 0.8] },
    ].forEach((p, idx) => {
      const crown = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.75, 1),
        idx % 2 === 0 ? foliagePrimary : foliageSecondary,
      );
      crown.position.set(p.x, p.y, p.z);
      crown.scale.set(p.s[0], p.s[1], p.s[2]);
      crown.rotation.y = seed + idx;
      crown.castShadow = true;
      tree.add(crown);
    });
  }

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  tree.add(shadow);

  return tree;
}

export function buildProceduralTowers(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ProceduralTowerResult {
  const root = new THREE.Group();
  const raycastMeshes: THREE.Mesh[] = [];
  const floorHandles = new Map<number, FloorHighlightHandles>();
  const interiorGlowMeshes: THREE.Mesh[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const travertine = createTravertineMaps(maxAnisotropy);
  track(travertine.map);
  track(travertine.bumpMap);

  const cedar = createCedarSlatsMaps(maxAnisotropy, false);
  track(cedar.map);
  track(cedar.bumpMap);

  const basaltMap = track(createBasaltTexture(maxAnisotropy));
  const terrainMap = track(createTerrainTexture(maxAnisotropy));
  const waterBump = track(createWaterBumpTexture(maxAnisotropy));
  const contactShadowTex = track(createContactShadowTexture());

  // Architectural PBR Materials
  const travertineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6dcc9,
      map: travertine.map,
      bumpMap: travertine.bumpMap,
      bumpScale: 0.03,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const basaltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262421,
      map: basaltMap,
      roughness: 0.78,
      metalness: 0.12,
    }),
  );

  const timberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa46d42,
      map: cedar.map,
      bumpMap: cedar.bumpMap,
      bumpScale: 0.032,
      roughness: 0.56,
      metalness: 0.05,
    }),
  );

  const bronzeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x433423,
      roughness: 0.25,
      metalness: 0.88,
      clearcoat: 0.35,
    }),
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xb9d1db,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 0.72,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
    }),
  );

  const waterMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a4957,
      roughness: 0.04,
      metalness: 0.18,
      bumpMap: waterBump,
      bumpScale: 0.04,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
      transparent: true,
      opacity: 0.94,
    }),
  );

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x626b4e,
      map: terrainMap,
      roughness: 0.92,
    }),
  );

  const studioFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcfc7b6,
      roughness: 0.95,
    }),
  );

  const trunkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4b3d30, roughness: 0.9 }),
  );
  const foliageOlive = track(
    new THREE.MeshStandardMaterial({ color: 0x4e603f, roughness: 0.85 }),
  );
  const foliageOliveAlt = track(
    new THREE.MeshStandardMaterial({ color: 0x5f714c, roughness: 0.86 }),
  );
  const foliageCypress = track(
    new THREE.MeshStandardMaterial({ color: 0x31442a, roughness: 0.84 }),
  );
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.76,
    }),
  );

  const lobbyWarmMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: new THREE.Color(0xffb561),
      emissiveIntensity: 2.2,
      roughness: 0.4,
    }),
  );

  // 1. Studio Ground & Landscaped Diorama Site Plinth
  const studioFloorGeo = track(new THREE.CircleGeometry(95, 64));
  studioFloorGeo.rotateX(-Math.PI / 2);
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.position.y = -0.5;
  studioFloor.receiveShadow = true;
  root.add(studioFloor);

  const siteBaseGeo = track(new THREE.BoxGeometry(28, 0.5, 21));
  const siteBase = new THREE.Mesh(siteBaseGeo, basaltMat);
  siteBase.position.set(0, -0.25, 0);
  siteBase.castShadow = true;
  siteBase.receiveShadow = true;
  root.add(siteBase);

  const parkDeckGeo = track(new THREE.BoxGeometry(26.4, 0.35, 19.4));
  const parkDeck = new THREE.Mesh(parkDeckGeo, terrainMat);
  parkDeck.position.set(0, 0.175, 0);
  parkDeck.receiveShadow = true;
  root.add(parkDeck);

  // Arrival Stone Plaza & Reflecting Pool Courtyard
  const plazaGeo = track(new THREE.BoxGeometry(18.5, 0.2, 12.2));
  const plaza = new THREE.Mesh(plazaGeo, travertineMat);
  plaza.position.set(0, 0.42, 0.8);
  plaza.receiveShadow = true;
  root.add(plaza);

  const poolBasinGeo = track(new THREE.BoxGeometry(6.8, 0.14, 7.6));
  const poolBasin = new THREE.Mesh(poolBasinGeo, basaltMat);
  poolBasin.position.set(0, 0.5, 2.2);
  root.add(poolBasin);

  const waterGeo = track(new THREE.PlaneGeometry(6.4, 7.2));
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(0, 0.59, 2.2);
  root.add(waterMesh);

  // 2. Sculpted 2-Story Arrival Podium & Wellness Amenity Wing (Levels 1-2)
  const podiumGeo = track(new THREE.BoxGeometry(18.4, 1.55, 8.6));
  const podium = new THREE.Mesh(podiumGeo, travertineMat);
  podium.position.set(0, 1.28, -2.0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  root.add(podium);

  const podiumLobbyGlowGeo = track(new THREE.BoxGeometry(17.6, 0.95, 8.75));
  const podiumLobbyGlow = new THREE.Mesh(podiumLobbyGlowGeo, lobbyWarmMat);
  podiumLobbyGlow.position.set(0, 1.15, -2.0);
  root.add(podiumLobbyGlow);
  interiorGlowMeshes.push(podiumLobbyGlow);

  // Podium Colonnade Piers
  for (let i = -8.4; i <= 8.4; i += 2.1) {
    const pierGeo = track(new THREE.BoxGeometry(0.28, 1.65, 0.4));
    const pier = new THREE.Mesh(pierGeo, bronzeMat);
    pier.position.set(i, 1.32, 2.4);
    pier.castShadow = true;
    root.add(pier);
  }

  // Shared Floor Geometries for Towers
  const towerSlabGeo = track(new THREE.BoxGeometry(6.6, 0.22, 6.2));
  const towerGlassGeo = track(new THREE.BoxGeometry(5.9, FLOOR_HEIGHT - 0.24, 5.5));
  const towerCoreGeo = track(new THREE.BoxGeometry(2.6, FLOOR_HEIGHT - 0.2, 2.5));
  const towerBalconyGeo = track(new THREE.BoxGeometry(7.0, 0.12, 6.6));
  const towerSoffitGeo = track(new THREE.BoxGeometry(6.3, 0.06, 5.9));
  const hitBoxGeo = track(new THREE.BoxGeometry(7.3, FLOOR_HEIGHT, 6.9));

  // Build Residential Levels 3..14 across Twin Towers:
  // North Tower (x = -4.6, Levels 3..14), South Tower (x = +4.6, Levels 3..12)
  const northX = -4.6;
  const southX = 4.6;
  const towerZ = -2.0;

  for (let level = 3; level <= 14; level++) {
    const idx = level - 3;
    const yBase = PODIUM_TOP_Y + idx * FLOOR_HEIGHT;
    const yCenter = yBase + FLOOR_HEIGHT * 0.5;

    // Dedicated emissive material per level so selected/hovered floor lights up cleanly
    const floorGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd9cbb4,
        emissive: new THREE.Color(0xffb45c),
        emissiveIntensity: 0.12,
        roughness: 0.45,
        metalness: 0.1,
      }),
    );

    const hitMat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );

    const floorMeshes: THREE.Mesh[] = [];
    const towersAtLevel = level <= 12 ? [northX, southX] : [northX];

    towersAtLevel.forEach((tx) => {
      const setbackScale = level >= 13 ? 0.88 : 1.0;

      // Floor Edge Slab (Lights up on hover / selection!)
      const slab = new THREE.Mesh(towerSlabGeo, floorGlowMat);
      slab.position.set(tx, yBase + 0.11, towerZ);
      slab.scale.set(setbackScale, 1, setbackScale);
      slab.castShadow = true;
      slab.receiveShadow = true;
      root.add(slab);
      floorMeshes.push(slab);

      // Wrap Balcony Tray
      const balcony = new THREE.Mesh(towerBalconyGeo, travertineMat);
      balcony.position.set(tx, yBase + 0.06, towerZ);
      balcony.scale.set(setbackScale, 1, setbackScale);
      balcony.castShadow = true;
      balcony.receiveShadow = true;
      root.add(balcony);

      // Oak Ceiling Soffit
      const soffit = new THREE.Mesh(towerSoffitGeo, timberMat);
      soffit.position.set(tx, yBase + FLOOR_HEIGHT - 0.04, towerZ);
      soffit.scale.set(setbackScale, 1, setbackScale);
      root.add(soffit);

      // Recessed Interior Illuminated Core (creates realistic depth behind glass)
      const core = new THREE.Mesh(towerCoreGeo, floorGlowMat);
      core.position.set(tx, yCenter, towerZ);
      core.scale.set(setbackScale, 1, setbackScale);
      root.add(core);
      floorMeshes.push(core);

      // Curtain-Wall Glazing Envelope
      const glass = new THREE.Mesh(towerGlassGeo, glassMat);
      glass.position.set(tx, yCenter + 0.04, towerZ);
      glass.scale.set(setbackScale, 1, setbackScale);
      root.add(glass);

      // Raycast Hit Box per Tower Floor (clean pointer target)
      const hitMesh = new THREE.Mesh(hitBoxGeo, hitMat);
      hitMesh.position.set(tx, yCenter, towerZ);
      hitMesh.scale.set(setbackScale, 1, setbackScale);
      hitMesh.userData.level = level;
      root.add(hitMesh);
      raycastMeshes.push(hitMesh);
    });

    floorHandles.set(level, {
      meshes: floorMeshes,
      material: floorGlowMat,
      yCenter,
    });
  }

  // Architectural Vertical Bronze Fins & Structural Piers on Both Towers
  const addTowerVerticalFins = (tx: number, maxLevel: number) => {
    const height = (maxLevel - 2) * FLOOR_HEIGHT;
    const yMid = PODIUM_TOP_Y + height / 2;

    const pierGeo = track(new THREE.BoxGeometry(0.42, height + 0.3, 0.42));
    [
      [-3.15, -2.95],
      [3.15, -2.95],
      [-3.15, 2.95],
      [3.15, 2.95],
    ].forEach(([dx, dz]) => {
      const pier = new THREE.Mesh(pierGeo, travertineMat);
      pier.position.set(tx + dx, yMid, towerZ + dz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      root.add(pier);
    });

    // Bronze vertical mullions
    const mullionGeo = track(new THREE.BoxGeometry(0.08, height, 0.08));
    [-1.95, 0, 1.95].forEach((dx) => {
      [-2.82, 2.82].forEach((dz) => {
        const mullion = new THREE.Mesh(mullionGeo, bronzeMat);
        mullion.position.set(tx + dx, yMid, towerZ + dz);
        root.add(mullion);
      });
    });

    // Crown Pergola Cap
    const crownCapGeo = track(new THREE.BoxGeometry(6.8, 0.34, 6.4));
    const crownCap = new THREE.Mesh(crownCapGeo, bronzeMat);
    crownCap.position.set(tx, PODIUM_TOP_Y + height + 0.16, towerZ);
    crownCap.scale.set(maxLevel >= 13 ? 0.9 : 1, 1, maxLevel >= 13 ? 0.9 : 1);
    crownCap.castShadow = true;
    root.add(crownCap);
  };

  addTowerVerticalFins(northX, 14);
  addTowerVerticalFins(southX, 12);

  // Level 6 Skybridge Connecting North & South Towers
  const skybridgeY = PODIUM_TOP_Y + (6 - 3) * FLOOR_HEIGHT;
  const bridgeFrameGeo = track(new THREE.BoxGeometry(3.2, 0.24, 3.2));
  const bridgeFloor = new THREE.Mesh(bridgeFrameGeo, travertineMat);
  bridgeFloor.position.set(0, skybridgeY + 0.1, towerZ);
  bridgeFloor.castShadow = true;
  root.add(bridgeFloor);

  const bridgeRoof = new THREE.Mesh(bridgeFrameGeo, bronzeMat);
  bridgeRoof.position.set(0, skybridgeY + FLOOR_HEIGHT, towerZ);
  bridgeRoof.castShadow = true;
  root.add(bridgeRoof);

  const bridgeGlassGeo = track(new THREE.BoxGeometry(3.1, FLOOR_HEIGHT - 0.2, 2.7));
  const bridgeGlass = new THREE.Mesh(bridgeGlassGeo, glassMat);
  bridgeGlass.position.set(0, skybridgeY + FLOOR_HEIGHT * 0.55, towerZ);
  root.add(bridgeGlass);

  // 3. Landscaped Park Trees Around Site Perimeter
  const treeSpecs: Array<{
    variant: 'olive' | 'cypress';
    x: number;
    z: number;
    scale: number;
    seed: number;
  }> = [
    { variant: 'olive', x: -10.5, z: 5.8, scale: 1.05, seed: 0.4 },
    { variant: 'olive', x: 10.6, z: 5.5, scale: 1.0, seed: 1.7 },
    { variant: 'cypress', x: -11.2, z: -5.2, scale: 1.25, seed: 0.8 },
    { variant: 'cypress', x: -9.8, z: -7.2, scale: 1.1, seed: 1.9 },
    { variant: 'cypress', x: 11.1, z: -5.0, scale: 1.2, seed: 2.3 },
    { variant: 'cypress', x: 9.7, z: -7.1, scale: 1.08, seed: 3.2 },
    { variant: 'olive', x: -5.5, z: 6.4, scale: 0.92, seed: 2.6 },
    { variant: 'olive', x: 5.8, z: 6.2, scale: 0.95, seed: 3.9 },
  ];

  treeSpecs.forEach((spec) => {
    const t = createTree(
      spec.variant,
      trunkMat,
      spec.variant === 'cypress' ? foliageCypress : foliageOlive,
      spec.variant === 'cypress' ? foliageCypress : foliageOliveAlt,
      contactShadowMat,
      spec.seed,
    );
    t.position.set(spec.x, 0.35, spec.z);
    t.scale.setScalar(spec.scale);
    t.traverse((child) => {
      if (child instanceof THREE.Mesh) track(child.geometry);
    });
    root.add(t);
  });

  // Update Floor Highlight State smoothly
  const updateHighlights = (
    selectedLevel: number,
    hoveredLevel: number | null,
    isTwilight: boolean,
  ) => {
    floorHandles.forEach((handle, level) => {
      const isSelected = level === selectedLevel;
      const isHovered = level === hoveredLevel && !isSelected;

      if (isSelected) {
        handle.material.color.setHex(0xffe1b0);
        handle.material.emissive.setHex(0xffab4a);
        handle.material.emissiveIntensity = isTwilight ? 2.8 : 2.1;
      } else if (isHovered) {
        handle.material.color.setHex(0xf7e7cc);
        handle.material.emissive.setHex(0xffc375);
        handle.material.emissiveIntensity = isTwilight ? 1.4 : 1.05;
      } else {
        handle.material.color.setHex(0xd9cbb4);
        handle.material.emissive.setHex(0xffb45c);
        handle.material.emissiveIntensity = isTwilight ? 0.42 : 0.08;
      }
    });

    lobbyWarmMat.emissiveIntensity = isTwilight ? 2.6 : 0.75;
  };

  const dispose = () => {
    disposables.forEach((d) => {
      try {
        d.dispose();
      } catch {
        // Ignore
      }
    });
  };

  return {
    root,
    raycastMeshes,
    floorHandles,
    waterBump,
    interiorGlowMeshes,
    updateHighlights,
    dispose,
  };
}
