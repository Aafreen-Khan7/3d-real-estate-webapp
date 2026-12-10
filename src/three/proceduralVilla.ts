import * as THREE from 'three';
import {
  createBasaltTexture,
  createCedarSlatsMaps,
  createContactShadowTexture,
  createTerrainTexture,
  createTravertineMaps,
  createWaterBumpTexture,
} from './textures';
import type { VillaArchitecturePreset } from '../data/properties';

export interface VillaHotspotAnchor {
  id: string;
  code: string;
  label: string;
  detail: string;
  worldPos: THREE.Vector3;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface ProceduralVillaResult {
  root: THREE.Group;
  upperFloorGroup: THREE.Group;
  roofGroup: THREE.Group;
  waterMesh: THREE.Mesh;
  waterBump: THREE.CanvasTexture;
  interiorGlowMeshes: THREE.Mesh[];
  hotspots: VillaHotspotAnchor[];
  dispose: () => void;
}

function createRoundedPlinthGeometry(
  width: number,
  depth: number,
  height: number,
  bevel = 0.05,
): THREE.ExtrudeGeometry {
  const hw = width / 2 - bevel;
  const hd = depth / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  return geo;
}

function createArchitecturalTree(
  variant: 'olive' | 'cypress',
  trunkMat: THREE.Material,
  foliagePrimaryMat: THREE.Material,
  foliageSecondaryMat: THREE.Material,
  shadowMat: THREE.Material,
  seed: number,
): THREE.Group {
  const tree = new THREE.Group();

  if (variant === 'cypress') {
    const trunkGeo = new THREE.CylinderGeometry(0.07, 0.16, 1.5, 8);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    tree.add(trunk);

    const tiers = [
      { y: 1.95, r: 0.62, h: 2.1, mat: foliagePrimaryMat },
      { y: 2.95, r: 0.54, h: 1.95, mat: foliageSecondaryMat },
      { y: 3.9, r: 0.42, h: 1.7, mat: foliagePrimaryMat },
      { y: 4.7, r: 0.28, h: 1.4, mat: foliageSecondaryMat },
      { y: 5.3, r: 0.14, h: 1.0, mat: foliagePrimaryMat },
    ];
    tiers.forEach((t, idx) => {
      const geo = new THREE.ConeGeometry(t.r, t.h, 10);
      const mesh = new THREE.Mesh(geo, t.mat);
      mesh.position.set(
        Math.sin(seed + idx) * 0.03,
        t.y,
        Math.cos(seed + idx) * 0.03,
      );
      mesh.rotation.y = seed + idx * 0.8;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      tree.add(mesh);
    });
  } else {
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.sin(seed) * 0.12, 0.8, Math.cos(seed) * 0.1),
      new THREE.Vector3(Math.sin(seed) * 0.06, 1.65, -Math.cos(seed) * 0.08),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 10, 0.16, 8, false);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const limbs = [
      { end: [-0.72, 2.25, 0.42], r: 0.075 },
      { end: [0.76, 2.3, -0.36], r: 0.08 },
      { end: [0.15, 2.55, 0.65], r: 0.065 },
    ];
    limbs.forEach((limb, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.4, 0),
        new THREE.Vector3(limb.end[0] * 0.45, 1.85, limb.end[2] * 0.45),
        new THREE.Vector3(limb.end[0], limb.end[1], limb.end[2]),
      ]);
      const limbGeo = new THREE.TubeGeometry(curve, 8, limb.r, 7, false);
      const limbMesh = new THREE.Mesh(limbGeo, trunkMat);
      limbMesh.castShadow = true;
      limbMesh.rotation.y = idx * 0.05;
      tree.add(limbMesh);
    });

    const puffs = [
      { x: 0, y: 2.65, z: 0, sx: 1.32, sy: 0.76, sz: 1.24, alt: false },
      { x: -0.78, y: 2.32, z: 0.44, sx: 0.96, sy: 0.64, sz: 0.92, alt: true },
      { x: 0.82, y: 2.38, z: -0.38, sx: 0.98, sy: 0.66, sz: 0.95, alt: false },
      { x: 0.2, y: 2.75, z: 0.68, sx: 0.88, sy: 0.58, sz: 0.86, alt: true },
      { x: -0.32, y: 2.68, z: -0.62, sx: 0.86, sy: 0.56, sz: 0.84, alt: false },
      { x: 0.42, y: 2.95, z: 0.12, sx: 0.78, sy: 0.5, sz: 0.76, alt: true },
      { x: -0.45, y: 2.9, z: 0.08, sx: 0.74, sy: 0.48, sz: 0.72, alt: false },
    ];
    puffs.forEach((p, idx) => {
      const geo = new THREE.IcosahedronGeometry(0.82, 1);
      const mesh = new THREE.Mesh(
        geo,
        p.alt ? foliageSecondaryMat : foliagePrimaryMat,
      );
      mesh.position.set(p.x, p.y, p.z);
      mesh.scale.set(p.sx, p.sy, p.sz);
      mesh.rotation.set(idx * 0.2, seed + idx * 1.15, idx * 0.15);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      tree.add(mesh);
    });
  }

  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.025;
  tree.add(shadowPlane);

  return tree;
}

function createFireBowl(bronzeMat: THREE.Material, emberMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.64, 0.36),
    new THREE.Vector2(0.58, 0.4),
    new THREE.Vector2(0.28, 0.24),
    new THREE.Vector2(0.01, 0.24),
  ];
  const bowlGeo = new THREE.LatheGeometry(points, 28);
  const bowl = new THREE.Mesh(bowlGeo, bronzeMat);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);

  const emberGeo = new THREE.CylinderGeometry(0.34, 0.24, 0.08, 18);
  const ember = new THREE.Mesh(emberGeo, emberMat);
  ember.position.y = 0.26;
  group.add(ember);

  return group;
}

export function buildProceduralVilla(
  preset: VillaArchitecturePreset,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ProceduralVillaResult {
  const root = new THREE.Group();
  const upperFloorGroup = new THREE.Group();
  const roofGroup = new THREE.Group();
  const interiorGlowMeshes: THREE.Mesh[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Procedural Textures & Bump Maps
  const travertine = createTravertineMaps(maxAnisotropy);
  track(travertine.map);
  track(travertine.bumpMap);

  const cedar = createCedarSlatsMaps(maxAnisotropy, preset === 'kuro');
  track(cedar.map);
  track(cedar.bumpMap);

  const basaltMap = track(createBasaltTexture(maxAnisotropy));
  const terrainMap = track(createTerrainTexture(maxAnisotropy));
  const waterBump = track(createWaterBumpTexture(maxAnisotropy));
  const contactShadowTex = track(createContactShadowTexture());

  // Calibrated PBR Materials (High architectural contrast)
  const travertineMat = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'celeste' ? 0xefe7d8 : 0xe5dac7,
      map: travertine.map,
      bumpMap: travertine.bumpMap,
      bumpScale: 0.035,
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

  const oakInteriorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb68a5c,
      roughness: 0.56,
      metalness: 0.04,
    }),
  );

  const linenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe8e1d4,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const timberMat = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'kuro' ? 0x201e1b : 0xa36c42,
      map: cedar.map,
      bumpMap: cedar.bumpMap,
      bumpScale: 0.04,
      roughness: preset === 'kuro' ? 0.68 : 0.55,
      metalness: 0.05,
    }),
  );

  const bronzeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: preset === 'kuro' ? 0x1e1d1b : 0x423322,
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.35,
    }),
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2d8df,
      roughness: 0.05,
      metalness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.9,
      ior: 1.52,
      thickness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),
  );

  const waterMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a4957,
      roughness: 0.04,
      metalness: 0.18,
      bumpMap: waterBump,
      bumpScale: 0.045,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.9,
      transparent: true,
      opacity: 0.94,
    }),
  );

  // HDR emissive architectural accents (only emissives > threshold 1.85 trigger UnrealBloom)
  const interiorWarmMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d6,
      emissive: new THREE.Color(0xffb866),
      emissiveIntensity: 2.4,
      roughness: 0.35,
    }),
  );

  const emberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffa65c,
      emissive: new THREE.Color(0xff7824),
      emissiveIntensity: 3.4,
      roughness: 0.3,
    }),
  );

  const terrainMat = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'kuro' ? 0x565f50 : 0x677052,
      map: terrainMap,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const trunkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b3d30,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const foliageOlivePrimary = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'kuro' ? 0x314233 : 0x4f613f,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const foliageOliveSecondary = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'kuro' ? 0x3f5241 : 0x61724e,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const foliageCypressMat = track(
    new THREE.MeshStandardMaterial({
      color: preset === 'kuro' ? 0x223026 : 0x32452b,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
  );

  // 1. Sculptural Architectural Diorama Island Base + Studio Ground Plane
  const studioFloorGeo = track(new THREE.CircleGeometry(85, 64));
  studioFloorGeo.rotateX(-Math.PI / 2);
  const studioFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd1c9b9,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.position.y = -0.62;
  studioFloor.receiveShadow = true;
  root.add(studioFloor);

  // Sculpted Architectural Site Island (3 contoured strata layers like a museum maquette)
  const islandStrata1Geo = track(createRoundedPlinthGeometry(28.5, 22.5, 0.34, 0.12));
  const islandStrata1 = new THREE.Mesh(islandStrata1Geo, basaltMat);
  islandStrata1.position.set(0, -0.62, -0.5);
  islandStrata1.castShadow = true;
  islandStrata1.receiveShadow = true;
  root.add(islandStrata1);

  const islandStrata2Geo = track(createRoundedPlinthGeometry(26.5, 20.5, 0.3, 0.1));
  const islandStrata2 = new THREE.Mesh(islandStrata2Geo, terrainMat);
  islandStrata2.position.set(0, -0.28, -0.5);
  islandStrata2.castShadow = true;
  islandStrata2.receiveShadow = true;
  root.add(islandStrata2);

  // Subtle architectural site grid framing on the studio floor
  const dioramaShadowGeo = track(new THREE.PlaneGeometry(34, 28));
  const dioramaShadow = new THREE.Mesh(dioramaShadowGeo, contactShadowMat);
  dioramaShadow.rotation.x = -Math.PI / 2;
  dioramaShadow.position.set(0, -0.6, -0.5);
  root.add(dioramaShadow);

  // 2. Stepped Travertine & Basalt Villa Plinth
  const lowerRetainingGeo = track(createRoundedPlinthGeometry(17.8, 12.4, 0.42, 0.05));
  const lowerRetaining = new THREE.Mesh(lowerRetainingGeo, basaltMat);
  lowerRetaining.position.set(0, 0, 0);
  lowerRetaining.castShadow = true;
  lowerRetaining.receiveShadow = true;
  root.add(lowerRetaining);

  const mainPlinthGeo = track(createRoundedPlinthGeometry(16.8, 11.5, 0.36, 0.04));
  const mainPlinth = new THREE.Mesh(mainPlinthGeo, travertineMat);
  mainPlinth.position.set(0, 0.42, 0);
  mainPlinth.castShadow = true;
  mainPlinth.receiveShadow = true;
  root.add(mainPlinth);

  const livingTerraceGeo = track(createRoundedPlinthGeometry(13.5, 8.2, 0.22, 0.04));
  const livingTerrace = new THREE.Mesh(livingTerraceGeo, travertineMat);
  livingTerrace.position.set(-0.6, 0.78, -1.0);
  livingTerrace.castShadow = true;
  livingTerrace.receiveShadow = true;
  root.add(livingTerrace);

  // Entry Steps & Garden Stepping Pads
  for (let s = 0; s < 4; s++) {
    const stepGeo = track(new THREE.BoxGeometry(3.4, 0.19, 0.48));
    const step = new THREE.Mesh(stepGeo, travertineMat);
    step.position.set(-5.8, 0.1 + s * 0.19, 6.75 - s * 0.42);
    step.castShadow = true;
    step.receiveShadow = true;
    root.add(step);
  }

  for (let p = 0; p < 4; p++) {
    const padGeo = track(new THREE.BoxGeometry(1.55, 0.07, 0.76));
    const pad = new THREE.Mesh(padGeo, travertineMat);
    pad.position.set(-5.8, 0.035, 7.65 + p * 1.05);
    pad.receiveShadow = true;
    root.add(pad);
  }

  // 3. Infinity Reflecting Pool + Knife-Edge Waterfall Lip + Submerged Glow
  const poolBasinGeo = track(new THREE.BoxGeometry(8.9, 0.42, 3.45));
  const poolBasin = new THREE.Mesh(poolBasinGeo, basaltMat);
  poolBasin.position.set(3.1, 0.56, 3.65);
  poolBasin.receiveShadow = true;
  root.add(poolBasin);

  const poolCopingGeo = track(new THREE.BoxGeometry(9.1, 0.08, 0.28));
  const poolCoping = new THREE.Mesh(poolCopingGeo, travertineMat);
  poolCoping.position.set(3.1, 0.8, 1.92);
  poolCoping.receiveShadow = true;
  root.add(poolCoping);

  const waterGeo = track(new THREE.PlaneGeometry(8.45, 3.1, 1, 1));
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(3.1, 0.78, 3.68);
  waterMesh.receiveShadow = true;
  root.add(waterMesh);

  // Overflow waterfall veil along front infinity edge
  const waterfallGeo = track(new THREE.PlaneGeometry(8.45, 0.74));
  const waterfall = new THREE.Mesh(waterfallGeo, waterMat);
  waterfall.position.set(3.1, 0.41, 5.38);
  root.add(waterfall);

  const poolStripGeo = track(new THREE.BoxGeometry(7.2, 0.04, 0.06));
  const poolStrip = new THREE.Mesh(poolStripGeo, interiorWarmMat);
  poolStrip.position.set(3.1, 0.68, 2.2);
  root.add(poolStrip);
  interiorGlowMeshes.push(poolStrip);

  // 4. Ground Floor Living Pavilion (Exposed on Exploded Cutaway!)
  const backPierGeo = track(new THREE.BoxGeometry(7.6, 3.25, 0.65));
  const backPier = new THREE.Mesh(backPierGeo, travertineMat);
  backPier.position.set(-2.2, 2.62, -4.2);
  backPier.castShadow = true;
  backPier.receiveShadow = true;
  root.add(backPier);

  // Monolithic Fireplace Spine
  const chimneyGeo = track(
    new THREE.BoxGeometry(1.65, preset === 'kuro' ? 7.6 : 7.2, 1.5),
  );
  const chimney = new THREE.Mesh(chimneyGeo, travertineMat);
  chimney.position.set(1.9, 1.0 + (preset === 'kuro' ? 3.8 : 3.6), -3.25);
  chimney.castShadow = true;
  chimney.receiveShadow = true;
  root.add(chimney);

  const hearthGlowGeo = track(new THREE.BoxGeometry(1.15, 0.28, 0.16));
  const hearthGlow = new THREE.Mesh(hearthGlowGeo, emberMat);
  hearthGlow.position.set(1.9, 1.55, -2.48);
  root.add(hearthGlow);
  interiorGlowMeshes.push(hearthGlow);

  const sideShearGeo = track(new THREE.BoxGeometry(0.68, 3.25, 5.5));
  const sideShear = new THREE.Mesh(sideShearGeo, travertineMat);
  sideShear.position.set(-6.15, 2.62, -1.65);
  sideShear.castShadow = true;
  sideShear.receiveShadow = true;
  root.add(sideShear);

  // Interior White Oak Floor + Sculptural Floating Staircase + Furniture
  const interiorFloorGeo = track(new THREE.BoxGeometry(10.8, 0.08, 4.9));
  const interiorFloor = new THREE.Mesh(interiorFloorGeo, oakInteriorMat);
  interiorFloor.position.set(-0.6, 1.04, -1.65);
  interiorFloor.receiveShadow = true;
  root.add(interiorFloor);

  // Floating Cantilevered Architectural Stair Treads along West Wall
  for (let st = 0; st < 9; st++) {
    const treadGeo = track(new THREE.BoxGeometry(1.15, 0.08, 0.34));
    const tread = new THREE.Mesh(treadGeo, oakInteriorMat);
    tread.position.set(-5.15, 1.32 + st * 0.31, -3.5 + st * 0.36);
    tread.castShadow = true;
    root.add(tread);
  }

  // Interior Lounge Sectional, Kitchen Island & Dining Table
  const sofaBaseGeo = track(new THREE.BoxGeometry(2.8, 0.42, 1.05));
  const sofaBase = new THREE.Mesh(sofaBaseGeo, linenMat);
  sofaBase.position.set(-2.5, 1.28, -1.55);
  sofaBase.castShadow = true;
  root.add(sofaBase);

  const sofaBackGeo = track(new THREE.BoxGeometry(2.8, 0.34, 0.22));
  const sofaBack = new THREE.Mesh(sofaBackGeo, linenMat);
  sofaBack.position.set(-2.5, 1.58, -1.96);
  root.add(sofaBack);

  const coffeeTableGeo = track(new THREE.BoxGeometry(1.3, 0.16, 0.72));
  const coffeeTable = new THREE.Mesh(coffeeTableGeo, basaltMat);
  coffeeTable.position.set(-2.5, 1.15, -0.5);
  root.add(coffeeTable);

  // Kitchen Travertine Monolith Island
  const islandGeo = track(new THREE.BoxGeometry(2.6, 0.9, 1.0));
  const kitchenIsland = new THREE.Mesh(islandGeo, travertineMat);
  kitchenIsland.position.set(-0.2, 1.5, -3.1);
  kitchenIsland.castShadow = true;
  root.add(kitchenIsland);

  const diningTopGeo = track(new THREE.BoxGeometry(2.3, 0.08, 1.05));
  const diningTop = new THREE.Mesh(diningTopGeo, oakInteriorMat);
  diningTop.position.set(1.9, 1.76, -0.95);
  diningTop.castShadow = true;
  root.add(diningTop);

  // Linear glowing architectural wall cove along back pier
  const coveStripGeo = track(new THREE.BoxGeometry(6.8, 0.06, 0.06));
  const coveStrip = new THREE.Mesh(coveStripGeo, interiorWarmMat);
  coveStrip.position.set(-2.2, 3.85, -3.84);
  root.add(coveStrip);
  interiorGlowMeshes.push(coveStrip);

  // Ground Curtain Glass & Bronze Mullions
  const glassFrontGeo = track(new THREE.BoxGeometry(10.5, 2.98, 0.06));
  const glassFront = new THREE.Mesh(glassFrontGeo, glassMat);
  glassFront.position.set(-0.6, 2.55, 0.85);
  glassFront.renderOrder = 2;
  root.add(glassFront);

  const glassSideGeo = track(new THREE.BoxGeometry(0.06, 2.98, 4.95));
  const glassSide = new THREE.Mesh(glassSideGeo, glassMat);
  glassSide.position.set(4.65, 2.55, -1.65);
  glassSide.renderOrder = 2;
  root.add(glassSide);

  for (let m = -5.7; m <= 4.7; m += 2.6) {
    const mullionGeo = track(new THREE.BoxGeometry(0.09, 3.06, 0.12));
    const mullion = new THREE.Mesh(mullionGeo, bronzeMat);
    mullion.position.set(m, 2.56, 0.86);
    mullion.castShadow = true;
    root.add(mullion);
  }

  // Frameless Glass Terrace Guardrail Overlooking Garden
  const lowerRailGeo = track(new THREE.BoxGeometry(6.4, 0.85, 0.05));
  const lowerRail = new THREE.Mesh(lowerRailGeo, glassMat);
  lowerRail.position.set(-2.6, 1.24, 5.55);
  lowerRail.renderOrder = 3;
  root.add(lowerRail);

  // 5. Upper Floor Group (Separates smoothly upward on Exploded View!)
  root.add(upperFloorGroup);

  const midSlabGeo = track(createRoundedPlinthGeometry(12.5, 6.4, 0.34, 0.04));
  const midSlab = new THREE.Mesh(midSlabGeo, travertineMat);
  midSlab.position.set(-0.2, 4.1, -1.55);
  midSlab.castShadow = true;
  midSlab.receiveShadow = true;
  upperFloorGroup.add(midSlab);

  const soffitGeo = track(new THREE.BoxGeometry(11.9, 0.05, 5.8));
  const soffit = new THREE.Mesh(soffitGeo, timberMat);
  soffit.position.set(-0.2, 4.08, -1.55);
  upperFloorGroup.add(soffit);

  const bronzeTrimGeo = track(new THREE.BoxGeometry(12.56, 0.12, 6.46));
  const bronzeTrim = new THREE.Mesh(bronzeTrimGeo, bronzeMat);
  bronzeTrim.position.set(-0.2, 4.26, -1.55);
  upperFloorGroup.add(bronzeTrim);

  // Upper Suite Interior Bed & Sculptural Tub (visible in cutaway/glass!)
  const bedFrameGeo = track(new THREE.BoxGeometry(2.1, 0.36, 2.3));
  const bedFrame = new THREE.Mesh(bedFrameGeo, linenMat);
  bedFrame.position.set(0.9, 4.62, -1.35);
  upperFloorGroup.add(bedFrame);

  const glowCeilingGeo = track(new THREE.PlaneGeometry(9.8, 4.2));
  const glowCeiling = new THREE.Mesh(glowCeilingGeo, interiorWarmMat);
  glowCeiling.rotation.x = Math.PI / 2;
  glowCeiling.position.set(-0.6, 4.05, -1.65);
  upperFloorGroup.add(glowCeiling);
  interiorGlowMeshes.push(glowCeiling);

  // Two bronze pendant lights hanging from upper slab soffit
  [-0.5, 0.5].forEach((dx) => {
    const rodGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6));
    const rod = new THREE.Mesh(rodGeo, bronzeMat);
    rod.position.set(1.9 + dx, 3.45, -0.95);
    upperFloorGroup.add(rod);

    const shadeGeo = track(new THREE.SphereGeometry(0.16, 12, 10));
    const shade = new THREE.Mesh(shadeGeo, interiorWarmMat);
    shade.position.set(1.9 + dx, 2.86, -0.95);
    upperFloorGroup.add(shade);
    interiorGlowMeshes.push(shade);
  });

  // Upper Volume Architecture per Preset
  if (preset === 'solstice') {
    const upperCedarBoxGeo = track(new THREE.BoxGeometry(8.0, 2.7, 4.65));
    const upperCedarBox = new THREE.Mesh(upperCedarBoxGeo, timberMat);
    upperCedarBox.position.set(-1.6, 5.78, -1.15);
    upperCedarBox.castShadow = true;
    upperCedarBox.receiveShadow = true;
    upperFloorGroup.add(upperCedarBox);

    const upperGlassGeo = track(new THREE.BoxGeometry(4.5, 2.2, 4.74));
    const upperGlass = new THREE.Mesh(upperGlassGeo, glassMat);
    upperGlass.position.set(1.2, 5.75, -1.13);
    upperGlass.renderOrder = 3;
    upperFloorGroup.add(upperGlass);

    const finGeo = track(new THREE.BoxGeometry(0.07, 2.7, 0.22));
    const finCount = 22;
    const fins = new THREE.InstancedMesh(finGeo, timberMat, finCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < finCount; i++) {
      dummy.position.set(-5.45 + i * 0.24, 5.78, 1.24);
      dummy.updateMatrix();
      fins.setMatrixAt(i, dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
    fins.computeBoundingSphere();
    fins.castShadow = true;
    upperFloorGroup.add(fins);
  } else if (preset === 'kuro') {
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-4.9, 0);
    gableShape.lineTo(4.9, 0);
    gableShape.lineTo(4.9, 1.85);
    gableShape.lineTo(0.85, 3.6);
    gableShape.lineTo(-4.9, 2.05);
    gableShape.closePath();

    const alpineVolGeo = track(
      new THREE.ExtrudeGeometry(gableShape, {
        depth: 4.9,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      }),
    );
    alpineVolGeo.translate(0, 0, -2.45);
    const alpineVol = new THREE.Mesh(alpineVolGeo, timberMat);
    alpineVol.position.set(-0.4, 4.44, -1.45);
    alpineVol.castShadow = true;
    alpineVol.receiveShadow = true;
    upperFloorGroup.add(alpineVol);

    const alpineGlassGeo = track(new THREE.BoxGeometry(4.3, 1.95, 5.0));
    const alpineGlass = new THREE.Mesh(alpineGlassGeo, glassMat);
    alpineGlass.position.set(0.65, 5.45, -1.45);
    alpineGlass.renderOrder = 3;
    upperFloorGroup.add(alpineGlass);
  } else {
    const secondTierGeo = track(new THREE.BoxGeometry(6.6, 2.55, 4.45));
    const secondTier = new THREE.Mesh(secondTierGeo, travertineMat);
    secondTier.position.set(-2.2, 5.7, -1.65);
    secondTier.castShadow = true;
    secondTier.receiveShadow = true;
    upperFloorGroup.add(secondTier);

    const belvedereGlassGeo = track(new THREE.BoxGeometry(4.6, 2.35, 3.85));
    const belvedereGlass = new THREE.Mesh(belvedereGlassGeo, glassMat);
    belvedereGlass.position.set(2.4, 5.62, -1.65);
    belvedereGlass.renderOrder = 3;
    upperFloorGroup.add(belvedereGlass);

    const railGlassGeo = track(new THREE.BoxGeometry(5.8, 0.95, 0.05));
    const railGlass = new THREE.Mesh(railGlassGeo, glassMat);
    railGlass.position.set(2.5, 4.92, 1.52);
    railGlass.renderOrder = 3;
    upperFloorGroup.add(railGlass);
  }

  // 6. Roof & Pergola Canopy Group (Lifts highest on Exploded View!)
  root.add(roofGroup);

  if (preset === 'solstice') {
    const upperGlowGeo = track(new THREE.PlaneGeometry(3.8, 3.8));
    const upperGlow = new THREE.Mesh(upperGlowGeo, interiorWarmMat);
    upperGlow.rotation.x = Math.PI / 2;
    upperGlow.position.set(1.2, 6.75, -1.15);
    roofGroup.add(upperGlow);
    interiorGlowMeshes.push(upperGlow);

    const roofGeo = track(createRoundedPlinthGeometry(9.9, 5.7, 0.28, 0.04));
    const roof = new THREE.Mesh(roofGeo, bronzeMat);
    roof.position.set(-0.5, 7.12, -1.15);
    roof.castShadow = true;
    roofGroup.add(roof);

    const upperSoffitGeo = track(new THREE.BoxGeometry(9.4, 0.04, 5.2));
    const upperSoffit = new THREE.Mesh(upperSoffitGeo, timberMat);
    upperSoffit.position.set(-0.5, 7.1, -1.15);
    roofGroup.add(upperSoffit);
  } else if (preset === 'kuro') {
    const roofPlate1Geo = track(new THREE.BoxGeometry(6.4, 0.18, 5.5));
    const roofPlate1 = new THREE.Mesh(roofPlate1Geo, bronzeMat);
    roofPlate1.position.set(-2.35, 7.28, -1.45);
    roofPlate1.rotation.z = 0.26;
    roofPlate1.castShadow = true;
    roofGroup.add(roofPlate1);

    const roofPlate2Geo = track(new THREE.BoxGeometry(4.7, 0.18, 5.5));
    const roofPlate2 = new THREE.Mesh(roofPlate2Geo, bronzeMat);
    roofPlate2.position.set(2.45, 7.15, -1.45);
    roofPlate2.rotation.z = -0.39;
    roofPlate2.castShadow = true;
    roofGroup.add(roofPlate2);
  } else {
    const belvedereRoofGeo = track(createRoundedPlinthGeometry(11.6, 5.5, 0.24, 0.04));
    const belvedereRoof = new THREE.Mesh(belvedereRoofGeo, travertineMat);
    belvedereRoof.position.set(-0.2, 6.95, -1.65);
    belvedereRoof.castShadow = true;
    roofGroup.add(belvedereRoof);
  }

  // Architectural Bronze Pergola (belongs to lower terrace)
  const pergolaBeamGeo = track(new THREE.BoxGeometry(4.8, 0.14, 0.14));
  const pergolaBeam = new THREE.Mesh(pergolaBeamGeo, bronzeMat);
  pergolaBeam.position.set(3.2, 4.02, 1.55);
  pergolaBeam.castShadow = true;
  root.add(pergolaBeam);

  for (let i = 0; i < 9; i++) {
    const slatGeo = track(new THREE.BoxGeometry(0.08, 0.14, 3.3));
    const slat = new THREE.Mesh(slatGeo, bronzeMat);
    slat.position.set(1.1 + i * 0.52, 4.06, 0.12);
    slat.castShadow = true;
    root.add(slat);
  }

  [0.95, 5.4].forEach((cx) => {
    const colGeo = track(new THREE.BoxGeometry(0.12, 3.3, 0.12));
    const col = new THREE.Mesh(colGeo, bronzeMat);
    col.position.set(cx, 2.4, 1.55);
    col.castShadow = true;
    root.add(col);
  });

  // 7. Outdoor Lounge, Lathe Fire Bowl & Landscape Bollards
  const fireBowl = createFireBowl(bronzeMat, emberMat);
  fireBowl.position.set(-3.2, 0.78, 3.45);
  root.add(fireBowl);
  fireBowl.traverse((child) => {
    if (child instanceof THREE.Mesh) track(child.geometry);
  });

  [-0.95, 0.25].forEach((lx) => {
    const baseGeo = track(new THREE.BoxGeometry(0.78, 0.15, 1.9));
    const base = new THREE.Mesh(baseGeo, timberMat);
    base.position.set(lx - 1.2, 0.86, 3.55);
    base.castShadow = true;
    root.add(base);

    const cushionGeo = track(new THREE.BoxGeometry(0.7, 0.1, 1.76));
    const cushion = new THREE.Mesh(cushionGeo, linenMat);
    cushion.position.set(lx - 1.2, 0.98, 3.55);
    root.add(cushion);
  });

  for (let b = 0; b < 3; b++) {
    const postGeo = track(new THREE.BoxGeometry(0.08, 0.55, 0.08));
    const post = new THREE.Mesh(postGeo, bronzeMat);
    post.position.set(-4.6, 0.275, 7.6 + b * 1.65);
    post.castShadow = true;
    root.add(post);

    const headGeo = track(new THREE.BoxGeometry(0.09, 0.08, 0.09));
    const head = new THREE.Mesh(headGeo, interiorWarmMat);
    head.position.set(-4.6, 0.52, 7.6 + b * 1.65);
    root.add(head);
    interiorGlowMeshes.push(head);
  }

  // 8. Trees, Instanced Ornamental Grasses & Boulders on the Diorama Island
  const treeSpecs: Array<{
    variant: 'olive' | 'cypress';
    x: number;
    z: number;
    scale: number;
    seed: number;
  }> = [
    { variant: 'olive', x: -10.2, z: 3.9, scale: 1.18, seed: 0.4 },
    { variant: 'olive', x: 9.9, z: 1.4, scale: 1.08, seed: 1.8 },
    { variant: 'olive', x: -9.0, z: -6.8, scale: 1.24, seed: 2.7 },
    { variant: 'cypress', x: 9.2, z: -6.4, scale: 1.22, seed: 0.9 },
    { variant: 'cypress', x: 11.0, z: -4.2, scale: 1.0, seed: 1.4 },
    { variant: 'cypress', x: -11.4, z: -2.0, scale: 1.14, seed: 2.2 },
    { variant: 'olive', x: 6.1, z: -8.2, scale: 1.12, seed: 3.1 },
    { variant: 'cypress', x: -4.4, z: -8.8, scale: 1.28, seed: 4.0 },
  ];

  treeSpecs.forEach((spec) => {
    const tree = createArchitecturalTree(
      spec.variant,
      trunkMat,
      spec.variant === 'olive' ? foliageOlivePrimary : foliageCypressMat,
      spec.variant === 'olive' ? foliageOliveSecondary : foliageCypressMat,
      contactShadowMat,
      spec.seed,
    );
    tree.position.set(spec.x, 0.02, spec.z);
    tree.scale.setScalar(spec.scale);
    tree.traverse((child) => {
      if (child instanceof THREE.Mesh) track(child.geometry);
    });
    root.add(tree);
  });

  // Instanced Ornamental Grass Clusters
  const bladeGeo = track(new THREE.ConeGeometry(0.06, 0.55, 4));
  bladeGeo.translate(0, 0.275, 0);
  const grassCount = 72;
  const grassMesh = new THREE.InstancedMesh(bladeGeo, foliageOliveSecondary, grassCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < grassCount; i++) {
    const cluster = i % 6;
    const basePts = [
      [-8.5, 5.2],
      [-7.6, 5.9],
      [8.6, 4.8],
      [9.4, 3.8],
      [-3.8, 6.8],
      [7.8, -5.8],
    ];
    const [bx, bz] = basePts[cluster];
    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 0.2 + ((i * 7) % 10) * 0.08;
    dummy.position.set(bx + Math.cos(angle) * radius, 0.02, bz + Math.sin(angle) * radius);
    dummy.rotation.set(
      (Math.sin(i) - 0.3) * 0.28,
      angle,
      (Math.cos(i) - 0.3) * 0.28,
    );
    dummy.scale.setScalar(0.8 + ((i * 13) % 7) * 0.1);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);
  }
  grassMesh.instanceMatrix.needsUpdate = true;
  grassMesh.computeBoundingSphere();
  grassMesh.castShadow = true;
  root.add(grassMesh);

  // Limestone Boulders
  const boulderSpecs = [
    { x: -8.6, z: 5.3, s: [0.85, 0.48, 0.68] },
    { x: -7.8, z: 6.1, s: [0.58, 0.35, 0.5] },
    { x: 8.7, z: 5.0, s: [0.95, 0.5, 0.74] },
    { x: 9.5, z: 4.1, s: [0.52, 0.32, 0.48] },
  ];
  boulderSpecs.forEach((b, idx) => {
    const bGeo = track(new THREE.DodecahedronGeometry(0.82, 0));
    const boulder = new THREE.Mesh(bGeo, basaltMat);
    boulder.position.set(b.x, 0.18, b.z);
    boulder.scale.set(b.s[0], b.s[1], b.s[2]);
    boulder.rotation.set(idx * 0.4, idx * 1.2, 0.15);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    root.add(boulder);
  });

  // 9. Interactive 3D-to-2D Projected Hotspot Anchors
  const hotspots: VillaHotspotAnchor[] = [
    {
      id: 'cantilever',
      code: '01',
      label: 'Cantilevered Upper Suite',
      detail: 'Timber-soffit overhang framing panoramic coastal sightlines',
      worldPos: new THREE.Vector3(-2.6, 5.8, 1.3),
      cameraPos: [-9.5, 7.2, 11.2],
      cameraTarget: [-1.5, 4.8, -0.8],
    },
    {
      id: 'pool',
      code: '02',
      label: 'Knife-Edge Infinity Pool',
      detail: 'Basalt-lined reflecting basin with submerged linear lighting',
      worldPos: new THREE.Vector3(3.6, 1.1, 4.8),
      cameraPos: [10.4, 3.2, 13.4],
      cameraTarget: [2.2, 1.4, 2.2],
    },
    {
      id: 'pavilion',
      code: '03',
      label: 'Glass Living Pavilion',
      detail: 'Low-iron glazing opening to travertine hearth & oak stairs',
      worldPos: new THREE.Vector3(-0.6, 2.7, 0.9),
      cameraPos: [3.2, 3.4, 10.6],
      cameraTarget: [-0.8, 2.3, -1.6],
    },
    {
      id: 'pergola',
      code: '04',
      label: 'Bronze Pergola Terrace',
      detail: 'Patinated bronze louvers casting rhythmic afternoon shadows',
      worldPos: new THREE.Vector3(3.4, 4.1, 1.5),
      cameraPos: [11.8, 5.6, 9.5],
      cameraTarget: [2.2, 3.0, 0.2],
    },
  ];

  const dispose = () => {
    disposables.forEach((item) => {
      try {
        item.dispose();
      } catch {
        // Already disposed
      }
    });
  };

  return {
    root,
    upperFloorGroup,
    roofGroup,
    waterMesh,
    waterBump,
    interiorGlowMeshes,
    hotspots,
    dispose,
  };
}
