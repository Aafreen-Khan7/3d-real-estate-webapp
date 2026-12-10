import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X } from 'lucide-react';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  buildProceduralVilla,
  type VillaHotspotAnchor,
} from '../three/proceduralVilla';
import type { VillaArchitecturePreset } from '../data/properties';

export type CameraPresetKey = 'hero' | 'heroEditorial' | 'pool' | 'terrace' | 'aerial';
export type LightingMood = 'golden' | 'daylight' | 'twilight';

export interface VillaSceneProps {
  architecturePreset?: VillaArchitecturePreset;
  lightingMood?: LightingMood;
  cameraPreset?: CameraPresetKey;
  explodeAmount?: number;
  autoRotate?: boolean;
  onAutoRotateChange?: (active: boolean) => void;
  showHotspots?: boolean;
  zoomTrigger?: { delta: number; seq: number } | null;
  resetSeq?: number;
  fallbackImage: string;
  fallbackAlt: string;
  ariaLabel: string;
  className?: string;
}

interface CameraTargetPair {
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetKey, CameraTargetPair> = {
  hero: { pos: [17.4, 7.2, 15.8], target: [-0.2, 2.5, -0.5] },
  heroEditorial: { pos: [16.5, 6.4, 15.8], target: [-1.9, 2.3, -0.2] },
  pool: { pos: [10.4, 3.3, 13.5], target: [1.6, 2.2, 1.3] },
  terrace: { pos: [-13.6, 5.0, 11.4], target: [-0.8, 2.8, -0.8] },
  aerial: { pos: [0.5, 22.0, 17.0], target: [0, 1.5, -0.6] },
};

const LIGHTING_CONFIGS: Record<
  LightingMood,
  {
    skyTop: number;
    skyHorizon: number;
    fogDensity: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    envIntensity: number;
    interiorPointColor: number;
    interiorPointIntensity: number;
    emissiveBoost: number;
    bloomStrength: number;
    exposure: number;
  }
> = {
  golden: {
    skyTop: 0x9ab0c4,
    skyHorizon: 0xebe4d6,
    fogDensity: 0.0028,
    sunColor: 0xffdfb3,
    sunIntensity: 2.85,
    sunPos: [22, 11.5, 14.5],
    hemiSky: 0xd4e2f2,
    hemiGround: 0x6b5c49,
    hemiIntensity: 0.42,
    envIntensity: 0.45,
    interiorPointColor: 0xffb464,
    interiorPointIntensity: 4.0,
    emissiveBoost: 2.2,
    bloomStrength: 0.16,
    exposure: 1.0,
  },
  daylight: {
    skyTop: 0x89aac9,
    skyHorizon: 0xe9e6de,
    fogDensity: 0.0026,
    sunColor: 0xfff8ed,
    sunIntensity: 2.95,
    sunPos: [15, 26, 13],
    hemiSky: 0xdde9f5,
    hemiGround: 0x736c5e,
    hemiIntensity: 0.5,
    envIntensity: 0.48,
    interiorPointColor: 0xffd5a6,
    interiorPointIntensity: 1.4,
    emissiveBoost: 0.65,
    bloomStrength: 0.08,
    exposure: 0.98,
  },
  twilight: {
    skyTop: 0x0f1724,
    skyHorizon: 0x222938,
    fogDensity: 0.0028,
    sunColor: 0x9cb8ea,
    sunIntensity: 1.35,
    sunPos: [-16, 12, 18],
    hemiSky: 0x4f6485,
    hemiGround: 0x262420,
    hemiIntensity: 0.58,
    envIntensity: 0.4,
    interiorPointColor: 0xffb259,
    interiorPointIntensity: 8.5,
    emissiveBoost: 3.2,
    bloomStrength: 0.34,
    exposure: 1.18,
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _offsetDir = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export default function VillaScene({
  architecturePreset = 'solstice',
  lightingMood = 'twilight',
  cameraPreset = 'hero',
  explodeAmount = 0,
  autoRotate = true,
  onAutoRotateChange,
  showHotspots = true,
  zoomTrigger = null,
  resetSeq = 0,
  fallbackImage,
  fallbackAlt,
  ariaLabel,
  className = '',
}: VillaSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onAutoRotateChangeRef = useRef(onAutoRotateChange);
  onAutoRotateChangeRef.current = onAutoRotateChange;

  const [webglStatus, setWebglStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [hotspotsList, setHotspotsList] = useState<VillaHotspotAnchor[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<VillaHotspotAnchor | null>(null);

  const sceneStateRef = useRef<{
    renderer?: THREE.WebGLRenderer;
    composer?: EffectComposer;
    bloomPass?: UnrealBloomPass;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    sunLight?: THREE.DirectionalLight;
    hemiLight?: THREE.HemisphereLight;
    interiorLight?: THREE.PointLight;
    skyMaterial?: THREE.ShaderMaterial;
    villaRootGroup?: THREE.Group;
    upperFloorGroup?: THREE.Group;
    roofGroup?: THREE.Group;
    hotspots?: VillaHotspotAnchor[];
    disposeVilla?: () => void;
    waterBump?: THREE.CanvasTexture;
    interiorGlowMeshes?: THREE.Mesh[];
    isSoftwareGl: boolean;
    prefersReducedMotion: boolean;
    transitionActive: boolean;
    autoRotateDesired: boolean;
    showHotspotsDesired: boolean;
    explodeTarget: number;
    explodeCurrent: number;
    desiredCamPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
    pointerNdc: THREE.Vector2;
    viewportWidth: number;
    viewportHeight: number;
    requestRender?: () => void;
  }>({
    isSoftwareGl: false,
    prefersReducedMotion: false,
    transitionActive: false,
    autoRotateDesired: false,
    showHotspotsDesired: showHotspots,
    explodeTarget: explodeAmount,
    explodeCurrent: explodeAmount,
    desiredCamPos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    desiredTarget: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
    pointerNdc: new THREE.Vector2(0, 0),
    viewportWidth: 800,
    viewportHeight: 600,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglStatus('unavailable');
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state = sceneStateRef.current;
    state.isSoftwareGl = isSoftwareGl;
    state.prefersReducedMotion = prefersReducedMotion;
    state.autoRotateDesired = Boolean(autoRotate) && !isSoftwareGl && !prefersReducedMotion;
    state.showHotspotsDesired = showHotspots;
    state.explodeTarget = explodeAmount;
    state.explodeCurrent = explodeAmount;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);
    state.viewportWidth = width;
    state.viewportHeight = height;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglStatus('unavailable');
      return;
    }

    const initialLight = LIGHTING_CONFIGS[lightingMood];

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialLight.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', ariaLabel);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialLight.skyHorizon);
    scene.fog = new THREE.FogExp2(initialLight.skyHorizon, initialLight.fogDensity);
    scene.environmentIntensity = initialLight.envIntensity;

    // Atmospheric Gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(95, 24, 16);
    const skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(initialLight.skyTop) },
        uHorizonColor: { value: new THREE.Color(initialLight.skyHorizon) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.5));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMaterial);
    scene.add(skyDome);

    // Studio Environment Reflections (intensity kept balanced so shadows retain punch)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 180);
    const initialCam = CAMERA_PRESETS[cameraPreset];
    camera.position.set(...initialCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 8.5;
    controls.maxDistance = 38;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.055;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.autoRotate = state.autoRotateDesired;
    controls.autoRotateSpeed = 0.52;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.update();

    // Architectural Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity,
    );
    hemiLight.position.set(0, 32, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initialLight.sunColor,
      initialLight.sunIntensity,
    );
    sunLight.position.set(...initialLight.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 68;
    const d = 22;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xcdd9ea, 0.38);
    rimLight.position.set(-18, 10, -16);
    scene.add(rimLight);

    // Warm Interior Architectural PointLight (casts soft warmth from living salon)
    const interiorLight = new THREE.PointLight(
      initialLight.interiorPointColor,
      initialLight.interiorPointIntensity,
      15,
      1.55,
    );
    interiorLight.position.set(-0.4, 3.0, -1.5);
    scene.add(interiorLight);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const villa = buildProceduralVilla(architecturePreset, isSoftwareGl, maxAnisotropy);
    scene.add(villa.root);

    villa.upperFloorGroup.position.y = state.explodeCurrent * 2.4;
    villa.roofGroup.position.y = state.explodeCurrent * 4.8;
    villa.interiorGlowMeshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = initialLight.emissiveBoost;
    });

    // GPU-only EffectComposer + HDR-threshold UnrealBloomPass + OutputPass
    let composer: EffectComposer | undefined;
    let bloomPass: UnrealBloomPass | undefined;
    if (!isSoftwareGl) {
      const pixelRatio = Math.min(window.devicePixelRatio, 2);
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));
      // Threshold 1.85 ensures ONLY emissive lights/embers bloom, keeping travertine & sky razor sharp
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        initialLight.bloomStrength,
        0.45,
        1.85,
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    state.renderer = renderer;
    state.composer = composer;
    state.bloomPass = bloomPass;
    state.scene = scene;
    state.camera = camera;
    state.controls = controls;
    state.sunLight = sunLight;
    state.hemiLight = hemiLight;
    state.interiorLight = interiorLight;
    state.skyMaterial = skyMaterial;
    state.villaRootGroup = villa.root;
    state.upperFloorGroup = villa.upperFloorGroup;
    state.roofGroup = villa.roofGroup;
    state.hotspots = villa.hotspots;
    state.disposeVilla = villa.dispose;
    state.waterBump = villa.waterBump;
    state.interiorGlowMeshes = villa.interiorGlowMeshes;

    setHotspotsList(villa.hotspots);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let waterActive = true;

    const projectHotspotsToDom = () => {
      if (!state.hotspots || !state.villaRootGroup) return;
      state.villaRootGroup.updateMatrixWorld();
      const w = state.viewportWidth;
      const h = state.viewportHeight;

      for (const spot of state.hotspots) {
        const el = hotspotElRefs.current[spot.id];
        if (!el) continue;
        if (!state.showHotspotsDesired) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        _projVec.copy(spot.worldPos);
        if (spot.id === 'cantilever' && state.upperFloorGroup) {
          _projVec.y += state.upperFloorGroup.position.y;
        }
        _projVec.applyMatrix4(state.villaRootGroup.matrixWorld);
        _projVec.project(camera);

        const inFront = _projVec.z > -1 && _projVec.z < 1;
        const inBounds =
          Math.abs(_projVec.x) <= 0.94 && Math.abs(_projVec.y) <= 0.9;

        if (!inFront || !inBounds) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const px = (_projVec.x * 0.5 + 0.5) * w;
        const py = (-_projVec.y * 0.5 + 0.5) * h;
        el.style.left = `${px.toFixed(1)}px`;
        el.style.top = `${py.toFixed(1)}px`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (syncState === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;

        if (state.transitionActive) {
          const factor = isSoftwareGl ? 1 : 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(state.desiredCamPos, factor);
          controls.target.lerp(state.desiredTarget, factor);
          if (
            camera.position.distanceTo(state.desiredCamPos) < 0.04 &&
            controls.target.distanceTo(state.desiredTarget) < 0.04
          ) {
            camera.position.copy(state.desiredCamPos);
            controls.target.copy(state.desiredTarget);
            state.transitionActive = false;
          }
        }

        // Smooth Exploded Cutaway Floor Separation
        const explodeDiff = Math.abs(state.explodeTarget - state.explodeCurrent);
        if (explodeDiff > 0.001) {
          state.explodeCurrent = isSoftwareGl
            ? state.explodeTarget
            : THREE.MathUtils.damp(state.explodeCurrent, state.explodeTarget, 7.5, dt);
          if (Math.abs(state.explodeTarget - state.explodeCurrent) < 0.002) {
            state.explodeCurrent = state.explodeTarget;
          }
          if (state.upperFloorGroup) {
            state.upperFloorGroup.position.y = state.explodeCurrent * 2.4;
          }
          if (state.roofGroup) {
            state.roofGroup.position.y = state.explodeCurrent * 4.8;
          }
        }

        if (state.villaRootGroup && !prefersReducedMotion) {
          const targetRotY = state.pointerNdc.x * 0.04;
          state.villaRootGroup.rotation.y = THREE.MathUtils.damp(
            state.villaRootGroup.rotation.y,
            targetRotY,
            4.5,
            dt,
          );
        }

        if (state.waterBump && waterActive && !prefersReducedMotion) {
          state.waterBump.offset.x = (now * 0.00002) % 1;
          state.waterBump.offset.y = (now * 0.000014) % 1;
        }

        const dampingChanged = controls.update();

        if (state.composer) {
          state.composer.render();
        } else {
          renderer.render(scene, camera);
        }

        projectHotspotsToDom();

        const done = () => {
          renderBusy = false;
          const stillExploding = Math.abs(state.explodeTarget - state.explodeCurrent) > 0.001;
          const stillMoving =
            state.transitionActive ||
            stillExploding ||
            dampingChanged ||
            (controls.autoRotate && !isSoftwareGl) ||
            (state.villaRootGroup &&
              Math.abs(state.villaRootGroup.rotation.y - state.pointerNdc.x * 0.04) > 0.0008);
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    state.requestRender = requestRender;

    const onControlStart = () => {
      state.transitionActive = false;
      if (state.autoRotateDesired) {
        state.autoRotateDesired = false;
        controls.autoRotate = false;
        onAutoRotateChangeRef.current?.(false);
      }
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      state.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      state.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      requestRender();
    };
    const onPointerLeave = () => {
      state.pointerNdc.set(0, 0);
      requestRender();
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 240);
        state.viewportWidth = w;
        state.viewportHeight = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        state.composer?.setSize(w, h);
        state.bloomPass?.resolution.set(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      waterActive = false;
      setWebglStatus('unavailable');
    };
    const onContextRestored = () => {
      waterActive = true;
      setWebglStatus('ready');
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    setWebglStatus('ready');
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      state.disposeVilla?.();
      bloomPass?.dispose();
      composer?.dispose();
      skyGeo.dispose();
      skyMaterial.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const state = sceneStateRef.current;
    if (!state.scene || !state.renderer) return;

    if (state.villaRootGroup) {
      state.scene.remove(state.villaRootGroup);
      state.disposeVilla?.();
    }

    const maxAniso = Math.min(state.renderer.capabilities.getMaxAnisotropy(), 8);
    const nextVilla = buildProceduralVilla(architecturePreset, state.isSoftwareGl, maxAniso);
    state.scene.add(nextVilla.root);
    state.villaRootGroup = nextVilla.root;
    state.upperFloorGroup = nextVilla.upperFloorGroup;
    state.roofGroup = nextVilla.roofGroup;
    state.hotspots = nextVilla.hotspots;
    state.disposeVilla = nextVilla.dispose;
    state.waterBump = nextVilla.waterBump;
    state.interiorGlowMeshes = nextVilla.interiorGlowMeshes;

    nextVilla.upperFloorGroup.position.y = state.explodeCurrent * 2.4;
    nextVilla.roofGroup.position.y = state.explodeCurrent * 4.8;

    const cfg = LIGHTING_CONFIGS[lightingMood];
    nextVilla.interiorGlowMeshes.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = cfg.emissiveBoost;
    });

    setHotspotsList(nextVilla.hotspots);
    setActiveHotspot(null);
    state.requestRender?.();
  }, [architecturePreset, lightingMood]);

  useEffect(() => {
    const state = sceneStateRef.current;
    if (
      !state.scene ||
      !state.renderer ||
      !state.sunLight ||
      !state.hemiLight ||
      !state.interiorLight ||
      !state.skyMaterial
    ) {
      return;
    }

    const cfg = LIGHTING_CONFIGS[lightingMood];
    state.scene.background = new THREE.Color(cfg.skyHorizon);
    state.scene.fog = new THREE.FogExp2(cfg.skyHorizon, cfg.fogDensity);
    state.scene.environmentIntensity = cfg.envIntensity;
    state.skyMaterial.uniforms.uTopColor.value.setHex(cfg.skyTop);
    state.skyMaterial.uniforms.uHorizonColor.value.setHex(cfg.skyHorizon);
    state.sunLight.color.setHex(cfg.sunColor);
    state.sunLight.intensity = cfg.sunIntensity;
    state.sunLight.position.set(...cfg.sunPos);
    state.hemiLight.color.setHex(cfg.hemiSky);
    state.hemiLight.groundColor.setHex(cfg.hemiGround);
    state.hemiLight.intensity = cfg.hemiIntensity;
    state.interiorLight.color.setHex(cfg.interiorPointColor);
    state.interiorLight.intensity = cfg.interiorPointIntensity;
    state.renderer.toneMappingExposure = cfg.exposure;
    if (state.bloomPass) {
      state.bloomPass.strength = cfg.bloomStrength;
    }

    state.interiorGlowMeshes?.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = cfg.emissiveBoost;
    });

    state.requestRender?.();
  }, [lightingMood]);

  useEffect(() => {
    const state = sceneStateRef.current;
    state.explodeTarget = THREE.MathUtils.clamp(explodeAmount, 0, 1);
    state.requestRender?.();
  }, [explodeAmount]);

  useEffect(() => {
    const state = sceneStateRef.current;
    state.autoRotateDesired =
      Boolean(autoRotate) && !state.isSoftwareGl && !state.prefersReducedMotion;
    if (state.controls) {
      state.controls.autoRotate = state.autoRotateDesired;
    }
    state.requestRender?.();
  }, [autoRotate]);

  useEffect(() => {
    const state = sceneStateRef.current;
    state.showHotspotsDesired = showHotspots;
    if (!showHotspots) {
      setActiveHotspot(null);
    }
    state.requestRender?.();
  }, [showHotspots]);

  useEffect(() => {
    const state = sceneStateRef.current;
    if (!state.camera || !state.controls) return;
    const presetData = CAMERA_PRESETS[cameraPreset];
    _targetPos.set(...presetData.pos);
    _targetLook.set(...presetData.target);
    state.desiredCamPos.copy(_targetPos);
    state.desiredTarget.copy(_targetLook);
    state.transitionActive = true;
    setActiveHotspot(null);
    state.requestRender?.();
  }, [cameraPreset, resetSeq]);

  useEffect(() => {
    if (!zoomTrigger) return;
    const state = sceneStateRef.current;
    if (!state.camera || !state.controls) return;

    _offsetDir.copy(state.camera.position).sub(state.controls.target);
    const currentDist = _offsetDir.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist + zoomTrigger.delta,
      state.controls.minDistance,
      state.controls.maxDistance,
    );
    _offsetDir.normalize().multiplyScalar(nextDist);
    state.desiredCamPos.copy(state.controls.target).add(_offsetDir);
    state.desiredTarget.copy(state.controls.target);
    state.transitionActive = true;
    state.requestRender?.();
  }, [zoomTrigger]);

  const handleHotspotClick = (spot: VillaHotspotAnchor) => {
    const state = sceneStateRef.current;
    if (!state.camera || !state.controls) return;

    if (activeHotspot?.id === spot.id) {
      setActiveHotspot(null);
      return;
    }

    const extraY = spot.id === 'cantilever' ? state.explodeCurrent * 2.4 : 0;
    state.desiredCamPos.set(spot.cameraPos[0], spot.cameraPos[1] + extraY, spot.cameraPos[2]);
    state.desiredTarget.set(
      spot.cameraTarget[0],
      spot.cameraTarget[1] + extraY,
      spot.cameraTarget[2],
    );
    state.transitionActive = true;

    if (state.autoRotateDesired) {
      state.autoRotateDesired = false;
      state.controls.autoRotate = false;
      onAutoRotateChangeRef.current?.(false);
    }

    setActiveHotspot(spot);
    state.requestRender?.();
  };

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#EDE9E0] ${className}`}>
      <div ref={mountRef} className="h-full w-full" />

      {/* 3D-to-2D Projected Architectural Hotspot Annotations */}
      {webglStatus === 'ready' && showHotspots && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {hotspotsList.map((spot) => {
            const isSelected = activeHotspot?.id === spot.id;
            return (
              <button
                key={spot.id}
                ref={(el) => {
                  hotspotElRefs.current[spot.id] = el;
                }}
                type="button"
                onClick={() => handleHotspotClick(spot)}
                aria-label={`Inspect ${spot.label}`}
                aria-expanded={isSelected}
                style={{ opacity: 0, pointerEvents: 'none', transform: 'translate(-50%, -50%)' }}
                className={`absolute flex h-7 min-w-[28px] items-center justify-center border px-1.5 font-mono text-[10px] font-medium tracking-[0.06em] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#947449] ${
                  isSelected
                    ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/45 bg-[#F5F2EB]/95 text-[#1C1B19] hover:border-[#947449] hover:bg-[#947449] hover:text-[#F5F2EB]'
                }`}
              >
                {spot.code}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Hotspot Callout Card (Solid Ivory, Zero Backdrop Blur) */}
      {webglStatus === 'ready' && showHotspots && activeHotspot && (
        <div
          role="status"
          className="absolute right-4 top-4 z-20 w-[260px] border border-[#1C1B19]/20 bg-[#F5F2EB]/95 p-4 sm:right-6 sm:top-6 sm:w-[290px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#755934] uppercase">
                Feature {activeHotspot.code}
              </p>
              <h4 className="mt-1 font-editorial text-base text-[#1C1B19]">
                {activeHotspot.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspot(null)}
              aria-label="Close hotspot annotation"
              className="inline-flex h-6 w-6 items-center justify-center text-[#5A5750] hover:text-[#1C1B19] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5A5750]">{activeHotspot.detail}</p>
        </div>
      )}

      {webglStatus === 'loading' && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#EDE9E0] text-[#5F5D57]"
        >
          <span className="font-editorial text-lg tracking-[0.16em] text-[#252522]">
            AURELIA 3D
          </span>
          <span className="mt-2 text-xs tracking-[0.08em]">
            Preparing architectural model...
          </span>
        </div>
      )}

      {webglStatus === 'unavailable' && (
        <div className="absolute inset-0 flex flex-col justify-end bg-[#252522]">
          <img
            src={fallbackImage}
            alt={fallbackAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="relative z-10 bg-gradient-to-t from-[#252522]/90 via-[#252522]/55 to-transparent p-6 text-[#F7F5F0]">
            <p className="text-xs tracking-[0.1em] text-[#D8D2C5] uppercase">
              Interactive 3D Preview Unavailable
            </p>
            <p className="mt-1 text-sm text-[#F7F5F0]">
              Hardware-accelerated WebGL is unavailable in this browser session. Displaying
              high-resolution architectural photography.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
