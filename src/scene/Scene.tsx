import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { Room, Shelf, Desk, Lamp, Dust } from './Library';
import { buildLayout, featurePositions } from './layout';
import { useLibrary } from '../store';

const PLACED_POS = featurePositions(buildLayout());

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

  // React to the open/close state with cinematic tweens.
  useEffect(() => {
    let prev = useLibrary.getState().active;
    return useLibrary.subscribe((state) => {
      if (state.active === prev) return;
      prev = state.active;
      const dur = reduced ? 0.01 : 1.5;
      if (state.active) {
        const [bx, by, bz] = PLACED_POS[state.active] ?? [0, 2.5, 0];
        gsap.to(cur.current.pos, { x: bx + 0.1, y: by + 0.2, z: bz + 2.5, duration: dur, ease: 'power3.inOut' });
        gsap.to(cur.current.look, { x: bx, y: by + 0.05, z: bz, duration: dur, ease: 'power3.inOut' });
      } else {
        const aspect = size.width / size.height;
        const hx = aspect > 1.3 ? 0.6 : 0.2;
        gsap.to(cur.current.pos, { x: hx, y: 2.4, z: homeZ.current, duration: dur, ease: 'power3.inOut' });
        gsap.to(cur.current.look, { x: aspect > 1.3 ? 0.4 : 0, y: 2.3, z: 0, duration: dur, ease: 'power3.inOut' });
      }
    });
    // size is read at call time; it is stable for the life of the rig
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useFrame(() => {
    const st = useLibrary.getState();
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
