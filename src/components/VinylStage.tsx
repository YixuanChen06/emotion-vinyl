import { useEffect, useRef, useState } from "react";
import { Play, Pause, Shuffle, MousePointer2, AudioLines } from "lucide-react";
import {
  clamp,
  time,
  type Options,
  type VinylFingerprint,
} from "../types/vinyl";
import { finish, grooves, radius } from "../utils/vinylRenderer";
interface Props {
  f: VinylFingerprint;
  o: Options;
  playing: boolean;
  toggle: () => void;
  random: () => void;
  progress: () => number;
  seek: (p: number) => void;
  idle: boolean;
}
export function VinylStage({
  f,
  o,
  playing,
  toggle,
  random,
  progress,
  seek,
  idle,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    angle = useRef(0);
  const [arm, show] = useState(false),
    [p, set] = useState(0);
  const [tip, hover] = useState<{ i: number; x: number; y: number }>();
  const live = useRef({ f, tip, progress, arm, playing, idle });
  live.current = { f, tip, progress, arm, playing, idle };
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!,
      base = document.createElement("canvas");
    function resize() {
      const w = el.clientWidth;
      if (!w) return;
      const size = Math.round(w * window.devicePixelRatio);
      el.width = el.height = size;
      base.width = base.height = Math.max(size, 1600);
      const c = base.getContext("2d")!,
        s = base.width / 1000;
      c.setTransform(s, 0, 0, s, s * 500, s * 500);
      grooves(c, live.current.f, o);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    let id = 0,
      last = performance.now(),
      lastSet = 0;
    function frame(now: number) {
      id = requestAnimationFrame(frame);
      const { f, tip, progress, playing, arm, idle } = live.current;
      const pos = progress();
      if (now - lastSet > 60) {
        set(pos);
        lastSet = now;
      }
      if (playing || idle)
        angle.current +=
          Math.min(now - last, 80) * (playing ? 0.00052 : 0.000105);
      last = now;
      const scale = el.width / 1000;
      ctx.setTransform(scale, 0, 0, scale, el.width / 2, el.height / 2);
      ctx.clearRect(-500, -500, 1000, 1000);
      ctx.save();
      ctx.rotate(angle.current);
      ctx.drawImage(base, -500, -500, 1000, 1000);
      ctx.restore();
      const i = Math.min(219, Math.floor(pos * 220));
      finish(ctx, f, o, angle.current, tip?.i ?? (playing ? i : -1));
      if (arm) {
        ctx.save();
        const r = playing || pos ? radius(i) : 471;
        const end = [r * 0.95, -r * 0.312];
        ctx.shadowColor = "#000";
        ctx.shadowBlur = 10;
        for (const [color, width] of [
          ["#161619", 19],
          ["#999ba2", 12],
          ["#efefed", 4],
        ] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(451, -356);
          ctx.lineTo(440, -250);
          ctx.lineTo(end[0], end[1]);
          ctx.stroke();
        }
        ctx.fillStyle = "#a9a9ad";
        ctx.beginPath();
        ctx.arc(451, -356, 33, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#28282e";
        ctx.beginPath();
        ctx.arc(451, -356, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(end[0], end[1]);
        ctx.rotate(0.57);
        ctx.fillRect(-15, -41, 30, 50);
        ctx.fillStyle = "#ffae4c";
        ctx.fillRect(-15, -4, 30, 10);
        ctx.restore();
      }
    }
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
    };
  }, [o, f.rings]);
  const ring = tip && f.rings[tip.i],
    audio = f.mode === "audio";
  return (
    <main>
      <div className="meta flex justify-between">
        <span className="flex items-center gap-2">
          <AudioLines size={16} />
          {audio ? "音频" : "文本"}刻录
        </span>
        <span>{f.catalogNo}</span>
      </div>
      <div className="space">
        <canvas
          ref={canvas}
          aria-label="黑胶唱片预览"
          onPointerLeave={() => hover(undefined)}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect(),
              x = e.clientX - rect.left,
              y = e.clientY - rect.top;
            const r =
              (Math.hypot(x - rect.width / 2, y - rect.height / 2) * 1000) /
              rect.width;
            hover(
              r >= 142 && r <= 466
                ? {
                    i: Math.round(clamp((r - 147) / 310) * 219),
                    x: e.clientX,
                    y: e.clientY,
                  }
                : undefined,
            );
          }}
        />
      </div>
      {tip && ring && (
        <div
          className="tip"
          style={{
            left: Math.max(6, Math.min(tip.x + 16, innerWidth - 254)),
            top: Math.max(6, Math.min(tip.y + 12, innerHeight - 145)),
          }}
        >
          <div className="line-clamp-3">{ring.label}</div>
          <small>
            {audio
              ? "能量 " +
                Math.round(ring.energy * 100) +
                "%　明亮度 " +
                Math.round((1 - ring.valence) * 50) +
                "%"
              : "情绪极性 " + ring.valence.toFixed(2)}
          </small>
        </div>
      )}
      <div className="transport flex items-center">
        <button
          className="play"
          aria-label={playing ? "暂停" : "播放"}
          title="播放 / 暂停（空格）"
          onClick={toggle}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <span>
          {audio ? time(p * f.durationSec!) : Math.round(p * 100) + "%"}
        </span>
        <div className="wave">
          {f.rings
            .filter((_, i) => i % 3 === 0)
            .map((v, i) => (
              <i
                key={i}
                style={{
                  height: 10 + 85 * v.energy + "%",
                  background: i / 74 <= p ? "var(--accent)" : "",
                }}
              />
            ))}
          <input
            aria-label="刻录进度"
            type="range"
            min={0}
            max={1000}
            value={Math.round(1000 * p)}
            onChange={(e) => seek(+e.target.value / 1000)}
          />
        </div>
        <span>{audio ? time(f.durationSec!) : "100%"}</span>
        <button
          className="shuffle"
          title="随机演示"
          aria-label="随机演示"
          onClick={random}
        >
          <Shuffle />
        </button>
        <button aria-pressed={arm} onClick={() => show(!arm)}>
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="17" cy="5" r="3" />
            <path d="M17 8v5l-8 6m-5-1 3 4 4-3-3-4z" />
          </svg>
          唱针
        </button>
      </div>
      <small className="hint flex items-center gap-2">
        <MousePointer2 size={13} />
        悬停刻纹查看{audio ? "时间与能量" : "原文与情绪"}　·　空格键播放或暂停
      </small>
    </main>
  );
}
