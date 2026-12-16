import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Book } from './Book';
import { buildLayout, SHELF, BAYS, LEVEL_BASE } from './layout';
import { useLibrary } from '../store';
import {
  floorTexture,
  glowTexture,
  nightSkyTexture,
  daySkyTexture,
  plasterTexture,
  walnutTexture,
  wallTexture,
} from '../textures';

const PLACED = buildLayout();

/* Shared palette and materials ─────────────────────────────────────── */

function useWood(rx: number, ry: number, color = '#ffffff') {
  return useMemo(() => {
    const map = walnutTexture(rx, ry);
    return new THREE.MeshStandardMaterial({ map, color, roughness: 0.62, metalness: 0.02 });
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
  const plaster = useMemo(() => plasterTexture(), []);
  const wall = useMemo(() => wallTexture(), []);
  const wallMat = useRef<THREE.MeshStandardMaterial>(null!);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial map={floorTex} roughness={0.55} metalness={0.05} />
      </mesh>

      {/* Back wall: plaster above, panelled wainscot below */}
      <mesh position={[0, 5, -1.2]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshStandardMaterial ref={wallMat} map={plaster} color="#d9c4a6" roughness={0.95} />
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
      <FramedPrint position={[4.6, 3.1, -1.16]} />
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
        <meshBasicMaterial color="#f4ecd6" toneMapped={false} />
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

function FramedPrint({ position }: { position: [number, number, number] }) {
  const frame = useWood(1, 1, '#4a2f1f');
  return (
    <group position={position}>
      <mesh material={frame} castShadow>
        <boxGeometry args={[0.9, 1.15, 0.06]} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[0.74, 0.98]} />
        <meshStandardMaterial color="#e7dcc3" roughness={0.9} />
      </mesh>
      {/* Simple abstract mark, drawn as shapes rather than an image */}
      <mesh position={[0, 0.12, 0.04]}>
        <circleGeometry args={[0.18, 40]} />
        <meshStandardMaterial color="#7a4a2e" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.24, 0.04]}>
        <boxGeometry args={[0.5, 0.04, 0.005]} />
        <meshStandardMaterial color="#3d2a20" roughness={0.9} />
      </mesh>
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
      {[BAYS[0][1] + 0.04, BAYS[1][1] + 0.04].map((x) => (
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
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 0.85, roughness: 0.3 }), []);
  const cardboard = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b89a6e', roughness: 0.95 }), []);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.9 }), []);
  const ceramic = useMemo(() => new THREE.MeshStandardMaterial({ color: '#23302b', roughness: 0.25, metalness: 0.05 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2f4a36', roughness: 0.8 }), []);

  const baseL0 = LEVEL_BASE[0];
  const baseL1 = LEVEL_BASE[1];
  const baseL2 = LEVEL_BASE[2];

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
      <group position={[2.62, baseL1 + 0.42, -0.2]} rotation={[0, 0, -0.08]}>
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

      {/* Standing clock on the top shelf, right bay */}
      <Clock position={[1.7, baseL2 + 0.4, -0.1]} brass={brass} cream={cream} />

      {/* Plant on the top shelf, right bay */}
      <group position={[2.6, baseL2, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.12, 0.3, 24]} />
          <meshStandardMaterial color="#7a4a2e" roughness={0.8} />
        </mesh>
        {[
          [0, 0.56, 0, 0.26],
          [-0.12, 0.46, 0.05, 0.16],
          [0.13, 0.5, -0.05, 0.18],
          [0.02, 0.72, 0.04, 0.15],
        ].map(([x, y, z, r], i) => (
          <mesh key={`leaf${i}`} position={[x, y, z]} castShadow material={leaf}>
            <sphereGeometry args={[r, 18, 14]} />
          </mesh>
        ))}
      </group>

      {/* Vase with reeds on the top shelf, middle bay */}
      <group position={[0.2, baseL2, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow material={ceramic}>
          <sphereGeometry args={[0.2, 32, 24]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={ceramic}>
          <cylinderGeometry args={[0.07, 0.14, 0.26, 24]} />
        </mesh>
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
  return (
    <group position={position}>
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
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 0.85, roughness: 0.3 }), []);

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
        <mesh position={[0, 0.39, 0]}>
          <sphereGeometry args={[0.03, 16, 12]} />
          <meshBasicMaterial color="#ffd38a" toneMapped={false} />
        </mesh>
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

/* ─────────────────────────────── Lamp ─────────────────────────────── */

export function Lamp() {
  const shadeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1c1a18', roughness: 0.5, side: THREE.DoubleSide }), []);
  const innerMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffcf8a', side: THREE.BackSide, toneMapped: false }), []);
  const halo = useMemo(() => glowTexture(), []);
  const haloRef = useRef<THREE.Sprite>(null!);
  const spot = useRef<THREE.SpotLight>(null!);
  const point = useRef<THREE.PointLight>(null!);
  const target = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const dayT = useLibrary.getState().night ? 0 : 1;
    const dim = 1 - dayT * 0.75;
    if (spot.current) spot.current.intensity = 120 * dim;
    if (point.current) point.current.intensity = 6 * dim;
    if (haloRef.current) (haloRef.current.material as THREE.SpriteMaterial).opacity = 0.22 * dim;
  });

  return (
    <group>
      {/* Cable */}
      <mesh position={[0, 7.4, 1.2]}>
        <cylinderGeometry args={[0.012, 0.012, 4.2, 6]} />
        <meshStandardMaterial color="#120d0a" />
      </mesh>
      {/* Shade: wide at the bottom, narrow at the top */}
      <group position={[0, 5.2, 1.2]}>
        <mesh material={shadeMat} castShadow>
          <cylinderGeometry args={[0.26, 0.74, 0.62, 64, 1, true]} />
        </mesh>
        <mesh material={innerMat} position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.24, 0.72, 0.6, 64, 1, true]} />
        </mesh>
        <mesh position={[0, 0.31, 0]} material={shadeMat}>
          <cylinderGeometry args={[0.27, 0.27, 0.02, 32]} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
          <sphereGeometry args={[0.08, 24, 18]} />
          <meshBasicMaterial color="#fff1cf" toneMapped={false} />
        </mesh>
        <sprite ref={haloRef} scale={[2.4, 2.4, 1]} position={[0, -0.2, 0]}>
          <spriteMaterial map={halo} color="#ffb866" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <pointLight ref={point} position={[0, -0.25, 0]} color="#ffbe72" intensity={6} distance={9} decay={2} />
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
