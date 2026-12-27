import { clamp, time, type VinylFingerprint } from "../types/vinyl";
export async function decode(ctx: AudioContext, file: File) {
  return ctx.decodeAudioData(await file.arrayBuffer());
}
export function analyzeAudio(b: AudioBuffer): VinylFingerprint {
  const x = b.getChannelData(0),
    y = b.getChannelData(b.numberOfChannels - 1),
    env: number[] = [];
  const hop = Math.round(b.sampleRate / 100);
  let peak = 0;
  const raw = Array.from({ length: 220 }, (_, index) => {
    const start = Math.floor((index * b.length) / 220),
      end = Math.floor(((index + 1) * b.length) / 220);
    let sum = 0,
      d = 0,
      max = 0;
    for (let i = start; i < end; i++) {
      const v = (x[i] ** 2 + y[i] ** 2) / 2;
      sum += v;
      max = Math.max(max, v);
      peak = Math.max(peak, v);
      if (i) d += ((x[i] - x[i - 1]) ** 2 + (y[i] - y[i - 1]) ** 2) / 2;
      const j = Math.floor(i / hop);
      env[j] = (env[j] || 0) + v;
    }
    return {
      index,
      label: time(start / b.sampleRate),
      rms: Math.sqrt(sum / Math.max(1, end - start)),
      valence: sum
        ? 1 - 2 * clamp((Math.sqrt(d / sum) * b.sampleRate) / 4230)
        : 0,
      max: Math.sqrt(max),
    };
  });
  const top = Math.max(...raw.map((r) => r.rms), 1e-8);
  const rings = raw.map(({ index, label, rms, valence, max }, i) => ({
    index,
    label,
    valence,
    energy: rms / top,
    spike: clamp(((rms - (raw[i - 1]?.rms || 0)) * 1.6) / top + 0.3 * max),
  }));
  const onset = env.map((v, i) =>
    Math.max(0, Math.sqrt(v) - Math.sqrt(env[i - 1] ?? v)),
  );
  let best = 0,
    bpm = 0;
  for (let lag = 33; lag <= 100; lag++) {
    let score = 0;
    for (let i = lag; i < onset.length; i++) score += onset[i] * onset[i - lag];
    if (score > best) {
      best = score;
      bpm = Math.round(6000 / lag);
    }
  }
  return {
    mode: "audio",
    title: "暮色潮汐",
    subtitle: "氛围电子 · 合成音轨",
    catalogNo: "DATA-001",
    durationSec: b.duration,
    rings,
    stats: [
      { label: "音频时长", value: time(b.duration) },
      { label: "估算节拍", value: bpm ? bpm + " BPM" : "—" },
      { label: "能量峰值", value: Math.round(100 * Math.sqrt(peak)) + "%" },
      { label: "刻纹圈数", value: String(rings.length) },
    ],
  };
}
