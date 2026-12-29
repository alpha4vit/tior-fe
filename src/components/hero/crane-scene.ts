import * as THREE from "three";

/**
 * TIOR — procedural 3D tower crane experience for the Home Hero.
 *
 * Everything is generated in code (no external .glb / textures):
 *  - lattice mast with climbing ladder, copper conduit and anchor base
 *  - slewing unit, A-frame cathead with pendant ties
 *  - operator cabin with warm copper glass + glow
 *  - counter-jib with concrete counterweights, winch and copper railing
 *  - lattice jib boom, tip sheave, work lamps
 *  - trolley + double-fall cable + hook block with pendulum inertia
 *  - blueprint site-plan floor, studio lights, dust motes
 *
 * The jib slews toward the pointer, the trolley travels with pointer Y,
 * the camera adds subtle parallax and the copper rim light reacts too.
 * The whole WebGL graph is disposed on unmount.
 */

export interface CraneExperience {
  dispose: () => void;
}

interface CraneOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  onReady?: () => void;
}

interface Strut {
  a: THREE.Vector3;
  b: THREE.Vector3;
}

interface SceneRig {
  crane: THREE.Group;
  slew: THREE.Group;
  trolley: THREE.Group;
  hookPivot: THREE.Group;
  hookHead: THREE.Group;
  beaconMat: THREE.SpriteMaterial;
  cabLight: THREE.PointLight;
  cabHaloMat: THREE.SpriteMaterial;
  lampGlowMats: THREE.SpriteMaterial[];
}

const MAST_BASE_Y = 0.62;
const MAST_TOP_Y = 10.2;
const MAST_HALF = 0.62;
const JIB_ROOT_X = 0.72;
const JIB_TIP_X = 11.8;
const JIB_ROOT_TOP_Y = 1.16;
const JIB_TIP_TOP_Y = 0.9;
const JIB_BOTTOM_Y = 0.5;
const COUNTER_END_X = -4.7;
const HOOK_CABLE = 3.9;
const SLEW_BASE = -0.36;

const UP = new THREE.Vector3(0, 1, 0);
const FOG_COLOR = 0x08080a;
const WARM_RIM_INTENSITY = 3.4;
const WARM_KEY_INTENSITY = 64;
const POOL_INTENSITY = 320;
const CAB_LIGHT_INTENSITY = 22;
const BACKDROP_OPACITY = 0.42;

function v3(x: number, y: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x, y, z);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function jibTopY(x: number): number {
  return (
    JIB_ROOT_TOP_Y +
    ((x - JIB_ROOT_X) * (JIB_TIP_TOP_Y - JIB_ROOT_TOP_Y)) /
      (JIB_TIP_X - JIB_ROOT_X)
  );
}

function createStrutInstances(
  struts: Strut[],
  radius: number,
  material: THREE.Material,
  radialSegments = 6
): THREE.InstancedMesh {
  const geometry = new THREE.CylinderGeometry(1, 1, 1, radialSegments, 1, false);
  const mesh = new THREE.InstancedMesh(
    geometry,
    material,
    Math.max(struts.length, 1)
  );
  const dir = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();

  struts.forEach((strut, index) => {
    dir.subVectors(strut.b, strut.a);
    const length = dir.length();
    mid.addVectors(strut.a, strut.b).multiplyScalar(0.5);
    quat.setFromUnitVectors(UP, dir.normalize());
    scale.set(radius, length, radius);
    matrix.compose(mid, quat, scale);
    mesh.setMatrixAt(index, matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

function addPipe(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  material: THREE.Material,
  radialSegments = 8,
  castShadow = true
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const length = dir.length();
  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    length,
    radialSegments,
    1,
    false
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(
  parent: THREE.Object3D,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/* -------------------------------------------------------------------------- */
/*  Procedural textures                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Radial glow sprite map generated analytically into a DataTexture.
 *
 * A 2D canvas radial gradient is stored premultiplied and then un-premultiplied
 * on WebGL upload; on iOS WebKit that low-alpha path amplifies per-channel
 * quantization into visible dark/coloured specks on the additive halo sprite.
 * Feeding exact RGBA bytes avoids the canvas/premultiply pipeline entirely.
 */
function makeGlowTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const stops: Array<[number, number]> = [
    [0, 1],
    [0.18, 0.82],
    [0.42, 0.3],
    [0.72, 0.07],
    [1, 0],
  ];
  const half = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r = Math.min(Math.sqrt(dx * dx + dy * dy), 1);
      let alpha = 0;
      for (let i = 1; i < stops.length; i++) {
        const [r1, a1] = stops[i];
        const [r0, a0] = stops[i - 1];
        if (r <= r1) {
          const t = (r - r0) / (r1 - r0);
          alpha = a0 + (a1 - a0) * t;
          break;
        }
      }
      const p = (y * size + x) * 4;
      data[p] = 255;
      data[p + 1] = 255;
      data[p + 2] = 255;
      data[p + 3] = Math.round(clamp(alpha, 0, 1) * 255);
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

interface AmbientGradient {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: [number, number, number];
  stops: Array<[number, number]>;
}

/**
 * Opaque studio backdrop matching HeroStage's CSS ambient gradients.
 * Rendering it inside WebGL lets the canvas stay opaque (alpha: false), which
 * sidesteps iOS Safari's transparent-canvas compositing artifacts (noise on
 * large additive gradients) and avoids a full-screen alpha layer on mobile.
 */
function makeAmbientTexture(mobile: boolean): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const baseTop: [number, number, number] = [8, 8, 10];
  const baseMid: [number, number, number] = [7, 7, 9];
  const baseBot: [number, number, number] = [8, 8, 10];

  const warm: AmbientGradient = mobile
    ? {
        cx: 0.5,
        cy: 0.24,
        rx: 0.7,
        ry: 0.34,
        color: [224, 122, 34],
        stops: [
          [0, 0.34],
          [0.45, 0.11],
          [0.78, 0],
        ],
      }
    : {
        cx: 0.72,
        cy: 0.42,
        rx: 0.58,
        ry: 0.62,
        color: [224, 122, 34],
        stops: [
          [0, 0.34],
          [0.38, 0.11],
          [0.72, 0],
        ],
      };
  const cool: AmbientGradient = mobile
    ? {
        cx: 0.2,
        cy: 0.1,
        rx: 0.6,
        ry: 0.3,
        color: [86, 104, 146],
        stops: [
          [0, 0.12],
          [0.7, 0],
        ],
      }
    : {
        cx: 0.16,
        cy: 0.18,
        rx: 0.46,
        ry: 0.52,
        color: [86, 104, 146],
        stops: [
          [0, 0.14],
          [0.68, 0],
        ],
      };

  const gradientAlpha = (g: AmbientGradient, u: number, v: number): number => {
    const dx = (u - g.cx) / g.rx;
    const dy = (v - g.cy) / g.ry;
    const r = Math.sqrt(dx * dx + dy * dy);
    for (let i = 1; i < g.stops.length; i++) {
      const [r1, a1] = g.stops[i];
      const [r0, a0] = g.stops[i - 1];
      if (r <= r1) {
        const t = (r - r0) / (r1 - r0);
        return a0 + (a1 - a0) * t;
      }
    }
    return 0;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Texture rows are uploaded bottom-up; flip v so row 0 is the top edge.
      const u = (x + 0.5) / size;
      const v = 1 - (y + 0.5) / size;
      const t = v;
      let r: number;
      let g: number;
      let b: number;
      if (t < 0.55) {
        const k = t / 0.55;
        r = baseTop[0] + (baseMid[0] - baseTop[0]) * k;
        g = baseTop[1] + (baseMid[1] - baseTop[1]) * k;
        b = baseTop[2] + (baseMid[2] - baseTop[2]) * k;
      } else {
        const k = (t - 0.55) / 0.45;
        r = baseMid[0] + (baseBot[0] - baseMid[0]) * k;
        g = baseMid[1] + (baseBot[1] - baseMid[1]) * k;
        b = baseMid[2] + (baseBot[2] - baseMid[2]) * k;
      }
      const coolA = gradientAlpha(cool, u, v);
      r = r * (1 - coolA) + cool.color[0] * coolA;
      g = g * (1 - coolA) + cool.color[1] * coolA;
      b = b * (1 - coolA) + cool.color[2] * coolA;
      const warmA = gradientAlpha(warm, u, v);
      r = r * (1 - warmA) + warm.color[0] * warmA;
      g = g * (1 - warmA) + warm.color[1] * warmA;
      b = b * (1 - warmA) + warm.color[2] * warmA;
      const p = (y * size + x) * 4;
      data[p] = Math.round(clamp(r, 0, 255));
      data[p + 1] = Math.round(clamp(g, 0, 255));
      data[p + 2] = Math.round(clamp(b, 0, 255));
      data[p + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

function makeEnvironmentCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const base = ctx.createLinearGradient(0, 0, 0, 256);
  base.addColorStop(0, "#10131b");
  base.addColorStop(0.5, "#08090d");
  base.addColorStop(1, "#040405");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);

  const glow = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  };

  // Cool studio key, warm copper strip, soft fill.
  glow(120, 58, 118, 50, "rgba(214,228,255,0.95)");
  glow(392, 132, 100, 72, "rgba(255,128,42,0.95)");
  glow(470, 44, 62, 32, "rgba(128,150,205,0.55)");
  glow(250, 220, 200, 40, "rgba(224,122,34,0.22)");
  return canvas;
}

function makeCabTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const glass = ctx.createLinearGradient(0, 0, 0, size);
    glass.addColorStop(0, "#ffd39c");
    glass.addColorStop(0.32, "#f7a04c");
    glass.addColorStop(0.68, "#c85f18");
    glass.addColorStop(1, "#57250a");
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, size, size);

    // Operator lamp hotspot.
    const lamp = ctx.createRadialGradient(86, 54, 0, 86, 54, 150);
    lamp.addColorStop(0, "rgba(255,244,222,0.75)");
    lamp.addColorStop(0.4, "rgba(255,205,146,0.25)");
    lamp.addColorStop(1, "rgba(255,205,146,0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, size, size);

    // Glass reflection streaks.
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(96, 0);
    ctx.lineTo(20, 190);
    ctx.lineTo(0, 190);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(130, 0);
    ctx.lineTo(160, 0);
    ctx.lineTo(64, 256);
    ctx.lineTo(40, 256);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Faint operator silhouette behind the glass.
    ctx.fillStyle = "rgba(38,20,10,0.36)";
    ctx.beginPath();
    ctx.arc(154, 140, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(154, 212, 44, 52, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(132, 196, 44, 60);
    // Console.
    ctx.fillStyle = "rgba(30,16,8,0.42)";
    ctx.beginPath();
    ctx.moveTo(0, 222);
    ctx.lineTo(74, 198);
    ctx.lineTo(92, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeBlueprintTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Grid.
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 32) {
      const fine = i % 128 !== 0;
      ctx.strokeStyle = fine
        ? "rgba(255,255,255,0.045)"
        : "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.moveTo(i + 0.5, 0);
      ctx.lineTo(i + 0.5, size);
      ctx.moveTo(0, i + 0.5);
      ctx.lineTo(size, i + 0.5);
      ctx.stroke();
    }

    // Crosshair axes.
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(c - 460, c);
    ctx.lineTo(c + 460, c);
    ctx.moveTo(c, c - 460);
    ctx.lineTo(c, c + 460);
    ctx.stroke();
    ctx.setLineDash([]);

    // Concentric slewing-radius rings.
    const rings: Array<{ r: number; color: string; dash: number[] }> = [
      { r: 118, color: "rgba(224,122,34,0.62)", dash: [] },
      { r: 214, color: "rgba(255,255,255,0.2)", dash: [] },
      { r: 318, color: "rgba(255,255,255,0.13)", dash: [10, 12] },
      { r: 402, color: "rgba(224,122,34,0.28)", dash: [4, 16] },
    ];
    rings.forEach(({ r, color, dash }) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = r === 118 ? 2 : 1.4;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Radial ticks around the main radius.
    for (let deg = 0; deg < 360; deg += 6) {
      const angle = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const inner = 300;
      const outer = major ? 330 : 314;
      ctx.strokeStyle =
        deg % 90 === 0
          ? "rgba(224,122,34,0.68)"
          : major
            ? "rgba(255,255,255,0.36)"
            : "rgba(255,255,255,0.18)";
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
      ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
      ctx.stroke();
    }

    // Corner registration marks.
    const mark = (x: number, y: number) => {
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 16, y);
      ctx.lineTo(x + 16, y);
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x, y + 16);
      ctx.stroke();
      ctx.strokeStyle = "rgba(224,122,34,0.8)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 6, y - 6, 12, 12);
    };
    mark(72, 72);
    mark(size - 72, 72);
    mark(72, size - 72);
    mark(size - 72, size - 72);

    // Drafting annotations.
    ctx.font =
      '500 19px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.fillText("TIOR // SITE PLAN 01", 104, 79);
    ctx.fillStyle = "rgba(224,122,34,0.8)";
    ctx.fillText("SLEW R 11 800", c + 150, c - 232);
    ctx.fillStyle = "rgba(255,255,255,0.36)";
    ctx.fillText("±0.000", c + 54, c + 330);
    ctx.fillText("53°54′N 27°34′E", size - 300, size - 96);
    ctx.fillStyle = "rgba(224,122,34,0.7)";
    ctx.fillText("МАЧТА 10 200", 104, 108);

    // Copper datum dot at the crane axis.
    ctx.strokeStyle = "rgba(224,122,34,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(224,122,34,0.85)";
    ctx.beginPath();
    ctx.arc(c, c, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* -------------------------------------------------------------------------- */
/*  Crane model                                                                */
/* -------------------------------------------------------------------------- */

function buildCrane(
  materials: {
    steelDark: THREE.MeshStandardMaterial;
    steelMid: THREE.MeshStandardMaterial;
    steelLight: THREE.MeshStandardMaterial;
    copper: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
    glass: THREE.MeshBasicMaterial;
    lamp: THREE.MeshBasicMaterial;
  },
  glowTexture: THREE.Texture
): SceneRig {
  const { steelDark, steelMid, steelLight, copper, concrete, glass, lamp } =
    materials;

  const crane = new THREE.Group();

  /* ---- Foundation ---- */
  addBox(crane, 3.7, 0.28, 3.7, 0, 0.14, 0, concrete);
  addBox(crane, 2.35, 0.34, 2.35, 0, 0.45, 0, concrete);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        crane,
        0.36,
        0.045,
        0.36,
        sx * MAST_HALF,
        0.645,
        sz * MAST_HALF,
        copper,
        false,
        true
      );
    }
  }

  /* ---- Mast ---- */
  const corners: Array<[number, number]> = [
    [MAST_HALF, MAST_HALF],
    [MAST_HALF, -MAST_HALF],
    [-MAST_HALF, -MAST_HALF],
    [-MAST_HALF, MAST_HALF],
  ];
  const faces: Array<[[number, number], [number, number]]> = [
    [corners[0], corners[1]],
    [corners[1], corners[2]],
    [corners[2], corners[3]],
    [corners[3], corners[0]],
  ];
  const mastHeight = MAST_TOP_Y - MAST_BASE_Y;
  const panelCount = 10;
  const panelH = mastHeight / panelCount;

  const chordStruts: Strut[] = corners.map(([x, z]) => ({
    a: v3(x, MAST_BASE_Y, z),
    b: v3(x, MAST_TOP_Y, z),
  }));
  crane.add(createStrutInstances(chordStruts, 0.06, steelDark, 8));

  const battens: Strut[] = [];
  const diagonals: Strut[] = [];
  for (let i = 1; i <= panelCount; i++) {
    const y = MAST_BASE_Y + i * panelH;
    faces.forEach(([a, b]) => {
      battens.push({ a: v3(a[0], y, a[1]), b: v3(b[0], y, b[1]) });
    });
  }
  for (let i = 0; i < panelCount; i++) {
    const y0 = MAST_BASE_Y + i * panelH;
    const y1 = y0 + panelH;
    faces.forEach(([a, b]) => {
      if (i % 2 === 0) {
        diagonals.push({ a: v3(a[0], y0, a[1]), b: v3(b[0], y1, b[1]) });
      } else {
        diagonals.push({ a: v3(b[0], y0, b[1]), b: v3(a[0], y1, a[1]) });
      }
    });
  }
  crane.add(createStrutInstances(battens, 0.028, steelMid, 6));
  crane.add(createStrutInstances(diagonals, 0.026, steelMid, 6));

  // Climbing ladder inside the mast.
  const ladderStruts: Strut[] = [
    { a: v3(-0.3, MAST_BASE_Y + 0.3, -0.46), b: v3(-0.3, MAST_TOP_Y - 0.2, -0.46) },
    { a: v3(-0.3, MAST_BASE_Y + 0.3, -0.2), b: v3(-0.3, MAST_TOP_Y - 0.2, -0.2) },
  ];
  for (let y = MAST_BASE_Y + 0.7; y < MAST_TOP_Y - 0.3; y += 0.36) {
    ladderStruts.push({ a: v3(-0.3, y, -0.46), b: v3(-0.3, y, -0.2) });
  }
  crane.add(createStrutInstances(ladderStruts, 0.016, steelLight, 5));

  // Copper service conduit up the mast corner.
  addPipe(
    crane,
    v3(MAST_HALF + 0.075, MAST_BASE_Y, MAST_HALF + 0.075),
    v3(MAST_HALF + 0.075, MAST_TOP_Y - 0.15, MAST_HALF + 0.075),
    0.02,
    copper,
    6,
    false
  );

  // Collars.
  const addBand = (y: number, thickness: number, material: THREE.Material) => {
    faces.forEach(([a, b]) => {
      const ax = a[0] * 1.08;
      const az = a[1] * 1.08;
      const bx = b[0] * 1.08;
      const bz = b[1] * 1.08;
      addPipe(crane, v3(ax, y, az), v3(bx, y, bz), thickness, material, 4, false);
    });
  };
  addBand(MAST_BASE_Y + 0.16, 0.075, copper);
  addBand(MAST_TOP_Y - 0.42, 0.06, steelMid);
  addBand(MAST_TOP_Y - 0.95, 0.035, copper);

  /* ---- Slewing upper works ---- */
  const slew = new THREE.Group();
  slew.position.y = MAST_TOP_Y;
  crane.add(slew);

  const turntable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.03, 0.26, 28),
    steelDark
  );
  turntable.position.y = 0.13;
  turntable.castShadow = true;
  turntable.receiveShadow = true;
  slew.add(turntable);

  const gearRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.045, 8, 48),
    copper
  );
  gearRing.rotation.x = Math.PI / 2;
  gearRing.position.y = 0.27;
  gearRing.castShadow = true;
  slew.add(gearRing);

  const boltStruts: Strut[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const x = Math.cos(angle) * 0.75;
    const z = Math.sin(angle) * 0.75;
    boltStruts.push({ a: v3(x, 0.25, z), b: v3(x, 0.33, z) });
  }
  slew.add(createStrutInstances(boltStruts, 0.032, steelMid, 6));

  // ---- Cathead (A-frame peak) ----
  const apex = v3(-0.42, 3.5, 0);
  const catBase: THREE.Vector3[] = [
    v3(-0.74, 0.27, -0.42),
    v3(-0.74, 0.27, 0.42),
    v3(0.2, 0.27, -0.42),
    v3(0.2, 0.27, 0.42),
  ];
  const catEdges: Array<[number, number]> = [
    [0, 1],
    [1, 3],
    [3, 2],
    [2, 0],
  ];
  const catLegs: Strut[] = catBase.map((p) => ({ a: p, b: apex }));
  slew.add(createStrutInstances(catLegs, 0.05, steelDark, 7));

  const catBrace: Strut[] = [];
  const catLevels = [0.4, 0.72];
  catLevels.forEach((t, li) => {
    const level = catBase.map((p) => p.clone().lerp(apex, t));
    catEdges.forEach(([i, j]) => {
      catBrace.push({ a: level[i], b: level[j] });
      if (li > 0) {
        const prev = catBase.map((p) => p.clone().lerp(apex, catLevels[li - 1]));
        if (li % 2 === 0) {
          catBrace.push({ a: prev[i], b: level[j] });
        } else {
          catBrace.push({ a: prev[j], b: level[i] });
        }
      }
    });
  });
  slew.add(createStrutInstances(catBrace, 0.024, steelMid, 5));

  const apexFinial = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), copper);
  apexFinial.position.copy(apex);
  apexFinial.castShadow = true;
  slew.add(apexFinial);

  const apexCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.075, 0.24, 10),
    copper
  );
  apexCap.position.copy(apex).add(v3(0, 0.2, 0));
  apexCap.castShadow = true;
  slew.add(apexCap);

  const apexLamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), lamp);
  apexLamp.position.copy(apex).add(v3(0, 0.36, 0));
  slew.add(apexLamp);

  const apexHaloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffa24a,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const apexHalo = new THREE.Sprite(apexHaloMat);
  apexHalo.position.copy(apexLamp.position);
  apexHalo.scale.setScalar(1.9);
  slew.add(apexHalo);

  // ---- Operator cabin ----
  const cab = new THREE.Group();
  cab.position.set(0.38, -0.42, 1.08);
  slew.add(cab);

  addBox(cab, 1.44, 0.14, 1.22, 0, -0.86, 0, steelDark);
  addBox(cab, 1.48, 0.12, 1.26, 0, 0.88, 0, steelDark);
  addBox(cab, 1.5, 0.05, 1.28, 0, 0.955, 0, steelMid, false, false);
  // Corner posts.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(cab, 0.09, 1.74, 0.09, sx * 0.665, 0.02, sz * 0.555, steelDark);
    }
  }
  // Glass volume (warm copper interior).
  const glassGeoFront = new THREE.PlaneGeometry(1.22, 1.56);
  const glassGeoBack = new THREE.PlaneGeometry(1.22, 1.56);
  const glassGeoSide = new THREE.PlaneGeometry(1.02, 1.56);
  const frontGlass = new THREE.Mesh(glassGeoFront, glass);
  frontGlass.position.set(0, 0.02, 0.586);
  cab.add(frontGlass);
  const backGlass = new THREE.Mesh(glassGeoBack, glass);
  backGlass.position.set(0, 0.02, -0.586);
  backGlass.rotation.y = Math.PI;
  cab.add(backGlass);
  const rightGlass = new THREE.Mesh(glassGeoSide, glass);
  rightGlass.position.set(0.656, 0.02, 0);
  rightGlass.rotation.y = Math.PI / 2;
  cab.add(rightGlass);
  const leftGlass = new THREE.Mesh(glassGeoSide, glass);
  leftGlass.position.set(-0.656, 0.02, 0);
  leftGlass.rotation.y = -Math.PI / 2;
  cab.add(leftGlass);

  // Copper mullions / trim.
  addBox(cab, 1.32, 0.045, 0.035, 0, 0.42, 0.61, copper, false, false);
  addBox(cab, 1.32, 0.045, 0.035, 0, -0.5, 0.61, copper, false, false);
  addBox(cab, 0.035, 0.045, 1.06, 0.668, 0.42, 0, copper, false, false);
  addBox(cab, 0.035, 0.045, 1.06, 0.668, -0.5, 0, copper, false, false);
  addBox(cab, 0.04, 1.52, 0.035, 0.21, 0.02, 0.605, steelDark, false, false);

  // Roof beacon + antenna.
  addPipe(cab, v3(-0.36, 0.96, 0.3), v3(-0.36, 1.12, 0.3), 0.018, steelMid, 6, false);
  const cabBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), lamp);
  cabBeacon.position.set(-0.36, 1.16, 0.3);
  cab.add(cabBeacon);
  const cabBeaconMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffb066,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const cabBeaconHalo = new THREE.Sprite(cabBeaconMat);
  cabBeaconHalo.position.copy(cabBeacon.position);
  cabBeaconHalo.scale.setScalar(1.25);
  cab.add(cabBeaconHalo);

  // Warm halo around the glass + interior light.
  const cabHaloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xff8a3c,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const cabHalo = new THREE.Sprite(cabHaloMat);
  cabHalo.position.set(0, 0.08, 0.95);
  cabHalo.scale.set(3.6, 3.6, 1);
  cab.add(cabHalo);

  const cabLight = new THREE.PointLight(0xff8a3c, CAB_LIGHT_INTENSITY, 6.5, 2);
  cabLight.position.set(0.05, 0.05, 0.35);
  cab.add(cabLight);

  // Diagonal support brackets under the cab.
  addPipe(slew, v3(-0.55, 0.08, 0.2), v3(-0.05, -1.26, 0.92), 0.055, steelDark, 7);
  addPipe(slew, v3(-0.55, 0.08, 0.05), v3(0.82, -1.26, 0.78), 0.055, steelDark, 7);

  /* ---- Counter-jib ---- */
  const counter = new THREE.Group();
  slew.add(counter);
  const counterLength = -0.5 - COUNTER_END_X; // 4.2
  addBox(
    counter,
    counterLength,
    0.07,
    0.98,
    -(0.5 + counterLength / 2),
    0.34,
    0,
    steelDark
  );

  // Under-deck truss.
  const cjChords: Strut[] = [-0.44, 0.44].map((z) => ({
    a: v3(-0.5, 0.04, z),
    b: v3(COUNTER_END_X, 0.04, z),
  }));
  counter.add(createStrutInstances(cjChords, 0.038, steelDark, 6));
  const cjTruss: Strut[] = [];
  const cjPanels = 5;
  const cjSeg = counterLength / cjPanels;
  for (let i = 0; i < cjPanels; i++) {
    const xA = -0.5 - i * cjSeg;
    const xB = xA - cjSeg;
    cjTruss.push({ a: v3(xB, 0.04, -0.44), b: v3(xB, 0.04, 0.44) });
    [-0.44, 0.44].forEach((z) => {
      cjTruss.push({ a: v3(xA, 0.32, z), b: v3(xB, 0.32, z) });
      cjTruss.push({ a: v3(xB, 0.04, z), b: v3(xB, 0.32, z) });
      if (i % 2 === 0) {
        cjTruss.push({ a: v3(xA, 0.32, z), b: v3(xB, 0.04, z) });
      } else {
        cjTruss.push({ a: v3(xA, 0.04, z), b: v3(xB, 0.32, z) });
      }
    });
  }
  counter.add(createStrutInstances(cjTruss, 0.022, steelMid, 5));

  // Railings.
  for (const z of [-0.5, 0.5]) {
    for (const x of [-0.78, -1.74, -2.7, -3.66, -4.62]) {
      addPipe(counter, v3(x, 0.37, z), v3(x, 1.18, z), 0.021, steelMid, 6, false);
    }
    addPipe(counter, v3(-0.74, 1.18, z), v3(-4.64, 1.18, z), 0.026, copper, 7, false);
    addPipe(counter, v3(-0.74, 0.78, z), v3(-4.64, 0.78, z), 0.017, steelMid, 6, false);
  }
  addPipe(counter, v3(-4.62, 1.18, -0.5), v3(-4.62, 1.18, 0.5), 0.026, copper, 7, false);

  // Counterweight slabs + retention frame.
  const slabY = [0.63, 1.16, 1.69];
  slabY.forEach((y) => {
    addBox(counter, 0.46, 0.5, 1.16, -4.3, y, 0, concrete);
    addBox(counter, 0.5, 0.05, 1.2, -4.3, y - 0.21, 0, copper, false, false);
  });
  for (const x of [-3.98, -4.62]) {
    for (const z of [-0.57, 0.57]) {
      addBox(counter, 0.07, 1.92, 0.07, x, 1.33, z, steelMid);
    }
  }
  for (const x of [-3.98, -4.62]) {
    addBox(counter, 0.07, 0.07, 1.24, x, 2.3, 0, steelMid);
  }
  for (const z of [-0.57, 0.57]) {
    addBox(counter, 0.71, 0.07, 0.07, -4.3, 2.3, z, steelMid);
  }

  // Winch + electrical cabinet.
  addBox(counter, 0.98, 0.42, 0.72, -1.55, 0.585, 0, steelDark);
  const winchDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.56, 18),
    steelMid
  );
  winchDrum.rotation.x = Math.PI / 2;
  winchDrum.position.set(-1.55, 0.7, 0);
  winchDrum.castShadow = true;
  counter.add(winchDrum);
  addBox(counter, 0.08, 0.5, 0.78, -2.08, 0.62, 0, steelDark);
  addBox(counter, 0.08, 0.5, 0.78, -1.02, 0.62, 0, steelDark);
  addBox(counter, 0.05, 0.3, 0.42, -2.13, 0.7, 0, copper, false, false);
  addBox(counter, 0.46, 0.42, 0.32, -0.82, 0.6, 0.3, steelDark);
  addBox(counter, 0.08, 0.05, 0.06, -0.82, 0.72, 0.47, lamp, false, false);

  // Counter-jib pendant ties from the cathead.
  const cjTies: Array<[THREE.Vector3, THREE.Vector3]> = [
    [apex, v3(-4.5, 1.19, -0.5)],
    [apex, v3(-4.5, 1.19, 0.5)],
  ];
  cjTies.forEach(([a, b]) => {
    addPipe(slew, a, b, 0.028, steelMid, 7);
    const sleeveA = a.clone().lerp(b, 0.2);
    const sleeveB = a.clone().lerp(b, 0.27);
    addPipe(slew, sleeveA, sleeveB, 0.055, copper, 8, false);
  });

  /* ---- Jib boom ---- */
  const jib = new THREE.Group();
  slew.add(jib);

  const topChord: Strut = {
    a: v3(JIB_ROOT_X, JIB_ROOT_TOP_Y, 0),
    b: v3(JIB_TIP_X, JIB_TIP_TOP_Y, 0),
  };
  jib.add(createStrutInstances([topChord], 0.056, steelDark, 8));

  const bottomChords: Strut[] = [-0.44, 0.44].map((z) => ({
    a: v3(JIB_ROOT_X, JIB_BOTTOM_Y, z),
    b: v3(JIB_TIP_X, JIB_BOTTOM_Y, z),
  }));
  jib.add(createStrutInstances(bottomChords, 0.05, steelDark, 8));

  const jibStruts: Strut[] = [];
  const jibPanels = 11;
  const jibSeg = (JIB_TIP_X - JIB_ROOT_X) / jibPanels;
  // Root end frame.
  jibStruts.push({
    a: v3(JIB_ROOT_X, JIB_BOTTOM_Y, -0.44),
    b: v3(JIB_ROOT_X, JIB_ROOT_TOP_Y, 0),
  });
  jibStruts.push({
    a: v3(JIB_ROOT_X, JIB_BOTTOM_Y, 0.44),
    b: v3(JIB_ROOT_X, JIB_ROOT_TOP_Y, 0),
  });
  for (let i = 0; i < jibPanels; i++) {
    const xA = JIB_ROOT_X + i * jibSeg;
    const xB = xA + jibSeg;
    const yTA = jibTopY(xA);
    const yTB = jibTopY(xB);
    jibStruts.push({
      a: v3(xB, JIB_BOTTOM_Y, -0.44),
      b: v3(xB, JIB_BOTTOM_Y, 0.44),
    });
    [-0.44, 0.44].forEach((z) => {
      jibStruts.push({ a: v3(xA, JIB_BOTTOM_Y, z), b: v3(xB, yTB, 0) });
      jibStruts.push({ a: v3(xB, JIB_BOTTOM_Y, z), b: v3(xB, yTB, 0) });
      if (i === 0) {
        jibStruts.push({ a: v3(xA, JIB_BOTTOM_Y, z), b: v3(xA, yTA, 0) });
      }
    });
  }
  jib.add(createStrutInstances(jibStruts, 0.025, steelMid, 5));

  // Copper collars at the jib root.
  addPipe(
    jib,
    v3(JIB_ROOT_X - 0.05, JIB_ROOT_TOP_Y, 0),
    v3(JIB_ROOT_X + 0.42, jibTopY(JIB_ROOT_X + 0.42), 0),
    0.072,
    copper
  );
  [-0.44, 0.44].forEach((z) => {
    addPipe(
      jib,
      v3(JIB_ROOT_X - 0.05, JIB_BOTTOM_Y, z),
      v3(JIB_ROOT_X + 0.5, JIB_BOTTOM_Y, z),
      0.064,
      copper
    );
  });

  // Jib pendant ties from the cathead.
  const jibTies: Array<[THREE.Vector3, THREE.Vector3]> = [
    [apex, v3(4.3, jibTopY(4.3) + 0.05, 0)],
    [apex, v3(9.7, jibTopY(9.7) + 0.05, 0)],
  ];
  jibTies.forEach(([a, b], index) => {
    addPipe(slew, a, b, 0.028, steelMid, 7);
    const t = index === 0 ? 0.3 : 0.24;
    const sleeveA = a.clone().lerp(b, t - 0.045);
    const sleeveB = a.clone().lerp(b, t + 0.045);
    addPipe(slew, sleeveA, sleeveB, 0.055, copper, 8, false);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), copper);
    node.position.copy(b);
    node.castShadow = true;
    slew.add(node);
  });

  // Jib tip sheave head.
  const tipY = jibTopY(JIB_TIP_X);
  const tipGroup = new THREE.Group();
  tipGroup.position.set(JIB_TIP_X + 0.06, tipY - 0.14, 0);
  slew.add(tipGroup);
  const tipSheave = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.14, 22),
    copper
  );
  tipSheave.rotation.x = Math.PI / 2;
  tipSheave.castShadow = true;
  tipGroup.add(tipSheave);
  addBox(tipGroup, 0.44, 0.46, 0.05, 0, 0, 0.11, steelDark);
  addBox(tipGroup, 0.44, 0.46, 0.05, 0, 0, -0.11, steelDark);
  const tipLamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), lamp);
  tipLamp.position.set(0.05, 0.34, 0);
  tipGroup.add(tipLamp);
  const tipHaloMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffa24a,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const tipHalo = new THREE.Sprite(tipHaloMat);
  tipHalo.position.copy(tipLamp.position);
  tipHalo.scale.setScalar(1.6);
  tipGroup.add(tipHalo);

  // Jib work lamps.
  const lampGlowMats: THREE.SpriteMaterial[] = [];
  [3.5, 7.2, 10.6].forEach((x) => {
    const y = jibTopY(x) - 0.08;
    const housing = addBox(jib, 0.24, 0.09, 0.18, x, y, 0, steelDark, false, false);
    housing.rotation.z = 0.08;
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.13), lamp);
    bulb.position.set(x, y - 0.06, 0);
    jib.add(bulb);
    const haloMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffa452,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    lampGlowMats.push(haloMat);
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(x, y - 0.1, 0);
    halo.scale.setScalar(1.55);
    jib.add(halo);
  });

  /* ---- Trolley + hook ---- */
  const trolley = new THREE.Group();
  trolley.position.set(7.4, 0, 0);
  slew.add(trolley);

  [-0.55, 0.55].forEach((z) => {
    addBox(trolley, 0.95, 0.28, 0.07, 0, 0.63, z, steelDark);
    addBox(trolley, 0.78, 0.05, 0.022, 0, 0.63, z + Math.sign(z) * 0.045, copper, false, false);
  });
  [-0.3, 0.3].forEach((x) => {
    addBox(trolley, 0.1, 0.1, 1.08, x, 0.76, 0, steelDark);
  });
  [-0.34, 0.34].forEach((x) => {
    [-0.44, 0.44].forEach((z) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.085, 16),
        steelLight
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.62, z);
      wheel.castShadow = true;
      trolley.add(wheel);
    });
  });
  addBox(trolley, 0.42, 0.28, 0.5, 0, 0.4, 0, steelMid);
  const trolleySheave = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.4, 18),
    copper
  );
  trolleySheave.rotation.x = Math.PI / 2;
  trolleySheave.position.set(0, 0.36, 0);
  trolleySheave.castShadow = true;
  trolley.add(trolleySheave);

  const hookPivot = new THREE.Group();
  hookPivot.position.set(trolley.position.x, 0.3, 0);
  slew.add(hookPivot);

  // Double-fall cable.
  [-0.1, 0.1].forEach((z) => {
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, HOOK_CABLE, 5),
      steelLight
    );
    cable.position.set(0, -HOOK_CABLE / 2, z);
    hookPivot.add(cable);
  });
  addBox(hookPivot, 0.2, 0.08, 0.34, 0, -0.3, 0, copper, false, false);

  const hookHead = new THREE.Group();
  hookHead.position.set(0, -HOOK_CABLE, 0);
  hookPivot.add(hookHead);

  [-0.1, 0.1].forEach((z) => {
    addBox(hookHead, 0.36, 0.48, 0.05, 0, -0.1, z, steelDark);
  });
  const hookSheave = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.15, 20),
    copper
  );
  hookSheave.rotation.x = Math.PI / 2;
  hookSheave.position.set(0, -0.12, 0);
  hookSheave.castShadow = true;
  hookHead.add(hookSheave);
  addBox(hookHead, 0.42, 0.07, 0.3, 0, 0.15, 0, copper);
  const swivel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.2, 12),
    steelLight
  );
  swivel.position.set(0, -0.42, 0);
  swivel.castShadow = true;
  hookHead.add(swivel);
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.042, 9, 22, Math.PI * 1.45),
    copper
  );
  hook.position.set(0, -0.64, 0);
  hook.rotation.z = Math.PI / 2;
  hook.castShadow = true;
  hookHead.add(hook);
  const hookTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), copper);
  hookTip.position.set(0.02, -0.72, 0);
  hookHead.add(hookTip);

  return {
    crane,
    slew,
    trolley,
    hookPivot,
    hookHead,
    beaconMat: apexHaloMat,
    cabLight,
    cabHaloMat,
    lampGlowMats,
  };
}

/* -------------------------------------------------------------------------- */
/*  Scene factory                                                              */
/* -------------------------------------------------------------------------- */

export function createCraneExperience({
  canvas,
  container,
  onReady,
}: CraneOptions): CraneExperience | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reducedMotion = reducedMotionQuery.matches;

  renderer.setClearColor(0x08080a, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG_COLOR, 0.017);

  const ambientTextures: { desktop?: THREE.DataTexture; mobile?: THREE.DataTexture } = {};
  let ambientMobile: boolean | null = null;
  const applyAmbient = (mobile: boolean) => {
    if (ambientMobile === mobile) return;
    ambientMobile = mobile;
    const key = mobile ? "mobile" : "desktop";
    if (!ambientTextures[key]) {
      ambientTextures[key] = makeAmbientTexture(mobile);
    }
    scene.background = ambientTextures[key] ?? null;
  };

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 140);
  const baseCamPos = new THREE.Vector3(12.5, 8.4, 27);
  const baseCamTarget = new THREE.Vector3(-1.6, 5.1, 0.6);
  const lookTarget = new THREE.Vector3();

  /* ---- Textures ---- */
  const glowTexture = makeGlowTexture();
  const cabTexture = makeCabTexture();
  const blueprintTexture = makeBlueprintTexture();
  const ownedTextures: THREE.Texture[] = [glowTexture, cabTexture, blueprintTexture];

  /* ---- Environment (PMREM from procedural equirect) ---- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envCanvas = makeEnvironmentCanvas();
  const envSource = new THREE.CanvasTexture(envCanvas);
  envSource.mapping = THREE.EquirectangularReflectionMapping;
  envSource.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmrem.fromEquirectangular(envSource);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.62;
  envSource.dispose();
  pmrem.dispose();

  /* ---- Materials ---- */
  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x23252b,
    metalness: 0.88,
    roughness: 0.42,
    envMapIntensity: 0.95,
  });
  const steelMid = new THREE.MeshStandardMaterial({
    color: 0x3a3d46,
    metalness: 0.9,
    roughness: 0.32,
    envMapIntensity: 1.05,
  });
  const steelLight = new THREE.MeshStandardMaterial({
    color: 0x8a8e99,
    metalness: 0.86,
    roughness: 0.3,
    envMapIntensity: 1.05,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: 0xe07a22,
    metalness: 0.82,
    roughness: 0.26,
    emissive: new THREE.Color(0x3d1500),
    emissiveIntensity: 0.42,
    envMapIntensity: 1.1,
  });
  const concrete = new THREE.MeshStandardMaterial({
    color: 0x25262a,
    metalness: 0.06,
    roughness: 0.94,
    envMapIntensity: 0.35,
  });
  const glass = new THREE.MeshBasicMaterial({
    map: cabTexture,
    toneMapped: false,
  });
  const lamp = new THREE.MeshBasicMaterial({
    color: 0xffb066,
    toneMapped: false,
  });

  /* ---- Floor + blueprint site plan ---- */
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0d0d10,
    metalness: 0.38,
    roughness: 0.52,
    envMapIntensity: 0.55,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 64), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.003;
  floor.receiveShadow = true;
  scene.add(floor);

  const blueprint = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshBasicMaterial({
      map: blueprintTexture,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      toneMapped: false,
    })
  );
  blueprint.rotation.x = -Math.PI / 2;
  blueprint.position.y = 0.004;
  scene.add(blueprint);

  /* ---- Crane ---- */
  const rig = buildCrane(
    { steelDark, steelMid, steelLight, copper, concrete, glass, lamp },
    glowTexture
  );
  scene.add(rig.crane);

  /* ---- Lights ---- */
  const hemi = new THREE.HemisphereLight(0x7f8aa6, 0x08080a, 0.5);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xd8e2f5, 2.1);
  keyLight.position.set(11, 18, 13);
  keyLight.target.position.set(2, 5.5, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(
    container.clientWidth >= 1024 ? 2048 : 1024,
    container.clientWidth >= 1024 ? 2048 : 1024
  );
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 60;
  keyLight.shadow.camera.left = -15;
  keyLight.shadow.camera.right = 15;
  keyLight.shadow.camera.top = 17;
  keyLight.shadow.camera.bottom = -13;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.035;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const fillLight = new THREE.DirectionalLight(0x6e7c98, 0.65);
  fillLight.position.set(-11, 7, 8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff7b1f, WARM_RIM_INTENSITY);
  rimLight.position.set(-8, 10, -10);
  rimLight.target.position.set(1, 6, 0);
  scene.add(rimLight);
  scene.add(rimLight.target);

  const warmKey = new THREE.PointLight(0xff7a22, WARM_KEY_INTENSITY, 24, 2);
  warmKey.position.set(5.5, 8.5, 5);
  scene.add(warmKey);

  const poolLight = new THREE.SpotLight(0xff7b22, POOL_INTENSITY, 40, 0.72, 0.88, 1.6);
  poolLight.position.set(1.5, 13, 3.5);
  poolLight.target.position.set(1.5, 0, 0.5);
  scene.add(poolLight);
  scene.add(poolLight.target);

  // Soft copper backdrop halo.
  const backdropMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xff7b22,
    transparent: true,
    opacity: BACKDROP_OPACITY,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const backdrop = new THREE.Sprite(backdropMat);
  backdrop.position.set(2.5, 6.6, -12);
  backdrop.scale.set(26, 16, 1);
  scene.add(backdrop);

  /* ---- Dust motes ---- */
  const dustCount = 150;
  const dustBase = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);
  let seed = 20261;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < dustCount; i++) {
    dustBase[i * 3] = (rand() - 0.5) * 30;
    dustBase[i * 3 + 1] = 0.4 + rand() * 16;
    dustBase[i * 3 + 2] = -7 + rand() * 17;
    dustPhase[i] = rand() * Math.PI * 2;
  }
  const dustPositions = new Float32Array(dustBase);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(dustPositions, 3)
  );
  const dustMat = new THREE.PointsMaterial({
    color: 0xffb066,
    size: 0.055,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  /* ---- State ---- */
  const state = {
    px: 0,
    py: 0,
    targetPx: 0,
    targetPy: 0,
    hasPointer: false,
    omega: 0,
    alpha: 0,
    prevOmega: 0,
    trolleyVel: 0,
    trolleyAcc: 0,
    prevTrolleyVel: 0,
    swingX: 0,
    swingXv: 0,
    swingZ: 0,
    swingZv: 0,
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    state.targetPx = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    state.targetPy = clamp(-((event.clientY / window.innerHeight) * 2 - 1), -1, 1);
    state.hasPointer = true;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const onReducedChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
    dirty = true;
  };
  reducedMotionQuery.addEventListener("change", onReducedChange);

  /* ---- Layout / responsive framing ---- */
  let dirty = true;
  let readySent = false;

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, width >= 1024 ? 1.75 : 1.5)
    );
    renderer.setSize(width, height, false);
    renderer.toneMappingExposure = width >= 1024 ? 1.08 : 1.15;
    camera.aspect = aspect;
    applyAmbient(width < 1024);

    if (width >= 1024) {
      camera.fov = 31;
      baseCamPos.set(12.6, 9.0, 29.4);
      baseCamTarget.set(-0.55, 5.3, 0.4);
      rig.crane.position.set(0, 0, 0);
      rig.crane.scale.setScalar(1);
      camera.clearViewOffset();
    } else if (width >= 640) {
      camera.fov = 34;
      baseCamPos.set(10.2, 8.0, 33.4);
      baseCamTarget.set(0.2, 5.6, 0.4);
      rig.crane.position.set(0.35, 0, 0);
      rig.crane.scale.setScalar(0.66);
      camera.setViewOffset(width, height, 0, height * 0.24, width, height);
    } else {
      camera.fov = 34;
      baseCamPos.set(9.4, 7.9, 33.6);
      baseCamTarget.set(0.3, 5.6, 0.35);
      rig.crane.position.set(0.3, 0, 0);
      rig.crane.scale.setScalar(0.56);
      camera.setViewOffset(width, height, 0, height * 0.27, width, height);
    }

    camera.updateProjectionMatrix();
    dirty = true;
  };

  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  let heroVisible = true;
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(container);

  /* ---- Animation ---- */
  let lastTime = performance.now();
  let raf = 0;
  let elapsed = 0;
  let disposed = false;
  let staticRendered = false;

  const applyStaticPose = () => {
    rig.slew.rotation.y = SLEW_BASE;
    rig.trolley.position.x = 7.4;
    rig.hookPivot.position.x = 7.4;
    rig.hookPivot.rotation.set(0, 0, 0);
    camera.position.copy(baseCamPos);
    lookTarget.copy(baseCamTarget);
    camera.lookAt(lookTarget);
    scene.updateMatrixWorld(true);
  };

  const frame = () => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!heroVisible || document.hidden) return;

    if (reducedMotion) {
      if (staticRendered && !dirty) return;
      applyStaticPose();
      poolLight.intensity = POOL_INTENSITY;
      rimLight.intensity = WARM_RIM_INTENSITY;
      renderer.render(scene, camera);
      staticRendered = true;
      dirty = false;
      if (!readySent) {
        readySent = true;
        onReady?.();
      }
      return;
    }

    const now = performance.now();
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.033);
    lastTime = now;
    elapsed += dt;
    const t = elapsed;
    const intro = clamp(elapsed / 2.1, 0, 1);
    const introEase = 1 - Math.pow(1 - intro, 3);

    // Pointer smoothing.
    const pointerK = 1 - Math.exp(-dt * 4.2);
    state.px += (state.targetPx - state.px) * pointerK;
    state.py += (state.targetPy - state.py) * pointerK;

    const canHover = finePointerQuery.matches;
    const interactive = canHover && state.hasPointer;
    let targetSlew: number;
    let targetTrolleyX: number;

    if (interactive) {
      targetSlew = SLEW_BASE + state.px * 0.54;
      targetTrolleyX = 8.1 + state.py * 2.5;
    } else {
      const narrow = camera.aspect < 0.9;
      targetSlew =
        SLEW_BASE + Math.sin(t * 0.24) * 0.34 + Math.sin(t * 0.1 + 0.7) * 0.08;
      targetTrolleyX =
        (narrow ? 7.4 : 8.1) +
        Math.sin(t * 0.21 + 0.5) * (narrow ? 1.45 : 2.3);
    }
    targetTrolleyX = clamp(targetTrolleyX, 4.1, 10.9);
    targetSlew += (1 - introEase) * -0.72;

    // Slew with velocity / acceleration estimates for pendulum drive.
    const slewK = 1 - Math.exp(-dt * 3.3);
    const prevSlew = rig.slew.rotation.y;
    rig.slew.rotation.y += (targetSlew - rig.slew.rotation.y) * slewK;
    const rawOmega = (rig.slew.rotation.y - prevSlew) / Math.max(dt, 0.001);
    state.omega += (rawOmega - state.omega) * (1 - Math.exp(-dt * 9));
    const rawAlpha = (state.omega - state.prevOmega) / Math.max(dt, 0.001);
    state.prevOmega = state.omega;
    state.alpha +=
      (clamp(rawAlpha, -5, 5) - state.alpha) * (1 - Math.exp(-dt * 6));

    // Trolley travel.
    const prevX = rig.trolley.position.x;
    const trolleyK = 1 - Math.exp(-dt * 1.35);
    rig.trolley.position.x += (targetTrolleyX - rig.trolley.position.x) * trolleyK;
    rig.hookPivot.position.x = rig.trolley.position.x;
    const rawTrolleyVel =
      (rig.trolley.position.x - prevX) / Math.max(dt, 0.001);
    state.trolleyVel +=
      (rawTrolleyVel - state.trolleyVel) * (1 - Math.exp(-dt * 8));
    const rawTrolleyAcc =
      (state.trolleyVel - state.prevTrolleyVel) / Math.max(dt, 0.001);
    state.prevTrolleyVel = state.trolleyVel;
    state.trolleyAcc +=
      (clamp(rawTrolleyAcc, -4, 4) - state.trolleyAcc) *
      (1 - Math.exp(-dt * 5));

    // Pendulum inertia on the hook (2 substeps for stability).
    const radius = rig.trolley.position.x;
    const length = HOOK_CABLE + 0.55;
    const gOverL = 9.81 / length;
    const ax =
      state.trolleyAcc * 0.85 - state.omega * state.omega * radius * 0.42;
    const az = -state.alpha * radius;
    const sub = dt / 2;
    for (let step = 0; step < 2; step++) {
      const accZ =
        -gOverL * Math.sin(state.swingZ) -
        1.05 * state.swingZv -
        (ax / length) * 0.95 +
        Math.sin(t * 0.62 + 0.4) * 0.032;
      state.swingZv += accZ * sub;
      state.swingZ += state.swingZv * sub;

      const accX =
        -gOverL * Math.sin(state.swingX) -
        1.05 * state.swingXv +
        (az / length) * 1.55 +
        Math.cos(t * 0.48) * 0.028;
      state.swingXv += accX * sub;
      state.swingX += state.swingXv * sub;
    }
    state.swingZ = clamp(state.swingZ, -0.34, 0.34);
    state.swingX = clamp(state.swingX, -0.3, 0.3);
    rig.hookPivot.rotation.z = state.swingZ;
    rig.hookPivot.rotation.x = state.swingX;
    rig.hookHead.rotation.y = Math.sin(t * 0.35) * 0.09 + state.swingX * 0.4;

    // Camera parallax + intro dolly.
    const camPx = interactive ? state.px : Math.sin(t * 0.17) * 0.32;
    const camPy = interactive ? state.py : Math.cos(t * 0.14 + 0.6) * 0.22;
    camera.position.set(
      baseCamPos.x + camPx * 0.95,
      baseCamPos.y + camPy * 0.5 + (1 - introEase) * 0.9,
      baseCamPos.z + (1 - introEase) * 3.2
    );
    lookTarget.set(
      baseCamTarget.x + camPx * 0.2,
      baseCamTarget.y + camPy * 0.12,
      baseCamTarget.z
    );
    camera.lookAt(lookTarget);

    // Dynamic copper lighting.
    const pulse = 0.86 + 0.14 * Math.sin(t * 0.85);
    rimLight.intensity =
      WARM_RIM_INTENSITY * introEase * (0.85 + 0.2 * (state.px * 0.5 + 0.5));
    rimLight.position.x = -8 + state.px * 4.5;
    rimLight.position.y = 10 + state.py * 2;
    poolLight.position.x = 1.5 + state.px * 2.2;
    poolLight.target.position.x = 1.5 + state.px * 1.4;
    poolLight.intensity = POOL_INTENSITY * introEase * pulse;
    warmKey.position.x = 5.5 + state.px * 3;
    warmKey.intensity =
      WARM_KEY_INTENSITY * introEase * (0.9 + 0.1 * Math.sin(t * 1.1));
    rig.cabLight.intensity =
      CAB_LIGHT_INTENSITY * introEase * (0.92 + 0.08 * Math.sin(t * 2.2));
    rig.cabHaloMat.opacity = 0.34 * introEase * (0.88 + 0.12 * Math.sin(t * 1.6));
    rig.beaconMat.opacity = 0.6 + 0.22 * Math.sin(t * 3.1);
    rig.lampGlowMats.forEach((mat, index) => {
      mat.opacity = 0.42 + 0.1 * Math.sin(t * 1.6 + index * 1.7);
    });
    backdropMat.opacity = BACKDROP_OPACITY * introEase;

    // Dust drift.
    for (let i = 0; i < dustCount; i++) {
      const phase = dustPhase[i];
      dustPositions[i * 3] = dustBase[i * 3] + Math.sin(t * 0.14 + phase) * 0.8;
      dustPositions[i * 3 + 1] =
        dustBase[i * 3 + 1] + Math.sin(t * 0.22 + phase * 1.3) * 0.7;
      dustPositions[i * 3 + 2] =
        dustBase[i * 3 + 2] + Math.cos(t * 0.11 + phase) * 0.5;
    }
    dustGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    dirty = false;

    if (!readySent) {
      readySent = true;
      onReady?.();
    }
  };

  raf = requestAnimationFrame(frame);

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      reducedMotionQuery.removeEventListener("change", onReducedChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        const withGeometry = object as Partial<THREE.Mesh>;
        if (withGeometry.geometry) geometries.add(withGeometry.geometry);
        const material = (object as Partial<THREE.Mesh>).material;
        if (Array.isArray(material)) {
          material.forEach((m) => materials.add(m));
        } else if (material) {
          materials.add(material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      ownedTextures.forEach((texture) => texture.dispose());
      ambientTextures.desktop?.dispose();
      ambientTextures.mobile?.dispose();
      envRT.dispose();
      scene.background = null;
      scene.environment = null;
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
