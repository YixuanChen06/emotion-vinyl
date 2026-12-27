import { createRoot } from "react-dom/client";
import { useEffect, useState, useRef, useMemo } from "react";
import { TopBar } from "./components/TopBar";
import { ControlSidebar } from "./components/ControlSidebar";
import { VinylStage } from "./components/VinylStage";
import { themes } from "./data/themes";
import { samples, synth } from "./data/demoSamples";
import { analyzeAudio, decode } from "./utils/audioAnalyzer";
import { analyzeText } from "./utils/textAnalyzer";
import { download } from "./utils/posterExporter";
import type { Options, Label, InputMode } from "./types/vinyl";
import "./style.css";
const initial = synth();
function App() {
  const [mode, switchMode] = useState<InputMode>("audio"),
    [o, options] = useState<Options>({
      theme: 0,
      style: "rings",
      density: 65,
      amp: 52,
    });
  const [draft, type] = useState(samples[0]),
    [text, update] = useState(draft),
    [buffer, load] = useState(initial),
    [status, notify] = useState("");
  const [labels, write] = useState<Record<InputMode, Partial<Label>>>({
    audio: {},
    text: {},
  });
  const [playing, play] = useState(false),
    [idle, spin] = useState(true);
  const ctx = useRef<AudioContext | null>(null),
    src = useRef<AudioBufferSourceNode | null>(null),
    start = useRef(0),
    offset = useRef(0),
    request = useRef(0);
  const audio = useMemo(() => analyzeAudio(buffer), [buffer]),
    words = useMemo(() => analyzeText(text), [text]);
  const f = { ...(mode === "audio" ? audio : words), ...labels[mode] };
  const duration = f.durationSec || 24;
  useEffect(() => {
    const id = setTimeout(() => update(draft), 180);
    return () => clearTimeout(id);
  }, [draft]);
  function clock() {
    return mode === "audio"
      ? ctx.current!.currentTime
      : performance.now() / 1000;
  }
  function progress() {
    return Math.min(
      1,
      (offset.current + (playing ? clock() - start.current : 0)) / duration,
    );
  }
  function stop(pos = 0) {
    if (src.current) {
      src.current.onended = null;
      src.current.stop();
      src.current = null;
    }
    offset.current = pos;
    play(false);
  }
  function begin() {
    if (offset.current >= duration) offset.current = 0;
    if (mode === "audio") {
      const ac = (ctx.current ??= new AudioContext());
      void ac.resume();
      const node = (src.current = ac.createBufferSource());
      node.buffer = buffer;
      node.connect(ac.destination);
      node.onended = () => {
        if (src.current === node) {
          src.current = null;
          stop();
        }
      };
      node.start(0, offset.current);
    }
    start.current = clock();
    play(true);
    spin(false);
  }
  function toggle() {
    if (playing) stop(progress() * duration);
    else begin();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.code === "Space" &&
        !e.repeat &&
        !(e.target as Element).matches("input,textarea,button:focus-visible")
      ) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", key);
    const id =
      playing && mode === "text"
        ? setInterval(() => {
            if (progress() >= 1) stop();
          }, 60)
        : undefined;
    return () => {
      window.removeEventListener("keydown", key);
      clearInterval(id);
    };
  });
  function demo(random = false) {
    request.current++;
    stop();
    spin(true);
    notify("");
    if (mode === "audio") {
      load(random ? synth(1 + Math.floor(Math.random() * 9)) : initial);
    } else type(draft === samples[0] ? samples[1] : samples[0]);
    write({ ...labels, [mode]: {} });
    if (random)
      options({
        ...o,
        theme: (o.theme + 1 + Math.floor(Math.random() * 3)) % 4,
      });
  }
  async function upload(file?: File) {
    if (!file) return;
    const id = ++request.current;
    notify("正在解码并分析音频…");
    try {
      const b = await decode((ctx.current ??= new AudioContext()), file);
      if (id !== request.current) return;
      stop();
      spin(true);
      load(b);
      write((old) => ({
        ...old,
        audio: {
          title: file.name.replace(/\.[^.]+$/, "").slice(0, 20),
          subtitle: "本地音频",
        },
      }));
      notify("");
    } catch {
      if (id === request.current)
        notify("无法解码，请检查文件或换用浏览器支持的格式。");
    }
  }
  const t = themes[o.theme];
  return (
    <div
      className="app"
      style={
        {
          "--bg": t.bg,
          "--ink": t.ink,
          "--accent": t.accent,
          "--contrast": o.theme === 1 ? "white" : "#17130f",
        } as React.CSSProperties
      }
    >
      <TopBar
        mode={mode}
        switchTo={(m) => {
          if (mode !== m) {
            request.current++;
            notify("");
            stop();
            spin(true);
            switchMode(m);
          }
        }}
        save={(s) => download(f, o, s)}
      />
      <VinylStage
        {...{ f, o, playing, toggle, progress, idle }}
        random={() => demo(true)}
        seek={(p) => {
          stop(p * duration);
          if (playing) begin();
        }}
      />
      <ControlSidebar
        {...{ f, o, upload, draft, status, type }}
        edit={(v) => options({ ...o, ...v })}
        label={(v) => write({ ...labels, [mode]: { ...labels[mode], ...v } })}
        demo={() => demo()}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
