import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, GodRays, ToneMapping, Noise } from '@react-three/postprocessing';
import { BlendFunction, KernelSize, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { Room, Shelf, Desk, Lamp, Dust } from './Library';
import { useLibrary } from '../store';
import { MotionBlurEffect, ColorGradeEffect } from './fx/effects';
import { roomEnvironment } from './fx/pbr';
import { installScroll, stepScroll } from './fx/scroll';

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
  const lookAt = useMemo(() => new THREE.Vector3(), []);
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
      // While a notebook is open the camera rests on the shelf view behind the desk.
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
      if (state.active !== prev.active || state.focus !== prev.focus) apply(state);
    });
    // size is read at call time; it is stable for the life of the rig
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Scroll animation: the wheel glides the camera from the whole shelf to a close, low view toward the desk.
  useEffect(() => installScroll(), []);
  const scrollW = useRef(1);

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    const d = Math.min(dt, 1 / 20);
    const sp = stepScroll(d, reduced);
    // The clock close-up and an open notebook take the camera; scrolling resumes afterwards.
    scrollW.current += ((st.focus === null ? 1 : 0) - scrollW.current) * (1 - Math.exp(-6 * d));
    const k = sp * scrollW.current;
    const aspect = size.width / size.height;
    // A dolly-and-truck along the room: in toward the shelf, across to the desk,
    // with the aim trailing behind so the shelf turns slightly to camera.
    const ox = (aspect > 1.3 ? 2.6 : 1.2) * k;
    const oy = -0.45 * k;
    const oz = -(homeZ.current - 6.4) * k;
    const px = reduced || st.mode !== 'library' ? 0 : pointer.x;
    const py = reduced || st.mode !== 'library' ? 0 : pointer.y;
    camera.position.set(cur.current.pos.x + ox + px * 0.25, cur.current.pos.y + oy + py * 0.12, cur.current.pos.z + oz);
    lookAt.set(cur.current.look.x + ox * 0.55, cur.current.look.y + oy * 0.8, cur.current.look.z);
    camera.lookAt(lookAt);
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

/* ───────────────────────── Dev handle ───────────────────────── */

/** In development only: expose the scene and composer for automated checks. */
function devComposer(c: unknown) {
  if (import.meta.env.DEV) (window as unknown as { __fx?: unknown }).__fx = c;
}

function DevHandle() {
  const { scene, gl, camera } = useThree();
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const w = window as unknown as { __three?: unknown };
    w.__three = { scene, gl, camera };
    return () => void delete w.__three;
  }, [scene, gl, camera]);
  return null;
}

/* ───────────────────────── Image-based lighting ───────────────────────── */

/** A dim procedural room environment, so PBR metals, varnish and glaze have reflections. */
function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    let tex: THREE.Texture | null = null;
    let live = true;
    roomEnvironment(gl).then((t) => {
      if (!live) return t.dispose();
      tex = t;
      const st = useLibrary.getState();
      scene.environmentIntensity = (st.night ? 0.035 : 0.14) * (st.lampOn ? 1 : 0.7);
      scene.environment = t;
    });
    return () => {
      live = false;
      scene.environment = null;
      tex?.dispose();
    };
  }, [gl, scene]);
  useFrame(() => {
    const st = useLibrary.getState();
    const target = (st.night ? 0.035 : 0.14) * (st.lampOn ? 1 : 0.7);
    scene.environmentIntensity += (target - scene.environmentIntensity) * 0.06;
  });
  return null;
}

/* ───────────────────────── Post-processing ───────────────────────── */

/**
 * HDR pipeline, in a half-float buffer:
 *   motion blur → god rays (volumetric window light) → HDR bloom (only values above 1.0)
 *   → ACES tone mapping → colour grade (lift/gamma/gain, split tone) → vignette → film grain
 */
function PostFX() {
  const { camera } = useThree();
  const reduced = useLibrary((s) => s.reducedMotion);
  const motion = useMemo(() => new MotionBlurEffect(camera, { samples: 10, shutter: 0.55 }), [camera]);
  const grade = useMemo(() => new ColorGradeEffect(), []);
  const sun = useRef<THREE.Mesh>(null!);
  const sunMat = useRef<THREE.MeshBasicMaterial>(null!);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    motion.shutter = reduced ? 0 : 0.55;
  }, [motion, reduced]);
  useEffect(() => () => {
    motion.dispose();
    grade.dispose();
  }, [motion, grade]);
  useFrame(() => {
    const st = useLibrary.getState();
    // Cool moonlight at night, warm daylight by day.
    if (sunMat.current) sunMat.current.color.lerp(st.night ? MOON_SHAFT : SUN_SHAFT, 0.05);
  });

  return (
    <>
      {/* Light source for the god rays: the window pane, just in front of the glass */}
      <mesh ref={sun} position={[-4.6, 2.7, -1.13]}>
        <planeGeometry args={[1.5, 2.15]} />
        <meshBasicMaterial ref={sunMat} color={MOON_SHAFT} transparent opacity={0.16} depthWrite={false} toneMapped={false} />
      </mesh>
      {ready && (
        <EffectComposer ref={devComposer} multisampling={0} enableNormalPass={false} autoClear={false}>
          <primitive object={motion} />
          <GodRays sun={sun} samples={48} density={0.94} decay={0.93} weight={0.3} exposure={0.3} clampMax={1} blur kernelSize={KernelSize.SMALL} />
          <Bloom intensity={0.9} luminanceThreshold={1.0} luminanceSmoothing={0.15} mipmapBlur radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <primitive object={grade} />
          <Vignette eskil={false} offset={0.3} darkness={0.5} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.22} />
        </EffectComposer>
      )}
    </>
  );
}

const MOON_SHAFT = new THREE.Color('#9fb6ff');
const SUN_SHAFT = new THREE.Color('#ffd9a0');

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
      <Environment />
      <DevHandle />
      {!lite && <PostFX />}
    </Canvas>
  );
}
