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
  plasterTexture,
  ribbedGlassTexture,
} from '../textures';
import { pbrMaps } from './fx/pbr';
import { useWood } from './materials';
import { domeGeometry, leafGeometry, leafTextures, phyllotaxis } from './fx/geometry';
import { ArchWindow, BookStack, Ceiling, CEILING_Y, FeatureNeighbours, Globe, Painting, Pothos, ShelfLights, Wainscot } from './Interior';
import { VolumetricCone } from './fx/VolumetricCone';

const PLACED = buildLayout();

/** Emissive colours above 1.0: in the half-float buffer these feed the HDR bloom. */
const FLAME_HDR = new THREE.Color('#ffc46e');


/* Shared palette and materials ─────────────────────────────────────── */

/* ─────────────────────────────── Room ─────────────────────────────── */

export function Room() {
  const floorTex = useMemo(() => {
    const t = floorTexture().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.needsUpdate = true;
    return t;
  }, []);
  const floorPbr = useMemo(() => pbrMaps('floor', floorTex, 1.1, [0.86, 0.12]), [floorTex]);
  const plaster = useMemo(() => plasterTexture(), []);
  const plasterPbr = useMemo(() => pbrMaps('plaster', plaster, 1.6, [0.92, 0.05]), [plaster]);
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
          // Matte boards: the window light comes from behind the shelf toward the
          // camera, so a glossy floor mirrors it back as a bright spot.
          specularIntensity={0.25}
        />
      </mesh>

      {/* Back wall: plaster above, panelled wainscot below */}
      <mesh position={[0, 5, -1.2]} receiveShadow>
        <planeGeometry args={[30, 10]} />
        <meshStandardMaterial ref={wallMat} map={plaster} normalMap={plasterPbr.normalMap} normalScale={[0.6, 0.6]} color="#c49a74" roughness={0.95} />
      </mesh>
      <Wainscot />
      <Ceiling />
      <ArchWindow />
      <PhotoFrame position={[4.6, 3.1, -1.16]} />
    </group>
  );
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
  const wood = useWood(2, 3, '#d49a6a');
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

      <ShelfLights />
      {PLACED.map((b) => (
        <Book key={b.key} data={b} />
      ))}
      <Objects />
    </group>
  );
}

/** Non-book objects on the shelves, arranged after the reference shelf. */
function Objects() {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a25e', metalness: 1, roughness: 0.32 }), []);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.9 }), []);
  const terracotta = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b5653d', roughness: 0.85 }), []);
  // Leaf cards: colour + cut-out alpha + vein normals. alphaTest also cuts the shadow to the leaf shape.
  const leaf = useMemo(() => {
    const { map, alphaMap, normalMap } = leafTextures();
    return new THREE.MeshStandardMaterial({ map, alphaMap, normalMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, color: '#b8d39a' });
  }, []);
  const leafGeo = useMemo(() => leafGeometry(0.2, 0.09, 0.2, 0.5), []);
  const leaves = useMemo(() => phyllotaxis(22), []);

  const baseL0 = LEVEL_BASE[0];
  const baseL1 = LEVEL_BASE[1];

  return (
    <group>
      {/* Top row, left bay: pothos, bookends, the feature books and their neighbours */}
      <Pothos position={[-2.62, baseL1, 0.02]} />
      <FeatureNeighbours />

      {/* Top row, right bay: clock on a stack of books, a painting, a succulent */}
      <BookStack
        x={1.55}
        y={baseL1}
        books={[
          ['#5a3a24', 0.09, 0.5],
          ['#2e4a35', 0.08, 0.46],
          ['#7a2a22', 0.07, 0.42],
        ]}
      />
      <Clock position={CLOCK_AT} scale={0.5} brass={brass} cream={cream} />
      <Painting position={[2.28, baseL1 + 0.33, -0.18]} />
      <group position={[2.86, baseL1, 0]}>
        <mesh position={[0, 0.12, 0]} material={terracotta} castShadow receiveShadow>
          <cylinderGeometry args={[0.13, 0.1, 0.24, 24]} />
        </mesh>
        <mesh position={[0, 0.245, 0]} material={terracotta}>
          <cylinderGeometry args={[0.145, 0.14, 0.03, 24]} />
        </mesh>
        {/* Procedural succulent: upright leaf cards set out by the golden angle */}
        {leaves.map((l, i) => (
          <group key={`leaf${i}`} position={[0, 0.22, 0]} rotation={[0, l.yaw, 0]}>
            <mesh geometry={leafGeo} material={leaf} rotation={[l.pitch * 0.55, 0, 0]} scale={l.scale * 1.1} castShadow receiveShadow />
          </group>
        ))}
      </group>

      {/* Bottom row, right end: a globe on a stack of books */}
      <BookStack
        x={2.72}
        y={baseL0}
        books={[
          ['#6e4a2a', 0.13, 0.66],
          ['#7a2a22', 0.11, 0.6],
        ]}
      />
      <Globe position={[2.72, baseL0 + 0.24, 0.02]} scale={1.15} />
    </group>
  );
}

/** Where the clock stands: on the book stack in the right bay of the top row. */
const CLOCK_AT: [number, number, number] = [1.55, LEVEL_BASE[1] + 0.24 + 0.205, 0.02];

function Clock({ position, scale = 1, brass, cream }: { position: [number, number, number]; scale?: number; brass: THREE.Material; cream: THREE.Material }) {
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
    <group position={position} scale={scale}>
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

const LAMP_INNER = new THREE.Color('#ffc477');
const LAMP_BULB = new THREE.Color('#fff1cf');

/** Height of the dome's centre. The stem runs from its brass fitter up to the ceiling. */
const LAMP_Y = 5.02;

export function Lamp() {
  // Ribbed glass dome, lit from inside: emissive flutes (HDR at full brightness), see-through-ish inside.
  const ribs = useMemo(() => ribbedGlassTexture(), []);
  const ribNormal = useMemo(() => pbrMaps('ribs', ribs, 2.2, [0.25, 0.1]).normalMap, [ribs]);
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        // Darker albedo: the bulb sits a hand's width from the glass, so a pale surface would clip to white.
        color: '#7a6446',
        map: ribs,
        normalMap: ribNormal,
        emissive: LAMP_INNER,
        emissiveMap: ribs,
        emissiveIntensity: 1.4,
        roughness: 0.55,
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
        side: THREE.DoubleSide,
      }),
    [ribs, ribNormal],
  );
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b8893f', metalness: 1, roughness: 0.3 }), []);
  const bulbMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#000000', emissive: LAMP_BULB, emissiveIntensity: 9, roughness: 1 }), []);
  const domeGeo = useMemo(() => domeGeometry(), []);
  const cordMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8dfcc', roughness: 0.8 }), []);
  const tassel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 0.9 }), []);
  const halo = useMemo(() => glowTexture(), []);
  const haloRef = useRef<THREE.Sprite>(null!);
  const spot = useRef<THREE.SpotLight>(null!);
  const point = useRef<THREE.PointLight>(null!);
  const cord = useRef<THREE.Group>(null!);
  const target = useMemo(() => new THREE.Object3D(), []);
  const lit = useRef(1);
  const stemTop = CEILING_Y - 0.02;
  const stemBottom = LAMP_Y + 0.32;

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    const dayT = st.night ? 0 : 1;
    const dim = 1 - dayT * 0.75;
    lit.current += ((st.lampOn ? 1 : 0) - lit.current) * (1 - Math.exp(-14 * Math.min(dt, 0.05)));
    const L = lit.current * dim;
    // Softer than before: a reading-room glow rather than a bright pool.
    if (spot.current) spot.current.intensity = 75 * L;
    if (point.current) point.current.intensity = 2.2 * L;
    if (haloRef.current) (haloRef.current.material as THREE.SpriteMaterial).opacity = 0.1 * L;
    glassMat.emissiveIntensity = 0.05 + 0.72 * lit.current;
    bulbMat.emissiveIntensity = 0.3 + 3.4 * lit.current;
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
      {/* Ceiling canopy and brass stem */}
      <mesh position={[0, CEILING_Y - 0.03, 1.2]} material={brass}>
        <cylinderGeometry args={[0.1, 0.12, 0.05, 32]} />
      </mesh>
      <mesh position={[0, (stemTop + stemBottom) / 2, 1.2]} material={brass}>
        <cylinderGeometry args={[0.011, 0.011, stemTop - stemBottom, 10]} />
      </mesh>
      <group position={[0, LAMP_Y, 1.2]}>
        {/* The whole lamp is a switch: click the glass (inside or out), the bulb or the fitter. */}
        <group
          onPointerDown={pull}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
        {/* Brass fitter: a stepped cap over the neck of the glass */}
        <mesh position={[0, 0.3, 0]} material={brass} castShadow>
          <cylinderGeometry args={[0.035, 0.05, 0.06, 24]} />
        </mesh>
        <mesh position={[0, 0.255, 0]} material={brass} castShadow>
          <cylinderGeometry args={[0.07, 0.085, 0.04, 32]} />
        </mesh>
        {/* Lathed ribbed-glass dome with a brass rim band */}
        <mesh geometry={domeGeo} material={glassMat} />
        <mesh position={[0, -0.158, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
          <torusGeometry args={[0.443, 0.012, 8, 96]} />
        </mesh>
        <mesh position={[0, -0.02, 0]} material={bulbMat}>
          <sphereGeometry args={[0.07, 24, 18]} />
        </mesh>
        </group>
        <sprite ref={haloRef} scale={[2.2, 2.2, 1]} position={[0, -0.05, 0]}>
          <spriteMaterial map={halo} color="#ffb866" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <pointLight ref={point} position={[0, -0.05, 0]} color="#ffbe72" intensity={6} distance={9} decay={2} />
        {/* Volumetric shaft of light under the dome */}
        <group position={[0, 0.12, 0]}>
          <VolumetricCone lit={() => lit.current * (useLibrary.getState().night ? 1 : 0.35)} />
        </group>

        {/* Pull-cord and tassel, hanging straight down from the centre, under the bulb. Click the tassel to switch the lamp. */}
        <group ref={cord} position={[0, -0.09, 0]}>
          <mesh position={[0, -0.16, 0]} material={cordMat}>
            <cylinderGeometry args={[0.004, 0.004, 0.32, 6]} />
          </mesh>
          <group
            position={[0, -0.34, 0]}
            onPointerDown={pull}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <mesh material={tassel} castShadow>
              <sphereGeometry args={[0.022, 16, 12]} />
            </mesh>
            <mesh position={[0, -0.045, 0]} material={tassel}>
              <cylinderGeometry args={[0.016, 0.01, 0.06, 12]} />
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
        position={[0, LAMP_Y - 0.06, 1.2]}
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
