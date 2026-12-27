import type { VinylFingerprint, Options } from "../types/vinyl";
import { themes } from "../data/themes";
type C = CanvasRenderingContext2D;
const tau = Math.PI * 2,
  { cos, sin } = Math;
function circle(c: C, r: number, fill?: string) {
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  } else c.stroke();
}
function random() {
  let seed = 347;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
export function pigment(v: number, t: number) {
  const [a, b, d] = themes[t].colors;
  return v > 0.28 ? a : v < -0.22 ? b : d;
}
export function radius(i: number) {
  return 147 + (310 * i) / 220;
}
export function grooves(c: C, f: VinylFingerprint, o: Options) {
  const rand = random(),
    colors = themes[o.theme].colors;
  c.save();
  c.strokeStyle = "#64636a";
  c.lineWidth = 1.4;
  circle(c, 478, "#070809");
  circle(c, 478);
  for (let r = 477; r > 134; r -= 1.2) {
    c.strokeStyle = "rgba(194,201,220," + (0.025 + rand() * 0.19) + ")";
    c.lineWidth = 0.56;
    circle(c, r);
  }
  for (let i = 0; i < 32000; i++) {
    const a = rand() * tau,
      r = 140 + rand() * 332;
    c.fillStyle = "rgba(255,255,255," + rand() * 0.22 + ")";
    c.fillRect(cos(a) * r, sin(a) * r, 0.9, 0.9);
  }
  const n = Math.round(90 + o.density * 2);
  for (let k = 0; k < n; k++) {
    const j = (k * 220) / n,
      r = radius(j),
      { energy: e, valence: v, spike: s } = f.rings[Math.floor(j)];
    const col = o.theme === 1 && v > 0.28 ? "#efdab4" : pigment(v, o.theme);
    const strength = 0.5 + 0.5 * cos(j * 0.25 + sin(j * 0.08) * 3);
    c.strokeStyle = col;
    c.globalAlpha =
      (0.2 + 0.8 * rand()) * (0.27 + 0.73 * e) * (0.34 + 0.66 * strength);
    c.lineWidth = ((0.5 + 1.45 * e) * 220) / n;
    if (o.style === "rings") {
      circle(c, r);
      c.globalAlpha *= 0.67;
      c.lineWidth = 0.65;
      const start = rand() * tau;
      c.beginPath();
      c.arc(0, 0, r + 0.77, start, start + rand() * 5);
      c.stroke();
    } else {
      c.beginPath();
      for (let h = 0; h <= 1440; h++) {
        const a = (h * tau) / 1440;
        const spiral = o.style === "spiral";
        const offset = spiral
          ? (310 * h) / (n * 1440) +
            0.016 * o.amp * sin(97 * a) * sin(15 * a) * e
          : o.amp *
            (0.16 * sin(7 * a + j * 0.026) +
              0.095 * cos(13 * a - j * 0.04) +
              0.065 * e * sin(71 * a) +
              0.08 * sin(3 * a + j * 0.1));
        const rr = r + offset;
        c.lineTo(rr * cos(a), rr * sin(a));
      }
      c.stroke();
    }
    if (o.style === "rings" && (s > 0.56 || k % 19 === 0)) {
      const phase = rand() * tau;
      c.lineWidth = 0.75;
      c.beginPath();
      for (let m = 0; m < 1150; m++) {
        const a = (m * tau) / 1150;
        const len =
          (0.11 + s) *
          o.amp *
          0.36 *
          (0.09 + sin(5 * a + phase) ** 4) *
          rand() ** 2;
        const end = Math.min(466, r + len);
        c.moveTo(r * cos(a), r * sin(a));
        c.lineTo(end * cos(a), end * sin(a));
      }
      c.globalAlpha = 0.38 + 0.46 * s;
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 720; i++) {
    const a = (i * tau) / 720,
      r = 462 + (i % 15 ? 2 : 7);
    c.strokeStyle = i % 15 ? "#ffffff48" : colors[0];
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(461 * cos(a), 461 * sin(a));
    c.lineTo(r * cos(a), r * sin(a));
    c.stroke();
  }
  c.restore();
}
export function finish(
  c: C,
  f: VinylFingerprint,
  o: Options,
  angle = 0,
  active = -1,
) {
  const t = themes[o.theme];
  c.save();
  const shine = c.createConicGradient(-0.62 + sin(angle) * 0.22, 0, 0);
  for (let i = 0; i < 2; i++)
    for (const [p, v] of [
      [0, 0],
      [0.048, 0.045],
      [0.081, 0.32],
      [0.1, 0.09],
      [0.12, 0.14],
      [0.18, 0],
      [0.27, 0],
      [0.315, 0.17],
      [0.36, 0],
      [0.49, 0],
    ])
      shine.addColorStop(i * 0.5 + p, "rgba(233,241,255," + v + ")");
  c.fillStyle = shine;
  c.beginPath();
  c.arc(0, 0, 477, 0, tau);
  c.fill();
  if (active >= 0) {
    c.strokeStyle = "#fff6cf";
    c.shadowColor = t.accent;
    c.shadowBlur = 8;
    c.lineWidth = 2;
    circle(c, radius(active));
    c.shadowBlur = 0;
  }
  circle(c, 141, "#060606");
  circle(c, 134, t.paper);
  c.strokeStyle = "#221a1888";
  c.lineWidth = 1;
  circle(c, 128);
  circle(c, 124);
  const ink = "#241c19";
  function line(s: string, y: number, size: number, w = 190, bold = 500) {
    c.font = bold + " " + size + "px " + t.font;
    c.textAlign = "center";
    c.fillStyle = ink;
    c.fillText(s, 0, y, w);
  }
  line(
    f.mode === "audio" ? "声 音  ·  A 面" : "文 字  ·  B 面",
    -94,
    11,
    135,
    700,
  );
  line(f.title, -52, 34, 204, 800);
  line(f.subtitle, -28, 13, 210);
  c.save();
  c.beginPath();
  c.arc(0, 57, 37, 0, tau);
  c.clip();
  c.fillStyle = o.theme === 0 ? "#eb5426" : t.colors[2];
  c.fillRect(-40, 18, 80, 45);
  c.restore();
  for (let i = 0; i < 10; i++) {
    const w = 97 - i * 5;
    c.fillStyle = ink;
    c.fillRect(-w, 56 + i * 3.4, w * 2, 1.8);
  }
  line(f.catalogNo, 105, 13, 120, 700);
  circle(c, 16, ink);
  circle(c, 13, t.paper);
  circle(c, 8, "#070809");
  c.restore();
}
