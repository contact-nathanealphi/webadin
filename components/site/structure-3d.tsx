"use client";
// Hero 3D semi-background: kompleks apartemen modern bertingkat + tower crane mini.
// Mendukung 4 mode interaktif: UTUH, URAI (menyebar ramai ke seluruh layar hero),
// X-RAY (wireframe struktural), dan HANCUR (keruntuhan domino + crane tumbang),
// dengan transisi melengkung antar-mode dan sensitivitas kursor tinggi.

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type BimMode = "assembled" | "exploded" | "xray" | "collapsed";

type FillKind = "slab" | "core" | "glass";
type EdgeKind = "primary" | "secondary" | "accent";

type Part = {
  id: string;
  pos: [number, number, number];
  size: [number, number, number];
  floor: number; // 0 = fondasi/plinth, 1..6 = lantai, 7 = rooftop
  order: number; // 0..1 urutan perakitan awal dari bawah ke atas
  explode: [number, number, number]; // vektor intro awal
  scatterPos: [number, number, number]; // posisi URAI menyebar ke seluruh area hero
  scatterRot: [number, number, number];
  collapsePos: [number, number, number]; // posisi puing saat HANCUR
  collapseRot: [number, number, number];
  swirl: [number, number, number]; // lengkungan lintasan saat menyusun ulang / terurai
  phase: number;
  collapseDelay: number;
  assembleDelay: number;
  fill: FillKind;
  edge: EdgeKind;
};

type TransitionState = {
  id: number;
  from: BimMode;
  to: BimMode;
  elapsed: number;
};

const ACCENT = "#e5487f";

function hash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildApartmentParts(): Part[] {
  const out: Part[] = [];
  let idx = 0;

  const push = (
    id: string,
    pos: [number, number, number],
    size: [number, number, number],
    floor: number,
    explode: [number, number, number],
    fill: FillKind = "slab",
    edge: EdgeKind = "primary",
  ) => {
    idx++;
    const h1 = hash(idx * 13);
    const h2 = hash(idx * 19);
    const h3 = hash(idx * 23);
    const h4 = hash(idx * 31);
    const h5 = hash(idx * 37);
    const h6 = hash(idx * 43);
    const isPlinth = id === "plinth";
    const isVertical = size[1] > Math.max(size[0], size[2]) * 1.4;

    // URAI: sebar luas memenuhi area hero (kiri belakang teks, tengah, atas, hingga kanan)
    const scatterPos: [number, number, number] = isPlinth
      ? [-0.1, 0.11, 0]
      : [
          -8.5 + h1 * 16.0,
          0.6 + h2 * 7.2,
          -5.0 + h3 * 10.0,
        ];
    const scatterRot: [number, number, number] = isPlinth
      ? [0, 0, 0]
      : [(h4 - 0.5) * 2.4, (h5 - 0.5) * 2.4, (h6 - 0.5) * 2.4];

    // HANCUR: runtuh menumpuk di sekitar tanah dengan sebaran proporsional tinggi lantai
    const spread = 0.65 + floor * 0.42;
    const collapsePos: [number, number, number] = isPlinth
      ? [-0.1, 0.11, 0]
      : [
          pos[0] + (h1 - 0.5) * spread * 2.1,
          0.14 + Math.min(1.15, floor * 0.14 + h2 * 0.25),
          pos[2] + (h3 - 0.5) * spread * 1.9,
        ];
    const toppleDir = h4 > 0.5 ? 1 : -1;
    const collapseRot: [number, number, number] = isPlinth
      ? [0, 0, 0]
      : isVertical
        ? [
            toppleDir * (1.1 + h5 * 0.45),
            (h2 - 0.5) * 1.8,
            (h6 - 0.5) * 0.9,
          ]
        : [
            (h4 - 0.5) * 0.65,
            (h5 - 0.5) * 0.8,
            (h6 - 0.5) * 0.55,
          ];

    const swirl: [number, number, number] = isPlinth
      ? [0, 0, 0]
      : [
          (h2 - 0.5) * 4.8,
          0.65 + h4 * 2.3,
          (h5 - 0.5) * 4.2,
        ];

    out.push({
      id,
      pos,
      size,
      floor,
      order: floor === 0 ? 0 : Math.min(0.92, floor * 0.125),
      explode,
      scatterPos,
      scatterRot,
      collapsePos,
      collapseRot,
      swirl,
      phase: h1 * Math.PI * 2,
      collapseDelay: isPlinth ? 0 : floor * 0.045 + h3 * 0.08,
      assembleDelay: isPlinth ? 0 : floor * 0.05 + h6 * 0.08,
      fill,
      edge,
    });
  };

  // 1. Fondasi / Site Plinth
  push("plinth", [-0.1, 0.11, 0], [7.4, 0.22, 4.6], 0, [0, -0.55, 0], "slab", "primary");

  // 2. Tower Utama 6 Lantai (x in [-1.2, 2.8], pusat x = 0.8)
  const towerColsX = [-1.06, 0.18, 1.42, 2.66];
  const towerColsZ = [-1.26, 1.26];
  const frontMullionsX = [-0.45, 0.8, 2.05];
  const sideMullionsZ = [-0.5, 0.5];

  for (let f = 0; f < 6; f++) {
    const fl = f + 1;
    const y0 = 0.22 + f * 1.0;
    const liftY = fl * 0.52;

    push(`t-slab-${f}`, [0.8, y0 + 0.94, 0], [4.0, 0.12, 2.8], fl, [0, liftY + 0.15, 0], "slab", "primary");

    for (const cx of towerColsX) {
      for (const cz of towerColsZ) {
        push(
          `t-col-${f}-${cx}-${cz}`,
          [cx, y0 + 0.44, cz],
          [0.14, 0.88, 0.14],
          fl,
          [0, liftY, 0],
          "slab",
          "primary",
        );
      }
    }

    push(`t-core-${f}`, [0.8, y0 + 0.46, -0.05], [3.58, 0.84, 2.28], fl, [0, liftY, 0], "core", "secondary");

    for (const mx of frontMullionsX) {
      push(`t-mf-${f}-${mx}`, [mx, y0 + 0.46, 1.12], [0.04, 0.84, 0.04], fl, [0, liftY, 0.18], "core", "secondary");
    }
    for (const mz of sideMullionsZ) {
      push(`t-ms-${f}-${mz}`, [2.62, y0 + 0.46, mz], [0.04, 0.84, 0.04], fl, [0.18, liftY, 0], "core", "secondary");
    }

    if (f === 0) {
      push("t-canopy", [0.8, 1.04, 1.85], [2.2, 0.09, 0.95], fl, [0, liftY + 0.1, 0.9], "slab", "accent");
      push("t-can-c1", [-0.15, 0.55, 2.22], [0.1, 0.88, 0.1], fl, [0, liftY, 0.9], "slab", "primary");
      push("t-can-c2", [1.75, 0.55, 2.22], [0.1, 0.88, 0.1], fl, [0, liftY, 0.9], "slab", "primary");
    }

    if (f >= 1) {
      const balExp: [number, number, number] = [0, liftY, 0.95];
      push(`t-bl-s-${f}`, [-0.12, y0 + 0.05, 1.66], [1.62, 0.1, 0.56], fl, balExp, "slab", "accent");
      push(`t-bl-g-${f}`, [-0.12, y0 + 0.27, 1.92], [1.62, 0.34, 0.04], fl, [0, liftY + 0.06, 1.1], "glass", "secondary");
      push(`t-bl-r-${f}`, [-0.12, y0 + 0.45, 1.92], [1.62, 0.04, 0.04], fl, [0, liftY + 0.08, 1.1], "slab", "accent");

      push(`t-br-s-${f}`, [1.72, y0 + 0.05, 1.66], [1.62, 0.1, 0.56], fl, balExp, "slab", "accent");
      push(`t-br-g-${f}`, [1.72, y0 + 0.27, 1.92], [1.62, 0.34, 0.04], fl, [0, liftY + 0.06, 1.1], "glass", "secondary");
      push(`t-br-r-${f}`, [1.72, y0 + 0.45, 1.92], [1.62, 0.04, 0.04], fl, [0, liftY + 0.08, 1.1], "slab", "accent");

      push(`t-bfin-${f}`, [0.8, y0 + 0.44, 1.64], [0.06, 0.8, 0.5], fl, [0, liftY, 0.75], "slab", "secondary");

      if (f % 2 === 1) {
        push(`t-bs-s-${f}`, [3.04, y0 + 0.05, 0.1], [0.52, 0.1, 1.6], fl, [0.95, liftY, 0], "slab", "accent");
        push(`t-bs-g-${f}`, [3.28, y0 + 0.27, 0.1], [0.04, 0.34, 1.6], fl, [1.1, liftY + 0.06, 0], "glass", "secondary");
        push(`t-bs-r-${f}`, [3.28, y0 + 0.45, 0.1], [0.04, 0.04, 1.6], fl, [1.1, liftY + 0.08, 0], "slab", "accent");
      }
    }
  }

  // 3. Rooftop Penthouse, Parapet & Pergola (floor = 7)
  const roofLift = 7 * 0.55;
  push("r-par-f", [0.8, 6.36, 1.36], [4.0, 0.28, 0.08], 7, [0, roofLift, 0.3], "slab", "accent");
  push("r-par-b", [0.8, 6.36, -1.36], [4.0, 0.28, 0.08], 7, [0, roofLift, -0.3], "slab", "primary");
  push("r-par-l", [-1.16, 6.36, 0], [0.08, 0.28, 2.64], 7, [-0.3, roofLift, 0], "slab", "primary");
  push("r-par-r", [2.76, 6.36, 0], [0.08, 0.28, 2.64], 7, [0.3, roofLift, 0], "slab", "accent");
  push("r-core", [0.25, 6.75, -0.48], [1.45, 1.05, 1.25], 7, [0, roofLift + 0.35, 0], "core", "primary");
  push("r-cap", [0.25, 7.31, -0.48], [1.62, 0.08, 1.42], 7, [0, roofLift + 0.55, 0], "slab", "accent");
  push("r-pg-p1", [1.35, 6.63, 0.95], [0.07, 0.82, 0.07], 7, [0.2, roofLift + 0.35, 0.2], "slab", "primary");
  push("r-pg-p2", [2.45, 6.63, 0.95], [0.07, 0.82, 0.07], 7, [0.2, roofLift + 0.35, 0.2], "slab", "primary");
  for (const pz of [0.25, 0.6, 0.95]) {
    push(`r-pg-b-${pz}`, [1.9, 7.05, pz], [1.4, 0.05, 0.06], 7, [0.2, roofLift + 0.5, 0.2], "slab", "accent");
  }

  // 4. Sayap Residensial Rendah 3 Lantai di Kiri (x in [-3.3, -1.2], pusat x = -2.25)
  const wingColsX = [-3.18, -2.25];
  const wingColsZ = [-1.04, 1.04];
  for (let f = 0; f < 3; f++) {
    const fl = f + 1;
    const y0 = 0.22 + f * 1.0;
    const liftY = fl * 0.48;
    const liftX = -0.35;

    push(`w-slab-${f}`, [-2.25, y0 + 0.94, 0], [2.1, 0.12, 2.3], fl, [liftX, liftY + 0.12, 0], "slab", "primary");
    for (const wx of wingColsX) {
      for (const wz of wingColsZ) {
        push(`w-col-${f}-${wx}-${wz}`, [wx, y0 + 0.44, wz], [0.13, 0.88, 0.13], fl, [liftX, liftY, 0], "slab", "primary");
      }
    }
    push(`w-core-${f}`, [-2.25, y0 + 0.46, -0.04], [1.82, 0.84, 1.88], fl, [liftX, liftY, 0], "core", "secondary");
    for (const wmx of [-2.72, -1.78]) {
      push(`w-mf-${f}-${wmx}`, [wmx, y0 + 0.46, 0.92], [0.04, 0.84, 0.04], fl, [liftX, liftY, 0.15], "core", "secondary");
    }

    if (f >= 1) {
      push(`w-b-s-${f}`, [-2.25, y0 + 0.05, 1.38], [1.55, 0.1, 0.48], fl, [liftX, liftY, 0.85], "slab", "accent");
      push(`w-b-g-${f}`, [-2.25, y0 + 0.27, 1.6], [1.55, 0.34, 0.04], fl, [liftX, liftY + 0.06, 0.98], "glass", "secondary");
      push(`w-b-r-${f}`, [-2.25, y0 + 0.45, 1.6], [1.55, 0.04, 0.04], fl, [liftX, liftY + 0.08, 0.98], "slab", "accent");
    }
  }
  push("w-par-f", [-2.25, 3.34, 1.11], [2.1, 0.24, 0.07], 4, [-0.35, 4 * 0.48, 0.25], "slab", "accent");
  push("w-par-b", [-2.25, 3.34, -1.11], [2.1, 0.24, 0.07], 4, [-0.35, 4 * 0.48, -0.25], "slab", "primary");
  push("w-par-l", [-3.26, 3.34, 0], [0.07, 0.24, 2.15], 4, [-0.55, 4 * 0.48, 0], "slab", "primary");

  return out;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type SharedRes = {
  box: THREE.BoxGeometry;
  edges: THREE.EdgesGeometry;
  fills: Record<FillKind, THREE.MeshStandardMaterial>;
  lineMats: Record<EdgeKind, THREE.LineBasicMaterial>;
};

function PartMesh({
  part,
  res,
  intro,
  scrollRef,
  transitionRef,
}: {
  part: Part;
  res: SharedRes;
  intro: React.MutableRefObject<number>;
  scrollRef: React.MutableRefObject<number>;
  transitionRef: React.MutableRefObject<TransitionState>;
}) {
  const group = useRef<THREE.Group>(null);
  const anim = useRef({
    lastId: 0,
    sx: part.pos[0],
    sy: part.pos[1],
    sz: part.pos[2],
    srx: 0,
    sry: 0,
    srz: 0,
    cx: part.pos[0],
    cy: part.pos[1],
    cz: part.pos[2],
    crx: 0,
    cry: 0,
    crz: 0,
  });

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;

    const tr = transitionRef.current;
    const a = anim.current;
    const t = clock.elapsedTime;

    if (tr.id !== a.lastId) {
      a.lastId = tr.id;
      a.sx = a.cx;
      a.sy = a.cy;
      a.sz = a.cz;
      a.srx = a.crx;
      a.sry = a.cry;
      a.srz = a.crz;
    }

    // Intro awal sebelum interaksi user
    if (tr.id === 0 && intro.current < 1) {
      const tIntro = easeOutCubic(THREE.MathUtils.clamp((intro.current - part.order * 0.52) / 0.48, 0, 1));
      const off = 1 - tIntro;
      a.cx = part.pos[0] + part.explode[0] * off;
      a.cy = part.pos[1] + part.explode[1] * off;
      a.cz = part.pos[2] + part.explode[2] * off;
      a.crx = 0;
      a.cry = 0;
      a.crz = 0;
      const introScale = 0.84 + 0.16 * tIntro;
      g.position.set(a.cx, a.cy, a.cz);
      g.rotation.set(0, 0, 0);
      g.scale.set(part.size[0] * introScale, part.size[1] * introScale, part.size[2] * introScale);
      g.visible = tIntro > 0.005;
      return;
    }

    g.visible = true;
    g.scale.set(part.size[0], part.size[1], part.size[2]);

    // Hitung posisi & rotasi target mode aktif
    const scrollK = scrollRef.current;
    let tx = part.pos[0];
    let ty = part.pos[1];
    let tz = part.pos[2];
    let trx = 0;
    let tryy = 0;
    let trz = 0;

    if (tr.to === "exploded") {
      const floatX = part.floor === 0 ? 0 : Math.sin(t * 0.9 + part.phase) * 0.24;
      const floatY = part.floor === 0 ? 0 : Math.cos(t * 0.72 + part.phase) * 0.18;
      const floatZ = part.floor === 0 ? 0 : Math.sin(t * 0.8 + part.phase * 1.3) * 0.2;
      const tumble = part.floor === 0 ? 0 : Math.sin(t * 0.55 + part.phase) * 0.08;
      tx = part.scatterPos[0] + floatX;
      ty = part.scatterPos[1] + floatY;
      tz = part.scatterPos[2] + floatZ;
      trx = part.scatterRot[0] + tumble;
      tryy = part.scatterRot[1] + tumble * 0.8;
      trz = part.scatterRot[2] - tumble * 0.6;
    } else if (tr.to === "collapsed") {
      tx = part.collapsePos[0];
      ty = part.collapsePos[1];
      tz = part.collapsePos[2];
      trx = part.collapseRot[0];
      tryy = part.collapseRot[1];
      trz = part.collapseRot[2];
    } else if (scrollK > 0.002) {
      // Saat UTUH/X-RAY lalu scroll turun: baurkan halus menuju scatter seluruh hero
      tx = THREE.MathUtils.lerp(part.pos[0], part.scatterPos[0], scrollK);
      ty = THREE.MathUtils.lerp(part.pos[1], part.scatterPos[1], scrollK);
      tz = THREE.MathUtils.lerp(part.pos[2], part.scatterPos[2], scrollK);
      trx = part.scatterRot[0] * scrollK;
      tryy = part.scatterRot[1] * scrollK;
      trz = part.scatterRot[2] * scrollK;
    }

    // Kurva transisi ramai antar-mode
    let dur = 1.15;
    let delay = 0;
    if (tr.to === "collapsed") {
      dur = 0.95;
      delay = part.collapseDelay;
    } else if (tr.to === "exploded") {
      dur = 1.05;
      delay = part.floor * 0.025;
    } else {
      dur = 1.25;
      delay = part.assembleDelay;
    }

    const p = tr.id === 0 ? 1 : THREE.MathUtils.clamp((tr.elapsed - delay) / dur, 0, 1);
    if (p < 1) {
      if (tr.to === "collapsed") {
        // Gravitasi jatuh cepat + pantulan teredam saat menyentuh tanah
        const fall = p < 0.78 ? Math.pow(p / 0.78, 2) : 1;
        const bounce =
          part.floor === 0 || p < 0.78
            ? 0
            : Math.sin(((p - 0.78) / 0.22) * Math.PI) * 0.32 * Math.max(0.45, 1 - part.floor * 0.05);
        const burst = Math.sin(p * Math.PI) * 0.25;
        a.cx = THREE.MathUtils.lerp(a.sx, tx, fall) + part.swirl[0] * 0.14 * burst;
        a.cy = THREE.MathUtils.lerp(a.sy, ty, fall) + bounce;
        a.cz = THREE.MathUtils.lerp(a.sz, tz, fall) + part.swirl[2] * 0.14 * burst;
        a.crx = THREE.MathUtils.lerp(a.srx, trx, fall);
        a.cry = THREE.MathUtils.lerp(a.sry, tryy, fall);
        a.crz = THREE.MathUtils.lerp(a.srz, trz, fall);
      } else {
        // Lintasan melengkung lebar (swirl) saat menyebar URAI atau menyusun ulang ke UTUH/X-RAY
        const k = easeOutCubic(p);
        const arc = Math.sin(p * Math.PI);
        const riseLift = tr.from === "collapsed" && tr.to !== "exploded" ? 2.4 : 0.75;
        a.cx = THREE.MathUtils.lerp(a.sx, tx, k) + part.swirl[0] * arc;
        a.cy = THREE.MathUtils.lerp(a.sy, ty, k) + (part.floor === 0 ? 0 : (part.swirl[1] * 0.6 + riseLift) * arc);
        a.cz = THREE.MathUtils.lerp(a.sz, tz, k) + part.swirl[2] * arc;
        a.crx = THREE.MathUtils.lerp(a.srx, trx, k);
        a.cry = THREE.MathUtils.lerp(a.sry, tryy, k);
        a.crz = THREE.MathUtils.lerp(a.srz, trz, k);
      }
    } else {
      a.cx = tx;
      a.cy = ty;
      a.cz = tz;
      a.crx = trx;
      a.cry = tryy;
      a.crz = trz;
    }

    g.position.set(a.cx, a.cy, a.cz);
    g.rotation.set(a.crx, a.cry, a.crz);
  });

  return (
    <group ref={group}>
      <mesh geometry={res.box} material={res.fills[part.fill]} />
      <lineSegments geometry={res.edges} material={res.lineMats[part.edge]} />
    </group>
  );
}

// Tower crane mini di sudut belakang-kanan tapak: mendukung mode UTUH, URAI, X-RAY, dan HANCUR (tumbang)
function TowerCrane({
  res,
  intro,
  intact,
  scrollRef,
  transitionRef,
}: {
  res: SharedRes;
  intro: React.MutableRefObject<number>;
  intact: React.MutableRefObject<number>;
  scrollRef: React.MutableRefObject<number>;
  transitionRef: React.MutableRefObject<TransitionState>;
}) {
  const craneRef = useRef<THREE.Group>(null);
  const pivotRef = useRef<THREE.Group>(null);
  const mastRef = useRef<THREE.Group>(null);
  const cabRef = useRef<THREE.Group>(null);
  const jibRef = useRef<THREE.Group>(null);
  const trolleyRef = useRef<THREE.Group>(null);
  const blend = useRef({ explode: 0, collapse: 0 });

  const { mastGeo, pendantGeo, accentMat } = useMemo(() => {
    const hw = 0.18;
    const bays = 10;
    const yStart = 0.22;
    const yEnd = 7.67;
    const bayH = (yEnd - yStart) / bays;
    const mPos: number[] = [];

    for (const sx of [-hw, hw]) {
      for (const sz of [-hw, hw]) {
        mPos.push(sx, yStart, sz, sx, yEnd, sz);
      }
    }
    for (let i = 0; i < bays; i++) {
      const y0 = yStart + i * bayH;
      const y1 = y0 + bayH;
      mPos.push(-hw, y1, -hw, hw, y1, -hw);
      mPos.push(hw, y1, -hw, hw, y1, hw);
      mPos.push(hw, y1, hw, -hw, y1, hw);
      mPos.push(-hw, y1, hw, -hw, y1, -hw);
      const flip = i % 2 === 0;
      mPos.push(flip ? -hw : hw, y0, hw, flip ? hw : -hw, y1, hw);
      mPos.push(flip ? hw : -hw, y0, -hw, flip ? -hw : hw, y1, -hw);
      mPos.push(hw, y0, flip ? -hw : hw, hw, y1, flip ? hw : -hw);
      mPos.push(-hw, y0, flip ? hw : -hw, -hw, y1, flip ? -hw : hw);
    }

    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.Float32BufferAttribute(mPos, 3));

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0.72, 0, -3.3, 0.11, 0, 0, 0.72, 0, 1.25, 0.09, 0], 3),
    );

    const aMat = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 });
    return { mastGeo: mGeo, pendantGeo: pGeo, accentMat: aMat };
  }, []);

  useEffect(() => {
    return () => {
      mastGeo.dispose();
      pendantGeo.dispose();
      accentMat.dispose();
    };
  }, [mastGeo, pendantGeo, accentMat]);

  useFrame(({ clock }, dt) => {
    const c = craneRef.current;
    if (!c) return;
    const tRise = easeOutCubic(THREE.MathUtils.clamp((intro.current - 0.15) / 0.75, 0, 1));
    c.visible = tRise > 0.01;
    c.scale.set(1, Math.max(0.01, tRise), 1);

    const tr = transitionRef.current;
    const isExploded = tr.to === "exploded" ? 1 : scrollRef.current * 0.9;
    const isCollapsed = tr.to === "collapsed" ? 1 : 0;

    const b = blend.current;
    b.explode += (isExploded - b.explode) * Math.min(1, dt * 4.5);
    b.collapse += (isCollapsed - b.collapse) * Math.min(1, dt * (isCollapsed ? 7.5 : 4.2));

    const t = clock.elapsedTime;
    const activeK = THREE.MathUtils.smoothstep(intact.current, 0.75, 1) * (1 - b.collapse);

    // Tumbang di sekitar pangkal menara saat HANCUR
    if (pivotRef.current) {
      const bounce =
        tr.to === "collapsed" && tr.elapsed > 0.55 && tr.elapsed < 1.15
          ? Math.sin(((tr.elapsed - 0.55) / 0.6) * Math.PI) * 0.08
          : 0;
      pivotRef.current.rotation.z = b.collapse * 1.42 - bounce;
      pivotRef.current.rotation.x = b.collapse * 0.24;
      pivotRef.current.position.y = 0.22 * (1 - b.collapse * 0.45);
    }

    // Pisah & melayang saat URAI
    if (mastRef.current) {
      mastRef.current.position.set(b.explode * 1.4, b.explode * 0.4, b.explode * 0.8);
      mastRef.current.rotation.set(b.explode * 0.18, b.explode * 0.22, -b.explode * 0.15);
    }
    if (cabRef.current) {
      cabRef.current.position.set(
        -b.explode * 2.2,
        7.15 + b.explode * (0.8 + Math.sin(t * 1.1) * 0.2),
        0.28 + b.explode * 1.6,
      );
      cabRef.current.rotation.set(b.explode * 0.5, b.explode * 0.8, 0);
    }
    if (jibRef.current) {
      jibRef.current.position.set(
        -b.explode * 3.8,
        7.45 + b.explode * (1.2 + Math.cos(t * 0.85) * 0.25),
        b.explode * 2.1,
      );
      jibRef.current.rotation.set(
        b.explode * 0.25,
        -0.35 + Math.sin(t * 0.28) * 0.45 * activeK + b.collapse * 0.48,
        b.explode * -0.18,
      );
    }
    if (trolleyRef.current) {
      trolleyRef.current.position.x = -2.15 + Math.sin(t * 0.42) * 0.65 * activeK;
      trolleyRef.current.position.y = -0.14 - b.explode * 0.7;
    }
  });

  return (
    <group ref={craneRef} position={[4.15, 0, -1.45]}>
      {/* Pad beton dasar crane tetap menempel tanah */}
      <group position={[0, 0.11, 0]} scale={[0.75, 0.22, 0.75]}>
        <mesh geometry={res.box} material={res.fills.slab} />
        <lineSegments geometry={res.edges} material={res.lineMats.primary} />
      </group>
      <group ref={pivotRef} position={[0, 0.22, 0]}>
        <group ref={mastRef} position={[0, -0.22, 0]}>
          <lineSegments geometry={mastGeo} material={res.lineMats.primary} />
        </group>
        <group ref={cabRef} position={[0, 6.93, 0.28]} scale={[0.46, 0.48, 0.42]}>
          <mesh geometry={res.box} material={res.fills.core} />
          <lineSegments geometry={res.edges} material={res.lineMats.accent} />
        </group>
        <group ref={jibRef} position={[0, 7.45, 0]}>
          <group position={[-1.95, 0, 0]} scale={[3.9, 0.22, 0.22]}>
            <mesh geometry={res.box} material={res.fills.slab} />
            <lineSegments geometry={res.edges} material={res.lineMats.primary} />
          </group>
          <group position={[0.725, 0, 0]} scale={[1.45, 0.18, 0.2]}>
            <mesh geometry={res.box} material={res.fills.slab} />
            <lineSegments geometry={res.edges} material={res.lineMats.secondary} />
          </group>
          <group position={[1.22, -0.06, 0]} scale={[0.46, 0.36, 0.36]}>
            <mesh geometry={res.box} material={res.fills.core} />
            <lineSegments geometry={res.edges} material={res.lineMats.accent} />
          </group>
          <group position={[0, 0.36, 0]} scale={[0.16, 0.72, 0.16]}>
            <mesh geometry={res.box} material={res.fills.slab} />
            <lineSegments geometry={res.edges} material={res.lineMats.accent} />
          </group>
          <lineSegments geometry={pendantGeo} material={res.lineMats.accent} />
          <group ref={trolleyRef} position={[-2.15, -0.14, 0]}>
            <group scale={[0.24, 0.1, 0.24]}>
              <mesh geometry={res.box} material={res.fills.slab} />
              <lineSegments geometry={res.edges} material={res.lineMats.accent} />
            </group>
            <group position={[0, -0.72, 0]} scale={[0.025, 1.35, 0.025]}>
              <mesh geometry={res.box} material={res.fills.core} />
              <lineSegments geometry={res.edges} material={res.lineMats.secondary} />
            </group>
            <mesh position={[0, -1.42, 0]} scale={[0.13, 0.13, 0.13]} geometry={res.box} material={accentMat} />
          </group>
        </group>
      </group>
    </group>
  );
}

// Grid tapak arsitektural selayar (y = 0) + penanda elevasi lantai di sisi kanan tower
function SiteGrid() {
  const { gridGeo, axisGeo, tickGeo, gridMat, axisMat } = useMemo(() => {
    const size = 26;
    const half = size / 2;
    const step = 1.3;
    const gPos: number[] = [];
    for (let v = -half; v <= half + 0.001; v += step) {
      if (Math.abs(v) < 0.01) continue;
      gPos.push(-half, 0, v, half, 0, v);
      gPos.push(v, 0, -half, v, 0, half);
    }

    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));

    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-half, 0.002, 0, half, 0.002, 0, 0, 0.002, -half, 0, 0.002, half], 3),
    );

    const tGeo = new THREE.BufferGeometry();
    const tPos: number[] = [3.52, 0.22, 1.32, 3.52, 6.22, 1.32];
    for (let f = 1; f <= 6; f++) {
      const y = 0.22 + f * 1.0;
      tPos.push(3.35, y, 1.32, 3.85, y, 1.32);
    }
    tGeo.setAttribute("position", new THREE.Float32BufferAttribute(tPos, 3));

    return {
      gridGeo: gGeo,
      axisGeo: aGeo,
      tickGeo: tGeo,
      gridMat: new THREE.LineBasicMaterial({ color: "#b8a4bc", transparent: true, opacity: 0.16 }),
      axisMat: new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.34 }),
    };
  }, []);

  useEffect(() => {
    return () => {
      gridGeo.dispose();
      axisGeo.dispose();
      tickGeo.dispose();
      gridMat.dispose();
      axisMat.dispose();
    };
  }, [gridGeo, axisGeo, tickGeo, gridMat, axisMat]);

  return (
    <group>
      <lineSegments geometry={gridGeo} material={gridMat} />
      <lineSegments geometry={axisGeo} material={axisMat} />
      <lineSegments geometry={tickGeo} material={axisMat} />
    </group>
  );
}

// Titik benchmark struktural kecil di sudut eksterior utama tower & sayap
function Joints({ intact }: { intact: React.MutableRefObject<number> }) {
  const ref = useRef<THREE.Group>(null);
  const { points, sphereGeo, jointMat } = useMemo(() => {
    const p: [number, number, number][] = [];
    for (const x of [-1.06, 2.66]) {
      for (const z of [-1.26, 1.26]) {
        for (const y of [0.22, 2.22, 4.22, 6.22]) p.push([x, y, z]);
      }
    }
    for (const z of [-1.04, 1.04]) {
      for (const y of [0.22, 2.22, 3.22]) p.push([-3.18, y, z]);
    }
    return {
      points: p,
      sphereGeo: new THREE.SphereGeometry(0.036, 10, 10),
      jointMat: new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 }),
    };
  }, []);

  useEffect(() => {
    return () => {
      sphereGeo.dispose();
      jointMat.dispose();
    };
  }, [sphereGeo, jointMat]);

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const k = THREE.MathUtils.smoothstep(intact.current, 0.82, 1);
    const pulse = 1 + Math.sin(clock.elapsedTime * 2.2) * 0.12;
    g.visible = k > 0.01;
    g.scale.setScalar(k * pulse);
  });

  return (
    <group ref={ref}>
      {points.map((p, i) => (
        <mesh key={i} position={p} geometry={sphereGeo} material={jointMat} />
      ))}
    </group>
  );
}

// Cincin pemindai elevasi BIM: garis loop tipis + pita pinggir transparan memeluk footprint tower
function ScanRing({ intact }: { intact: React.MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const loopRef = useRef<THREE.LineLoop>(null);
  const stripRef = useRef<THREE.Mesh>(null);
  const { loopGeo, stripGeo, loopMat, stripMat } = useMemo(() => {
    const hw = 4.25 / 2;
    const hd = 3.05 / 2;
    const hh = 0.055;
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-hw, 0, -hd, hw, 0, -hd, hw, 0, hd, -hw, 0, hd], 3),
    );
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          -hw, -hh, -hd, hw, -hh, -hd, hw, hh, -hd, -hw, -hh, -hd, hw, hh, -hd, -hw, hh, -hd,
          hw, -hh, -hd, hw, -hh, hd, hw, hh, hd, hw, -hh, -hd, hw, hh, hd, hw, hh, -hd,
          hw, -hh, hd, -hw, -hh, hd, -hw, hh, hd, hw, -hh, hd, -hw, hh, hd, hw, hh, hd,
          -hw, -hh, hd, -hw, -hh, -hd, -hw, hh, -hd, -hw, -hh, hd, -hw, hh, -hd, -hw, hh, hd,
        ],
        3,
      ),
    );
    const lMat = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0 });
    const sMat = new THREE.MeshBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    return { loopGeo: lGeo, stripGeo: sGeo, loopMat: lMat, stripMat: sMat };
  }, []);

  useEffect(() => {
    return () => {
      loopGeo.dispose();
      stripGeo.dispose();
      loopMat.dispose();
      stripMat.dispose();
    };
  }, [loopGeo, stripGeo, loopMat, stripMat]);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const k = THREE.MathUtils.smoothstep(intact.current, 0.88, 1);
    const cycle = (clock.elapsedTime * 0.16) % 1;
    g.position.y = 0.25 + cycle * 6.2;
    if (loopRef.current) {
      (loopRef.current.material as THREE.LineBasicMaterial).opacity = k * 0.55;
    }
    if (stripRef.current) {
      (stripRef.current.material as THREE.MeshBasicMaterial).opacity = k * 0.08;
    }
    g.visible = k > 0.01;
  });

  return (
    <group ref={group} position={[0.8, 0.25, 0]}>
      <lineLoop ref={loopRef} geometry={loopGeo} material={loopMat} />
      <mesh ref={stripRef} geometry={stripGeo} material={stripMat} />
    </group>
  );
}

function Scene({ mode, centered }: { mode: BimMode; centered: boolean }) {
  const parts = useMemo(() => buildApartmentParts(), []);
  const res = useMemo<SharedRes>(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const edges = new THREE.EdgesGeometry(box);
    return {
      box,
      edges,
      fills: {
        slab: new THREE.MeshStandardMaterial({ color: "#1d2744", transparent: true, opacity: 0.48, roughness: 0.85 }),
        core: new THREE.MeshStandardMaterial({ color: "#141d35", transparent: true, opacity: 0.56, roughness: 0.7 }),
        glass: new THREE.MeshStandardMaterial({ color: "#2d3c63", transparent: true, opacity: 0.24, roughness: 0.3 }),
      },
      lineMats: {
        primary: new THREE.LineBasicMaterial({ color: "#f6e8f0", transparent: true, opacity: 0.66 }),
        secondary: new THREE.LineBasicMaterial({ color: "#d8c4d4", transparent: true, opacity: 0.34 }),
        accent: new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.72 }),
      },
    };
  }, []);

  useEffect(() => {
    return () => {
      res.box.dispose();
      res.edges.dispose();
      Object.values(res.fills).forEach((m) => m.dispose());
      Object.values(res.lineMats).forEach((m) => m.dispose());
    };
  }, [res]);

  const intro = useRef(0);
  const scrollRef = useRef(0);
  const intact = useRef(0);
  const xray = useRef(0);
  const prevModeRef = useRef<BimMode>(mode);
  const centeredRef = useRef(centered);
  useEffect(() => {
    centeredRef.current = centered;
  }, [centered]);
  const transitionRef = useRef<TransitionState>({
    id: 0,
    from: "assembled",
    to: mode,
    elapsed: 10,
  });

  useEffect(() => {
    if (prevModeRef.current === mode) return;
    transitionRef.current = {
      id: transitionRef.current.id + 1,
      from: prevModeRef.current,
      to: mode,
      elapsed: 0,
    };
    prevModeRef.current = mode;
    intro.current = 1;
  }, [mode]);

  // Ref host tersembunyi agar lerp opacity material aman di React Compiler
  const slabRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glassRef = useRef<THREE.Mesh>(null);
  const priRef = useRef<THREE.LineSegments>(null);
  const secRef = useRef<THREE.LineSegments>(null);
  const accRef = useRef<THREE.LineSegments>(null);

  const root = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const isMobile = size.width < 640;
  const isTablet = size.width >= 640 && size.width < 1024;
  const xOffset = isMobile ? -0.35 : isTablet ? 0.25 : aspect > 1.2 ? 0.85 : 0;
  const yOffset = isMobile ? 0.15 : isTablet ? 0.3 : 0;
  const fit = isMobile
    ? THREE.MathUtils.clamp(aspect * 1.32, 0.56, 0.68)
    : isTablet
      ? THREE.MathUtils.clamp(aspect / 1.05, 0.66, 0.86)
      : THREE.MathUtils.clamp(aspect / 1.18, 0.72, 0.96);

  useEffect(() => {
    if (isMobile) {
      camera.position.set(7.6, 4.5, 17.2);
      camera.lookAt(0.25, 2.75, 0);
    } else if (isTablet) {
      camera.position.set(8.6, 4.8, 16.5);
      camera.lookAt(0, 3.0, 0);
    } else {
      camera.position.set(8.4, 4.9, 15.2);
      camera.lookAt(0, 3.3, 0);
    }
    camera.updateProjectionMatrix();
  }, [camera, isMobile, isTablet]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, dt) => {
    const tr = transitionRef.current;
    intro.current = Math.min(1, intro.current + dt / 2.8);
    tr.elapsed += dt;

    const scrollK = THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 0.9), 0, 1);
    const targetScroll = tr.to === "assembled" || tr.to === "xray" ? scrollK * 0.92 : 0;
    scrollRef.current += (targetScroll - scrollRef.current) * Math.min(1, dt * 5);

    const isIntactMode = tr.to === "assembled" || tr.to === "xray";
    const targetIntact = isIntactMode ? intro.current * (1 - scrollRef.current) : 0;
    intact.current += (targetIntact - intact.current) * Math.min(1, dt * 6);

    const targetXray = tr.to === "xray" ? 1 : 0;
    xray.current += (targetXray - xray.current) * Math.min(1, dt * 6);
    const x = xray.current;
    if (slabRef.current) (slabRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.48, 0.06, x);
    if (coreRef.current) (coreRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.56, 0.04, x);
    if (glassRef.current) (glassRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.24, 0.04, x);
    if (priRef.current) (priRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.66, 0.92, x);
    if (secRef.current) (secRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.34, 0.18, x);
    if (accRef.current) (accRef.current.material as THREE.Material).opacity = THREE.MathUtils.lerp(0.72, 0.95, x);

    const r = root.current;
    if (r) {
      const t = state.clock.elapsedTime;
      // Getaran seismik singkat saat gedung menghantam tanah di mode HANCUR
      const shakeActive = tr.to === "collapsed" && tr.elapsed >= 0.35 && tr.elapsed < 0.95;
      const shakeDecay = shakeActive ? Math.exp(-(tr.elapsed - 0.35) * 7) * 0.16 : 0;
      const shakeX = Math.sin(t * 58) * shakeDecay;
      const shakeY = Math.cos(t * 64) * shakeDecay * 0.85;

      // Saat kursor di area HUD kontrol mode, netralkan ke tengah agar animasi klik mulai dari posisi center
      const ptrScale = isMobile ? 0.2 : 1;
      const px = centeredRef.current ? 0 : pointer.current.x * ptrScale;
      const py = centeredRef.current ? 0 : pointer.current.y * ptrScale;

      // Sensitivitas kursor lebih responsif (rotasi + parallax halus)
      const baseY = -0.34;
      const targetY = baseY + px * 0.46 + Math.sin(t * 0.3) * 0.035;
      const targetX = 0.04 + py * 0.15;
      const targetPosX = xOffset - px * 0.75 + shakeX;
      const targetPosY = yOffset - py * 0.35 + shakeY;

      const k = Math.min(1, dt * 6.5);
      r.rotation.y += (targetY - r.rotation.y) * k;
      r.rotation.x += (targetX - r.rotation.x) * k;
      r.position.x += (targetPosX - r.position.x) * k;
      r.position.y += (targetPosY - r.position.y) * k;
      r.scale.setScalar(fit);
    }
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[8, 14, 10]} intensity={1.4} color="#ffffff" />
      <pointLight position={[6, 6, 8]} intensity={35} color={ACCENT} />
      <group visible={false}>
        <mesh ref={slabRef} geometry={res.box} material={res.fills.slab} />
        <mesh ref={coreRef} geometry={res.box} material={res.fills.core} />
        <mesh ref={glassRef} geometry={res.box} material={res.fills.glass} />
        <lineSegments ref={priRef} geometry={res.edges} material={res.lineMats.primary} />
        <lineSegments ref={secRef} geometry={res.edges} material={res.lineMats.secondary} />
        <lineSegments ref={accRef} geometry={res.edges} material={res.lineMats.accent} />
      </group>
      <group ref={root}>
        <SiteGrid />
        {parts.map((part) => (
          <PartMesh
            key={part.id}
            part={part}
            res={res}
            intro={intro}
            scrollRef={scrollRef}
            transitionRef={transitionRef}
          />
        ))}
        <TowerCrane
          res={res}
          intro={intro}
          intact={intact}
          scrollRef={scrollRef}
          transitionRef={transitionRef}
        />
        <Joints intact={intact} />
        <ScanRing intact={intact} />
      </group>
    </>
  );
}

export default function Structure3D({
  className,
  mode = "assembled",
  centered = false,
}: {
  className?: string;
  mode?: BimMode;
  centered?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [webglReady, setWebglReady] = useState(false);

  // Hentikan render loop saat hero keluar layar agar hemat baterai/GPU
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={`relative ${className ?? ""}`} aria-hidden>
      {/* Fallback gambar bangunan & crane 2D bila WebGL iOS Safari gagal/terhenti */}
      {!webglReady && (
        <svg
          viewBox="0 0 420 520"
          fill="none"
          className="pointer-events-none absolute inset-0 mx-auto my-auto h-[72%] w-[88%] max-w-[460px] opacity-55"
        >
          {/* Grid dasar */}
          <path d="M20 460 H400 M40 430 H360" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1" />
          {/* Gedung apartemen bertingkat wireframe */}
          <rect x="65" y="130" width="200" height="330" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          <rect x="85" y="110" width="160" height="20" stroke="#e5487f" strokeOpacity="0.65" strokeWidth="1.5" />
          {[185, 240, 295, 350, 405].map((y) => (
            <g key={y}>
              <line x1="65" y1={y} x2="265" y2={y} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" />
              <line x1="55" y1={y + 8} x2="145" y2={y + 8} stroke="#e5487f" strokeOpacity="0.55" strokeWidth="1.2" />
            </g>
          ))}
          <line x1="130" y1="130" x2="130" y2="460" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1" />
          <line x1="200" y1="130" x2="200" y2="460" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1" />
          {/* Tower crane */}
          <rect x="318" y="80" width="22" height="380" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="1.4" />
          <path d="M180 86 H385 L340 62 H318 L180 86 Z" stroke="#e5487f" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="230" y1="86" x2="230" y2="165" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      )}
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [8.4, 4.9, 15.2], fov: 35 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={({ gl }) => {
          setWebglReady(true);
          gl.domElement.addEventListener(
            "webglcontextlost",
            (e) => {
              e.preventDefault();
              setWebglReady(false);
            },
            false,
          );
        }}
        style={{ pointerEvents: "none" }}
      >
        <Scene mode={mode} centered={centered} />
      </Canvas>
    </div>
  );
}
