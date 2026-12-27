import {
  CloudUpload,
  AudioLines,
  Palette,
  Disc3,
  SlidersHorizontal,
  Fingerprint,
  CircleDot,
  Orbit,
  Activity,
  Check,
} from "lucide-react";
import type { Options, VinylFingerprint, Label } from "../types/vinyl";
import { themes } from "../data/themes";
import { samples } from "../data/demoSamples";
import { useState } from "react";
interface Props {
  f: VinylFingerprint;
  o: Options;
  edit: (v: Partial<Options>) => void;
  label: (v: Partial<Label>) => void;
  upload: (f?: File) => void;
  demo: () => void;
  draft: string;
  type: (v: string) => void;
  status: string;
}
export function ControlSidebar({
  f,
  o,
  edit,
  label,
  upload,
  demo,
  draft,
  type,
  status,
}: Props) {
  const [drag, set] = useState(false);
  return (
    <aside>
      <section>
        {f.mode === "audio" ? (
          <>
            <h2>
              <AudioLines />
              音频来源
              <button className="link ml-auto" onClick={demo}>
                试试内置演示音轨
              </button>
            </h2>
            <label
              className={"drop " + (drag ? "over" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                set(true);
              }}
              onDragLeave={() => set(false)}
              onDrop={(e) => {
                e.preventDefault();
                set(false);
                upload(e.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                className="sr-only"
                accept=".mp3,.wav,.m4a,.ogg"
                onChange={(e) => {
                  upload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <CloudUpload size={27} />
              <div>
                拖放音频文件或<b> 点击上传</b>
                <small className="block mt-1">支持 MP3、WAV、M4A、OGG</small>
              </div>
            </label>
            {status && <p role="status">{status}</p>}
          </>
        ) : (
          <>
            <h2>
              <AudioLines />
              输入文本
              {samples.map((v, i) => (
                <button
                  key={i}
                  className={"link " + (!i ? "ml-auto" : "")}
                  onClick={() => type(v)}
                >
                  {i ? "英文" : "中文"}示例
                </button>
              ))}
            </h2>
            <textarea
              value={draft}
              placeholder="在这里粘贴中文或英文…"
              onChange={(e) => type(e.target.value)}
            />
          </>
        )}
      </section>
      <section>
        <h2>
          <Palette />
          主题配色
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {themes.map((t, i) => (
            <button
              className="theme"
              aria-pressed={i === o.theme}
              key={i}
              onClick={() => edit({ theme: i })}
            >
              <i
                style={{
                  background:
                    "linear-gradient(118deg," +
                    t.colors[0] +
                    " 38%," +
                    t.colors[1] +
                    " 39% 66%," +
                    t.colors[2] +
                    " 67%)",
                }}
              >
                {i === o.theme && <Check size={16} strokeWidth={3} />}
              </i>
              {t.name}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>
          <SlidersHorizontal />
          刻纹形态
        </h2>
        <div className="grid grid-cols-3 gap-2 styles">
          {(["rings", "spiral", "radial_wave"] as const).map((v, i) => {
            const Icon = [CircleDot, Orbit, Activity][i];
            return (
              <button
                key={i}
                aria-pressed={o.style === v}
                onClick={() => edit({ style: v })}
              >
                <Icon />
                {["同心年轮", "连续螺旋", "声波绽放"][i]}
              </button>
            );
          })}
        </div>
        {(["density", "amp"] as const).map((k, i) => (
          <label className="slider" key={k}>
            {i ? "波形振幅" : "刻纹密度"}
            <input
              type="range"
              min={0}
              max={100}
              value={o[k]}
              style={{
                background:
                  "linear-gradient(to right,var(--accent) " +
                  o[k] +
                  "%,var(--line) 0)",
              }}
              onChange={(e) => edit({ [k]: +e.target.value })}
            />
            <output>{o[k]}%</output>
          </label>
        ))}
      </section>
      <section>
        <h2>
          <Disc3 />
          唱片标签
        </h2>
        {(["title", "subtitle", "catalogNo"] as const).map((k, i) => (
          <label className="field" key={k}>
            {["唱片标题", "副标题 / 作者", "唱片编号"][i]}
            <input
              maxLength={i === 1 ? 38 : 20}
              value={f[k]}
              onChange={(e) => label({ [k]: e.target.value })}
            />
          </label>
        ))}
      </section>
      <section>
        <h2>
          <Fingerprint />
          数据指纹
        </h2>
        <div className="grid grid-cols-4 gap-1.5">
          {f.stats.map((d) => (
            <div className="stat" key={d.label}>
              <small>{d.label}</small>
              <strong>{d.value}</strong>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
