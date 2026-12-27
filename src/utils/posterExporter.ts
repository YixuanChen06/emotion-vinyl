import { themes } from "../data/themes";
import type { VinylFingerprint, Options } from "../types/vinyl";
import { finish, grooves, pigment } from "./vinylRenderer";
export async function download(
  f: VinylFingerprint,
  o: Options,
  square: boolean,
) {
  const canvas = document.createElement("canvas"),
    h = square ? 2400 : 3000;
  canvas.width = 2400;
  canvas.height = h;
  const c = canvas.getContext("2d")!,
    t = themes[o.theme];
  c.fillStyle = t.bg;
  c.fillRect(0, 0, 2400, h);
  c.fillStyle = t.ink;
  c.font = "bold 96px " + t.font;
  c.fillText(f.title, 140, 148, 1520);
  c.font = "44px " + t.font;
  c.fillText(f.subtitle, 144, 222, 1700);
  c.textAlign = "right";
  c.fillText(f.catalogNo, 2260, 148, 550);
  c.save();
  c.translate(1200, h / 2);
  const scale = square ? 1.96 : 2.28;
  c.scale(scale, scale);
  grooves(c, f, o);
  finish(c, f, o);
  c.restore();
  c.textAlign = "left";
  f.stats.forEach(({ label, value }, i) => {
    c.font = "36px sans-serif";
    c.fillText(label, 144 + i * 550, h - 165);
    c.font = "bold 58px monospace";
    c.fillText(value, 144 + i * 550, h - 90, 450);
  });
  f.rings.forEach(({ valence, energy }, i) => {
    c.fillStyle = pigment(valence, o.theme);
    c.globalAlpha = 0.4 + 0.6 * energy;
    c.fillRect(144 + i * 9.6, h - 50, 10, 13);
  });
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res));
  if (!blob) throw Error();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (f.title || "情绪黑胶") + "-" + canvas.width + "x" + h + ".png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
