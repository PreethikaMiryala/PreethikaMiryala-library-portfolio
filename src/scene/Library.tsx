import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { Book } from './Book';
import { buildLayout, SHELF, BAYS, LEVEL_BASE } from './layout';
import { useLibrary } from '../store';
import { playThud } from '../sound';
import {
  floorTexture,
  glowTexture,
  nightSkyTexture,
  daySkyTexture,
  plasterTexture,
  walnutTexture,
  wallTexture,
} from '../textures';
import { pbrMaps } from './fx/pbr';
import { leafGeometry, leafTextures, phyllotaxis, shadeGeometry, vaseGeometry } from './fx/geometry';
import { VolumetricCone } from './fx/VolumetricCone';

const PLACED = buildLayout();

/** Emissive colours above 1.0: in the half-float buffer these feed the HDR bloom. */
const MOON_HDR = new THREE.Color('#f4ecd6').multiplyScalar(2.6);
const FLAME_HDR = new THREE.Color('#ffc46e');

/** Height of the top of the crown moulding, where the clock and vase stand. */
const CROWN_Y = SHELF.boardY[3] + 0.2;

/* Shared palette and materials ─────────────────────────────────────── */

/** Varnished walnut: colour, normal and roughness maps from one procedural texture, plus a clearcoat. */
function useWood(rx: number, ry: number, color = '#ffffff') {
  return useMemo(() => {
    const map = walnutTexture(rx, ry);
    const { normalMap, roughnessMap } = pbrMaps(`walnut-${rx}-${ry}`, map, 0.8, [0.6, 0.22]);
    return new THREE.MeshPhysicalMaterial({
      map,
      color,
      normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap,
      roughness: 1,
      metalness: 0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.42,
    });
  }, [rx, ry, color]);
}

/* ─────────────────────────────── Room ─────────────────────────────── */

export function Room() {
  const floorTex = useMemo(() => {
    const t = floorTexture().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.needsUpdate = true;
    return t;
  }, []);
  const floorPbr = useMemo(() => pbrMaps('floor', floorTex, 1.1, [0.55, 0.3]), [floorTex]);
  const plaster = useMemo(() => plasterTexture(), []);
  const plasterPbr = useMemo(() => pbrMaps('plaster', plaster, 1.6, [0.92, 0.05]), [plaster]);
  const wall = useMemo(() => wallTexture(), []);
  const wallMat = useRef<THREE.MeshStandardMaterial>(null!);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshPhysicalMaterial
          map={floorTex}
          normalMap={floorPbr.normalMap}
          normalScale={[0.8, 0.8]}
          roughnessMap={floorPbr.roughnessMap}
          roughness={1}
          metalness={0}
          clearcoat={0.5}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Back wall: plaster above, panelled wainscot below */}
      <mesh position={[0, 5, -1.2]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshStandardMaterial ref={wallMat} map={plaster} normalMap={plasterPbr.normalMap} normalScale={[0.6, 0.6]} color="#d9c4a6" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.85, -1.19]} receiveShadow>
        <planeGeometry args={[30, 1.7]} />
        <meshStandardMaterial map={wall} color="#c8b194" roughness={0.85} />
      </mesh>
      {/* Wainscot cap rail */}
      <mesh position={[0, 1.72, -1.15]} castShadow receiveShadow>
        <boxGeometry args={[30, 0.08, 0.06]} />
        <meshStandardMaterial color="#1f1712" roughness={0.5} />
      </mesh>

      <Window />
      <PhotoFrame position={[4.6, 3.1, -1.16]} />
    </group>
  );
}

function Window() {
  const night = useMemo(() => nightSkyTexture(), []);
  const day = useMemo(() => daySkyTexture(), []);
  const nightMat = useRef<THREE.MeshBasicMaterial>(null!);
  const dayMat = useRef<THREE.MeshBasicMaterial>(null!);
  const moon = useRef<THREE.Mesh>(null!);
  const frame = useWood(1, 1, '#5a3a26');
  const W = 1.5;
  const H = 2.15;
  const x = -4.6;
  const y = 2.7;
  const z = -1.17;

  useFrame(() => {
    const dayT = useLibrary.getState().night ? 0 : 1;
    const k = 0.08;
    if (nightMat.current) nightMat.current.opacity += (1 - dayT - nightMat.current.opacity) * k;
    if (dayMat.current) dayMat.current.opacity += (dayT - dayMat.current.opacity) * k;
    if (moon.current) moon.current.visible = dayT < 0.5;
  });

  return (
    <group position={[x, y, z]}>
      {/* Glass: night sky plus day sky, cross-faded by the day/night toggle */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={nightMat} map={night} transparent opacity={1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.011]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={dayMat} map={day} transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* Moon */}
      <mesh ref={moon} position={[0.28, 0.55, 0.02]}>
        <sphereGeometry args={[0.13, 32, 32]} />
        {/* HDR: brighter than white, so only the moon passes the bloom threshold */}
        <meshBasicMaterial color={MOON_HDR} toneMapped={false} />
      </mesh>
      <mesh position={[0.28, 0.55, 0.019]}>
        <circleGeometry args={[0.32, 32]} />
        <meshBasicMaterial color="#cfd9ff" transparent opacity={0.12} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Frame */}
      <mesh position={[0, H / 2 + 0.06, 0.05]} material={frame} castShadow>
        <boxGeometry args={[W + 0.3, 0.12, 0.12]} />
      </mesh>
      <mesh position={[0, -H / 2 - 0.06, 0.05]} material={frame} castShadow>
        <boxGeometry args={[W + 0.3, 0.12, 0.12]} />
      </mesh>
      <mesh position={[-W / 2 - 0.06, 0, 0.05]} material={frame} castShadow>
        <boxGeometry args={[0.12, H, 0.12]} />
      </mesh>
      <mesh position={[W / 2 + 0.06, 0, 0.05]} material={frame} castShadow>
        <boxGeometry args={[0.12, H, 0.12]} />
      </mesh>
      {/* Mullions */}
      <mesh position={[0, 0, 0.05]} material={frame}>
        <boxGeometry args={[0.05, H, 0.06]} />
      </mesh>
      <mesh position={[0, 0.2, 0.05]} material={frame}>
        <boxGeometry args={[W, 0.05, 0.06]} />
      </mesh>
      {/* Sill */}
      <mesh position={[0, -H / 2 - 0.16, 0.2]} material={frame} castShadow receiveShadow>
        <boxGeometry args={[W + 0.5, 0.06, 0.4]} />
      </mesh>
      <Stars w={W} h={H} />
    </group>
  );
}

function Stars({ w, h }: { w: number; h: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 90;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * w * 0.9;
      pos[i * 3 + 1] = (Math.random() - 0.5) * h * 0.9;
      pos[i * 3 + 2] = 0.03;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [w, h]);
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

/** Photo in a wooden frame with a small brass picture light. Clicking opens About Me. */
function PhotoFrame({ position }: { position: [number, number, number] }) {
  const frame = useWood(1, 1, '#4a2f1f');
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const W = 0.74;
  const H = 0.98;

  useEffect(() => {
    let alive = true;
    new THREE.TextureLoader().load('/media/photo.jpg', (t) => {
      if (!alive) return;
      // Cover-crop the photo to the frame's aspect ratio.
      const img = t.image as HTMLImageElement;
      const a = img.width / img.height;
      const p = W / H;
      if (a > p) {
        t.repeat.set(p / a, 1);
        t.offset.set((1 - p / a) / 2, 0);
      } else {
        t.repeat.set(1, a / p);
        t.offset.set(0, (1 - a / p) / 2);
      }
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
    });
    return () => {
      alive = false;
    };
  }, []);

  const open = () => {
    const st = useLibrary.getState();
    if (st.mode !== 'library' || st.active) return;
    st.open('about');
    playThud();
  };

  return (
    <group position={position}>
      <mesh material={frame} castShadow>
        <boxGeometry args={[0.9, 1.15, 0.06]} />
      </mesh>
      <mesh
        position={[0, 0, 0.035]}
        onClick={(e) => {
          e.stopPropagation();
          open();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <planeGeometry args={[W, H]} />
        {tex ? <meshBasicMaterial map={tex} color="#e6dccd" /> : <meshStandardMaterial color="#e7dcc3" roughness={0.9} />}
      </mesh>
      {/* Brass picture light over the frame, with a warm pool of light on the photo */}
      <mesh position={[0, 0.6, 0.09]} castShadow>
        <boxGeometry args={[0.36, 0.05, 0.08]} />
        <meshStandardMaterial color="#c9a25e" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.575, 0.13]}>
        <boxGeometry args={[0.3, 0.012, 0.02]} />
        <meshBasicMaterial color="#ffe2a8" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.5, 0.45]} color="#ffd9a0" intensity={0.5} distance={2.2} decay={2} />
    </group>
  );
}

/* ─────────────────────────────── Shelf ────────────────────────────── */

export function Shelf() {
  const wood = useWood(2, 3, '#ffffff');
  const boardH = SHELF.boardT;
  const width = SHELF.xMax - SHELF.xMin;
  const depth = SHELF.zFront - SHELF.zBack;
  const zMid = (SHELF.zFront + SHELF.zBack) / 2;
  const top = SHELF.boardY[SHELF.boardY.length - 1];
  const bottom = SHELF.boardY[0];

  return (
    <group>
      {/* Horizontal boards */}
      {SHELF.boardY.map((y, i) => (
        <mesh key={`b${i}`} position={[0, y, zMid]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[width, boardH, depth]} />
        </mesh>
      ))}
      {/* Side panels */}
      {[SHELF.xMin + 0.035, SHELF.xMax - 0.035].map((x) => (
        <mesh key={`s${x}`} position={[x, (top + bottom) / 2, zMid]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[0.07, top - bottom + 0.07, depth]} />
        </mesh>
      ))}
      {/* Dividers */}
      {BAYS.slice(0, -1).map(([, hi]) => hi + 0.04).map((x) => (
        <mesh key={`d${x}`} position={[x, (top + bottom) / 2, zMid]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[0.07, top - bottom, depth]} />
        </mesh>
      ))}
      {/* Back panel */}
      <mesh position={[0, (top + bottom) / 2, SHELF.zBack + 0.01]} material={wood} receiveShadow>
        <boxGeometry args={[width, top - bottom, 0.02]} />
      </mesh>
      {/* Crown moulding */}
      <mesh position={[0, top + 0.1, zMid + 0.04]} material={wood} castShadow>
        <boxGeometry args={[width + 0.24, 0.2, depth + 0.16]} />
      </mesh>
      {/* Plinth */}
      <mesh position={[0, 0.07, zMid + 0.02]} material={wood}>
        <boxGeometry args={[width + 0.1, 0.14, depth + 0.02]} />
      </mesh>

      {PLACED.map((b) => (
        <Book key={b.key} data={b} />
      ))}
      <Objects />
    </group>
  );
}

/** Non-book objects on the shelves and desk. */
function Objects() {
  const wood = useWood(1, 1, '#5a3a26');
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 1, roughness: 0.32 }), []);
  const cardboard = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b89a6e', roughness: 0.95 }), []);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.9 }), []);
  const ceramic = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#23302b', roughness: 0.35, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 }),
    [],
  );
  // Leaf cards: colour + cut-out alpha + vein normals. alphaTest also cuts the shadow to the leaf shape.
  const leaf = useMemo(() => {
    const { map, alphaMap, normalMap } = leafTextures();
    return new THREE.MeshStandardMaterial({ map, alphaMap, normalMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55 });
  }, []);
  const leafGeo = useMemo(() => leafGeometry(), []);
  const leaves = useMemo(() => phyllotaxis(22), []);
  const vaseGeo = useMemo(() => vaseGeometry(), []);

  const baseL0 = LEVEL_BASE[0];
  const baseL1 = LEVEL_BASE[1];

  return (
    <group>
      {/* Cardboard box on the bottom shelf, right bay */}
      <mesh position={[2.66, baseL0 + 0.2, -0.02]} material={cardboard} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.4, 0.78]} />
      </mesh>
      <mesh position={[2.66, baseL0 + 0.405, -0.02]} material={cardboard}>
        <boxGeometry args={[0.93, 0.01, 0.79]} />
      </mesh>

      {/* Picture leaning on the middle shelf, right bay */}
      <group position={[2.35, baseL1 + 0.42, -0.2]} rotation={[0, 0, -0.08]}>
        <mesh material={wood} castShadow>
          <boxGeometry args={[0.5, 0.7, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.4, 0.6]} />
          <meshStandardMaterial color="#d8c9a6" roughness={0.9} />
        </mesh>
      </group>

      {/* Stack of three flat books, right bay middle shelf */}
      {(() => {
        const stack: Array<[string, number]> = [
          ['#6b3b26', 0.12],
          ['#2d3a2e', 0.1],
          ['#c8b48a', 0.09],
        ];
        let y = baseL1;
        return stack.map(([color, h], i) => {
          const cy = y + h / 2;
          y += h;
          return (
            <mesh key={`stack${i}`} position={[1.55, cy, -0.02]} castShadow receiveShadow>
              <boxGeometry args={[0.46, h, 0.6]} />
              <meshStandardMaterial color={color} roughness={0.7} />
            </mesh>
          );
        });
      })()}

      {/* Clock on top of the cabinet, as in the reference. Hover to zoom in. */}
      <Clock position={[1.7, CROWN_Y + 0.4, -0.1]} brass={brass} cream={cream} />

      {/* Plant on the top shelf, right bay */}
      <group position={[2.85, baseL1, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.12, 0.3, 24]} />
          <meshStandardMaterial color="#7a4a2e" roughness={0.8} />
        </mesh>
        {/* Procedural plant: leaf cards set out by the golden angle */}
        {leaves.map((l, i) => (
          <group key={`leaf${i}`} position={[0, l.y, 0]} rotation={[0, l.yaw, 0]}>
            <mesh geometry={leafGeo} material={leaf} rotation={[l.pitch, 0, 0]} scale={l.scale} castShadow receiveShadow />
          </group>
        ))}
      </group>

      {/* Vase with reeds on top of the cabinet, left of the clock */}
      <group position={[-1.7, CROWN_Y, -0.1]} scale={0.7}>
        {/* Lathed from a spline profile */}
        <mesh geometry={vaseGeo} castShadow receiveShadow material={ceramic} />
        {Array.from({ length: 9 }).map((_, i) => {
          const a = (i / 9) * Math.PI * 2;
          const tilt = 0.12 + (i % 3) * 0.04;
          return (
            <mesh key={`reed${i}`} position={[Math.cos(a) * 0.05, 0.9, Math.sin(a) * 0.05]} rotation={[Math.sin(a) * tilt, 0, -Math.cos(a) * tilt]} castShadow>
              <cylinderGeometry args={[0.008, 0.008, 0.78, 6]} />
              <meshStandardMaterial color="#c7a878" roughness={0.9} />
            </mesh>
          );
        })}
      </group>

      {/* Lamp shade halo is handled in Lamp */}
    </group>
  );
}

function Clock({ position, brass, cream }: { position: [number, number, number]; brass: THREE.Material; cream: THREE.Material }) {
  const hourHand = useRef<THREE.Mesh>(null!);
  const minuteHand = useRef<THREE.Mesh>(null!);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2b1f17', roughness: 0.6 }), []);
  useFrame(() => {
    const now = new Date();
    const m = now.getMinutes() + now.getSeconds() / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (minuteHand.current) minuteHand.current.rotation.z = -((m / 60) * Math.PI * 2);
    if (hourHand.current) hourHand.current.rotation.z = -((h / 12) * Math.PI * 2);
  });

  /** Hover moves the camera in on the clock face (the camera rig reads `focus`). */
  const setZoom = (on: boolean) => {
    useLibrary.getState().setFocus(on && useLibrary.getState().mode === 'library' ? 'clock' : null);
    document.body.style.cursor = on ? 'zoom-in' : '';
  };

  return (
    <group position={position}>
      <group onPointerOver={() => setZoom(true)} onPointerOut={() => setZoom(false)}>
      {/* Base */}
      <mesh position={[0, -0.36, 0]} castShadow material={dark}>
        <boxGeometry args={[0.36, 0.1, 0.24]} />
      </mesh>
      {/* Body */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={brass}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 48]} />
      </mesh>
      {/* Face */}
      <mesh position={[0, 0, 0.052]} rotation={[Math.PI / 2, 0, 0]} material={cream}>
        <cylinderGeometry args={[0.25, 0.25, 0.01, 48]} />
      </mesh>
      {/* Hands */}
      <group position={[0, 0, 0.06]}>
        <mesh ref={hourHand} position={[0, 0.07, 0]}>
          <boxGeometry args={[0.02, 0.14, 0.01]} />
          <meshStandardMaterial color="#2b1f17" />
        </mesh>
        <mesh ref={minuteHand} position={[0, 0.1, 0]}>
          <boxGeometry args={[0.012, 0.2, 0.01]} />
          <meshStandardMaterial color="#2b1f17" />
        </mesh>
      </group>
      </group>
    </group>
  );
}

/* ─────────────────────────────── Desk ─────────────────────────────── */

export function Desk() {
  const top = useWood(2, 1, '#ffffff');
  const legMat = useWood(1, 2, '#3b2619');
  const y = 0.9;
  const x0 = 3.8;
  const x1 = 5.8;
  const z0 = 0.2;
  const z1 = 1.4;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.9 }), []);
  const ceramic = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2b3b34', roughness: 0.2 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 1, roughness: 0.32 }), []);

  return (
    <group>
      <mesh position={[cx, y, cz]} material={top} castShadow receiveShadow>
        <boxGeometry args={[x1 - x0, 0.07, z1 - z0]} />
      </mesh>
      {[
        [x0 + 0.1, z0 + 0.1],
        [x1 - 0.1, z0 + 0.1],
        [x0 + 0.1, z1 - 0.1],
        [x1 - 0.1, z1 - 0.1],
      ].map(([x, z], i) => (
        <mesh key={`leg${i}`} position={[x, y / 2 - 0.02, z]} material={legMat} castShadow>
          <boxGeometry args={[0.08, y, 0.08]} />
        </mesh>
      ))}

      {/* Stack of closed books */}
      <mesh position={[4.3, y + 0.07, 0.6]} castShadow>
        <boxGeometry args={[0.7, 0.07, 0.5]} />
        <meshStandardMaterial color="#6b3b26" roughness={0.7} />
      </mesh>
      <mesh position={[4.25, y + 0.14, 0.62]} rotation={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.62, 0.07, 0.46]} />
        <meshStandardMaterial color="#2d3a2e" roughness={0.7} />
      </mesh>

      {/* Open notebook */}
      <mesh position={[5.05, y + 0.04, 0.95]} rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
        <planeGeometry args={[0.6, 0.45]} />
        <meshStandardMaterial color="#efe6cf" roughness={0.9} />
      </mesh>

      {/* Ceramic cup */}
      <mesh position={[4.9, y + 0.12, 0.35]} castShadow material={ceramic}>
        <cylinderGeometry args={[0.07, 0.06, 0.13, 32]} />
      </mesh>

      {/* Brass candle holder with a warm flame */}
      <group position={[3.95, y, 1.1]}>
        <mesh position={[0, 0.03, 0]} material={brass} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.06, 32]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={cream} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 24]} />
        </mesh>
        <CandleFlame />
      </group>

      {/* Globe on a brass stand */}
      <group position={[5.35, y, 0.45]}>
        <mesh position={[0, 0.04, 0]} material={brass}>
          <cylinderGeometry args={[0.1, 0.12, 0.08, 32]} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <sphereGeometry args={[0.16, 48, 36]} />
          <meshStandardMaterial color="#8c6a43" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Candle flame: an emissive teardrop that flickers, with a small warm light. */
function CandleFlame() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#000000', emissive: FLAME_HDR, emissiveIntensity: 6, roughness: 1 }), []);
  const mesh = useRef<THREE.Mesh>(null!);
  const light = useRef<THREE.PointLight>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const f = 0.85 + 0.1 * Math.sin(t * 11.3) + 0.06 * Math.sin(t * 23.7 + 1.3);
    mat.emissiveIntensity = 6 * f;
    if (light.current) light.current.intensity = 0.5 * f;
    if (mesh.current) {
      mesh.current.scale.set(1, 1 + 0.08 * Math.sin(t * 9.1), 1);
      mesh.current.rotation.z = 0.06 * Math.sin(t * 3.7);
    }
  });
  return (
    <group position={[0, 0.37, 0]}>
      <mesh ref={mesh} material={mat} scale={[1, 1, 1]}>
        <sphereGeometry args={[0.022, 16, 12]} />
      </mesh>
      <mesh material={mat} position={[0, 0.03, 0]} scale={[0.6, 1.6, 0.6]}>
        <coneGeometry args={[0.02, 0.04, 16]} />
      </mesh>
      <pointLight ref={light} color="#ffb060" intensity={0.5} distance={2.2} decay={2} />
    </group>
  );
}

/* ─────────────────────────────── Lamp ─────────────────────────────── */

const LAMP_INNER = new THREE.Color('#ffcf8a');
const LAMP_BULB = new THREE.Color('#fff1cf');

export function Lamp() {
  const shadeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1c1a18', roughness: 0.5, side: THREE.DoubleSide }), []);
  // Emissive materials: the bulb runs well above 1.0 (HDR) so it blooms; the inside of the shade glows softly.
  const innerMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: LAMP_INNER, emissiveIntensity: 1.4, side: THREE.DoubleSide, roughness: 1 }),
    [],
  );
  const bulbMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#000000', emissive: LAMP_BULB, emissiveIntensity: 9, roughness: 1 }), []);
  const shadeGeo = useMemo(() => shadeGeometry(), []);
  const cordMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8dfcc', roughness: 0.8 }), []);
  const tassel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.9 }), []);
  const halo = useMemo(() => glowTexture(), []);
  const haloRef = useRef<THREE.Sprite>(null!);
  const spot = useRef<THREE.SpotLight>(null!);
  const point = useRef<THREE.PointLight>(null!);
  const cord = useRef<THREE.Group>(null!);
  const target = useMemo(() => new THREE.Object3D(), []);
  const lit = useRef(1);

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    const dayT = st.night ? 0 : 1;
    const dim = 1 - dayT * 0.75;
    lit.current += ((st.lampOn ? 1 : 0) - lit.current) * (1 - Math.exp(-14 * Math.min(dt, 0.05)));
    const L = lit.current * dim;
    if (spot.current) spot.current.intensity = 120 * L;
    if (point.current) point.current.intensity = 6 * L;
    if (haloRef.current) (haloRef.current.material as THREE.SpriteMaterial).opacity = 0.22 * L;
    innerMat.emissiveIntensity = 0.12 + 1.3 * lit.current;
    bulbMat.emissiveIntensity = 0.3 + 8.7 * lit.current;
  });

  /** Pull the cord: the lamp switches and the cord swings back into place. */
  const pull = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    useLibrary.getState().toggleLamp();
    if (cord.current && !useLibrary.getState().reducedMotion) {
      gsap.fromTo(cord.current.rotation, { z: 0.28 }, { z: 0, duration: 1.4, ease: 'elastic.out(1, 0.25)' });
    }
  };

  return (
    <group>
      {/* Cable */}
      <mesh position={[0, 7.4, 1.2]}>
        <cylinderGeometry args={[0.012, 0.012, 4.2, 6]} />
        <meshStandardMaterial color="#120d0a" />
      </mesh>
      {/* Shade: wide at the bottom, narrow at the top */}
      <group position={[0, 5.2, 1.2]}>
        {/* Lathed shade with a rolled lip and collar */}
        <mesh geometry={shadeGeo} material={shadeMat} castShadow />
        <mesh geometry={shadeGeo} material={innerMat} scale={[0.97, 0.97, 0.97]} position={[0, -0.01, 0]} />
        <mesh position={[0, -0.2, 0]} material={bulbMat}>
          <sphereGeometry args={[0.08, 24, 18]} />
        </mesh>
        <sprite ref={haloRef} scale={[2.4, 2.4, 1]} position={[0, -0.2, 0]}>
          <spriteMaterial map={halo} color="#ffb866" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <pointLight ref={point} position={[0, -0.25, 0]} color="#ffbe72" intensity={6} distance={9} decay={2} />
        {/* Volumetric shaft of light under the shade */}
        <VolumetricCone lit={() => lit.current * (useLibrary.getState().night ? 1 : 0.35)} />

        {/* Pull-cord and tassel, hanging from the shade rim. Click the tassel to switch the lamp. */}
        <group ref={cord} position={[0, -0.31, 0]}>
          <mesh position={[0, -0.12, 0]} material={cordMat}>
            <cylinderGeometry args={[0.005, 0.005, 0.24, 6]} />
          </mesh>
          <group
            position={[0, -0.28, 0]}
            onPointerDown={pull}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <mesh material={tassel} castShadow>
              <sphereGeometry args={[0.028, 16, 12]} />
            </mesh>
            <mesh position={[0, -0.055, 0]} material={tassel}>
              <cylinderGeometry args={[0.02, 0.012, 0.07, 12]} />
            </mesh>
            {/* A wider invisible target so the tassel is easy to hit */}
            <mesh position={[0, -0.03, 0]}>
              <sphereGeometry args={[0.07, 12, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        </group>
      </group>
      <primitive object={target} position={[0, 2.1, 0]} />
      <spotLight
        ref={spot}
        position={[0, 5.0, 1.2]}
        target={target}
        angle={0.95}
        penumbra={0.9}
        intensity={120}
        distance={0}
        decay={2}
        color="#ffc27a"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
    </group>
  );
}

/* ─────────────────────────────── Dust ─────────────────────────────── */

export function Dust({ count = 180 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const { geometry, seeds } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = Math.random() * 5 + 0.3;
      pos[i * 3 + 2] = Math.random() * 4 - 0.5;
      seeds[i * 3] = Math.random() * 6.28;
      seeds[i * 3 + 1] = 0.05 + Math.random() * 0.12;
      seeds[i * 3 + 2] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geometry: g, seeds };
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#ffe2b0',
        size: 0.035,
        map: glowTexture(),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame(({ clock }, dt) => {
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = clock.elapsedTime;
    const d = Math.min(dt, 1 / 30);
    for (let i = 0; i < count; i++) {
      const sx = seeds[i * 3];
      const sy = seeds[i * 3 + 1];
      arr[i * 3] += Math.sin(t * 0.3 + sx) * 0.0015;
      arr[i * 3 + 1] += sy * d * 0.4;
      arr[i * 3 + 2] += Math.cos(t * 0.25 + sx) * 0.0012;
      if (arr[i * 3 + 1] > 5.6) arr[i * 3 + 1] = 0.3;
    }
    attr.needsUpdate = true;
    if (pointsRef.current) (pointsRef.current.material as THREE.PointsMaterial).opacity = useLibrary.getState().reducedMotion ? 0 : 0.55;
  });

  return <points ref={pointsRef} geometry={geometry} material={mat} />;
}
