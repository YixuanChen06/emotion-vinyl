export type InputMode = "audio" | "text";
export type GrooveStyle = "rings" | "spiral" | "radial_wave";
export interface VinylRing {
  index: number;
  energy: number;
  valence: number;
  spike: number;
  label: string;
}
export interface VinylFingerprint {
  mode: InputMode;
  title: string;
  subtitle: string;
  catalogNo: string;
  rings: VinylRing[];
  stats: { label: string; value: string }[];
  durationSec?: number;
}
export interface Options {
  theme: number;
  style: GrooveStyle;
  density: number;
  amp: number;
}
export type Label = Pick<VinylFingerprint, "title" | "subtitle" | "catalogNo">;
export const clamp = (n: number) => Math.max(0, Math.min(n, 1));
export const time = (s: number) =>
  [Math.floor(s / 60), Math.floor(s % 60)]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
