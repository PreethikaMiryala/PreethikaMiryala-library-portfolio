import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { books, type BookId } from '../content';
import { useLibrary } from '../store';
import { buildLayout } from './layout';
import { spineTexture } from '../textures';
import { spreadsFor } from '../reader/spreads';
import { playPageTurn } from '../sound';
import { BOOK } from './bookPose';
import { bookRig } from './bookRig';
import { coverArtTexture, endpaperTexture, paperTexture } from './bookTextures';

const { PW, PH, CENTER } = BOOK;
/** Thickness of one sheet of paper, in metres. */
const SHEET_T = 0.0045;
/** Blank sheets that never turn but give the block its weight. */
const FILLER = 16;
/** How far the boards overhang the pages. */
const OVER = 0.04;
const BOARD_T = 0.02;
const BASE_Z = 0.002;
const TURN_SECONDS = 1.1;
// Phase 1 pulls the closed book out to the centre; phase 2 opens the front cover.
// The cover only starts once the pull has finished, so no inner page shows early.
const OPEN_PULL = 0.45;
const OPEN_COVER_START = 0.45;
const OPEN_COVER_SECONDS = 0.45;
const OPEN_END = 0.9;
const CLOSE_COVER_SECONDS = 0.45;
const CLOSE_PULL_START = 0.45;
const CLOSE_PULL_SECONDS = 0.45;
const CLOSE_END = 0.9;

const SHELF_BOOKS = buildLayout();

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Smooth deceleration for the pull-out, close to cubic-bezier(0.22, 1, 0.36, 1). */
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mounts the 3D book only while a book is active, so each open starts fresh. */
export function PhysicalBook() {
  const active = useLibrary((s) => s.active);
  if (!active) return null;
  return <BookBody key={active} id={active} />;
}

interface Sheet {
  geo: THREE.PlaneGeometry;
  base: Float32Array;
  mesh: THREE.Mesh;
  alpha: number;
}

/**
 * Bend one sheet. `alpha` is 0 when the sheet lies on the right of the spine and
 * π when it lies on the left. The free edge trails the spine as it lifts, and the
 * paper cups slightly across its height, so it flexes rather than turning as a plate.
 */
function bendSheet(pos: Float32Array, base: Float32Array, alpha: number) {
  const lift = Math.sin(alpha);
  // Turning pages sweep in a flatter arc (depth scaled by K), so they lift away
  // rather than rushing toward the camera.
  const K = 0.5;
  // Flat pages are slightly bowed: their outer top and bottom edges rise, like real paper.
  const flat = 1 - Math.abs(lift);
  for (let i = 0; i < pos.length; i += 3) {
    const x0 = base[i];
    const y0 = base[i + 1];
    const s = x0 / PW;
    const a = alpha - lift * 0.32 * s * (0.55 + 0.45 * s);
    const cup = 0.018 * lift * (1 - (y0 / (PH / 2)) ** 2) * s;
    const bow = 0.02 * flat * s * (2 * y0 / PH) ** 2;
    // Like the reference book: the page block is tallest at the spine and its top and
    // bottom edges curve down toward the outer edge.
    const shrink = 1 - 0.09 * flat * s * s;
    pos[i] = x0 * Math.cos(a);
    pos[i + 1] = y0 * shrink;
    pos[i + 2] = x0 * Math.sin(a) * K + cup + bow;
  }
}

let foreTex: THREE.CanvasTexture | null = null;
/** Fine striations for the stacked page edge, shared by every book. */
function foreStripeTexture(): THREE.CanvasTexture {
  if (foreTex) return foreTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f1e4c2';
  g.fillRect(0, 0, 64, 4);
  for (let x = 0; x < 64; x += 4) {
    g.fillStyle = '#b89a62';
    g.fillRect(x, 0, 1, 4);
  }
  foreTex = new THREE.CanvasTexture(c);
  foreTex.colorSpace = THREE.SRGBColorSpace;
  foreTex.wrapS = foreTex.wrapT = THREE.RepeatWrapping;
  return foreTex;
}

function BookBody({ id }: { id: BookId }) {
  const meta = books.find((b) => b.id === id)!;
  const shelf = SHELF_BOOKS.find((b) => b.id === id)!;
  const spreads = useMemo(() => spreadsFor(id), [id]);
  const S = spreads.length;
  const M = S + FILLER;
  const coverZ = BASE_Z + SHEET_T * M + 0.002;

  const root = useRef<THREE.Group>(null!);
  const hinge = useRef<THREE.Group>(null!);

  const assets = useMemo(() => {
    const color = shelf.color;
    const boardColor = new THREE.Color(color).multiplyScalar(0.82);
    const boardMat = new THREE.MeshPhysicalMaterial({ color: boardColor, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.5 });
    const coverMat = new THREE.MeshPhysicalMaterial({
      // Hardcover in the book's own leather colour, not the pale spine colour.
      map: coverArtTexture(id, meta.color, meta.title, meta.blurb.split(' ').slice(0, 3).join(' ')),
      roughness: 0.6,
      clearcoat: 0.2,
      clearcoatRoughness: 0.45,
      sheen: 0.4,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color('#fff4dc'),
    });
    const endMat = new THREE.MeshStandardMaterial({ map: endpaperTexture('#d9c7a0'), roughness: 0.9 });
    const paperMat = new THREE.MeshPhysicalMaterial({
      map: paperTexture(),
      roughness: 0.9,
      sheen: 0.25,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#fff8e8'),
      side: THREE.DoubleSide,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTexture(`book-spine-${id}`, color, '#7a5a30', meta.title, 128, 740, shelf.num ?? '', shelf.sub ?? ''),
      roughness: 0.55,
    });

    const boardGeo = new THREE.BoxGeometry(PW + OVER, PH + OVER * 2, BOARD_T);
    const coverBox = new THREE.Mesh(boardGeo, [boardMat, boardMat, boardMat, boardMat, coverMat, endMat]);
    coverBox.position.set((PW + OVER) / 2, 0, BOARD_T / 2);
    coverBox.castShadow = true;
    coverBox.receiveShadow = true;

    // The back board covers the right side only while closed. The left board appears
    // when the book opens (see the frame loop), so no extra page shows during the pull.
    const backGeo = new THREE.BoxGeometry(PW + OVER * 2, PH + OVER * 2, BOARD_T);
    const back = new THREE.Mesh(backGeo, [boardMat, boardMat, boardMat, boardMat, endMat, boardMat]);
    back.position.set(PW / 2, 0, -BOARD_T / 2);
    back.castShadow = true;
    back.receiveShadow = true;

    const spineGeo = new THREE.BoxGeometry(0.035, PH + OVER * 2, coverZ);
    const spine = new THREE.Mesh(spineGeo, [boardMat, spineMat, boardMat, boardMat, boardMat, boardMat]);
    spine.position.set(0, 0, coverZ / 2);
    spine.castShadow = true;

    const sheets: Sheet[] = [];
    for (let i = 0; i < M; i++) {
      const geo = new THREE.PlaneGeometry(PW, PH, 24, 2);
      geo.translate(PW / 2, 0, 0);
      const base = (geo.attributes.position.array as Float32Array).slice();
      bendSheet(geo.attributes.position.array as Float32Array, base, 0);
      // Sheets do not take part in shadow maps: stacked sheets would shadow each other
      // and show banding (shadow acne), so only the boards cast shadows.
      const mesh = new THREE.Mesh(geo, paperMat);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = false;
      sheets.push({ geo, base, mesh, alpha: 0 });
    }

    const geos: THREE.BufferGeometry[] = [boardGeo, backGeo, spineGeo, ...sheets.map((s) => s.geo)];
    const mats: THREE.Material[] = [boardMat, coverMat, endMat, paperMat, spineMat];
    // Fore-edge: the stacked page block visible at the outer edge, as in a real book.
    const foreGeo = new THREE.BoxGeometry(0.012, PH * 0.9, coverZ);
    const foreMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: foreStripeTexture(), roughness: 0.9 });
    const fore = new THREE.Mesh(foreGeo, foreMat);
    fore.position.set(PW + 0.006, 0, coverZ / 2);
    fore.castShadow = true;
    fore.receiveShadow = true;
    const leftBoard = new THREE.Mesh(backGeo, [boardMat, boardMat, boardMat, boardMat, endMat, boardMat]);
    leftBoard.position.set(-PW / 2, 0, -BOARD_T / 2);
    leftBoard.visible = false;
    // Endpaper plate on the left board, the size of the page block, so the board only
    // shows as a brown frame around the pages.
    const endPlateMat = new THREE.MeshStandardMaterial({ map: endpaperTexture('#d9c7a0'), roughness: 0.9 });
    // Bend the plate like the page block: tallest at the spine (x = 0 in world space),
    // narrowing toward the outer edge.
    const endPlateGeo = new THREE.PlaneGeometry(PW, PH, 24, 2);
    {
      const ep = endPlateGeo.attributes.position;
      for (let i = 0; i < ep.count; i++) {
        const u = (ep.getX(i) + PW / 2) / PW; // 0 at the outer edge, 1 at the spine
        ep.setY(i, ep.getY(i) * (1 - 0.09 * (1 - u) * (1 - u)));
      }
      ep.needsUpdate = true;
    }
    const endPlate = new THREE.Mesh(endPlateGeo, endPlateMat);
    endPlate.position.set(0, 0, BOARD_T / 2 + 0.001);
    leftBoard.add(endPlate);
    leftBoard.castShadow = true;
    leftBoard.receiveShadow = true;
    geos.push(foreGeo);
    mats.push(foreMat);
    geos.push(endPlateGeo);
    mats.push(endPlateMat);
    return { coverBox, back, leftBoard, fore, spine, sheets, geos, mats };
  }, [id, M, coverZ, meta.title, meta.blurb, shelf.color, shelf.num, shelf.sub]);

  // Free the GPU buffers when the book is closed.
  useEffect(() => {
    return () => {
      assets.geos.forEach((g) => g.dispose());
      assets.mats.forEach((m) => m.dispose());
    };
  }, [assets]);

  useEffect(() => {
    useLibrary.getState().setSpreadCount(S);
  }, [S]);

  // Lay the sheets out for the spread on show when the book opens.
  const sheetsRef = useRef(assets.sheets);
  sheetsRef.current = assets.sheets;

  const state = useRef({
    tl: 0,
    lastPhase: '' as string,
    cur: useLibrary.getState().spread,
    turn: null as null | { idx: number; dir: 1 | -1; t: number },
    openSince: 0,
    init: false,
  });

  const bendTo = (sh: Sheet, alpha: number) => {
    if (Math.abs(sh.alpha - alpha) < 1e-6) return;
    bendSheet(sh.geo.attributes.position.array as Float32Array, sh.base, alpha);
    sh.geo.attributes.position.needsUpdate = true;
    sh.geo.computeVertexNormals();
    sh.alpha = alpha;
  };

  const restack = (cur: number) => {
    const sheets = sheetsRef.current;
    for (let i = 0; i < M; i++) {
      const sh = sheets[i];
      if (i < cur) {
        bendTo(sh, Math.PI);
        sh.mesh.position.z = BASE_Z + SHEET_T * (i + 1);
      } else {
        bendTo(sh, 0);
        sh.mesh.position.z = BASE_Z + SHEET_T * (M - i);
      }
    }
  };

  useEffect(() => {
    const st = state.current;
    restack(st.cur);
    const cover = hinge.current;
    if (cover) cover.rotation.y = 0;
    // Cover and pages are placed once on mount; the frame loop keeps them in step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets]);

  /** Position the book between the shelf (p = 0) and the reading pose (p = 1), with cover openness o. */
  const applyPose = (p: number, o: number) => {
    bookRig.p = p;
    const g = root.current;
    if (!g) return;
    const start = new THREE.Vector3(shelf.x - coverZ / 2, shelf.y, shelf.z + PW / 2);
    const end = new THREE.Vector3(CENTER[0] - (PW / 2) * (1 - o), CENTER[1], CENTER[2]);
    g.position.lerpVectors(start, end, p);
    g.rotation.set(-0.14 * Math.sin(Math.PI * p), lerp(Math.PI / 2, 0, p), 0);
    hinge.current.rotation.y = -o * Math.PI;
    // The front cover sweeps from the front of the page block to beneath it, so when
    // the book is open the cover no longer hides the left pages.
    // The cover swings in front of the pages and only drops beneath them in the last part
    // of the arc, so it never cuts through the page block. Opening and closing use the
    // same curve, so the close is the open motion played back.
    const t = clamp01((o - 0.55) / 0.45);
    const drop = t * t * (3 - 2 * t);
    hinge.current.position.z = coverZ + (-coverZ - BOARD_T - 0.001) * drop;
  };

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    // The reader fades in over the 3D book. Once it is opaque the 3D book is hidden;
    // on close the 3D book is shown again at once so it can play its return.
    const now = performance.now();
    if (st.bookPhase === 'open') {
      if (!state.current.openSince) state.current.openSince = now;
    } else {
      state.current.openSince = 0;
    }
    if (root.current) {
      root.current.visible = !(st.bookPhase === 'open' && state.current.openSince && now - state.current.openSince > 480);
    }
    const my = state.current;
    const speed = st.reducedMotion ? 40 : 1;
    const step = Math.min(dt, 1 / 30) * speed;

    // Entering a new phase resets the timeline for it.
    if (st.bookPhase !== my.lastPhase) {
      my.lastPhase = st.bookPhase;
      my.tl = 0;
    }

    if (st.bookPhase === 'opening') {
      my.tl += step;
      const p = easeOutQuart(clamp01(my.tl / OPEN_PULL));
      const o = easeInOut(clamp01((my.tl - OPEN_COVER_START) / OPEN_COVER_SECONDS));
      applyPose(p, o);
      assets.leftBoard.visible = o > 0.02;
      if (my.tl >= OPEN_END) {
        st.setBookPhase('open');
        st.setMode('reading');
      }
      return;
    }

    if (st.bookPhase === 'closing') {
      my.tl += step;
      const o = 1 - easeInOut(clamp01(my.tl / CLOSE_COVER_SECONDS));
      const p = 1 - easeOutQuart(clamp01((my.tl - CLOSE_PULL_START) / CLOSE_PULL_SECONDS));
      applyPose(p, o);
      assets.leftBoard.visible = o > 0.02;
      if (my.tl >= CLOSE_END) st.finishClose();
      return;
    }

    if (st.bookPhase !== 'open') return;
    applyPose(1, 1);
    assets.leftBoard.visible = true;

    // Page turning: one sheet at a time, each following the reader's target spread.
    if (my.turn) {
      const t = my.turn;
      t.t += step;
      const e = easeInOut(clamp01(t.t / TURN_SECONDS));
      const pe = t.dir > 0 ? e : 1 - e;
      const zR = BASE_Z + SHEET_T * (M - t.idx);
      const zL = BASE_Z + SHEET_T * (t.idx + 1);
      const sh = sheetsRef.current[t.idx];
      bendTo(sh, pe * Math.PI);
      sh.mesh.position.z = lerp(zR, zL, pe) + 0.02 * Math.sin(Math.PI * pe);
      if (e >= 1) {
        my.cur += t.dir;
        my.turn = null;
        restack(my.cur);
        useLibrary.setState({ spread: my.cur, turning: false });
      }
      return;
    }

    if (st.targetSpread !== my.cur) {
      const dir: 1 | -1 = st.targetSpread > my.cur ? 1 : -1;
      const idx = dir > 0 ? my.cur : my.cur - 1;
      my.turn = { idx, dir, t: 0 };
      st.setTurning(true);
      playPageTurn();
    }
  });

  return (
    <group ref={root}>
      <group ref={hinge} position={[0, 0, coverZ]}>
        <primitive object={assets.coverBox} />
      </group>
      <primitive object={assets.back} />
      <primitive object={assets.leftBoard} />
      <primitive object={assets.fore} />
      <primitive object={assets.spine} />
      {assets.sheets.map((s, i) => (
        <primitive key={i} object={s.mesh} />
      ))}
    </group>
  );
}
