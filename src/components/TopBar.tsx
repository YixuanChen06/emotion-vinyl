import {
  AudioLines,
  Type,
  Download,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import type { InputMode } from "../types/vinyl";
export function TopBar({
  mode,
  switchTo,
  save,
}: {
  mode: InputMode;
  switchTo: (m: InputMode) => void;
  save: (square: boolean) => Promise<void>;
}) {
  const [open, set] = useState(false),
    [busy, wait] = useState(false);
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <i className="logo" />
        <h1>情绪黑胶</h1>
        <small className="badge">
          <ShieldCheck size={14} />
          本地运行 · 零上传
        </small>
      </div>
      <nav className="flex">
        {(["audio", "text"] as const).map((m, i) => (
          <button key={m} aria-pressed={mode === m} onClick={() => switchTo(m)}>
            {i ? <Type /> : <AudioLines />}
            {i ? "文本" : "音频"}刻录
          </button>
        ))}
      </nav>
      <div
        className="relative"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) set(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        <button
          className="primary"
          disabled={busy}
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          <Download />
          {busy ? "正在生成…" : "导出海报 PNG"}
          <ChevronDown size={14} />
        </button>
        {open && (
          <div className="menu">
            {["海报 4:5　2400×3000", "封面 1:1　2400×2400"].map((v, i) => (
              <button
                key={v}
                onClick={async () => {
                  set(false);
                  wait(true);
                  try {
                    await save(!!i);
                  } catch {
                    alert("导出失败，请稍后重试");
                  } finally {
                    wait(false);
                  }
                }}
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
