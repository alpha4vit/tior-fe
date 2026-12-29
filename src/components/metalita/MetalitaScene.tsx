"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ORNAMENT_BY_KEY,
  createOrnamentCanvas,
  type OrnamentKey,
} from "@/lib/metalita/ornaments";

interface MetalitaSceneProps {
  ornament: OrnamentKey;
}

interface SceneController {
  setOrnament: (key: OrnamentKey) => void;
}

const PANEL_CENTERS = [-0.91, 0.91] as const;
const POST_CENTERS = [-1.82, 0, 1.82] as const;
const PANEL_Y = 1.18;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    g.addColorStop(0, "rgba(255, 214, 165, 1)");
    g.addColorStop(0.16, "rgba(255, 151, 64, 0.92)");
    g.addColorStop(0.38, "rgba(224, 122, 34, 0.5)");
    g.addColorStop(0.68, "rgba(224, 122, 34, 0.15)");
    g.addColorStop(1, "rgba(224, 122, 34, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeEnvironmentCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const base = ctx.createLinearGradient(0, 0, 0, 256);
  base.addColorStop(0, "#11131a");
  base.addColorStop(0.55, "#0a0b0f");
  base.addColorStop(1, "#050506");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);

  const softbox = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string
  ) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    ctx.restore();
  };

  // Cool studio key, warm copper back strip, cool fill.
  softbox(128, 62, 120, 48, "rgba(210,225,255,0.95)");
  softbox(378, 128, 95, 70, "rgba(255,130,45,0.9)");
  softbox(470, 54, 70, 34, "rgba(130,150,200,0.5)");
  return c;
}

function makeTexturePair(
  key: OrnamentKey,
  maxAnisotropy: number
): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const color = new THREE.CanvasTexture(createOrnamentCanvas(key, "albedo"));
  color.colorSpace = THREE.SRGBColorSpace;
  color.anisotropy = maxAnisotropy;
  color.needsUpdate = true;

  const bump = new THREE.CanvasTexture(createOrnamentCanvas(key, "bump"));
  bump.anisotropy = maxAnisotropy;
  bump.needsUpdate = true;
  return { color, bump };
}

export function MetalitaScene({ ornament }: MetalitaSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<SceneController | null>(null);
  const [ready, setReady] = useState(false);

  const ornamentsRef = useRef(ornament);
  ornamentsRef.current = ornament;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reducedMotion = reducedMotionQuery.matches;
    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener("change", onReducedChange);

    let disposed = false;
    let readySent = false;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    const isSmallScreen = () => width < 768;

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isSmallScreen() ? 1.5 : 1.8)
    );
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08080a);
    scene.fog = new THREE.FogExp2(0x08080a, 0.042);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

    // Studio environment for believable metallic reflections.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envCanvas = makeEnvironmentCanvas();
    const envSource = new THREE.CanvasTexture(envCanvas);
    envSource.mapping = THREE.EquirectangularReflectionMapping;
    envSource.colorSpace = THREE.SRGBColorSpace;
    const envRT = pmrem.fromEquirectangular(envSource);
    scene.environment = envRT.texture;
    envSource.dispose();
    pmrem.dispose();

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures: Record<
      OrnamentKey,
      { color: THREE.CanvasTexture; bump: THREE.CanvasTexture }
    > = {
      zhivopis: makeTexturePair("zhivopis", maxAniso),
      abstrakciya: makeTexturePair("abstrakciya", maxAniso),
    };
    const initialPair = textures[ornamentsRef.current];

    // Materials
    const steelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#272a30"),
      metalness: 0.88,
      roughness: 0.32,
      envMapIntensity: 0.95,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#151619"),
      metalness: 0.08,
      roughness: 0.93,
      envMapIntensity: 0.35,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e07a22"),
      metalness: 0.78,
      roughness: 0.28,
      emissive: new THREE.Color("#411602"),
      emissiveIntensity: 0.45,
      envMapIntensity: 0.9,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0a0b0d"),
      metalness: 0.4,
      roughness: 0.56,
      envMapIntensity: 0.55,
    });
    const panelMaterial = new THREE.MeshStandardMaterial({
      map: initialPair.color,
      bumpMap: initialPair.bump,
      bumpScale: 0.55,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      metalness: 0.74,
      roughness: 0.34,
      envMapIntensity: 0.95,
    });
    const panelDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      alphaMap: initialPair.bump,
      alphaTest: 0.5,
    });

    // Floor + architectural grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      floorMat
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, 0x353843, 0x1b1d22);
    grid.position.y = 0.004;
    const gridMat = grid.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    gridMat.depthWrite = false;
    scene.add(grid);

    // Fence hierarchy: fence (world placement) → pivot (cursor tilt) → model.
    const fence = new THREE.Group();
    scene.add(fence);
    const pivot = new THREE.Group();
    pivot.position.y = 1.15;
    fence.add(pivot);
    const model = new THREE.Group();
    model.position.y = -1.15;
    pivot.add(model);

    const box = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
      castShadow = true,
      receiveShadow = true
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      model.add(mesh);
      return mesh;
    };

    // Continuous concrete plinth.
    box(4.06, 0.14, 0.34, 0, 0.07, 0, concreteMat, true, true);

    // Three square steel posts with caps and thin copper collars.
    for (const px of POST_CENTERS) {
      box(0.16, 2.36, 0.16, px, 1.18, 0, steelMat);
      box(0.2, 0.05, 0.2, px, 2.385, 0, steelMat);
      const finial = new THREE.Mesh(
        new THREE.ConeGeometry(0.115, 0.065, 4),
        steelMat
      );
      finial.position.set(px, 2.442, 0);
      finial.rotation.y = Math.PI / 4;
      finial.castShadow = true;
      model.add(finial);
      box(0.175, 0.016, 0.175, px, 2.31, 0, copperMat, false, false);
      box(0.22, 0.035, 0.22, px, 0.018, 0, steelMat);
    }

    // Two ornamented panels, frame bars + laser-cut sheet.
    const ornamentGeo = new THREE.PlaneGeometry(1.48, 1.78);
    const mirroredGeo = ornamentGeo.clone();
    const uvAttr = mirroredGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setX(i, 1 - uvAttr.getX(i));
    }
    uvAttr.needsUpdate = true;

    PANEL_CENTERS.forEach((cx, index) => {
      // Outer frame: top/bottom rails, side stiles.
      box(1.62, 0.07, 0.08, cx, 2.105, 0, steelMat);
      box(1.62, 0.07, 0.08, cx, 0.255, 0, steelMat);
      box(0.07, 1.78, 0.075, cx - 0.775, PANEL_Y, 0, steelMat);
      box(0.07, 1.78, 0.075, cx + 0.775, PANEL_Y, 0, steelMat);
      // Small copper corner pins add a machined detail.
      for (const sx of [-0.775, 0.775]) {
        for (const sy of [-0.925, 0.925]) {
          box(0.028, 0.028, 0.088, cx + sx, PANEL_Y + sy, 0, copperMat, false, false);
        }
      }

      const sheet = new THREE.Mesh(
        index === 0 ? ornamentGeo : mirroredGeo,
        panelMaterial
      );
      sheet.position.set(cx, PANEL_Y, 0.012);
      sheet.castShadow = true;
      sheet.receiveShadow = true;
      sheet.customDepthMaterial = panelDepthMaterial;
      model.add(sheet);
    });

    // Lighting: cool architectural key, subtle fill, warm rim.
    scene.add(new THREE.HemisphereLight(0x7f8aa6, 0x08080a, 0.55));
    const keyLight = new THREE.DirectionalLight(0xd8e2f5, 2.35);
    keyLight.position.set(4.5, 6.8, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isSmallScreen() ? 1024 : 1536, isSmallScreen() ? 1024 : 1536);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6e7c98, 0.75);
    fillLight.position.set(-5, 3.2, 4.5);
    scene.add(fillLight);

    const warmRim = new THREE.DirectionalLight(0xff8a3a, 1.35);
    warmRim.position.set(-4.5, 3.8, -4);
    scene.add(warmRim);

    // Copper spotlight behind the fence — projects the cut pattern.
    const spot = new THREE.SpotLight(0xff7b1f, 0, 18, 1.0, 0.8, 1.7);
    spot.position.set(0, 1.9, -2.7);
    spot.target.position.set(0, 0.75, 1.1);
    spot.castShadow = true;
    const shadowSize = isSmallScreen() ? 512 : 1024;
    spot.shadow.mapSize.set(shadowSize, shadowSize);
    spot.shadow.camera.near = 0.5;
    spot.shadow.camera.far = 16;
    spot.shadow.bias = -0.0012;
    spot.shadow.normalBias = 0.02;
    scene.add(spot);
    scene.add(spot.target);

    // Volumetric copper glow sprite that follows the pointer behind cutouts.
    const glowTexture = makeGlowTexture();
    const glowMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xff7c22,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.position.set(0, 1.25, -0.62);
    glow.scale.set(5.6, 5.6, 1);
    scene.add(glow);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0x8f3f0d,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      fog: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(0.4, 1.45, -2.2);
    halo.scale.set(11.5, 8.5, 1);
    scene.add(halo);

    // Sparse warm dust motes catch the backlight.
    const dustCount = isSmallScreen() ? 70 : 120;
    const dustPositions = new Float32Array(dustCount * 3);
    let dustSeed = 1337;
    const dustRand = () => {
      dustSeed = (dustSeed * 1664525 + 1013904223) >>> 0;
      return dustSeed / 4294967296;
    };
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (dustRand() - 0.5) * 8.5;
      dustPositions[i * 3 + 1] = 0.15 + dustRand() * 3.2;
      dustPositions[i * 3 + 2] = -2.2 + dustRand() * 5.2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustPositions, 3)
    );
    const dustMat = new THREE.PointsMaterial({
      color: 0xffc08a,
      size: 0.018,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const state = {
      targetX: 0,
      targetY: 0,
      pointerX: 0,
      pointerY: 0,
      hasPointer: false,
      dragging: false,
      lastDragX: 0,
      dragTarget: 0,
      drag: 0,
      time: 0,
    };

    const layout = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (!w || !h) return;
      width = w;
      height = h;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 1.8)
      );
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (w >= 1024) {
        fence.position.x = 1.2;
        camera.fov = 34;
        camera.position.set(0.15, 1.3, 6.25);
        camera.lookAt(0.35, 1.22, 0);
      } else if (w >= 768) {
        fence.position.x = 0.8;
        camera.fov = 34;
        camera.position.set(0.1, 1.38, 6.9);
        camera.lookAt(0.15, 1.2, 0);
      } else {
        fence.position.x = 0;
        camera.fov = 36;
        camera.position.set(0.12, 1.42, 7.15);
        camera.lookAt(0.08, 1.12, 0);
      }
      camera.updateProjectionMatrix();
    };
    layout();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      state.targetX = nx;
      state.targetY = ny;
      state.hasPointer = e.pointerType === "mouse" || state.hasPointer;
      if (state.dragging) {
        const dx = e.clientX - state.lastDragX;
        state.lastDragX = e.clientX;
        if (e.pointerType !== "mouse") {
          state.hasPointer = true;
          state.dragTarget = clamp(
            state.dragTarget + dx * 0.006,
            -0.75,
            0.75
          );
        } else {
          state.dragTarget = clamp(
            state.dragTarget + dx * 0.004,
            -0.75,
            0.75
          );
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      state.dragging = true;
      state.lastDragX = e.clientX;
      container.setPointerCapture?.(e.pointerId);
      if (e.pointerType !== "mouse") {
        state.hasPointer = true;
        const rect = container.getBoundingClientRect();
        if (rect.width && rect.height) {
          state.targetX = clamp(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -1,
            1
          );
          state.targetY = clamp(
            ((e.clientY - rect.top) / rect.height) * 2 - 1,
            -1,
            1
          );
        }
      }
    };
    const endDrag = (e: PointerEvent) => {
      state.dragging = false;
      if (container.hasPointerCapture?.(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
    };
    const onPointerLeave = () => {
      if (state.dragging) return;
      state.hasPointer = false;
      state.targetX = 0;
      state.targetY = 0;
      state.dragTarget = 0;
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointercancel", endDrag);
    container.addEventListener("pointerleave", onPointerLeave);

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const controller: SceneController = {
      setOrnament: (key) => {
        const pair = textures[key];
        panelMaterial.map = pair.color;
        panelMaterial.bumpMap = pair.bump;
        panelMaterial.needsUpdate = true;
        panelDepthMaterial.alphaMap = pair.bump;
        panelDepthMaterial.needsUpdate = true;
      },
    };
    controller.setOrnament(ornamentsRef.current);
    apiRef.current = controller;

    const clock = new THREE.Clock();
    let raf = 0;

    const frame = () => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!isVisible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      state.time += dt;
      const t = state.time;

      const smooth = 1 - Math.exp(-dt * 5.5);
      state.pointerX += (state.targetX - state.pointerX) * smooth;
      state.pointerY += (state.targetY - state.pointerY) * smooth;
      state.drag += (state.dragTarget - state.drag) * (1 - Math.exp(-dt * 4.5));

      const idleAmount = state.hasPointer || state.dragging ? 0.15 : 1;
      const idleX = reducedMotion ? 0 : Math.sin(t * 0.22) * 0.09 * idleAmount;
      const idleY = reducedMotion
        ? 0
        : Math.sin(t * 0.17 + 1.2) * 0.035 * idleAmount;
      const px = state.pointerX + (state.hasPointer ? 0 : idleX);
      const py = state.pointerY + (state.hasPointer ? 0 : idleY);

      const baseRotY = -0.08;
      pivot.rotation.y = baseRotY + px * 0.15 + state.drag;
      pivot.rotation.x = -py * 0.032;
      fence.position.z = px * 0.04;

      // Copper light + glow follow the cursor; idle drift keeps the stage alive.
      const lightX =
        state.pointerX +
        (state.hasPointer || reducedMotion
          ? 0
          : Math.sin(t * 0.26) * 0.28);
      const lightY =
        state.pointerY +
        (state.hasPointer || reducedMotion
          ? 0
          : Math.cos(t * 0.21) * 0.14);

      glow.position.x = lightX * 1.15;
      glow.position.y = 1.25 - lightY * 0.55;
      spot.position.x = lightX * 2.15;
      spot.position.y = 2.05 - lightY * 0.85;
      spot.target.position.x = lightX * 0.72;
      spot.target.position.y = 0.78 - lightY * 0.22;

      spot.intensity += (135 - spot.intensity) * (1 - Math.exp(-dt * 6));
      glowMat.opacity += (0.86 - glowMat.opacity) * (1 - Math.exp(-dt * 5));
      haloMat.opacity += (0.34 - haloMat.opacity) * (1 - Math.exp(-dt * 4));
      warmRim.intensity += (1.35 - warmRim.intensity) * (1 - Math.exp(-dt * 4));

      if (!reducedMotion) {
        dust.rotation.y = Math.sin(t * 0.07) * 0.05;
      }
      renderer.render(scene, camera);
      if (!readySent) {
        readySent = true;
        setReady(true);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedMotionQuery.removeEventListener("change", onReducedChange);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerup", endDrag);
      container.removeEventListener("pointercancel", endDrag);
      container.removeEventListener("pointerleave", onPointerLeave);
      apiRef.current = null;

      const disposedMaterials = new Set<THREE.Material>();
      scene.traverse((obj) => {
        const withGeometry = obj as Partial<THREE.Mesh>;
        withGeometry.geometry?.dispose();
        const material = withGeometry.material;
        const list = Array.isArray(material) ? material : material ? [material] : [];
        for (const m of list) {
          if (!disposedMaterials.has(m)) {
            disposedMaterials.add(m);
            m.dispose();
          }
        }
      });
      Object.values(textures).forEach((pair) => {
        pair.color.dispose();
        pair.bump.dispose();
      });
      glowTexture.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    apiRef.current?.setOrnament(ornament);
  }, [ornament]);

  const currentMeta = ORNAMENT_BY_KEY[ornament];

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Интерактивная 3D-модель забора METAlita с орнаментом «${currentMeta.label}»`}
      className="absolute inset-0 z-0 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
    >
      {/* Poster shown until WebGL is ready (and as static fallback). */}
      <Image
        src="/bento-grids/fence-metalita.webp"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        className={`pointer-events-none object-cover object-center transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-40"
        }`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
