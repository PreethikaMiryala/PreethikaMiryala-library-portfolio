import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ToneMapping, Noise } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { Room, Shelf, Desk, Lamp, Dust } from './Library';
import { useLibrary } from '../store';
import { MotionBlurEffect, ColorGradeEffect } from './fx/effects';
import { roomEnvironment } from './fx/pbr';
import { installScroll, stepScroll } from './fx/scroll';

/** Camera view of the clock face, which sits on the cabinet at (1.7, 4.83, -0.1). */
/** Home view height and aim: high enough to show the beamed ceiling and the whole pendant. */
const HOME_Y = 2.68;
const LOOK_Y = 2.66;

/** How far up and back the camera starts behind the intro: [dy, dz]. */
const INTRO_PULLBACK = [0.35, 1.8] as const;

const CLOCK_POS: [number, number, number] = [1.55, 2.71, 0.92];
const CLOCK_LOOK: [number, number, number] = [1.55, 2.71, 0.04];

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
    () => ({ pos: new THREE.Vector3(0.6, HOME_Y, 9), look: new THREE.Vector3(0.4, LOOK_Y, 0) }),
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
      cur.current.pos.set(aspect > 1.3 ? 0.6 : 0.2, HOME_Y, homeZ.current);
      cur.current.look.set(aspect > 1.3 ? 0.4 : 0, LOOK_Y, 0);
      // Behind the intro the camera waits a step back; it glides in as the room is revealed.
      if (!useLibrary.getState().introDone && !reduced) {
        cur.current.pos.z += INTRO_PULLBACK[1];
        cur.current.pos.y += INTRO_PULLBACK[0];
      }
    }
  }, [size.width, size.height, camera]);

  /**
   * How much of the scroll offset (and pointer parallax) applies: 1 on the shelf view, 0 in the
   * clock close-up. It is tweened together with the camera, with the same duration and easing,
   * so the camera travels in a straight line between the scrolled view and the close-up. (Easing
   * it separately let the camera pass through the bookcase, which showed as black frames.)
   */
  const blend = useRef({ w: 1 });

  // Move the camera for the current state: the reading pose while a book is open,
  // the clock close-up when the clock is hovered, otherwise the shelf view.
  useEffect(() => {
    const aim = (pos: number[], look: number[], dur: number, w: number) => {
      const ease = 'power3.inOut';
      gsap.to(cur.current.pos, { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease, overwrite: true });
      gsap.to(cur.current.look, { x: look[0], y: look[1], z: look[2], duration: dur, ease, overwrite: true });
      gsap.to(blend.current, { w, duration: dur, ease, overwrite: true });
    };
    const apply = (st: ReturnType<typeof useLibrary.getState>, prev?: ReturnType<typeof useLibrary.getState>) => {
      const dur = reduced ? 0.01 : 1.4;
      // While a notebook is open the camera rests on the shelf view behind the desk.
      if (st.focus === 'clock') {
        aim(CLOCK_POS, CLOCK_LOOK, reduced ? 0.01 : 0.8, 0);
      } else {
        const aspect = size.width / size.height;
        aim(
          [aspect > 1.3 ? 0.6 : 0.2, HOME_Y, homeZ.current],
          [aspect > 1.3 ? 0.4 : 0, LOOK_Y, 0],
          // Back from the close-up: as quick as going in, so the two feel like a pair.
          prev?.focus === 'clock' ? (reduced ? 0.01 : 0.8) : dur,
          1,
        );
      }
    };
    return useLibrary.subscribe((state, prev) => {
      if (state.active !== prev.active || state.focus !== prev.focus) apply(state, prev);
    });
    // size is read at call time; it is stable for the life of the rig
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Page load: when the intro lifts, ease from the pulled-back pose to the shelf view.
  useEffect(
    () =>
      useLibrary.subscribe((s, p) => {
        if (!s.introDone || p.introDone || s.active !== null) return;
        gsap.to(cur.current.pos, { y: HOME_Y, z: homeZ.current, duration: reduced ? 0.01 : 2.8, ease: 'power3.out', overwrite: true });
      }),
    [reduced],
  );

  // Scroll animation: the wheel glides the camera from the whole shelf to a close, low view toward the desk.
  useEffect(() => installScroll(), []);

  useFrame((_, dt) => {
    const st = useLibrary.getState();
    const d = Math.min(dt, 1 / 20);
    const sp = stepScroll(d, reduced);
    // The clock close-up takes the camera; scrolling resumes afterwards.
    const w = blend.current.w;
    const k = sp * w;
    const aspect = size.width / size.height;
    // A dolly-and-truck along the room: in toward the shelf, across to the desk,
    // with the aim trailing behind so the shelf turns slightly to camera.
    const ox = (aspect > 1.3 ? 2.6 : 1.2) * k;
    const oy = -0.45 * k;
    const oz = -(homeZ.current - 6.4) * k;
    // Pointer parallax only on the shelf view: in the close-up it would slide the clock
    // out from under the pointer.
    const px = reduced || st.mode !== 'library' ? 0 : pointer.x * w;
    const py = reduced || st.mode !== 'library' ? 0 : pointer.y * w;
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
  const fill = useRef<THREE.PointLight>(null!);
  const dayT = useRef(0);
  const winTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-4.6, 2.2, 1);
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
    // Warm bounce light in the room, so the panelled walls and beamed ceiling read as in the reference.
    if (fill.current) fill.current.intensity = THREE.MathUtils.lerp(2.6, 3.6, t) * (0.55 + 0.45 * litT.current);
    if (win.current) {
      win.current.intensity = THREE.MathUtils.lerp(0.18, 0.42, t);
      win.current.color.lerpColors(NIGHT_MOON, DAY_SUN, t);
    }
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.42} color={NIGHT_AMBIENT} />
      {/* Light entering through the window, from behind the back wall */}
      <directionalLight ref={win} position={[-4.6, 3.2, -7]} target={winTarget} intensity={0.18} color={NIGHT_MOON} />
      <primitive object={winTarget} />
      <pointLight ref={fill} position={[-1.2, 3.9, 3.6]} color="#ffb47a" intensity={2.6} distance={16} decay={1.3} />
    </>
  );
}

/* ───────────────────────── Dev handle ───────────────────────── */

/** In development only: expose the scene and composer for automated checks. */
function devComposer(c: unknown) {
  if (import.meta.env.DEV) (window as unknown as { __fx?: unknown }).__fx = c;
}

/**
 * Gets the room ready behind the intro without freezing the page.
 *
 * The canvas does not draw (frameloop "never") until this finishes:
 *   1. wait for the image-based lighting, because adding it later changes every material's shader;
 *   2. compile all shaders with compileAsync, for the target the frames are really drawn into
 *      (the half-float effect buffer when post-processing is on), so the GPU driver compiles
 *      them in parallel (KHR_parallel_shader_compile) while the main thread stays free;
 *   3. upload the textures, start drawing, and report ready after a few frames.
 */
function ReadySignal({ lite, onCompiled }: { lite: boolean; onCompiled: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    let raf = 0;
    let poll = 0;
    const t0 = performance.now();

    const start = () => {
      if (!alive) return;
      onCompiled();
      let n = 0;
      const frame = () => {
        if (!alive) return;
        if (++n < 4) raf = requestAnimationFrame(frame);
        else useLibrary.getState().setSceneReady();
      };
      raf = requestAnimationFrame(frame);
    };

    const compile = () => {
      if (!alive) return;
      const target = lite ? null : new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
      const prev = gl.getRenderTarget();
      let pending: Promise<unknown> = Promise.resolve();
      try {
        gl.setRenderTarget(target);
        pending = gl.compileAsync(scene, camera);
      } catch {
        /* fall through: the first frames compile what is left */
      } finally {
        gl.setRenderTarget(prev);
      }
      // Upload textures while the driver compiles.
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (!m) return;
        for (const mat of Array.isArray(m) ? m : [m]) {
          for (const v of Object.values(mat)) if ((v as THREE.Texture)?.isTexture) gl.initTexture(v as THREE.Texture);
        }
      });
      const cap = new Promise((r) => setTimeout(r, 6000)); // never hold the room back for long
      Promise.race([pending, cap])
        .catch(() => undefined)
        .finally(() => {
          target?.dispose();
          start();
        });
    };

    const waitForEnvironment = () => {
      if (!alive) return;
      if (scene.environment || performance.now() - t0 > 3000) compile();
      else poll = window.setTimeout(waitForEnvironment, 30);
    };
    waitForEnvironment();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(poll);
    };
  }, [gl, scene, camera, lite, onCompiled]);
  return null;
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
 *   motion blur → HDR bloom (only values above 1.0)
 *   → ACES tone mapping → colour grade (lift/gamma/gain, split tone) → vignette → film grain
 */
function PostFX() {
  const { camera } = useThree();
  const reduced = useLibrary((s) => s.reducedMotion);
  const motion = useMemo(() => new MotionBlurEffect(camera, { samples: 10, shutter: 0.55 }), [camera]);
  const grade = useMemo(() => new ColorGradeEffect(), []);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    motion.shutter = reduced ? 0 : 0.55;
  }, [motion, reduced]);
  useEffect(() => () => {
    motion.dispose();
    grade.dispose();
  }, [motion, grade]);

  return (
    <>
      {ready && (
        <EffectComposer ref={devComposer} multisampling={0} enableNormalPass={false}>
          <primitive object={motion} />
          <Bloom intensity={0.9} luminanceThreshold={1.0} luminanceSmoothing={0.15} mipmapBlur radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <primitive object={grade} />
          <Vignette eskil={false} offset={0.32} darkness={0.38} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.22} />
        </EffectComposer>
      )}
    </>
  );
}


/* ───────────────────────── Scene ───────────────────────── */

export default function LibraryScene({ lite }: { lite: boolean }) {
  const reduced = useLibrary((s) => s.reducedMotion);
  // Nothing is drawn until the shaders are compiled (see ReadySignal).
  const [drawing, setDrawing] = useState(false);
  const startDrawing = useCallback(() => setDrawing(true), []);

  return (
    <Canvas
      frameloop={drawing ? 'always' : 'never'}
      shadows
      dpr={lite ? [1, 1] : [1, 2]}
      camera={{ fov: 40, position: [0.6, HOME_Y, 9], near: 0.1, far: 60 }}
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
      <ReadySignal lite={lite} onCompiled={startDrawing} />
      {!lite && <PostFX />}
    </Canvas>
  );
}
