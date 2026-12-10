import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Compass, Eye, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { motion } from 'motion/react';
import { ROOM_TOUR_SCENES, type RoomTourScene } from '../data/towerData';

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

export default function RoomTour360() {
  const [activeRoomId, setActiveRoomId] = useState<RoomTourScene['id']>('living');
  const [autoPan, setAutoPan] = useState(true);
  const [webglStatus, setWebglStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [textureLoading, setTextureLoading] = useState(true);

  const activeRoom =
    ROOM_TOUR_SCENES.find((r) => r.id === activeRoomId) || ROOM_TOUR_SCENES[0];

  const mountRef = useRef<HTMLDivElement | null>(null);
  const onAutoPanRef = useRef(setAutoPan);
  onAutoPanRef.current = setAutoPan;

  const sceneRef = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    material?: THREE.MeshBasicMaterial;
    activeTexture?: THREE.Texture;
    isSoftwareGl: boolean;
    prefersReducedMotion: boolean;
    autoPanDesired: boolean;
    desiredFov: number;
    resetTransition: boolean;
    requestRender?: () => void;
  }>({
    isSoftwareGl: false,
    prefersReducedMotion: false,
    autoPanDesired: true,
    desiredFov: 62,
    resetTransition: false,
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

    const state = sceneRef.current;
    state.isSoftwareGl = isSoftwareGl;
    state.prefersReducedMotion = prefersReducedMotion;
    state.autoPanDesired = autoPan && !isSoftwareGl && !prefersReducedMotion;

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

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.setAttribute('aria-label', 'Interactive 360 degree interior room viewer');

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1c1b19);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 120);
    camera.position.set(0, 0, 0.12);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = -0.42;
    controls.minPolarAngle = 0.72;
    controls.maxPolarAngle = Math.PI - 0.72;
    controls.autoRotate = state.autoPanDesired;
    controls.autoRotateSpeed = 0.35;
    controls.update();

    // Seamless 360° Interior Panorama Sphere
    const sphereGeo = new THREE.SphereGeometry(50, 60, 40);
    sphereGeo.scale(-1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sphere = new THREE.Mesh(sphereGeo, material);
    scene.add(sphere);

    state.renderer = renderer;
    state.scene = scene;
    state.camera = camera;
    state.controls = controls;
    state.material = material;

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;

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

        const fovDiff = Math.abs(camera.fov - state.desiredFov);
        if (fovDiff > 0.05) {
          camera.fov = isSoftwareGl
            ? state.desiredFov
            : THREE.MathUtils.damp(camera.fov, state.desiredFov, 7, dt);
          camera.updateProjectionMatrix();
        }

        if (state.resetTransition) {
          camera.position.lerp(new THREE.Vector3(0, 0, 0.12), isSoftwareGl ? 1 : 0.16);
          if (camera.position.distanceTo(new THREE.Vector3(0, 0, 0.12)) < 0.005) {
            camera.position.set(0, 0, 0.12);
            state.resetTransition = false;
          }
        }

        const dampingChanged = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          const stillMoving =
            state.resetTransition ||
            Math.abs(camera.fov - state.desiredFov) > 0.05 ||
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

    const onControlStart = () => {
      renderer.domElement.style.cursor = 'grabbing';
      state.resetTransition = false;
      if (state.autoPanDesired) {
        state.autoPanDesired = false;
        controls.autoRotate = false;
        onAutoPanRef.current(false);
      }
    };
    const onControlEnd = () => {
      renderer.domElement.style.cursor = 'grab';
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);
    controls.addEventListener('change', onControlChange);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      state.desiredFov = THREE.MathUtils.clamp(
        state.desiredFov + e.deltaY * 0.03,
        38,
        78,
      );
      requestRender();
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 260);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglStatus('unavailable');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    setWebglStatus('ready');
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      state.activeTexture?.dispose();
      sphereGeo.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load room panorama texture whenever activeRoom changes
  useEffect(() => {
    const state = sceneRef.current;
    if (!state.material || !state.renderer) return;

    let cancelled = false;
    setTextureLoading(true);
    const loader = new THREE.TextureLoader();
    loader.load(
      activeRoom.image,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.MirroredRepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.repeat.set(2, 1);
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;

        state.activeTexture?.dispose();
        state.activeTexture = tex;
        state.material!.map = tex;
        state.material!.needsUpdate = true;
        setTextureLoading(false);
        state.requestRender?.();
      },
      undefined,
      () => {
        if (!cancelled) setTextureLoading(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [activeRoom.image]);

  useEffect(() => {
    const state = sceneRef.current;
    state.autoPanDesired =
      autoPan && !state.isSoftwareGl && !state.prefersReducedMotion;
    if (state.controls) {
      state.controls.autoRotate = state.autoPanDesired;
    }
    state.requestRender?.();
  }, [autoPan]);

  const handleZoom = (delta: number) => {
    const state = sceneRef.current;
    state.desiredFov = THREE.MathUtils.clamp(state.desiredFov + delta, 38, 78);
    state.requestRender?.();
  };

  const handleResetView = () => {
    const state = sceneRef.current;
    state.desiredFov = 62;
    state.resetTransition = true;
    state.requestRender?.();
  };

  return (
    <section
      id="room-tour"
      aria-labelledby="room-tour-heading"
      className="border-b border-[#1C1B19]/15 bg-[#EBE6DC]/65 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Heading + Room Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
              Interactive 360° Interior Panorama
            </p>
            <h2
              id="room-tour-heading"
              className="mt-3 font-editorial text-3xl font-normal tracking-[-0.015em] text-[#1C1B19] sm:text-5xl"
            >
              Step inside the{' '}
              <em className="font-editorial italic text-[#755934]">finished rooms.</em>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select 360 room tour space"
            className="flex flex-wrap gap-2"
          >
            {ROOM_TOUR_SCENES.map((room) => {
              const active = room.id === activeRoom.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveRoomId(room.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EB]'
                      : 'border-[#1C1B19]/25 bg-[#F5F2EB] text-[#1C1B19] hover:border-[#947449]'
                  }`}
                >
                  <span className="font-mono text-[10px] text-[#947449]">
                    {room.code}
                  </span>
                  {room.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 360° Panoramic Canvas Stage */}
        <div className="relative h-[460px] w-full overflow-hidden border border-[#1C1B19]/20 bg-[#1C1B19] sm:h-[560px] lg:h-[620px]">
          <div ref={mountRef} className="h-full w-full" />

          {/* Top-Left Room Info Plate (Solid Ivory, Zero Backdrop Blur) */}
          <div className="absolute top-4 left-4 z-10 max-w-[330px] border border-[#1C1B19]/20 bg-[#F5F2EB]/95 p-4 sm:top-6 sm:left-6 sm:p-5">
            <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] text-[#755934] uppercase">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>360° Look Around</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activeRoom.code}</span>
            </div>
            <h3 className="mt-1.5 font-editorial text-xl text-[#1C1B19] sm:text-2xl">
              {activeRoom.subtitle}
            </h3>
            <p className="mt-2 font-mono text-[11px] text-[#755934]">
              {activeRoom.dimensions}
            </p>
            <p className="mt-2 hidden text-xs leading-relaxed text-[#5A5750] sm:block">
              {activeRoom.notes}
            </p>
          </div>

          {/* Bottom Controls Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:bottom-5 sm:px-6">
            <div className="hidden border border-[#1C1B19]/20 bg-[#F5F2EB]/95 px-3.5 py-2 text-[11px] font-medium tracking-[0.06em] text-[#5A5750] md:flex md:items-center md:gap-2">
              <Compass className="h-3.5 w-3.5 text-[#947449]" aria-hidden="true" />
              Drag to look 360° · Scroll to zoom field of view · Materials: {activeRoom.materials}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPan((v) => !v)}
                aria-pressed={autoPan}
                className={`inline-flex h-9 items-center gap-1.5 border px-3 text-[11px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  autoPan
                    ? 'border-[#947449] bg-[#947449] text-[#F5F2EB]'
                    : 'border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:bg-[#EBE6DC]'
                }`}
              >
                {autoPan ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Auto-Pan
              </button>

              <button
                type="button"
                onClick={() => handleZoom(-8)}
                aria-label="Zoom in 360 room view"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(8)}
                aria-label="Zoom out 360 room view"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1B19]/25 bg-[#F5F2EB]/95 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset 360 room view"
                className="inline-flex h-9 items-center gap-1.5 border border-[#1C1B19]/25 bg-[#F5F2EB]/95 px-3 text-[11px] font-medium tracking-[0.08em] text-[#1C1B19] uppercase hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          {(webglStatus === 'loading' || textureLoading) && webglStatus !== 'unavailable' && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#1C1B19]/75 text-xs tracking-[0.12em] text-[#F5F2EB] uppercase">
              Loading {activeRoom.label} 360° Panorama...
            </div>
          )}

          {webglStatus === 'unavailable' && (
            <div className="absolute inset-0 z-20 flex flex-col justify-end bg-[#1C1B19]">
              <img
                src={activeRoom.image}
                alt={activeRoom.subtitle}
                className="absolute inset-0 h-full w-full object-cover opacity-85"
              />
              <div className="relative z-10 bg-gradient-to-t from-[#1C1B19]/90 via-[#1C1B19]/40 to-transparent p-6 text-[#F5F2EB]">
                <p className="text-xs tracking-[0.12em] uppercase text-[#D8C5A6]">
                  360° Panorama Static Preview
                </p>
                <p className="mt-1 text-sm">{activeRoom.subtitle}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
