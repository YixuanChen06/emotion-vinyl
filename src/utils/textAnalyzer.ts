import { clamp, type VinylFingerprint } from "../types/vinyl";
const pos =
  "好 爱 喜欢 开心 快乐 温暖 希望 光 幸福 美好 平静 自由 勇敢 安静 明亮 欢喜 成功 love happy joy warm hope light good great free beautiful quiet wonderful glad peace".split(
    " ",
  );
const neg =
  "坏 恨 悲伤 难过 孤独 痛苦 害怕 失望 黑暗 迷路 绝望 伤心 寂寞 哭 恐惧 糟糕 hate sad lonely alone fear afraid pain dark bad terrible lost angry grief".split(
    " ",
  );
const hot =
  "激动 激情 热烈 狂 奔跑 燃烧 出发 怒 震撼 wild fire run fight furious excited".split(
    " ",
  );
const words = new RegExp(
  [...pos, ...neg, ...hot]
    .map((w) => (/^[a-z]/.test(w) ? "\\b" + w + "\\b" : w))
    .join("|"),
  "g",
);
const seg = new Intl.Segmenter("zh", { granularity: "word" });
export function analyzeText(text: string): VinylFingerprint {
  const sentences =
    text
      .match(/[^。.!?！？;；\n]+[。.!?！？;；]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [];
  let total = 0,
    sent = 0;
  const vocab = new Set<string>();
  const data = sentences.map((label) => {
    const s = label.toLowerCase();
    let length = 0,
      score = 0,
      tension = (s.match(/[!?！？—]|--|但是|可是|然而|\bbut\b/g) || []).length;
    for (const v of seg.segment(s))
      if (v.isWordLike) {
        vocab.add(v.segment);
        length++;
      }
    for (const m of s.matchAll(words)) {
      const word = m[0];
      if (hot.includes(word)) {
        tension++;
        continue;
      }
      const reverse =
        /(不|没|无|非)(再|是|很|有)?$|\b(not|never|no|don't|isn't) (very |longer )?$/.test(
          s.slice(Math.max(0, m.index! - 16), m.index),
        );
      score += (reverse ? -1 : 1) * (pos.includes(word) ? 1 : -1);
    }
    const valence = Math.tanh(score * 0.8),
      spike = clamp(tension * 0.45);
    total += length;
    sent += valence;
    return { label, valence, spike, length };
  });
  const count = data.length,
    avg = total / (count || 1);
  const rings = Array.from({ length: 220 }, (_, index) => {
    const p = count > 220 ? (index * (count - 1)) / 219 : (index * count) / 220,
      i = Math.floor(p);
    const a = data[i] || {
        label: "等待输入文字",
        length: 0,
        valence: 0,
        spike: 0,
      },
      b = data[i + 1] || a;
    const mix = (x: number, y: number) => x + (y - x) * (p - i) ** 3;
    return {
      index,
      label: a.label,
      valence: a.valence,
      energy: clamp(
        (0.56 * mix(a.length, b.length)) / (avg || 1) + a.spike * 0.27,
      ),
      spike: a.spike,
    };
  });
  return {
    mode: "text",
    title: "海风来信",
    subtitle: "文字独白",
    catalogNo: "DATA-002",
    rings,
    stats: [
      { label: "总句数", value: String(count) },
      { label: "平均句长", value: avg.toFixed(1) + " 词" },
      { label: "情绪均值", value: (sent / (count || 1)).toFixed(2) },
      {
        label: "词汇密度",
        value: ((100 * vocab.size) / (total || 1)).toFixed(1) + "%",
      },
    ],
  };
}
