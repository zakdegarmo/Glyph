
import type * as THREE from 'three';

export type GenerationTechnique = 'Lathe' | 'Extrude';

export interface GeneratedData {
  geometry: THREE.BufferGeometry | THREE.BufferGeometry[];
  technique: GenerationTechnique;
}
