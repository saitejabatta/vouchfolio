import type { Point } from "./types";

export type Projection = { points: Point[]; project: (v: number[]) => Point };

const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};
const unit = (v: number[]) => {
  const n = Math.sqrt(dot(v, v)) || 1;
  return v.map((x) => x / n);
};

/**
 * Exact 2-component PCA of the real embeddings (power iteration, deterministic).
 * A new vector, such as the visitor's question, lands in the same space.
 */
export function pca2(vectors: number[][]): Projection | null {
  if (vectors.length < 3) return null;
  const dims = vectors[0].length;
  const mean = new Array<number>(dims).fill(0);
  for (const v of vectors) for (let i = 0; i < dims; i++) mean[i] += v[i] / vectors.length;
  const centered = vectors.map((v) => v.map((x, i) => x - mean[i]));

  const axes: number[][] = [];
  for (let c = 0; c < 2; c++) {
    let axis = unit(Array.from({ length: dims }, (_, i) => Math.sin((i + 1) * (c + 1.7))));
    for (let step = 0; step < 80; step++) {
      const next = new Array<number>(dims).fill(0);
      for (const row of centered) {
        const w = dot(row, axis);
        for (let i = 0; i < dims; i++) next[i] += row[i] * w;
      }
      for (const prev of axes) {
        const w = dot(next, prev);
        for (let i = 0; i < dims; i++) next[i] -= prev[i] * w;
      }
      axis = unit(next);
    }
    axes.push(axis);
  }

  const raw = centered.map((v) => axes.map((a) => dot(v, a)));
  const range = [0, 1].map((k) => ({ min: Math.min(...raw.map((r) => r[k])), max: Math.max(...raw.map((r) => r[k])) }));
  const scale = (value: number, k: number) => Math.min(1.04, Math.max(-0.04, (value - range[k].min) / (range[k].max - range[k].min || 1)));
  return {
    points: raw.map((r) => ({ x: scale(r[0], 0), y: scale(r[1], 1) })),
    project: (v) => {
      const c = v.map((x, i) => x - mean[i]);
      return { x: scale(dot(c, axes[0]), 0), y: scale(dot(c, axes[1]), 1) };
    },
  };
}
