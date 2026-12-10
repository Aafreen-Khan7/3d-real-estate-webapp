import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildProceduralTowers, type FloorHighlightHandles } from '../three/proceduralTower';
import type { LightingMood } from './VillaScene';

interface TowerHeroSceneProps {
  selectedLevel: number;
  hoveredLevel: number | null;
  onSelectLevel: (level: number) => void;
  onHoverLevel: (level: number | null) => void;
  lightingMood: LightingMood;
  autoRotate: boolean;
  onAutoRotateChange: (active: boolean) => void;
  resetSeq: number;
  focusFloorSeq: number;
  fallbackImage: string;
  fallbackAlt: string;
}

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
    bloomStrength: number;
    exposure: number;
  }
> = {
  daylight: {
    skyTop: 0x8baac7,
    skyHorizon: 0xebe8df,
    fogDensity: 0.0022,
    sunColor: 0xfff8ed,
    sunIntensity: 2.9,
    sunPos: [18, 28, 16],
    hemiSky: 0xdde9f5,
    hemiGround: 0x736c5e,
    hemiIntensity: 0.52,
    envIntensity: 0.48,
    bloomStrength: 0.08,
    exposure: 0.98,
  },
  golden: {
    skyTop: 0x9ab0c4,
    skyHorizon: 0xebe4d6,
    fogDensity: 0.0024,
    sunColor: 0xffddb0,
    sunIntensity: 2.8,
    sunPos: [25, 13, 15],
    hemiSky: 0xd4e2f2,
    hemiGround: 0x6b5c49,
    hemiIntensity: 0.44,
    envIntensity: 0.45,
    bloomStrength: 0.16,
    exposure: 1.0,
  },
  twilight: {
    skyTop: 0x0e1622,
    skyHorizon: 0x202736,
    fogDensity: 0.0025,
    sunColor: 0x9ebae8,
    sunIntensity: 1.38,
    sunPos: [-18, 15, 20],
    hemiSky: 0x4f6485,
    hemiGround: 0x262420,
    hemiIntensity: 0.6,
    envIntensity: 0.42,
    bloomStrength: 0.34,
    exposure: 1.18,
  },
};

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };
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

export default function TowerHeroScene({
  selectedLevel,
  hoveredLevel,
  onSelectLevel,
  onHoverLevel,
  lightingMood,
  autoRotate,
  onAutoRotateChange,
  resetSeq,
  focusFloorSeq,
  fallbackImage,
  fallbackAlt,
}: TowerHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglStatus, setWebglStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  const onSelectLevelRef = useRef(onSelectLevel);
  const onHoverLevelRef = useRef(onHoverLevel);
  const onAutoRotateChangeRef = useRef(onAutoRotateChange);
  onSelectLevelRef.current = onSelectLevel;
  onHoverLevelRef.current = onHoverLevel;
  onAutoRotateChangeRef.current = onAutoRotateChange;

  const stateRef = useRef<{
    renderer?: THREE.WebGLRenderer;
    composer?: EffectComposer;
    bloomPass?: UnrealBloomPass;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    sunLight?: THREE.DirectionalLight;
    hemiLight?: THREE.HemisphereLight;
    skyMaterial?: THREE.ShaderMaterial;
    waterBump?: THREE.CanvasTexture;
    raycastMeshes?: THREE.Mesh[];
    floorHandles?: Map<number, FloorHighlightHandles>;
    updateHighlights?: (
      selected: number,
      hovered: number | null,
      isTwilight: boolean,
    ) => void;
    disposeTower?: () => void;
    isSoftwareGl: boolean;
    prefersReducedMotion: boolean;
    autoRotateDesired: boolean;
    transitionActive: boolean;
    desiredCamPos: THREE.Vector3;
    desiredTarget: THREE.Vector3;
    requestRender?: () => void;
  }>({
    isSoftwareGl: false,
    prefersReducedMotion: false,
    autoRotateDesired: true,
    transitionActive: false,
    desiredCamPos: new THREE.Vector3(24.5, 12.2, 23.5),
    desiredTarget: new THREE.Vector3(-1.2, 7.6, -1.6),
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

    const state = stateRef.current;
    state.isSoftwareGl = isSoftwareGl;
    state.prefersReducedMotion = prefersReducedMotion;
    state.autoRotateDesired = Boolean(autoRotate) && !isSoftwareGl && !prefersReducedMotion;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 300);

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
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D twin-tower residential development with clickable floor levels',
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialLight.skyHorizon);
    scene.fog = new THREE.FogExp2(initialLight.skyHorizon, initialLight.fogDensity);
    scene.environmentIntensity = initialLight.envIntensity;

    const skyGeo = new THREE.SphereGeometry(115, 24, 16);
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

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 220);
    camera.position.set(24.5, 12.2, 23.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-1.2, 7.6, -1.6);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 14;
    controls.maxDistance = 48;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.85;
    controls.autoRotate = state.autoRotateDesired;
    controls.autoRotateSpeed = 0.45;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.update();

    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity,
    );
    hemiLight.position.set(0, 42, 0);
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
    sunLight.shadow.camera.far = 82;
    const d = 24;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xc8d8ec, 0.42);
    rimLight.position.set(-22, 14, -18);
    scene.add(rimLight);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const tower = buildProceduralTowers(isSoftwareGl, maxAniso);
    scene.add(tower.root);
    tower.updateHighlights(selectedLevel, hoveredLevel, lightingMood === 'twilight');

    let composer: EffectComposer | undefined;
    let bloomPass: UnrealBloomPass | undefined;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        initialLight.bloomStrength,
        0.45,
        1.75,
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
    state.skyMaterial = skyMaterial;
    state.waterBump = tower.waterBump;
    state.raycastMeshes = tower.raycastMeshes;
    state.floorHandles = tower.floorHandles;
    state.updateHighlights = tower.updateHighlights;
    state.disposeTower = tower.dispose;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let waterActive = true;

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
          const factor = isSoftwareGl ? 1 : 1 - Math.exp(-6.0 * dt);
          camera.position.lerp(state.desiredCamPos, factor);
          controls.target.lerp(state.desiredTarget, factor);
          if (
            camera.position.distanceTo(state.desiredCamPos) < 0.05 &&
            controls.target.distanceTo(state.desiredTarget) < 0.05
          ) {
            camera.position.copy(state.desiredCamPos);
            controls.target.copy(state.desiredTarget);
            state.transitionActive = false;
          }
        }

        if (state.waterBump && waterActive && !prefersReducedMotion) {
          state.waterBump.offset.x = (now * 0.000018) % 1;
          state.waterBump.offset.y = (now * 0.000012) % 1;
        }

        const dampingChanged = controls.update();
        if (state.composer) {
          state.composer.render();
        } else {
          renderer.render(scene, camera);
        }

        const done = () => {
          renderBusy = false;
          const stillMoving =
            state.transitionActive ||
            dampingChanged ||
            (controls.autoRotate && !isSoftwareGl);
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

    // Raycasting for Hover & Click Floor Selection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownXY: { x: number; y: number } | null = null;
    let lastHoverCheck = 0;

    const raycastFloor = (clientX: number, clientY: number): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || !state.raycastMeshes) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(state.raycastMeshes, false);
      if (hits.length > 0) {
        const level = hits[0].object.userData.level;
        return typeof level === 'number' ? level : null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownXY) return;
      const dist = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
      pointerDownXY = null;
      if (dist > 6) return; // Dragged to orbit, ignore floor click
      const level = raycastFloor(e.clientX, e.clientY);
      if (level !== null) {
        onSelectLevelRef.current(level);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 36) return;
      lastHoverCheck = now;
      const level = raycastFloor(e.clientX, e.clientY);
      renderer.domElement.style.cursor = level !== null ? 'pointer' : 'grab';
      onHoverLevelRef.current(level);
    };

    const onPointerLeave = () => {
      renderer.domElement.style.cursor = 'grab';
      onHoverLevelRef.current(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
    renderer.domElement.addEventListener('pointerup', onPointerUp, { passive: true });
    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const onControlStart = () => {
      state.transitionActive = false;
      if (state.autoRotateDesired) {
        state.autoRotateDesired = false;
        controls.autoRotate = false;
        onAutoRotateChangeRef.current(false);
      }
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 260);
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      state.disposeTower?.();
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
    const state = stateRef.current;
    state.updateHighlights?.(selectedLevel, hoveredLevel, lightingMood === 'twilight');
    state.requestRender?.();
  }, [selectedLevel, hoveredLevel, lightingMood]);

  useEffect(() => {
    const state = stateRef.current;
    if (!state.scene || !state.renderer || !state.sunLight || !state.hemiLight || !state.skyMaterial) {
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
    state.renderer.toneMappingExposure = cfg.exposure;
    if (state.bloomPass) {
      state.bloomPass.strength = cfg.bloomStrength;
    }
    state.requestRender?.();
  }, [lightingMood]);

  useEffect(() => {
    const state = stateRef.current;
    state.autoRotateDesired =
      Boolean(autoRotate) && !state.isSoftwareGl && !state.prefersReducedMotion;
    if (state.controls) {
      state.controls.autoRotate = state.autoRotateDesired;
    }
    state.requestRender?.();
  }, [autoRotate]);

  useEffect(() => {
    if (focusFloorSeq === 0) return;
    const state = stateRef.current;
    const handle = state.floorHandles?.get(selectedLevel);
    if (!handle || !state.camera) return;

    state.desiredTarget.set(-0.6, handle.yCenter, -2.0);
    state.desiredCamPos.set(20.5, handle.yCenter + 3.8, 19.5);
    state.transitionActive = true;
    state.requestRender?.();
  }, [selectedLevel, focusFloorSeq]);

  useEffect(() => {
    if (resetSeq === 0) return;
    const state = stateRef.current;
    state.desiredCamPos.set(24.5, 12.2, 23.5);
    state.desiredTarget.set(-1.2, 7.6, -1.6);
    state.transitionActive = true;
    state.requestRender?.();
  }, [resetSeq]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#202736]">
      <div ref={mountRef} className="h-full w-full" />

      {webglStatus === 'loading' && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#EBE6DC] text-[#5A5750]"
        >
          <span className="font-editorial text-lg tracking-[0.18em] text-[#1C1B19]">
            AURELIA RESIDENCES
          </span>
          <span className="mt-2 text-xs tracking-[0.1em] uppercase">
            Constructing 3D architectural site...
          </span>
        </div>
      )}

      {webglStatus === 'unavailable' && (
        <div className="absolute inset-0 flex flex-col justify-end bg-[#1C1B19]">
          <img
            src={fallbackImage}
            alt={fallbackAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="relative z-10 bg-gradient-to-t from-[#1C1B19]/90 via-[#1C1B19]/50 to-transparent p-6 text-[#F5F2EB]">
            <p className="text-xs tracking-[0.12em] uppercase text-[#D8D2C5]">
              Interactive 3D Preview Unavailable
            </p>
            <p className="mt-1 text-sm">
              Displaying high-resolution architectural photography. You can still browse all
              floors, unit plans, and the 360° room tour below.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
