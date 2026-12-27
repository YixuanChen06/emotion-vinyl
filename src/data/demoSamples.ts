export const samples = [
  "潮水退去，码头只剩下风。\n我曾害怕夜晚的寂静，也曾在雨里迷路。可是，远处亮起一盏灯！\n那是你吗？我忽然不再孤独。海面上，微小的光连成温暖的河流。\n我喜欢这样安静的时刻。明天，带着希望再次出发吧！",
  "I left the station before sunrise. Was I afraid? Yes, terribly afraid! But the light on the river was warm. I was no longer alone. How strange to feel joy again! I love this quiet city. Tomorrow I will run, free and wild.",
];
export function synth(seed = 0) {
  const rate = 24000,
    b = new AudioBuffer({
      length: rate * 24,
      sampleRate: rate,
      numberOfChannels: 1,
    }),
    out = b.getChannelData(0);
  const tau = 2 * Math.PI,
    s = Math.sin;
  let noise = 1;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      beat = t % 0.6,
      bar = t % 2.4,
      n = Math.floor(t / 2.4);
    const f = 110 * 2 ** (([0, -5, 3, -2, 5, 0, -4, 3, -5, 0][n] + seed) / 12);
    const a = tau * f * t;
    noise = (noise * 16807) % 2147483647;
    const pad =
      (s(a) +
        0.55 * s(2.003 * a) +
        0.48 * s(2.997 * a) +
        0.5 * s((n % 3 ? 2.378 : 2.52) * a)) *
      0.13 *
      s((Math.PI * bar) / 2.4) ** 0.65;
    const bell =
      0.13 *
      s(a * [4, 6, 9, 4, 8][Math.floor(t / 1.2) % 5]) *
      Math.exp(-3 * (t % 1.2)) *
      Math.min(1, (t % 1.2) * 100);
    const kick =
      0.45 *
      s(tau * (49 * beat + 3 * (1 - Math.exp(-32 * beat)))) *
      Math.exp(-15 * beat);
    const hat =
      (noise / 1073741824 - 1) *
      (0.012 + 0.12 * s(n * 1.35) ** 2) *
      Math.exp(-43 * ((t + 0.15) % 0.3));
    out[i] = (pad + bell + kick + hat) * Math.min(1, t * 6, (24 - t) * 2);
  }
  return b;
}
