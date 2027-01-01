import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { books } from '../content';
import { coverTexture, spineTexture } from '../textures';
import { playThud, playTick } from '../sound';
import { useLibrary } from '../store';
import type { PlacedBook } from './layout';

const PX_PER_M = 640;

/**
 * A single book. Feature books are interactive; decorative books are scenery.
 * Motion is driven by a damped spring: hover pulls the book forward, dragging
 * moves it with momentum, and release snaps it back to the shelf.
 */
export function Book({ data }: { data: PlacedBook }) {
  const group = useRef<THREE.Group>(null!);
  const { camera, gl, raycaster } = useThree();
  const meta = data.id ? books.find((b) => b.id === data.id) : undefined;

  const isActive = useLibrary((s) => !!data.id && s.activeKey === data.key);
  const isHovered = useLibrary((s) => !!data.id && s.hovered === data.key);
  const mode = useLibrary((s) => s.mode);

  const s = useRef({
    pos: new THREE.Vector3(data.x, data.y, data.z),
    vel: new THREE.Vector3(),
    hoverT: 0,
    pick: 0,
    dragX: 0,
    dragY: 0,
    dragZ: 0,
  });

  // Textures are cached by key in textures.ts, so re-renders reuse them.
  const materials = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: data.color, roughness: 0.7, metalness: 0.02 });
    const page = new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.9 });
    const spineTex = spineTexture(
      data.key,
      data.color,
      data.accent,
      data.title,
      Math.max(48, Math.round(data.t * PX_PER_M)),
      Math.max(256, Math.round(data.h * PX_PER_M)),
      data.num ?? '',
      data.sub ?? '',
    );
    // A slight self-light keeps the spines as bright as the reference shelf.
    const spine = new THREE.MeshStandardMaterial({
      map: spineTex,
      emissiveMap: spineTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.22,
      roughness: 0.5,
      metalness: 0.02,
    });
    const coverTex = coverTexture(
      data.key,
      data.color,
      data.accent,
      data.title,
      data.id ? data.blurb ?? meta?.blurb.split(' ').slice(0, 3).join(' ') ?? '' : '',
    );
    const cover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.5, metalness: 0.05 });
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z
    return [cover, side, side, side, spine, page];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.key]);

  const geometry = useMemo(() => new THREE.BoxGeometry(data.t, data.h, data.d), [data.t, data.h, data.d]);

  // Pick animation: lifts the book forward and turns its cover to the viewer.
  useEffect(() => {
    if (!data.id) return;
    const reduced = useLibrary.getState().reducedMotion;
    const tween = gsap.to(s.current, {
      pick: isActive ? 1 : 0,
      duration: reduced ? 0 : isActive ? 0.9 : 0.7,
      ease: isActive ? 'back.out(1.25)' : 'power2.inOut',
    });
    if (isActive) playThud();
    return () => {
      tween.kill();
    };
  }, [isActive, data.id]);

  // Spring physics for hover, pick, drag and snap-back.
  useFrame((_, dt) => {
    const st = s.current;
    const d = Math.min(dt, 1 / 30);
    const { reducedMotion, hovered: h, mode: m, dragging } = useLibrary.getState();
    const hovering = !!data.id && h === data.key && m === 'library' && dragging === null;

    st.hoverT += ((hovering ? 1 : 0) - st.hoverT) * (1 - Math.exp(-10 * d));

    const tx = data.x + st.dragX;
    const ty = data.y + st.pick * 0.32 + st.hoverT * 0.03 + st.dragY;
    const tz = data.z + st.hoverT * 0.42 + st.pick * 1.15 + st.dragZ;

    if (reducedMotion) {
      st.pos.set(tx, ty, tz);
      st.vel.set(0, 0, 0);
    } else {
      const k = 150;
      const c = 2 * Math.sqrt(k) * 0.55;
      const ax = (tx - st.pos.x) * k - st.vel.x * c;
      const ay = (ty - st.pos.y) * k - st.vel.y * c;
      const az = (tz - st.pos.z) * k - st.vel.z * c;
      st.vel.x += ax * d;
      st.vel.y += ay * d;
      st.vel.z += az * d;
      st.pos.x += st.vel.x * d;
      st.pos.y += st.vel.y * d;
      st.pos.z += st.vel.z * d;
    }

    const g = group.current;
    if (!g) return;
    g.position.copy(st.pos);
    const ease = 1 - Math.exp(-12 * d);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, st.hoverT * 0.04, ease);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -st.pick * (Math.PI / 2) * 0.92, ease);
    // Lean into horizontal drag, like a book being nudged along a shelf.
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -st.dragX * 0.05, ease);
  });

  if (!meta || !data.id) {
    return (
      <mesh position={[data.x, data.y, data.z]} geometry={geometry} material={materials} castShadow receiveShadow />
    );
  }

  const bookId = data.id;

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const st = useLibrary.getState();
    if (st.mode !== 'library' || st.dragging) return;
    if (st.hovered !== data.key) {
      st.setHovered(data.key);
      playTick();
    }
  };

  const onPointerOut = () => {
    const st = useLibrary.getState();
    if (st.hovered === data.key) st.setHovered(null);
  };

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const st = useLibrary.getState();
    if (st.mode !== 'library') return;

    const startX = e.nativeEvent.clientX;
    const startY = e.nativeEvent.clientY;
    let dragging = false;
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -(data.z + 0.3));
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    const move = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!dragging && dist < 6) return;
      if (!dragging) {
        dragging = true;
        useLibrary.getState().setDragging(bookId);
        useLibrary.getState().setHovered(null);
      }
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        const sx = THREE.MathUtils.clamp(hit.x - data.x, -2.6, 2.6);
        const sy = THREE.MathUtils.clamp(hit.y - data.y, -1.1, 1.1);
        s.current.dragX = sx;
        s.current.dragY = sy;
        s.current.dragZ = Math.min(0.5, Math.hypot(sx, sy) * 0.35);
      }
    };

    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const cur = useLibrary.getState();
      if (dragging) {
        // Let go: the spring returns the book to its place on the shelf.
        cur.setDragging(null);
        s.current.dragX = 0;
        s.current.dragY = 0;
        s.current.dragZ = 0;
        playTick();
      } else {
        cur.open(bookId, data.key);
      }
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const showTip = isHovered && mode === 'library';

  return (
    <group ref={group} position={[data.x, data.y, data.z]} visible={!isActive}>
      <mesh
        geometry={geometry}
        material={materials}
        castShadow
        receiveShadow
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        onPointerDown={onPointerDown}
      />
      {showTip && (
        // A dark plaque floats above the pulled-out book, like a label above the shelf.
        <Html position={[0, data.h / 2 + 0.32, data.d / 2]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="book-tip">
            {data.num && <span className="book-tip__eyebrow">{data.num}</span>}
            <span className="book-tip__title">{data.title}</span>
            <span className="book-tip__blurb">{data.blurb ?? meta.blurb}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
