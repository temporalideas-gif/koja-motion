// Proposed timeline from STORYBOARD.md (960 frames @ 30 fps). Frame ranges are inclusive.
export type MethodId = 'A' | 'B';

export interface Scene {
  id: string;
  method: MethodId;
  from: number;
  to: number;
  caption: string;
  /** True when the source topology could not be fully verified (see VERIFICATION.md). */
  review: boolean;
}

export const SCENES: Scene[] = [
  {id: 'A01', method: 'A', from: 0, to: 89, caption: 'Masukkan senar', review: false},
  {id: 'A02', method: 'A', from: 90, to: 149, caption: 'Bentuk loop', review: false},
  {id: 'A03', method: 'A', from: 150, to: 269, caption: 'Mulai lilitan', review: true},
  {id: 'A04', method: 'A', from: 270, to: 329, caption: 'Lanjutkan lilitan', review: true},
  {id: 'A05', method: 'A', from: 330, to: 419, caption: 'Masukkan ujung', review: true},
  {id: 'A06', method: 'A', from: 420, to: 479, caption: 'Tarik dan rapikan', review: false},
  {id: 'B01', method: 'B', from: 480, to: 539, caption: 'Masukkan senar', review: false},
  {id: 'B02', method: 'B', from: 540, to: 629, caption: 'Bentuk loop ganda', review: true},
  {id: 'B03', method: 'B', from: 630, to: 749, caption: 'Buat lilitan', review: true},
  {id: 'B04', method: 'B', from: 750, to: 809, caption: 'Masukkan ujung', review: true},
  {id: 'B05', method: 'B', from: 810, to: 899, caption: 'Kencangkan simpul', review: false},
  {id: 'B06', method: 'B', from: 900, to: 959, caption: 'Hasil akhir', review: false},
];

export const METHOD_TITLE: Record<MethodId, string> = {
  A: 'Cara 1 · Simpul pada batang kail',
  B: 'Cara 2 · Simpul pada senar ganda',
};

export const sceneAt = (frame: number): Scene =>
  SCENES.find((s) => frame >= s.from && frame <= s.to) ?? SCENES[SCENES.length - 1];

export const stepIndex = (scene: Scene): {index: number; total: number} => {
  const list = SCENES.filter((s) => s.method === scene.method);
  return {index: list.indexOf(scene) + 1, total: list.length};
};
