import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { useLibrary } from '../store';
import { BAYS, SHELF, LEVEL_BASE, FEATURE_THICKNESS, SHELF_SPINES } from './layout';
import { useWood } from './materials';
import { leafGeometry, leafTextures, phyllotaxis, potGeometry } from './fx/geometry';
import {
  daySkyTexture,
  globeTexture,
  glowTexture,
  landscapeTexture,
  nightSkyTexture,
  spineTexture,
  washTexture,
} from '../textures';

RectAreaLightUniformsLib.init();

/** Ceiling height; the pendant hangs from here. */
export const CEILING_Y = 5.75;

/* ─────────────────────────── Ceiling with beams ─────────────────────────── */

export function Ceiling() {
  const beam = useWood(1, 6, '#3a2416');
  const plate = useWood(6, 1, '#3a2416');
  const beamsX = [-7.6, -4.6, -1.6, 1.6, 4.6, 7.6];
  return (
    <group>
      <mesh position={[0, CEILING_Y, 6.8]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#c8a27c" roughness={0.95} />
      </mesh>
      {beamsX.map((x) => (
        <mesh key={x} position={[x, CEILING_Y - 0.16, 6.8]} material={beam} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.32, 16]} />
        </mesh>
      ))}
      {/* Wall plate along the back wall */}
      <mesh position={[0, CEILING_Y - 0.15, -1.04]} material={plate} receiveShadow>
        <boxGeometry args={[30, 0.3, 0.32]} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────── Panelled wainscot ─────────────────────────── */

export function Wainscot() {
  const panel = useWood(8, 1, '#9a6644');
  const trim = useWood(8, 1, '#6a4228');
  const stiles = useMemo(() => {
    const xs: number[] = [];
    for (let x = -13; x <= 13.01; x += 1.3) xs.push(+x.toFixed(2));
    return xs;
  }, []);
  return (
    <group position={[0, 0, -1.19]}>
      <mesh position={[0, 0.86, 0]} material={panel} receiveShadow>
        <planeGeometry args={[30, 1.72]} />
      </mesh>
      {/* Top and bottom rails, skirting */}
      <mesh position={[0, 1.56, 0.015]} material={trim} receiveShadow>
        <boxGeometry args={[30, 0.12, 0.03]} />
      </mesh>
      <mesh position={[0, 0.27, 0.015]} material={trim} receiveShadow>
        <boxGeometry args={[30, 0.1, 0.03]} />
      </mesh>
      <mesh position={[0, 0.09, 0.025]} material={trim} receiveShadow>
        <boxGeometry args={[30, 0.18, 0.05]} />
      </mesh>
      {stiles.map((x) => (
        <mesh key={x} position={[x, 0.915, 0.014]} material={trim} receiveShadow>
          <boxGeometry args={[0.11, 1.18, 0.028]} />
        </mesh>
      ))}
      {/* Cap rail */}
      <mesh position={[0, 1.7, 0.04]} castShadow receiveShadow material={trim}>
        <boxGeometry args={[30, 0.06, 0.09]} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────── Arched window ─────────────────────────── */

/** Daylight a little above white: the panes bloom softly, like a bright garden outside. */
const DAYLIGHT = new THREE.Color(1.35, 1.3, 1.2);

const WIN = { x: -4.6, y0: 1.82, z: -1.17, w: 1.55, hr: 1.95 };

/** Glass outline: a rectangle with a semicircular head. UVs span the whole opening. */
function archGlass(w: number, hr: number) {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, hr);
  s.absarc(0, hr, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  const g = new THREE.ShapeGeometry(s, 48);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const top = hr + r;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + r) / w, pos.getY(i) / top);
  return g;
}

export function ArchWindow() {
  const { w, hr } = WIN;
  const r = w / 2;
  const night = useMemo(() => nightSkyTexture(), []);
  const day = useMemo(() => daySkyTexture(), []);
  const glass = useMemo(() => archGlass(w, hr), [w, hr]);
  const nightMat = useRef<THREE.MeshBasicMaterial>(null!);
  const dayMat = useRef<THREE.MeshBasicMaterial>(null!);
  const moon = useRef<THREE.Group>(null!);
  const frame = useWood(1, 1, '#6b4630');
  const bar = 0.024;

  useFrame(() => {
    const dayT = useLibrary.getState().night ? 0 : 1;
    const k = 0.08;
    if (nightMat.current) nightMat.current.opacity += (1 - dayT - nightMat.current.opacity) * k;
    if (dayMat.current) dayMat.current.opacity += (dayT - dayMat.current.opacity) * k;
    if (moon.current) moon.current.visible = dayT < 0.5;
  });

  const verticals = [-w / 6, w / 6];
  const rows = [hr * 0.25, hr * 0.5, hr * 0.75, hr];

  return (
    <group position={[WIN.x, WIN.y0, WIN.z]}>
      <mesh geometry={glass} position={[0, 0, 0.01]}>
        <meshBasicMaterial ref={nightMat} map={night} transparent opacity={1} toneMapped={false} />
      </mesh>
      <mesh geometry={glass} position={[0, 0, 0.011]}>
        <meshBasicMaterial ref={dayMat} map={day} color={DAYLIGHT} transparent opacity={0} toneMapped={false} />
      </mesh>
      <group ref={moon}>
        <mesh position={[0.3, hr + 0.12, 0.02]}>
          <sphereGeometry args={[0.11, 32, 32]} />
          <meshBasicMaterial color="#f4ecd6" toneMapped={false} />
        </mesh>
        <Stars w={w} hr={hr} />
      </group>

      {/* Casing: jambs, semicircular head, bottom rail */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (r + 0.06), hr / 2, 0.05]} material={frame} castShadow>
          <boxGeometry args={[0.12, hr, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, hr, 0.05]} material={frame} castShadow>
        <torusGeometry args={[r + 0.06, 0.06, 4, 48, Math.PI]} />
      </mesh>
      <mesh position={[0, -0.04, 0.05]} material={frame}>
        <boxGeometry args={[w + 0.24, 0.1, 0.12]} />
      </mesh>

      {/* Muntins: three columns of lights, the verticals rising into the arch */}
      {verticals.map((x) => {
        const h = hr + Math.sqrt(r * r - x * x);
        return (
          <mesh key={`v${x}`} position={[x, h / 2, 0.04]} material={frame}>
            <boxGeometry args={[bar, h, 0.05]} />
          </mesh>
        );
      })}
      {rows.map((y) => (
        <mesh key={`h${y}`} position={[0, y, 0.04]} material={frame}>
          <boxGeometry args={[w, bar, 0.05]} />
        </mesh>
      ))}
      <mesh position={[0, hr, 0.04]} material={frame}>
        <torusGeometry args={[r * 0.55, bar / 2, 4, 32, Math.PI]} />
      </mesh>

      {/* Deep sill and apron, resting on the wainscot cap */}
      <mesh position={[0, -0.12, 0.15]} material={frame} castShadow receiveShadow>
        <boxGeometry args={[w + 0.5, 0.06, 0.34]} />
      </mesh>
      <mesh position={[0, -0.22, 0.04]} material={frame}>
        <boxGeometry args={[w + 0.3, 0.14, 0.05]} />
      </mesh>
    </group>
  );
}

function Stars({ w, hr }: { w: number; hr: number }) {
  const geometry = useMemo(() => {
    const r = w / 2;
    const pts: number[] = [];
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    while (pts.length < 80 * 3) {
      const x = (rnd() - 0.5) * w * 0.92;
      const y = hr * 0.35 + rnd() * (hr * 0.65 + r);
      if (y > hr && x * x + (y - hr) * (y - hr) > r * r * 0.85) continue;
      pts.push(x, y, 0.03);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [w, hr]);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#fff2d6',
        size: 0.022,
        transparent: true,
        opacity: 0.9,
        map: glowTexture(),
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  return <points geometry={geometry} material={mat} />;
}

/* ─────────────────────────── Shelf LED strips ─────────────────────────── */

const LED = new THREE.Color('#ffc078');

/**
 * A warm LED strip under each shelf, near the front edge. Each one is an
 * emissive bar (it blooms), a rect area light that washes the books, and a
 * soft additive gradient on the back panel, brightest just under the strip.
 */
export function ShelfLights() {
  const t = SHELF.boardT;
  const rows = [
    { top: SHELF.boardY[2] - t / 2, floor: SHELF.boardY[1] + t / 2 },
    { top: SHELF.boardY[1] - t / 2, floor: SHELF.boardY[0] + t / 2 },
  ];
  const strip = useMemo(() => new THREE.MeshStandardMaterial({ color: '#000000', emissive: LED, emissiveIntensity: 4, roughness: 1 }), []);
  const wash = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: washTexture(),
        color: '#ff9a48',
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );
  const cells = rows.flatMap((row, ri) =>
    BAYS.map(([lo, hi], bi) => {
      const x0 = bi === 0 ? SHELF.xMin + 0.07 : lo + 0.03;
      const x1 = bi === 0 ? hi + 0.005 : SHELF.xMax - 0.07;
      return { key: `${ri}-${bi}`, cx: (x0 + x1) / 2, width: x1 - x0, ...row };
    }),
  );
  return (
    <group>
      {cells.map((c) => (
        <group key={c.key}>
          <mesh position={[c.cx, c.top - 0.01, SHELF.zFront - 0.07]} material={strip}>
            <boxGeometry args={[c.width - 0.04, 0.014, 0.03]} />
          </mesh>
          <mesh position={[c.cx, (c.top + c.floor) / 2, SHELF.zBack + 0.03]} material={wash}>
            <planeGeometry args={[c.width, c.top - c.floor]} />
          </mesh>
          <StripLight x={c.cx} y={c.top - 0.03} width={c.width - 0.04} floor={c.floor} />
        </group>
      ))}
    </group>
  );
}

function StripLight({ x, y, width, floor }: { x: number; y: number; width: number; floor: number }) {
  const ref = useRef<THREE.RectAreaLight>(null!);
  useLayoutEffect(() => {
    ref.current.lookAt(x, floor, SHELF.zBack + 0.1);
  }, [x, floor]);
  return <rectAreaLight ref={ref} position={[x, y, SHELF.zFront - 0.07]} width={width} height={0.05} intensity={3.5} color={LED} />;
}

/* ─────────────────────────── Shelf decor ─────────────────────────── */

const leafMaterial = () => {
  const { map, alphaMap, normalMap } = leafTextures();
  return new THREE.MeshStandardMaterial({ map, alphaMap, normalMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, color: '#9fca7a' });
};

/** Trailing pothos in a white glazed pot: a leafy crown and vines spilling over the shelf edge. */
export function Pothos({ position }: { position: [number, number, number] }) {
  const leaf = useMemo(leafMaterial, []);
  const pot = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#ece6da', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), []);
  const stem = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4f6a32', roughness: 0.8 }), []);
  const potGeo = useMemo(() => potGeometry(), []);
  const leafGeo = useMemo(() => leafGeometry(0.26, 0.18, 0.35, 0.3), []);
  const crown = useMemo(() => phyllotaxis(26, 11), []);
  const vines = useMemo(() => {
    // Curves in the plant's local space: up over the rim, forward to the shelf edge, then down.
    const front = SHELF.zFront + 0.03 - position[2];
    const specs = [
      { dx: -0.16, drop: 0.8 },
      { dx: 0.02, drop: 1.15 },
      { dx: 0.18, drop: 0.6 },
      { dx: 0.3, drop: 0.95 },
    ];
    return specs.map(({ dx, drop }, vi) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dx * 0.4, 0.33, 0.05),
        new THREE.Vector3(dx * 0.7, 0.34, front * 0.6),
        new THREE.Vector3(dx, 0.0, front),
        new THREE.Vector3(dx * 1.1, -drop * 0.5, front + 0.04),
        new THREE.Vector3(dx * 1.2 + 0.04, -drop, front + 0.02),
      ]);
      const leaves = Array.from({ length: 13 }, (_, i) => {
        const u = 0.12 + (i / 12) * 0.86;
        const p = curve.getPointAt(u);
        const side = i % 2 === 0 ? 1 : -1;
        return { p, yaw: side * (0.9 + ((i * 37 + vi * 11) % 10) / 20), scale: 0.95 - u * 0.3 };
      });
      return { geo: new THREE.TubeGeometry(curve, 48, 0.006, 5), leaves };
    });
  }, [position]);

  return (
    <group position={position}>
      <mesh geometry={potGeo} material={pot} castShadow receiveShadow scale={1.35} />
      {crown.map((l, i) => (
        <group key={`c${i}`} position={[0, 0.3, 0]} rotation={[0, l.yaw, 0]}>
          <mesh geometry={leafGeo} material={leaf} rotation={[l.pitch + 0.35, 0, 0]} scale={l.scale} castShadow />
        </group>
      ))}
      {vines.map((v, vi) => (
        <group key={`v${vi}`}>
          <mesh geometry={v.geo} material={stem} />
          {v.leaves.map((l, i) => (
            <group key={i} position={l.p} rotation={[0, l.yaw * 0.3, l.yaw * 0.6]}>
              {/* Hanging leaves point down and turn their faces to the room */}
              <mesh geometry={leafGeo} material={leaf} rotation={[Math.PI - 0.45, 0, 0]} scale={l.scale * 1.2} castShadow />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/** A dark iron bookend: base plate under the books and an upright facing them. `dir` points toward the books. */
export function Bookend({ x, dir }: { x: number; dir: 1 | -1 }) {
  const iron = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2320', metalness: 0.75, roughness: 0.42 }), []);
  const y = LEVEL_BASE[1];
  return (
    <group position={[x, y, 0.02]}>
      <mesh position={[dir * 0.07, 0.006, 0]} material={iron} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.012, 0.22]} />
      </mesh>
      <mesh position={[0, 0.17, 0]} material={iron} castShadow>
        <boxGeometry args={[0.014, 0.34, 0.22]} />
      </mesh>
      <mesh position={[-dir * 0.04, 0.12, 0]} rotation={[0, 0, dir * 0.6]} material={iron} castShadow>
        <boxGeometry args={[0.012, 0.22, 0.16]} />
      </mesh>
    </group>
  );
}

/** A plain, non-interactive book with a vintage spine, for decoration. */
function DecorBook({
  id,
  size,
  color,
  position,
  rotation = [0, 0, 0],
}: {
  id: string;
  size: [number, number, number];
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const mats = useMemo(() => {
    const [t, h] = size;
    const side = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const page = new THREE.MeshStandardMaterial({ color: '#e3d4b4', roughness: 0.9 });
    const spine = new THREE.MeshStandardMaterial({
      map: spineTexture(`decor-${id}`, color, '#c9b48a', '', Math.max(48, Math.round(t * 512)), Math.max(256, Math.round(h * 512))),
      roughness: 0.55,
    });
    return [side, side, page, page, spine, page];
  }, [id, size, color]);
  return (
    <mesh position={position} rotation={rotation} material={mats} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** Beside the feature books: two old volumes standing and one leaning, then a bookend. */
export function FeatureNeighbours() {
  const base = LEVEL_BASE[1];
  const w = SHELF_SPINES.length * (FEATURE_THICKNESS + 0.01);
  const start = (BAYS[0][0] + BAYS[0][1]) / 2 - w / 2;
  const end = start + w;
  return (
    <group>
      <Bookend x={start - 0.02} dir={1} />
      <DecorBook id="n1" size={[0.1, 1.02, 0.7]} color="#5a3a24" position={[end + 0.05, base + 0.51, -0.05]} />
      <DecorBook id="n2" size={[0.12, 0.94, 0.68]} color="#6e2a24" position={[end + 0.165, base + 0.47, -0.05]} />
      <DecorBook id="n3" size={[0.1, 0.98, 0.7]} color="#3a3324" position={[end + 0.33, base + 0.475, -0.05]} rotation={[0, 0, -0.22]} />
      <Bookend x={end + 0.47} dir={-1} />
    </group>
  );
}

/** A flat stack of old books. Returns the height of its top. */
export function BookStack({ x, y, z = 0, books }: { x: number; y: number; z?: number; books: Array<[string, number, number]> }) {
  let top = y;
  return (
    <group>
      {books.map(([color, h, w], i) => {
        const cy = top + h / 2;
        top += h;
        return (
          <mesh key={i} position={[x + (i % 2 ? 0.02 : -0.015), cy, z]} rotation={[0, (i - 1) * 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, w * 0.72]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Small framed landscape, standing on the shelf and leaning back. */
export function Painting({ position }: { position: [number, number, number] }) {
  const frame = useWood(1, 1, '#4a2c1a');
  const tex = useMemo(() => landscapeTexture(), []);
  return (
    <group position={position} rotation={[-0.12, -0.1, 0]}>
      <mesh material={frame} castShadow>
        <boxGeometry args={[0.52, 0.64, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[0.44, 0.56]} />
        <meshStandardMaterial color="#f1e7d2" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.36, 0.46]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
    </group>
  );
}

/** Antique globe on a brass stand with a half meridian. */
export function Globe({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 1, roughness: 0.32 }), []);
  const map = useMemo(() => globeTexture(), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.02, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 32]} />
      </mesh>
      <mesh position={[0, 0.09, 0]} material={brass}>
        <cylinderGeometry args={[0.012, 0.016, 0.12, 12]} />
      </mesh>
      <group position={[0, 0.3, 0]} rotation={[0, 0, 0.41]}>
        <mesh castShadow>
          <sphereGeometry args={[0.16, 48, 32]} />
          <meshStandardMaterial map={map} roughness={0.55} />
        </mesh>
        <mesh material={brass} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.18, 0.008, 6, 48, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}
