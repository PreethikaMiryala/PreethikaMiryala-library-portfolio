import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { Room, Shelf, Desk, Lamp, Dust } from './Library';
import { PhysicalBook } from './PhysicalBook';
import { readingDistance, BOOK } from './bookPose';
import { bookRig } from './bookRig';
import { useLibrary } from '../store';

/** Camera view of the clock face, which sits on the cabinet at (1.7, 4.83, -0.1). */
const CLOCK_POS: [number, number, number] = [1.7, 4.83, 1.25];
const CLOCK_LOOK: [number, number, number] = [1.7, 4.83, -0.1];

const NIGHT_AMBIENT = new THREE.Color('#3a2a20');
const DAY_AMBIENT = new THREE.Color('#e9dcc2');
const NIGHT_MOON = new THREE.Color('#9fb4ff');
const MOON_FILL = new THREE.Color('#7d8fb0');
const DAY_SUN = new THREE.Color('#fff1d6');

/* ───────────────────────── Camera ───────────────────────── */

/**
 * Home and focus camera positions. GSAP tweens the target vectors for
 * cinematic moves; the rig eases the actual camera toward them each frame.
 */
function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, pointer, size } = useThree();
  const home = useMemo(
    () => ({ pos: new THREE.Vector3(0.6, 2.4, 9), look: new THREE.Vector3(0.4, 2.3, 0) }),
    [],
  );
  const cur = useRef({ pos: home.pos.clone(), look: home.look.clone() });
  const homeZ = useRef(9);

  // Keep the whole shelf and desk in view on narrow and wide screens.
  useEffect(() => {
    const aspect = size.width / size.height;
    const fov = (camera as THREE.PerspectiveCamera).fov;
    const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const halfW = aspect > 1.3 ? 5.2 : 3.3;
    homeZ.current = Math.min(24, Math.max(9, halfW / (tanV * aspect)));
    if (useLibrary.getState().active === null) {
      cur.current.pos.set(aspect > 1.3 ? 0.6 : 0.2, 2.4, homeZ.current);
      cur.current.look.set(aspect > 1.3 ? 0.4 : 0, 2.3, 0);
    }
  }, [size.width, size.height, camera]);

  // Move the camera for the current state: the reading pose while a book is open,
  // the clock close-up when the clock is hovered, otherwise the shelf view.
  useEffect(() => {
    const aim = (pos: number[], look: number[], dur: number) => {
      gsap.to(cur.current.pos, { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease: 'power3.inOut', overwrite: true });
      gsap.to(cur.current.look, { x: look[0], y: look[1], z: look[2], duration: dur, ease: 'power3.inOut', overwrite: true });
    };
    const apply = (st: ReturnType<typeof useLibrary.getState>) => {
      const dur = reduced ? 0.01 : 1.4;
      // While a book is out, the camera follows bookRig.p in the frame loop (see below).
      if (st.active !== null) return;
      if (st.focus === 'clock') {
        aim(CLOCK_POS, CLOCK_LOOK, reduced ? 0.01 : 0.7);
      } else {
        const aspect = size.width / size.height;
        aim(
          [aspect > 1.3 ? 0.6 : 0.2, 2.4, homeZ.current],
          [aspect > 1.3 ? 0.4 : 0, 2.3, 0],
          dur,
        );
      }
    };
    return useLibrary.subscribe((state, prev) => {
      if (state.active !== prev.active || state.focus !== prev.focus || state.bookPhase !== prev.bookPhase) apply(state);
    });
    // size is read at call time; it is stable for the life of the rig
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useFrame(() => {
    const st = useLibrary.getState();
    if (st.active !== null) {
      // Lockstep with the book: the camera moves from the shelf view to the reading view
      // using the same progress value as the book's own pull, so they never drift apart.
      const aspect = size.width / size.height;
      const t = bookRig.p;
      const D = readingDistance(aspect);
      const [cx, cy, cz] = BOOK.CENTER;
      const hx = aspect > 1.3 ? 0.6 : 0.2;
      const hlx = aspect > 1.3 ? 0.4 : 0;
      cur.current.pos.set(hx + (cx - hx) * t, 2.4 + (cy - 2.4) * t, homeZ.current + (cz + D - homeZ.current) * t);
      cur.current.look.set(hlx + (cx - hlx) * t, 2.3 + (cy - 2.3) * t, 0 + (cz - 0) * t);
    }
    const px = reduced || st.mode !== 'library' ? 0 : pointer.x;
    const py = reduced || st.mode !== 'library' ? 0 : pointer.y;
    camera.position.set(cur.current.pos.x + px * 0.25, cur.current.pos.y + py * 0.12, cur.current.pos.z);
    camera.lookAt(cur.current.look);
  });

  return null;
}

/* ───────────────────────── Lights ───────────────────────── */

/** Ambient, window light and lamp; eased between night and day. */
function Lights() {
  const amb = useRef<THREE.AmbientLight>(null!);
  const win = useRef<THREE.DirectionalLight>(null!);
  const dayT = useRef(0);
  const winTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-1.5, 2.2, 1);
    return o;
  }, []);

  const litT = useRef(1);

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    const k = 1 - Math.exp(-2.2 * Math.min(dt, 0.05));
    dayT.current += ((st.night ? 0 : 1) - dayT.current) * k;
    litT.current += ((st.lampOn ? 1 : 0) - litT.current) * k;
    const t = dayT.current;
    if (amb.current) {
      // With the lamp off, the room is lit by a soft moonlight fill instead.
      const off = 1 - litT.current;
      amb.current.intensity = THREE.MathUtils.lerp(0.42, 0.6, t) + off * 0.6;
      amb.current.color.lerpColors(NIGHT_AMBIENT, DAY_AMBIENT, t).lerp(MOON_FILL, off * 0.85 * (1 - t));
    }
    if (win.current) {
      win.current.intensity = THREE.MathUtils.lerp(0.18, 0.6, t);
      win.current.color.lerpColors(NIGHT_MOON, DAY_SUN, t);
    }
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.42} color={NIGHT_AMBIENT} />
      {/* Light entering through the window, from behind the back wall */}
      <directionalLight ref={win} position={[-4.6, 3.2, -7]} target={winTarget} intensity={0.18} color={NIGHT_MOON} />
      <primitive object={winTarget} />
    </>
  );
}

/* ───────────────────────── Scene ───────────────────────── */

export default function LibraryScene({ lite }: { lite: boolean }) {
  const reduced = useLibrary((s) => s.reducedMotion);

  return (
    <Canvas
      shadows
      dpr={lite ? [1, 1] : [1, 2]}
      camera={{ fov: 40, position: [0.6, 2.4, 9], near: 0.1, far: 60 }}
      gl={{ antialias: !lite, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      style={{ position: 'fixed', inset: 0 }}
    >
      <color attach="background" args={['#120d0a']} />
      <fog attach="fog" args={['#120d0a', 12, 26]} />
      <Lights />
      <Room />
      <Shelf />
      <Desk />
      <Lamp />
      <PhysicalBook />
      <Dust count={lite ? 60 : 180} />
      <CameraRig reduced={reduced} />
      {!lite && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom intensity={0.2} luminanceThreshold={0.85} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette eskil={false} offset={0.3} darkness={0.45} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
