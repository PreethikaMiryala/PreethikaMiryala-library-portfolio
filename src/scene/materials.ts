import { useMemo } from 'react';
import * as THREE from 'three';
import { walnutTexture } from '../textures';
import { pbrMaps } from './fx/pbr';

/** Varnished walnut: colour, normal and roughness maps from one procedural texture, plus a clearcoat. */
export function useWood(rx: number, ry: number, color = '#ffffff') {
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
